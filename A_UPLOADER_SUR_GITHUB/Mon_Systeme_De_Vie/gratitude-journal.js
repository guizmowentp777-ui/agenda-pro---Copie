// ==========================================================================
// MY REALITY · JOURNAL DE GRATITUDE & ÉCRITURE INTROSPECTIVE QUOTIDIENNE
// Placé directement à la suite de Monthly Progress dans Habitudes & Rituels :
//   Volet 01 · Gratitude & Ce que j'aurais pu faire de mieux (+1 % + Bénéfice ressenti)
//   Volet 02 · Introspection (Ressenti actuel, Problèmes/Contraintes/Défis, Désirs & Plan d'élévation)
//   Volet 03 · Projets, Vision, Stratégie & Bilan (Améliorer l'Offre · le Message · le Produit)
//   Volet 04 · Vérité Radicale (Éviter à tout prix · Créer réellement · La Décision Difficile évitée -> En To-Do)
// Stockage 100 % local : my_reality_gratitude_journal_v1 (inclus dans la sauvegarde USB)
// ==========================================================================
(function (global) {
    'use strict';

    const STORAGE_KEY = 'my_reality_gratitude_journal_v1';
    const MOODS = ['Calme', 'Déterminé', 'Focus', 'Confiant', 'Sous pression', 'Dispersé', 'En questionnement'];

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function isoOf(d) {
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function todayIso() {
        return isoOf(new Date());
    }

    function shiftIso(iso, deltaDays) {
        const p = String(iso || todayIso()).split('-').map(Number);
        const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
        d.setDate(d.getDate() + deltaDays);
        return isoOf(d);
    }

    function daysInMonth(year, month0) {
        return new Date(year, month0 + 1, 0).getDate();
    }

    function formatDateFr(iso) {
        try {
            const p = String(iso).split('-').map(Number);
            const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
            return d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
        } catch (e) {
            return iso;
        }
    }

    function emptyEntry() {
        return {
            // Volet 1 : Gratitude & +1%
            g1: '',
            g2: '',
            g3: '',
            doBetter: '',
            writingBenefit: '',
            clarityScore: 0,
            // Volet 2 : Introspection, Problèmes/Défis, Désirs & Élévation
            moodTag: '',
            currentFeeling: '',
            problemsChallenges: '',
            desires: '',
            solutionGrowth: '',
            // Volet 3 : Projets, Vision/Stratégie, Offre, Message, Produit
            projectTarget: 'Vision Globale',
            visionStrategyStatus: '',
            improveOffer: '',
            improveMessage: '',
            improveProduct: '',
            // Volet 4 : Anti-vision, Création réelle & Décision difficile évitée
            avoidAtAllCosts: '',
            trulyCreate: '',
            hardDecisionAvoided: '',
            hardDecisionFirstStep: '',
            pushedToTodo: false,
            updatedAt: ''
        };
    }

    function normalizeEntry(e) {
        const base = emptyEntry();
        if (!e || typeof e !== 'object') return base;
        Object.keys(base).forEach(k => {
            if (k === 'clarityScore') base[k] = Number(e[k]) || 0;
            else if (k === 'pushedToTodo') base[k] = !!e[k];
            else if (typeof e[k] === 'string') base[k] = e[k];
        });
        return base;
    }

    function loadStore() {
        let store = { collapsed: false, entries: {} };
        try {
            const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    store.collapsed = !!parsed.collapsed;
                    if (parsed.entries && typeof parsed.entries === 'object') {
                        Object.keys(parsed.entries).forEach(iso => {
                            if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
                                store.entries[iso] = normalizeEntry(parsed.entries[iso]);
                            }
                        });
                    }
                }
            } else {
                // Migration douce si d'anciennes gratitudes existaient dans my_reality_devperso_v1
                const dpRaw = global.localStorage && global.localStorage.getItem('my_reality_devperso_v1');
                if (dpRaw) {
                    const dp = JSON.parse(dpRaw);
                    const g = dp && dp.gratitude;
                    if (g && (g.g1 || g.g2 || g.g3 || g.lesson)) {
                        const dIso = /^\d{4}-\d{2}-\d{2}$/.test(g.date) ? g.date : todayIso();
                        store.entries[dIso] = normalizeEntry({
                            g1: g.g1 || '',
                            g2: g.g2 || '',
                            g3: g.g3 || '',
                            doBetter: g.lesson || '',
                            updatedAt: new Date().toISOString()
                        });
                    }
                }
            }
        } catch (e) { }
        return store;
    }

    let store = loadStore();
    const ui = {
        selectedDate: todayIso(),
        subTab: 'all' // 'all' | 'gratitude' | 'introspection' | 'projects' | 'decision' | 'archives'
    };

    function saveStore() {
        try {
            if (global.localStorage) {
                global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
            }
        } catch (e) { }
    }

    function getEntry(iso) {
        if (!store.entries[iso]) store.entries[iso] = emptyEntry();
        return store.entries[iso];
    }

    function pillarStatus(entry) {
        const e = entry || emptyEntry();
        const p1 = !!((e.g1 || '').trim() || (e.g2 || '').trim() || (e.g3 || '').trim() || (e.doBetter || '').trim());
        const p2 = !!((e.currentFeeling || '').trim() || (e.problemsChallenges || '').trim() || (e.desires || '').trim() || (e.solutionGrowth || '').trim());
        const p3 = !!((e.visionStrategyStatus || '').trim() || (e.improveOffer || '').trim() || (e.improveMessage || '').trim() || (e.improveProduct || '').trim());
        const p4 = !!((e.avoidAtAllCosts || '').trim() || (e.trulyCreate || '').trim() || (e.hardDecisionAvoided || '').trim());
        const count = (p1 ? 1 : 0) + (p2 ? 1 : 0) + (p3 ? 1 : 0) + (p4 ? 1 : 0);
        return { p1, p2, p3, p4, count, hasAny: count > 0, isFull: count === 4 };
    }

    function computeGlobalStats() {
        const writtenDates = Object.keys(store.entries)
            .filter(iso => pillarStatus(store.entries[iso]).hasAny)
            .sort();
        const writtenSet = new Set(writtenDates);

        // Calcul de la série actuelle (aujourd'hui ou hier)
        let streak = 0;
        const t0 = todayIso();
        let cursor = writtenSet.has(t0) ? t0 : shiftIso(t0, -1);
        if (writtenSet.has(cursor)) {
            for (let i = 0; i < 1500; i++) {
                if (writtenSet.has(cursor)) {
                    streak++;
                    cursor = shiftIso(cursor, -1);
                } else {
                    break;
                }
            }
        }

        const totalDays = writtenDates.length;
        let benefitTier = 'Déclic Initial';
        let benefitDesc = 'Poser tes pensées par écrit vide la surcharge mentale et révèle immédiatement ta prochaine action.';
        if (totalDays >= 14 || streak >= 7) {
            benefitTier = 'Maîtrise & Vision';
            benefitDesc = 'L’écriture quotidienne est ancrée : lucidité émotionnelle, décisions tranchées et vision projet affûtée.';
        } else if (totalDays >= 5 || streak >= 3) {
            benefitTier = 'Clarté Active';
            benefitDesc = 'Tu commences à voir les bénéfices cumulés : moins de dispersion, offres plus nettes et recul calme.';
        } else if (totalDays >= 1) {
            benefitTier = 'Habitude Lancée';
            benefitDesc = 'Chaque session quotidienne renforce ton calme, ta gratitude et ta capacité à résoudre tes défis réels.';
        }

        return { writtenDates, writtenSet, totalDays, streak, benefitTier, benefitDesc };
    }

    function readUserProjects() {
        const names = ['Vision Globale'];
        try {
            if (global.appData && Array.isArray(global.appData.projects)) {
                global.appData.projects.forEach(p => {
                    const n = p && (p.name || p.title);
                    if (n && !names.includes(n)) names.push(n);
                });
            } else if (global.localStorage) {
                const raw = global.localStorage.getItem('my_life_os_data');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.projects)) {
                        parsed.projects.forEach(p => {
                            const n = p && (p.name || p.title);
                            if (n && !names.includes(n)) names.push(n);
                        });
                    }
                }
            }
        } catch (e) { }
        return names;
    }

    // Mise à jour chirurgicale des compteurs & pastilles sans casser le curseur de saisie
    function syncLiveBadges() {
        const root = typeof document !== 'undefined' ? document.getElementById('gratitudeJournalSection') : null;
        if (!root) return;
        const entry = getEntry(ui.selectedDate);
        const st = pillarStatus(entry);
        const gs = computeGlobalStats();
        const pct = Math.round((st.count / 4) * 100);

        const elToday = document.getElementById('gjStatToday');
        if (elToday) {
            elToday.innerHTML = `${ui.selectedDate === todayIso() ? "Aujourd'hui" : 'Ce jour'} : <strong>${st.count}/4 (${pct}%)</strong>`;
            elToday.className = `gj-stat-pill ${st.count > 0 ? 'is-green' : ''}`;
        }
        const elStreak = document.getElementById('gjStatStreak');
        if (elStreak) elStreak.innerHTML = `Série d'écriture : <strong>🔥 ${gs.streak} j</strong>`;
        const elTotal = document.getElementById('gjStatTotal');
        if (elTotal) elTotal.innerHTML = `Jours écrits : <strong>${gs.totalDays}</strong>`;

        [['1', st.p1], ['2', st.p2], ['3', st.p3], ['4', st.p4]].forEach(([idx, ok]) => {
            const dot = document.getElementById('gjTabDot' + idx);
            if (dot) dot.className = 'gj-subtab-dot' + (ok ? ' is-done' : '');
            const tag = document.getElementById('gjCardTag' + idx);
            if (tag) {
                tag.className = 'gj-done-tag' + (ok ? ' is-filled' : '');
                tag.textContent = ok ? 'Complété ✓' : 'À écrire';
            }
        });

        const dayBtn = root.querySelector(`[data-gj-day="${esc(ui.selectedDate)}"]`);
        if (dayBtn) {
            dayBtn.classList.toggle('has-entry', st.hasAny && !st.isFull);
            dayBtn.classList.toggle('is-full-entry', st.isFull);
        }
    }

    function renderArchivesHtml(gs) {
        const datesDesc = gs.writtenDates.slice().reverse();
        if (!datesDesc.length) {
            return `<div class="gj-empty-arch">Aucune session archivée pour le moment. Commence par écrire quelques lignes aujourd’hui pour lancer ta série et observer ta progression.</div>`;
        }
        return `
            <div class="gj-archives-list">
                ${datesDesc.map(iso => {
                    const e = store.entries[iso];
                    const st = pillarStatus(e);
                    const gTxt = [e.g1, e.g2, e.g3].filter(x => (x || '').trim()).join(' · ');
                    return `
                        <div class="gj-arch-card" onclick="GratitudeJournalPro.selectDate('${esc(iso)}', 'all')">
                            <div class="gj-arch-top">
                                <span class="gj-arch-date">${esc(formatDateFr(iso))}${iso === todayIso() ? ' · Aujourd’hui' : ''}</span>
                                <div class="gj-arch-badges">
                                    ${e.moodTag ? `<span class="gj-stat-pill">${esc(e.moodTag)}</span>` : ''}
                                    ${e.clarityScore ? `<span class="gj-stat-pill">Clarté <strong>${e.clarityScore}/10</strong></span>` : ''}
                                    <span class="gj-stat-pill ${st.count === 4 ? 'is-green' : ''}"><strong>${st.count}/4</strong> volets</span>
                                </div>
                            </div>
                            <div class="gj-arch-snippets">
                                ${gTxt ? `<div class="gj-arch-snip"><strong>Gratitudes :</strong> ${esc(gTxt.slice(0, 120))}</div>` : ''}
                                ${e.doBetter ? `<div class="gj-arch-snip"><strong>Faire mieux (+1%) :</strong> ${esc(e.doBetter.slice(0, 120))}</div>` : ''}
                                ${e.solutionGrowth ? `<div class="gj-arch-snip"><strong>Résolution &amp; Désirs :</strong> ${esc(e.solutionGrowth.slice(0, 120))}</div>` : ''}
                                ${e.hardDecisionAvoided ? `<div class="gj-arch-snip"><strong>⚡ Décision clé :</strong> ${esc(e.hardDecisionAvoided.slice(0, 120))}</div>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function renderSectionHtml() {
        const t0 = todayIso();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(ui.selectedDate)) ui.selectedDate = t0;
        const entry = getEntry(ui.selectedDate);
        const st = pillarStatus(entry);
        const gs = computeGlobalStats();
        const pct = Math.round((st.count / 4) * 100);
        const projects = readUserProjects();
        if (entry.projectTarget && !projects.includes(entry.projectTarget)) {
            projects.push(entry.projectTarget);
        }

        // Construction du ruban 1..31 du mois sélectionné
        const parts = ui.selectedDate.split('-').map(Number);
        const yr = parts[0];
        const mo0 = (parts[1] || 1) - 1;
        const totalM = daysInMonth(yr, mo0);
        let monthCellsHtml = '';
        for (let d = 1; d <= totalM; d++) {
            const dIso = `${yr}-${pad2(mo0 + 1)}-${pad2(d)}`;
            const dst = store.entries[dIso] ? pillarStatus(store.entries[dIso]) : { hasAny: false, isFull: false };
            const cls = [
                'gj-day-cell',
                dst.isFull ? 'is-full-entry' : (dst.hasAny ? 'has-entry' : ''),
                dIso === ui.selectedDate ? 'is-selected' : ''
            ].filter(Boolean).join(' ');
            monthCellsHtml += `<button type="button" class="${cls}" data-gj-day="${dIso}" onclick="GratitudeJournalPro.selectDate('${dIso}')" title="${esc(formatDateFr(dIso))}">${d}</button>`;
        }

        const showP1 = ui.subTab === 'all' || ui.subTab === 'gratitude';
        const showP2 = ui.subTab === 'all' || ui.subTab === 'introspection';
        const showP3 = ui.subTab === 'all' || ui.subTab === 'projects';
        const showP4 = ui.subTab === 'all' || ui.subTab === 'decision';
        const isSingle = ['gratitude', 'introspection', 'projects', 'decision'].includes(ui.subTab);

        return `
            <section id="gratitudeJournalSection" class="gj-section-wrap">
                <!-- 1. BARRE D'EN-TÊTE (MÊME DESIGN & STRUCTURE QUE MONTHLY PROGRESS) -->
                <div class="gj-top-row">
                    <div class="gj-titles-left">
                        <button type="button" class="gj-collapse-btn ${store.collapsed ? 'is-collapsed' : ''}"
                            onclick="GratitudeJournalPro.toggleCollapse()">
                            <span class="gj-tri">▼</span>
                            <span class="gj-underline">Journal de Gratitude &amp; Écriture Introspective</span>
                        </button>

                        <div class="gj-date-nav">
                            <button type="button" class="gj-date-arrow" onclick="GratitudeJournalPro.shiftDay(-1)" title="Jour précédent">‹</button>
                            <span class="gj-date-label">${esc(formatDateFr(ui.selectedDate))}${ui.selectedDate === t0 ? ' · Aujourd’hui' : ''}</span>
                            <button type="button" class="gj-date-arrow" onclick="GratitudeJournalPro.shiftDay(1)" title="Jour suivant">›</button>
                            ${ui.selectedDate !== t0 ? `<button type="button" class="gj-today-jump" onclick="GratitudeJournalPro.selectDate('${t0}')">Aujourd’hui</button>` : ''}
                        </div>
                    </div>

                    <div class="gj-stats-pills">
                        <span id="gjStatToday" class="gj-stat-pill ${st.count > 0 ? 'is-green' : ''}">
                            ${ui.selectedDate === t0 ? "Aujourd'hui" : 'Ce jour'} : <strong>${st.count}/4 (${pct}%)</strong>
                        </span>
                        <span id="gjStatStreak" class="gj-stat-pill is-gold">
                            Série d'écriture : <strong>🔥 ${gs.streak} j</strong>
                        </span>
                        <span id="gjStatTotal" class="gj-stat-pill">
                            Jours écrits : <strong>${gs.totalDays}</strong>
                        </span>
                    </div>
                </div>

                ${!store.collapsed ? `
                <!-- 2. ONGLETS DE VUE + NIVEAU D'ÉNERGIE & CLARTÉ -->
                <div class="gj-subtabs-bar">
                    <div class="gj-subtabs">
                        <button type="button" class="gj-subtab ${ui.subTab === 'all' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('all')">
                            <span>Vue Complète (4 Volets)</span>
                        </button>
                        <button type="button" class="gj-subtab ${ui.subTab === 'gratitude' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('gratitude')">
                            <span id="gjTabDot1" class="gj-subtab-dot ${st.p1 ? 'is-done' : ''}"></span>
                            <span>01 · Gratitude &amp; +1%</span>
                        </button>
                        <button type="button" class="gj-subtab ${ui.subTab === 'introspection' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('introspection')">
                            <span id="gjTabDot2" class="gj-subtab-dot ${st.p2 ? 'is-done' : ''}"></span>
                            <span>02 · Introspection &amp; Défis</span>
                        </button>
                        <button type="button" class="gj-subtab ${ui.subTab === 'projects' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('projects')">
                            <span id="gjTabDot3" class="gj-subtab-dot ${st.p3 ? 'is-done' : ''}"></span>
                            <span>03 · Projets, Offre &amp; Produit</span>
                        </button>
                        <button type="button" class="gj-subtab ${ui.subTab === 'decision' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('decision')">
                            <span id="gjTabDot4" class="gj-subtab-dot ${st.p4 ? 'is-done' : ''}"></span>
                            <span>04 · Vérité &amp; Décision Difficile</span>
                        </button>
                        <button type="button" class="gj-subtab ${ui.subTab === 'archives' ? 'is-active' : ''}" onclick="GratitudeJournalPro.setSubTab('archives')">
                            <span>Archives (${gs.totalDays})</span>
                        </button>
                    </div>

                    <div class="gj-clarity-inline">
                        <span>Clarté / Énergie :</span>
                        <div class="gj-clarity-dots">
                            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `
                                <button type="button" class="gj-cl-btn ${entry.clarityScore === n ? 'is-on' : ''}"
                                    onclick="GratitudeJournalPro.setClarity(${n})">${n}</button>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- 3. RUBAN MENSUEL 31 JOURS & BÉNÉFICE ACTIF DE L'HABITUDE -->
                <div class="gj-habit-strip">
                    <div class="gj-days-track">${monthCellsHtml}</div>
                    <div class="gj-benefit-msg">
                        <span class="gj-benefit-badge">${esc(gs.benefitTier)}</span>
                        <span>${esc(gs.benefitDesc)}</span>
                    </div>
                </div>

                ${ui.subTab === 'archives' ? renderArchivesHtml(gs) : `
                <!-- 4. LES 4 VOLETS D'ÉCRITURE QUOTIDIENNE -->
                <div class="gj-grid ${isSingle ? 'is-single' : ''}">

                    ${showP1 ? `
                    <!-- VOLET 01 : GRATITUDE, FAIRE MIEUX & BÉNÉFICE DE L'HABITUDE -->
                    <article class="gj-card">
                        <div class="gj-card-head">
                            <div>
                                <span class="gj-card-kicker">VOLET 01 · ANCRAGE QUOTIDIEN</span>
                                <h3 class="gj-card-title">Gratitude &amp; Ce que j’aurais pu faire de mieux</h3>
                                <p class="gj-card-sub">Reconnaître ce qui élève ta vie et ajuster ta trajectoire de +1 % chaque jour.</p>
                            </div>
                            <span id="gjCardTag1" class="gj-done-tag ${st.p1 ? 'is-filled' : ''}">${st.p1 ? 'Complété ✓' : 'À écrire'}</span>
                        </div>

                        <div class="gj-grat-list">
                            <div class="gj-grat-row">
                                <span class="gj-grat-num">1</span>
                                <input type="text" class="gj-input" value="${esc(entry.g1)}"
                                    placeholder="Gratitude #1 aujourd’hui (personne, victoire, santé, moment précis)…"
                                    oninput="GratitudeJournalPro.setField('g1', this.value)">
                            </div>
                            <div class="gj-grat-row">
                                <span class="gj-grat-num">2</span>
                                <input type="text" class="gj-input" value="${esc(entry.g2)}"
                                    placeholder="Gratitude #2 aujourd’hui…"
                                    oninput="GratitudeJournalPro.setField('g2', this.value)">
                            </div>
                            <div class="gj-grat-row">
                                <span class="gj-grat-num">3</span>
                                <input type="text" class="gj-input" value="${esc(entry.g3)}"
                                    placeholder="Gratitude #3 aujourd’hui…"
                                    oninput="GratitudeJournalPro.setField('g3', this.value)">
                            </div>
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Ce que j’aurais pu faire de mieux aujourd’hui (et comment je corrige demain)</label>
                            <textarea class="gj-textarea" rows="2"
                                placeholder="Sans jugement : où ai-je perdu du temps ou de l’énergie, et quel ajustement précis je fais demain ?"
                                oninput="GratitudeJournalPro.setField('doBetter', this.value)">${esc(entry.doBetter)}</textarea>
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Bénéfice ressenti de ce moment d’écriture dans mon quotidien</label>
                            <input type="text" class="gj-input" value="${esc(entry.writingBenefit)}"
                                placeholder="Ex : Esprit plus calme, priorités nettes, motivation retrouvée…"
                                oninput="GratitudeJournalPro.setField('writingBenefit', this.value)">
                        </div>
                    </article>
                    ` : ''}

                    ${showP2 ? `
                    <!-- VOLET 02 : ÉCRITURE INTROSPECTIVE, DÉFIS, DÉSIRS & ÉLÉVATION -->
                    <article class="gj-card">
                        <div class="gj-card-head">
                            <div>
                                <span class="gj-card-kicker">VOLET 02 · ÉCRITURE INTROSPECTIVE</span>
                                <h3 class="gj-card-title">Ressenti, Problèmes, Désirs &amp; Amélioration</h3>
                                <p class="gj-card-sub">Creuser comment tu te sens, clarifier tes défis et définir comment t’améliorer.</p>
                            </div>
                            <span id="gjCardTag2" class="gj-done-tag ${st.p2 ? 'is-filled' : ''}">${st.p2 ? 'Complété ✓' : 'À écrire'}</span>
                        </div>

                        <div class="gj-mood-pills">
                            ${MOODS.map(m => `
                                <button type="button" class="gj-mood-pill ${entry.moodTag === m ? 'is-active' : ''}"
                                    onclick="GratitudeJournalPro.setMood('${esc(m)}')">${esc(m)}</button>
                            `).join('')}
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Comment je me sens actuellement (état intérieur réel)</label>
                            <textarea class="gj-textarea" rows="2"
                                placeholder="Décris honnêtement ton énergie, tes émotions et ce qui occupe ton esprit…"
                                oninput="GratitudeJournalPro.setField('currentFeeling', this.value)">${esc(entry.currentFeeling)}</textarea>
                        </div>

                        <div class="gj-two-cols">
                            <div class="gj-field">
                                <label class="gj-label">Problèmes, contraintes &amp; défis</label>
                                <textarea class="gj-textarea" rows="2"
                                    placeholder="Les frictions ou contraintes actuelles à résoudre…"
                                    oninput="GratitudeJournalPro.setField('problemsChallenges', this.value)">${esc(entry.problemsChallenges)}</textarea>
                            </div>
                            <div class="gj-field">
                                <label class="gj-label">Mes désirs profonds actuels</label>
                                <textarea class="gj-textarea" rows="2"
                                    placeholder="Ce vers quoi j’ai vraiment envie d’avancer…"
                                    oninput="GratitudeJournalPro.setField('desires', this.value)">${esc(entry.desires)}</textarea>
                            </div>
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Comment régler ces problèmes, avancer vers mes désirs &amp; m’améliorer</label>
                            <textarea class="gj-textarea" rows="2"
                                placeholder="La solution concrète et la posture d’homme / leader que je décide d’incarner…"
                                oninput="GratitudeJournalPro.setField('solutionGrowth', this.value)">${esc(entry.solutionGrowth)}</textarea>
                        </div>
                    </article>
                    ` : ''}

                    ${showP3 ? `
                    <!-- VOLET 03 : PROJETS, VISION, STRATÉGIE, OFFRE, MESSAGE & PRODUIT -->
                    <article class="gj-card">
                        <div class="gj-card-head">
                            <div>
                                <span class="gj-card-kicker">VOLET 03 · PILOTAGE &amp; CRÉATION DE VALEUR</span>
                                <h3 class="gj-card-title">Projets, Vision, Stratégie &amp; Optimisation</h3>
                                <p class="gj-card-sub">Bilan d’où tu en es et amélioration continue de l’offre, du message et du produit.</p>
                            </div>
                            <span id="gjCardTag3" class="gj-done-tag ${st.p3 ? 'is-filled' : ''}">${st.p3 ? 'Complété ✓' : 'À écrire'}</span>
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Projet / Écosystème ciblé aujourd’hui</label>
                            <select class="gj-select" onchange="GratitudeJournalPro.setField('projectTarget', this.value)">
                                ${projects.map(p => `<option value="${esc(p)}" ${entry.projectTarget === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
                            </select>
                        </div>

                        <div class="gj-field">
                            <label class="gj-label">Bilan d’où on en est · Vision &amp; Stratégie</label>
                            <textarea class="gj-textarea" rows="2"
                                placeholder="Où en est réellement le projet aujourd’hui ? Quel est le cap stratégique prioritaire ?"
                                oninput="GratitudeJournalPro.setField('visionStrategyStatus', this.value)">${esc(entry.visionStrategyStatus)}</textarea>
                        </div>

                        <div class="gj-three-cols">
                            <div class="gj-field">
                                <label class="gj-label">Améliorer l’Offre</label>
                                <textarea class="gj-textarea" rows="3"
                                    placeholder="Promesse, valeur perçue, structure…"
                                    oninput="GratitudeJournalPro.setField('improveOffer', this.value)">${esc(entry.improveOffer)}</textarea>
                            </div>
                            <div class="gj-field">
                                <label class="gj-label">Améliorer le Message</label>
                                <textarea class="gj-textarea" rows="3"
                                    placeholder="Clarté, angle fort, impact…"
                                    oninput="GratitudeJournalPro.setField('improveMessage', this.value)">${esc(entry.improveMessage)}</textarea>
                            </div>
                            <div class="gj-field">
                                <label class="gj-label">Améliorer le Produit</label>
                                <textarea class="gj-textarea" rows="3"
                                    placeholder="Qualité, expérience, résultat…"
                                    oninput="GratitudeJournalPro.setField('improveProduct', this.value)">${esc(entry.improveProduct)}</textarea>
                            </div>
                        </div>
                    </article>
                    ` : ''}

                    ${showP4 ? `
                    <!-- VOLET 04 : ANTI-VISION, CRÉATION RÉELLE & LA DÉCISION DIFFICILE ÉVITÉE -->
                    <article class="gj-card is-decision-card">
                        <div class="gj-card-head">
                            <div>
                                <span class="gj-card-kicker">VOLET 04 · VÉRITÉ &amp; PROCHAIN PALIER</span>
                                <h3 class="gj-card-title">Direction de Vie &amp; Décision Difficile</h3>
                                <p class="gj-card-sub">Clarifier ce que tu refuses, ce que tu crées, et trancher la décision qui débloque la suite.</p>
                            </div>
                            <span id="gjCardTag4" class="gj-done-tag ${st.p4 ? 'is-filled' : ''}">${st.p4 ? 'Complété ✓' : 'À écrire'}</span>
                        </div>

                        <div class="gj-two-cols">
                            <div class="gj-field">
                                <label class="gj-label">Ce que je veux éviter à tout prix</label>
                                <textarea class="gj-textarea" rows="2"
                                    placeholder="La vie, les compromis ou la stagnation que je refuse…"
                                    oninput="GratitudeJournalPro.setField('avoidAtAllCosts', this.value)">${esc(entry.avoidAtAllCosts)}</textarea>
                            </div>
                            <div class="gj-field">
                                <label class="gj-label">Ce que je veux réellement créer</label>
                                <textarea class="gj-textarea" rows="2"
                                    placeholder="L’œuvre, le style de vie et les résultats que je bâtis…"
                                    oninput="GratitudeJournalPro.setField('trulyCreate', this.value)">${esc(entry.trulyCreate)}</textarea>
                            </div>
                        </div>

                        <div class="gj-hard-decision-box">
                            <label class="gj-label">
                                <span>⚡ Quelle est la décision difficile que j’évite, mais derrière laquelle se trouve ma prochaine étape ?</span>
                            </label>
                            <textarea class="gj-textarea" rows="2"
                                placeholder="Nomme avec courage la conversation, le choix, la coupure ou l’engagement que tu repousses…"
                                oninput="GratitudeJournalPro.setField('hardDecisionAvoided', this.value)">${esc(entry.hardDecisionAvoided)}</textarea>

                            <div class="gj-decision-act-row">
                                <input type="text" class="gj-input" value="${esc(entry.hardDecisionFirstStep)}"
                                    placeholder="Premier acte concret dès aujourd’hui (sous 24h)…"
                                    oninput="GratitudeJournalPro.setField('hardDecisionFirstStep', this.value)">
                                <button type="button" class="gj-todo-push-btn ${entry.pushedToTodo ? 'is-sent' : ''}"
                                    onclick="GratitudeJournalPro.pushDecisionToTodo()">
                                    ${entry.pushedToTodo ? '✓ Envoyé en To-Do' : '→ Envoyer en To-Do'}
                                </button>
                            </div>
                        </div>
                    </article>
                    ` : ''}

                </div>
                `}
                ` : ''}
            </section>
        `;
    }

    function rerenderInPlace() {
        const cur = typeof document !== 'undefined' ? document.getElementById('gratitudeJournalSection') : null;
        if (!cur) return;
        const wrap = document.createElement('div');
        wrap.innerHTML = renderSectionHtml().trim();
        const nextEl = wrap.firstElementChild;
        if (nextEl && cur.parentNode) {
            cur.parentNode.replaceChild(nextEl, cur);
        }
    }

    global.GratitudeJournalPro = {
        renderSectionHtml: renderSectionHtml,

        toggleCollapse: function () {
            store.collapsed = !store.collapsed;
            saveStore();
            rerenderInPlace();
        },

        setSubTab: function (tab) {
            ui.subTab = ['all', 'gratitude', 'introspection', 'projects', 'decision', 'archives'].includes(tab) ? tab : 'all';
            rerenderInPlace();
        },

        selectDate: function (iso, forceTab) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
            ui.selectedDate = iso;
            if (forceTab) ui.subTab = forceTab;
            rerenderInPlace();
        },

        shiftDay: function (delta) {
            ui.selectedDate = shiftIso(ui.selectedDate, Number(delta) || 0);
            rerenderInPlace();
        },

        setField: function (field, val) {
            const entry = getEntry(ui.selectedDate);
            if (!(field in entry)) return;
            entry[field] = String(val == null ? '' : val);
            entry.updatedAt = new Date().toISOString();
            if (field === 'hardDecisionAvoided' || field === 'hardDecisionFirstStep') {
                entry.pushedToTodo = false;
            }
            saveStore();
            syncLiveBadges();
        },

        setMood: function (mood) {
            const entry = getEntry(ui.selectedDate);
            entry.moodTag = entry.moodTag === mood ? '' : String(mood || '');
            entry.updatedAt = new Date().toISOString();
            saveStore();
            rerenderInPlace();
        },

        setClarity: function (n) {
            const entry = getEntry(ui.selectedDate);
            const score = Math.min(10, Math.max(1, Number(n) || 5));
            entry.clarityScore = entry.clarityScore === score ? 0 : score;
            entry.updatedAt = new Date().toISOString();
            saveStore();
            rerenderInPlace();
        },

        pushDecisionToTodo: function () {
            const entry = getEntry(ui.selectedDate);
            const titleRaw = (entry.hardDecisionFirstStep || '').trim() || (entry.hardDecisionAvoided || '').trim();
            if (!titleRaw) return;

            const taskObj = {
                id: Date.now() + Math.floor(Math.random() * 10000),
                text: titleRaw,
                status: 'important',
                done: false,
                priority: 'high',
                space: 'Siège',
                tag: 'DÉCISION CLÉ',
                dueDate: ui.selectedDate,
                notes: (entry.hardDecisionAvoided && entry.hardDecisionFirstStep)
                    ? `Décision difficile : ${entry.hardDecisionAvoided}`
                    : `Issu du Journal d'Introspection (${ui.selectedDate})`,
                subtasks: [],
                starred: true,
                trashed: false,
                createdAt: new Date().toISOString()
            };

            let pushed = false;
            try {
                if (typeof global.ensureGeneralTodosArray === 'function') {
                    const list = global.ensureGeneralTodosArray();
                    list.unshift(taskObj);
                    if (typeof global.saveToStorage === 'function') global.saveToStorage();
                    if (typeof global.renderCalendarGeneralTodo === 'function') global.renderCalendarGeneralTodo(false);
                    pushed = true;
                }
            } catch (e) { }

            if (!pushed && global.localStorage) {
                try {
                    const raw = global.localStorage.getItem('my_life_os_data');
                    const data = raw ? JSON.parse(raw) : { generalTodos: [] };
                    if (!Array.isArray(data.generalTodos)) data.generalTodos = [];
                    data.generalTodos.unshift(taskObj);
                    global.localStorage.setItem('my_life_os_data', JSON.stringify(data));
                    pushed = true;
                } catch (e) { }
            }

            if (pushed) {
                entry.pushedToTodo = true;
                entry.updatedAt = new Date().toISOString();
                saveStore();
                rerenderInPlace();
            }
        }
    };
})(typeof window !== 'undefined' ? window : globalThis);
