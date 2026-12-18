/* ==========================================================================
   LP AGENDA — Projets de Vie & Workflows (My Reality)
   Adaptateur Agenda + synchronisation bidirectionnelle projets <-> agenda.

   Principes :
   * Les événements de l'hôte vivent dans plusieurs conteneurs (aujourd'hui,
     demain, jours libres, archives). On les retrouve TOUJOURS par `id` ou par
     `lpLink` : la transition de jour clone en profondeur, les références changent.
   * Un événement lié porte `lpLink:{projectId,nodeId,slotId}` ; le créneau du
     nœud porte `eventId`.
   * Les écritures passent par des lots (`batch`) : un seul enregistrement et un
     seul rafraîchissement de l'Agenda par opération, jamais de boucle de sync.
   ========================================================================== */
(function () {
    'use strict';
    const LP = window.LP = window.LP || {};
    const U = LP.util;

    const HORIZON_DAYS = 90;          // horizon d'une récurrence sans borne
    const MAX_OCCURRENCES = 180;      // garde-fou absolu
    const MAX_SPAN_DAYS = 1100;       // garde-fou absolu (≈ 3 ans)
    const SYNC_DEBOUNCE_MS = 250;
    const PERIODIC_MS = 60000;
    const PUSH_DEBOUNCE_MS = 350;

    /* ----------------------------------------------------------------------
       0. ÉTAT INTERNE
       ---------------------------------------------------------------------- */
    let writing = 0;                  // > 0 pendant nos propres écritures
    let syncing = false;              // garde anti-réentrance de la synchro
    let syncTimer = null;
    let installed = false;
    let hookOffs = [];
    let periodicTimer = null;
    let batchDepth = 0;
    let batchDirty = false;
    let batchNotes = [];
    let batchIdSet = null;
    const pushTimers = {};
    const projectLabels = {};

    /* ----------------------------------------------------------------------
       1. ACCÈS À L'HÔTE
       ---------------------------------------------------------------------- */
    function host() {
        try { return (typeof appData !== 'undefined') ? appData : null; } catch (e) { return null; }
    }

    function hostFn(name) {
        try {
            const f = window[name];
            return typeof f === 'function' ? f : null;
        } catch (e) { return null; }
    }

    function callHost(name) {
        const f = hostFn(name);
        if (!f) return undefined;
        try { return f.apply(null, Array.prototype.slice.call(arguments, 1)); } catch (e) { console.error('[LP.Agenda] ' + name, e); }
        return undefined;
    }

    function store() { return LP.Store; }

    function today() { return U.todayISO(); }

    function tomorrowISO() { return U.addDays(today(), 1); }

    function nowMinutes() {
        const d = new Date();
        return d.getHours() * 60 + d.getMinutes();
    }

    function projectsTabVisible() {
        try {
            const tab = document.getElementById('tab-projects');
            if (tab && tab.classList && tab.classList.contains('active')) return true;
            const root = document.getElementById('lpRoot');
            return !!(root && root.offsetParent !== null);
        } catch (e) { return false; }
    }

    /* ----------------------------------------------------------------------
       2. CONTENEURS D'ÉVÉNEMENTS
       ---------------------------------------------------------------------- */
    function liveToday(create) {
        const a = host();
        if (!a) return null;
        if (!Array.isArray(a.schedule)) {
            if (!create) return null;
            a.schedule = [];
        }
        return a.schedule;
    }

    function liveTomorrow(create) {
        const a = host();
        if (!a) return null;
        if (!Array.isArray(a.tomorrowSchedule)) {
            if (!create) return null;
            a.tomorrowSchedule = [];
        }
        return a.tomorrowSchedule;
    }

    /* Parcourt tous les tableaux d'événements, par ordre de priorité :
       aujourd'hui > demain > jours libres > archives.
       cb(arr, date, source) ; retourner true interrompt le parcours. */
    function eachContainer(cb, opts) {
        const a = host();
        if (!a) return;
        const includeAll = !!(opts && opts.includeAll);
        const tk = today();
        const tm = U.addDays(tk, 1);
        if (Array.isArray(a.schedule) && cb(a.schedule, tk, 'today') === true) return;
        if (Array.isArray(a.tomorrowSchedule) && cb(a.tomorrowSchedule, tm, 'tomorrow') === true) return;
        if (a.days && typeof a.days === 'object') {
            const keys = Object.keys(a.days);
            for (let i = 0; i < keys.length; i++) {
                const d = keys[i];
                if (d === tk && !includeAll) continue; // appData.schedule fait foi pour aujourd'hui
                const day = a.days[d];
                if (day && Array.isArray(day.schedule) && cb(day.schedule, d, 'day') === true) return;
            }
        }
        if (a.history && typeof a.history === 'object') {
            const hk = Object.keys(a.history);
            for (let j = 0; j < hk.length; j++) {
                const h = a.history[hk[j]];
                if (h && Array.isArray(h.schedule) && cb(h.schedule, hk[j], 'history') === true) return;
            }
        }
    }

    /* Retourne (et crée au besoin) le tableau d'écriture d'une date, en reproduisant
       exactement le comportement de l'hôte (alias days[date].schedule). */
    function writeContainer(date) {
        const a = host();
        if (!a) return [];
        const tk = today();
        const tm = U.addDays(tk, 1);
        const getDD = hostFn('getDayData');
        if (date === tk) {
            const arr = liveToday(true);
            if (getDD) {
                try { getDD(date); } catch (e) { /* ignore */ }
            } else {
                if (!a.days) a.days = {};
                a.days[date] = a.days[date] || { victories: a.ruleOfThree || [], schedule: arr };
                a.days[date].schedule = arr;
            }
            return arr;
        }
        if (date === tm) {
            const arr = liveTomorrow(true);
            a.tomorrowPrepared = true;
            if (getDD) {
                try { getDD(date); } catch (e) { /* ignore */ }
            } else {
                if (!a.days) a.days = {};
                a.days[date] = a.days[date] || { victories: a.tomorrowVictories || [], schedule: arr };
                a.days[date].schedule = arr;
            }
            return arr;
        }
        let day = null;
        if (getDD) {
            try { day = getDD(date); } catch (e) { day = null; }
        }
        if (!day) {
            if (!a.days) a.days = {};
            day = a.days[date] = a.days[date] || { victories: [], schedule: [] };
        }
        if (!Array.isArray(day.schedule)) day.schedule = [];
        return day.schedule;
    }

    /* Les événements liés (les nôtres) coincés dans un conteneur « fantôme »
       d'aujourd'hui / demain sont rapatriés vers le tableau vivant, sans quoi la
       transition de jour ou le rituel du soir les perdrait. */
    function normalizeLive() {
        const a = host();
        if (!a || !a.days) return 0;
        let moved = 0;
        const tk = today();
        const tm = U.addDays(tk, 1);
        const targets = [{ date: tk, list: liveToday(false), make: () => liveToday(true), flag: false },
            { date: tm, list: liveTomorrow(false), make: () => liveTomorrow(true), flag: true }];
        targets.forEach(t => {
            const day = a.days[t.date];
            if (!day || !Array.isArray(day.schedule)) return;
            if (t.list && day.schedule === t.list) return;
            const stray = day.schedule.filter(ev => ev && ev.lpLink && ev.id !== undefined && ev.id !== null);
            if (!stray.length) return;
            const live = t.make();
            const have = new Set(live.map(ev => ev && String(ev.id)));
            let any = false;
            stray.forEach(ev => {
                if (have.has(String(ev.id))) return;
                live.push(ev);
                have.add(String(ev.id));
                moved++;
                any = true;
            });
            if (any) {
                day.schedule = day.schedule.filter(ev => !(ev && ev.lpLink && have.has(String(ev.id))));
                if (t.flag) a.tomorrowPrepared = true;
            }
        });
        if (moved) mutated('Créneaux de projet rapatriés vers le planning actif (' + moved + ')');
        return moved;
    }

    function collect() {
        const out = [];
        const seen = new Set();
        eachContainer((arr, date, source) => {
            for (let i = 0; i < arr.length; i++) {
                const ev = arr[i];
                if (!ev || ev.id === undefined || ev.id === null) continue;
                const k = String(ev.id);
                if (seen.has(k)) continue;
                seen.add(k);
                out.push({ event: ev, date: date, source: source, container: arr });
            }
        });
        return out;
    }

    function startOf(item) {
        const first = String((item.event && item.event.time) || '').split('-')[0];
        const m = U.timeToMin(first);
        return isNaN(m) ? 0 : m;
    }

    function linkKey(projectId, nodeId, slotId) {
        return String(projectId) + '|' + String(nodeId) + '|' + String(slotId);
    }

    function buildIndex() {
        const list = collect();
        const byId = new Map();
        const byLink = new Map();
        list.forEach(it => {
            byId.set(String(it.event.id), it);
            const l = it.event.lpLink;
            if (l && l.projectId !== undefined && l.projectId !== null) {
                const k = linkKey(l.projectId, l.nodeId, l.slotId);
                if (!byLink.has(k)) byLink.set(k, it);
            }
        });
        return { list: list, byId: byId, byLink: byLink, adopted: new Set() };
    }

    function listAllEvents() {
        return collect().sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : startOf(x) - startOf(y)));
    }

    function findEvent(eventId) {
        if (eventId === undefined || eventId === null || eventId === '') return null;
        const k = String(eventId);
        let hit = null;
        eachContainer((arr, date, source) => {
            for (let i = 0; i < arr.length; i++) {
                const ev = arr[i];
                if (ev && ev.id !== undefined && String(ev.id) === k) {
                    hit = { event: ev, date: date, source: source, container: arr };
                    return true;
                }
            }
            return false;
        });
        return hit;
    }

    function findLinked(projectId, nodeId) {
        const out = [];
        collect().forEach(it => {
            const l = it.event.lpLink;
            if (!l || !U.sameId(l.projectId, projectId)) return;
            if (nodeId !== undefined && nodeId !== null && !U.sameId(l.nodeId, nodeId)) return;
            out.push(it);
        });
        return out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : startOf(x) - startOf(y)));
    }

    /* Toutes les copies (objets) d'un même id — utile quand tableaux et alias divergent. */
    function copiesOf(eventId) {
        const k = String(eventId);
        const out = [];
        eachContainer((arr) => {
            for (let i = 0; i < arr.length; i++) {
                const ev = arr[i];
                if (ev && ev.id !== undefined && String(ev.id) === k && out.indexOf(ev) < 0) out.push(ev);
            }
            return false;
        }, { includeAll: true });
        return out;
    }

    function removeEverywhere(eventId) {
        const k = String(eventId);
        let n = 0;
        eachContainer((arr) => {
            for (let i = arr.length - 1; i >= 0; i--) {
                const ev = arr[i];
                if (ev && ev.id !== undefined && String(ev.id) === k) { arr.splice(i, 1); n++; }
            }
            return false;
        }, { includeAll: true });
        return n;
    }

    function knownIds() {
        if (batchDepth > 0 && batchIdSet) return batchIdSet;
        const set = new Set();
        eachContainer((arr) => {
            for (let i = 0; i < arr.length; i++) {
                if (arr[i] && arr[i].id !== undefined) set.add(String(arr[i].id));
            }
            return false;
        }, { includeAll: true });
        if (batchDepth > 0) batchIdSet = set;
        return set;
    }

    function newEventId() {
        const ids = knownIds();
        let id = U.numericId();
        let guard = 0;
        while (ids.has(String(id)) && guard++ < 200) id = U.numericId();
        ids.add(String(id));
        return id;
    }

    /* ----------------------------------------------------------------------
       3. LOTS D'ÉCRITURE : un enregistrement + un rafraîchissement par opération
       ---------------------------------------------------------------------- */
    function persist() {
        writing++;
        try {
            if (LP.Storage && typeof LP.Storage.save === 'function') LP.Storage.save();
            else callHost('saveToStorage');
        } finally { writing--; }
    }

    function flush() {
        batchIdSet = null;
        if (!batchDirty) return;
        const notes = batchNotes;
        batchDirty = false;
        batchNotes = [];
        writing++;
        try {
            if (notes.length) {
                const details = notes.length > 1 ? notes.slice(0, 8).join(' · ') : '';
                callHost('logActivity', 'Exécution', notes.length === 1 ? notes[0] : (notes.length + ' opérations sur les créneaux de projet'), details);
            }
            persist();
            callHost('renderRealityAgenda');
            callHost('renderCockpit');
            callHost('renderExecutionSchedule');
        } finally { writing--; }
    }

    function batch(fn) {
        batchDepth++;
        try { return fn(); } finally {
            batchDepth--;
            if (batchDepth === 0) flush();
        }
    }

    function mutated(note) {
        batchDirty = true;
        if (note) batchNotes.push(note);
        if (batchDepth === 0) flush();
    }

    /* ----------------------------------------------------------------------
       4. HEURES, TITRES, DESCRIPTIONS
       ---------------------------------------------------------------------- */
    function normTime(t) {
        const m = U.timeToMin(t);
        return isNaN(m) ? '' : U.minToTime(m);
    }

    /* Fin d'un créneau : fin explicite, sinon début + durée. '' si indéterminée. */
    function resolveEnd(start, end, durationMin) {
        const s = U.timeToMin(start);
        if (isNaN(s)) return '';
        let e = end ? U.timeToMin(end) : NaN;
        if (isNaN(e) && durationMin > 0) e = s + durationMin;
        if (isNaN(e)) return '';
        if (e > 1439) e = 1439;
        if (e <= s) return '';
        return U.minToTime(e);
    }

    function slotRange(slot, node) {
        const s = U.timeToMin(slot.start);
        const start = isNaN(s) ? 540 : s;
        let end = slot.end ? U.timeToMin(slot.end) : NaN;
        if (isNaN(end)) end = start + 60;
        return { s: start, e: Math.max(start + 1, end) };
    }

    function eventRange(ev) {
        const first = String(ev.time || '').split('-')[0];
        const hasStart = !isNaN(U.timeToMin(first));
        const pr = U.parseTimeRange(ev.time);
        return {
            valid: hasStart,
            s: pr.start,
            e: Math.max(pr.start + 1, pr.end),
            start: U.minToTime(pr.start),
            end: pr.hasEnd ? U.minToTime(pr.end) : ''
        };
    }

    function projectIcon(p) { return (p && p.icon) || '🎯'; }

    function buildTitle(project, node) {
        const t = node ? (node.title || (LP.NODE_TYPES[node.type] || {}).defaultTitle || 'Étape') : (project ? project.title : 'Projet');
        return projectIcon(project) + ' ' + t;
    }

    function buildDesc(project, node, extra) {
        const head = 'Projet « ' + (project ? project.title : '') + ' » — ';
        const meta = node ? (LP.NODE_TYPES[node.type] || {}) : {};
        const raw = (extra && String(extra).trim()) || (node && node.note && String(node.note).trim()) || ('Étape « ' + (meta.short || 'Action') + ' » du workflow');
        return head + U.truncate(raw.replace(/\s+/g, ' '), 240);
    }

    function isPastSlot(slot, node) {
        const tk = today();
        if (!U.isISO(slot.date)) return false;
        if (slot.date < tk) return true;
        if (slot.date > tk) return false;
        if (tk !== U.realTodayISO()) return false; // date simulée : on ne peut pas trancher
        return nowMinutes() >= slotRange(slot, node).e;
    }

    function fmtRange(start, end) { return U.formatTimeRange(start, end); }

    /* ----------------------------------------------------------------------
       5. CRUD DES ÉVÉNEMENTS
       ---------------------------------------------------------------------- */
    function createEvent(o) {
        o = o || {};
        const S = store();
        const project = (o.projectId !== undefined && o.projectId !== null && S) ? S.get(o.projectId) : null;
        const node = project && LP.Graph ? LP.Graph.node(project, o.nodeId) : null;
        const date = U.isISO(o.date) ? o.date : today();
        const start = normTime(o.start) || '09h00';
        const end = resolveEnd(start, o.end, 0);
        const title = o.title || ((project || node) ? buildTitle(project, node) : 'Créneau');
        const ev = {
            id: newEventId(),
            time: fmtRange(start, end),
            title: String(title),
            desc: o.desc !== undefined && o.desc !== null ? String(o.desc) : (project ? buildDesc(project, node, '') : ''),
            done: false,
            attachment: null,
            notificationEve: null
        };
        if (o.projectId !== undefined && o.projectId !== null) {
            ev.lpLink = { projectId: o.projectId, nodeId: o.nodeId, slotId: o.slotId };
        }
        const arr = writeContainer(date);
        arr.push(ev);
        mutated('Créneau de projet ajouté (' + date + ' à ' + ev.time + ') : ' + ev.title);
        return ev.id;
    }

    function updateEvent(eventId, patch) {
        const found = findEvent(eventId);
        if (!found) return false;
        patch = patch || {};
        const ev = found.event;
        const copies = copiesOf(eventId);
        let changed = false;
        const apply = (key, value) => {
            let touched = false;
            copies.forEach(c => { if (c[key] !== value) { c[key] = value; touched = true; } });
            if (touched) changed = true;
        };
        if (patch.title !== undefined) apply('title', String(patch.title));
        if (patch.desc !== undefined) apply('desc', String(patch.desc));
        if (patch.done !== undefined) apply('done', !!patch.done);

        const cur = eventRange(ev);
        if (patch.start !== undefined || patch.end !== undefined) {
            const newStartStr = patch.start !== undefined ? (normTime(patch.start) || cur.start) : cur.start;
            const dur = cur.end ? (cur.e - cur.s) : 0;
            let newEndStr;
            if (patch.end !== undefined) {
                newEndStr = resolveEnd(newStartStr, patch.end, 0);
            } else if (patch.start !== undefined && dur > 0) {
                newEndStr = resolveEnd(newStartStr, '', dur);
            } else {
                newEndStr = cur.end;
            }
            const timeStr = fmtRange(newStartStr, newEndStr);
            apply('time', timeStr);
        }

        if (patch.date !== undefined && U.isISO(patch.date) && patch.date !== found.date) {
            removeEverywhere(eventId);
            writeContainer(patch.date).push(ev);
            changed = true;
        }
        if (changed) mutated('Créneau mis à jour (' + ev.title + ')');
        return true;
    }

    function deleteEvent(eventId) {
        const found = findEvent(eventId);
        if (!found) return false;
        const title = found.event.title;
        const n = removeEverywhere(eventId);
        if (n > 0) mutated('Créneau supprimé (' + found.date + ') : ' + title);
        return n > 0;
    }

    function setEventDone(eventId, done) {
        return updateEvent(eventId, { done: !!done });
    }

    /* Retrouve l'événement d'un créneau : par eventId (si le lien concorde) puis par lpLink. */
    function eventForSlot(project, node, slot, idx) {
        let it = null;
        if (slot.eventId !== undefined && slot.eventId !== null && slot.eventId !== '') {
            it = idx ? (idx.byId.get(String(slot.eventId)) || null) : findEvent(slot.eventId);
            if (it) {
                const l = it.event.lpLink;
                if (l && !(U.sameId(l.projectId, project.id) && U.sameId(l.nodeId, node.id) && U.sameId(l.slotId, slot.id))) it = null;
            }
        }
        if (!it) {
            const k = linkKey(project.id, node.id, slot.id);
            if (idx) it = idx.byLink.get(k) || null;
            else it = collect().find(x => x.event.lpLink && linkKey(x.event.lpLink.projectId, x.event.lpLink.nodeId, x.event.lpLink.slotId) === k) || null;
        }
        return it;
    }

    /* Rituel du soir de l'hôte : il reconstruit tomorrowSchedule sans id ni lpLink.
       On ré-associe alors, de façon prudente, un événement orphelin (même jour, même titre). */
    function relinkOrphan(project, node, slot, idx) {
        const titles = [];
        if (slot.snapshot && slot.snapshot.title) titles.push(slot.snapshot.title);
        titles.push(buildTitle(project, node));
        const wanted = fmtRange(normTime(slot.start) || '09h00', slot.end || '');
        const pool = idx.list.filter(it => {
            if (it.date !== slot.date) return false;
            if (idx.adopted.has(String(it.event.id))) return false;
            const l = it.event.lpLink;
            if (l && l.projectId !== undefined && l.projectId !== null) return false;
            return titles.indexOf(it.event.title) >= 0;
        });
        if (!pool.length) return null;
        let pick = pool.filter(it => String(it.event.time || '').trim() === wanted);
        if (pick.length !== 1) pick = pool.length === 1 ? pool : [];
        if (pick.length !== 1) return null;
        const hit = pick[0];
        hit.event.lpLink = { projectId: project.id, nodeId: node.id, slotId: slot.id };
        idx.adopted.add(String(hit.event.id));
        idx.byLink.set(linkKey(project.id, node.id, slot.id), hit);
        return hit;
    }

    /* ----------------------------------------------------------------------
       6. RÉCURRENCE
       ---------------------------------------------------------------------- */
    function normalizeRecurrence(rec, date) {
        if (!rec || typeof rec !== 'object') return null;
        const kind = String(rec.kind || '');
        if (['daily', 'weekly', 'monthly'].indexOf(kind) < 0) return null;
        const interval = U.clamp(parseInt(rec.interval, 10) || 1, 1, 52);
        let days = [];
        if (Array.isArray(rec.daysOfWeek)) {
            days = U.uniq(rec.daysOfWeek.map(d => parseInt(d, 10)).filter(d => d >= 1 && d <= 7)).sort((a, b) => a - b);
        }
        if (kind === 'weekly' && !days.length) days = [U.weekday(date)];
        const count = parseInt(rec.count, 10);
        return {
            kind: kind,
            interval: interval,
            daysOfWeek: days,
            count: count > 0 ? Math.min(count, MAX_OCCURRENCES) : null,
            until: U.isISO(rec.until) ? rec.until : null,
            skipWeekends: kind === 'daily' ? !!rec.skipWeekends : false
        };
    }

    /* Dates d'une série. Sans borne : horizon de 90 jours. Avec `count` ou `until` :
       la borne prime (garde-fous : 180 occurrences, 3 ans). */
    function occurrenceDates(date, recurrence) {
        const rec = normalizeRecurrence(recurrence, date);
        if (!rec) return [date];
        const out = [];
        const maxCount = rec.count || MAX_OCCURRENCES;
        const hardEnd = U.addDays(date, MAX_SPAN_DAYS);
        let limit;
        if (rec.until) limit = rec.until;
        else if (rec.count) limit = hardEnd;
        else limit = U.addDays(date, HORIZON_DAYS);
        if (limit > hardEnd) limit = hardEnd;

        if (rec.kind === 'daily') {
            let d = date;
            let guard = 0;
            while (d <= limit && out.length < maxCount && guard++ < 5000) {
                if (!(rec.skipWeekends && U.weekday(d) >= 6)) out.push(d);
                d = U.addDays(d, rec.interval);
            }
        } else if (rec.kind === 'weekly') {
            const days = rec.daysOfWeek.length ? rec.daysOfWeek : [U.weekday(date)];
            const week0 = U.startOfWeek(date);
            let d = date;
            let guard = 0;
            while (d <= limit && out.length < maxCount && guard++ < 5000) {
                const wk = Math.floor(U.diffDays(week0, U.startOfWeek(d)) / 7);
                if (wk % rec.interval === 0 && days.indexOf(U.weekday(d)) >= 0) out.push(d);
                d = U.addDays(d, 1);
            }
        } else {
            const p = U.parseISO(date);
            const dayNum = p.getDate();
            let k = 0;
            while (out.length < maxCount && k < 400) {
                const first = new Date(p.getFullYear(), p.getMonth() + k * rec.interval, 1, 12, 0, 0, 0);
                const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
                const iso = U.toISO(new Date(first.getFullYear(), first.getMonth(), Math.min(dayNum, dim), 12, 0, 0, 0));
                if (iso > limit) break;
                out.push(iso);
                k++;
            }
        }
        return out.length ? out : [date];
    }

    /* ----------------------------------------------------------------------
       7. PLANIFICATION D'UN NŒUD (projet -> agenda)
       ---------------------------------------------------------------------- */
    function resolveNode(projectId, nodeId) {
        const S = store();
        const project = S ? S.get(projectId) : null;
        const node = project && LP.Graph ? LP.Graph.node(project, nodeId) : null;
        return { project: project, node: node };
    }

    function hasActiveSlot(slots) {
        return slots.some(s => s.state === 'planned' || s.state === 'moved');
    }

    function commitSchedule(project, node, slots, status, label) {
        const patch = { schedule: { slots: slots } };
        if (status && status !== node.status) patch.status = status;
        return store().updateNode(project.id, node.id, patch, { record: false, reason: 'schedule', label: label || 'Planification' });
    }

    function removeSlotEvent(project, node, slot, idx) {
        const it = eventForSlot(project, node, slot, idx);
        if (it) deleteEvent(it.event.id);
        return !!it;
    }

    function pickTargets(slots, slotId, opts) {
        opts = opts || {};
        const keepDone = !opts.includeDone;
        if (slotId === undefined || slotId === null || slotId === '') {
            return slots.filter(s => !(keepDone && s.state === 'done'));
        }
        const one = slots.find(s => s.id === slotId);
        if (one) {
            if (opts.series && one.groupId) {
                return slots.filter(s => s.groupId === one.groupId && (s.id === one.id || !(keepDone && s.state === 'done')));
            }
            return [one];
        }
        return slots.filter(s => s.groupId && s.groupId === slotId && !(keepDone && s.state === 'done'));
    }

    function scheduleNode(projectId, nodeId, opts) {
        opts = opts || {};
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return { ok: false, slots: [], created: 0, reason: 'Étape introuvable.' };
        const project = r.project, node = r.node;
        const date = U.isISO(opts.date) ? opts.date : today();
        const start = normTime(opts.start) || '09h00';
        const duration = opts.durationMin !== undefined ? opts.durationMin : node.durationMin;
        const end = resolveEnd(start, opts.end, duration);
        const rec = normalizeRecurrence(opts.recurrence, date);
        const dates = rec ? occurrenceDates(date, rec) : [date];
        const groupId = rec ? U.uid('g') : null;
        const created = [];
        let all = [];

        batch(() => {
            let slots = (node.schedule && node.schedule.slots ? node.schedule.slots : []).slice();
            if (opts.replaceSlotId) {
                const old = pickTargets(slots, opts.replaceSlotId, { series: !!opts.replaceSeries, includeDone: false });
                if (old.length) {
                    const idx = buildIndex();
                    old.forEach(s => removeSlotEvent(project, node, s, idx));
                    const ids = new Set(old.map(s => s.id));
                    slots = slots.filter(s => !ids.has(s.id));
                }
            }
            const taken = new Set(slots.filter(s => s.state === 'planned' || s.state === 'moved').map(s => s.date + '|' + normTime(s.start)));
            const title = buildTitle(project, node);
            const desc = buildDesc(project, node, opts.desc);
            dates.forEach(d => {
                if (taken.has(d + '|' + start)) return;
                const slot = LP.normalizeSlot({
                    id: U.uid('s'),
                    eventId: null,
                    date: d,
                    start: start,
                    end: end,
                    recurrence: rec ? U.deepClone(rec) : null,
                    groupId: groupId,
                    state: 'planned',
                    createdAt: new Date().toISOString(),
                    snapshot: { title: title, desc: desc, extra: opts.desc ? String(opts.desc) : '' }
                });
                slot.eventId = createEvent({ projectId: project.id, nodeId: node.id, slotId: slot.id, title: title, desc: desc, date: d, start: start, end: end });
                slots.push(slot);
                created.push(slot.id);
            });
            if (!created.length && !opts.replaceSlotId) return;
            slots.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : U.timeToMin(a.start) - U.timeToMin(b.start)));
            const status = node.status === 'pending' ? 'scheduled' : node.status;
            commitSchedule(project, node, slots, status, 'Planification dans l’Agenda');
            const fresh = LP.Graph.node(project, node.id);
            all = fresh ? fresh.schedule.slots.filter(s => created.indexOf(s.id) >= 0) : [];
        });

        if (!created.length) {
            return { ok: !!opts.replaceSlotId, slots: [], created: 0, reason: opts.replaceSlotId ? '' : 'Un créneau identique existe déjà.' };
        }
        return { ok: true, slots: all, created: created.length, groupId: groupId };
    }

    /* unscheduleNode(projectId, nodeId, slotId?, {series, includeDone}) -> nombre de créneaux retirés
       * sans slotId  : tous les créneaux (les créneaux déjà faits sont conservés comme trace) ;
       * slotId       : ce créneau, ou toute la série si opts.series ;
       * slotId = groupId : toute la série. */
    function unscheduleNode(projectId, nodeId, slotId, opts) {
        if (slotId && typeof slotId === 'object') { opts = slotId; slotId = opts.slotId; }
        opts = opts || {};
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return 0;
        const project = r.project, node = r.node;
        const slots = (node.schedule && node.schedule.slots ? node.schedule.slots : []).slice();
        const targets = pickTargets(slots, slotId, opts);
        if (!targets.length) return 0;
        batch(() => {
            const idx = buildIndex();
            targets.forEach(s => removeSlotEvent(project, node, s, idx));
            const ids = new Set(targets.map(s => s.id));
            const remaining = slots.filter(s => !ids.has(s.id));
            let status = node.status;
            if (status === 'scheduled' && !hasActiveSlot(remaining)) status = 'pending';
            commitSchedule(project, node, remaining, status, 'Retrait de l’Agenda');
        });
        return targets.length;
    }

    function rescheduleSlot(projectId, nodeId, slotId, to) {
        to = to || {};
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return false;
        const project = r.project, node = r.node;
        const slots = (node.schedule && node.schedule.slots ? node.schedule.slots : []).slice();
        const slot = slots.find(s => s.id === slotId);
        if (!slot) return false;
        const date = U.isISO(to.date) ? to.date : slot.date;
        const start = normTime(to.start) || normTime(slot.start) || '09h00';
        let end;
        if (to.end !== undefined) {
            end = resolveEnd(start, to.end, 0);
        } else {
            const oldRange = slot.end ? U.timeToMin(slot.end) - U.timeToMin(slot.start) : (node.durationMin || 0);
            end = resolveEnd(start, '', oldRange);
        }
        const changed = date !== slot.date || start !== normTime(slot.start) || end !== (slot.end || '');
        batch(() => {
            slot.date = date;
            slot.start = start;
            slot.end = end;
            if (slot.state !== 'done' && (changed || slot.state === 'missed')) slot.state = changed ? 'moved' : slot.state;
            const idx = buildIndex();
            const it = eventForSlot(project, node, slot, idx);
            if (it) {
                updateEvent(it.event.id, { date: date, start: start, end: end });
            } else {
                slot.eventId = createEvent({
                    projectId: project.id, nodeId: node.id, slotId: slot.id,
                    title: buildTitle(project, node), desc: buildDesc(project, node, slot.snapshot && slot.snapshot.extra),
                    date: date, start: start, end: end
                });
            }
            const status = node.status === 'pending' ? 'scheduled' : node.status;
            commitSchedule(project, node, slots, status, 'Déplacement d’un créneau');
        });
        return true;
    }

    function removeProjectEvents(projectId) {
        let n = 0;
        batch(() => {
            findLinked(projectId).forEach(it => { if (deleteEvent(it.event.id)) n++; });
        });
        return n;
    }

    function conflictsFor(date, start, end, excludeEventIds) {
        const s = U.timeToMin(normTime(start) || '09h00');
        let e = end ? U.timeToMin(end) : NaN;
        if (isNaN(e) || e <= s) e = s + 60;
        const skip = new Set((excludeEventIds || []).map(String));
        const out = [];
        collect().forEach(it => {
            if (it.date !== date) return;
            if (skip.has(String(it.event.id))) return;
            const rg = eventRange(it.event);
            if (!rg.valid) return;
            if (rg.s < e && rg.e > s) out.push({ event: it.event, date: it.date, source: it.source, start: rg.start, end: rg.end || U.minToTime(rg.e), linked: !!it.event.lpLink });
        });
        return out.sort((a, b) => U.timeToMin(a.start) - U.timeToMin(b.start));
    }

    /* ----------------------------------------------------------------------
       8. SYNCHRONISATION AGENDA -> PROJETS
       ---------------------------------------------------------------------- */
    function engineCall(name) {
        const E = LP.Engine;
        if (!E || typeof E[name] !== 'function') return undefined;
        try { return E[name].apply(E, Array.prototype.slice.call(arguments, 1)); } catch (e) { console.error('[LP.Agenda] Engine.' + name, e); }
        return undefined;
    }

    function summarize(changes) {
        const n = { done: 0, undone: 0, moved: 0, deleted: 0, missed: 0 };
        changes.forEach(c => { if (n[c.type] !== undefined) n[c.type]++; });
        const parts = [];
        if (n.done) parts.push(n.done + ' créneau' + (n.done > 1 ? 'x validés' : ' validé'));
        if (n.undone) parts.push(n.undone + ' rouvert' + (n.undone > 1 ? 's' : ''));
        if (n.moved) parts.push(n.moved + ' déplacé' + (n.moved > 1 ? 's' : ''));
        if (n.deleted) parts.push(n.deleted + ' retiré' + (n.deleted > 1 ? 's' : ''));
        if (n.missed) parts.push(n.missed + ' manqué' + (n.missed > 1 ? 's' : ''));
        return parts.length ? 'Agenda synchronisé — ' + parts.join(', ') : '';
    }

    function syncProject(project, idx, post) {
        const changes = [];
        let dirty = false;
        const settings = project.settings || {};
        project.graph.nodes.forEach(node => {
            const slots = node.schedule && node.schedule.slots ? node.schedule.slots : [];
            if (!slots.length) return;
            const keep = [];
            let removed = 0;
            let doneHere = 0;
            const undoneHere = [];
            const doneSlots = [];

            slots.forEach(slot => {
                let it = eventForSlot(project, node, slot, idx);
                if (!it) it = relinkOrphan(project, node, slot, idx);
                if (!it) {
                    changes.push({ type: 'deleted', projectId: project.id, nodeId: node.id, slotId: slot.id, from: { date: slot.date, start: slot.start } });
                    removed++;
                    return;
                }
                keep.push(slot);
                const ev = it.event;
                if (String(slot.eventId) !== String(ev.id)) { slot.eventId = ev.id; dirty = true; }
                if (!ev.lpLink || !U.sameId(ev.lpLink.slotId, slot.id) || !U.sameId(ev.lpLink.nodeId, node.id) || !U.sameId(ev.lpLink.projectId, project.id)) {
                    ev.lpLink = { projectId: project.id, nodeId: node.id, slotId: slot.id };
                    dirty = true;
                }

                const rg = eventRange(ev);
                const moved = rg.valid && (it.date !== slot.date || rg.start !== normTime(slot.start) || rg.end !== (slot.end || ''));
                const wasDone = slot.state === 'done';
                const evDone = !!ev.done;
                const before = { date: slot.date, start: slot.start };
                if (moved) {
                    slot.date = it.date;
                    slot.start = rg.start;
                    slot.end = rg.end;
                }
                if (evDone) {
                    if (!wasDone) {
                        slot.state = 'done';
                        doneHere++;
                        doneSlots.push(slot);
                        changes.push({ type: 'done', projectId: project.id, nodeId: node.id, slotId: slot.id, to: { date: slot.date, start: slot.start } });
                    }
                    if (moved) {
                        changes.push({ type: 'moved', projectId: project.id, nodeId: node.id, slotId: slot.id, from: before, to: { date: slot.date, start: slot.start } });
                    }
                } else {
                    if (wasDone) {
                        slot.state = 'planned';
                        undoneHere.push(slot);
                        changes.push({ type: 'undone', projectId: project.id, nodeId: node.id, slotId: slot.id, to: { date: slot.date, start: slot.start } });
                    }
                    if (moved) {
                        slot.state = 'moved';
                        changes.push({ type: 'moved', projectId: project.id, nodeId: node.id, slotId: slot.id, from: before, to: { date: slot.date, start: slot.start } });
                    }
                    if ((slot.state === 'planned' || slot.state === 'moved') && isPastSlot(slot, node)) {
                        slot.state = 'missed';
                        changes.push({ type: 'missed', projectId: project.id, nodeId: node.id, slotId: slot.id, from: { date: slot.date, start: slot.start } });
                    }
                }
            });

            const touched = removed > 0 || doneHere > 0 || undoneHere.length > 0 || changes.some(c => U.sameId(c.nodeId, node.id));
            if (!touched) return;
            dirty = true;
            if (removed > 0) {
                node.schedule = { slots: keep };
                if (node.status === 'scheduled' && !hasActiveSlot(keep)) node.status = 'pending';
            }
            node.updatedAt = new Date().toISOString();

            doneSlots.forEach(s => {
                if (node.type === 'loop') post.push({ kind: 'tick', projectId: project.id, node: node, date: s.date, value: true });
            });
            undoneHere.forEach(s => {
                if (node.type === 'loop') post.push({ kind: 'tick', projectId: project.id, node: node, date: s.date, value: false });
            });
            if (doneHere > 0 && node.type !== 'loop' && node.status !== 'done' && settings.autoCompleteFromAgenda !== false
                && keep.length > 0 && keep.every(s => s.state === 'done')) {
                post.push({ kind: 'complete', projectId: project.id, node: node });
            }
            if (undoneHere.length > 0 && node.status === 'done' && node.doneVia === 'agenda') {
                post.push({ kind: 'reopen', projectId: project.id, node: node });
            }
        });
        return { changes: changes, dirty: dirty };
    }

    function runPost(post) {
        post.forEach(act => {
            if (act.kind === 'tick') {
                engineCall('tickLoop', act.projectId, act.node.id, act.date, act.value);
            } else if (act.kind === 'complete') {
                const E = LP.Engine;
                if (E && typeof E.completeNode === 'function') {
                    engineCall('completeNode', act.projectId, act.node.id, { via: 'agenda', force: true });
                } else {
                    act.node.status = 'done';
                    act.node.doneAt = new Date().toISOString();
                    act.node.doneVia = 'agenda';
                }
            } else if (act.kind === 'reopen') {
                const E = LP.Engine;
                if (E && typeof E.reopenNode === 'function') {
                    engineCall('reopenNode', act.projectId, act.node.id);
                } else {
                    act.node.status = hasActiveSlot(act.node.schedule.slots) ? 'scheduled' : 'pending';
                    act.node.doneAt = null;
                    act.node.doneVia = '';
                }
            }
        });
    }

    function syncFromAgenda(opts) {
        opts = opts || {};
        const result = { changes: [] };
        if (syncing) return result;
        const a = host();
        const S = store();
        if (!a || !S || !Array.isArray(a.schedule)) return result;
        if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
        syncing = true;
        writing++;
        try {
            normalizeLive();
            const idx = buildIndex();
            const projects = S.all({ archived: true });
            let relinked = false;
            projects.forEach(project => {
                const post = [];
                const before = idx.adopted.size;
                const res = syncProject(project, idx, post);
                if (idx.adopted.size !== before) relinked = true;
                if (!res || (!res.dirty && !res.changes.length)) return;
                runPost(post);
                S.commit(project.id, 'agenda-sync');
                res.changes.forEach(c => result.changes.push(c));
            });
            if (relinked && !result.changes.length) persist();
            if (result.changes.length) {
                LP.bus.emit(LP.EV.AGENDA_SYNCED, { changes: result.changes });
                if (!opts.silent && projectsTabVisible() && LP.ui && LP.ui.toast) {
                    const msg = summarize(result.changes);
                    if (msg) LP.ui.toast(msg, { type: result.changes.some(c => c.type === 'done') ? 'success' : 'info', icon: 'calendar-check', duration: 3200 });
                }
            }
        } catch (e) {
            console.error('[LP.Agenda] syncFromAgenda', e);
        } finally {
            writing--;
            syncing = false;
        }
        return result;
    }

    function scheduleSync() {
        if (syncTimer) clearTimeout(syncTimer);
        syncTimer = setTimeout(() => { syncTimer = null; syncFromAgenda({}); }, SYNC_DEBOUNCE_MS);
    }

    function flushPendingSync() {
        if (syncTimer) {
            clearTimeout(syncTimer);
            syncTimer = null;
            syncFromAgenda({ silent: true });
        }
    }

    /* ----------------------------------------------------------------------
       9. PROJET -> AGENDA (push, réconciliation, durées)
       ---------------------------------------------------------------------- */
    function alignEventToSlot(project, node, slot, it) {
        const patch = {
            title: buildTitle(project, node),
            desc: buildDesc(project, node, slot.snapshot && slot.snapshot.extra),
            date: slot.date,
            start: normTime(slot.start) || '09h00',
            end: slot.end || '',
            done: slot.state === 'done'
        };
        updateEvent(it.event.id, patch);
        const l = it.event.lpLink;
        if (!l || !U.sameId(l.slotId, slot.id) || !U.sameId(l.nodeId, node.id) || !U.sameId(l.projectId, project.id)) {
            copiesOf(it.event.id).forEach(c => { c.lpLink = { projectId: project.id, nodeId: node.id, slotId: slot.id }; });
            mutated('Lien de créneau réparé (' + patch.title + ')');
        }
        const extra = (slot.snapshot && slot.snapshot.extra) || '';
        const snapChanged = !slot.snapshot || slot.snapshot.title !== patch.title || slot.snapshot.desc !== patch.desc;
        if (snapChanged) slot.snapshot = { title: patch.title, desc: patch.desc, extra: extra };
        return snapChanged;
    }

    function pushNode(projectId, nodeId) {
        flushPendingSync();
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return 0;
        const slots = r.node.schedule && r.node.schedule.slots ? r.node.schedule.slots : [];
        if (!slots.length) return 0;
        let n = 0;
        let snap = false;
        batch(() => {
            const idx = buildIndex();
            slots.forEach(slot => {
                const it = eventForSlot(r.project, r.node, slot, idx);
                if (!it) return;
                if (alignEventToSlot(r.project, r.node, slot, it)) snap = true;
                n++;
            });
        });
        if (snap) persist();
        return n;
    }

    function pushProject(projectId) {
        const S = store();
        const project = S ? S.get(projectId) : null;
        if (!project) return 0;
        let n = 0;
        batch(() => { project.graph.nodes.forEach(node => { n += pushNode(project.id, node.id); }); });
        return n;
    }

    function queuePush(projectId, nodeId) {
        const k = String(projectId) + '|' + String(nodeId);
        if (pushTimers[k]) clearTimeout(pushTimers[k]);
        pushTimers[k] = setTimeout(() => { delete pushTimers[k]; pushNode(projectId, nodeId); }, PUSH_DEBOUNCE_MS);
    }

    /* La durée d'un nœud change : les créneaux à venir suivent. */
    function adjustDurations(projectId, nodeId) {
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return 0;
        const dur = r.node.durationMin || 0;
        let n = 0;
        const slots = r.node.schedule && r.node.schedule.slots ? r.node.schedule.slots : [];
        slots.forEach(s => {
            if ((s.state !== 'planned' && s.state !== 'moved') || isPastSlot(s, r.node)) return;
            const end = resolveEnd(s.start, '', dur);
            if (end !== (s.end || '')) { s.end = end; n++; }
        });
        if (n) persist();
        return n;
    }

    function reconcileAfterHistory(projectId) {
        const S = store();
        const project = S ? S.get(projectId) : null;
        if (!project) return { created: 0, removed: 0 };
        flushPendingSync();
        let created = 0, removed = 0;
        batch(() => {
            const idx = buildIndex();
            const valid = new Map();
            project.graph.nodes.forEach(node => {
                const slots = node.schedule && node.schedule.slots ? node.schedule.slots : [];
                slots.forEach(slot => {
                    const key = linkKey(project.id, node.id, slot.id);
                    let it = eventForSlot(project, node, slot, idx);
                    if (!it) {
                        const id = createEvent({
                            projectId: project.id, nodeId: node.id, slotId: slot.id,
                            title: buildTitle(project, node), desc: buildDesc(project, node, slot.snapshot && slot.snapshot.extra),
                            date: slot.date, start: normTime(slot.start) || '09h00', end: slot.end || ''
                        });
                        slot.eventId = id;
                        if (slot.state === 'done') updateEvent(id, { done: true });
                        created++;
                        valid.set(key, String(id));
                        return;
                    }
                    slot.eventId = it.event.id;
                    alignEventToSlot(project, node, slot, it);
                    valid.set(key, String(it.event.id));
                });
            });
            collect().forEach(it => {
                const l = it.event.lpLink;
                if (!l || !U.sameId(l.projectId, project.id)) return;
                const k = linkKey(l.projectId, l.nodeId, l.slotId);
                if (!valid.has(k) || valid.get(k) !== String(it.event.id)) {
                    if (deleteEvent(it.event.id)) removed++;
                }
            });
        });
        persist();
        return { created: created, removed: removed };
    }

    /* ----------------------------------------------------------------------
       10. CRÉNEAUX LIBRES
       ---------------------------------------------------------------------- */
    function splitExclude(exclude) {
        const ids = new Set();
        const blocks = [];
        (Array.isArray(exclude) ? exclude : []).forEach(x => {
            if (x === null || x === undefined) return;
            if (typeof x === 'object') {
                if (U.isISO(x.date)) {
                    const s = U.timeToMin(normTime(x.start) || '');
                    let e = x.end ? U.timeToMin(x.end) : NaN;
                    if (!isNaN(s)) {
                        if (isNaN(e) || e <= s) e = s + 60;
                        blocks.push({ date: x.date, s: s, e: e });
                    }
                } else if (x.id !== undefined) {
                    ids.add(String(x.id));
                }
            } else {
                ids.add(String(x));
            }
        });
        return { ids: ids, blocks: blocks };
    }

    function buildBusy(fromDate, toDate, ex) {
        const busy = {};
        collect().forEach(it => {
            if (it.date < fromDate || it.date > toDate) return;
            if (ex.ids.has(String(it.event.id))) return;
            const rg = eventRange(it.event);
            if (!rg.valid) return;
            (busy[it.date] = busy[it.date] || []).push({ s: rg.s, e: rg.e });
        });
        ex.blocks.forEach(b => { (busy[b.date] = busy[b.date] || []).push({ s: b.s, e: b.e }); });
        return busy;
    }

    function overlaps(list, s, e) {
        for (let i = 0; i < list.length; i++) {
            if (list[i].s < e && list[i].e > s) return true;
        }
        return false;
    }

    function suggestSlots(durationMin, n, opts) {
        opts = opts || {};
        n = Math.max(1, parseInt(n, 10) || 3);
        const dur = Math.max(15, Math.round(Number(durationMin) || 60));
        const tk = today();
        let from = U.isISO(opts.fromDate) ? opts.fromDate : tk;
        if (from < tk) from = tk;
        const daysAhead = U.clamp(parseInt(opts.daysAhead, 10) || 14, 1, 365);
        const dayStart = Math.max(0, U.timeToMin(opts.dayStart || '07h00'));
        const dayEnd = Math.min(1440, U.timeToMin(opts.dayEnd || '21h00'));
        let pref = U.timeToMin(opts.preferredStart || '09h00');
        if (isNaN(pref)) pref = 540;
        if (isNaN(dayStart) || isNaN(dayEnd) || dayEnd - dayStart < dur) return [];
        const to = U.addDays(from, daysAhead);
        const ex = splitExclude(opts.exclude);
        const busy = buildBusy(from, to, ex);
        const cutNow = tk === U.realTodayISO() ? Math.ceil((nowMinutes() + 1) / 15) * 15 : -1;
        const firstStep = Math.ceil(dayStart / 15) * 15;
        const days = [];

        for (let i = 0; i <= daysAhead; i++) {
            const date = U.addDays(from, i);
            if (opts.skipWeekends && U.weekday(date) >= 6) continue;
            const list = busy[date] || [];
            const cands = [];
            for (let s = firstStep; s + dur <= dayEnd; s += 15) {
                if (date === tk && cutNow >= 0 && s < cutNow) continue;
                if (overlaps(list, s, s + dur)) continue;
                cands.push(s);
            }
            if (!cands.length) continue;
            cands.sort((x, y) => Math.abs(x - pref) - Math.abs(y - pref) || x - y);
            days.push({ date: date, cands: cands, chosen: [] });
        }

        const out = [];
        const mk = (d, s) => {
            const start = U.minToTime(s);
            const end = U.minToTime(Math.min(1439, s + dur));
            return { date: d.date, start: start, end: end, label: U.formatRelativeFR(d.date) + ' · ' + start + ' – ' + end };
        };
        for (let i = 0; i < days.length && out.length < n; i++) {
            const d = days[i];
            d.chosen.push({ s: d.cands[0], e: d.cands[0] + dur });
            out.push(mk(d, d.cands[0]));
        }
        let progress = true;
        while (out.length < n && progress) {
            progress = false;
            for (let i = 0; i < days.length && out.length < n; i++) {
                const d = days[i];
                const next = d.cands.find(s => !overlaps(d.chosen, s, s + dur));
                if (next === undefined) continue;
                d.chosen.push({ s: next, e: next + dur });
                out.push(mk(d, next));
                progress = true;
            }
        }
        return out;
    }

    function suggestFreeSlot(durationMin, opts) {
        const r = suggestSlots(durationMin, 1, opts);
        return r.length ? { date: r[0].date, start: r[0].start, end: r[0].end } : null;
    }

    /* ----------------------------------------------------------------------
       11. VUE « AGENDA DU PROJET »
       ---------------------------------------------------------------------- */
    function nodeState(project, node) {
        const st = engineCall('getNodeState', project, node.id);
        if (st) return st;
        const preds = LP.Graph.predecessors(project, node.id);
        return {
            effective: node.status,
            unlocked: preds.every(p => p.status === 'done' || p.status === 'skipped'),
            depth: 0
        };
    }

    function getProjectAgenda(projectId) {
        const S = store();
        const project = S ? S.get(projectId) : null;
        const empty = { slots: [], upcoming: [], past: [], unplanned: [], stats: { planned: 0, done: 0, missed: 0, moved: 0, upcoming: 0, reliability: null } };
        if (!project) return empty;
        const idx = buildIndex();
        const rows = [];
        project.graph.nodes.forEach(node => {
            const slots = node.schedule && node.schedule.slots ? node.schedule.slots : [];
            slots.forEach(slot => {
                const it = eventForSlot(project, node, slot, idx);
                rows.push({
                    slot: slot,
                    projectId: project.id,
                    nodeId: node.id,
                    nodeTitle: node.title,
                    nodeType: node.type,
                    event: it ? it.event : null,
                    date: it ? it.date : slot.date,
                    start: normTime(slot.start) || '09h00',
                    end: slot.end || '',
                    state: slot.state,
                    past: isPastSlot(slot, node)
                });
            });
        });
        rows.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : U.timeToMin(x.start) - U.timeToMin(y.start)));
        const upcoming = rows.filter(r => (r.state === 'planned' || r.state === 'moved') && !r.past);
        const past = rows.filter(r => !((r.state === 'planned' || r.state === 'moved') && !r.past)).reverse();
        const done = rows.filter(r => r.state === 'done').length;
        const missed = rows.filter(r => r.state === 'missed' || ((r.state === 'planned' || r.state === 'moved') && r.past)).length;
        const stats = {
            planned: rows.length,
            done: done,
            missed: missed,
            moved: rows.filter(r => r.state === 'moved').length,
            upcoming: upcoming.length,
            reliability: (done + missed) > 0 ? Math.round(done / (done + missed) * 100) : null
        };

        /* Étapes déverrouillées sans créneau à venir */
        const prioRank = { low: 1, normal: 2, high: 3, critical: 4 };
        const plannedNodes = new Set(upcoming.map(r => r.nodeId));
        const candidates = [];
        project.graph.nodes.forEach(node => {
            if (node.status === 'done' || plannedNodes.has(node.id)) return;
            const st = nodeState(project, node);
            if (!st || st.effective === 'done' || st.effective === 'skipped' || !st.unlocked) return;
            candidates.push({ node: node, depth: st.depth || 0 });
        });
        candidates.sort((x, y) =>
            (x.depth - y.depth)
            || ((prioRank[y.node.priority] || 2) - (prioRank[x.node.priority] || 2))
            || (x.node.x - y.node.x) || (x.node.y - y.node.y));
        const taken = [];
        const unplanned = candidates.slice(0, 40).map(c => {
            const dur = c.node.durationMin || (LP.NODE_TYPES[c.node.type] || {}).defaultDuration || 30;
            const sug = suggestFreeSlot(dur, { exclude: taken.slice(), preferredStart: '09h00' });
            if (sug) taken.push({ date: sug.date, start: sug.start, end: sug.end });
            return { nodeId: c.node.id, title: c.node.title, type: c.node.type, durationMin: dur, priority: c.node.priority, suggestion: sug };
        });
        return { slots: rows, upcoming: upcoming, past: past, unplanned: unplanned, stats: stats };
    }

    function openAt(date, mode) {
        const d = U.isISO(date) ? date : today();
        const m = mode === 'month' ? 'month' : 'day';
        if (m === 'month') {
            callHost('selectRealitySpecificDate', d);
            callHost('setAgendaViewMode', 'month');
        } else if (hostFn('openGcalDayDetail')) {
            callHost('openGcalDayDetail', d);
        } else {
            callHost('selectRealitySpecificDate', d);
        }
        callHost('switchTab', 'tab-agenda', true);
        return true;
    }

    /* ----------------------------------------------------------------------
       12. CRÉNEAU -> OUTILS DE LECTURE POUR LES AUTRES MODULES
       ---------------------------------------------------------------------- */
    function slotEvent(projectId, nodeId, slotId) {
        const r = resolveNode(projectId, nodeId);
        if (!r.node) return null;
        const slot = (r.node.schedule.slots || []).find(s => s.id === slotId);
        if (!slot) return null;
        return eventForSlot(r.project, r.node, slot, null);
    }

    /* ----------------------------------------------------------------------
       13. CROCHETS : saveToStorage de l'hôte + bus d'événements
       ---------------------------------------------------------------------- */
    function onHostSave() {
        if (writing > 0 || syncing) return;
        try { if (LP.Storage && LP.Storage.isSaving && LP.Storage.isSaving()) return; } catch (e) { /* ignore */ }
        if (!store() || !store()._inited) return;
        scheduleSync();
    }

    function wrapSaveToStorage() {
        const orig = window.saveToStorage;
        if (typeof orig !== 'function' || orig.__lpAgendaWrapped) return;
        const wrapped = function () {
            const res = orig.apply(this, arguments);
            try { onHostSave(); } catch (e) { console.error('[LP.Agenda] hook saveToStorage', e); }
            return res;
        };
        wrapped.__lpAgendaWrapped = true;
        wrapped.__lpOriginal = orig;
        try { window.saveToStorage = wrapped; } catch (e) { console.warn('[LP.Agenda] saveToStorage non remplaçable', e); }
    }

    function labelOf(p) { return projectIcon(p) + '|' + (p.title || ''); }

    function primeLabels() {
        const S = store();
        if (!S) return;
        S.all({ archived: true }).forEach(p => { projectLabels[String(p.id)] = labelOf(p); });
    }

    function installHooks() {
        if (installed) return true;
        installed = true;
        wrapSaveToStorage();
        primeLabels();
        const EV = LP.EV;

        hookOffs.push(LP.bus.on(EV.NODES_REMOVED, payload => {
            if (!payload || !payload.nodes) return;
            batch(() => {
                payload.nodes.forEach(n => {
                    const ids = new Set();
                    ((n.schedule && n.schedule.slots) || []).forEach(s => { if (s.eventId !== undefined && s.eventId !== null) ids.add(String(s.eventId)); });
                    findLinked(payload.projectId, n.id).forEach(it => ids.add(String(it.event.id)));
                    ids.forEach(id => {
                        const it = findEvent(id);
                        if (it && (!it.event.lpLink || U.sameId(it.event.lpLink.projectId, payload.projectId))) deleteEvent(id);
                    });
                });
            });
        }));

        hookOffs.push(LP.bus.on(EV.NODE_CHANGED, payload => {
            if (!payload || !payload.patch || writing > 0 || syncing) return;
            const p = payload.patch;
            const touchesText = p.title !== undefined || p.note !== undefined;
            const touchesDuration = p.durationMin !== undefined;
            if (!touchesText && !touchesDuration) return;
            if (touchesDuration) adjustDurations(payload.projectId, payload.nodeId);
            queuePush(payload.projectId, payload.nodeId);
        }));

        hookOffs.push(LP.bus.on(EV.GRAPH_CHANGED, payload => {
            if (!payload) return;
            if (payload.reason === 'undo' || payload.reason === 'redo') reconcileAfterHistory(payload.projectId);
        }));

        hookOffs.push(LP.bus.on(EV.PROJECT_CHANGED, payload => {
            if (!payload) return;
            const S = store();
            const p = S ? S.get(payload.projectId) : null;
            if (!p) return;
            const key = String(p.id);
            const now = labelOf(p);
            const known = projectLabels[key];
            projectLabels[key] = now;
            if (known !== undefined && known !== now && writing === 0) pushProject(p.id);
        }));

        hookOffs.push(LP.bus.on(EV.PROJECTS_CHANGED, () => { primeLabels(); }));

        periodicTimer = setInterval(() => {
            if (typeof document !== 'undefined' && document.hidden) return;
            if (!store() || !store()._inited) return;
            syncFromAgenda({});
        }, PERIODIC_MS);

        if (typeof document !== 'undefined') {
            const onVis = () => { if (!document.hidden && store() && store()._inited) scheduleSync(); };
            document.addEventListener('visibilitychange', onVis);
            hookOffs.push(() => document.removeEventListener('visibilitychange', onVis));
        }
        setTimeout(() => { if (store() && store()._inited) syncFromAgenda({ silent: true }); }, 700);
        return true;
    }

    function uninstallHooks() {
        hookOffs.forEach(off => { try { off(); } catch (e) { /* ignore */ } });
        hookOffs = [];
        if (periodicTimer) { clearInterval(periodicTimer); periodicTimer = null; }
        const w = window.saveToStorage;
        if (w && w.__lpAgendaWrapped && w.__lpOriginal) { try { window.saveToStorage = w.__lpOriginal; } catch (e) { /* ignore */ } }
        installed = false;
    }

    /* ----------------------------------------------------------------------
       14. API PUBLIQUE
       ---------------------------------------------------------------------- */
    LP.Agenda = {
        listAllEvents: listAllEvents,
        findEvent: findEvent,
        findLinked: findLinked,
        createEvent: createEvent,
        updateEvent: updateEvent,
        deleteEvent: deleteEvent,
        setEventDone: setEventDone,
        scheduleNode: scheduleNode,
        unscheduleNode: unscheduleNode,
        rescheduleSlot: rescheduleSlot,
        syncFromAgenda: syncFromAgenda,
        pushNode: pushNode,
        pushProject: pushProject,
        reconcileAfterHistory: reconcileAfterHistory,
        removeProjectEvents: removeProjectEvents,
        suggestFreeSlot: suggestFreeSlot,
        suggestSlots: suggestSlots,
        getProjectAgenda: getProjectAgenda,
        openAt: openAt,
        installHooks: installHooks,
        today: today,

        /* Compléments (hors contrat) utilisés par LP.AgendaView */
        uninstallHooks: uninstallHooks,
        occurrences: occurrenceDates,
        normalizeRecurrence: normalizeRecurrence,
        conflicts: conflictsFor,
        slotEvent: slotEvent,
        eventRange: eventRange,
        isPastSlot: isPastSlot,
        buildTitle: buildTitle,
        buildDesc: buildDesc,
        batch: batch,
        isSyncing: function () { return syncing; }
    };
})();
