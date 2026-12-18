// ==========================================================================
// MY REALITY · DÉVELOPPEMENT PERSONNEL (HABITUDES, ROUES DE VIE, APPRENTISSAGES, JOURNAL)
// ==========================================================================
(function () {
    'use strict';

    const STORAGE_KEY = 'my_reality_devperso_v1';

    function todayIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function defaultData() {
        return {
            habits: [
                { id: 'h1', name: 'Faire du sport', emoji: '🏋️', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h2', name: 'Réveil matinal discipliné', emoji: '⏰', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h3', name: 'Lire 30 minutes', emoji: '📚', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h4', name: "Boire 2L d'eau", emoji: '💧', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h5', name: 'Zéro scroll inutile', emoji: '📵', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h6', name: 'Session Deep Work (90 min)', emoji: '🎯', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h7', name: 'Alimentation saine', emoji: '🥗', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h8', name: 'Douche froide & récupération', emoji: '🚿', checks: {}, note: '', streak: 0, lastDone: '' },
                { id: 'h9', name: 'Coucher avant 22h30', emoji: '🌙', checks: {}, note: '', streak: 0, lastDone: '' }
            ],
            habitTrackerMeta: {
                goalPct: 80,
                monthlyProgressOpen: true,
                chartView: 'chart',
                expanded: false,
                compactDays: false,
                showGoalLine: true,
                seededFr9Examples_v1: true,
                editedAt: new Date().toISOString()
            },
            pillars: [
                { id: 'p1', name: 'Santé & Énergie', score: 7 },
                { id: 'p2', name: 'Mental & Discipline', score: 7 },
                { id: 'p3', name: 'Finances & Carrière', score: 6 },
                { id: 'p4', name: 'Relations & Entourage', score: 7 },
                { id: 'p5', name: 'Apprentissage & Culture', score: 8 }
            ],
            learnings: [
                { id: 'l1', title: 'Atomic Habits — James Clear', kind: 'Livre', status: 'En cours', note: '1 % mieux chaque jour grâce aux systèmes.' }
            ],
            affirmation: 'Je construis ma discipline chaque jour par des actions simples et constantes.',
            gratitude: {
                date: todayIso(),
                g1: '',
                g2: '',
                g3: '',
                lesson: ''
            },
            programAnswers: {},
            guideAnswers: {},
            orgaAnswers: {},
            tempsAnswers: {},
            valeurAnswers: {},
            emotionsAnswers: {},
            focusAnswers: {},
            disciplinesAnswers: {},
            autonomieAnswers: {},
            philoAnswers: {},
            creationAnswers: {}
        };
    }

    const PROTOCOLE_1J = {
        id: 'protocole-1-jour',
        title: 'Changer de Vie en 1 Journée',
        badge: 'Formation 5 min · 5 Blocs · 16 Questions',
        summary: 'Les 3 briques fondamentales (Identité, Objectifs inconscients, Intelligence) + le protocole complet en 5 étapes pour déclencher un vrai déclic et passer à l’action.',
        blocks: [
            {
                id: 'b1',
                num: 'Bloc 1 / 5',
                title: 'Douleur & Dissonance',
                hint: 'Creuse la réalité sans filtre pour créer le déclic. Pause conseillée : 30 min après ce bloc.',
                questions: [
                    { id: 'b1_q1', label: '1. Quelle est cette douleur de fond persistante que tu as appris à supporter ? (ce que tu as appris à tolérer)', placeholder: 'Décris ce que tu acceptes chaque jour alors que ça ne te convient plus…' },
                    { id: 'b1_q2', label: '2. Si quelqu’un regardait tes actions cette semaine sans écouter tes paroles, qu’est-ce qu’il conclurait que tu veux vraiment ?', placeholder: 'Sois 100 % honnête : que prouvent tes actes réels ?' },
                    { id: 'b1_q3', label: '3. Qu’est-ce que tu t’es dit que tu ferais depuis un an et que tu n’as toujours pas commencé ?', placeholder: 'Le projet, la décision ou le changement que tu repousses…' },
                    { id: 'b1_q4', label: '4. Si ton comportement actuel est une forme d’autoprotection, qu’est-ce que tu cherches exactement à protéger et quel en est le coût ?', placeholder: 'Confort, peur du jugement, peur de l’échec… et ce que ça te coûte vraiment.' },
                    { id: 'b1_q5', label: '5. Si rien ne change dans 5 ans, décris une journée ordinaire en détail : ce que tu fais, ce que tu ressens, ce que tu es devenu.', placeholder: 'Du réveil au coucher, dans 5 ans, si tu restes exactement sur cette trajectoire…' }
                ]
            },
            {
                id: 'b2',
                num: 'Bloc 2 / 5',
                title: 'Identité',
                hint: 'Tout vrai changement commence par le type de personne que tu deviens, avant même les résultats.',
                questions: [
                    { id: 'b2_q1', label: '1. À quoi ressemble la personne que tu veux être dans 3 ans ? (pas ce qu’elle a, ce qu’elle EST)', placeholder: 'Son caractère, son calme, sa discipline, son énergie, ses standards…' },
                    { id: 'b2_q2', label: '2. Quelle est la différence principale entre cette personne et toi aujourd’hui ?', placeholder: 'L’écart précis dans vos habitudes, vos choix et votre façon de réagir…' },
                    { id: 'b2_q3', label: '3. Qu’est-ce que tu devrais croire à propos de toi-même pour que cette vie te paraisse naturelle plutôt que forcée ?', placeholder: 'La nouvelle croyance identitaire qui rend les bonnes actions évidentes…' }
                ]
            },
            {
                id: 'b3',
                num: 'Bloc 3 / 5',
                title: 'Exécution Immédiate',
                hint: 'L’identité se prouve par le mouvement aujourd’hui, pas par des mots.',
                questions: [
                    { id: 'b3_q1', label: '1. Quelle action que tu repousses depuis longtemps cette nouvelle identité ferait-elle AUJOURD’HUI qui changerait la direction de ta vie ?', placeholder: 'Une action concrète, faisable aujourd’hui, sans te poser de questions…' }
                ]
            },
            {
                id: 'b4',
                num: 'Bloc 4 / 5',
                title: 'Synthèse (Anti-vision & Vision)',
                hint: 'En fin de journée, condense tout ce que tu viens de découvrir en fondations claires.',
                questions: [
                    { id: 'b4_q1', label: '1. Après aujourd’hui, qu’est-ce qui te semble le plus vrai sur la raison pour laquelle tu es resté bloqué jusqu’ici ?', placeholder: 'La vraie racine de ton blocage…' },
                    { id: 'b4_q2', label: '2. Ton Anti-vision : écris UNE SEULE phrase qui résume ce que tu refuses de laisser ta vie devenir.', placeholder: 'Je refuse de laisser ma vie devenir…' },
                    { id: 'b4_q3', label: '3. Ta Vision : écris UNE SEULE phrase qui résume ce que tu es en train de construire.', placeholder: 'Je construis une vie où…' }
                ]
            },
            {
                id: 'b5',
                num: 'Bloc 5 / 5',
                title: 'Direction',
                hint: 'Transforme ton identité et ta vision en cap mesurable : 3 ans → 3 mois → 1 mois → demain.',
                questions: [
                    { id: 'b5_q1', label: '1. Vision à 3 ans : décris en quelques phrases qui tu veux être et la vie que tu veux créer.', placeholder: 'Ta vie dans 3 ans, concrètement…' },
                    { id: 'b5_q2', label: '2. Objectif à 3 mois : quelle chose concrète et mesurable prouverait que tu avances vers cette vision ?', placeholder: 'Un résultat clair et vérifiable dans 90 jours…' },
                    { id: 'b5_q3', label: '3. Objectif à 1 mois : qu’est-ce qui doit être vrai dans les 30 prochains jours pour que les 3 mois restent possibles ?', placeholder: 'Le palier indispensable des 30 prochains jours…' },
                    { id: 'b5_q4', label: '4. Actions pour demain : identifie 1 à 3 actions concrètes que cette identité ferait demain.', placeholder: '1. …\n2. …\n3. …' }
                ]
            }
        ]
    };

    let activeProgramId = null;
    let activeDashboardTab = (function () {
        try { return localStorage.getItem('my_reality_devperso_section_v1') || 'habits'; } catch (e) { return 'habits'; }
    })();
    let learningFilter = 'all';
    let audioMode = false;
    let guideCategory = 'all';
    let guideSearch = '';
    let guideOpenIds = {};
    let audioStepIdx = 0;
    let audioSpeaking = false;
    let audioRate = 1.0;
    let audioAutoAdvance = true;
    let audioEl = null;
    let audioRafId = null;
    let audioAutoTimer = null;
    let audioRevealAll = false;
    let micActive = false;
    let micRec = null;

    function buildAudioSteps() {
        if (window.DevPersoProtocoleAudio && Array.isArray(window.DevPersoProtocoleAudio.steps) && window.DevPersoProtocoleAudio.steps.length) {
            return window.DevPersoProtocoleAudio.steps;
        }
        const steps = [
            {
                id: 'step_01_intro',
                kind: 'lesson',
                kicker: 'Introduction · Le Déclic',
                title: 'Pourquoi ta vie peut basculer en 1 seule journée',
                cues: [{ tag: 'Le Déclic', text: "Le changement se fait en un instant. Ce qui prend des années, c’est d’être prêt. Comme la grenouille dans l’eau chauffée lentement, tu t’es habitué à une vie qui ne te convient pas.", startMs: 0, endMs: 8000, words: [] }]
            }
        ];
        PROTOCOLE_1J.blocks.forEach(b => {
            b.questions.forEach((q, qi) => {
                steps.push({
                    id: 'fallback_' + q.id,
                    kind: 'question',
                    blockNum: b.num,
                    blockTitle: b.title,
                    blockHint: b.hint,
                    qId: q.id,
                    label: q.label,
                    placeholder: q.placeholder,
                    cues: [{ tag: qi === 0 ? `${b.num} · ${b.title}` : 'Question', text: q.label.replace(/^\d+\.\s*/, ''), startMs: 0, endMs: 6000, words: [] }]
                });
            });
        });
        return steps;
    }

    function fmtAudioTime(ms) {
        const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return m + ':' + String(s).padStart(2, '0');
    }

    function normToken(w) {
        return String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
    }

    function renderCueWordsHtml(cue) {
        const rawTokens = String(cue.text || '').split(/(\s+)/);
        const wb = Array.isArray(cue.words) ? cue.words : [];
        if (!wb.length) return esc(cue.text || '');
        let wIdx = 0;
        let lastTiming = { s: cue.startMs || 0, e: cue.startMs || 0 };
        return rawTokens.map(tok => {
            if (/^\s+$/.test(tok)) return tok;
            const clean = normToken(tok);
            let matched = null;
            if (clean) {
                for (let k = wIdx; k < Math.min(wb.length, wIdx + 5); k++) {
                    const wn = normToken(wb[k].t);
                    if (!wn) continue;
                    if (wn === clean || (clean.length > 3 && wn.startsWith(clean.slice(0, 4))) || (wn.length > 3 && clean.startsWith(wn.slice(0, 4)))) {
                        matched = wb[k];
                        wIdx = k + 1;
                        break;
                    }
                }
                if (!matched && wIdx < wb.length) matched = wb[wIdx];
                if (matched) lastTiming = matched;
            }
            const s = clean ? (matched ? matched.s : lastTiming.e) : lastTiming.s;
            const e = clean ? (matched ? matched.e : lastTiming.e + 200) : lastTiming.e;
            return `<span class="dp-audio-word" data-ws="${s}" data-we="${e}">${esc(tok)}</span>`;
        }).join('');
    }

    function cancelAudioLoop() {
        if (audioRafId) {
            cancelAnimationFrame(audioRafId);
            audioRafId = null;
        }
        if (audioAutoTimer) {
            clearTimeout(audioAutoTimer);
            audioAutoTimer = null;
        }
    }

    function stopAudio() {
        audioSpeaking = false;
        cancelAudioLoop();
        if (audioEl) {
            try { audioEl.pause(); } catch (e) { }
        }
        try {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        } catch (e) { /* ignore */ }
        syncAudioBtnState();
    }

    function stopMic() {
        micActive = false;
        if (micRec) {
            try { micRec.stop(); } catch (e) { /* ignore */ }
            micRec = null;
        }
        syncMicBtnState();
    }

    function syncAudioBtnState() {
        const btn = document.getElementById('dpAudioPlayBtn');
        const wave = document.getElementById('dpAudioWave');
        if (btn) btn.textContent = audioSpeaking ? '⏸ Pause' : '▶ Lire';
        if (wave) wave.classList.toggle('is-speaking', audioSpeaking);
    }

    function syncMicBtnState() {
        const btn = document.getElementById('dpMicBtn');
        if (btn) {
            btn.classList.toggle('is-listening', micActive);
            btn.textContent = micActive ? '⏹ Arrêter le micro' : '🎙️ Répondre à la voix';
        }
    }

    function syncAudioVisuals(forceMs) {
        const steps = buildAudioSteps();
        const step = steps[audioStepIdx];
        if (!step) return;
        const curMs = (typeof forceMs === 'number')
            ? forceMs
            : (audioEl ? Math.round((audioEl.currentTime || 0) * 1000) : 0);
        const durMs = (audioEl && isFinite(audioEl.duration) && audioEl.duration > 0)
            ? Math.round(audioEl.duration * 1000)
            : (step.durationMs || 1000);

        const fillEl = document.getElementById('dpAudioTimeFill');
        const lblEl = document.getElementById('dpAudioTimeLbl');
        if (fillEl) fillEl.style.width = Math.min(100, Math.max(0, (curMs / Math.max(1, durMs)) * 100)) + '%';
        if (lblEl) lblEl.textContent = `${fmtAudioTime(curMs)} / ${fmtAudioTime(durMs)}`;

        const cues = Array.isArray(step.cues) ? step.cues : [];
        let activeIdx = -1;
        for (let i = 0; i < cues.length; i++) {
            const c = cues[i];
            const nextStart = (i + 1 < cues.length) ? cues[i + 1].startMs : durMs + 500;
            const revealed = audioRevealAll || i === 0 || curMs >= (c.startMs - 140);
            const isActive = audioSpeaking && curMs >= (c.startMs - 140) && curMs < (nextStart - 100);
            if (isActive) activeIdx = i;
            const el = document.getElementById('dpAudioCue_' + i);
            if (el) {
                el.classList.toggle('is-revealed', revealed);
                el.classList.toggle('is-active', isActive);
            }
        }

        // Mot-à-mot lumineux en direct
        const wordEls = document.querySelectorAll('#dpAudioCuesHost .dp-audio-word');
        for (let i = 0; i < wordEls.length; i++) {
            const wEl = wordEls[i];
            const ws = Number(wEl.getAttribute('data-ws')) || 0;
            const we = Number(wEl.getAttribute('data-we')) || (ws + 300);
            const isSpoken = audioRevealAll || curMs >= ws - 40;
            const isNow = audioSpeaking && curMs >= ws - 40 && curMs <= we + 120;
            wEl.classList.toggle('is-spoken', isSpoken);
            wEl.classList.toggle('is-now', isNow);
        }

        // Quand une question est presque terminée ou finie, mettre en lumière la zone de réponse
        const ansPanel = document.getElementById('dpAudioAnswerPanel');
        if (ansPanel && (audioRevealAll || curMs >= Math.max(0, durMs - 450))) {
            ansPanel.classList.add('is-ready');
        }
    }

    function startAudioLoop() {
        cancelAudioLoop();
        const tick = () => {
            syncAudioVisuals();
            if (audioSpeaking) {
                audioRafId = requestAnimationFrame(tick);
            }
        };
        audioRafId = requestAnimationFrame(tick);
    }

    function playCurrentStudioStep(fromMs) {
        const steps = buildAudioSteps();
        const step = steps[audioStepIdx];
        if (!step) return;
        stopMic();
        cancelAudioLoop();

        if (!step.audio) {
            // Fallback ultime synthèse navigateur
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance((step.cues || []).map(c => c.text).join(' '));
                u.lang = 'fr-FR';
                u.rate = Number(audioRate) || 1.0;
                audioRevealAll = true;
                syncAudioVisuals(step.durationMs || 10000);
                u.onstart = () => { audioSpeaking = true; syncAudioBtnState(); };
                u.onend = () => { audioSpeaking = false; syncAudioBtnState(); };
                window.speechSynthesis.speak(u);
            }
            return;
        }

        if (!audioEl) {
            audioEl = new Audio();
            audioEl.preload = 'auto';
        }
        try { audioEl.pause(); } catch (e) { }
        audioEl.onplay = () => {
            audioSpeaking = true;
            syncAudioBtnState();
            startAudioLoop();
        };
        audioEl.onpause = () => {
            audioSpeaking = false;
            cancelAudioLoop();
            syncAudioBtnState();
            syncAudioVisuals();
        };
        audioEl.ontimeupdate = () => { syncAudioVisuals(); };
        audioEl.onloadedmetadata = () => { syncAudioVisuals(); };
        audioEl.onended = () => {
            audioSpeaking = false;
            cancelAudioLoop();
            syncAudioBtnState();
            syncAudioVisuals(step.durationMs || Math.round((audioEl.duration || 0) * 1000));
            const ansPanel = document.getElementById('dpAudioAnswerPanel');
            if (ansPanel) ansPanel.classList.add('is-ready');

            // Si c'est une leçon et que l'enchaînement auto est activé, passe en douceur à l'étape suivante
            if (step.kind === 'lesson' && audioAutoAdvance && audioStepIdx < steps.length - 1) {
                audioAutoTimer = setTimeout(() => {
                    if (activeProgramId === PROTOCOLE_1J.id && audioMode) {
                        window.DevPerso.nextAudioStep();
                    }
                }, 1250);
            }
        };
        audioEl.onerror = () => {
            audioSpeaking = false;
            cancelAudioLoop();
            audioRevealAll = true;
            syncAudioBtnState();
            syncAudioVisuals(step.durationMs || 10000);
        };

        const targetSrc = step.audio;
        const needReload = !audioEl.getAttribute('data-step-id') || audioEl.getAttribute('data-step-id') !== step.id;
        if (needReload) {
            audioEl.setAttribute('data-step-id', step.id);
            audioEl.src = targetSrc;
            audioEl.load();
        }
        audioEl.preservesPitch = true;
        audioEl.playbackRate = Number(audioRate) || 1.0;

        if (typeof fromMs === 'number') {
            try { audioEl.currentTime = Math.max(0, fromMs / 1000); } catch (e) { }
        }

        const p = audioEl.play();
        if (p && typeof p.catch === 'function') {
            p.catch(() => {
                audioSpeaking = false;
                syncAudioBtnState();
                syncAudioVisuals(typeof fromMs === 'number' ? fromMs : 0);
            });
        }
    }

    function renderAudioStepPage(host) {
        const steps = buildAudioSteps();
        if (audioStepIdx < 0) audioStepIdx = 0;
        if (audioStepIdx >= steps.length) audioStepIdx = steps.length - 1;
        const step = steps[audioStepIdx];
        const ans = data.programAnswers || {};
        const { filled, total } = countAnswered();
        const pct = Math.round(((audioStepIdx + 1) / steps.length) * 100);
        const hasSpeechRec = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
        const isLast = audioStepIdx === steps.length - 1;
        const voiceLabel = (window.DevPersoProtocoleAudio && window.DevPersoProtocoleAudio.voiceLabel) || 'Henri · Voix d’Homme Studio';

        const stepperHtml = steps.map((st, idx) => {
            const shortLbl = st.kind === 'lesson'
                ? (idx === 0 ? 'Intro' : 'B' + idx)
                : ('Q' + (idx - 3));
            const isCur = idx === audioStepIdx;
            const isAns = st.kind === 'question' && st.qId && ans[st.qId] && String(ans[st.qId]).trim().length > 0;
            return `<button type="button" class="dp-audio-step-dot ${isCur ? 'is-current' : ''} ${isAns ? 'is-answered' : ''}" onclick="DevPerso.goToAudioStep(${idx})" title="${esc(st.title || st.label)}">${shortLbl}</button>`;
        }).join('');

        const cuesHtml = (step.cues || []).map((cue, idx) => `
            <div class="dp-audio-cue ${idx === 0 || audioRevealAll ? 'is-revealed' : ''}" id="dpAudioCue_${idx}" onclick="DevPerso.seekAudioToMs(${Number(cue.startMs) || 0})" title="Cliquer pour écouter à partir de cette phrase">
                <div class="dp-audio-cue-head">
                    <span class="dp-audio-cue-tag">${esc(cue.tag || ('Étape ' + (idx + 1)))}</span>
                    <span class="dp-audio-time" style="min-width:auto;">${fmtAudioTime(cue.startMs)}</span>
                </div>
                <p class="dp-audio-cue-text">${renderCueWordsHtml(cue)}</p>
            </div>
        `).join('');

        const contentHtml = step.kind === 'lesson'
            ? `
                <div class="dp-audio-stage-card">
                    <div class="dp-audio-mic-row">
                        <div class="dp-audio-kicker">${esc(step.kicker)}</div>
                        <button type="button" class="dp-audio-reveal-all-btn" onclick="DevPerso.toggleRevealAllAudio()">${audioRevealAll ? 'Mode progressif' : 'Tout afficher'}</button>
                    </div>
                    <h3 class="dp-audio-title">${esc(step.title)}</h3>
                    <div class="dp-audio-cues" id="dpAudioCuesHost">${cuesHtml}</div>
                </div>
            `
            : `
                <div class="dp-audio-stage-card">
                    <div class="dp-audio-mic-row">
                        <div class="dp-audio-kicker">${esc(step.blockNum)} · ${esc(step.blockTitle)}</div>
                        <button type="button" class="dp-audio-reveal-all-btn" onclick="DevPerso.toggleRevealAllAudio()">${audioRevealAll ? 'Mode progressif' : 'Tout afficher'}</button>
                    </div>
                    <div class="dp-audio-cues" id="dpAudioCuesHost">${cuesHtml}</div>
                    <div class="dp-audio-answer-panel ${audioRevealAll || (ans[step.qId] && ans[step.qId].trim()) ? 'is-ready' : ''}" id="dpAudioAnswerPanel">
                        <p class="dp-audio-hint">💡 ${esc(step.blockHint)}</p>
                        <textarea id="dpAudioAnswerTa" class="dp-input dp-audio-ta" rows="4" placeholder="${esc(step.placeholder)}"
                            oninput="DevPerso.setAnswer('${esc(step.qId)}', this.value)">${esc(ans[step.qId] || '')}</textarea>
                        <div class="dp-audio-mic-row">
                            ${hasSpeechRec
                ? `<button type="button" id="dpMicBtn" class="dp-mic-btn ${micActive ? 'is-listening' : ''}" onclick="DevPerso.toggleMic('${esc(step.qId)}')">${micActive ? '⏹ Arrêter le micro' : '🎙️ Répondre à la voix'}</button>`
                : `<span class="dp-card-meta">Dictée micro disponible sur Chrome / Edge</span>`}
                            <span class="dp-card-meta">Auto-sauvegardé (${filled}/${total} réponses)</span>
                        </div>
                    </div>
                </div>
            `;

        host.innerHTML = `
            <div class="dp-shell dp-prog-page">
                <div class="dp-prog-topbar">
                    <div style="display:flex;gap:6px;align-items:center;">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                        <button type="button" class="dp-back-btn" onclick="DevPerso.exitAudioMode()">📖 Vue lecture</button>
                    </div>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge">🎧 Séance Audio Studio · Étape ${audioStepIdx + 1} / ${steps.length}</span>
                        <h2 class="dp-title">🔥 ${esc(PROTOCOLE_1J.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpProgCount">${filled} / ${total} réponses</span>
                        <div class="dp-prog-bar"><div id="dpProgBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <!-- BARRE LECTEUR VOCAL STUDIO -->
                <div class="dp-audio-player">
                    <div class="dp-audio-controls">
                        <button type="button" id="dpAudioPlayBtn" class="dp-btn" onclick="DevPerso.toggleSpeakCurrent()">${audioSpeaking ? '⏸ Pause' : '▶ Lire'}</button>
                        <button type="button" class="dp-back-btn" onclick="DevPerso.replayCurrent()">↺ Relire</button>
                        <span class="dp-audio-studio-pill">🎙️ ${esc(voiceLabel)}</span>
                        <div id="dpAudioWave" class="dp-audio-wave ${audioSpeaking ? 'is-speaking' : ''}" aria-hidden="true">
                            <span></span><span></span><span></span><span></span>
                        </div>
                    </div>
                    <div class="dp-audio-settings">
                        <label class="dp-audio-auto-lbl" title="Enchaîner automatiquement les 4 leçons puis faire une pause sur chaque question">
                            <input type="checkbox" ${audioAutoAdvance ? 'checked' : ''} onchange="DevPerso.setAudioAutoAdvance(this.checked)">
                            <span>Enchaîner les leçons</span>
                        </label>
                        <select class="dp-input dp-audio-sel" onchange="DevPerso.setAudioRate(this.value)" title="Vitesse de la voix">
                            <option value="0.85" ${audioRate === 0.85 ? 'selected' : ''}>0.85× Méditatif</option>
                            <option value="1" ${audioRate === 1 ? 'selected' : ''}>1.0× Studio posé</option>
                            <option value="1.15" ${audioRate === 1.15 ? 'selected' : ''}>1.15× Fluide</option>
                            <option value="1.3" ${audioRate === 1.3 ? 'selected' : ''}>1.3× Rapide</option>
                        </select>
                    </div>
                    <div class="dp-audio-timeline-wrap">
                        <div class="dp-audio-timeline" id="dpAudioTimeline" onclick="DevPerso.seekAudioByClick(event)" title="Cliquer pour avancer ou reculer dans l’audio">
                            <div class="dp-audio-timeline-fill" id="dpAudioTimeFill"></div>
                        </div>
                        <span class="dp-audio-time" id="dpAudioTimeLbl">0:00 / ${fmtAudioTime(step.durationMs || 0)}</span>
                    </div>
                </div>

                <!-- MINI-NAVIGATION DES 20 ÉTAPES -->
                <div class="dp-audio-stepper">${stepperHtml}</div>

                ${contentHtml}

                <div class="dp-prog-footer">
                    <button type="button" class="dp-back-btn" ${audioStepIdx === 0 ? 'disabled' : ''} onclick="DevPerso.prevAudioStep()">← Précédent</button>
                    <span class="dp-card-meta">${step.kind === 'lesson' ? 'La data s’affiche en direct au rythme de la voix d’homme.' : 'La voix s’arrête après la question pour te laisser répondre.'}</span>
                    ${isLast
                ? `<button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateProgramToNote()">✅ Valider & Enregistrer dans mes Notes</button>`
                : `<button type="button" class="dp-btn" onclick="DevPerso.nextAudioStep()">Suivant →</button>`}
                </div>
            </div>
        `;
    }

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    const merged = Object.assign(defaultData(), parsed);
                    if (!Array.isArray(merged.habits)) merged.habits = defaultData().habits;
                    if (!Array.isArray(merged.pillars)) merged.pillars = defaultData().pillars;
                    if (!Array.isArray(merged.learnings)) merged.learnings = defaultData().learnings;
                    if (!merged.gratitude || typeof merged.gratitude !== 'object') merged.gratitude = defaultData().gratitude;
                    if (!merged.programAnswers || typeof merged.programAnswers !== 'object') merged.programAnswers = {};
                    if (!merged.guideAnswers || typeof merged.guideAnswers !== 'object') merged.guideAnswers = {};
                    if (!merged.orgaAnswers || typeof merged.orgaAnswers !== 'object') merged.orgaAnswers = {};
                    if (!merged.tempsAnswers || typeof merged.tempsAnswers !== 'object') merged.tempsAnswers = {};
                    if (!merged.valeurAnswers || typeof merged.valeurAnswers !== 'object') merged.valeurAnswers = {};
                    if (!merged.emotionsAnswers || typeof merged.emotionsAnswers !== 'object') merged.emotionsAnswers = {};
                    if (!merged.focusAnswers || typeof merged.focusAnswers !== 'object') merged.focusAnswers = {};
                    if (!merged.disciplinesAnswers || typeof merged.disciplinesAnswers !== 'object') merged.disciplinesAnswers = {};
                    if (!merged.autonomieAnswers || typeof merged.autonomieAnswers !== 'object') merged.autonomieAnswers = {};
                    if (!merged.philoAnswers || typeof merged.philoAnswers !== 'object') merged.philoAnswers = {};
                    if (!merged.creationAnswers || typeof merged.creationAnswers !== 'object') merged.creationAnswers = {};
                    return merged;
                }
            }
        } catch (e) { /* ignore */ }
        return defaultData();
    }

    const data = load();

    function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    }

    function countAnswered() {
        const ans = data.programAnswers || {};
        let total = 0, filled = 0;
        PROTOCOLE_1J.blocks.forEach(b => {
            b.questions.forEach(q => {
                total++;
                if (ans[q.id] && String(ans[q.id]).trim().length > 0) filled++;
            });
        });
        return { filled, total };
    }

    function renderProgramPage(host) {
        const ans = data.programAnswers || {};
        const { filled, total } = countAnswered();
        const pct = total ? Math.round((filled / total) * 100) : 0;

        const blocksHtml = PROTOCOLE_1J.blocks.map(b => `
            <section class="dp-prog-block">
                <div class="dp-prog-block-head">
                    <span class="dp-prog-step-tag">${esc(b.num)}</span>
                    <h3>${esc(b.title)}</h3>
                </div>
                <p class="dp-prog-block-hint">${esc(b.hint)}</p>
                <div class="dp-prog-qlist">
                    ${b.questions.map(q => `
                        <label class="dp-prog-q">
                            <span class="dp-prog-q-lbl">${esc(q.label)}</span>
                            <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                                oninput="DevPerso.setAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
                        </label>
                    `).join('')}
                </div>
            </section>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge">${esc(PROTOCOLE_1J.badge)}</span>
                        <h2 class="dp-title">🔥 ${esc(PROTOCOLE_1J.title)}</h2>
                    </div>
                    <button type="button" class="dp-audio-launch-btn" onclick="DevPerso.startAudioMode()" title="Écouter la formation et répondre question par question à l'oral ou au clavier">
                        🎧 Lancer en Mode Audio Guidé
                    </button>
                    <div class="dp-prog-progress">
                        <span id="dpProgCount">${filled} / ${total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpProgBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <!-- FORMATION CONDENSÉE (LECTURE 5 MINUTES — 100 % CONCRET) -->
                <article class="dp-lesson-card">
                    <div class="dp-lesson-kicker">📖 FORMATION CONDENSÉE · LECTURE 5 MIN</div>
                    <h3 class="dp-lesson-h">Pourquoi ta vie peut basculer en 1 seule journée</h3>
                    <p class="dp-lesson-p">
                        Tu ne manques ni d’informations ni de discipline : <strong>le changement lui-même se fait en un instant</strong> (comme un fumeur qui arrête du jour au lendemain après un électrochoc).
                        Ce qui prend des années, c’est d’arriver au moment où tu es <em>vraiment prêt</em>.
                        Aujourd’hui, nos menaces ne sont plus physiques mais mentales : comme la <strong>grenouille dans l’eau chauffée lentement</strong>, tu t’habitues à une vie qui ne te convient pas.
                        Pour casser ça, il faut volontairement créer une <strong>dissonance</strong> — un décalage clair entre ce que tu veux et ce que tes actes montrent.
                    </p>

                    <div class="dp-bricks-grid">
                        <div class="dp-brick">
                            <div class="dp-brick-num">Brique 1 · Identité</div>
                            <strong>Change qui tu es avant de forcer tes actions</strong>
                            <p>Un athlète ne se force pas à s’entraîner, un entrepreneur ne se force pas à bâtir : ils le font naturellement. Pour obtenir un résultat, adopte d’abord l’identité et le style de vie qui le créent.</p>
                        </div>
                        <div class="dp-brick">
                            <div class="dp-brick-num">Brique 2 · Objectifs inconscients</div>
                            <strong>« Fais confiance au mouvement, pas aux mots » (Adler)</strong>
                            <p>Chaque action — même la procrastination — sert un objectif inconscient de ton cerveau (éviter le jugement, l’échec, garder ton confort). Tant que cet objectif caché reste invisible, il pilote ta vie.</p>
                        </div>
                        <div class="dp-brick">
                            <div class="dp-brick-num">Brique 3 · Intelligence réelle</div>
                            <strong>Le progrès est un zigzag, pas une ligne droite</strong>
                            <p>L’intelligence (Naval Ravikant), c’est ta capacité à agir, observer la réalité, corriger ton plan et continuer jusqu’à obtenir ce que tu veux. Ça s’apprend — et rend 99 % des objectifs atteignables.</p>
                        </div>
                    </div>

                    <div class="dp-lesson-rule">
                        <strong>⚡ Règle du protocole :</strong> réponds <strong>toi-même, sans IA</strong>, avec une honnêteté brute. Si possible, prends 30 min de pause entre les blocs pour laisser infuser. À la fin, valide pour enregistrer tout ton travail dans une nouvelle page <strong>Notes</strong>.
                    </div>
                </article>

                <!-- LES 5 BLOCS DE QUESTIONS INTERACTIFS -->
                <div class="dp-prog-blocks">
                    ${blocksHtml}
                </div>

                <!-- VALIDATION & EXPORT VERS NOTES -->
                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpAlsoAddAgenda" checked>
                            <span>Ajouter aussi mon action du Bloc 3 dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetProgram()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateProgramToNote()">✅ Valider & Enregistrer dans mes Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getGuideData() {
        return window.DevPersoGuideData || { id: 'guide-recadrage-113', title: 'Guide d’Aide & Recadrage Mental', badge: '113 Situations', summary: '', categories: [], items: [] };
    }

    function countGuideAnswered() {
        const g = getGuideData();
        const ans = data.guideAnswers || {};
        let filled = 0;
        g.items.forEach(it => { if (ans[it.id] && String(ans[it.id]).trim()) filled++; });
        return { filled, total: g.items.length };
    }

    function renderGuidePage(host) {
        const g = getGuideData();
        const ans = data.guideAnswers || {};
        const stats = countGuideAnswered();
        const q = String(guideSearch || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

        const filtered = g.items.filter(it => {
            if (guideCategory !== 'all' && it.cat !== guideCategory) return false;
            if (!q) return true;
            const hay = (it.trigger + ' ' + it.answer + ' ' + it.question).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            return hay.includes(q);
        });

        const catBtns = g.categories.map(c => `
            <button type="button" class="dp-guide-cat ${guideCategory === c.id ? 'is-active' : ''}"
                onclick="DevPerso.setGuideCat('${esc(c.id)}')">${esc(c.label)}</button>
        `).join('');

        const rowsHtml = filtered.length
            ? filtered.map((it, idx) => {
                const isOpen = !!guideOpenIds[it.id];
                const val = ans[it.id] || '';
                const hasAns = val.trim().length > 0;
                return `
                    <div class="dp-gcard ${isOpen ? 'is-open' : ''} ${hasAns ? 'has-ans' : ''}" id="dpGcard_${esc(it.id)}">
                        <button type="button" class="dp-gcard-head" onclick="DevPerso.toggleGuideItem('${esc(it.id)}')" aria-expanded="${isOpen ? 'true' : 'false'}">
                            <span class="dp-gcard-num">${idx + 1}</span>
                            <span class="dp-gcard-trigger">${esc(it.trigger)}</span>
                            ${hasAns ? '<span class="dp-gcard-dot" title="Répondu">✓</span>' : ''}
                            <span class="dp-gcard-arrow" aria-hidden="true">${isOpen ? '▾' : '▸'}</span>
                        </button>
                        ${isOpen ? `
                            <div class="dp-gcard-body">
                                <div class="dp-gcard-ans">
                                    <span class="dp-gcard-tag">💡 Réponse & Clé</span>
                                    <p>${esc(it.answer)}</p>
                                </div>
                                <div class="dp-gcard-qwrap">
                                    <label class="dp-gcard-qlbl">❓ ${esc(it.question)}</label>
                                    <textarea class="dp-input dp-gcard-ta" rows="2" placeholder="Écris ta réflexion ou ton action concrète…"
                                        oninput="DevPerso.setGuideAnswer('${esc(it.id)}', this.value)">${esc(val)}</textarea>
                                    <div class="dp-gcard-actions">
                                        <button type="button" class="dp-gcard-btn" onclick="DevPerso.saveGuideItemToNote('${esc(it.id)}')" title="Enregistrer cette question et ta réponse dans une page Notes">📝 Ajouter dans Notes</button>
                                        <button type="button" class="dp-gcard-btn is-agenda" onclick="DevPerso.addGuideItemToAgenda('${esc(it.id)}')" title="Ajouter ton action directement comme créneau dans ton Agenda">📅 Ajouter dans l’Agenda</button>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('')
            : '<div class="dp-empty" style="padding:18px;text-align:center;">Aucune situation ne correspond à ta recherche.</div>';

        host.innerHTML = `
            <div class="dp-shell dp-prog-page">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge">${esc(g.badge)}</span>
                        <h2 class="dp-title">🧭 ${esc(g.title)}</h2>
                    </div>
                    <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.exportAllGuideToNote()">📝 Tout enregistrer dans Notes (${stats.filled})</button>
                </div>

                <div class="dp-guide-toolbar">
                    <input type="search" id="dpGuideSearchInput" class="dp-input dp-guide-search" value="${esc(guideSearch)}"
                        placeholder="🔍 Chercher un blocage ou un objectif (ex : grandir, argent, peur, procrastiner, échouer…)"
                        oninput="DevPerso.setGuideSearch(this.value)">
                    <div class="dp-guide-cats">${catBtns}</div>
                </div>

                <div class="dp-guide-meta-line">
                    <span>${filtered.length} situation(s) affichée(s) · Cliquez sur une flèche <strong>▸</strong> pour ouvrir la clé et la question</span>
                    <span>${stats.filled} / ${stats.total} répondues</span>
                </div>

                <div class="dp-guide-list">${rowsHtml}</div>
            </div>
        `;
    }

    function getOrgaData() {
        return window.DevPersoOrgaData || { id: 'formation-organisation-personnelle', title: 'Organisation Personnelle : Maîtriser sa Vie', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countOrgaAnswered() {
        const o = getOrgaData();
        const ans = data.orgaAnswers || {};
        let filled = 0;
        o.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: o.questions.length };
    }

    function renderOrgaPage(host) {
        const o = getOrgaData();
        const ans = data.orgaAnswers || {};
        const stats = countOrgaAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = o.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn" onclick="document.getElementById('dpOrgCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                ${esc(ch.num)}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpOrgQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = o.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpOrgCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = o.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setOrgaAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-org-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-org-badge">${esc(o.badge)}</span>
                        <h2 class="dp-title">🏛️ ${esc(o.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpOrgaCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpOrgaBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <!-- HERO ÉDITORIAL & SOMMAIRE RAPIDE -->
                <div class="dp-org-hero">
                    <div class="dp-org-hero-kicker">FORMATION STRUCTURÉE · DÉBUTANT À AVANCÉ · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Reprends les commandes de ton temps, ton espace, tes finances et ton attention</h3>
                    <p class="dp-org-hero-p">Lis tranquillement les 7 piliers avec leurs schémas, puis réponds uniquement aux questions qui te parlent dans le bilan final : <strong>seules tes questions répondues</strong> seront enregistrées proprement dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <!-- 7 PILIERS + INTRODUCTION -->
                <div class="dp-org-chapters">${chaptersHtml}</div>

                <!-- QUESTIONNAIRE INTELLIGENT D'AUTO-COMPRÉHENSION -->
                <section class="dp-org-quiz-wrap" id="dpOrgQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num">BILAN D’AUTO-COMPRÉHENSION</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire Personnel (12 Questions Clés)</h3>
                            <p class="dp-prog-block-hint">Réponds aux questions qui comptent le plus pour toi aujourd’hui. À la validation, <strong>uniquement les questions auxquelles tu as répondu</strong> seront ajoutées dans une nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <!-- VALIDATION FILTRÉE VERS NOTES -->
                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpOrgaAddAgenda" checked>
                            <span>Ajouter aussi mon action n°1 (Question 12) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetOrga()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateOrgaToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getTempsData() {
        return window.DevPersoTempsData || { id: 'formation-maitrise-temps', title: 'Maîtrise du Temps : Méthode Concrète', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countTempsAnswered() {
        const t = getTempsData();
        const ans = data.tempsAnswers || {};
        let filled = 0;
        t.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: t.questions.length };
    }

    function renderTempsPage(host) {
        const t = getTempsData();
        const ans = data.tempsAnswers || {};
        const stats = countTempsAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = t.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-tmp-toc-btn" onclick="document.getElementById('dpTmpCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                ${esc(ch.num)}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpTmpQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = t.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpTmpCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-tmp-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = t.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-tmp-pillar">${esc(q.rule)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setTempsAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-tmp-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-tmp-badge">${esc(t.badge)}</span>
                        <h2 class="dp-title">⏱️ ${esc(t.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpTempsCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpTempsBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-tmp-hero">
                    <div class="dp-org-hero-kicker dp-tmp-kicker">FORMATION PRATIQUE · GESTION DU TEMPS · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Ce n’est pas le nombre d’heures qui compte, c’est ce que tu fais de tes heures</h3>
                    <p class="dp-org-hero-p">Découvre les 8 règles concrètes et simples pour diriger tes journées sans t’épuiser, puis réponds aux questions qui te parlent : <strong>seules tes questions répondues</strong> seront enregistrées proprement dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-tmp-quiz-wrap" id="dpTmpQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-tmp-num">DIAGNOSTIC TEMPS & EFFICACITÉ</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (11 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions utiles pour toi aujourd’hui : à la validation, <strong>seules tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpTempsAddAgenda" checked>
                            <span>Ajouter aussi ma règle n°1 (Question 11) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetTemps()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateTempsToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getValeurData() {
        return window.DevPersoValeurData || { id: 'formation-valeur-liberte', title: 'Valeur Personnelle, Objectifs & Liberté Financière', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countValeurAnswered() {
        const v = getValeurData();
        const ans = data.valeurAnswers || {};
        let filled = 0;
        v.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: v.questions.length };
    }

    function renderValeurPage(host) {
        const v = getValeurData();
        const ans = data.valeurAnswers || {};
        const stats = countValeurAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = v.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-val-toc-btn" onclick="document.getElementById('dpValCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpValQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = v.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpValCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-val-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = v.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-val-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setValeurAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-val-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-val-badge">${esc(v.badge)}</span>
                        <h2 class="dp-title">💎 ${esc(v.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpValeurCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpValeurBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-val-hero">
                    <div class="dp-org-hero-kicker dp-val-kicker">FORMATION FONDAMENTALE · 3 PILIERS · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Travaille plus dur sur toi-même que sur ton travail — et construis ta liberté</h3>
                    <p class="dp-org-hero-p">Maîtrise les 3 fondations simples et concrètes — augmenter ta valeur personnelle, dessiner ton avenir par écrit, et appliquer la formule 70 / 10 / 10 / 10 — puis réponds aux questions utiles pour toi : <strong>seules tes questions répondues</strong> seront enregistrées dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-val-quiz-wrap" id="dpValQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-val-num">BILAN VALEUR, OBJECTIFS & FINANCES</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (12 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds aux questions qui résonnent le plus avec ta situation aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront ajoutées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpValeurAddAgenda" checked>
                            <span>Ajouter aussi mon action n°1 (Question 12) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetValeur()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateValeurToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getEmotionsData() {
        return window.DevPersoEmotionsData || { id: 'formation-maitrise-emotionnelle', title: 'Maîtrise Émotionnelle & Art du Lâcher-Prise', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countEmotionsAnswered() {
        const e = getEmotionsData();
        const ans = data.emotionsAnswers || {};
        let filled = 0;
        e.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: e.questions.length };
    }

    function renderEmotionsPage(host) {
        const e = getEmotionsData();
        const ans = data.emotionsAnswers || {};
        const stats = countEmotionsAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = e.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-emo-toc-btn" onclick="document.getElementById('dpEmoCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpEmoQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = e.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpEmoCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-emo-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = e.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-emo-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setEmotionsAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-emo-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-emo-badge">${esc(e.badge)}</span>
                        <h2 class="dp-title">🕊️ ${esc(e.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpEmotionsCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpEmotionsBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-emo-hero">
                    <div class="dp-org-hero-kicker dp-emo-kicker">FORMATION SÉRÉNITÉ · ÉCHELLE DES ÉMOTIONS · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Lâche la corde qui te retient au sol — et élève immédiatement ton état émotionnel</h3>
                    <p class="dp-org-hero-p">Comprends comment fonctionne ton thermomètre émotionnel et pratique la méthode concrète en 4 étapes (Identifier → Observer → Ressentir → Neutraliser), puis réponds aux questions qui te parlent : <strong>seules tes questions répondues</strong> seront enregistrées dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-emo-quiz-wrap" id="dpEmoQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-emo-num">BILAN ÉMOTIONNEL & LÂCHER-PRISE</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (11 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions utiles pour toi maintenant : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées proprement dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpEmotionsAddAgenda" checked>
                            <span>Ajouter aussi mon rituel de lâcher-prise (Question 11) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetEmotions()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateEmotionsToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getFocusData() {
        return window.DevPersoFocusData || { id: 'formation-concentration-productivite', title: 'Concentration Profonde & Productivité d’Exécution', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countFocusAnswered() {
        const f = getFocusData();
        const ans = data.focusAnswers || {};
        let filled = 0;
        f.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: f.questions.length };
    }

    function renderFocusPage(host) {
        const f = getFocusData();
        const ans = data.focusAnswers || {};
        const stats = countFocusAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = f.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-foc-toc-btn" onclick="document.getElementById('dpFocCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpFocQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = f.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpFocCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-foc-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = f.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-foc-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setFocusAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-foc-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-foc-badge">${esc(f.badge)}</span>
                        <h2 class="dp-title">🎯 ${esc(f.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpFocusCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpFocusBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-foc-hero">
                    <div class="dp-org-hero-kicker dp-foc-kicker">FORMATION PERFORMANCE · LASER FOCUS · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Une seule cible à la fois, des blocs sans bruit et un recentrage continu</h3>
                    <p class="dp-org-hero-p">Maîtrise les principes concrets de concentration profonde et de vitesse d’exécution, puis réponds aux questions qui comptent pour toi : <strong>seules tes questions répondues</strong> seront enregistrées proprement dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-foc-quiz-wrap" id="dpFocQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-foc-num">AUDIT FOCUS & VITESSE D’EXÉCUTION</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (12 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions utiles pour toi aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpFocusAddAgenda" checked>
                            <span>Ajouter aussi mon action focus n°1 (Question 12) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetFocus()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateFocusToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getDisciplinesData() {
        return window.DevPersoDisciplinesData || { id: 'formation-disciplines-saisons', title: 'Petites Disciplines, Idées & Saisons de la Vie', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countDisciplinesAnswered() {
        const d = getDisciplinesData();
        const ans = data.disciplinesAnswers || {};
        let filled = 0;
        d.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: d.questions.length };
    }

    function renderDisciplinesPage(host) {
        const d = getDisciplinesData();
        const ans = data.disciplinesAnswers || {};
        const stats = countDisciplinesAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = d.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-dis-toc-btn" onclick="document.getElementById('dpDisCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpDisQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = d.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpDisCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-dis-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = d.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-dis-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setDisciplinesAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-dis-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-dis-badge">${esc(d.badge)}</span>
                        <h2 class="dp-title">🌱 ${esc(d.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpDisciplinesCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpDisciplinesBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-dis-hero">
                    <div class="dp-org-hero-kicker dp-dis-kicker">FORMATION CROISSANCE · HORIZON 10 ANS · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Les petites disciplines d’aujourd’hui sont le moteur de tes miracles de demain</h3>
                    <p class="dp-org-hero-p">Découvre comment 5 à 10 % d’ajustements, la quête active d’idées, la lecture, les 4 saisons de la vie et la fin de la négligence changent ton avenir — puis réponds aux questions utiles pour toi : <strong>seules tes questions répondues</strong> seront enregistrées dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-dis-quiz-wrap" id="dpDisQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-dis-num">BILAN DISCIPLINES, IDÉES & SAISON ACTUELLE</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (12 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions qui comptent pour toi aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpDisciplinesAddAgenda" checked>
                            <span>Ajouter aussi mon action dès demain (Question 12) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetDisciplines()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateDisciplinesToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getAutonomieData() {
        return window.DevPersoAutonomieData || { id: 'formation-autopreparation-autonomie', title: 'Auto-Préparation, Autonomie & Effet Boule de Neige', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countAutonomieAnswered() {
        const a = getAutonomieData();
        const ans = data.autonomieAnswers || {};
        let filled = 0;
        a.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: a.questions.length };
    }

    function renderAutonomiePage(host) {
        const a = getAutonomieData();
        const ans = data.autonomieAnswers || {};
        const stats = countAutonomieAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = a.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-aut-toc-btn" onclick="document.getElementById('dpAutCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpAutQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = a.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpAutCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-aut-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = a.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-aut-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setAutonomieAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-aut-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-aut-badge">${esc(a.badge)}</span>
                        <h2 class="dp-title">🧭 ${esc(a.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpAutonomieCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpAutonomieBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-aut-hero">
                    <div class="dp-org-hero-kicker dp-aut-kicker">FORMATION LEADERSHIP PERSONNEL · AUTODIRECTION · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Sois prêt avant que l’opportunité arrive — et déclenche l’effet boule de neige</h3>
                    <p class="dp-org-hero-p">Maîtrise l’auto-préparation en 3 étapes, les 4 « Si », l’autonomie totale et le renforcement positif, puis réponds aux questions utiles pour toi : <strong>seules tes questions répondues</strong> seront enregistrées proprement dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-aut-quiz-wrap" id="dpAutQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-aut-num">BILAN AUTO-PRÉPARATION & AUTONOMIE</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (12 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions utiles pour toi aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpAutonomieAddAgenda" checked>
                            <span>Ajouter aussi mon action d’auto-préparation (Question 12) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetAutonomie()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateAutonomieToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getPhiloData() {
        return window.DevPersoPhiloData || { id: 'formation-philosophie-voile', title: 'Philosophie Personnelle : Penser par Soi-Même & Régler sa Voile', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countPhiloAnswered() {
        const p = getPhiloData();
        const ans = data.philoAnswers || {};
        let filled = 0;
        p.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: p.questions.length };
    }

    function renderPhiloPage(host) {
        const p = getPhiloData();
        const ans = data.philoAnswers || {};
        const stats = countPhiloAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = p.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-phi-toc-btn" onclick="document.getElementById('dpPhiCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpPhiQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = p.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpPhiCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-phi-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = p.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-phi-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setPhiloAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-phi-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-phi-badge">${esc(p.badge)}</span>
                        <h2 class="dp-title">⛵ ${esc(p.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpPhiloCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpPhiloBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-phi-hero">
                    <div class="dp-org-hero-kicker dp-phi-kicker">FORMATION FONDATIONS · ESPRIT CRITIQUE · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">Ne blâme plus le vent : règle ta voile et commence par les gestes faciles</h3>
                    <p class="dp-org-hero-p">Deviens un étudiant autonome qui pense par lui-même, règle sa philosophie personnelle et remplace ses petites erreurs par des disciplines simples — puis réponds aux questions utiles pour toi : <strong>seules tes questions répondues</strong> seront enregistrées dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-phi-quiz-wrap" id="dpPhiQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-phi-num">BILAN PHILOSOPHIE & RÉGLAGE DE LA VOILE</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (11 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions qui résonnent le plus avec toi aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpPhiloAddAgenda" checked>
                            <span>Ajouter aussi mon premier geste facile (Question 11) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetPhilo()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validatePhiloToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getCreationData() {
        return window.DevPersoCreationData || { id: 'formation-idee-realite', title: 'Transformer une Idée en Réalité : Imagination, Foi & Action', badge: 'Formation 10 min', summary: '', chapters: [], questions: [] };
    }

    function countCreationAnswered() {
        const c = getCreationData();
        const ans = data.creationAnswers || {};
        let filled = 0;
        c.questions.forEach(q => { if (ans[q.id] && String(ans[q.id]).trim()) filled++; });
        return { filled, total: c.questions.length };
    }

    function renderCreationPage(host) {
        const c = getCreationData();
        const ans = data.creationAnswers || {};
        const stats = countCreationAnswered();
        const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;

        const tocHtml = c.chapters.map((ch, idx) => `
            <button type="button" class="dp-org-toc-btn dp-cre-toc-btn" onclick="document.getElementById('dpCreCh_${idx}')?.scrollIntoView({behavior:'smooth',block:'start'})">
                Ch. ${idx + 1}
            </button>
        `).join('') + `<button type="button" class="dp-org-toc-btn is-quiz" onclick="document.getElementById('dpCreQuiz')?.scrollIntoView({behavior:'smooth',block:'start'})">📝 Questionnaire</button>`;

        const chaptersHtml = c.chapters.map((ch, idx) => `
            <article class="dp-org-chapter" id="dpCreCh_${idx}">
                <div class="dp-org-ch-head">
                    <span class="dp-org-ch-num dp-cre-num">${esc(ch.num)}</span>
                    <span class="dp-org-ch-time">⏱ ${esc(ch.readTime)}</span>
                </div>
                <h3 class="dp-org-ch-title">${esc(ch.title)}</h3>
                <div class="dp-org-ch-body">${ch.body}</div>
                ${ch.diagram ? `<div class="dp-org-diagram">${ch.diagram}</div>` : ''}
            </article>
        `).join('');

        const quizHtml = c.questions.map(q => `
            <div class="dp-org-qcard">
                <div class="dp-org-qtop">
                    <span class="dp-org-qpillar dp-cre-pillar">${esc(q.pillar)}</span>
                </div>
                <label class="dp-prog-q-lbl">${esc(q.label)}</label>
                <div class="dp-org-qhint">💡 ${esc(q.hint)}</div>
                <textarea class="dp-input dp-prog-ta" rows="3" placeholder="${esc(q.placeholder)}"
                    oninput="DevPerso.setCreationAnswer('${esc(q.id)}', this.value)">${esc(ans[q.id] || '')}</textarea>
            </div>
        `).join('');

        host.innerHTML = `
            <div class="dp-shell dp-prog-page dp-cre-theme">
                <div class="dp-prog-topbar">
                    <button type="button" class="dp-back-btn" onclick="DevPerso.closeProgram()">← Retour</button>
                    <div class="dp-prog-head-info">
                        <span class="dp-prog-badge dp-cre-badge">${esc(c.badge)}</span>
                        <h2 class="dp-title">✨ ${esc(c.title)}</h2>
                    </div>
                    <div class="dp-prog-progress">
                        <span id="dpCreationCount">${stats.filled} / ${stats.total} réponses (${pct} %)</span>
                        <div class="dp-prog-bar"><div id="dpCreationBarFill" style="width:${pct}%"></div></div>
                    </div>
                </div>

                <div class="dp-org-hero dp-cre-hero">
                    <div class="dp-org-hero-kicker dp-cre-kicker">FORMATION CRÉATION · IMAGINATION → FOI LUCIDE → ACTION · ~10 MIN DE LECTURE</div>
                    <h3 class="dp-org-hero-h">De l’idée invisible au concret : avance sur tes 30 premiers mètres</h3>
                    <p class="dp-org-hero-p">Apprends la méthode en 3 étapes pour donner vie à une idée, rester lucide sans dramatiser ni rêver à vide, et installer le rythme 6 + 1 jours — puis réponds aux questions utiles pour toi : <strong>seules tes questions répondues</strong> seront enregistrées dans une nouvelle page <strong>Notes</strong>.</p>
                    <div class="dp-org-toc">${tocHtml}</div>
                </div>

                <div class="dp-org-chapters">${chaptersHtml}</div>

                <section class="dp-org-quiz-wrap dp-cre-quiz-wrap" id="dpCreQuiz">
                    <div class="dp-org-quiz-head">
                        <div>
                            <span class="dp-org-ch-num dp-cre-num">ATELIER VISION, FOI LUCIDE & PREMIERS PAS</span>
                            <h3 class="dp-org-ch-title" style="margin-top:6px;">📝 Questionnaire d’Auto-Compréhension (11 Questions)</h3>
                            <p class="dp-prog-block-hint">Réponds uniquement aux questions utiles pour ton projet aujourd’hui : à la validation, <strong>uniquement tes questions répondues</strong> seront enregistrées dans ta nouvelle page Notes.</p>
                        </div>
                    </div>
                    <div class="dp-org-qlist">${quizHtml}</div>
                </section>

                <div class="dp-prog-footer">
                    <div class="dp-prog-foot-left">
                        <label class="dp-check-wrap" style="font-size:0.78rem;color:#cbd5e1;">
                            <input type="checkbox" id="dpCreationAddAgenda" checked>
                            <span>Ajouter aussi mon premier pas concret (Question 11) dans mon Agenda du jour</span>
                        </label>
                    </div>
                    <div class="dp-prog-foot-right">
                        <button type="button" class="dp-back-btn" onclick="DevPerso.resetCreation()">Réinitialiser</button>
                        <button type="button" class="dp-btn dp-btn-validate" onclick="DevPerso.validateCreationToNote()">✅ Valider & Enregistrer mes réponses dans Notes</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderPrograms() {
        const host = document.getElementById('devPersoProgramsMount');
        if (!host) return;
        const gData = getGuideData();
        const oData = getOrgaData();
        const tData = getTempsData();
        const vData = getValeurData();
        const eData = getEmotionsData();
        const fData = getFocusData();
        const dData = getDisciplinesData();
        const aData = getAutonomieData();
        const pData = getPhiloData();
        const cData = getCreationData();
        if (activeProgramId === cData.id) {
            renderCreationPage(host);
            return;
        }
        if (activeProgramId === pData.id) {
            renderPhiloPage(host);
            return;
        }
        if (activeProgramId === aData.id) {
            renderAutonomiePage(host);
            return;
        }
        if (activeProgramId === dData.id) {
            renderDisciplinesPage(host);
            return;
        }
        if (activeProgramId === fData.id) {
            renderFocusPage(host);
            return;
        }
        if (activeProgramId === eData.id) {
            renderEmotionsPage(host);
            return;
        }
        if (activeProgramId === vData.id) {
            renderValeurPage(host);
            return;
        }
        if (activeProgramId === tData.id) {
            renderTempsPage(host);
            return;
        }
        if (activeProgramId === oData.id) {
            renderOrgaPage(host);
            return;
        }
        if (activeProgramId === 'mission-vie-souveraine' && window.MissionVieEngine) {
            window.MissionVieEngine.render(host);
            return;
        }
        if (activeProgramId === gData.id) {
            renderGuidePage(host);
            return;
        }
        if (activeProgramId === PROTOCOLE_1J.id) {
            if (audioMode) renderAudioStepPage(host);
            else renderProgramPage(host);
            return;
        }

        const progStats = countAnswered();
        const mvData = window.DevPersoMissionData || { id: 'mission-vie-souveraine', badge: 'PARCOURS INITIATIQUE · 8 NIVEAUX', title: 'Trouver sa Mission de Vie & Maîtriser sa Réalité', summary: '' };
        const mvStats = (window.MissionVieEngine && window.MissionVieEngine.getSummaryStats) ? window.MissionVieEngine.getSummaryStats() : { completedCount: 0, totalLevels: 8, filledQ: 0, totalQ: 15 };
        host.innerHTML = `
            <div class="dp-shell">
                <div class="dp-topbar">
                    <div>
                        <h2 class="dp-title">🎓 Programmes & Protocoles Guidés</h2>
                        <p class="dp-sub">Formations interactives, séances audio guidées et bilans d’auto-compréhension synchronisés avec tes Notes et ton Agenda.</p>
                    </div>
                    <div class="dp-kpis">
                        <div class="dp-kpi"><span>Programmes disponibles</span><strong>12</strong></div>
                    </div>
                </div>

                <section class="dp-card dp-programs-section">
                    <div class="dp-card-head">
                        <h3>📚 Bibliothèque complète</h3>
                        <span class="dp-card-meta">Clique sur un programme pour l’ouvrir</span>
                    </div>
                    <div class="dp-programs-grid">
                        <button type="button" class="dp-program-tile is-mission-vie" onclick="DevPerso.openProgram('${mvData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(mvData.badge)}</span>
                                <span class="dp-pt-stat">${mvStats.completedCount}/${mvStats.totalLevels} cartes · ${mvStats.filledQ} réponses</span>
                            </div>
                            <div class="dp-pt-title">✨ ${esc(mvData.title)}</div>
                            <p class="dp-pt-desc">${esc(mvData.summary)}</p>
                            <div class="dp-pt-cta">Ouvrir le parcours illustré (36 cartes de A à Z) →</div>
                        </button>
                        <button type="button" class="dp-program-tile" onclick="DevPerso.openProgram('${PROTOCOLE_1J.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(PROTOCOLE_1J.badge)}</span>
                                <span class="dp-pt-stat">${progStats.filled}/${progStats.total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🔥 ${esc(PROTOCOLE_1J.title)}</div>
                            <p class="dp-pt-desc">${esc(PROTOCOLE_1J.summary)}</p>
                            <div class="dp-pt-cta">🎧 Lancer avec Voix d’Homme & affichage progressif →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-guide" onclick="DevPerso.openProgram('${gData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(gData.badge)}</span>
                                <span class="dp-pt-stat">${countGuideAnswered().filled}/${countGuideAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🧭 ${esc(gData.title)}</div>
                            <p class="dp-pt-desc">${esc(gData.summary)}</p>
                            <div class="dp-pt-cta">Ouvrir les 113 situations & questions →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-orga" onclick="DevPerso.openProgram('${oData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(oData.badge)}</span>
                                <span class="dp-pt-stat">${countOrgaAnswered().filled}/${countOrgaAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🏛️ ${esc(oData.title)}</div>
                            <p class="dp-pt-desc">${esc(oData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & faire mon bilan →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-temps" onclick="DevPerso.openProgram('${tData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(tData.badge)}</span>
                                <span class="dp-pt-stat">${countTempsAnswered().filled}/${countTempsAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">⏱️ ${esc(tData.title)}</div>
                            <p class="dp-pt-desc">${esc(tData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & faire mon diagnostic →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-valeur" onclick="DevPerso.openProgram('${vData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(vData.badge)}</span>
                                <span class="dp-pt-stat">${countValeurAnswered().filled}/${countValeurAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">💎 ${esc(vData.title)}</div>
                            <p class="dp-pt-desc">${esc(vData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & faire mon bilan →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-emotions" onclick="DevPerso.openProgram('${eData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(eData.badge)}</span>
                                <span class="dp-pt-stat">${countEmotionsAnswered().filled}/${countEmotionsAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🕊️ ${esc(eData.title)}</div>
                            <p class="dp-pt-desc">${esc(eData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & lâcher prise →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-focus" onclick="DevPerso.openProgram('${fData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(fData.badge)}</span>
                                <span class="dp-pt-stat">${countFocusAnswered().filled}/${countFocusAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🎯 ${esc(fData.title)}</div>
                            <p class="dp-pt-desc">${esc(fData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & passer en mode focus →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-disciplines" onclick="DevPerso.openProgram('${dData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(dData.badge)}</span>
                                <span class="dp-pt-stat">${countDisciplinesAnswered().filled}/${countDisciplinesAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🌱 ${esc(dData.title)}</div>
                            <p class="dp-pt-desc">${esc(dData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & préparer mes 10 ans →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-autonomie" onclick="DevPerso.openProgram('${aData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(aData.badge)}</span>
                                <span class="dp-pt-stat">${countAutonomieAnswered().filled}/${countAutonomieAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">🧭 ${esc(aData.title)}</div>
                            <p class="dp-pt-desc">${esc(aData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & passer à l’autonomie →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-philo" onclick="DevPerso.openProgram('${pData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(pData.badge)}</span>
                                <span class="dp-pt-stat">${countPhiloAnswered().filled}/${countPhiloAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">⛵ ${esc(pData.title)}</div>
                            <p class="dp-pt-desc">${esc(pData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & régler ma voile →</div>
                        </button>
                        <button type="button" class="dp-program-tile is-creation" onclick="DevPerso.openProgram('${cData.id}')">
                            <div class="dp-pt-top">
                                <span class="dp-pt-badge">${esc(cData.badge)}</span>
                                <span class="dp-pt-stat">${countCreationAnswered().filled}/${countCreationAnswered().total} réponses</span>
                            </div>
                            <div class="dp-pt-title">✨ ${esc(cData.title)}</div>
                            <p class="dp-pt-desc">${esc(cData.summary)}</p>
                            <div class="dp-pt-cta">Lire la formation (10 min) & concrétiser mon idée →</div>
                        </button>
                    </div>
                </section>
            </div>
        `;
    }

    function buildWheelRadarSvg(pillars) {
        const list = Array.isArray(pillars) && pillars.length ? pillars : [];
        const n = Math.max(3, list.length);
        const cx = 215;
        const cy = 168;
        const maxR = 104;
        const levels = [2, 4, 6, 8, 10];

        const polar = (i, r) => {
            const ang = (-Math.PI / 2) + (i * 2 * Math.PI / n);
            return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
        };

        const rings = levels.map(lv => {
            const r = (lv / 10) * maxR;
            const pts = Array.from({ length: n }, (_, i) => polar(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
            return `<polygon points="${pts}" fill="none" stroke="#2B3547" stroke-opacity="${lv === 10 ? '0.95' : '0.55'}" stroke-width="${lv === 10 ? '1.1' : '0.8'}"/>`;
        }).join('');

        const spokes = list.map((p, i) => {
            const [x2, y2] = polar(i, maxR);
            const [lx, ly] = polar(i, maxR + 20);
            const anchor = Math.abs(lx - cx) < 12 ? 'middle' : (lx > cx ? 'start' : 'end');
            const shortName = String(p.name || '').split('&')[0].trim();
            return `
                <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2B3547" stroke-opacity="0.7" stroke-width="0.9"/>
                <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" fill="#B8C2D1" font-size="11" font-weight="600" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif">${esc(shortName)}</text>
            `;
        }).join('');

        const polyPts = list.map((p, i) => {
            const sc = Math.min(10, Math.max(1, Number(p.score) || 5));
            return polar(i, (sc / 10) * maxR).map(v => v.toFixed(1)).join(',');
        }).join(' ');

        const dots = list.map((p, i) => {
            const sc = Math.min(10, Math.max(1, Number(p.score) || 5));
            const [dx, dy] = polar(i, (sc / 10) * maxR);
            return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.6" fill="#4A7CA5" stroke="#ECEFF4" stroke-width="1.3"/>`;
        }).join('');

        return `
            <svg id="dpWheelRadarSvg" class="dp-corp-wheel-svg" viewBox="0 0 430 334" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Roue de Vie Équilibre">
                ${rings}
                ${spokes}
                <polygon points="${polyPts}" fill="rgba(74,124,165,0.20)" stroke="#4A7CA5" stroke-width="1.8"/>
                ${dots}
            </svg>
        `;
    }

    let lastRenderedTab = null;

    function renderDashboard() {
        const host = document.getElementById('devPersoMount');
        if (!host) return;
        const prevBody = host.querySelector('.dp-corp-body');
        const prevScrollTop = (prevBody && lastRenderedTab === activeDashboardTab) ? prevBody.scrollTop : 0;
        if (window.HabitTrackerPro && typeof window.HabitTrackerPro.ensureDataModel === 'function') {
            const willSeed = !data?.habitTrackerMeta?.seededFr9Examples_v1;
            window.HabitTrackerPro.ensureDataModel(data, save);
            if (willSeed) save();
        }
        const today = todayIso();
        const doneHabits = data.habits.filter(h => (h.checks && h.checks[today]) || h.lastDone === today).length;
        const habitsPct = data.habits.length ? Math.round((doneHabits / data.habits.length) * 100) : 0;
        const totalStreaks = data.habits.reduce((s, h) => s + (Number(h.streak) || 0), 0);
        const avgPillar = data.pillars.length
            ? (data.pillars.reduce((s, p) => s + (Number(p.score) || 0), 0) / data.pillars.length).toFixed(1)
            : '0.0';
        const doneLearnings = data.learnings.filter(l => l.status === 'Terminé').length;

        const proSubTabs = ['diagnostic', 'book', 'identity', 'nutrition', 'programs', 'mission', 'gratitude'];
        if (activeDashboardTab === 'mindset' || activeDashboardTab === 'gratitude') {
            activeDashboardTab = 'diagnostic';
            if (window.DevPersoPro && typeof window.DevPersoPro.setSubTab === 'function') window.DevPersoPro.setSubTab('book', true);
        } else if (proSubTabs.includes(activeDashboardTab) && activeDashboardTab !== 'diagnostic') {
            const mapped = (activeDashboardTab === 'identity' || activeDashboardTab === 'mission') ? 'book' : activeDashboardTab;
            if (window.DevPersoPro && typeof window.DevPersoPro.setSubTab === 'function') window.DevPersoPro.setSubTab(mapped, true);
            activeDashboardTab = 'diagnostic';
        }
        if (activeDashboardTab === 'wheel' || activeDashboardTab === 'learnings') activeDashboardTab = 'balance';

        // Page unifiée sans sous-header : Habitudes & Rituels → Journal de Gratitude & Introspection → Lucidité → Diagnostic → Roue & Lectures
        const trackerHtml = (window.HabitTrackerPro && typeof window.HabitTrackerPro.renderSectionHtml === 'function')
            ? window.HabitTrackerPro.renderSectionHtml(data, save, renderDashboard)
            : '<div class="dp-corp-empty">Chargement du Habit Tracker…</div>';

        const gratitudeJournalHtml = (window.GratitudeJournalPro && typeof window.GratitudeJournalPro.renderSectionHtml === 'function')
            ? window.GratitudeJournalPro.renderSectionHtml()
            : '';

        const lucidityHtml = (window.DevPersoPro && typeof window.DevPersoPro.renderLucidityStandalone === 'function')
            ? `<section id="dpSectionLucidity" class="nht-lucidity-below">${window.DevPersoPro.renderLucidityStandalone(data, save, renderDashboard, PROTOCOLE_1J)}</section>`
            : '';

        const diagnosticHtml = (window.DevPersoPro && typeof window.DevPersoPro.renderDiagnosticHub === 'function')
            ? `<section id="dpSectionDiagnostic" class="nht-lucidity-below">${window.DevPersoPro.renderDiagnosticHub(data, save, renderDashboard, PROTOCOLE_1J)}</section>`
            : '';

        const pillarsHtml = data.pillars.map((p, idx) => `
            <div class="dp-corp-pillar-item">
                <div class="dp-corp-pillar-top">
                    <div class="dp-corp-pillar-label">
                        <span class="dp-corp-idx">${String(idx + 1).padStart(2, '0')}</span>
                        <span>${esc(p.name)}</span>
                    </div>
                    <strong class="dp-corp-pillar-val" id="dpPillarVal_${esc(p.id)}">${Number(p.score) || 0} / 10</strong>
                </div>
                <input type="range" min="1" max="10" value="${Number(p.score) || 5}" class="dp-corp-range"
                    oninput="DevPerso.previewPillar('${esc(p.id)}', this.value)"
                    onchange="DevPerso.setPillar('${esc(p.id)}', this.value)">
            </div>
        `).join('');

        const filteredLearnings = data.learnings.filter(l => {
            if (learningFilter === 'all') return true;
            if (learningFilter === 'done') return l.status === 'Terminé';
            if (learningFilter === 'progress') return l.status !== 'Terminé';
            return l.kind === learningFilter;
        });

        const learningsHtml = filteredLearnings.length
            ? filteredLearnings.map(l => `
                <div class="dp-corp-learn-row">
                    <div class="dp-corp-learn-main">
                        <div class="dp-corp-learn-head">
                            <span class="dp-corp-type-tag">${esc(l.kind || 'Livre')}</span>
                            <strong class="dp-corp-learn-title">${esc(l.title)}</strong>
                        </div>
                        <input type="text" class="dp-corp-note-inline" value="${esc(l.note || '')}"
                            placeholder="Synthèse ou point clé à retenir…"
                            oninput="DevPerso.setLearningNote('${esc(l.id)}', this.value)">
                    </div>
                    <div class="dp-corp-learn-actions">
                        <button type="button" class="dp-corp-status-btn ${l.status === 'Terminé' ? 'is-done' : ''}"
                            onclick="DevPerso.toggleLearning('${esc(l.id)}')" title="Basculer le statut">${esc(l.status || 'En cours')}</button>
                        <button type="button" class="dp-corp-del" onclick="DevPerso.deleteLearning('${esc(l.id)}')" title="Supprimer" aria-label="Supprimer">×</button>
                    </div>
                </div>
            `).join('')
            : '<div class="dp-corp-empty">Aucun élément correspondant à ce filtre.</div>';

        const balanceHtml = `
            <section id="dpSectionBalance" class="nht-lucidity-below">
                <div class="dp-corp-section-head">
                    <div>
                        <h2 class="dp-corp-h2">Roue de Vie &amp; Lectures / Compétences</h2>
                        <p class="dp-corp-desc">Évaluation globale de vos 5 domaines fondamentaux et registre de vos ouvrages, formations et compétences.</p>
                    </div>
                    <div class="dp-corp-metrics">
                        <div class="dp-corp-metric">
                            <span>Équilibre moyen</span>
                            <strong id="dpWheelAvgPill">${avgPillar} / 10</strong>
                        </div>
                        <div class="dp-corp-metric-sep"></div>
                        <div class="dp-corp-metric">
                            <span>Lectures terminées</span>
                            <strong>${doneLearnings} / ${data.learnings.length}</strong>
                        </div>
                    </div>
                </div>

                <div class="dp-corp-wheel-grid">
                    <div class="dp-corp-panel dp-corp-wheel-box" id="dpWheelVisualHost">
                        ${buildWheelRadarSvg(data.pillars)}
                    </div>
                    <div class="dp-corp-panel dp-corp-pillars-box">
                        ${pillarsHtml}
                    </div>
                </div>

                <div class="dp-corp-subbar">
                    <div class="dp-corp-filters" role="tablist">
                        ${[
                    ['all', 'Tous'],
                    ['progress', 'En cours'],
                    ['done', 'Terminés'],
                    ['Livre', 'Livres'],
                    ['Formation', 'Formations'],
                    ['Compétence', 'Compétences']
                ].map(([k, lbl]) => `
                            <button type="button" class="dp-corp-filter-btn ${learningFilter === k ? 'is-active' : ''}" onclick="DevPerso.setLearningFilter('${k}')">${lbl}</button>
                        `).join('')}
                    </div>
                </div>

                <div class="dp-corp-toolbar">
                    <select id="dpNewLearnKind" class="dp-corp-select">
                        <option value="Livre">Livre</option>
                        <option value="Formation">Formation</option>
                        <option value="Compétence">Compétence</option>
                    </select>
                    <input type="text" id="dpNewLearnTitle" class="dp-corp-input" placeholder="Titre de l’ouvrage, de la formation ou de la compétence…"
                        onkeydown="if(event.key==='Enter') DevPerso.addLearning()">
                    <button type="button" class="dp-corp-btn-primary" onclick="DevPerso.addLearning()">Ajouter</button>
                </div>

                <div class="dp-corp-panel dp-corp-learn-list">${learningsHtml}</div>
            </section>
        `;

        host.innerHTML = `
            <div class="dp-corp-shell">
                <div class="dp-corp-body is-nht-mode">
                    <div class="dp-corp-container is-nht-full ${window.HabitTrackerPro && window.HabitTrackerPro.isExpanded(data) ? 'is-nht-expanded' : ''}">
                        ${trackerHtml}
                        ${gratitudeJournalHtml}
                        ${lucidityHtml}
                        ${diagnosticHtml}
                        ${balanceHtml}
                    </div>
                </div>
            </div>
        `;
        if (window.HabitTrackerPro && typeof window.HabitTrackerPro.afterMount === 'function') {
            window.HabitTrackerPro.afterMount();
        }
        lastRenderedTab = activeDashboardTab;
        if (prevScrollTop > 0) {
            const nextBody = host.querySelector('.dp-corp-body');
            if (nextBody) nextBody.scrollTop = prevScrollTop;
        }
    }

    function render() {
        renderDashboard();
        renderPrograms();
    }

    window.DevPerso = {
        render: render,
        renderPrograms: renderPrograms,
        setSection: function (sec) {
            const rawSec = sec;
            if (sec === 'mindset' || sec === 'identity' || sec === 'mission') sec = 'book';
            if (sec === 'wheel' || sec === 'learnings') sec = 'balance';
            if (['book', 'nutrition', 'programs'].includes(sec)) {
                if (window.DevPersoPro && typeof window.DevPersoPro.setSubTab === 'function') {
                    window.DevPersoPro.setSubTab(sec, true);
                }
                sec = 'diagnostic';
            }
            activeDashboardTab = 'habits';
            try { localStorage.setItem('my_reality_devperso_section_v1', 'habits'); } catch (e) { }
            renderDashboard();
            const targetId = rawSec === 'gratitude' ? 'gratitudeJournalSection'
                : (sec === 'diagnostic' ? 'dpSectionDiagnostic'
                    : (sec === 'balance' ? 'dpSectionBalance'
                        : (rawSec === 'lucidity' ? 'dpSectionLucidity' : null)));
            if (targetId && typeof document !== 'undefined') {
                const el = document.getElementById(targetId);
                if (el && typeof el.scrollIntoView === 'function') {
                    try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
                }
            }
        },
        setLearningFilter: function (flt) {
            learningFilter = flt || 'all';
            renderDashboard();
        },
        setLearningNote: function (id, val) {
            const l = data.learnings.find(x => x.id === id);
            if (!l) return;
            l.note = String(val || '');
            save();
        },
        previewPillar: function (id, val) {
            const p = data.pillars.find(x => x.id === id);
            if (!p) return;
            p.score = Math.min(10, Math.max(1, parseInt(val, 10) || 5));
            const valEl = document.getElementById('dpPillarVal_' + id);
            if (valEl) valEl.textContent = p.score + ' / 10';
            const avg = data.pillars.length ? (data.pillars.reduce((s, x) => s + (Number(x.score) || 0), 0) / data.pillars.length).toFixed(1) : '0.0';
            const avgEl = document.getElementById('dpWheelAvgPill');
            if (avgEl) avgEl.textContent = 'Moyenne ' + avg + ' / 10';
            const host = document.getElementById('dpWheelVisualHost');
            if (host) host.innerHTML = buildWheelRadarSvg(data.pillars);
        },
        openProgramsHub: function (opts) {
            stopAudio();
            stopMic();
            audioMode = false;
            activeProgramId = null;
            const isDrawerMode = (opts && opts.asDrawer) || (typeof window.programsDrawerOpen !== 'undefined' && window.programsDrawerOpen);
            if (!isDrawerMode && typeof window.openProgramsDrawer === 'function') {
                window.openProgramsDrawer();
                return;
            }
            if (!isDrawerMode && typeof window.switchTab === 'function') window.switchTab('tab-programs');
            renderPrograms();
            const tab = document.getElementById('tab-programs');
            if (tab) tab.scrollTop = 0;
        },
        toggleHabit: function (id) {
            const h = data.habits.find(x => x.id === id);
            if (!h) return;
            const today = todayIso();
            if (h.lastDone === today) {
                h.lastDone = '';
                h.streak = Math.max(0, (Number(h.streak) || 1) - 1);
            } else {
                h.lastDone = today;
                h.streak = (Number(h.streak) || 0) + 1;
            }
            save();
            render();
        },
        addHabit: function () {
            const inp = document.getElementById('dpNewHabit');
            const name = inp ? inp.value.trim() : '';
            if (!name) return;
            data.habits.push({ id: 'h' + Date.now(), name, streak: 0, lastDone: '' });
            save();
            render();
        },
        deleteHabit: function (id) {
            data.habits = data.habits.filter(x => x.id !== id);
            save();
            render();
        },
        setPillar: function (id, val) {
            const p = data.pillars.find(x => x.id === id);
            if (!p) return;
            p.score = Math.min(10, Math.max(1, parseInt(val, 10) || 5));
            save();
            render();
        },
        setAffirmation: function (val) {
            data.affirmation = String(val || '').trim();
            save();
        },
        setGrat: function (key, val) {
            data.gratitude.date = todayIso();
            data.gratitude[key] = String(val || '');
            save();
        },
        addLearning: function () {
            const t = document.getElementById('dpNewLearnTitle');
            const k = document.getElementById('dpNewLearnKind');
            const title = t ? t.value.trim() : '';
            if (!title) return;
            data.learnings.unshift({
                id: 'l' + Date.now(),
                title,
                kind: k ? k.value : 'Livre',
                status: 'En cours',
                note: ''
            });
            save();
            render();
        },
        toggleLearning: function (id) {
            const l = data.learnings.find(x => x.id === id);
            if (!l) return;
            l.status = l.status === 'Terminé' ? 'En cours' : 'Terminé';
            save();
            render();
        },
        deleteLearning: function (id) {
            data.learnings = data.learnings.filter(x => x.id !== id);
            save();
            render();
        },
        openProgram: function (id) {
            activeProgramId = id || PROTOCOLE_1J.id;
            stopAudio();
            stopMic();
            const isProto = (activeProgramId === PROTOCOLE_1J.id && window.DevPersoProtocoleAudio);
            audioMode = !!isProto;
            audioRevealAll = false;
            if (typeof window.switchTab === 'function') {
                const progTab = document.getElementById('tab-programs');
                if (!progTab || !progTab.classList.contains('active')) {
                    window.switchTab('tab-programs');
                } else {
                    renderPrograms();
                }
            } else {
                renderPrograms();
            }
            if (isProto) playCurrentStudioStep(0);
            const tab = document.getElementById('tab-programs');
            if (tab) tab.scrollTop = 0;
        },
        closeProgram: function () {
            stopAudio();
            stopMic();
            audioMode = false;
            activeProgramId = null;
            renderPrograms();
            const tab = document.getElementById('tab-programs');
            if (tab) tab.scrollTop = 0;
        },
        startAudioMode: function (stepIndex) {
            activeProgramId = PROTOCOLE_1J.id;
            audioMode = true;
            audioRevealAll = false;
            if (typeof stepIndex === 'number') audioStepIdx = stepIndex;
            render();
            playCurrentStudioStep(0);
        },
        exitAudioMode: function () {
            stopAudio();
            stopMic();
            audioMode = false;
            render();
        },
        toggleSpeakCurrent: function () {
            if (audioSpeaking) {
                stopAudio();
            } else {
                if (audioEl && audioEl.getAttribute('data-step-id') === (buildAudioSteps()[audioStepIdx] || {}).id && audioEl.currentTime > 0 && !audioEl.ended) {
                    playCurrentStudioStep();
                } else {
                    playCurrentStudioStep(0);
                }
            }
        },
        replayCurrent: function () {
            audioRevealAll = false;
            stopAudio();
            syncAudioVisuals(0);
            playCurrentStudioStep(0);
        },
        goToAudioStep: function (idx) {
            stopAudio();
            stopMic();
            const steps = buildAudioSteps();
            if (idx >= 0 && idx < steps.length) {
                audioStepIdx = idx;
                audioRevealAll = false;
                render();
                playCurrentStudioStep(0);
            }
        },
        nextAudioStep: function () {
            stopAudio();
            stopMic();
            const steps = buildAudioSteps();
            if (audioStepIdx < steps.length - 1) {
                audioStepIdx++;
                audioRevealAll = false;
                render();
                playCurrentStudioStep(0);
            }
        },
        prevAudioStep: function () {
            stopAudio();
            stopMic();
            const steps = buildAudioSteps();
            if (audioStepIdx > 0) {
                audioStepIdx--;
                audioRevealAll = false;
                render();
                playCurrentStudioStep(0);
            }
        },
        seekAudioToMs: function (ms) {
            playCurrentStudioStep(Math.max(0, Number(ms) || 0));
        },
        seekAudioByClick: function (ev) {
            const bar = document.getElementById('dpAudioTimeline');
            const step = buildAudioSteps()[audioStepIdx];
            if (!bar || !step) return;
            const rect = bar.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            const durMs = (audioEl && isFinite(audioEl.duration) && audioEl.duration > 0)
                ? Math.round(audioEl.duration * 1000)
                : (step.durationMs || 1000);
            const targetMs = Math.round(ratio * durMs);
            if (audioSpeaking) {
                playCurrentStudioStep(targetMs);
            } else {
                if (audioEl && audioEl.getAttribute('data-step-id') === step.id) {
                    try { audioEl.currentTime = targetMs / 1000; } catch (e) { }
                }
                syncAudioVisuals(targetMs);
            }
        },
        toggleRevealAllAudio: function () {
            audioRevealAll = !audioRevealAll;
            render();
            syncAudioVisuals();
        },
        setAudioAutoAdvance: function (checked) {
            audioAutoAdvance = !!checked;
        },
        setAudioRate: function (v) {
            audioRate = parseFloat(v) || 1.0;
            if (audioEl) {
                audioEl.preservesPitch = true;
                audioEl.playbackRate = audioRate;
            }
        },
        setAudioVoice: function () { },
        toggleMic: function (qId) {
            if (micActive) {
                stopMic();
                return;
            }
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) {
                if (typeof window.showToast === 'function') window.showToast('Dictée vocale non supportée par ce navigateur.', 'info');
                return;
            }
            stopAudio();
            const rec = new SR();
            rec.lang = 'fr-FR';
            rec.continuous = true;
            rec.interimResults = false;
            rec.onstart = () => { micActive = true; syncMicBtnState(); };
            rec.onresult = (ev) => {
                let transcript = '';
                for (let i = ev.resultIndex; i < ev.results.length; i++) {
                    if (ev.results[i].isFinal) transcript += ev.results[i][0].transcript + ' ';
                }
                transcript = transcript.trim();
                if (transcript) {
                    const prev = (data.programAnswers && data.programAnswers[qId]) ? data.programAnswers[qId].trim() : '';
                    const next = prev ? (prev + ' ' + transcript) : transcript;
                    window.DevPerso.setAnswer(qId, next);
                    const ta = document.getElementById('dpAudioAnswerTa');
                    if (ta) ta.value = next;
                }
            };
            rec.onerror = () => { micActive = false; micRec = null; syncMicBtnState(); };
            rec.onend = () => { micActive = false; micRec = null; syncMicBtnState(); };
            micRec = rec;
            try { rec.start(); } catch (e) { micActive = false; micRec = null; syncMicBtnState(); }
        },
        setAnswer: function (qId, val) {
            if (!data.programAnswers) data.programAnswers = {};
            data.programAnswers[qId] = String(val || '');
            save();
            const { filled, total } = countAnswered();
            const pct = total ? Math.round((filled / total) * 100) : 0;
            const cEl = document.getElementById('dpProgCount');
            const bEl = document.getElementById('dpProgBarFill');
            if (cEl) cEl.textContent = `${filled} / ${total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetProgram: function () {
            if (!confirm('Effacer tes réponses actuelles de ce programme ?')) return;
            data.programAnswers = {};
            save();
            render();
        },
        validateProgramToNote: function () {
            stopAudio();
            stopMic();
            const ans = data.programAnswers || {};
            const { filled } = countAnswered();
            if (filled === 0) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }
            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🔥 Protocole · Changer de Vie en 1 Journée (${dateFr})`;

            const htmlParts = [
                `<h1>🔥 Protocole · Changer de Vie en 1 Journée</h1>`,
                `<p><em>Complété le ${esc(dateFr)} — ${filled} réponses enregistrées depuis Développement Personnel.</em></p>`,
                `<hr>`
            ];

            PROTOCOLE_1J.blocks.forEach(b => {
                htmlParts.push(`<h2>${esc(b.num)} — ${esc(b.title)}</h2>`);
                b.questions.forEach(q => {
                    const a = (ans[q.id] || '').trim();
                    htmlParts.push(`<p><strong>${esc(q.label)}</strong></p>`);
                    htmlParts.push(`<blockquote style="margin:4px 0 14px;padding:8px 12px;border-left:3px solid #2563eb;background:rgba(37,99,235,0.06);border-radius:4px;">${a ? esc(a).replace(/\n/g, '<br>') : '<em>(Non répondu)</em>'}</blockquote>`);
                });
            });

            // Création de la nouvelle page dans Notes
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;

            if (liveApp) {
                const notes = (typeof window.getNotesData === 'function')
                    ? window.getNotesData()
                    : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
                const page = {
                    id: Date.now() + 7,
                    title: title,
                    content: htmlParts.join('\n'),
                    folder: '📌 Important',
                    tags: 'développement personnel, protocole, identité, vision',
                    createdAt: now.toISOString(),
                    updatedAt: now.toISOString()
                };
                notes.pages.unshift(page);
                notes.activePageId = page.id;

                // Option : ajouter l'action du Bloc 3 dans l'Agenda du jour
                const addAgCb = document.getElementById('dpAlsoAddAgenda');
                const actionToday = (ans.b3_q1 || '').trim();
                if (addAgCb && addAgCb.checked && actionToday) {
                    const today = liveApp.currentDate || todayIso();
                    const block = {
                        id: Date.now() + 19,
                        time: '18h00 - 18h30',
                        title: '🔥 Action Identitaire : ' + (actionToday.length > 60 ? actionToday.slice(0, 57) + '…' : actionToday),
                        desc: 'Issu du Protocole Changer de Vie en 1 Journée',
                        done: false
                    };
                    const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                    if (dayData) {
                        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                        dayData.schedule.push(block);
                    }
                    if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                    liveApp.schedule.push(block);
                }

                try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Protocole validé & enregistré dans Notes : ${title}`); } catch (e) { }
                try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
                try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { }
                try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { }
                try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { }
                try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
                try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
                try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { }
            }

            if (typeof window.showToast === 'function') {
                window.showToast('✅ Protocole enregistré dans une nouvelle page Notes !', 'success');
            }
        },
        setGuideCat: function (catId) {
            guideCategory = catId || 'all';
            render();
        },
        setGuideSearch: function (val) {
            guideSearch = String(val || '');
            const host = document.getElementById('devPersoMount');
            if (!host) return;
            renderGuidePage(host);
            const inp = document.getElementById('dpGuideSearchInput');
            if (inp) {
                try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { }
            }
        },
        toggleGuideItem: function (itemId) {
            guideOpenIds[itemId] = !guideOpenIds[itemId];
            render();
        },
        setGuideAnswer: function (itemId, val) {
            if (!data.guideAnswers) data.guideAnswers = {};
            data.guideAnswers[itemId] = String(val || '');
            save();
        },
        saveGuideItemToNote: function (itemId) {
            const g = getGuideData();
            const it = g.items.find(x => x.id === itemId);
            if (!it) return;
            const userResp = ((data.guideAnswers && data.guideAnswers[itemId]) || '').trim();
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['💡 Idées'], activePageId: null });
            const now = new Date();
            const title = `🧭 ${it.trigger.replace(/[…?.]+$/, '').trim()}`;
            const html = [
                `<h2>🧭 ${esc(it.trigger)}</h2>`,
                `<p><strong>💡 Clé :</strong> ${esc(it.answer)}</p>`,
                `<p><strong>❓ Question :</strong> ${esc(it.question)}</p>`,
                `<blockquote style="margin:8px 0;padding:10px 14px;border-left:3px solid #2563eb;background:rgba(37,99,235,0.06);border-radius:6px;">${userResp ? esc(userResp).replace(/\n/g, '<br>') : '<em>(À compléter)</em>'}</blockquote>`
            ].join('\n');

            const page = {
                id: Date.now() + 11,
                title: title,
                content: html,
                folder: '💡 Idées',
                tags: 'recadrage, aide, développement personnel',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            try { if (typeof window.logActivity === 'function') window.logActivity('Guide Aide', `Note créée : ${title}`); } catch (e) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast('📝 Enregistré dans une nouvelle page Notes !', 'success');
        },
        addGuideItemToAgenda: function (itemId) {
            const g = getGuideData();
            const it = g.items.find(x => x.id === itemId);
            if (!it) return;
            const userResp = ((data.guideAnswers && data.guideAnswers[itemId]) || '').trim();
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const today = liveApp.currentDate || todayIso();
            const actionText = userResp || it.trigger;
            const block = {
                id: Date.now() + 23,
                time: '10h00 - 10h30',
                title: '🧭 ' + (actionText.length > 64 ? actionText.slice(0, 61) + '…' : actionText),
                desc: `${it.trigger} → ${it.answer}`,
                done: false
            };
            const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
            if (dayData) {
                if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                dayData.schedule.push(block);
            }
            if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
            liveApp.schedule.push(block);

            try { if (typeof window.logActivity === 'function') window.logActivity('Guide Aide', `Action ajoutée à l'Agenda : ${block.title}`); } catch (e) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast('📅 Action ajoutée dans ton Agenda du jour !', 'success');
        },
        exportAllGuideToNote: function () {
            const g = getGuideData();
            const ans = data.guideAnswers || {};
            const answered = g.items.filter(it => ans[it.id] && String(ans[it.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds d’abord à au moins une carte avant d’exporter.', 'info');
                return;
            }
            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🧭 Mes Réflexions · Guide d’Aide (${dateFr})`;
            const parts = [
                `<h1>🧭 Mes Réflexions — Guide d’Aide & Recadrage</h1>`,
                `<p><em>${answered.length} situation(s) travaillée(s) le ${esc(dateFr)}.</em></p><hr>`
            ];
            answered.forEach((it, i) => {
                parts.push(`<h3>${i + 1}. ${esc(it.trigger)}</h3>`);
                parts.push(`<p><strong>💡 Clé :</strong> ${esc(it.answer)}</p>`);
                parts.push(`<p><strong>❓ Question :</strong> ${esc(it.question)}</p>`);
                parts.push(`<blockquote style="margin:4px 0 14px;padding:8px 12px;border-left:3px solid #10b981;background:rgba(16,185,129,0.07);border-radius:5px;">${esc(ans[it.id]).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 31,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'guide, recadrage, réflexions',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réflexion(s) enregistrée(s) dans Notes !`, 'success');
        },
        setOrgaAnswer: function (qId, val) {
            if (!data.orgaAnswers) data.orgaAnswers = {};
            data.orgaAnswers[qId] = String(val || '');
            save();
            const stats = countOrgaAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpOrgaCount');
            const bEl = document.getElementById('dpOrgaBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetOrga: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.orgaAnswers = {};
            save();
            render();
        },
        validateOrgaToNote: function () {
            const o = getOrgaData();
            const ans = data.orgaAnswers || {};
            // Filtre STRICT : garde uniquement les questions réellement répondues
            const answered = o.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🏛️ Organisation Personnelle · Mon Bilan (${dateFr})`;
            const parts = [
                `<h1>🏛️ Organisation Personnelle — Mon Bilan & Plan d’Action</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#b45309;background:#fef3c7;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #d97706;background:rgba(217,119,6,0.08);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 41,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'organisation personnelle, discipline, systèmes, bilan',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter l'action n°1 (Question 12) dans l'Agenda du jour
            const addAg = document.getElementById('dpOrgaAddAgenda');
            const act1 = (ans.oq12 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 53,
                    time: '09h30 - 10h00',
                    title: '🏛️ Organisation : ' + (act1.length > 60 ? act1.slice(0, 57) + '…' : act1),
                    desc: 'Action n°1 issue de la formation Organisation Personnelle',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Organisation validée (${answered.length} réponses) : ${title}`); } catch (e) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setTempsAnswer: function (qId, val) {
            if (!data.tempsAnswers) data.tempsAnswers = {};
            data.tempsAnswers[qId] = String(val || '');
            save();
            const stats = countTempsAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpTempsCount');
            const bEl = document.getElementById('dpTempsBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetTemps: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.tempsAnswers = {};
            save();
            render();
        },
        validateTempsToNote: function () {
            const t = getTempsData();
            const ans = data.tempsAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = t.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `⏱️ Maîtrise du Temps · Mon Bilan (${dateFr})`;
            const parts = [
                `<h1>⏱️ Maîtrise du Temps — Mon Diagnostic & Plan d’Action</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#0e7490;background:#cffafe;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.rule)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #0891b2;background:rgba(8,145,178,0.08);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 61,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'gestion du temps, priorités, focus, méthode',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter la règle n°1 (Question 11) dans l'Agenda du jour
            const addAg = document.getElementById('dpTempsAddAgenda');
            const act1 = (ans.tq11 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 73,
                    time: '15h00 - 15h30',
                    title: '⏱️ Maîtrise Temps : ' + (act1.length > 58 ? act1.slice(0, 55) + '…' : act1),
                    desc: 'Action n°1 issue de la formation Maîtrise du Temps',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Maîtrise du Temps validée (${answered.length} réponses) : ${title}`); } catch (e) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setValeurAnswer: function (qId, val) {
            if (!data.valeurAnswers) data.valeurAnswers = {};
            data.valeurAnswers[qId] = String(val || '');
            save();
            const stats = countValeurAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpValeurCount');
            const bEl = document.getElementById('dpValeurBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetValeur: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.valeurAnswers = {};
            save();
            render();
        },
        validateValeurToNote: function () {
            const v = getValeurData();
            const ans = data.valeurAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = v.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (e) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `💎 Valeur, Objectifs & Liberté Financière (${dateFr})`;
            const parts = [
                `<h1>💎 Valeur Personnelle, Objectifs & Liberté Financière — Mon Bilan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#6b21a8;background:#f3e8ff;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #9333ea;background:rgba(147,51,234,0.08);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 81,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'valeur personnelle, objectifs, liberté financière, 70-10-10-10',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter l'action n°1 (Question 12) dans l'Agenda du jour
            const addAg = document.getElementById('dpValeurAddAgenda');
            const act1 = (ans.vq12 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 93,
                    time: '10h00 - 10h30',
                    title: '💎 Croissance & Liberté : ' + (act1.length > 56 ? act1.slice(0, 53) + '…' : act1),
                    desc: 'Action n°1 issue de la formation Valeur Personnelle, Objectifs & Liberté Financière',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Valeur & Liberté validée (${answered.length} réponses) : ${title}`); } catch (e) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (e) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (e) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setEmotionsAnswer: function (qId, val) {
            if (!data.emotionsAnswers) data.emotionsAnswers = {};
            data.emotionsAnswers[qId] = String(val || '');
            save();
            const stats = countEmotionsAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpEmotionsCount');
            const bEl = document.getElementById('dpEmotionsBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetEmotions: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.emotionsAnswers = {};
            save();
            render();
        },
        validateEmotionsToNote: function () {
            const e = getEmotionsData();
            const ans = data.emotionsAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = e.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🕊️ Maîtrise Émotionnelle & Lâcher-Prise (${dateFr})`;
            const parts = [
                `<h1>🕊️ Maîtrise Émotionnelle & Art du Lâcher-Prise — Mon Bilan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#9d174d;background:#fce7f3;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #ec4899;background:rgba(236,72,153,0.08);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 101,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'émotions, lâcher-prise, neutralité, sérénité',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter le rituel de lâcher-prise (Question 11) dans l'Agenda du jour
            const addAg = document.getElementById('dpEmotionsAddAgenda');
            const act1 = (ans.eq11 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 113,
                    time: '18h30 - 18h45',
                    title: '🕊️ Lâcher-Prise : ' + (act1.length > 58 ? act1.slice(0, 55) + '…' : act1),
                    desc: 'Rituel issu de la formation Maîtrise Émotionnelle & Art du Lâcher-Prise',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Maîtrise Émotionnelle validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setFocusAnswer: function (qId, val) {
            if (!data.focusAnswers) data.focusAnswers = {};
            data.focusAnswers[qId] = String(val || '');
            save();
            const stats = countFocusAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpFocusCount');
            const bEl = document.getElementById('dpFocusBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetFocus: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.focusAnswers = {};
            save();
            render();
        },
        validateFocusToNote: function () {
            const f = getFocusData();
            const ans = data.focusAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = f.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🎯 Concentration & Productivité (${dateFr})`;
            const parts = [
                `<h1>🎯 Concentration Profonde & Productivité d’Exécution — Mon Audit</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#991b1b;background:#fee2e2;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #ef4444;background:rgba(239,68,68,0.08);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 121,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'concentration, productivité, monotâche, focus',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter l'action focus n°1 (Question 12) dans l'Agenda du jour
            const addAg = document.getElementById('dpFocusAddAgenda');
            const act1 = (ans.fq12 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 133,
                    time: '08h30 - 10h30',
                    title: '🎯 Focus Profond : ' + (act1.length > 56 ? act1.slice(0, 53) + '…' : act1),
                    desc: 'Action n°1 issue de la formation Concentration Profonde & Productivité',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Concentration & Productivité validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setDisciplinesAnswer: function (qId, val) {
            if (!data.disciplinesAnswers) data.disciplinesAnswers = {};
            data.disciplinesAnswers[qId] = String(val || '');
            save();
            const stats = countDisciplinesAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpDisciplinesCount');
            const bEl = document.getElementById('dpDisciplinesBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetDisciplines: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.disciplinesAnswers = {};
            save();
            render();
        },
        validateDisciplinesToNote: function () {
            const d = getDisciplinesData();
            const ans = data.disciplinesAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = d.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🌱 Petites Disciplines & Saisons de la Vie (${dateFr})`;
            const parts = [
                `<h1>🌱 Petites Disciplines, Idées & Saisons de la Vie — Mon Bilan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#3f6212;background:#ecfccb;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #84cc16;background:rgba(132,204,22,0.09);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 141,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'petites disciplines, idées, lecture, saisons de la vie',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter l'action dès demain (Question 12) dans l'Agenda du jour
            const addAg = document.getElementById('dpDisciplinesAddAgenda');
            const act1 = (ans.dq12 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 153,
                    time: '08h00 - 08h30',
                    title: '🌱 Discipline clé : ' + (act1.length > 56 ? act1.slice(0, 53) + '…' : act1),
                    desc: 'Action dès demain issue de la formation Petites Disciplines & Saisons de la Vie',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Petites Disciplines validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setAutonomieAnswer: function (qId, val) {
            if (!data.autonomieAnswers) data.autonomieAnswers = {};
            data.autonomieAnswers[qId] = String(val || '');
            save();
            const stats = countAutonomieAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpAutonomieCount');
            const bEl = document.getElementById('dpAutonomieBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetAutonomie: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.autonomieAnswers = {};
            save();
            render();
        },
        validateAutonomieToNote: function () {
            const a = getAutonomieData();
            const ans = data.autonomieAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = a.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `🧭 Auto-Préparation & Autonomie (${dateFr})`;
            const parts = [
                `<h1>🧭 Auto-Préparation, Autonomie & Effet Boule de Neige — Mon Bilan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#3730a3;background:#e0e7ff;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #6366f1;background:rgba(99,102,241,0.09);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 161,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'auto-préparation, autonomie, responsabilité, renforcement positif',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter l'action d'auto-préparation (Question 12) dans l'Agenda du jour
            const addAg = document.getElementById('dpAutonomieAddAgenda');
            const act1 = (ans.aq12 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 173,
                    time: '11h00 - 11h30',
                    title: '🧭 Auto-Préparation : ' + (act1.length > 55 ? act1.slice(0, 52) + '…' : act1),
                    desc: 'Action issue de la formation Auto-Préparation, Autonomie & Effet Boule de Neige',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Auto-Préparation & Autonomie validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setPhiloAnswer: function (qId, val) {
            if (!data.philoAnswers) data.philoAnswers = {};
            data.philoAnswers[qId] = String(val || '');
            save();
            const stats = countPhiloAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpPhiloCount');
            const bEl = document.getElementById('dpPhiloBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetPhilo: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.philoAnswers = {};
            save();
            render();
        },
        validatePhiloToNote: function () {
            const p = getPhiloData();
            const ans = data.philoAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = p.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `⛵ Philosophie Personnelle & Voile (${dateFr})`;
            const parts = [
                `<h1>⛵ Philosophie Personnelle : Penser par Soi-Même & Régler sa Voile — Mon Bilan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#115e59;background:#ccfbf1;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #14b8a6;background:rgba(20,184,166,0.09);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 181,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'philosophie personnelle, étudiant, voile, habitudes simples',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter le premier geste facile (Question 11) dans l'Agenda du jour
            const addAg = document.getElementById('dpPhiloAddAgenda');
            const act1 = (ans.pq11 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 193,
                    time: '12h30 - 12h45',
                    title: '⛵ Geste facile : ' + (act1.length > 58 ? act1.slice(0, 55) + '…' : act1),
                    desc: 'Premier geste simple issu de la formation Philosophie Personnelle & Régler sa Voile',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Philosophie Personnelle validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        },
        setCreationAnswer: function (qId, val) {
            if (!data.creationAnswers) data.creationAnswers = {};
            data.creationAnswers[qId] = String(val || '');
            save();
            const stats = countCreationAnswered();
            const pct = stats.total ? Math.round((stats.filled / stats.total) * 100) : 0;
            const cEl = document.getElementById('dpCreationCount');
            const bEl = document.getElementById('dpCreationBarFill');
            if (cEl) cEl.textContent = `${stats.filled} / ${stats.total} réponses (${pct} %)`;
            if (bEl) bEl.style.width = pct + '%';
        },
        resetCreation: function () {
            if (!confirm('Effacer tes réponses actuelles de cette formation ?')) return;
            data.creationAnswers = {};
            save();
            render();
        },
        validateCreationToNote: function () {
            const c = getCreationData();
            const ans = data.creationAnswers || {};
            // Filtre STRICT : enregistre uniquement les questions réellement répondues
            const answered = c.questions.filter(q => ans[q.id] && String(ans[q.id]).trim().length > 0);
            if (!answered.length) {
                if (typeof window.showToast === 'function') window.showToast('Réponds au moins à une question avant de valider.', 'info');
                return;
            }

            let liveApp = null;
            try { if (typeof appData !== 'undefined' && appData) liveApp = appData; } catch (err) { }
            if (!liveApp && window.appData) liveApp = window.appData;
            if (!liveApp) return;

            const now = new Date();
            const dateFr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const title = `✨ De l’Idée à la Réalité (${dateFr})`;
            const parts = [
                `<h1>✨ Transformer une Idée en Réalité : Imagination, Foi & Action — Mon Plan</h1>`,
                `<p><em>Formation complétée le ${esc(dateFr)} — ${answered.length} question(s) répondue(s).</em></p>`,
                `<hr>`
            ];

            answered.forEach(q => {
                parts.push(`<p><span style="display:inline-block;font-size:0.75em;font-weight:700;color:#854d0e;background:#fef9c3;padding:2px 7px;border-radius:4px;margin-bottom:4px;">${esc(q.pillar)}</span><br><strong>${esc(q.label)}</strong></p>`);
                parts.push(`<blockquote style="margin:4px 0 16px;padding:10px 14px;border-left:3px solid #eab308;background:rgba(234,179,8,0.10);border-radius:5px;">${esc(ans[q.id].trim()).replace(/\n/g, '<br>')}</blockquote>`);
            });

            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (liveApp.notes = liveApp.notes || { pages: [], folders: ['📌 Important'], activePageId: null });
            const page = {
                id: Date.now() + 201,
                title: title,
                content: parts.join('\n'),
                folder: '📌 Important',
                tags: 'imagination, foi lucide, action disciplinée, création',
                createdAt: now.toISOString(),
                updatedAt: now.toISOString()
            };
            notes.pages.unshift(page);
            notes.activePageId = page.id;

            // Option : ajouter le premier pas concret (Question 11) dans l'Agenda du jour
            const addAg = document.getElementById('dpCreationAddAgenda');
            const act1 = (ans.cq11 || '').trim();
            if (addAg && addAg.checked && act1) {
                const today = liveApp.currentDate || todayIso();
                const block = {
                    id: Date.now() + 213,
                    time: '14h00 - 14h30',
                    title: '✨ Idée → Réalité : ' + (act1.length > 56 ? act1.slice(0, 53) + '…' : act1),
                    desc: 'Premier pas concret issu de la formation Transformer une Idée en Réalité',
                    done: false
                };
                const dayData = (typeof window.getDayData === 'function') ? window.getDayData(today) : null;
                if (dayData) {
                    if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                    dayData.schedule.push(block);
                }
                if (!Array.isArray(liveApp.schedule)) liveApp.schedule = [];
                liveApp.schedule.push(block);
            }

            try { if (typeof window.logActivity === 'function') window.logActivity('Développement Personnel', `Formation Idée → Réalité validée (${answered.length} réponses) : ${title}`); } catch (err) { }
            try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (err) { }
            try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (err) { }
            try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (err) { }
            try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (err) { }
            try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (err) { }
            try { if (typeof window.openNotePage === 'function') window.openNotePage(page.id); } catch (err) { }
            try { if (typeof window.switchTab === 'function') window.switchTab('tab-notes'); } catch (err) { }
            if (typeof window.showToast === 'function') window.showToast(`✅ ${answered.length} réponse(s) enregistrée(s) dans une nouvelle page Notes !`, 'success');
        }
    };

    document.addEventListener('DOMContentLoaded', () => { render(); });
})();
