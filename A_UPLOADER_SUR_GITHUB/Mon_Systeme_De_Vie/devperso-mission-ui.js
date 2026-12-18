/* ==========================================================================
   MY REALITY · LECTEUR DE CARTES ILLUSTRÉES A → Z — MISSION DE VIE (36 CARTES)
   · Ouvre directement sur la Carte 1 (navigation fluide : Précédent / Suivant,
     clavier ← / →, chapitres I à VI et sommaire visuel des 36 cartes)
   · Cartes 1 à 5 : Images originales du dossier kaka affichées telles quelles
     sans aucun ajout ni surcharge
   · Cartes 6 à 35 : Planches éditoriales 640×804 mises à l’échelle comme de
     vraies images (papier #F6F3EE, titre carmin #B52222, gravures N&B et schémas)
   · Carte 36 : Ton Manifeste Personnel (sauvegarde Notes + planification Agenda)
   ========================================================================== */
(function () {
    'use strict';

    const STORAGE_KEY = 'my_reality_mission_vie_v1';

    let st = null;
    let hostRef = null;
    let drawerOpen = false;
    let scaleRO = null;

    function getData() {
        return window.DevPersoMissionData || {
            id: 'mission-vie-souveraine',
            title: 'Trouver sa Mission de Vie & Maîtriser sa Réalité',
            chapters: [],
            cards: [],
            laws: [],
            zones: [],
            valueKeys: [],
            reminders: [],
            defaultAffirmations: [],
            levels: []
        };
    }

    function getArt() {
        return window.DevPersoMissionArt || {
            renderEngraving: function () { return ''; },
            schemaIcon: function () { return ''; },
            downArrowSvg: function () { return ''; }
        };
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function defaultState() {
        return {
            cardIdx: 0,
            visitedCards: { 1: true },
            completedLevels: {},
            answers: {},
            quantumOld: { blocages: '', peurs: '', conditionnements: '' },
            quantumNew: { mindset: '', parole: '', alimentation: '', relations: '', perception: '', actions: '' },
            selectedZone: '',
            selectedValueKeys: [],
            customAffirmations: [],
            lastVisit: new Date().toISOString()
        };
    }

    function ensureState() {
        if (st) return st;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    st = Object.assign(defaultState(), parsed);
                    const total = Math.max(1, (getData().cards || []).length);
                    st.cardIdx = Math.max(0, Math.min(total - 1, Number(parsed.cardIdx) || 0));
                    st.visitedCards = (parsed.visitedCards && typeof parsed.visitedCards === 'object') ? parsed.visitedCards : { 1: true };
                    st.answers = st.answers || {};
                    st.quantumOld = Object.assign({ blocages: '', peurs: '', conditionnements: '' }, st.quantumOld || {});
                    st.quantumNew = Object.assign({ mindset: '', parole: '', alimentation: '', relations: '', perception: '', actions: '' }, st.quantumNew || {});
                    st.selectedValueKeys = Array.isArray(st.selectedValueKeys) ? st.selectedValueKeys : [];
                    st.customAffirmations = Array.isArray(st.customAffirmations) ? st.customAffirmations : [];
                    return st;
                }
            }
        } catch (e) { /* ignore */ }
        st = defaultState();
        return st;
    }

    function saveState() {
        ensureState();
        st.lastVisit = new Date().toISOString();
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
    }

    function toast(msg, type) {
        if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    }

    function getLiveApp() {
        let live = null;
        try { if (typeof appData !== 'undefined' && appData) live = appData; } catch (e) { /* ignore */ }
        if (!live && window.appData) live = window.appData;
        return live;
    }

    function getSummaryStats() {
        ensureState();
        const d = getData();
        const cards = d.cards || [];
        const visitedCount = Object.keys(st.visitedCards || {}).length;
        let totalQ = 0;
        let filledQ = 0;
        (d.levels || []).forEach(function (lvl) {
            (lvl.questions || []).forEach(function (q) {
                totalQ++;
                if ((st.answers[q.id] || '').trim()) filledQ++;
            });
        });
        return {
            completedCount: Math.min(cards.length, visitedCount),
            totalLevels: cards.length || 36,
            filledQ: filledQ,
            totalQ: totalQ
        };
    }

    /* ======================================================================
       RENDU DES SCHÉMAS INTERNES DE PLANCHES (FIDÈLES AUX CARTES KAKA 1..5)
       ====================================================================== */
    function renderWaveLineSvg(idx) {
        const paths = [
            'M2 10 Q6 2 10 10 T18 10 T26 10 T34 10 T42 10 T50 10',
            'M2 10 Q7 3 12 10 T22 10 T32 10 T42 10 T50 10',
            'M2 10 Q9 3 16 10 T30 10 T44 10',
            'M2 10 Q12 3 22 10 T42 10',
            'M2 11 Q16 4 30 11 T50 11'
        ];
        return `<svg class="mv-wave-mini" viewBox="0 0 52 20" fill="none" aria-hidden="true"><path d="${paths[idx] || paths[2]}" stroke="#1D1A18" stroke-width="1.45" stroke-linecap="round"/></svg>`;
    }

    function renderLowerSchema(card) {
        const Art = getArt();
        const eng = Art.renderEngraving(card.engraving);

        /* 1. Schéma à crochets verticaux (identique à la Carte 1) */
        if (card.schemaType === 'brackets') {
            const stepsHtml = (card.steps || []).map(function (s, i, arr) {
                const arrow = i < arr.length - 1
                    ? `<div class="mv-br-arrow-row"><div class="mv-br-arrow-cell">${Art.downArrowSvg(24)}</div><div class="mv-br-arrow-spacer"></div></div>`
                    : '';
                return `
                    <div class="mv-br-step">
                        <div class="mv-br-label">${esc(s.label)}</div>
                        <div class="mv-br-hook" aria-hidden="true"></div>
                        <div class="mv-br-desc">${esc(s.desc)}</div>
                    </div>
                    ${arrow}`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-brackets">
                    <div class="mv-lower-art">${eng}</div>
                    <div class="mv-br-chain">${stepsHtml}</div>
                </div>`;
        }

        /* 2. Médaillon + Encadré EXERCICE PRATIQUE à gauche & 4 icônes fléchées à droite (identique à la Carte 2) */
        if (card.schemaType === 'icons-box') {
            const box = card.practiceBox || { title: 'EXERCICE PRATIQUE', bullets: [] };
            const bulletsHtml = (box.bullets || []).map(function (b) {
                return `<li>${esc(b)}</li>`;
            }).join('');
            const rightHtml = (card.steps || []).map(function (s, i, arr) {
                const arrow = i < arr.length - 1
                    ? `<div class="mv-ic-arrow">${Art.downArrowSvg(17)}</div>`
                    : '';
                return `
                    <div class="mv-ic-step">
                        <div class="mv-ic-emblem">${Art.schemaIcon(s.icon)}</div>
                        <div class="mv-ic-copy">
                            <strong>${esc(s.title)}</strong>
                            <span>${esc(s.text)}</span>
                        </div>
                    </div>
                    ${arrow}`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-iconsbox">
                    <div class="mv-ib-left">
                        <div class="mv-ib-art">${eng}</div>
                        <div class="mv-practice-box">
                            <div class="mv-pb-ico">${Art.schemaIcon('meditate')}</div>
                            <div class="mv-pb-body">
                                <div class="mv-pb-title">${esc(box.title)}</div>
                                <ul class="mv-pb-list">${bulletsHtml}</ul>
                            </div>
                        </div>
                    </div>
                    <div class="mv-ic-chain">${rightHtml}</div>
                </div>`;
        }

        /* 3. Grande gravure à gauche + Maxime poétique centrée à droite (identique aux Cartes 3 & 4) */
        if (card.schemaType === 'manifesto') {
            const lines = (card.manifestoLines || []).map(function (l) {
                return `<span>${esc(l)}</span>`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-manifesto">
                    <div class="mv-lower-art is-large">${eng}</div>
                    <div class="mv-maxim-col">${lines}</div>
                </div>`;
        }

        /* 4. Gravure à gauche + Exercice numéroté ❶ ❷ ❸ ❹ à droite (identique à la Carte 5) */
        if (card.schemaType === 'exercise') {
            const ex = card.exercise || { title: '', steps: [], footer: '' };
            const listHtml = (ex.steps || []).map(function (txt, idx) {
                return `
                    <li class="mv-ex-item">
                        <span class="mv-ex-num">${idx + 1}</span>
                        <span class="mv-ex-txt">${esc(txt)}</span>
                    </li>`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-exercise">
                    <div class="mv-lower-art">${eng}</div>
                    <div class="mv-ex-col">
                        <div class="mv-ex-eyebrow">Exercice :</div>
                        <div class="mv-ex-title">${esc(ex.title)}</div>
                        <ol class="mv-ex-list">${listHtml}</ol>
                        ${ex.footer ? `<p class="mv-ex-foot">${esc(ex.footer)}</p>` : ''}
                    </div>
                </div>`;
        }

        /* 5. Triade des Lois de l'Univers (Cartes 21 à 25 — 3 lois par planche) */
        if (card.schemaType === 'laws-triad') {
            const lawsHtml = (card.laws || []).map(function (lw) {
                return `
                    <div class="mv-law-row">
                        <div class="mv-law-head">
                            <span class="mv-ex-num">${lw.num}</span>
                            <strong>${esc(lw.title)}</strong>
                        </div>
                        <p class="mv-law-core">${esc(lw.core)}</p>
                        <p class="mv-law-app"><em>Application :</em> ${esc(lw.mission)}</p>
                    </div>`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-laws">
                    <div class="mv-lower-art is-compact">${eng}</div>
                    <div class="mv-laws-col">${lawsHtml}</div>
                </div>`;
        }

        /* 6. Les 5 Ondes Cérébrales (Carte 14) */
        if (card.schemaType === 'waves-5') {
            const wHtml = (card.waves || []).map(function (w, idx) {
                return `
                    <div class="mv-wave-row${w.warn ? ' is-warn' : ''}">
                        <div class="mv-wave-top">
                            <strong>${esc(w.name)}</strong>
                            <em>${esc(w.hz)}</em>
                            ${renderWaveLineSvg(idx)}
                        </div>
                        <div class="mv-wave-desc">${esc(w.desc)}</div>
                    </div>`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-waves">
                    <div class="mv-lower-art is-compact">${eng}</div>
                    <div class="mv-waves-col">${wHtml}</div>
                </div>`;
        }

        /* 7. Les 4 Zones de Croissance (Carte 31) */
        if (card.schemaType === 'zones-4') {
            const zHtml = (card.zones || []).map(function (z, idx, arr) {
                const arrow = idx < arr.length - 1 ? `<div class="mv-zone-arr">${Art.downArrowSvg(14)}</div>` : '';
                return `
                    <div class="mv-zone-row${idx === 3 ? ' is-target' : ''}">
                        <div class="mv-zone-head"><strong>${esc(z.num)} · ${esc(z.title.toUpperCase())}</strong><em>${esc(z.badge)}</em></div>
                        <div class="mv-zone-txt">${esc(z.summary)}</div>
                    </div>
                    ${arrow}`;
            }).join('');
            return `
                <div class="mv-lower mv-lower-zones">
                    <div class="mv-lower-art is-compact">${eng}</div>
                    <div class="mv-zones-col">${zHtml}</div>
                </div>`;
        }

        /* 8. Les 24 Clés de Valeur Humaine (Carte 32) */
        if (card.schemaType === 'keys-24') {
            const kHtml = (card.valueKeys || []).map(function (k) {
                return `
                    <div class="mv-key24-cell">
                        <span class="mv-key24-n">${String(k.num).padStart(2, '0')}</span>
                        <span class="mv-key24-t"><strong>${esc(k.offer)}</strong> <em>${esc(k.target)}</em></span>
                    </div>`;
            }).join('');
            return `
                <div class="mv-lower-full">
                    <div class="mv-banner-art">${eng}</div>
                    <div class="mv-keys24-grid">${kHtml}</div>
                </div>`;
        }

        /* 9. Les 10 Rappels du Créateur Conscient (Carte 35) */
        if (card.schemaType === 'reminders-10') {
            const rHtml = (card.reminders || []).map(function (r, idx) {
                return `
                    <div class="mv-rem-cell">
                        <span class="mv-ex-num">${idx + 1}</span>
                        <span>${esc(r)}</span>
                    </div>`;
            }).join('');
            return `
                <div class="mv-lower-full">
                    <div class="mv-banner-art">${eng}</div>
                    <div class="mv-rem-grid">${rHtml}</div>
                </div>`;
        }

        return '';
    }

    function renderSynthesizedPlate(card) {
        const titleLines = card.titleLines || [card.navTitle || ''];
        const isThreeLineTitle = titleLines.length >= 3;
        const titleHtml = titleLines.map(function (line) {
            return `<span>${esc(line)}</span>`;
        }).join('');
        const stanzasHtml = (card.stanzas || []).map(function (p) {
            return `<p class="mv-plate-p">${esc(p)}</p>`;
        }).join('');

        return `
            <article class="mv-plate-sheet" aria-label="${esc(card.navTitle)}">
                <header class="mv-plate-head">
                    <h2 class="mv-plate-title${isThreeLineTitle ? ' is-3lines' : ''}">${titleHtml}</h2>
                </header>
                <div class="mv-plate-prose">${stanzasHtml}</div>
                ${renderLowerSchema(card)}
            </article>`;
    }

    function renderManifestoPlate() {
        ensureState();
        return `
            <article class="mv-plate-sheet is-manifesto-sheet" aria-label="Ton Manifeste Personnel">
                <header class="mv-plate-head">
                    <h2 class="mv-plate-title"><span>36. Ton Manifeste —</span><span>Sceller ta Mission de Vie</span></h2>
                </header>
                <p class="mv-plate-p mv-man-intro">Note ici l’essentiel de ta bascule pour l’ancrer dans tes <strong>Notes</strong> et planifier ton rituel quotidien dans ton <strong>Agenda</strong>.</p>
                <div class="mv-man-form">
                    <div class="mv-man-grid2">
                        <label class="mv-man-field">
                            <span>1. ANCIEN MOI À LÂCHER (PEURS & HABITUDES)</span>
                            <textarea rows="2" placeholder="Ce que je décide d’arrêter dès aujourd’hui…" oninput="MissionVieEngine.setQuantum('old','blocages',this.value)">${esc(st.quantumOld.blocages || '')}</textarea>
                        </label>
                        <label class="mv-man-field">
                            <span>2. NOUVEAU MOI À INCARNER (POSTURE & CHOIX)</span>
                            <textarea rows="2" placeholder="Comment pense, parle et agit ma nouvelle version…" oninput="MissionVieEngine.setQuantum('new','mindset',this.value)">${esc(st.quantumNew.mindset || '')}</textarea>
                        </label>
                    </div>
                    <label class="mv-man-field">
                        <span>3. MA MISSION DE VIE (QUI J’AIDE & QUELLE VALEUR J’APPORTE)</span>
                        <textarea rows="2" placeholder="Ma mission est d’apporter… aux personnes qui… à travers…" oninput="MissionVieEngine.setAnswer('q7_mission',this.value)">${esc(st.answers.q7_mission || '')}</textarea>
                    </label>
                    <div class="mv-man-grid2">
                        <label class="mv-man-field">
                            <span>4. MON PROJET PRIORITAIRE</span>
                            <textarea rows="2" placeholder="L’offre, l’œuvre ou le projet concret que je bâtis…" oninput="MissionVieEngine.setAnswer('q7_projet',this.value)">${esc(st.answers.q7_projet || '')}</textarea>
                        </label>
                        <label class="mv-man-field">
                            <span>5. MA RÉPÉTITION SILENCIEUSE QUOTIDIENNE</span>
                            <textarea rows="2" placeholder="Ex : 60 min chaque matin à 08h30 sans distraction…" oninput="MissionVieEngine.setAnswer('q7_repetition',this.value)">${esc(st.answers.q7_repetition || '')}</textarea>
                        </label>
                    </div>
                    <label class="mv-man-field">
                        <span>6. MON SERMENT DES 90 PROCHAINS JOURS</span>
                        <input type="text" placeholder="Pour les 90 prochains jours, je m’engage solennellement à…" value="${esc(st.answers.q8_engagement || '')}" oninput="MissionVieEngine.setAnswer('q8_engagement',this.value)">
                    </label>
                    <div class="mv-man-actions">
                        <button type="button" class="mv-man-btn is-outline" onclick="MissionVieEngine.scheduleDailyMission()">📅 Planifier le rituel dans l’Agenda</button>
                        <button type="button" class="mv-man-btn is-crimson" onclick="MissionVieEngine.exportToNotes()">📝 Enregistrer mon Manifeste dans Notes</button>
                    </div>
                </div>
            </article>`;
    }

    function findChapterForCard(d, cardNum) {
        return (d.chapters || []).find(function (c) {
            return cardNum >= c.startCard && cardNum <= c.endCard;
        }) || (d.chapters || [])[0] || { id: 'ch1', roman: 'I', label: 'Parcours', title: 'Parcours' };
    }

    function updatePlateScale() {
        if (!hostRef) return;
        const stage = hostRef.querySelector('.mv-deck-center');
        const frame = hostRef.querySelector('.mv-card-frame.is-scaled-plate');
        if (!stage || !frame) return;
        const availH = Math.max(260, stage.clientHeight - 8);
        const availW = Math.max(220, stage.clientWidth - 8);
        const scale = Math.min(availW / 640, availH / 804, 1.18);
        const w = Math.round(640 * scale);
        const h = Math.round(804 * scale);
        frame.style.width = w + 'px';
        frame.style.height = h + 'px';
        frame.style.setProperty('--mv-scale', scale.toFixed(4));
    }

    function attachScaleObserver() {
        if (scaleRO) {
            try { scaleRO.disconnect(); } catch (e) { /* ignore */ }
            scaleRO = null;
        }
        if (!hostRef || typeof ResizeObserver !== 'function') return;
        const stage = hostRef.querySelector('.mv-deck-center');
        if (!stage) return;
        scaleRO = new ResizeObserver(function () { updatePlateScale(); });
        scaleRO.observe(stage);
    }

    function renderDrawer(d, curIdx) {
        if (!drawerOpen) return '';
        const chaptersHtml = (d.chapters || []).map(function (ch) {
            const chCards = (d.cards || []).filter(function (c) {
                return c.num >= ch.startCard && c.num <= ch.endCard;
            });
            const items = chCards.map(function (c) {
                const idx = c.num - 1;
                const isCur = idx === curIdx;
                const isDone = !!(st.visitedCards && st.visitedCards[c.num]);
                return `
                    <button type="button" class="mv-toc-item${isCur ? ' is-active' : ''}${isDone ? ' is-visited' : ''}" onclick="MissionVieEngine.goToCard(${idx})">
                        <span class="mv-toc-num">${String(c.num).padStart(2, '0')}</span>
                        <span class="mv-toc-txt">${esc(c.navTitle)}</span>
                        ${c.kind === 'kaka-image' ? '<span class="mv-toc-tag">Original</span>' : ''}
                    </button>`;
            }).join('');
            return `
                <div class="mv-toc-group">
                    <div class="mv-toc-ghead">${esc(ch.title)}</div>
                    <div class="mv-toc-grid">${items}</div>
                </div>`;
        }).join('');

        return `
            <div class="mv-toc-backdrop" onclick="if(event.target===this)MissionVieEngine.toggleDrawer(false)">
                <div class="mv-toc-modal" role="dialog" aria-label="Sommaire des 36 cartes">
                    <div class="mv-toc-top">
                        <div>
                            <strong>Sommaire du Parcours · De A à Z (36 cartes)</strong>
                            <span>Du plus simple au plus avancé — clique sur n’importe quelle carte pour l’ouvrir</span>
                        </div>
                        <button type="button" class="mv-toc-close" onclick="MissionVieEngine.toggleDrawer(false)" aria-label="Fermer">✕</button>
                    </div>
                    <div class="mv-toc-body">${chaptersHtml}</div>
                </div>
            </div>`;
    }

    function render(host) {
        if (host) hostRef = host;
        if (!hostRef) return;
        ensureState();

        const d = getData();
        const cards = d.cards || [];
        if (!cards.length) {
            hostRef.innerHTML = '<div class="mv-shell is-fixed-horizontal"><p style="padding:24px;">Aucune carte disponible.</p></div>';
            return;
        }

        const idx = Math.max(0, Math.min(cards.length - 1, st.cardIdx || 0));
        st.cardIdx = idx;
        const card = cards[idx];
        st.visitedCards[card.num] = true;
        saveState();

        const curChapter = findChapterForCard(d, card.num);
        const pct = Math.round(((idx + 1) / cards.length) * 100);
        const hasPrev = idx > 0;
        const hasNext = idx < cards.length - 1;

        const chaptersBarHtml = (d.chapters || []).map(function (ch) {
            const active = ch.id === curChapter.id;
            return `<button type="button" class="mv-ch-pill${active ? ' is-active' : ''}" onclick="MissionVieEngine.goToCard(${ch.startCard - 1})" title="${esc(ch.title)}">
                <em>${esc(ch.roman)}</em><span>${esc(ch.label)}</span>
            </button>`;
        }).join('');

        let cardBodyHtml = '';
        if (card.kind === 'kaka-image') {
            /* Images originales du dossier kaka placées telles quelles sans rien d'autre */
            cardBodyHtml = `
                <div class="mv-card-frame is-raw-image">
                    <img class="mv-kaka-raw-img" src="${esc(card.src)}" alt="${esc(card.navTitle)}" draggable="false">
                </div>`;
        } else if (card.kind === 'manifesto') {
            cardBodyHtml = `
                <div class="mv-card-frame is-scaled-plate">
                    ${renderManifestoPlate()}
                </div>`;
        } else {
            cardBodyHtml = `
                <div class="mv-card-frame is-scaled-plate">
                    ${renderSynthesizedPlate(card)}
                </div>`;
        }

        hostRef.innerHTML = `
            <div class="mv-shell is-fixed-horizontal mv-deck-shell">
                <header class="mv-deck-topbar">
                    <div class="mv-deck-left">
                        <button type="button" class="mv-back-btn" onclick="if(window.DevPerso&&DevPerso.closeProgram){DevPerso.closeProgram();}else if(window.DevPerso&&DevPerso.openProgramsHub){DevPerso.openProgramsHub();}">
                            ← Programmes
                        </button>
                        <span class="mv-prog-name">Mission de Vie &amp; Maîtrise de sa Réalité</span>
                    </div>
                    <nav class="mv-ch-nav" aria-label="Chapitres du parcours">${chaptersBarHtml}</nav>
                    <div class="mv-deck-right">
                        <button type="button" class="mv-toc-btn" onclick="MissionVieEngine.toggleDrawer()">
                            ☰ Sommaire (${idx + 1}/${cards.length})
                        </button>
                    </div>
                </header>

                <div class="mv-deck-progress" aria-hidden="true">
                    <div class="mv-deck-progress-fill" style="width:${pct}%"></div>
                </div>

                <main class="mv-deck-stage">
                    <button type="button" class="mv-side-nav is-prev" ${hasPrev ? '' : 'disabled'} onclick="MissionVieEngine.prevCard()" aria-label="Carte précédente" title="Carte précédente (←)">
                        ‹
                    </button>

                    <div class="mv-deck-center">
                        ${cardBodyHtml}
                    </div>

                    <button type="button" class="mv-side-nav is-next" ${hasNext ? '' : 'disabled'} onclick="MissionVieEngine.nextCard()" aria-label="Carte suivante" title="Carte suivante (→)">
                        ›
                    </button>
                </main>

                <footer class="mv-deck-foot">
                    <button type="button" class="mv-foot-btn" ${hasPrev ? '' : 'disabled'} onclick="MissionVieEngine.prevCard()">
                        ← Précédent
                    </button>
                    <div class="mv-foot-meta">
                        <strong>Carte ${card.num} sur ${cards.length}</strong>
                        <span>·</span>
                        <em>${esc(curChapter.title)}</em>
                    </div>
                    <button type="button" class="mv-foot-btn is-primary" ${hasNext ? '' : 'disabled'} onclick="MissionVieEngine.nextCard()">
                        Suivant →
                    </button>
                </footer>

                ${renderDrawer(d, idx)}
            </div>`;

        updatePlateScale();
        attachScaleObserver();
    }

    function pushAgendaBlock(title, desc, dateIso, timeStr) {
        const liveApp = getLiveApp();
        const targetDate = dateIso || (liveApp && liveApp.currentDate) || todayIso();
        const block = {
            id: Date.now() + Math.floor(Math.random() * 900),
            time: timeStr || '08h30 - 09h15',
            title: title,
            desc: desc || 'Parcours Mission de Vie · My Reality',
            done: false
        };
        if (typeof window.getDayData === 'function') {
            const dayData = window.getDayData(targetDate);
            if (dayData) {
                if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                dayData.schedule.push(block);
            }
        }
        if (liveApp) {
            if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
            if (!liveApp.currentDate || liveApp.currentDate === targetDate) {
                liveApp.schedule.push(block);
            }
        }
        try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { /* ignore */ }
        try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { /* ignore */ }
        try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { /* ignore */ }
        try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { /* ignore */ }
        toast('📅 Rituel ajouté dans ton Agenda (' + targetDate + ') : ' + title, 'success');
    }

    window.MissionVieEngine = {
        render: render,
        getSummaryStats: getSummaryStats,
        goToCard: function (idx) {
            ensureState();
            const total = Math.max(1, (getData().cards || []).length);
            st.cardIdx = Math.max(0, Math.min(total - 1, Number(idx) || 0));
            drawerOpen = false;
            saveState();
            render();
        },
        nextCard: function () {
            ensureState();
            const total = (getData().cards || []).length;
            if (st.cardIdx < total - 1) {
                st.cardIdx++;
                saveState();
                render();
            }
        },
        prevCard: function () {
            ensureState();
            if (st.cardIdx > 0) {
                st.cardIdx--;
                saveState();
                render();
            }
        },
        /* Alias de compatibilité clavier / appels existants */
        nextFolio: function () { this.nextCard(); },
        prevFolio: function () { this.prevCard(); },
        toggleDrawer: function (force) {
            drawerOpen = typeof force === 'boolean' ? force : !drawerOpen;
            render();
        },
        setAnswer: function (qId, val) {
            ensureState();
            st.answers[qId] = String(val || '');
            saveState();
        },
        setQuantum: function (side, field, val) {
            ensureState();
            if (side === 'old') st.quantumOld[field] = String(val || '');
            else st.quantumNew[field] = String(val || '');
            saveState();
        },
        scheduleDailyMission: function () {
            ensureState();
            const daily = (st.answers.q7_repetition || '').trim();
            const proj = (st.answers.q7_projet || '').trim();
            const title = daily
                ? '🔥 Rituel Mission : ' + (daily.length > 58 ? daily.slice(0, 55) + '…' : daily)
                : '🔥 Rituel Quotidien · Ma Mission de Vie';
            pushAgendaBlock(
                title,
                proj || 'Répétition silencieuse issue du parcours Mission de Vie',
                todayIso(),
                '08h30 - 09h15'
            );
        },
        exportToNotes: function () {
            ensureState();
            const d = getData();
            const liveApp = getLiveApp();
            if (!liveApp) {
                toast('Module Notes indisponible.', 'info');
                return;
            }
            const parts = [];
            parts.push('<h1>✨ Mon Manifeste · Mission de Vie & Maîtrise de sa Réalité</h1>');
            parts.push('<p><em>Enregistré le ' + new Date().toLocaleDateString('fr-FR') + ' à l’issue des 36 planches du parcours.</em></p>');

            let count = 0;
            if ((st.quantumOld.blocages || '').trim() || (st.quantumNew.mindset || '').trim()) {
                count++;
                parts.push('<h2>1. Mon Saut Quantique (Les Deux Feuilles)</h2>');
                if ((st.quantumOld.blocages || '').trim()) {
                    parts.push('<p><strong>Ancien Moi à lâcher :</strong><br>' + esc(st.quantumOld.blocages.trim()).replace(/\n/g, '<br>') + '</p>');
                }
                if ((st.quantumNew.mindset || '').trim()) {
                    parts.push('<p><strong>Nouveau Moi à incarner :</strong><br>' + esc(st.quantumNew.mindset.trim()).replace(/\n/g, '<br>') + '</p>');
                }
            }

            (d.levels || []).forEach(function (lvl) {
                const answered = (lvl.questions || []).filter(function (q) { return (st.answers[q.id] || '').trim(); });
                if (!answered.length) return;
                parts.push('<h2>' + esc(lvl.title) + '</h2>');
                answered.forEach(function (q) {
                    count++;
                    parts.push('<p><strong>' + esc(q.label) + ' :</strong><br>' + esc(st.answers[q.id].trim()).replace(/\n/g, '<br>') + '</p>');
                });
            });

            if (!count) {
                toast('Écris d’abord au moins un champ de ton Manifeste avant d’enregistrer dans Notes.', 'info');
                return;
            }

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📋 Projets'], activePageId: null });
            const now = new Date();
            const title = '✨ Mon Manifeste · Mission de Vie (' + now.toLocaleDateString('fr-FR') + ')';
            const page = {
                id: Date.now() + 27,
                title: title,
                content: parts.join('\n'),
                folder: '📋 Projets',
                tags: 'mission de vie, manifeste, saut quantique',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { /* ignore */ }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { /* ignore */ }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { /* ignore */ }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { /* ignore */ }
            toast('✨ Ton Manifeste a été enregistré dans tes Notes !', 'success');
        }
    };

    document.addEventListener('keydown', function (ev) {
        if (!document.querySelector('.mv-deck-shell')) return;
        if (ev.key === 'Escape' && drawerOpen) {
            ev.preventDefault();
            window.MissionVieEngine.toggleDrawer(false);
            return;
        }
        if (drawerOpen) return;
        const tag = (ev.target && ev.target.tagName || '').toLowerCase();
        if (tag === 'textarea' || tag === 'input' || (ev.target && ev.target.isContentEditable)) return;
        if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            window.MissionVieEngine.nextCard();
        } else if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            window.MissionVieEngine.prevCard();
        }
    });
})();
