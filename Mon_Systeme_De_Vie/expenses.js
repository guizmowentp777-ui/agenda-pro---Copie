/* ==========================================================================
   MY REALITY · MODULE SUIVI DES DÉPENSES (PLEIN ÉCRAN · 5 PASTILLES PRIORITÉ)
   · Ajout instantané via "+ New" (édition en ligne fluide)
   · 5 Pastilles de couleurs cliquables + Filtre & Tri par priorité
   · Budget mensuel dynamique, KPIs exécutifs, graphique SVG & export CSV / Notes
   ========================================================================== */
(function () {
    'use strict';

    const STORAGE_KEY = 'my_reality_expenses_v1';

    const PRIORITIES = [
        { level: 1, label: 'Essentiel',  full: 'P1 · Essentiel / Fixe',     color: '#ef4444', soft: 'rgba(239, 68, 68, 0.15)' },
        { level: 2, label: 'Business',   full: 'P2 · Business / Pro',       color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.15)' },
        { level: 3, label: 'Quotidien',  full: 'P3 · Quotidien / Vie',      color: '#3b82f6', soft: 'rgba(59, 130, 246, 0.15)' },
        { level: 4, label: 'Invest.',    full: 'P4 · Investissement / Ép.', color: '#10b981', soft: 'rgba(16, 185, 129, 0.15)' },
        { level: 5, label: 'Plaisir',    full: 'P5 · Plaisir / Variable',   color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.15)' }
    ];

    const CATEGORIES = [
        'Logement',
        'Alimentation',
        'Business',
        'Abonnements',
        'Transport',
        'Santé',
        'Investissement',
        'Loisirs',
        'Autre'
    ];

    const MONTHS_FR = [
        'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
        'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
    ];
    const MONTHS_SHORT = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];

    let state = null;

    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function currentMonthKey() {
        return todayIso().slice(0, 7);
    }

    function getPrio(level) {
        const n = Number(level);
        return PRIORITIES.find(p => p.level === n) || PRIORITIES[2];
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtEur(n) {
        const num = Number(n) || 0;
        return num.toLocaleString('fr-FR', { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
    }

    function toast(msg, type) {
        if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    }

    function buildStarterItems(monthKey) {
        return [
            { id: 'exp_1', date: `${monthKey}-01`, title: 'Loyer & Charges', category: 'Logement', amount: 890, priority: 1, recurring: true, paid: true },
            { id: 'exp_2', date: `${monthKey}-03`, title: 'Suite IA & Logiciels Pro', category: 'Business', amount: 89, priority: 2, recurring: true, paid: true },
            { id: 'exp_3', date: `${monthKey}-05`, title: 'Courses Alimentation Semaine', category: 'Alimentation', amount: 145, priority: 3, recurring: false, paid: true },
            { id: 'exp_4', date: `${monthKey}-06`, title: 'Épargne Automatique ETF', category: 'Investissement', amount: 300, priority: 4, recurring: true, paid: true },
            { id: 'exp_5', date: `${monthKey}-08`, title: 'Assurance & Téléphone', category: 'Abonnements', amount: 72, priority: 1, recurring: true, paid: false },
            { id: 'exp_6', date: `${monthKey}-08`, title: 'Dîner & Sortie', category: 'Loisirs', amount: 64, priority: 5, recurring: false, paid: false }
        ];
    }

    function ensureState() {
        if (state) return state;
        const curM = currentMonthKey();
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    state = {
                        activeMonth: parsed.activeMonth || curM,
                        allMonths: !!parsed.allMonths,
                        monthlyBudget: Number(parsed.monthlyBudget) > 0 ? Number(parsed.monthlyBudget) : 2500,
                        priorityFilter: Number(parsed.priorityFilter) || 0,
                        typeFilter: parsed.typeFilter || 'all', // all | recurring | unpaid
                        sortBy: parsed.sortBy || 'date', // date | priority | amount
                        search: '',
                        items: Array.isArray(parsed.items) ? parsed.items : buildStarterItems(curM)
                    };
                    return state;
                }
            }
        } catch (e) {}

        state = {
            activeMonth: curM,
            allMonths: false,
            monthlyBudget: 2500,
            priorityFilter: 0,
            typeFilter: 'all',
            sortBy: 'date',
            search: '',
            items: buildStarterItems(curM)
        };
        saveState();
        return state;
    }

    function saveState() {
        if (!state) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                activeMonth: state.activeMonth,
                allMonths: state.allMonths,
                monthlyBudget: state.monthlyBudget,
                priorityFilter: state.priorityFilter,
                typeFilter: state.typeFilter,
                sortBy: state.sortBy,
                items: state.items
            }));
        } catch (e) {}
    }

    function shiftMonth(monthKey, delta) {
        const parts = String(monthKey || currentMonthKey()).split('-');
        const y = parseInt(parts[0], 10) || new Date().getFullYear();
        const m = (parseInt(parts[1], 10) || 1) - 1;
        const d = new Date(y, m + delta, 1);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    }

    function getScopedItems() {
        ensureState();
        return state.items.filter(it => {
            if (!state.allMonths && String(it.date || '').slice(0, 7) !== state.activeMonth) return false;
            return true;
        });
    }

    function getFilteredSortedItems() {
        const scoped = getScopedItems();
        const q = (state.search || '').trim().toLowerCase();
        const list = scoped.filter(it => {
            if (state.priorityFilter && (Number(it.priority) || 3) !== state.priorityFilter) return false;
            if (state.typeFilter === 'recurring' && !it.recurring) return false;
            if (state.typeFilter === 'unpaid' && it.paid) return false;
            if (q) {
                const hay = `${it.title || ''} ${it.category || ''} ${it.date || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        list.sort((a, b) => {
            if (state.sortBy === 'priority') {
                const pa = Number(a.priority) || 3;
                const pb = Number(b.priority) || 3;
                if (pa !== pb) return pa - pb;
                return (Number(b.amount) || 0) - (Number(a.amount) || 0);
            }
            if (state.sortBy === 'amount') {
                return (Number(b.amount) || 0) - (Number(a.amount) || 0);
            }
            return String(b.date || '').localeCompare(String(a.date || ''));
        });
        return list;
    }

    function buildDailyChartSvg(scopedItems) {
        const [yStr, mStr] = state.activeMonth.split('-');
        const year = parseInt(yStr, 10) || 2026;
        const month = parseInt(mStr, 10) || 1;
        const daysInMonth = new Date(year, month, 0).getDate();
        const buckets = new Array(daysInMonth).fill(0);

        scopedItems.forEach(it => {
            const dPart = parseInt(String(it.date || '').slice(8, 10), 10);
            if (dPart >= 1 && dPart <= daysInMonth) {
                buckets[dPart - 1] += Number(it.amount) || 0;
            }
        });

        const maxVal = Math.max(100, ...buckets);
        const w = 320;
        const h = 114;
        const padL = 8;
        const padR = 8;
        const padT = 14;
        const padB = 22;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const step = plotW / daysInMonth;
        const barW = Math.max(4, step - 2.4);

        const bars = buckets.map((val, idx) => {
            const bh = val > 0 ? Math.max(5, Math.round((val / maxVal) * plotH)) : 2;
            const x = (padL + idx * step + (step - barW) / 2).toFixed(1);
            const y = (padT + plotH - bh).toFixed(1);
            const fill = val > maxVal * 0.65 ? '#ef4444' : (val > 0 ? '#3b82f6' : 'rgba(148,163,184,0.14)');
            return `<rect x="${x}" y="${y}" width="${barW.toFixed(1)}" height="${bh}" rx="2" fill="${fill}"><title>Jour ${idx + 1} : ${fmtEur(val)}</title></rect>`;
        }).join('');

        return `
            <svg class="exp-chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dépenses journalières du mois">
                <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.2)" stroke-width="1"/>
                <line x1="${padL}" y1="${padT + plotH / 2}" x2="${w - padR}" y2="${padT + plotH / 2}" stroke="rgba(148,163,184,0.08)" stroke-dasharray="3 3" stroke-width="1"/>
                ${bars}
                <text x="${padL}" y="${h - 5}" fill="#64748b" font-size="9" font-family="sans-serif">01</text>
                <text x="${(w / 2).toFixed(0)}" y="${h - 5}" text-anchor="middle" fill="#64748b" font-size="9" font-family="sans-serif">15</text>
                <text x="${w - padR}" y="${h - 5}" text-anchor="end" fill="#64748b" font-size="9" font-family="sans-serif">${daysInMonth}</text>
            </svg>
        `;
    }

    function render(focusId) {
        ensureState();
        const mount = document.getElementById('expensesMount');
        if (!mount) return;

        const [yStr, mStr] = state.activeMonth.split('-');
        const mIdx = Math.max(0, Math.min(11, (parseInt(mStr, 10) || 1) - 1));
        const monthFullLabel = `${MONTHS_FR[mIdx]} ${yStr}`;

        const scoped = getScopedItems();
        const visible = getFilteredSortedItems();

        const totalSpent = scoped.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
        const budget = Math.max(1, Number(state.monthlyBudget) || 2500);
        const remaining = budget - totalSpent;
        const usedPct = Math.min(100, Math.round((totalSpent / budget) * 100));
        const budgetColor = usedPct >= 92 ? '#ef4444' : (usedPct >= 72 ? '#f59e0b' : '#10b981');

        const recurringItems = scoped.filter(it => it.recurring);
        const recurringTotal = recurringItems.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);

        const paidCount = scoped.filter(it => it.paid).length;
        const p1Total = scoped.filter(it => (Number(it.priority) || 3) === 1).reduce((s, x) => s + (Number(x.amount) || 0), 0);
        const p5Total = scoped.filter(it => (Number(it.priority) || 3) === 5).reduce((s, x) => s + (Number(x.amount) || 0), 0);

        const daysInMonth = new Date(parseInt(yStr, 10) || 2026, mIdx + 1, 0).getDate();
        const avgPerDay = totalSpent / Math.max(1, Math.min(daysInMonth, new Date().getDate()));

        const prioStats = PRIORITIES.map(p => {
            const sub = scoped.filter(it => (Number(it.priority) || 3) === p.level);
            const sum = sub.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
            const pct = totalSpent > 0 ? Math.round((sum / totalSpent) * 100) : 0;
            return { ...p, count: sub.length, sum, pct };
        });

        const budgetSegsHtml = prioStats
            .filter(p => p.sum > 0)
            .map(p => `<div class="exp-budget-seg" style="width:${Math.min(100, (p.sum / budget) * 100).toFixed(2)}%; background:${p.color};" title="${p.label} : ${fmtEur(p.sum)}"></div>`)
            .join('');

        const prioPillsHtml = `
            <button type="button" class="exp-prio-pill ${state.priorityFilter === 0 ? 'is-active' : ''}" onclick="MyRealityExpenses.setPriorityFilter(0)">
                <span>Tous</span>
                <span class="exp-prio-sum">${scoped.length}</span>
            </button>
            ${prioStats.map(p => `
                <button type="button" class="exp-prio-pill ${state.priorityFilter === p.level ? 'is-active' : ''}" style="--p-color:${p.color}; --p-soft:${p.soft};" onclick="MyRealityExpenses.setPriorityFilter(${p.level})" title="${p.full}">
                    <span class="exp-prio-dot" style="background:${p.color};"></span>
                    <span>${p.label}</span>
                    <span class="exp-prio-sum">${fmtEur(p.sum)}</span>
                </button>
            `).join('')}
        `;

        const rowsHtml = visible.length === 0 ? `
            <div class="exp-empty">
                <span>Aucune dépense affichée pour ce filtre.</span>
                <button type="button" class="exp-btn-new" onclick="MyRealityExpenses.addNew()">+ New</button>
            </div>
        ` : visible.map(it => {
            const meta = getPrio(it.priority);
            const dotsHtml = PRIORITIES.map(p => `
                <button type="button"
                    class="exp-dot-btn ${(Number(it.priority) || 3) === p.level ? 'is-selected' : ''}"
                    style="--dot-color:${p.color};"
                    title="${p.full}"
                    aria-label="${p.full}"
                    onclick="MyRealityExpenses.setItemPriority('${esc(it.id)}', ${p.level})"></button>
            `).join('');

            const catOpts = CATEGORIES.map(c => `<option value="${esc(c)}" ${it.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('');

            return `
                <div class="exp-row ${it.paid ? 'is-paid' : ''}" data-exp-id="${esc(it.id)}" style="--prio-color:${meta.color}; --prio-soft:${meta.soft};">
                    <span class="exp-row-rail" style="background:${meta.color};"></span>
                    <button type="button" class="exp-check-btn ${it.paid ? 'is-checked' : ''}" onclick="MyRealityExpenses.togglePaid('${esc(it.id)}')" title="${it.paid ? 'Dépense pointée / payée' : 'Marquer comme payée'}">✓</button>
                    <span class="exp-p-tag" style="border-color:${meta.color}; color:${meta.color};" title="${meta.full}">P${meta.level}</span>
                    <input type="date" class="exp-date-input" value="${esc(it.date || todayIso())}" onchange="MyRealityExpenses.updateField('${esc(it.id)}', 'date', this.value)">
                    <input type="text" class="exp-row-title" value="${esc(it.title || '')}"
                        placeholder="Nom de la dépense (ex : Courses, Loyer, Logiciel)…"
                        oninput="MyRealityExpenses.updateFieldSilent('${esc(it.id)}', 'title', this.value)"
                        onkeydown="if(event.key==='Enter'){ event.preventDefault(); MyRealityExpenses.addNew(); }">
                    <select class="exp-cat-select" onchange="MyRealityExpenses.updateField('${esc(it.id)}', 'category', this.value)">${catOpts}</select>
                    <button type="button" class="exp-rec-btn ${it.recurring ? 'is-rec' : ''}" onclick="MyRealityExpenses.toggleRecurring('${esc(it.id)}')" title="Basculer Mensuel fixe / Ponctuel">${it.recurring ? '↻ Fixe' : '1×'}</button>
                    <div class="exp-dots" role="group" aria-label="Choisir la priorité couleur">${dotsHtml}</div>
                    <div class="exp-amount-wrap">
                        <input type="number" step="0.01" min="0" class="exp-amount-input" value="${it.amount === '' ? '' : Number(it.amount || 0)}"
                            placeholder="0"
                            onchange="MyRealityExpenses.updateAmount('${esc(it.id)}', this.value)"
                            onkeydown="if(event.key==='Enter'){ event.preventDefault(); this.blur(); }">
                        <span class="exp-eur">€</span>
                    </div>
                    <button type="button" class="exp-del-btn" onclick="MyRealityExpenses.removeItem('${esc(it.id)}')" title="Supprimer cette dépense" aria-label="Supprimer">✕</button>
                </div>
            `;
        }).join('');

        mount.innerHTML = `
            <div class="exp-shell">
                <div class="exp-top-rail" aria-hidden="true"></div>

                <!-- EN-TÊTE STATUAIRE -->
                <div class="exp-topbar">
                    <div class="exp-topbar-left">
                        <div class="exp-cal-badge" aria-hidden="true">
                            <span class="exp-cal-m">${state.allMonths ? 'TOUS' : MONTHS_SHORT[mIdx]}</span>
                            <span class="exp-cal-y">${yStr}</span>
                        </div>
                        <div class="exp-brand-wrap">
                            <span class="exp-kicker">PILOTAGE FINANCIER · 5 PASTILLES PRIORITÉ</span>
                            <h2 class="exp-title">Suivi des Dépenses</h2>
                        </div>

                        <div class="exp-month-nav" role="group" aria-label="Navigation mensuelle">
                            <button type="button" class="exp-month-btn" onclick="MyRealityExpenses.prevMonth()" title="Mois précédent">◀</button>
                            <span class="exp-month-label">${state.allMonths ? 'Tous les mois' : esc(monthFullLabel)}</span>
                            <button type="button" class="exp-month-btn" onclick="MyRealityExpenses.nextMonth()" title="Mois suivant">▶</button>
                            <button type="button" class="exp-all-btn ${state.allMonths ? 'is-active' : ''}" onclick="MyRealityExpenses.toggleAllMonths()">Tous</button>
                        </div>
                    </div>

                    <div class="exp-topbar-right">
                        <div class="exp-search-wrap">
                            <span class="exp-search-ico">🔍</span>
                            <input type="text" id="expSearchInput" class="exp-search-input" value="${esc(state.search)}"
                                placeholder="Rechercher une dépense…"
                                oninput="MyRealityExpenses.setSearch(this.value)">
                        </div>
                        <button type="button" class="exp-tool-btn ${state.sortBy === 'priority' ? 'is-active' : ''}" onclick="MyRealityExpenses.setSort('priority')" title="Trier par pastille de priorité (P1 → P5)">⇅ Priorité</button>
                        <button type="button" class="exp-tool-btn ${state.sortBy === 'amount' ? 'is-active' : ''}" onclick="MyRealityExpenses.setSort('amount')" title="Trier du plus gros au plus petit montant">⇅ Montant</button>
                        <button type="button" class="exp-tool-btn ${state.sortBy === 'date' ? 'is-active' : ''}" onclick="MyRealityExpenses.setSort('date')" title="Trier par date la plus récente">⇅ Date</button>
                        <button type="button" class="exp-tool-btn" onclick="MyRealityExpenses.exportCsv()" title="Exporter en fichier CSV / Excel">↓ CSV</button>
                        <button type="button" class="exp-btn-new" onclick="MyRealityExpenses.addNew()">+ New</button>
                    </div>
                </div>

                <!-- CORPS : 4 KPIS + WORKSPACE 2 COLONNES -->
                <div class="exp-body">
                    <div class="exp-kpi-grid">
                        <div class="exp-kpi-card" style="--kpi-accent:#3b82f6; --kpi-soft:rgba(59,130,246,0.16);">
                            <div class="exp-kpi-head">
                                <span class="exp-kpi-label">Total Dépensé</span>
                                <span class="exp-kpi-pill">${scoped.length} ligne${scoped.length > 1 ? 's' : ''}</span>
                            </div>
                            <div class="exp-kpi-val">${fmtEur(totalSpent)}</div>
                            <div class="exp-kpi-sub">
                                <span>Moyenne : ~${fmtEur(Math.round(avgPerDay))}/jour</span>
                                <span>${usedPct} % du budget</span>
                            </div>
                        </div>

                        <div class="exp-kpi-card" style="--kpi-accent:${budgetColor}; --kpi-soft:${remaining >= 0 ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.16)'};">
                            <div class="exp-kpi-head">
                                <span class="exp-kpi-label">${remaining >= 0 ? 'Budget Restant' : 'Budget Dépassé'}</span>
                                <span class="exp-kpi-pill">Cap ${fmtEur(budget)}</span>
                            </div>
                            <div class="exp-kpi-val" style="color:${remaining >= 0 ? '#34d399' : '#f87171'};">${remaining >= 0 ? fmtEur(remaining) : '-' + fmtEur(Math.abs(remaining))}</div>
                            <div class="exp-kpi-bar"><div class="exp-kpi-bar-fill" style="width:${usedPct}%;"></div></div>
                        </div>

                        <div class="exp-kpi-card" style="--kpi-accent:#f59e0b; --kpi-soft:rgba(245,158,11,0.16);">
                            <div class="exp-kpi-head">
                                <span class="exp-kpi-label">Fixes &amp; Récurrentes</span>
                                <span class="exp-kpi-pill">${recurringItems.length} mensuelle${recurringItems.length > 1 ? 's' : ''}</span>
                            </div>
                            <div class="exp-kpi-val">${fmtEur(recurringTotal)}</div>
                            <div class="exp-kpi-sub">
                                <span>${totalSpent > 0 ? Math.round((recurringTotal / totalSpent) * 100) : 0} % des dépenses</span>
                                <span>${paidCount}/${scoped.length} pointées</span>
                            </div>
                        </div>

                        <div class="exp-kpi-card" style="--kpi-accent:#8b5cf6; --kpi-soft:rgba(139,92,246,0.16);">
                            <div class="exp-kpi-head">
                                <span class="exp-kpi-label">Essentiel vs Plaisir</span>
                                <span class="exp-kpi-pill">P1 / P5</span>
                            </div>
                            <div class="exp-kpi-val">${fmtEur(p1Total)}</div>
                            <div class="exp-kpi-sub">
                                <span>Essentiel (Rouge)</span>
                                <span style="color:#c4b5fd;">Plaisir : ${fmtEur(p5Total)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="exp-workspace">
                        <!-- COLONNE GAUCHE : REGISTRE INTERACTIF AGENDA / TO-DO -->
                        <section class="exp-ledger-card">
                            <div class="exp-ledger-head">
                                <div class="exp-ledger-title-group">
                                    <span class="exp-step-badge">01</span>
                                    <h3 class="exp-section-title">Journal des Dépenses (${visible.length})</h3>
                                </div>
                                <div class="exp-type-tabs" role="tablist">
                                    <button type="button" class="exp-type-tab ${state.typeFilter === 'all' ? 'is-active' : ''}" onclick="MyRealityExpenses.setTypeFilter('all')">Toutes</button>
                                    <button type="button" class="exp-type-tab ${state.typeFilter === 'recurring' ? 'is-active' : ''}" onclick="MyRealityExpenses.setTypeFilter('recurring')">↻ Fixes</button>
                                    <button type="button" class="exp-type-tab ${state.typeFilter === 'unpaid' ? 'is-active' : ''}" onclick="MyRealityExpenses.setTypeFilter('unpaid')">À pointer</button>
                                </div>
                            </div>

                            <!-- 5 PASTILLES DE COULEURS (FILTRE + SOMMES) -->
                            <div class="exp-prio-strip">${prioPillsHtml}</div>

                            <div class="exp-cols-bar" aria-hidden="true">
                                <span>OK</span>
                                <span>P</span>
                                <span>Date</span>
                                <span>Libellé</span>
                                <span>Catégorie</span>
                                <span>Type</span>
                                <span style="text-align:center;">5 Priorités</span>
                                <span class="is-right">Montant</span>
                                <span></span>
                            </div>

                            <div class="exp-list" id="expRowsContainer">${rowsHtml}</div>
                        </section>

                        <!-- COLONNE DROITE : BUDGET, 5 COULEURS & COURBE SVG -->
                        <div class="exp-side-col">
                            <section class="exp-side-card">
                                <div class="exp-side-head">
                                    <h4 class="exp-side-title">Budget Mensuel &amp; Jauge</h4>
                                    <span style="font-size:0.72rem; font-weight:800; color:${budgetColor};">${usedPct} %</span>
                                </div>
                                <div class="exp-budget-edit-row">
                                    <label for="expBudgetInput">Plafond mensuel</label>
                                    <div class="exp-budget-input-box">
                                        <input type="number" id="expBudgetInput" class="exp-budget-input" min="1" step="50"
                                            value="${budget}" onchange="MyRealityExpenses.setBudget(this.value)">
                                        <span style="font-size:0.78rem; color:#94a3b8; font-weight:700;">€</span>
                                    </div>
                                </div>
                                <div class="exp-budget-meter-track">${budgetSegsHtml}</div>
                                <div class="exp-budget-meta">
                                    <span>Dépensé : <strong>${fmtEur(totalSpent)}</strong></span>
                                    <span>Reste : <strong style="color:${remaining >= 0 ? '#34d399' : '#f87171'};">${fmtEur(remaining)}</strong></span>
                                </div>
                            </section>

                            <section class="exp-side-card">
                                <div class="exp-side-head">
                                    <h4 class="exp-side-title">Répartition par 5 Couleurs</h4>
                                    <span style="font-size:0.68rem; color:#64748b;">Cliquer pour filtrer</span>
                                </div>
                                <div class="exp-bars-list">
                                    ${prioStats.map(p => `
                                        <div class="exp-bar-item" style="cursor:pointer;" onclick="MyRealityExpenses.setPriorityFilter(${p.level})">
                                            <div class="exp-bar-top">
                                                <span class="exp-bar-name"><span class="exp-prio-dot" style="background:${p.color};"></span>${p.label}</span>
                                                <span class="exp-bar-amt">${fmtEur(p.sum)}<span class="exp-bar-pct">${p.pct}%</span></span>
                                            </div>
                                            <div class="exp-bar-track">
                                                <div class="exp-bar-fill" style="width:${p.pct}%; background:${p.color};"></div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </section>

                            <section class="exp-side-card">
                                <div class="exp-side-head">
                                    <h4 class="exp-side-title">Rythme Journalier (${MONTHS_SHORT[mIdx]})</h4>
                                    <span style="font-size:0.68rem; color:#64748b;">Pic / jour</span>
                                </div>
                                ${buildDailyChartSvg(scoped)}
                            </section>

                            <section class="exp-side-card">
                                <div class="exp-side-head">
                                    <h4 class="exp-side-title">Actions Rapides</h4>
                                </div>
                                <div class="exp-side-actions">
                                    <button type="button" class="exp-side-btn" onclick="MyRealityExpenses.cloneRecurringFromPrevMonth()">↻ Importer mes dépenses fixes sur ce mois</button>
                                    <button type="button" class="exp-side-btn" onclick="MyRealityExpenses.exportToNotes()">📝 Enregistrer le bilan dans Notes</button>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (focusId) {
            const targetRow = mount.querySelector(`.exp-row[data-exp-id="${focusId}"]`);
            if (targetRow) {
                targetRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                const inp = targetRow.querySelector('.exp-row-title');
                if (inp) inp.focus();
            }
        }
    }

    window.MyRealityExpenses = {
        render: render,

        addNew: function () {
            ensureState();
            const prio = state.priorityFilter || 3;
            const today = todayIso();
            const dateInMonth = state.allMonths
                ? today
                : (today.startsWith(state.activeMonth) ? today : `${state.activeMonth}-01`);

            const defaultCatByPrio = { 1: 'Logement', 2: 'Business', 3: 'Alimentation', 4: 'Investissement', 5: 'Loisirs' };
            const newId = 'exp_' + Date.now() + '_' + Math.floor(Math.random() * 999);
            state.items.unshift({
                id: newId,
                date: dateInMonth,
                title: '',
                category: defaultCatByPrio[prio] || 'Autre',
                amount: '',
                priority: prio,
                recurring: prio === 1,
                paid: false
            });
            saveState();
            render(newId);
        },

        updateFieldSilent: function (id, field, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it[field] = val;
            saveState();
        },

        updateField: function (id, field, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it[field] = val;
            saveState();
            render();
        },

        updateAmount: function (id, val) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            const num = parseFloat(String(val).replace(',', '.'));
            it.amount = isNaN(num) || num < 0 ? 0 : Math.round(num * 100) / 100;
            saveState();
            render();
        },

        setItemPriority: function (id, level) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it.priority = level;
            saveState();
            render();
        },

        togglePaid: function (id) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it.paid = !it.paid;
            saveState();
            render();
        },

        toggleRecurring: function (id) {
            ensureState();
            const it = state.items.find(x => x.id === id);
            if (!it) return;
            it.recurring = !it.recurring;
            saveState();
            render();
        },

        removeItem: function (id) {
            ensureState();
            state.items = state.items.filter(x => x.id !== id);
            saveState();
            render();
        },

        setPriorityFilter: function (level) {
            ensureState();
            state.priorityFilter = (state.priorityFilter === level) ? 0 : level;
            saveState();
            render();
        },

        setTypeFilter: function (mode) {
            ensureState();
            state.typeFilter = mode;
            saveState();
            render();
        },

        setSort: function (mode) {
            ensureState();
            state.sortBy = mode;
            saveState();
            render();
            const names = { priority: 'priorité (P1 → P5)', amount: 'montant décroissant', date: 'date la plus récente' };
            toast(`⇅ Dépenses triées par ${names[mode] || mode}`, 'info');
        },

        setSearch: function (val) {
            ensureState();
            state.search = String(val || '');
            render();
            const inp = document.getElementById('expSearchInput');
            if (inp) {
                inp.focus();
                inp.setSelectionRange(inp.value.length, inp.value.length);
            }
        },

        setBudget: function (val) {
            ensureState();
            const n = parseFloat(val);
            if (!isNaN(n) && n > 0) {
                state.monthlyBudget = Math.round(n);
                saveState();
                render();
                toast(`✓ Budget mensuel ajusté à ${fmtEur(state.monthlyBudget)}`, 'success');
            }
        },

        prevMonth: function () {
            ensureState();
            state.allMonths = false;
            state.activeMonth = shiftMonth(state.activeMonth, -1);
            saveState();
            render();
        },

        nextMonth: function () {
            ensureState();
            state.allMonths = false;
            state.activeMonth = shiftMonth(state.activeMonth, 1);
            saveState();
            render();
        },

        toggleAllMonths: function () {
            ensureState();
            state.allMonths = !state.allMonths;
            saveState();
            render();
        },

        cloneRecurringFromPrevMonth: function () {
            ensureState();
            const prevM = shiftMonth(state.activeMonth, -1);
            const curTitles = new Set(
                state.items
                    .filter(x => String(x.date || '').slice(0, 7) === state.activeMonth)
                    .map(x => String(x.title || '').trim().toLowerCase())
            );
            let sources = state.items.filter(x => x.recurring && String(x.date || '').slice(0, 7) === prevM);
            if (!sources.length) {
                // Sinon prendre toutes les dépenses fixes uniques connues
                const seen = new Set();
                sources = state.items.filter(x => {
                    if (!x.recurring) return false;
                    const k = String(x.title || '').trim().toLowerCase();
                    if (!k || seen.has(k)) return false;
                    seen.add(k);
                    return true;
                });
            }
            let added = 0;
            sources.forEach((src, i) => {
                const key = String(src.title || '').trim().toLowerCase();
                if (curTitles.has(key)) return;
                const day = String(src.date || '01').slice(8, 10) || '01';
                state.items.unshift({
                    id: 'exp_clone_' + Date.now() + '_' + i,
                    date: `${state.activeMonth}-${day}`,
                    title: src.title,
                    category: src.category,
                    amount: Number(src.amount) || 0,
                    priority: Number(src.priority) || 1,
                    recurring: true,
                    paid: false
                });
                added++;
            });
            saveState();
            render();
            toast(added ? `↻ ${added} dépense(s) fixe(s) importée(s) sur ce mois !` : 'Toutes vos dépenses fixes sont déjà présentes sur ce mois.', added ? 'success' : 'info');
        },

        exportCsv: function () {
            ensureState();
            const items = getFilteredSortedItems();
            const header = ['Date', 'Libellé', 'Catégorie', 'Priorité', 'Récurrente', 'Pointée', 'Montant (€)'];
            const rows = items.map(it => {
                const p = getPrio(it.priority);
                return [
                    it.date || '',
                    `"${String(it.title || '').replace(/"/g, '""')}"`,
                    `"${String(it.category || '').replace(/"/g, '""')}"`,
                    `"P${p.level} - ${p.label}"`,
                    it.recurring ? 'Oui' : 'Non',
                    it.paid ? 'Oui' : 'Non',
                    (Number(it.amount) || 0).toFixed(2)
                ].join(';');
            });
            const csv = '\uFEFF' + [header.join(';'), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `MyReality_Depenses_${state.allMonths ? 'Complet' : state.activeMonth}.csv`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast('↓ Export CSV des dépenses téléchargé !', 'success');
        },

        exportToNotes: function () {
            ensureState();
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) {}
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) { toast('Module Notes indisponible.', 'info'); return; }

            const scoped = getScopedItems();
            const total = scoped.reduce((s, x) => s + (Number(x.amount) || 0), 0);
            const [yStr, mStr] = state.activeMonth.split('-');
            const mIdx = Math.max(0, Math.min(11, (parseInt(mStr, 10) || 1) - 1));
            const label = state.allMonths ? 'Tous les mois' : `${MONTHS_FR[mIdx]} ${yStr}`;

            const parts = [
                `<h1>💳 Bilan des Dépenses — ${esc(label)}</h1>`,
                `<p><strong>Total dépensé :</strong> ${fmtEur(total)} · <strong>Budget mensuel :</strong> ${fmtEur(state.monthlyBudget)} · <strong>Reste :</strong> ${fmtEur(state.monthlyBudget - total)}</p>`,
                `<h2>Répartition par Priorité (5 Couleurs)</h2><ul>`
            ];
            PRIORITIES.forEach(p => {
                const sub = scoped.filter(x => (Number(x.priority) || 3) === p.level);
                const sum = sub.reduce((a, b) => a + (Number(b.amount) || 0), 0);
                parts.push(`<li><strong>${esc(p.full)} :</strong> ${fmtEur(sum)} (${sub.length} dépense(s))</li>`);
            });
            parts.push(`</ul><h2>Détail des Dépenses</h2><ul>`);
            scoped.forEach(it => {
                const p = getPrio(it.priority);
                parts.push(`<li>[${esc(it.date)}] <strong>${esc(it.title || 'Sans titre')}</strong> (${esc(it.category)} · P${p.level} ${esc(p.label)}) : <strong>${fmtEur(it.amount)}</strong>${it.recurring ? ' · ↻ Fixe' : ''}</li>`);
            });
            parts.push(`</ul>`);

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📋 Projets'], activePageId: null });
            const now = new Date();
            const page = {
                id: Date.now() + 88,
                title: `💳 Bilan Dépenses (${label})`,
                content: parts.join('\n'),
                folder: '📋 Projets',
                tags: 'dépenses, budget, finances',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) {}
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) {}
            toast('📝 Bilan des dépenses enregistré dans Notes !', 'success');
        }
    };
})();
