/* ==========================================================================
   LP ENGINE — Projets de Vie & Workflows (My Reality)
   Moteur métier : états effectifs, déverrouillage, branches de décision,
   avancement, prochain meilleur nœud, goulots d'étranglement, coach,
   mutations métier (historisées), simulation et exécution guidée.

   Aucun accès DOM. Tolère l'absence de LP.Store / LP.Agenda.
   Les objets renvoyés par analyze() sont mis en cache : ne pas les modifier.
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;

    /* ----------------------------------------------------------------------
       1. CONSTANTES
       ---------------------------------------------------------------------- */
    const LEVELS = [25, 50, 75, 100];
    const PRIORITY_RANK = { low: 1, normal: 2, high: 3, critical: 4 };
    const PRIORITY_LABEL = { low: 'basse', normal: 'normale', high: 'haute', critical: 'critique' };
    const STATUS_SET = { pending: 1, active: 1, blocked: 1, done: 1, scheduled: 1 };
    const PARTIAL_CAP = 0.9;            // un nœud non terminé ne dépasse jamais 90 % grâce à sa checklist / ses créneaux
    const VELOCITY_WINDOW = 28;         // jours d'observation de la cadence réelle
    const LOOP_WINDOW = 14;             // jours d'observation de la régularité des boucles
    const STALL_DAYS = 7;               // aucune étape terminée depuis N jours => stagnation
    const HISTORY_MAX = 180;            // points d'historique d'avancement conservés
    const COMPLETIONS_MAX = 1500;
    const DEFAULT_HOURS_PER_DAY = 4;
    const EFFECTIVE_LABELS = {
        pending: 'En attente',
        active: 'En cours',
        blocked: 'Bloqué',
        done: 'Terminé',
        scheduled: 'Planifié à l’agenda',
        skipped: 'Branche ignorée'
    };

    /* ----------------------------------------------------------------------
       2. UTILITAIRES GÉNÉRIQUES
       ---------------------------------------------------------------------- */
    function num(v, d) {
        const n = typeof v === 'number' ? v : parseFloat(v);
        return Number.isFinite(n) ? n : (d === undefined ? 0 : d);
    }
    function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
    function round1(v) { return Math.round(num(v) * 10) / 10; }
    function round2(v) { return Math.round(num(v) * 100) / 100; }
    function today() { return U.todayISO(); }
    function stampToISO(stamp) {
        if (!stamp) return '';
        if (U.isISO(stamp)) return stamp;
        const d = new Date(stamp);
        return isNaN(d.getTime()) ? '' : U.toISO(d);
    }
    function sameId(a, b) { return String(a) === String(b); }
    function quote(title, max) {
        const t = String(title || '').trim() || 'Sans titre';
        return '« ' + U.truncate(t, max || 46) + ' »';
    }
    function count(n, one, many) { return n + ' ' + (Math.abs(n) > 1 ? many : one); }
    function hashStr(s) {
        let h = 5381;
        s = String(s);
        for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
        return Math.abs(h);
    }
    function pick(arr, seed) { return arr[Math.abs(seed) % arr.length]; }
    function joinNames(names, max) {
        max = max || 3;
        if (!names.length) return '';
        if (names.length <= max) {
            return names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' et ' + names[names.length - 1];
        }
        const rest = names.length - max;
        return names.slice(0, max).join(', ') + ' et ' + count(rest, 'autre', 'autres');
    }
    function fmtDay(iso) { return U.isISO(iso) ? U.formatShortFR(iso) : ''; }
    function pct(v) { return Math.round(num(v)) + ' %'; }
    function emit(evt, payload) {
        if (LP.bus && LP.bus.emit && evt) {
            try { LP.bus.emit(evt, payload); } catch (e) { console.error('[LP.Engine] émission ' + evt, e); }
        }
    }

    function resolveProject(ref) {
        if (ref && typeof ref === 'object' && ref.graph) return ref;
        if (ref === null || ref === undefined || typeof ref === 'object') return null;
        return (LP.Store && LP.Store.get) ? LP.Store.get(ref) : null;
    }
    function nodesOf(project) {
        return (project && project.graph && Array.isArray(project.graph.nodes)) ? project.graph.nodes.filter(Boolean) : [];
    }
    function edgesOf(project) {
        return (project && project.graph && Array.isArray(project.graph.edges)) ? project.graph.edges.filter(Boolean) : [];
    }
    function checklistOf(n) { return Array.isArray(n.checklist) ? n.checklist.filter(Boolean) : []; }
    function slotsOf(n) { return (n.schedule && Array.isArray(n.schedule.slots)) ? n.schedule.slots.filter(Boolean) : []; }
    function dataOf(n) { return (n && n.data && typeof n.data === 'object') ? n.data : {}; }
    function tickValue(v) { return typeof v === 'number' ? Math.max(0, v) : (v ? 1 : 0); }
    function nodeTitle(n) { return quote(n && n.title); }

    /* ----------------------------------------------------------------------
       3. ÉVALUATEURS ÉLÉMENTAIRES (créneaux, checklist, boucles, décisions)
       ---------------------------------------------------------------------- */
    function slotMinutes(slot, node) {
        const a = U.timeToMin(slot.start);
        const b = U.timeToMin(slot.end);
        if (!isNaN(a) && !isNaN(b) && b > a) return b - a;
        return Math.max(0, num(node && node.durationMin, 60)) || 60;
    }

    function slotStats(n, todayIso) {
        const r = { total: 0, done: 0, missed: 0, past: 0, upcoming: 0, next: null, lastMissed: '', lastDone: '', minutesDone: 0 };
        let nextKey = null;
        slotsOf(n).forEach(s => {
            const state = s.state || 'planned';
            if (state === 'moved') return;
            r.total++;
            if (state === 'done') {
                r.done++;
                r.minutesDone += slotMinutes(s, n);
                if (s.date && s.date > r.lastDone) r.lastDone = s.date;
                return;
            }
            if (state === 'missed' || (s.date && s.date < todayIso)) {
                r.missed++;
                if (state !== 'missed') r.past++;
                if (s.date && s.date > r.lastMissed) r.lastMissed = s.date;
                return;
            }
            r.upcoming++;
            if (s.date) {
                const t = U.timeToMin(s.start);
                const key = s.date + '#' + U.pad2(Math.floor((isNaN(t) ? 0 : t) / 60)) + U.pad2((isNaN(t) ? 0 : t) % 60);
                if (nextKey === null || key < nextKey) { nextKey = key; r.next = { date: s.date, start: s.start || '' }; }
            }
        });
        return r;
    }

    function checklistStats(n) {
        const list = checklistOf(n);
        let done = 0;
        list.forEach(c => { if (c.done) done++; });
        return { total: list.length, done: done, ratio: list.length ? done / list.length : 0 };
    }

    function isContinuousLoop(n) {
        return !!n && n.type === 'loop' && Math.max(0, Math.floor(num(dataOf(n).targetCount, 0))) === 0;
    }

    function loopStats(n) {
        const d = dataOf(n);
        const target = Math.max(0, Math.floor(num(d.targetCount, 0)));
        const doneCount = Math.max(0, Math.floor(num(d.doneCount, 0)));
        const hist = (d.history && typeof d.history === 'object' && !Array.isArray(d.history)) ? d.history : {};
        const dates = Object.keys(hist).filter(k => U.isISO(k) && tickValue(hist[k]) > 0).sort();
        return { target: target, doneCount: doneCount, continuous: target === 0, hist: hist, dates: dates };
    }

    function cadenceOf(n) {
        const c = dataOf(n).cadence || {};
        const kind = (c.kind === 'weekly' || c.kind === 'monthly') ? c.kind : 'daily';
        const times = Math.max(1, Math.floor(num(c.timesPerPeriod, 1)));
        let days = Array.isArray(c.daysOfWeek) ? c.daysOfWeek.map(Number).filter(v => v >= 1 && v <= 7) : [];
        if (!days.length) days = [1, 2, 3, 4, 5, 6, 7];
        return { kind: kind, times: times, days: days };
    }

    /* Régularité d'une boucle sur la fenêtre récente → { ratio 0..1, expected, ticks } | null */
    function loopAdherenceFor(n, todayIso, ls) {
        const winStart = U.addDays(todayIso, -(LOOP_WINDOW - 1));
        const created = stampToISO(n.createdAt) || winStart;
        let from = created > winStart ? created : winStart;
        if (ls.dates.length && ls.dates[0] < from) from = ls.dates[0] < winStart ? winStart : ls.dates[0];
        const span = U.diffDays(from, todayIso) + 1;
        if (span <= 0) return null;
        const cad = cadenceOf(n);
        const inWin = ls.dates.filter(d => d >= from && d <= todayIso);
        if (cad.kind === 'daily') {
            let expected = 0;
            const ticked = new Set(inWin);
            for (let i = 0; i < span; i++) {
                const d = U.addDays(from, i);
                if (cad.days.indexOf(U.weekday(d)) < 0) continue;
                if (d === todayIso && !ticked.has(d)) continue;   // la journée n'est pas terminée
                expected++;
            }
            if (expected <= 0) return null;
            return { ratio: clamp(inWin.length / expected, 0, 1), expected: expected, ticks: inWin.length };
        }
        const periodLen = cad.kind === 'weekly' ? 7 : 30;
        const exp = cad.times * span / periodLen;
        if (exp < 0.5) return null;
        const expected = Math.max(1, Math.round(exp));
        let ticks = 0;
        inWin.forEach(d => { ticks += Math.max(1, tickValue(ls.hist[d])); });
        return { ratio: clamp(ticks / expected, 0, 1), expected: expected, ticks: ticks };
    }

    function monthKey(iso) { return String(iso).slice(0, 7); }
    function prevMonthKey(key) {
        let y = parseInt(key.slice(0, 4), 10), m = parseInt(key.slice(5, 7), 10) - 1;
        if (m < 1) { m = 12; y--; }
        return y + '-' + U.pad2(m);
    }

    /* Séries (courante / meilleure) d'une boucle, calculées depuis son historique. */
    function loopStreaks(n, todayIso) {
        const ls = loopStats(n);
        const cad = cadenceOf(n);
        if (!ls.dates.length) return { current: 0, best: 0 };
        if (cad.kind === 'daily') {
            const ticked = new Set(ls.dates);
            const expectedDay = d => cad.days.indexOf(U.weekday(d)) >= 0;
            let current = 0;
            let d = todayIso;
            if (!ticked.has(d)) d = U.addDays(d, -1);
            for (let i = 0; i < 800; i++) {
                if (ticked.has(d)) current++;
                else if (expectedDay(d)) break;
                d = U.addDays(d, -1);
                if (d < ls.dates[0]) break;
            }
            let best = 0, run = 0;
            const first = ls.dates[0];
            const span = Math.min(900, U.diffDays(first, todayIso));
            for (let i = 0; i <= span; i++) {
                const day = U.addDays(first, i);
                if (ticked.has(day)) { run++; best = Math.max(best, run); }
                else if (expectedDay(day) && day !== todayIso) run = 0;
            }
            return { current: current, best: Math.max(best, current) };
        }
        const groups = {};
        const keyOf = cad.kind === 'weekly' ? (d => U.startOfWeek(d)) : monthKey;
        const prevKey = cad.kind === 'weekly' ? (k => U.addDays(k, -7)) : prevMonthKey;
        ls.dates.forEach(d => { const k = keyOf(d); groups[k] = (groups[k] || 0) + Math.max(1, tickValue(ls.hist[d])); });
        let k = keyOf(todayIso);
        if ((groups[k] || 0) < cad.times) k = prevKey(k);
        let current = 0;
        for (let i = 0; i < 400 && (groups[k] || 0) >= cad.times; i++) { current++; k = prevKey(k); }
        const keys = Object.keys(groups).sort();
        let best = 0, run = 0, prev = null;
        keys.forEach(key => {
            if ((groups[key] || 0) < cad.times) { run = 0; prev = key; return; }
            run = (prev !== null && prevKey(key) === prev && run > 0) ? run + 1 : 1;
            if (prev !== null && prevKey(key) !== prev) run = 1;
            best = Math.max(best, run);
            prev = key;
        });
        return { current: current, best: Math.max(best, current) };
    }

    /* Critères d'une décision */
    function criteriaState(n) {
        const d = dataOf(n);
        const list = Array.isArray(d.criteria) ? d.criteria.filter(Boolean) : [];
        const mode = d.mode === 'any' ? 'any' : 'all';
        let met = 0;
        list.forEach(c => { if (c.met) met++; });
        const has = list.length > 0;
        const satisfied = has && (mode === 'any' ? met > 0 : met === list.length);
        return { has: has, total: list.length, met: met, mode: mode, satisfied: satisfied, ratio: has ? met / list.length : 0, list: list };
    }
    function manualDecision(n) {
        const v = dataOf(n).decision;
        return (v === 'yes' || v === 'no') ? v : null;
    }

    /* Tri topologique (Kahn) tolérant aux cycles : les nœuds cycliques sont ajoutés en fin de liste. */
    function topoOrder(nodes, inc, out) {
        const indeg = {};
        nodes.forEach(n => { indeg[n.id] = inc[n.id].length; });
        const queue = nodes.filter(n => indeg[n.id] === 0).sort((a, b) => (num(a.x) - num(b.x)) || (num(a.y) - num(b.y)));
        const order = [], seen = new Set();
        const q = queue.map(n => n.id);
        for (let qi = 0; qi < q.length; qi++) {
            const id = q[qi];
            if (seen.has(id)) continue;
            seen.add(id);
            order.push(id);
            out[id].forEach(e => { indeg[e.to]--; if (indeg[e.to] === 0) q.push(e.to); });
        }
        let cyclic = false;
        nodes.forEach(n => { if (!seen.has(n.id)) { cyclic = true; seen.add(n.id); order.push(n.id); } });
        order.cyclic = cyclic;
        return order;
    }

    function depthMap(project, nodes, order, out) {
        try {
            if (LP.Graph && LP.Graph.depths) {
                const g = LP.Graph.depths(project);
                if (g && nodes.every(n => typeof g[n.id] === 'number')) return g;
            }
        } catch (e) { /* repli local */ }
        const d = {};
        order.forEach(id => { d[id] = 0; });
        order.forEach(id => { out[id].forEach(e => { d[e.to] = Math.max(d[e.to], d[id] + 1); }); });
        return d;
    }

    /* ----------------------------------------------------------------------
       4. NOYAU DE CALCUL : états effectifs, déverrouillage, branches, poids
       ---------------------------------------------------------------------- */
    function computeCore(project) {
        const todayIso = today();
        const unique = [];
        const byId = Object.create(null);
        nodesOf(project).forEach(n => {
            const k = String(n.id);
            if (byId[k] === undefined) { byId[k] = n; unique.push(n); }
        });
        const edges = edgesOf(project).filter(e => byId[e.from] !== undefined && byId[e.to] !== undefined && String(e.from) !== String(e.to));
        const inc = Object.create(null), out = Object.create(null);
        unique.forEach(n => { inc[n.id] = []; out[n.id] = []; });
        edges.forEach(e => { inc[e.to].push(e); out[e.from].push(e); });
        const order = topoOrder(unique, inc, out);
        const depth = depthMap(project, unique, order, out);
        const st = Object.create(null);
        const deadEdges = new Set();

        const isDead = e => {
            const s = st[e.from];
            if (!s) return false;
            if (s.skipped) return true;
            return !!(s.branch && (e.fromPort === 'yes' || e.fromPort === 'no') && e.fromPort !== s.branch);
        };

        /* --- Passe 1 : dans l'ordre topologique --- */
        order.forEach(id => {
            const n = byId[id];
            if (!n) return;
            const d = dataOf(n);
            const stored = STATUS_SET[n.status] ? n.status : 'pending';
            const storedDone = stored === 'done';
            const incoming = inc[id];
            const live = [];
            incoming.forEach(e => { if (isDead(e)) deadEdges.add(e); else live.push(e); });
            const skipped = !storedDone && incoming.length > 0 && live.length === 0;
            const unlocked = !skipped && live.every(e => st[e.from] && st[e.from].passes);
            const ss = slotStats(n, todayIso);
            const cl = checklistStats(n);
            const partial = Math.max(cl.ratio * PARTIAL_CAP, ss.total ? (ss.done / ss.total) * PARTIAL_CAP : 0);
            const rec = {
                id: n.id, node: n, type: n.type, stored: stored, live: live, unlocked: unlocked, skipped: skipped,
                done: false, passes: false, effective: 'pending', blockedBy: [], reason: '', depth: num(depth[n.id], 0),
                progress: 0, counts: false, continuous: false, started: false, decision: null, autoDecision: null, branch: null,
                criteria: null, loop: null, adherence: null, kpi: null, slots: ss, checklist: cl, nextSlot: ss.next,
                overdue: false, w: 0, share: 0, contribution: 0, locker: null
            };
            let progress = partial;
            switch (n.type) {
                case 'gate': {
                    const cs = criteriaState(n);
                    const manual = manualDecision(n);
                    const auto = (!manual && unlocked && cs.satisfied) ? 'yes' : null;
                    const decision = manual || auto || (storedDone ? 'yes' : null);
                    rec.criteria = cs;
                    rec.decision = manual || auto;
                    rec.autoDecision = auto;
                    rec.branch = decision;
                    rec.done = storedDone || (unlocked && !!decision);
                    progress = Math.max(progress, cs.ratio * PARTIAL_CAP);
                    break;
                }
                case 'loop': {
                    const ls = loopStats(n);
                    rec.loop = ls;
                    rec.continuous = ls.continuous;
                    rec.started = ls.doneCount > 0 || ls.dates.length > 0;
                    rec.done = storedDone || (!ls.continuous && ls.doneCount >= ls.target);
                    if (!skipped && (unlocked || rec.started)) rec.adherence = loopAdherenceFor(n, todayIso, ls);
                    if (ls.continuous) progress = rec.adherence ? Math.max(progress, rec.adherence.ratio * PARTIAL_CAP) : progress;
                    else progress = Math.max(progress, clamp(ls.doneCount / ls.target, 0, 1) * 0.99);
                    break;
                }
                case 'blocker':
                    rec.done = storedDone || d.resolved === true;
                    break;
                case 'objective':
                case 'outcome': {
                    const target = num(d.kpiTarget, 0), cur = num(d.kpiCurrent, 0);
                    const reached = target > 0 && cur >= target;
                    rec.kpi = { label: d.kpiLabel || '', unit: d.kpiUnit || '', target: target, current: cur, ratio: target > 0 ? clamp(cur / target, 0, 1) : (storedDone ? 1 : 0), reached: reached };
                    rec.done = storedDone || reached;
                    progress = Math.max(progress, rec.kpi.ratio * 0.99);
                    break;
                }
                case 'constraint':
                    rec.done = storedDone || (cl.total > 0 && cl.done === cl.total);
                    break;
                case 'resource':
                    rec.done = storedDone || d.ready === true || (cl.total > 0 && cl.done === cl.total);
                    break;
                case 'strategy':
                case 'note':
                    rec.done = storedDone || (cl.total > 0 && cl.done === cl.total);
                    break;
                case 'custom': {
                    const blocks = Array.isArray(d.blocks) ? d.blocks : [];
                    const ratios = [];
                    blocks.forEach(b => {
                        if (!b || typeof b !== 'object') return;
                        const bType = b.type || b.kind;
                        if (bType === 'kpi') {
                            const tgt = num(b.target, 0), cur = num(b.current, 0);
                            if (tgt > 0) ratios.push(clamp(cur / tgt, 0, 1));
                        } else if (bType === 'checklist' && Array.isArray(b.items) && b.items.length) {
                            const dn = b.items.filter(it => it && it.done).length;
                            ratios.push(dn / b.items.length);
                        } else if (bType === 'kanban') {
                            const stages = Array.isArray(b.stages) && b.stages.length ? b.stages : ['À faire', 'En cours', 'Terminé'];
                            const cards = Array.isArray(b.cards) ? b.cards : [];
                            if (cards.length > 0 && stages.length >= 2) {
                                const doneStage = stages[stages.length - 1];
                                const dn = cards.filter(c => c && c.stage === doneStage).length;
                                ratios.push(dn / cards.length);
                            }
                        }
                    });
                    if (ratios.length) {
                        const avg = ratios.reduce((a, v) => a + v, 0) / ratios.length;
                        progress = Math.max(progress, avg * 0.99);
                    }
                    rec.done = storedDone;
                    break;
                }
                default:
                    rec.done = storedDone;
            }
            rec.progress = rec.done ? 1 : clamp(progress, 0, 0.99);
            const nonBlockingType = d.referenceOnly || (n.type === 'objective' || n.type === 'strategy' || n.type === 'resource' || n.type === 'note' || (n.type === 'constraint' && !d.blocking));
            rec.passes = rec.done || (rec.continuous && rec.started) || (unlocked && nonBlockingType);
            rec.overdue = !!(U.isISO(n.dueDate) && n.dueDate < todayIso && !rec.done && !skipped);

            /* Statut effectif */
            if (rec.done) rec.effective = 'done';
            else if (skipped) rec.effective = 'skipped';
            else if (stored === 'blocked') rec.effective = 'blocked';
            else if (n.type === 'blocker' && unlocked) rec.effective = 'blocked';
            else if (stored !== 'active' && ss.upcoming > 0 && (stored === 'scheduled' || stored === 'pending')) rec.effective = 'scheduled';
            else if (unlocked && (stored === 'active' || rec.progress > 0 || rec.started)) rec.effective = 'active';
            else rec.effective = 'pending';
            if (rec.effective === 'scheduled' && !ss.next) rec.effective = unlocked ? 'pending' : 'pending';
            rec.blockedBy = unlocked || skipped || rec.done ? [] : live.filter(e => !(st[e.from] && st[e.from].passes)).map(e => e.from).filter((v, i, a) => a.indexOf(v) === i);
            st[id] = rec;
        });

        /* --- Passe 2 : explications lisibles --- */
        unique.forEach(n => {
            const r = st[n.id];
            r.reason = explainNode(r, byId, st, inc);
            r.locker = null;
            if (!r.unlocked && !r.done && !r.skipped) {
                const cause = r.blockedBy.map(i => st[i]).filter(Boolean).find(p => p.effective === 'blocked');
                if (cause) r.locker = cause.id;
            }
        });

        /* --- Passe 3 : poids, contribution, agrégats --- */
        const hasExecNodes = unique.some(n => n.type === 'action' || n.type === 'outcome' || n.type === 'trigger' || n.type === 'loop' || n.type === 'gate' || n.type === 'blocker' || n.type === 'custom');
        const parts = [];
        let wTotal = 0;
        unique.forEach(n => {
            const r = st[n.id];
            if (r.skipped || r.continuous || dataOf(n).referenceOnly) return;
            if (hasExecNodes && (n.type === 'note' || n.type === 'constraint' || n.type === 'resource' || n.type === 'strategy' || n.type === 'objective' || n.type === 'crm')) return;
            r.counts = true;
            r.w = Math.max(0, num(n.weight, 0));
            wTotal += r.w;
            parts.push(r);
        });
        if (parts.length && wTotal <= 0) { parts.forEach(r => { r.w = 1; }); wTotal = parts.length; }
        let workflows = 0, weightDone = 0, nodesDone = 0;
        parts.forEach(r => {
            r.share = wTotal > 0 ? (r.w / wTotal) * 100 : 0;
            r.contribution = r.share * r.progress;
            workflows += r.contribution;
            if (r.done) { weightDone += r.w; nodesDone++; }
        });
        if (nodesDone === parts.length && parts.length) workflows = 100;

        let slotsPlanned = 0, slotsDone = 0, slotsMissed = 0, slotsUpcoming = 0;
        let kpiSum = 0, kpiN = 0, adhSum = 0, adhN = 0, nodesSkipped = 0;
        unique.forEach(n => {
            const r = st[n.id];
            if (r.skipped) { nodesSkipped++; return; }
            slotsPlanned += r.slots.total; slotsDone += r.slots.done; slotsMissed += r.slots.missed; slotsUpcoming += r.slots.upcoming;
            if (r.type === 'outcome' && r.kpi) { kpiSum += r.done ? 1 : r.kpi.ratio; kpiN++; }
            if (r.type === 'loop' && r.adherence) { adhSum += r.adherence.ratio; adhN++; }
        });

        return {
            project: project, today: todayIso, nodes: unique, byId: byId, edges: edges, inc: inc, out: out, order: order, depth: depth,
            st: st, deadEdges: deadEdges, parts: parts, wTotal: wTotal, workflows: clamp(workflows, 0, 100),
            nodesTotal: parts.length, nodesDone: nodesDone, nodesSkipped: nodesSkipped, weightDone: weightDone,
            slots: { planned: slotsPlanned, done: slotsDone, missed: slotsMissed, upcoming: slotsUpcoming },
            loopAdherence: adhN ? Math.round((adhSum / adhN) * 100) : null,
            kpiAvg: kpiN ? Math.round((kpiSum / kpiN) * 100) : null,
            hasCycle: !!order.cyclic
        };
    }

    function decisionLabel(n, branch) {
        const d = dataOf(n);
        return branch === 'no' ? (d.noLabel || 'Non') : (d.yesLabel || 'Oui');
    }

    function explainNode(r, byId, st, inc) {
        const n = r.node;
        if (r.done) {
            const day = stampToISO(n.doneAt);
            let s = day ? 'Terminé le ' + fmtDay(day) : 'Terminé';
            if (n.doneVia === 'agenda') s += ' (via l’Agenda)';
            else if (n.doneVia === 'focus') s += ' (en mode Focus)';
            return s + '.';
        }
        if (r.skipped) {
            const dead = (inc[n.id] || []).find(e => {
                const s = st[e.from];
                return s && (s.skipped || (s.branch && (e.fromPort === 'yes' || e.fromPort === 'no') && e.fromPort !== s.branch));
            });
            const src = dead && byId[dead.from];
            if (src && st[src.id] && st[src.id].skipped) return 'Branche ignorée en amont : ' + nodeTitle(src) + ' n’est pas retenue.';
            if (src && st[src.id] && st[src.id].branch) return 'Branche non retenue : la décision ' + nodeTitle(src) + ' a été tranchée « ' + decisionLabel(src, st[src.id].branch) + ' ».';
            return 'Branche non retenue : ce nœud n’est plus atteignable.';
        }
        if (r.stored === 'blocked' && r.type !== 'blocker') return 'Marqué comme bloqué manuellement.';
        if (r.effective === 'blocked') {
            const f = String(dataOf(n).friction || '').trim();
            return 'Risque non levé' + (f ? ' : ' + U.truncate(f, 90) : '') + '. La suite reste verrouillée tant qu’il n’est pas résolu.';
        }
        if (!r.unlocked) {
            const preds = r.blockedBy.map(i => st[i]).filter(Boolean);
            const blockedPred = preds.find(p => p.effective === 'blocked');
            if (blockedPred) return 'Verrouillé par le risque ' + nodeTitle(blockedPred.node) + ', non levé.';
            const gatePred = preds.find(p => p.type === 'gate');
            if (gatePred) return 'En attente de la décision ' + nodeTitle(gatePred.node) + '.';
            const names = preds.map(p => nodeTitle(p.node));
            return names.length ? 'En attente de ' + joinNames(names, 2) + '.' : 'Étapes précédentes non terminées.';
        }
        if (r.effective === 'scheduled' && r.nextSlot) return 'Planifié le ' + fmtDay(r.nextSlot.date) + (r.nextSlot.start ? ' à ' + r.nextSlot.start : '') + '.';
        if (r.effective === 'active') return r.continuous ? 'Cadence en cours.' : 'En cours' + (r.progress > 0 ? ' — ' + pct(r.progress * 100) + ' accompli' : '') + '.';
        if (r.continuous) return 'Cadence prête à démarrer.';
        if (r.type === 'gate') return 'Décision à prendre.';
        return 'Prêt à démarrer.';
    }

    /* ----------------------------------------------------------------------
       5. PROCHAIN MEILLEUR NŒUD : notation des candidats
       ---------------------------------------------------------------------- */
    /* Nœuds non terminés et non ignorés atteignables depuis `id` (arêtes actives uniquement). */
    function downstreamOf(core, id) {
        const seen = new Set([String(id)]);
        const stack = [id];
        const res = [];
        while (stack.length) {
            const cur = stack.pop();
            (core.out[cur] || []).forEach(e => {
                if (core.deadEdges.has(e) || seen.has(String(e.to))) return;
                seen.add(String(e.to));
                const r = core.st[e.to];
                if (!r || r.done || r.skipped) return;
                res.push(e.to);
                stack.push(e.to);
            });
        }
        return res;
    }

    /* Successeurs directs qui deviendraient déverrouillés dès que `id` est terminé. */
    function directUnlocks(core, id) {
        const byPort = {};
        (core.out[id] || []).forEach(e => {
            if (core.deadEdges.has(e)) return;
            const r = core.st[e.to];
            if (!r || r.done || r.skipped) return;
            const othersOk = r.live.every(le => String(le.from) === String(id) || (core.st[le.from] && core.st[le.from].passes));
            if (!othersOk) return;
            const key = e.fromPort || 'out';
            (byPort[key] = byPort[key] || new Set()).add(String(e.to));
        });
        let best = 0;
        Object.keys(byPort).forEach(k => { best = Math.max(best, byPort[k].size); });
        return best;
    }

    function scoreCandidate(core, n, r) {
        const parts = [];
        const add = (key, value, text) => { if (value) parts.push({ key: key, value: value, text: text || '' }); };
        const prio = PRIORITY_RANK[n.priority] ? n.priority : 'normal';
        add('priority', { low: 0, normal: 8, high: 18, critical: 30 }[prio], prio === 'critical' || prio === 'high' ? 'Priorité ' + PRIORITY_LABEL[prio] : '');
        const share = Math.min(25, r.share * 1.2);
        add('weight', share, r.share >= 4 ? 'Pèse ' + pct(r.share) + ' de l’avancement du projet' : '');

        if (U.isISO(n.dueDate)) {
            const diff = U.diffDays(core.today, n.dueDate);
            if (diff < 0) add('due', 25 + Math.min(10, -diff), 'Échéance dépassée de ' + count(-diff, 'jour', 'jours'));
            else if (diff === 0) add('due', 22, 'Échéance aujourd’hui');
            else if (diff <= 2) add('due', 17, 'Échéance dans ' + count(diff, 'jour', 'jours'));
            else if (diff <= 7) add('due', 11, 'Échéance dans ' + count(diff, 'jour', 'jours'));
            else if (diff <= 14) add('due', 5, 'Échéance dans ' + count(diff, 'jour', 'jours'));
        }
        if (r.nextSlot && r.nextSlot.date === core.today) add('today', 14, 'Planifiée aujourd’hui' + (r.nextSlot.start ? ' à ' + r.nextSlot.start : ''));
        else if (r.nextSlot && r.nextSlot.date === U.addDays(core.today, 1)) add('today', 5, 'Planifiée demain');
        if (r.stored === 'active' || r.progress > 0.04) {
            add('started', 10, 'Déjà entamée (' + pct(r.progress * 100) + ') : la terminer consolide l’élan');
        }
        const dur = num(n.durationMin, 0);
        if (dur > 0 && dur <= 30) add('quick', 8, 'Victoire rapide : ' + U.formatDuration(dur));
        else if (dur > 30 && dur <= 60) add('quick', 4, 'Format court : ' + U.formatDuration(dur));

        const unlocks = directUnlocks(core, n.id);
        const down = downstreamOf(core, n.id).length;
        if (unlocks || down) {
            const v = Math.min(16, unlocks * 5 + down * 0.8);
            add('unlock', v, unlocks ? 'Débloque ' + count(unlocks, 'étape suivante', 'étapes suivantes') : 'Ouvre la voie à ' + count(down, 'étape', 'étapes') + ' en aval');
        }
        if (n.type === 'blocker' && !r.done) {
            add('blocker', 20 + Math.min(10, down * 2), down ? 'Lève un risque qui verrouille ' + count(down, 'étape', 'étapes') : 'Lève un risque identifié');
        }
        if (n.type === 'gate') add('gate', 6, 'Décision qui oriente la suite du projet');
        if (n.type === 'trigger' && r.depth === 0) add('start', 6, 'Lancer le projet');
        if (r.continuous) {
            const ls = r.loop;
            const tickedToday = ls && ls.dates.indexOf(core.today) >= 0;
            add('loop', tickedToday ? -35 : -12, '');
            if (!tickedToday) add('loopToday', 3, 'Cadence à tenir aujourd’hui');
        }
        if (r.overdue) add('overdueFlag', 3, '');
        add('order', Math.max(0, 5 - r.depth * 0.5), '');

        const score = Math.round(parts.reduce((s, p) => s + p.value, 0) * 10) / 10;
        const reasons = parts.filter(p => p.value > 0 && p.text).sort((a, b) => b.value - a.value).slice(0, 4).map(p => p.text);
        if (!reasons.length) reasons.push('Prochaine étape logique du parcours');
        return { nodeId: n.id, node: n, score: score, parts: parts, reasons: reasons, depth: r.depth };
    }

    function rankCandidates(core) {
        const list = [];
        core.nodes.forEach(n => {
            const r = core.st[n.id];
            if (!r.unlocked || r.done || r.skipped) return;
            if (dataOf(n).referenceOnly || (LP.NODE_TYPES[n.type]?.group === "strategy" && !dataOf(n).blocking)) return;
            if (r.stored === 'blocked' && n.type !== 'blocker') return;
            list.push(scoreCandidate(core, n, r));
        });
        list.sort((a, b) => (b.score - a.score) || (a.depth - b.depth) || (num(a.node.x) - num(b.node.x)) || String(a.nodeId).localeCompare(String(b.nodeId)));
        return list;
    }

    /* ----------------------------------------------------------------------
       6. SÉRIES, CADENCE, VÉLOCITÉ, PRÉVISION, AGENDA, PALIERS
       ---------------------------------------------------------------------- */
    /* Jours d'activité : étape terminée, créneau fait, tick de boucle (clé → ensemble pour dédoublonner). */
    function activityMap(project, core) {
        const map = Object.create(null);
        const add = (date, key) => {
            if (!U.isISO(date) || date > core.today) return;
            (map[date] || (map[date] = new Set())).add(key);
        };
        core.nodes.forEach(n => {
            const r = core.st[n.id];
            if (n.status === 'done' && n.doneAt) add(stampToISO(n.doneAt), 'n:' + n.id);
            slotsOf(n).forEach(s => { if (s.state === 'done') add(s.date, 's:' + (s.id || (s.date + s.start))); });
            if (r.loop) r.loop.dates.forEach(d => add(d, 't:' + n.id + ':' + d));
        });
        const completions = (project.metrics && Array.isArray(project.metrics.completions)) ? project.metrics.completions : [];
        completions.forEach(c => { if (c && c.nodeId !== undefined && core.byId[c.nodeId] === undefined) add(c.date, 'n:' + c.nodeId); });
        return map;
    }

    function computeStreak(project, core) {
        const map = activityMap(project, core);
        const dates = Object.keys(map).sort();
        const has = d => !!map[d];
        let current = 0;
        let d = has(core.today) ? core.today : U.addDays(core.today, -1);
        for (let i = 0; i < 1200 && has(d); i++) { current++; d = U.addDays(d, -1); }
        let best = 0, run = 0, prev = null;
        dates.forEach(date => {
            run = (prev !== null && U.diffDays(prev, date) === 1) ? run + 1 : 1;
            best = Math.max(best, run);
            prev = date;
        });
        const storedBest = Math.max(0, Math.floor(num(project.metrics && project.metrics.bestStreak, 0)));
        const week = [];
        for (let i = 6; i >= 0; i--) {
            const day = U.addDays(core.today, -i);
            week.push({ date: day, count: map[day] ? map[day].size : 0 });
        }
        return {
            current: current,
            best: Math.max(best, current, storedBest),
            lastDate: dates.length ? dates[dates.length - 1] : String((project.metrics && project.metrics.lastExecutionDate) || ''),
            week: week,
            activeDays: dates.length
        };
    }

    /* Rythme réel (28 derniers jours) et reste à faire. */
    function computePace(project, core) {
        const created = stampToISO(project.createdAt) || core.today;
        const ageDays = Math.max(1, U.diffDays(created, core.today) + 1);
        const windowDays = clamp(ageDays, 7, VELOCITY_WINDOW);
        const since = U.addDays(core.today, -(windowDays - 1));
        let doneNodes = 0, doneMinutes = 0, lastDone = '';
        let remainingNodes = 0, remainingMinutes = 0;
        core.parts.forEach(r => {
            if (r.done) {
                const day = stampToISO(r.node.doneAt);
                if (day && day > lastDone) lastDone = day;
                if (day && day >= since && day <= core.today) { doneNodes++; doneMinutes += Math.max(0, num(r.node.durationMin, 0)); }
            } else {
                remainingNodes++;
                remainingMinutes += Math.max(0, num(r.node.durationMin, 0)) * (1 - r.progress);
            }
        });
        let plannedMinutes = 0;
        const horizon = U.addDays(core.today, VELOCITY_WINDOW);
        core.nodes.forEach(n => {
            const r = core.st[n.id];
            if (r.skipped || r.done) return;
            slotsOf(n).forEach(s => {
                if ((s.state || 'planned') === 'planned' && s.date && s.date >= core.today && s.date <= horizon) plannedMinutes += slotMinutes(s, n);
            });
        });
        const weeks = windowDays / 7;
        return {
            windowDays: windowDays, since: since, doneNodes: doneNodes, nodesPerWeek: doneNodes / weeks,
            minutesPerWeek: doneMinutes / weeks, remainingNodes: remainingNodes, remainingMinutes: Math.round(remainingMinutes),
            plannedMinutesPerWeek: plannedMinutes / (VELOCITY_WINDOW / 7), lastDone: lastDone, ageDays: ageDays, created: created
        };
    }

    function computeVelocity(project, core, pace) {
        if (!core.parts.length) return 0;
        if (pace.remainingNodes === 0) return 100;
        let weeksLeft = 10;
        if (U.isISO(project.deadline)) weeksLeft = Math.max(1 / 7, U.diffDays(core.today, project.deadline) / 7);
        const required = Math.max(0.5, pace.remainingNodes / weeksLeft);
        return Math.round(clamp(pace.nodesPerWeek / required, 0, 1) * 100);
    }

    function computeForecast(project, core, pace) {
        const hasDeadline = U.isISO(project.deadline);
        const remaining = pace.remainingMinutes;
        const actual = pace.minutesPerWeek;
        const speed = actual > 0 ? actual : pace.plannedMinutesPerWeek;
        let estimatedDate = '';
        if (remaining <= 0 && (core.nodesTotal === 0 || pace.remainingNodes === 0)) estimatedDate = core.today;
        else if (speed > 0) estimatedDate = U.addDays(core.today, Math.max(1, Math.ceil((remaining / speed) * 7)));
        else if (remaining <= 0) estimatedDate = U.addDays(core.today, 1);
        let required = 0;
        if (hasDeadline && project.deadline > core.today) required = remaining / (Math.max(1, U.diffDays(core.today, project.deadline)) / 7);
        else if (hasDeadline) required = remaining;
        let onTrack = null;
        if (hasDeadline) {
            if (pace.remainingNodes === 0 && core.nodesTotal > 0) onTrack = true;
            else if (estimatedDate) onTrack = estimatedDate <= project.deadline;
            else if (project.deadline <= core.today) onTrack = false;
        } else if (pace.remainingNodes === 0 && core.nodesTotal > 0) onTrack = true;
        return {
            estimatedDate: estimatedDate,
            daysLeft: hasDeadline ? U.diffDays(core.today, project.deadline) : null,
            onTrack: onTrack,
            remainingMinutes: remaining,
            requiredPerWeek: Math.round(required),
            actualPerWeek: Math.round(actual),
            deadline: hasDeadline ? project.deadline : '',
            hasDeadline: hasDeadline,
            daysToFinish: estimatedDate ? U.diffDays(core.today, estimatedDate) : null,
            slackDays: (hasDeadline && estimatedDate) ? U.diffDays(estimatedDate, project.deadline) : null,
            plannedPerWeek: Math.round(pace.plannedMinutesPerWeek),
            unit: 'min/semaine'
        };
    }

    /* Fiabilité d'exécution mêlée à la couverture des nœuds actionnables. null si aucun créneau. */
    function computeAgendaScore(core) {
        const s = core.slots;
        if (!s.planned) return null;
        const past = s.done + s.missed;
        const reliability = past > 0 ? s.done / past : 0.75;
        const actionable = core.parts.filter(r => r.type === 'action' || r.type === 'loop' || r.type === 'outcome');
        const covered = actionable.filter(r => r.done || r.slots.total > 0).length;
        const coverage = actionable.length ? covered / actionable.length : 1;
        return Math.round(clamp(0.65 * reliability + 0.35 * coverage, 0, 1) * 100);
    }

    function computeMilestones(global) {
        const reached = LEVELS.filter(l => global + 1e-9 >= l);
        const next = LEVELS.find(l => l > global + 1e-9);
        return { reached: reached, next: next === undefined ? null : next, justReached: null };
    }

    /* ----------------------------------------------------------------------
       7. GOULOTS D'ÉTRANGLEMENT
       ---------------------------------------------------------------------- */
    const BOTTLENECK_ORDER = { blocked: 0, gate: 1, overdue: 2, missed: 3, risk: 4, stalled: 5, unscheduled: 6 };

    function sug(label, action, payload) { return { label: label, action: action, payload: payload || {} }; }

    function buildBottlenecks(project, core, ranking, forecast, streak, pace, global) {
        const list = [];
        const st = core.st;
        const nameOf = id => nodeTitle(core.byId[id]);

        core.nodes.forEach(n => {
            const r = st[n.id];
            if (r.skipped) return;

            /* -- Blocages -- */
            if (r.effective === 'blocked') {
                const down = downstreamOf(core, n.id);
                const direct = (core.out[n.id] || []).filter(e => !core.deadEdges.has(e)).map(e => nameOf(e.to)).filter((v, i, a) => a.indexOf(v) === i);
                const prio = PRIORITY_RANK[n.priority] || 2;
                const sev = (down.length >= 3 || prio >= 3) ? 3 : (down.length >= 1 ? 2 : 1);
                const locks = down.length ? count(down.length, 'étape', 'étapes') + ' en aval (' + joinNames(direct.length ? direct : down.map(nameOf), 3) + ')' : 'la suite du projet';
                const sugg = [];
                if (n.type === 'blocker') {
                    const f = String(dataOf(n).friction || '').trim();
                    const m = String(dataOf(n).mitigation || '').trim();
                    sugg.push(sug('Marquer le risque comme levé', 'resolve', { nodeId: n.id }));
                    sugg.push(sug(m ? 'Appliquer la mitigation : ' + U.truncate(m, 48) : 'Définir puis planifier une mitigation', 'mitigate', { nodeId: n.id, mitigation: m, durationMin: n.durationMin || 30 }));
                    sugg.push(sug('Ouvrir le risque', 'open', { nodeId: n.id }));
                    list.push({
                        id: 'blocked:' + n.id, type: 'blocked', nodeId: n.id, severity: sev,
                        message: 'Le risque ' + nameOf(n.id) + ' n’est pas levé' + (f ? ' (' + U.truncate(f, 70) + ')' : '') + ' : il verrouille ' + locks + '.',
                        suggestions: sugg
                    });
                } else {
                    sugg.push(sug('Débloquer l’étape', 'resolve', { nodeId: n.id }));
                    sugg.push(sug('Ouvrir l’étape', 'open', { nodeId: n.id }));
                    list.push({
                        id: 'blocked:' + n.id, type: 'blocked', nodeId: n.id, severity: sev,
                        message: nameOf(n.id) + ' est marquée comme bloquée : elle retient ' + locks + '.',
                        suggestions: sugg
                    });
                }
                return;
            }
            if (r.done) return;

            /* -- Décision en attente depuis des nœuds terminés -- */
            if (n.type === 'gate' && r.unlocked && !r.branch) {
                const preds = (core.inc[n.id] || []).map(e => st[e.from]).filter(p => p && p.done);
                if (preds.length) {
                    let since = '';
                    preds.forEach(p => { const day = stampToISO(p.node.doneAt); if (day && day > since) since = day; });
                    const days = since ? Math.max(0, U.diffDays(since, core.today)) : 0;
                    const cs = r.criteria;
                    const crit = cs && cs.has ? ' (' + cs.met + '/' + cs.total + ' critères remplis)' : '';
                    const d = dataOf(n);
                    list.push({
                        id: 'gate:' + n.id, type: 'gate', nodeId: n.id, severity: days >= 7 ? 3 : (days >= 3 ? 2 : 1),
                        message: 'La décision ' + nameOf(n.id) + ' attend' + crit + ' : tous ses prérequis sont terminés' + (days > 0 ? ' depuis ' + count(days, 'jour', 'jours') : '') + '. Les deux branches restent en suspens.',
                        suggestions: [
                            sug('Valider : « ' + (d.yesLabel || 'Oui') + ' »', 'decide', { nodeId: n.id, decision: 'yes' }),
                            sug('Contourner : « ' + (d.noLabel || 'Non') + ' »', 'decide', { nodeId: n.id, decision: 'no' }),
                            sug('Ouvrir la décision', 'open', { nodeId: n.id })
                        ]
                    });
                }
            }

            /* -- Échéance dépassée -- */
            if (r.overdue) {
                const days = U.diffDays(n.dueDate, core.today);
                const prio = PRIORITY_RANK[n.priority] || 2;
                const sev = Math.min(3, (days >= 7 ? 3 : (days >= 2 ? 2 : 1)) + (prio >= 4 ? 1 : 0));
                const sugg = [];
                let tail = '';
                if (r.unlocked) sugg.push(sug('Planifier dans l’Agenda', 'schedule', { nodeId: n.id, durationMin: n.durationMin || 60 }));
                else {
                    const cause = r.blockedBy[0];
                    tail = ' Elle reste verrouillée : ' + U.truncate(r.reason, 90);
                    if (cause !== undefined) sugg.push(sug('Voir ce qui la bloque', 'open', { nodeId: cause }));
                }
                sugg.push(sug('Repousser l’échéance au ' + fmtDay(U.addDays(core.today, 3)), 'reprioritize', { nodeId: n.id, dueDate: U.addDays(core.today, 3) }));
                sugg.push(sug('Ouvrir l’étape', 'open', { nodeId: n.id }));
                list.push({
                    id: 'overdue:' + n.id, type: 'overdue', nodeId: n.id, severity: sev,
                    message: nameOf(n.id) + ' devait être terminée le ' + fmtDay(n.dueDate) + ' (' + count(days, 'jour', 'jours') + ' de retard).' + tail,
                    suggestions: sugg
                });
            }

            /* -- Créneaux manqués -- */
            if (r.slots.missed > 0) {
                const m = r.slots.missed;
                list.push({
                    id: 'missed:' + n.id, type: 'missed', nodeId: n.id, severity: m >= 3 ? 3 : (m >= 2 ? 2 : 1),
                    message: count(m, 'créneau manqué', 'créneaux manqués') + ' pour ' + nameOf(n.id) + (r.slots.lastMissed ? ' (dernier le ' + fmtDay(r.slots.lastMissed) + ')' : '') + '. Replanifier évite que l’étape glisse.',
                    suggestions: [
                        sug('Replanifier un créneau', 'schedule', { nodeId: n.id, durationMin: n.durationMin || 60, reschedule: true }),
                        sug('Revoir la priorité', 'reprioritize', { nodeId: n.id, priority: (PRIORITY_RANK[n.priority] || 2) >= 3 ? 'normal' : 'high' }),
                        sug('Ouvrir l’étape', 'open', { nodeId: n.id })
                    ]
                });
            }

            /* -- Étape prioritaire sans créneau -- */
            if (r.unlocked && r.slots.upcoming === 0 && (n.type === 'action' || n.type === 'outcome' || n.type === 'loop') && (PRIORITY_RANK[n.priority] || 2) >= 3) {
                const prio = PRIORITY_RANK[n.priority];
                const soon = U.isISO(n.dueDate) && U.diffDays(core.today, n.dueDate) <= 7;
                list.push({
                    id: 'unscheduled:' + n.id, type: 'unscheduled', nodeId: n.id, severity: Math.min(3, (prio >= 4 ? 3 : 2) - (soon || prio >= 4 ? 0 : 0) + (soon && prio < 4 ? 1 : 0)),
                    message: nameOf(n.id) + ' (priorité ' + PRIORITY_LABEL[n.priority] + ') est prête à démarrer mais n’a aucun créneau dans l’Agenda.',
                    suggestions: [
                        sug('Planifier ' + U.formatDuration(n.durationMin || 60) + ' dans l’Agenda', 'schedule', { nodeId: n.id, durationMin: n.durationMin || 60 }),
                        sug('Abaisser la priorité', 'reprioritize', { nodeId: n.id, priority: 'normal' }),
                        sug('Ouvrir l’étape', 'open', { nodeId: n.id })
                    ]
                });
            }
        });

        /* -- Stagnation -- */
        const open = core.nodes.filter(n => { const r = st[n.id]; return r.unlocked && !r.done && !r.skipped && !r.continuous; });
        if (open.length && global < 100 && core.parts.length) {
            const ref = pace.lastDone || pace.created;
            const idle = U.diffDays(ref, core.today);
            if (idle >= STALL_DAYS) {
                const recent = streak.lastDate && U.diffDays(streak.lastDate, core.today) <= 3;
                const quick = open.slice().sort((a, b) => num(a.durationMin, 60) - num(b.durationMin, 60))[0];
                const best = ranking[0];
                const sugg = [];
                if (best) sugg.push(sug('Ouvrir « ' + U.truncate(best.node.title, 34) + ' »', 'open', { nodeId: best.nodeId }));
                if (quick) sugg.push(sug('Planifier la plus courte (' + U.formatDuration(quick.durationMin || 15) + ')', 'schedule', { nodeId: quick.id, durationMin: quick.durationMin || 15 }));
                list.push({
                    id: 'stalled:project', type: 'stalled', nodeId: best ? best.nodeId : null,
                    severity: Math.max(1, (idle >= 14 ? 3 : 2) - (recent ? 1 : 0)),
                    message: (pace.lastDone ? 'Aucune étape terminée depuis ' + count(idle, 'jour', 'jours') + ' (dernière le ' + fmtDay(pace.lastDone) + ')' : 'Aucune étape terminée depuis la création du projet, il y a ' + count(idle, 'jour', 'jours')) + ', alors que ' + count(open.length, 'étape est prête', 'étapes sont prêtes') + '. Un petit pas suffit à relancer l’élan.',
                    suggestions: sugg
                });
            }
        }

        /* -- Risques de pilotage -- */
        if (project.deadline && U.isISO(project.deadline) && global < 100 && core.parts.length) {
            if (project.deadline < core.today) {
                const late = U.diffDays(project.deadline, core.today);
                list.push({
                    id: 'risk:deadline', type: 'risk', nodeId: null, severity: 3,
                    message: 'L’échéance du ' + fmtDay(project.deadline) + ' est dépassée de ' + count(late, 'jour', 'jours') + ' et l’avancement atteint ' + pct(global) + '. Il est temps de réviser le calendrier ou le périmètre.',
                    suggestions: [sug('Réviser l’échéance du projet', 'open', { target: 'project', field: 'deadline' }), ranking[0] ? sug('Traiter la prochaine étape', 'open', { nodeId: ranking[0].nodeId }) : null].filter(Boolean)
                });
            } else if (forecast.onTrack === false && forecast.estimatedDate) {
                const lag = U.diffDays(project.deadline, forecast.estimatedDate);
                list.push({
                    id: 'risk:forecast', type: 'risk', nodeId: null, severity: lag > 30 ? 3 : (lag > 7 ? 2 : 1),
                    message: 'À la cadence actuelle (' + U.formatDuration(forecast.actualPerWeek || forecast.plannedPerWeek) + ' par semaine), la fin est estimée au ' + fmtDay(forecast.estimatedDate) + ', soit ' + count(lag, 'jour', 'jours') + ' après l’échéance. Il faudrait environ ' + U.formatDuration(forecast.requiredPerWeek) + ' par semaine.',
                    suggestions: [
                        ranking[0] ? sug('Planifier la prochaine étape', 'schedule', { nodeId: ranking[0].nodeId, durationMin: ranking[0].node.durationMin || 60 }) : null,
                        sug('Réviser l’échéance du projet', 'open', { target: 'project', field: 'deadline' })
                    ].filter(Boolean)
                });
            }
        }
        if (core.loopAdherence !== null && core.loopAdherence < 50) {
            const worst = core.nodes.map(n => core.st[n.id]).filter(r => r.adherence && !r.skipped).sort((a, b) => a.adherence.ratio - b.adherence.ratio)[0];
            list.push({
                id: 'risk:loops', type: 'risk', nodeId: worst ? worst.id : null, severity: core.loopAdherence < 30 ? 3 : 2,
                message: 'La régularité des cadences est de ' + pct(core.loopAdherence) + ' sur ' + LOOP_WINDOW + ' jours' + (worst ? ' ; ' + nameOf(worst.id) + ' est la plus à la traîne' : '') + '. Mieux vaut une cadence plus légère mais tenue.',
                suggestions: worst ? [sug('Planifier la cadence dans l’Agenda', 'schedule', { nodeId: worst.id, durationMin: worst.node.durationMin || 30 }), sug('Ouvrir la cadence', 'open', { nodeId: worst.id })] : []
            });
        }
        const pastSlots = core.slots.done + core.slots.missed;
        if (pastSlots >= 3 && core.slots.done / pastSlots < 0.5) {
            list.push({
                id: 'risk:reliability', type: 'risk', nodeId: null, severity: core.slots.done / pastSlots < 0.3 ? 3 : 2,
                message: 'Seuls ' + core.slots.done + ' créneau' + (core.slots.done > 1 ? 'x' : '') + ' sur ' + pastSlots + ' ont été tenus. Des créneaux plus courts ou mieux placés augmentent la fiabilité d’exécution.',
                suggestions: [sug('Replanifier les créneaux manqués', 'schedule', { reschedule: true, batch: true })]
            });
        }
        if (core.hasCycle) {
            list.push({
                id: 'risk:cycle', type: 'risk', nodeId: null, severity: 2,
                message: 'Le graphe contient une dépendance circulaire : certaines étapes ne pourront jamais être déverrouillées. Supprimez l’une des liaisons concernées.',
                suggestions: [sug('Inspecter le graphe', 'open', { target: 'graph' })]
            });
        }

        list.sort((a, b) => (b.severity - a.severity) || ((BOTTLENECK_ORDER[a.type] || 0) - (BOTTLENECK_ORDER[b.type] || 0)) || String(a.id).localeCompare(String(b.id)));
        return list;
    }

    /* ----------------------------------------------------------------------
       8. COACH & RAPPEL DE VISION
       ---------------------------------------------------------------------- */
    function clip(s, n) { return U.truncate(String(s || '').replace(/\s+/g, ' ').trim(), n); }

    function visionTail(project, seed) {
        const v = clip(project.vision, 130);
        const o = clip(project.objective, 130);
        if (v) return pick(['Rappel de vision : « ' + v + ' ».', 'Gardez le cap : « ' + v + ' ».', 'Votre vision : « ' + v + ' ».'], seed);
        if (o) return pick(['Objectif visé : « ' + o + ' ».', 'Rappel de l’objectif : « ' + o + ' ».'], seed);
        return '';
    }

    function durationHint(node) {
        const d = num(node && node.durationMin, 0);
        return d > 0 ? ' (' + U.formatDuration(d) + ')' : '';
    }

    function buildCoach(project, ctx, justReached) {
        const vision = String(project.vision || '').trim();
        const objective = String(project.objective || '').trim();
        const g = ctx.global;
        const seed = hashStr(String(project.id) + '|' + today() + '|' + Math.floor(g / 5) + '|' + (justReached || 0));
        const tail = visionTail(project, seed);
        const nb = ctx.nextNode;
        const nbName = nb ? quote(nb.title, 44) : '';
        const goal = objective ? quote(clip(objective, 70)) : 'l’objectif du projet';
        const out = (headline, message, tone) => ({ headline: headline, message: (message + (tail ? ' ' + tail : '')).trim(), tone: tone, vision: vision, objective: objective });
        const bn = ctx.bottlenecks;
        const overdueCount = bn.filter(b => b.type === 'overdue').length;
        const fc = ctx.forecast;
        const remaining = Math.max(0, ctx.nodesTotal - ctx.nodesDone);

        if (!ctx.nodesTotal) {
            return out(pick(['Une direction à construire', 'Tout commence par un jalon'], seed),
                'Ce projet ne contient encore aucune étape comptabilisée. Posez un jalon de départ, puis reliez trois à cinq actions concrètes vers ' + goal + '.', 'calm');
        }
        if (g >= 100 || (ctx.nodesDone === ctx.nodesTotal)) {
            return out(pick(['Mission accomplie', 'Objectif atteint', 'Cap franchi avec rigueur'], seed),
                'Toutes les étapes de ' + quote(project.title, 50) + ' sont terminées' + (objective ? ' : ' + goal + ' est atteint' : '') + '. Prenez le temps de mesurer le chemin parcouru, puis fixez la prochaine ambition.', 'celebrate');
        }
        if (justReached) {
            const next = ctx.nextNode ? ' Prochaine étape : ' + nbName + durationHint(nb) + '.' : '';
            const titles = { 25: 'Premier quart franchi', 50: 'Mi-parcours atteint', 75: 'Les trois quarts sont acquis', 100: 'Palier final atteint' };
            return out(titles[justReached] || ('Palier des ' + justReached + ' % franchi'),
                'Le palier des ' + justReached + ' % est franchi : ce résultat vient de la régularité, pas de la chance.' + next, 'celebrate');
        }
        const lateDeadline = fc.daysLeft !== null && fc.daysLeft < 0;
        const badForecast = fc.onTrack === false && fc.slackDays !== null && fc.slackDays <= -14;
        if (lateDeadline || overdueCount >= 2 || badForecast) {
            const parts = [];
            if (lateDeadline) parts.push('L’échéance du ' + fmtDay(fc.deadline) + ' est dépassée de ' + count(-fc.daysLeft, 'jour', 'jours') + '.');
            else if (badForecast) parts.push('À la cadence actuelle, la fin est estimée au ' + fmtDay(fc.estimatedDate) + ', soit ' + count(-fc.slackDays, 'jour', 'jours') + ' après l’échéance.');
            if (overdueCount) parts.push(count(overdueCount, 'étape est en retard', 'étapes sont en retard') + '.');
            if (nb) parts.push('Concentrez-vous sur ' + nbName + durationHint(nb) + ', puis replanifiez le reste calmement.');
            return out(pick(['Le calendrier se resserre', 'Retard à rattraper', 'Il est temps de resserrer l’exécution'], seed), parts.join(' '), 'push');
        }
        const stalled = bn.find(b => b.type === 'stalled');
        if (stalled) {
            return out(pick(['Reprenez l’élan', 'Un seul pas suffit pour repartir', 'Le projet attend votre prochain geste'], seed),
                (ctx.idleDays > 0 ? 'Rien n’a été terminé depuis ' + count(ctx.idleDays, 'jour', 'jours') + '. ' : '') + (nb ? 'Choisissez ' + nbName + durationHint(nb) + ' : une seule étape remet tout en mouvement.' : 'Ouvrez le graphe et choisissez une étape à terminer aujourd’hui.'), 'push');
        }
        if (ctx.nodesDone === 0 && g < 5) {
            return out(pick(['Premier pas', 'Le démarrage compte double', 'Lancez la machine'], seed),
                'Le projet est prêt à démarrer' + (nb ? ' : commencez par ' + nbName + durationHint(nb) : '') + '. Les premières victoires créent l’élan qui portera la suite.', 'calm');
        }
        if (g >= 80) {
            return out(pick(['Dernière ligne droite', 'Le but est en vue', 'Ne relâchez pas maintenant'], seed),
                'Plus que ' + count(remaining, 'étape', 'étapes') + ' avant ' + goal + '.' + (nb ? ' Concentrez-vous sur ' + nbName + durationHint(nb) + '.' : ''), 'push');
        }
        if (fc.onTrack === false) {
            return out(pick(['Léger retard à rattraper', 'La trajectoire demande un ajustement'], seed),
                'À ce rythme, la fin est estimée au ' + fmtDay(fc.estimatedDate) + ', après l’échéance du ' + fmtDay(fc.deadline) + '. ' + (nb ? 'Avancer sur ' + nbName + ' aujourd’hui réduit déjà l’écart.' : 'Revoyez le périmètre ou la cadence.'), 'push');
        }
        if (ctx.streak.current >= 3) {
            return out(ctx.streak.current + ' jours d’élan consécutifs',
                'Série en cours : ' + count(ctx.streak.current, 'jour', 'jours') + ' (record : ' + ctx.streak.best + '). ' + (nb ? 'Prolongez-la avec ' + nbName + durationHint(nb) + '.' : 'Maintenez ce rythme.'), 'calm');
        }
        if (ctx.velocity >= 70 && g >= 25) {
            return out(pick(['Rythme soutenu', 'Une cadence exemplaire'], seed),
                'La vélocité est à ' + ctx.velocity + ' / 100 : l’avancement atteint ' + pct(g) + '.' + (nb ? ' Prochaine étape : ' + nbName + durationHint(nb) + '.' : ''), 'calm');
        }
        return out(pick(['Cap maintenu', 'Avancer sans se disperser', 'Une étape à la fois'], seed),
            pct(g) + ' accompli.' + (nb ? ' Prochaine étape : ' + nbName + durationHint(nb) + '.' : '') + (fc.estimatedDate && fc.estimatedDate > today() ? ' À ce rythme, la fin est estimée au ' + fmtDay(fc.estimatedDate) + '.' : ''), 'calm');
    }

    const REMINDERS = {
        trigger: [
            (t, v, w) => 'Lancer ' + t + ' donne le coup d’envoi vers ' + v + '.',
            (t, v, w) => 'Tout grand cap commence par un jalon : ' + t + ' ouvre la route vers ' + v + '.',
            (t, v, w) => 'Poser ' + t + ' rend ' + v + ' concret et mesurable.'
        ],
        action: [
            (t, v, w) => t + ' est une étape concrète vers ' + v + w + '.',
            (t, v, w) => 'Chaque action compte : ' + t + ' rapproche de ' + v + w + '.',
            (t, v, w) => 'Ce que vous accomplissez avec ' + t + ' construit ' + v + '.',
            (t, v, w) => 'Terminer ' + t + ' fait avancer ' + v + w + '.'
        ],
        gate: [
            (t, v, w) => 'Trancher ' + t + ' clarifie la route vers ' + v + '.',
            (t, v, w) => 'Une décision nette sur ' + t + ' évite de s’éloigner de ' + v + '.',
            (t, v, w) => 'Décider ' + t + ' : choisir, c’est déjà avancer vers ' + v + '.'
        ],
        loop: [
            (t, v, w) => 'La régularité de ' + t + ' est ce qui rend ' + v + ' durable.',
            (t, v, w) => t + ' : la constance d’aujourd’hui fabrique ' + v + '.',
            (t, v, w) => 'Une cadence tenue avec ' + t + ' pèse plus que de rares coups d’éclat vers ' + v + '.'
        ],
        blocker: [
            (t, v, w) => 'Lever ' + t + ' protège ' + v + ' des mauvaises surprises.',
            (t, v, w) => 'Anticiper ' + t + ' garde la trajectoire vers ' + v + ' dégagée.',
            (t, v, w) => 'Neutraliser ' + t + ' libère l’énergie pour ' + v + '.'
        ],
        outcome: [
            (t, v, w) => t + ' est la preuve tangible de ' + v + w + '.',
            (t, v, w) => 'Mesurer ' + t + ', c’est transformer ' + v + ' en résultat vérifiable.',
            (t, v, w) => 'Atteindre ' + t + ' fait franchir un cap décisif vers ' + v + w + '.'
        ]
    };

    function visionReminderFor(projectRef, nodeId) {
        const project = resolveProject(projectRef);
        if (!project) return '';
        const n = nodesOf(project).find(x => sameId(x.id, nodeId));
        if (!n) return '';
        const vision = clip(project.vision, 100);
        const objective = clip(project.objective, 100);
        const v = vision ? '« ' + vision + ' »' : (objective ? 'l’objectif « ' + objective + ' »' : 'votre projet ' + quote(project.title, 40));
        const state = getNodeState(project, nodeId);
        const share = state ? Math.round(state.weightShare) : 0;
        const w = share >= 1 ? ' (' + share + ' % du projet)' : '';
        const list = REMINDERS[n.type] || REMINDERS.action;
        const fn = list[hashStr(String(nodeId) + '|' + (project.vision || '') + '|' + today()) % list.length];
        return fn(quote(n.title, 40), v, w);
    }

    /* ----------------------------------------------------------------------
       9. ANALYSE COMPLÈTE + CACHE (signature légère du projet)
       ---------------------------------------------------------------------- */
    function emptyAnalysis(project) {
        const p = project || {};
        const ms = computeMilestones(0);
        return {
            progress: { global: 0, workflows: 0, agenda: null, velocity: 0 },
            breakdown: { nodesTotal: 0, nodesDone: 0, nodesSkipped: 0, weightDone: 0, weightTotal: 0, slotsPlanned: 0, slotsDone: 0, slotsMissed: 0, slotsUpcoming: 0, loopAdherence: null, kpiAvg: null },
            nodeStates: {}, nextBest: null, ranking: [], bottlenecks: [],
            streak: { current: 0, best: 0, lastDate: '', week: [] },
            milestones: ms,
            forecast: { estimatedDate: '', daysLeft: null, onTrack: null, remainingMinutes: 0, requiredPerWeek: 0, actualPerWeek: 0 },
            coach: { headline: 'Un projet à construire', message: 'Ajoutez un premier jalon pour donner une direction à ce projet.', tone: 'calm', vision: String(p.vision || ''), objective: String(p.objective || '') }
        };
    }

    function buildBundle(project) {
        const core = computeCore(project);
        const pace = computePace(project, core);
        const velocity = computeVelocity(project, core, pace);
        const ranked = rankCandidates(core);
        const ranking = ranked.map(c => ({ nodeId: c.nodeId, score: c.score }));
        const allDone = core.nodesTotal > 0 && core.nodesDone === core.nodesTotal;
        let workflows = core.workflows;
        if (!allDone && workflows > 99.9) workflows = 99.9;
        workflows = round1(workflows);
        const manual = project.progressMode === 'manual';
        const global = manual ? round1(clamp(num(project.manualProgress), 0, 100)) : workflows;
        const streak = computeStreak(project, core);
        const forecast = computeForecast(project, core, pace);
        const nextBest = ranked.length ? { nodeId: ranked[0].nodeId, score: ranked[0].score, reasons: ranked[0].reasons } : null;
        const bottlenecks = buildBottlenecks(project, core, ranked, forecast, streak, pace, global);

        const nodeStates = {};
        core.nodes.forEach(n => {
            const r = core.st[n.id];
            nodeStates[n.id] = {
                stored: r.stored, effective: r.effective, unlocked: r.unlocked, blockedBy: r.blockedBy.slice(), reason: r.reason,
                depth: r.depth, weightShare: round2(r.share), contribution: round2(r.contribution), progress: round2(r.progress),
                nextSlot: r.nextSlot ? { date: r.nextSlot.date, start: r.nextSlot.start } : null, overdue: r.overdue,
                type: r.type, decision: r.type === 'gate' ? r.branch : null, continuous: r.continuous
            };
        });

        const analysis = {
            progress: { global: global, workflows: workflows, agenda: computeAgendaScore(core), velocity: velocity },
            breakdown: {
                nodesTotal: core.nodesTotal, nodesDone: core.nodesDone, nodesSkipped: core.nodesSkipped,
                weightDone: round2(core.weightDone), weightTotal: round2(core.wTotal),
                slotsPlanned: core.slots.planned, slotsDone: core.slots.done, slotsMissed: core.slots.missed, slotsUpcoming: core.slots.upcoming,
                loopAdherence: core.loopAdherence, kpiAvg: core.kpiAvg
            },
            nodeStates: nodeStates,
            nextBest: nextBest,
            ranking: ranking,
            bottlenecks: bottlenecks,
            streak: { current: streak.current, best: streak.best, lastDate: streak.lastDate, week: streak.week },
            milestones: computeMilestones(global),
            forecast: forecast,
            coach: null
        };
        const nextNode = nextBest ? core.byId[nextBest.nodeId] : null;
        analysis.coach = buildCoach(project, {
            global: global, nodesTotal: core.nodesTotal, nodesDone: core.nodesDone, nextNode: nextNode, bottlenecks: bottlenecks,
            forecast: forecast, streak: streak, velocity: velocity,
            idleDays: Math.max(0, U.diffDays(pace.lastDone || pace.created, core.today))
        }, null);
        analysis._ctx = null;
        delete analysis._ctx;
        return { analysis: analysis, core: core, pace: pace, ranked: ranked, streakFull: streak };
    }

    /* Signature légère : tout ce qui influence le résultat (statuts, arêtes, checklists, créneaux, données clés, date). */
    function signature(project) {
        const g = project.graph || {};
        const nodes = Array.isArray(g.nodes) ? g.nodes : [];
        const edges = Array.isArray(g.edges) ? g.edges : [];
        const m = project.metrics || {};
        const p = [
            String(project.id), project.progressMode, project.manualProgress, project.deadline, project.vision, project.objective, project.title,
            project.createdAt, m.bestStreak, m.lastExecutionDate, Array.isArray(m.completions) ? m.completions.length : 0, today(), nodes.length, edges.length
        ];
        for (let i = 0; i < edges.length; i++) { const e = edges[i]; if (e) p.push(e.from + '>' + e.fromPort + '>' + e.to); }
        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            if (!n) continue;
            const d = n.data || {};
            p.push('#' + n.id, n.type, n.status, n.weight, n.durationMin, n.priority, n.dueDate, n.doneAt, n.doneVia, n.title, n.createdAt, n.x, n.y);
            if (Array.isArray(n.checklist) && n.checklist.length) {
                let s = '';
                for (let k = 0; k < n.checklist.length; k++) s += n.checklist[k] && n.checklist[k].done ? '1' : '0';
                p.push('c' + s);
            }
            const slots = n.schedule && n.schedule.slots;
            if (Array.isArray(slots)) for (let k = 0; k < slots.length; k++) { const s = slots[k]; if (s) p.push(s.date + s.start + s.end + s.state + (s.id || '')); }
            switch (n.type) {
                case 'gate': {
                    let c = '';
                    if (Array.isArray(d.criteria)) for (let k = 0; k < d.criteria.length; k++) c += d.criteria[k] && d.criteria[k].met ? '1' : '0';
                    p.push(d.decision, d.mode, c, d.yesLabel, d.noLabel);
                    break;
                }
                case 'loop': {
                    const cad = d.cadence || {};
                    p.push(d.targetCount, d.doneCount, d.streak, cad.kind, cad.timesPerPeriod, Array.isArray(cad.daysOfWeek) ? cad.daysOfWeek.join('') : '');
                    p.push(d.history ? hashStr(JSON.stringify(d.history)) : 0);
                    break;
                }
                case 'blocker': p.push(d.resolved, String(d.friction || '').slice(0, 40)); break;
                case 'outcome': p.push(d.kpiCurrent, d.kpiTarget); break;
                default: break;
            }
        }
        return p.join('|');
    }

    const cache = new Map();
    function getBundle(project) {
        if (!project || !project.graph) return null;
        const key = String(project.id);
        const sig = signature(project);
        const hit = cache.get(key);
        if (hit && hit.sig === sig && hit.project === project) return hit;
        const bundle = buildBundle(project);
        bundle.sig = sig;
        bundle.project = project;
        cache.delete(key);
        cache.set(key, bundle);
        if (cache.size > 60) cache.delete(cache.keys().next().value);
        return bundle;
    }
    function invalidate(projectId) {
        if (projectId === undefined || projectId === null) cache.clear();
        else cache.delete(String(projectId));
    }

    function analyze(projectRef) {
        const project = resolveProject(projectRef);
        if (!project || !project.graph) return emptyAnalysis(project);
        return getBundle(project).analysis;
    }

    function getNodeState(projectRef, nodeId) {
        const project = resolveProject(projectRef);
        if (!project || !project.graph) return null;
        return getBundle(project).analysis.nodeStates[nodeId] || null;
    }
    function isUnlocked(projectRef, nodeId) {
        const s = getNodeState(projectRef, nodeId);
        return !!(s && s.unlocked);
    }
    function labelForEffective(status) {
        return EFFECTIVE_LABELS[status] || (LP.STATUS_META && LP.STATUS_META[status] && LP.STATUS_META[status].label) || String(status || '');
    }
    /* Progression 0..1 d'un nœud (état calculé ; repli sur une estimation locale si le nœud est hors graphe). */
    function nodeProgress(projectRef, node) {
        const project = resolveProject(projectRef);
        if (!node) return 0;
        const s = project ? getNodeState(project, node.id) : null;
        if (s) return s.progress;
        if (node.status === 'done') return 1;
        const cl = checklistStats(node);
        const ss = slotStats(node, today());
        return clamp(Math.max(cl.ratio * PARTIAL_CAP, ss.total ? (ss.done / ss.total) * PARTIAL_CAP : 0), 0, 0.99);
    }

    /* ----------------------------------------------------------------------
       10. MUTATIONS MÉTIER (toutes historisées, via LP.Store)
       ---------------------------------------------------------------------- */
    function fail(reason, extra) { return Object.assign({ ok: false, reason: reason }, extra || {}); }
    function findNode(project, nodeId) { return nodesOf(project).find(n => sameId(n.id, nodeId)) || null; }
    function nowStamp() { return new Date().toISOString(); }

    /* Applique un patch via le Store (historique + recalcul) ; repli minimal si le Store est absent. */
    function patchNode(project, nodeId, patch, opts) {
        opts = opts || {};
        if (LP.Store && LP.Store.updateNode && LP.Store.get(project.id)) return LP.Store.updateNode(project.id, nodeId, patch, opts);
        const n = findNode(project, nodeId);
        if (!n) return null;
        Object.keys(patch).forEach(k => {
            const v = patch[k];
            if (k === 'data') Object.assign(n.data = n.data || {}, U.deepClone(v));
            else if (k === 'schedule') n.schedule = { slots: (v.slots || []).map(s => Object.assign({}, s)) };
            else if (k === 'checklist') n.checklist = (v || []).map(c => Object.assign({}, c));
            else n[k] = v;
        });
        n.updatedAt = nowStamp();
        emit(LP.EV && LP.EV.NODE_CHANGED, { projectId: project.id, nodeId: n.id, patch: patch, reason: opts.reason || 'update', source: null });
        recompute(project, { silent: false });
        return n;
    }

    function withoutHistory(fn) {
        const H = LP.History;
        if (H && H.suspend) {
            H.suspend();
            try { return fn(); } finally { H.resume(); }
        }
        return fn();
    }

    function addCompletion(project, nodeId, date) {
        project.metrics = project.metrics || {};
        const list = Array.isArray(project.metrics.completions) ? project.metrics.completions : (project.metrics.completions = []);
        const idx = list.findIndex(c => c && sameId(c.nodeId, nodeId));
        if (idx >= 0) list[idx].date = date;
        else list.push({ nodeId: nodeId, date: date });
        if (list.length > COMPLETIONS_MAX) list.splice(0, list.length - COMPLETIONS_MAX);
    }

    /* Passe les créneaux planifiés d'un nœud à 'done' (jusqu'à `maxDate`) ou ramène 'done' → 'planned'. */
    function remapSlots(node, mode, opts) {
        opts = opts || {};
        const changed = [];
        const todayIso = today();
        const slots = slotsOf(node).map(s => {
            const state = s.state || 'planned';
            if (mode === 'done' && state === 'planned' && s.date && (opts.date ? s.date === opts.date : s.date <= todayIso)) {
                changed.push(s);
                return Object.assign({}, s, { state: 'done' });
            }
            if (mode === 'planned' && state === 'done' && (!opts.date || s.date === opts.date)) {
                changed.push(s);
                return Object.assign({}, s, { state: 'planned' });
            }
            return s;
        });
        return { slots: slots, changed: changed };
    }

    let agendaBusy = false;
    function syncAgenda(projectId, nodeId, changedSlots, done) {
        if (!LP.Agenda || agendaBusy) return;
        agendaBusy = true;
        try {
            changedSlots.forEach(s => {
                if (s.eventId !== null && s.eventId !== undefined && s.eventId !== '' && LP.Agenda.setEventDone) LP.Agenda.setEventDone(s.eventId, done);
            });
            if (LP.Agenda.pushNode) LP.Agenda.pushNode(projectId, nodeId);
        } catch (e) { console.error('[LP.Engine] synchronisation Agenda', e); }
        finally { agendaBusy = false; }
    }

    function unlockedSet(analysis) {
        const set = {};
        Object.keys(analysis.nodeStates).forEach(id => { const s = analysis.nodeStates[id]; set[id] = { unlocked: s.unlocked, effective: s.effective }; });
        return set;
    }

    /* --- completeNode --- */
    function completeNode(projectRef, nodeId, opts) {
        opts = opts || {};
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        const via = (opts.via === 'agenda' || opts.via === 'focus') ? opts.via : 'workflow';
        const before = analyze(project);
        const prev = unlockedSet(before);
        const state = before.nodeStates[node.id];
        if (node.status === 'done') return { ok: true, already: true, reason: 'Déjà terminé.' };
        if (state.effective === 'skipped' && !opts.force) return fail('Cette branche n’a pas été retenue : l’étape est ignorée.', { skipped: true });
        if (!state.unlocked && state.effective !== 'done' && !opts.force) {
            return fail(state.reason || 'Les étapes précédentes ne sont pas terminées.', { locked: true, blockedBy: state.blockedBy.slice() });
        }
        const dataPatch = Object.assign({}, opts._data || {});
        let label = opts._label || 'Étape terminée : ' + quote(node.title, 40);
        if (node.type === 'gate') {
            let decision = (opts.decision === 'yes' || opts.decision === 'no') ? opts.decision : manualDecision(node);
            if (!decision) { const cs = criteriaState(node); if (cs.has && cs.satisfied) decision = 'yes'; }
            if (!decision && opts.force) decision = 'yes';
            if (!decision) return fail('Une décision (Oui / Non) est requise pour valider ce nœud.', { needsDecision: true });
            dataPatch.decision = decision;
            if (!opts._label) label = 'Décision ' + quote(node.title, 36) + ' : ' + decisionLabel(node, decision);
        } else if (node.type === 'blocker') {
            dataPatch.resolved = true;
            if (!opts._label) label = 'Risque levé : ' + quote(node.title, 40);
        } else if (node.type === 'trigger' && !opts._label) {
            label = 'Jalon atteint : ' + quote(node.title, 40);
        } else if (node.type === 'outcome' && dataPatch.doneByKpi === undefined) {
            dataPatch.doneByKpi = false;
        }
        const marked = (via === 'agenda' || node.type === 'loop') ? { slots: slotsOf(node), changed: [] } : remapSlots(node, 'done');
        const patch = { status: 'done', doneAt: nowStamp(), doneVia: via };
        if (Object.keys(dataPatch).length) patch.data = dataPatch;
        if (marked.changed.length) patch.schedule = { slots: marked.slots };
        addCompletion(project, node.id, today());
        patchNode(project, node.id, patch, { label: label, reason: 'complete' });
        const after = analyze(project);
        const unlocked = [], skipped = [];
        Object.keys(after.nodeStates).forEach(id => {
            const a = after.nodeStates[id], b = prev[id];
            if (!b) return;
            if (a.unlocked && !b.unlocked && a.effective !== 'done' && a.effective !== 'skipped') {
                const nn = findNode(project, id);
                unlocked.push({ id: id, title: nn ? nn.title : '' });
            }
            if (a.effective === 'skipped' && b.effective !== 'skipped') skipped.push(id);
        });
        emit(LP.EV && LP.EV.NODE_COMPLETED, { projectId: project.id, nodeId: node.id, via: via });
        if (via !== 'agenda') syncAgenda(project.id, node.id, marked.changed, true);
        return { ok: true, nodeId: node.id, via: via, unlocked: unlocked, skipped: skipped, progress: after.progress.global, analysis: after };
    }

    /* --- reopenNode --- */
    function reopenNode(projectRef, nodeId, opts) {
        opts = opts || {};
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        const state = analyze(project).nodeStates[node.id];
        const manualBlock = node.status === 'blocked' && node.type !== 'blocker';
        if (node.status !== 'done' && state.effective !== 'done' && !manualBlock) return { ok: true, unchanged: true };
        const d = dataOf(node);
        const dataPatch = {};
        if (node.type === 'gate') {
            dataPatch.decision = null;
            dataPatch.criteria = (Array.isArray(d.criteria) ? d.criteria : []).map(c => Object.assign({}, c, { met: false }));
        } else if (node.type === 'blocker') {
            dataPatch.resolved = false;
        } else if (node.type === 'loop') {
            const ls = loopStats(node);
            if (ls.target > 0 && ls.doneCount >= ls.target) dataPatch.doneCount = Math.max(0, ls.target - 1);
        } else if (node.type === 'outcome') {
            const target = num(d.kpiTarget, 0);
            if (target > 0 && num(d.kpiCurrent, 0) >= target) dataPatch.kpiCurrent = Math.round(target * 0.9 * 100) / 100;
            dataPatch.doneByKpi = false;
        }
        Object.assign(dataPatch, opts._data || {});
        const marked = remapSlots(node, 'planned');
        const patch = { status: 'pending', doneAt: null, doneVia: '' };
        if (Object.keys(dataPatch).length) patch.data = dataPatch;
        if (marked.changed.length) patch.schedule = { slots: marked.slots };
        patchNode(project, node.id, patch, { label: opts._label || 'Étape rouverte : ' + quote(node.title, 40), reason: 'reopen' });
        syncAgenda(project.id, node.id, marked.changed, false);
        return { ok: true, nodeId: node.id, analysis: analyze(project) };
    }

    /* --- Décisions --- */
    function setGateDecision(projectRef, nodeId, decision) {
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        if (node.type !== 'gate') return fail('Ce nœud n’est pas une décision.');
        if (decision === null || decision === undefined || decision === '') {
            return reopenNode(project, nodeId, { _label: 'Décision annulée : ' + quote(node.title, 40) });
        }
        if (decision !== 'yes' && decision !== 'no') return fail('Décision invalide : « yes » ou « no » attendu.');
        const state = getNodeState(project, nodeId);
        if (node.status === 'done' || (state && state.effective === 'done')) {
            const changed = manualDecision(node) !== decision;
            if (node.status === 'done' && !changed && dataOf(node).decision === decision) return { ok: true, unchanged: true, decision: decision };
            patchNode(project, nodeId, { status: 'done', doneAt: node.doneAt || nowStamp(), doneVia: node.doneVia || 'workflow', data: { decision: decision } },
                { label: 'Décision modifiée : ' + quote(node.title, 36) + ' → ' + decisionLabel(node, decision), reason: 'decision' });
            return { ok: true, changed: true, decision: decision, analysis: analyze(project) };
        }
        if (state && state.unlocked) return completeNode(project, nodeId, { via: 'workflow', decision: decision });
        patchNode(project, nodeId, { data: { decision: decision } }, { label: 'Décision anticipée : ' + quote(node.title, 36) + ' → ' + decisionLabel(node, decision), reason: 'decision' });
        return { ok: true, deferred: true, decision: decision, analysis: analyze(project) };
    }

    /* Coche / décoche un critère ; si la décision devient automatique, elle est enregistrée. */
    function setCriterion(projectRef, nodeId, criterionId, met) {
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node || node.type !== 'gate') return fail('Ce nœud n’est pas une décision.');
        const list = Array.isArray(dataOf(node).criteria) ? dataOf(node).criteria : [];
        const crit = list.find(c => c && sameId(c.id, criterionId));
        if (!crit) return fail('Critère introuvable.');
        const value = met === undefined ? !crit.met : !!met;
        const criteria = list.map(c => (c && sameId(c.id, criterionId)) ? Object.assign({}, c, { met: value }) : c);
        patchNode(project, nodeId, { data: { criteria: criteria } }, { label: 'Critère ' + (value ? 'validé' : 'décoché') + ' : « ' + U.truncate(crit.text || '', 40) + ' »', reason: 'criteria' });
        const state = getNodeState(project, nodeId);
        let auto = false;
        if (state && state.effective === 'done' && node.status !== 'done' && !manualDecision(node)) {
            const r = withoutHistory(() => completeNode(project, nodeId, { via: 'workflow' }));
            auto = !!(r && r.ok);
        }
        return { ok: true, met: value, autoDecided: auto, analysis: analyze(project) };
    }

    function setBlockerResolved(projectRef, nodeId, resolved) {
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        if (node.type !== 'blocker') return fail('Ce nœud n’est pas un risque.');
        if (resolved === false) return reopenNode(project, nodeId, { _label: 'Risque rouvert : ' + quote(node.title, 40) });
        return completeNode(project, nodeId, { via: 'workflow', force: true });
    }

    /* --- Cadences --- */
    function tickLoop(projectRef, nodeId, dateISO, flag, opts) {
        if (typeof dateISO === 'boolean') { opts = flag; flag = dateISO; dateISO = undefined; }
        opts = opts || {};
        flag = flag === undefined ? true : !!flag;
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        if (node.type !== 'loop') return fail('Ce nœud n’est pas une cadence.');
        const todayIso = today();
        const date = U.isISO(dateISO) ? dateISO : todayIso;
        if (date > todayIso) return fail('Une cadence ne peut pas être cochée à une date future.');
        const before = analyze(project);
        const state = before.nodeStates[node.id];
        if (!state.unlocked && state.effective !== 'done' && !opts.force) return fail(state.reason || 'Les étapes précédentes ne sont pas terminées.', { locked: true });
        const d = dataOf(node);
        const ls = loopStats(node);
        const hist = Object.assign({}, ls.hist);
        const had = tickValue(hist[date]) > 0;
        let doneCount = ls.doneCount;
        if (flag) {
            if (had) return { ok: true, unchanged: true, doneCount: doneCount, target: ls.target };
            hist[date] = true;
            doneCount++;
        } else {
            if (!had) return { ok: true, unchanged: true, doneCount: doneCount, target: ls.target };
            delete hist[date];
            doneCount = Math.max(0, doneCount - 1);
        }
        const tmp = { type: 'loop', createdAt: node.createdAt, data: Object.assign({}, d, { history: hist }) };
        const streaks = loopStreaks(tmp, todayIso);
        const bestStreak = Math.max(Math.floor(num(d.bestStreak, 0)), streaks.best);
        const marked = remapSlots(node, flag ? 'done' : 'planned', { date: date });
        const patch = { data: { history: hist, doneCount: doneCount, streak: streaks.current, bestStreak: bestStreak } };
        if (marked.changed.length) patch.schedule = { slots: marked.slots };
        let completed = false;
        if (ls.target > 0 && flag && doneCount >= ls.target && node.status !== 'done') {
            patch.status = 'done'; patch.doneAt = nowStamp(); patch.doneVia = 'workflow';
            completed = true;
            addCompletion(project, node.id, todayIso);
        } else if (ls.target > 0 && !flag && doneCount < ls.target && node.status === 'done') {
            patch.status = 'pending'; patch.doneAt = null; patch.doneVia = '';
        } else if (node.status === 'pending' && flag) {
            patch.status = 'active';
        }
        const label = flag ? 'Cadence tenue : ' + quote(node.title, 36) + ' (' + fmtDay(date) + ')' : 'Cadence décochée : ' + quote(node.title, 36) + ' (' + fmtDay(date) + ')';
        patchNode(project, node.id, patch, { label: completed ? 'Cadence accomplie : ' + quote(node.title, 36) : label, reason: 'tick' });
        if (completed) emit(LP.EV && LP.EV.NODE_COMPLETED, { projectId: project.id, nodeId: node.id, via: 'workflow' });
        syncAgenda(project.id, node.id, marked.changed, flag);
        return { ok: true, date: date, ticked: flag, doneCount: doneCount, target: ls.target, streak: streaks.current, bestStreak: bestStreak, completed: completed };
    }

    /* --- Checklist --- */
    function toggleChecklistItem(projectRef, nodeId, itemId) {
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        const list = checklistOf(node);
        const item = list.find(c => sameId(c.id, itemId));
        if (!item) return fail('Élément de checklist introuvable.');
        const updated = list.map(c => sameId(c.id, itemId) ? Object.assign({}, c, { done: !c.done }) : c);
        const nowDone = !item.done;
        const allChecked = updated.length > 0 && updated.every(c => c.done);
        patchNode(project, nodeId, { checklist: updated }, { label: (nowDone ? 'Checklist cochée : ' : 'Checklist décochée : ') + '« ' + U.truncate(item.text || '', 40) + ' »', reason: 'checklist' });
        const res = { ok: true, itemId: itemId, done: nowDone, allChecked: allChecked, suggestComplete: false, autoCompleted: false };
        if (allChecked && node.type === 'action' && node.status !== 'done') {
            res.suggestComplete = true;
            const state = getNodeState(project, nodeId);
            if (state && state.unlocked && state.effective !== 'skipped' && state.effective !== 'blocked') {
                const r = withoutHistory(() => completeNode(project, nodeId, { via: 'workflow' }));
                res.autoCompleted = !!(r && r.ok);
                res.completion = r;
            } else {
                res.reason = state ? state.reason : '';
            }
        }
        return res;
    }

    /* --- KPI --- */
    function updateKpi(projectRef, nodeId, current) {
        const project = resolveProject(projectRef);
        if (!project) return fail('Projet introuvable.');
        const node = findNode(project, nodeId);
        if (!node) return fail('Nœud introuvable.');
        if (node.type !== 'outcome' && node.type !== 'objective') return fail('Ce nœud n’est pas un résultat mesurable.');
        const v = typeof current === 'number' ? current : parseFloat(String(current).replace(',', '.'));
        if (!Number.isFinite(v)) return fail('Valeur invalide.');
        const d = dataOf(node);
        const target = num(d.kpiTarget, 0);
        const reached = target > 0 && v >= target;
        const unit = d.kpiUnit ? ' ' + d.kpiUnit : '';
        if (reached && node.status !== 'done') {
            const r = completeNode(project, nodeId, {
                via: 'workflow', force: true, _data: { kpiCurrent: v, doneByKpi: true },
                _label: 'Résultat atteint : ' + quote(node.title, 36) + ' (' + v + unit + ' / ' + target + unit + ')'
            });
            return Object.assign({ kpiCurrent: v, reached: true }, r);
        }
        if (!reached && node.status === 'done' && d.doneByKpi) {
            const r = reopenNode(project, nodeId, { _data: { kpiCurrent: v }, _label: 'KPI sous la cible : ' + quote(node.title, 36) });
            return Object.assign({ kpiCurrent: v, reached: false }, r);
        }
        patchNode(project, nodeId, { data: { kpiCurrent: v } }, { label: 'KPI mis à jour : ' + quote(node.title, 36) + ' = ' + v + unit, coalesceKey: 'kpi', reason: 'kpi' });
        return { ok: true, kpiCurrent: v, reached: reached, analysis: analyze(project) };
    }


    /* ----------------------------------------------------------------------
       11. RECALCUL, MÉTRIQUES, PALIERS & MIROIR LEGACY
       ---------------------------------------------------------------------- */
    function syncLegacyWorkflows(projectRef, analysis) {
        const project = resolveProject(projectRef);
        if (!project) return [];
        const states = (analysis && analysis.nodeStates) || analyze(project).nodeStates;
        const list = nodesOf(project)
            .filter(n => n.type === 'action')
            .map(n => {
                const st = states[n.id];
                return {
                    id: n.id,
                    title: String(n.title || ''),
                    done: st ? st.effective === 'done' : n.status === 'done'
                };
            });
        project.workflows = list;
        return list;
    }

    function recompute(projectRef, opts) {
        opts = opts || {};
        const silent = !!opts.silent;
        const project = resolveProject(projectRef);
        if (!project || !project.graph) return emptyAnalysis(project);

        const previous = round1(num(project.progress, 0));
        invalidate(project.id);
        const bundle = getBundle(project);
        const analysis = bundle.analysis;
        const nextProgress = round1(analysis.progress.global);

        project.progress = nextProgress;

        const m = project.metrics = (project.metrics && typeof project.metrics === 'object') ? project.metrics : {};
        m.streak = analysis.streak.current;
        m.bestStreak = Math.max(Math.floor(num(m.bestStreak, 0)), analysis.streak.best);
        if (analysis.streak.lastDate) m.lastExecutionDate = analysis.streak.lastDate;
        else if (typeof m.lastExecutionDate !== 'string') m.lastExecutionDate = '';
        if (!Array.isArray(m.completions)) m.completions = [];

        /* Historique journalier (1 point par jour, plafonné à HISTORY_MAX). */
        const hist = Array.isArray(m.history) ? m.history : (m.history = []);
        const t = today();
        const existingIdx = hist.findIndex(pt => pt && pt.date === t);
        if (existingIdx >= 0) {
            hist[existingIdx].progress = nextProgress;
        } else {
            hist.push({ date: t, progress: nextProgress });
            if (hist.length > HISTORY_MAX) hist.splice(0, hist.length - HISTORY_MAX);
        }

        /* Détection des paliers 25 / 50 / 75 / 100. */
        const prevReached = Array.isArray(m.reached)
            ? m.reached.filter(l => LEVELS.indexOf(l) >= 0)
            : [];
        const currentReached = LEVELS.filter(l => nextProgress + 1e-9 >= l);
        const newlyReached = silent
            ? []
            : currentReached.filter(l => prevReached.indexOf(l) < 0);

        /* Conserve uniquement les paliers <= avancement courant (retire ceux > progress). */
        m.reached = currentReached.slice();
        analysis.milestones.reached = currentReached.slice();
        analysis.milestones.next = LEVELS.find(l => l > nextProgress + 1e-9) || null;
        analysis.milestones.justReached = newlyReached.length ? newlyReached[newlyReached.length - 1] : null;

        if (analysis.milestones.justReached !== null) {
            const nextNode = analysis.nextBest ? bundle.core.byId[analysis.nextBest.nodeId] : null;
            analysis.coach = buildCoach(project, {
                global: nextProgress,
                nodesTotal: bundle.core.nodesTotal,
                nodesDone: bundle.core.nodesDone,
                nextNode: nextNode,
                bottlenecks: analysis.bottlenecks,
                forecast: analysis.forecast,
                streak: bundle.streakFull,
                velocity: analysis.progress.velocity,
                idleDays: Math.max(0, U.diffDays(bundle.pace.lastDone || bundle.pace.created, bundle.core.today))
            }, analysis.milestones.justReached);
        }

        /* Miroir legacy des nœuds action pour compatibilité avec le reste de l'application. */
        syncLegacyWorkflows(project, analysis);

        /* Rafraîchit la signature en cache après mise à jour des métriques. */
        bundle.sig = signature(project);

        if (!silent) {
            if (Math.abs(nextProgress - previous) >= 0.05) {
                emit(LP.EV && LP.EV.PROGRESS_CHANGED, {
                    projectId: project.id,
                    progress: nextProgress,
                    previous: previous,
                    analysis: analysis
                });
            }
            newlyReached.forEach(level => {
                emit(LP.EV && LP.EV.MILESTONE, { projectId: project.id, level: level });
            });
        }

        return analysis;
    }

    function recomputeAll() {
        const list = (LP.Store && LP.Store.all) ? LP.Store.all({ archived: true }) : [];
        let n = 0;
        list.forEach(p => {
            if (p && p.graph) {
                recompute(p, { silent: true });
                n++;
            }
        });
        return n;
    }

    /* ----------------------------------------------------------------------
       12. SIMULATION (LECTURE SEULE) & RUNNER D'EXÉCUTION GUIDÉE
       ---------------------------------------------------------------------- */
    function estimateStepMinutes(node, r) {
        const base = Math.max(0, num(node.durationMin, node.type === 'trigger' || node.type === 'gate' ? 15 : 60));
        if (node.type === 'loop') {
            const ls = loopStats(node);
            if (ls.target > 0) {
                const rem = Math.max(1, ls.target - ls.doneCount);
                return Math.round(rem * Math.max(10, num(node.durationMin, 30)));
            }
            return Math.max(10, num(node.durationMin, 30));
        }
        if (node.type === 'trigger' || node.type === 'gate') return Math.round(base);
        const remRatio = clamp(1 - num(r && r.progress, 0), 0.05, 1);
        return base > 0 ? Math.max(5, Math.round(base * remRatio)) : 0;
    }

    function chooseSimGateBranch(node, core, decisions) {
        if (decisions && (decisions[node.id] === 'yes' || decisions[node.id] === 'no')) {
            return decisions[node.id];
        }
        const manual = manualDecision(node);
        if (manual) return manual;
        const cs = criteriaState(node);
        if (cs.has && cs.satisfied) return 'yes';
        const out = core.out[node.id] || [];
        const hasYes = out.some(e => e.fromPort === 'yes');
        const hasNo = out.some(e => e.fromPort === 'no');
        if (hasYes) return 'yes';
        if (hasNo) return 'no';
        return 'yes';
    }

    function simulate(projectRef, opts) {
        opts = opts || {};
        const project = resolveProject(projectRef);
        const baseDate = U.isISO(opts.startDate) ? opts.startDate : today();
        if (!project || !project.graph) {
            return { steps: [], finalProgress: 0, finishDate: baseDate, totalMinutes: 0, skipped: [] };
        }

        const strategy = opts.strategy === 'topological' ? 'topological' : 'next-best';
        const hoursPerDay = num(opts.hoursPerDay, DEFAULT_HOURS_PER_DAY);
        const minPerDay = Math.max(15, (hoursPerDay > 0 ? hoursPerDay : DEFAULT_HOURS_PER_DAY) * 60);
        const decisions = (opts.decisions && typeof opts.decisions === 'object') ? opts.decisions : null;

        /* Copie profonde : ne jamais muter le projet réel ni polluer le cache. */
        const sim = U.deepClone(project);
        const steps = [];
        let cumulativeMinutes = 0;
        const visited = Object.create(null);
        const maxIter = nodesOf(sim).length * 2 + 20;

        for (let iter = 0; iter < maxIter; iter++) {
            const bundle = buildBundle(sim);
            const core = bundle.core;
            let chosenId = null;

            if (strategy === 'topological') {
                for (let i = 0; i < core.order.length; i++) {
                    const id = core.order[i];
                    const r = core.st[id];
                    if (!r || !r.unlocked || r.done || r.skipped || visited[id]) continue;
                    if (r.stored === 'blocked' && core.byId[id].type !== 'blocker') continue;
                    chosenId = id;
                    break;
                }
            } else {
                for (let i = 0; i < bundle.ranked.length; i++) {
                    const id = bundle.ranked[i].nodeId;
                    const r = core.st[id];
                    if (!r || r.done || r.skipped || visited[id]) continue;
                    chosenId = id;
                    break;
                }
                if (!chosenId) {
                    for (let i = 0; i < core.order.length; i++) {
                        const id = core.order[i];
                        const r = core.st[id];
                        if (!r || !r.unlocked || r.done || r.skipped || visited[id]) continue;
                        if (r.stored === 'blocked' && core.byId[id].type !== 'blocker') continue;
                        chosenId = id;
                        break;
                    }
                }
            }

            if (!chosenId) break;
            visited[chosenId] = true;

            const simNode = core.byId[chosenId];
            const r = core.st[chosenId];
            const stepMin = estimateStepMinutes(simNode, r);
            const startDayOffset = Math.floor(cumulativeMinutes / minPerDay);
            const stepStart = U.addDays(baseDate, startDayOffset);
            cumulativeMinutes += stepMin;
            const endDayOffset = Math.floor(Math.max(0, cumulativeMinutes - 1) / minPerDay);
            const stepEnd = U.addDays(baseDate, endDayOffset);

            let branch = null;
            let note = '';
            simNode.data = (simNode.data && typeof simNode.data === 'object') ? simNode.data : {};

            if (simNode.type === 'gate') {
                branch = chooseSimGateBranch(simNode, core, decisions);
                simNode.data.decision = branch;
                note = 'Branche retenue : ' + decisionLabel(simNode, branch);
            } else if (simNode.type === 'blocker') {
                simNode.data.resolved = true;
                note = 'Obstacle levé';
            } else if (simNode.type === 'loop') {
                const ls = loopStats(simNode);
                if (ls.target > 0) {
                    simNode.data.doneCount = ls.target;
                    note = 'Cadence complétée (' + count(ls.target, 'séance', 'séances') + ')';
                } else {
                    note = 'Cadence continue engagée';
                }
            } else if (simNode.type === 'outcome') {
                const target = num(simNode.data.kpiTarget, 0);
                if (target > 0) {
                    simNode.data.kpiCurrent = target;
                    simNode.data.doneByKpi = true;
                    note = 'Cible atteinte (' + target + (simNode.data.kpiUnit ? ' ' + simNode.data.kpiUnit : '') + ')';
                } else {
                    note = 'Résultat validé';
                }
            } else if (simNode.type === 'trigger') {
                note = 'Jalon franchi';
            } else {
                note = simNode.priority === 'critical'
                    ? 'Action critique exécutée'
                    : (simNode.priority === 'high' ? 'Action prioritaire exécutée' : 'Action exécutée');
            }

            simNode.status = 'done';
            simNode.doneAt = stepEnd;

            const after = buildBundle(sim).analysis;
            steps.push({
                index: steps.length,
                nodeId: simNode.id,
                title: String(simNode.title || ''),
                type: simNode.type,
                startDate: stepStart,
                endDate: stepEnd,
                cumulativeMinutes: cumulativeMinutes,
                progressAfter: after.progress.global,
                branch: branch,
                note: note
            });
        }

        const finalAnalysis = buildBundle(sim).analysis;
        const skipped = Object.keys(finalAnalysis.nodeStates)
            .filter(id => finalAnalysis.nodeStates[id] && finalAnalysis.nodeStates[id].effective === 'skipped');
        const finishDate = steps.length ? steps[steps.length - 1].endDate : baseDate;

        return {
            steps: steps,
            finalProgress: finalAnalysis.progress.global,
            finishDate: finishDate,
            totalMinutes: cumulativeMinutes,
            skipped: skipped
        };
    }

    function createRunner(projectId, opts) {
        opts = opts || {};
        let steps = simulate(projectId, opts).steps;
        let index = 0;
        let destroyed = false;
        const listeners = [];

        function current() {
            if (destroyed || index < 0 || index >= steps.length) return null;
            return steps[index];
        }

        function notify(reason) {
            if (destroyed) return;
            const snapshot = {
                index: index,
                step: current(),
                steps: steps.slice(),
                total: steps.length,
                done: index >= steps.length,
                reason: reason || 'change'
            };
            listeners.slice().forEach(fn => {
                try { fn(snapshot); } catch (e) { console.error('[LP.Engine] runner listener', e); }
            });
        }

        const runner = {
            get steps() { return steps; },
            get index() { return index; },
            current: current,
            canNext: function () { return !destroyed && index < steps.length - 1; },
            canPrev: function () { return !destroyed && index > 0; },
            next: function () {
                if (destroyed || index >= steps.length - 1) return null;
                index++;
                notify('next');
                return current();
            },
            prev: function () {
                if (destroyed || index <= 0) return null;
                index--;
                notify('prev');
                return current();
            },
            reset: function () {
                if (destroyed) return null;
                steps = simulate(projectId, opts).steps;
                index = 0;
                notify('reset');
                return current();
            },
            applyCurrent: function () {
                if (destroyed) return fail('Exécuteur terminé.');
                const step = current();
                if (!step) return fail('Aucune étape courante à exécuter.');
                const res = completeNode(projectId, step.nodeId, {
                    via: 'focus',
                    decision: step.branch || undefined
                });
                if (res && res.ok) {
                    if (index < steps.length - 1) index++;
                    else index = steps.length;
                    notify('applied');
                }
                return res;
            },
            onChange: function (fn) {
                if (typeof fn !== 'function') return function () {};
                listeners.push(fn);
                return function () {
                    const i = listeners.indexOf(fn);
                    if (i >= 0) listeners.splice(i, 1);
                };
            },
            destroy: function () {
                destroyed = true;
                listeners.length = 0;
            }
        };

        return runner;
    }

    /* ----------------------------------------------------------------------
       13. AIDES COMPLÉMENTAIRES (JALONS À VENIR & AJUSTEMENTS SUGGÉRÉS)
       ---------------------------------------------------------------------- */
    function upcomingMilestones(projectRef) {
        const project = resolveProject(projectRef);
        if (!project || !project.graph) return [];
        const analysis = analyze(project);
        const global = analysis.progress.global;
        const list = [];

        LEVELS.forEach(level => {
            if (level > global + 1e-9) {
                list.push({
                    kind: 'progress',
                    level: level,
                    remainingPct: round1(level - global),
                    label: 'Palier ' + level + ' %',
                    date: level === 100 ? (analysis.forecast.estimatedDate || project.deadline || '') : ''
                });
            }
        });

        nodesOf(project).forEach(n => {
            if (n.type !== 'trigger' && n.type !== 'outcome') return;
            const st = analysis.nodeStates[n.id];
            if (!st || st.effective === 'done' || st.effective === 'skipped') return;
            const d = dataOf(n);
            const date = U.isISO(n.dueDate) ? n.dueDate : (U.isISO(d.targetDate) ? d.targetDate : '');
            list.push({
                kind: 'node',
                nodeId: n.id,
                title: String(n.title || ''),
                type: n.type,
                label: (n.type === 'trigger' ? 'Jalon : ' : 'Résultat : ') + (n.title || 'Sans titre'),
                date: date,
                unlocked: st.unlocked,
                effective: st.effective,
                progress: st.progress
            });
        });

        return list;
    }

    function suggestAdjustments(projectRef) {
        const project = resolveProject(projectRef);
        if (!project || !project.graph) return [];
        const analysis = analyze(project);
        const out = [];
        const seen = Object.create(null);

        function push(item) {
            if (seen[item.id]) return;
            seen[item.id] = true;
            out.push(item);
        }

        analysis.bottlenecks.forEach(b => {
            const firstSug = (b.suggestions && b.suggestions[0]) || null;
            push({
                id: 'bn_' + b.id,
                priority: b.severity,
                kind: b.type,
                title: firstSug ? firstSug.label : 'Lever le point de blocage',
                detail: b.message,
                action: firstSug ? firstSug.action : 'open',
                nodeId: b.nodeId || null,
                payload: firstSug ? firstSug.payload : {}
            });
        });

        if (analysis.forecast.onTrack === false && project.deadline) {
            push({
                id: 'pace_behind',
                priority: 3,
                kind: 'forecast',
                title: 'Ajuster la cadence ou l’échéance',
                detail: 'Au rythme actuel, la fin estimée (' + fmtDay(analysis.forecast.estimatedDate) + ') dépasse l’échéance du ' + fmtDay(project.deadline) + '.',
                action: 'reprioritize',
                nodeId: analysis.nextBest ? analysis.nextBest.nodeId : null,
                payload: { requiredPerWeek: analysis.forecast.requiredPerWeek, actualPerWeek: analysis.forecast.actualPerWeek }
            });
        }

        if (!out.length && analysis.nextBest) {
            const nn = findNode(project, analysis.nextBest.nodeId);
            if (nn) {
                push({
                    id: 'focus_' + nn.id,
                    priority: 1,
                    kind: 'next',
                    title: 'Engager ' + quote(nn.title, 36),
                    detail: analysis.nextBest.reasons[0] || 'Prochaine étape la plus rentable du projet.',
                    action: 'open',
                    nodeId: nn.id,
                    payload: { nodeId: nn.id }
                });
            }
        }

        out.sort((a, b) => (b.priority - a.priority));
        return out;
    }

    /* ----------------------------------------------------------------------
       14. EXPORT DE L'API PUBLIQUE
       ---------------------------------------------------------------------- */
    LP.Engine = {
        analyze: analyze,
        recompute: recompute,
        recomputeAll: recomputeAll,
        syncLegacyWorkflows: syncLegacyWorkflows,
        getNodeState: getNodeState,
        invalidate: invalidate,
        completeNode: completeNode,
        reopenNode: reopenNode,
        setGateDecision: setGateDecision,
        setCriterion: setCriterion,
        setBlockerResolved: setBlockerResolved,
        tickLoop: tickLoop,
        toggleChecklistItem: toggleChecklistItem,
        updateKpi: updateKpi,
        visionReminderFor: visionReminderFor,
        simulate: simulate,
        createRunner: createRunner,
        labelForEffective: labelForEffective,
        nodeProgress: nodeProgress,
        isUnlocked: isUnlocked,
        upcomingMilestones: upcomingMilestones,
        suggestAdjustments: suggestAdjustments
    };
})();
