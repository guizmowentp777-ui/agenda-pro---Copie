// ==========================================================================
// MY REALITY · MATHIAS — MOTEUR IA LOCAL ILLIMITÉ (NAVIGATEUR WASM + OLLAMA)
// - Configuration dans : Paramètres > Mathias (IA)
// - Chat illimité dans : Services d'IA > Intégration d'IA
// ==========================================================================

(function () {
    'use strict';

    const STORAGE_KEY = 'my_reality_mathias_v1';
    const WLLAMA_CDN = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/index.js';
    const WLLAMA_WASM_CDN = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm-from-cdn.js';
    const DEFAULT_OLLAMA_URL = 'http://127.0.0.1:11434';
    const DEFAULT_SYSTEM_PROMPT =
        "Tu es Mathias, le coach IA personnel et stratège intégré directement dans My Reality. " +
        "Tu as accès à tout l'agenda, au Cockpit (victoires, créneaux, note stratégique), aux Notes et aux Projets/Workflows de l'utilisateur. " +
        "Ton rôle : motiver sincèrement l'utilisateur, célébrer ses avancées, clarifier sa priorité n°1, structurer ses idées et lui donner toujours une prochaine action concrète et faisable. " +
        "Réponds toujours en français naturel, clair, structuré et énergisant, sans jamais inventer de tâches qui ne sont pas dans le contexte.";

    const COACH_STYLES = {
        energizing: {
            label: 'Coach motivant & énergisant',
            directive: 'Adopte un ton chaleureux, dynamique et ultra-motivant : encourage, valorise chaque progrès et donne envie de passer à l’action tout de suite.'
        },
        strict: {
            label: 'Direct & exigeant',
            directive: 'Adopte un ton direct, exigeant et sans excuse : va droit au but, recadre la dispersion et pousse vers l’excellence et la discipline.'
        },
        calm: {
            label: 'Stratège calme & structuré',
            directive: 'Adopte un ton posé, lucide et très structuré : priorise froidement ce qui a le plus d’impact et élimine le superflu.'
        }
    };

    const BROWSER_MODELS = [
        {
            id: 'qwen-1.5b',
            name: 'Qwen 2.5 · 1.5B',
            sizeLabel: '1,06 Go',
            badge: 'Modèle unique · Français optimal',
            desc: 'Moteur officiel de Mathias : rédaction française propre, raisonnement solide, structuration de notes, projets et coaching quotidien 100 % local et illimité.',
            repo: 'Qwen/Qwen2.5-1.5B-Instruct-GGUF',
            file: 'qwen2.5-1.5b-instruct-q4_k_m.gguf'
        }
    ];

    const OLLAMA_PRESETS = [
        { id: 'llama3.2:3b', name: 'Llama 3.2 (3B)', size: '~2,0 Go', desc: 'Rapide et polyvalent' },
        { id: 'gemma3:4b', name: 'Gemma 3 (4B)', size: '~3,3 Go', desc: 'Fluide et moderne' },
        { id: 'mistral', name: 'Mistral (7B)', size: '~4,1 Go', desc: 'Très fort en français' },
        { id: 'qwen2.5:7b', name: 'Qwen 2.5 (7B)', size: '~4,7 Go', desc: 'Logique & planification avancée' }
    ];

    const ROBOT_SVG_18 =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="7" width="16" height="12" rx="3"/>' +
        '<path d="M12 7V4"/><circle cx="12" cy="3" r="1"/>' +
        '<circle cx="9" cy="13" r="1.25" fill="currentColor" stroke="none"/>' +
        '<circle cx="15" cy="13" r="1.25" fill="currentColor" stroke="none"/>' +
        '<path d="M2 12h2M20 12h2"/></svg>';

    function defaultState() {
        const tid = 'mchat-' + Date.now();
        return {
            mode: 'browser', // 'browser' | 'ollama'
            browserModelId: 'qwen-1.5b',
            cachedBrowserModels: [],
            ollamaEndpoint: DEFAULT_OLLAMA_URL,
            ollamaModel: 'llama3.2:3b',
            useAgendaContext: true,
            coachStyle: 'energizing',
            userGoal: '',
            temperature: 0.65,
            systemPrompt: DEFAULT_SYSTEM_PROMPT,
            routines: [],
            activeThreadId: tid,
            threads: [
                {
                    id: tid,
                    title: 'Discussion avec Mathias',
                    updatedAt: new Date().toISOString(),
                    messages: []
                }
            ]
        };
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    const merged = Object.assign(defaultState(), parsed);
                    merged.browserModelId = 'qwen-1.5b';
                    if (!COACH_STYLES[merged.coachStyle]) merged.coachStyle = 'energizing';
                    if (!Array.isArray(merged.threads) || !merged.threads.length) {
                        merged.threads = defaultState().threads;
                        merged.activeThreadId = merged.threads[0].id;
                    }
                    if (!Array.isArray(merged.cachedBrowserModels)) merged.cachedBrowserModels = [];
                    merged.cachedBrowserModels = merged.cachedBrowserModels.filter(id => id === 'qwen-1.5b');
                    if (!Array.isArray(merged.routines)) merged.routines = [];
                    return merged;
                }
            }
        } catch (e) {
            console.warn('[Mathias] loadState', e);
        }
        return defaultState();
    }

    const state = loadState();

    // État d'exécution en mémoire (non persisté)
    const rt = {
        wllama: null,
        loadedBrowserModelId: null,
        browserStatus: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
        browserPct: 0,
        browserBytesText: '',
        browserError: '',
        downloadAbort: null,

        ollamaStatus: 'offline', // 'offline' | 'checking' | 'online'
        ollamaModels: [],
        ollamaError: '',
        ollamaPollTimer: null,
        ollamaPull: null, // { model, status, pct }

        streaming: false,
        chatAbort: null
    };

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('[Mathias] saveState', e);
        }
    }

    function esc(s) {
        if (typeof window.escapeHtml === 'function') return window.escapeHtml(s);
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toast(msg, type) {
        if (typeof window.showToast === 'function') window.showToast(msg, type || 'info');
    }

    function getBrowserModel(id) {
        return BROWSER_MODELS.find(m => m.id === id) || BROWSER_MODELS[0];
    }

    function getActiveThread() {
        let t = state.threads.find(x => x.id === state.activeThreadId);
        if (!t) {
            t = state.threads[0] || {
                id: 'mchat-' + Date.now(),
                title: 'Discussion avec Mathias',
                updatedAt: new Date().toISOString(),
                messages: []
            };
            if (!state.threads.length) state.threads.push(t);
            state.activeThreadId = t.id;
        }
        return t;
    }

    function isConnected() {
        if (state.mode === 'browser') {
            return rt.browserStatus === 'ready' && !!rt.wllama && rt.wllama.isModelLoaded();
        }
        return rt.ollamaStatus === 'online' && rt.ollamaModels.length > 0;
    }

    function hasCachedSelectedBrowserModel() {
        return state.mode === 'browser' && state.cachedBrowserModels.includes(state.browserModelId);
    }

    function isFileProtocol() {
        return typeof location !== 'undefined' && location.protocol === 'file:';
    }

    function fmtMB(bytes) {
        if (!bytes || bytes <= 0) return '0 Mo';
        const mb = bytes / 1048576;
        return mb >= 1024 ? (mb / 1024).toFixed(2) + ' Go' : Math.round(mb) + ' Mo';
    }

    // Rendu Markdown sécurisé
    function renderMd(text) {
        if (!text) return '';
        const blocks = [];
        let s = esc(text);
        s = s.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, function (_, _lang, code) {
            const i = blocks.length;
            blocks.push('<pre><code>' + code.trim() + '</code></pre>');
            return '@@MB_' + i + '@@';
        });
        s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
        s = s.replace(/^### (.+)$/gm, '<h4>$1</h4>');
        s = s.replace(/^## (.+)$/gm, '<h3>$1</h3>');
        s = s.replace(/^# (.+)$/gm, '<h3>$1</h3>');
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

        const lines = s.split('\n');
        const out = [];
        let inUl = false;
        let inOl = false;
        for (let i = 0; i < lines.length; i++) {
            const l = lines[i];
            const ul = l.match(/^\s*[-*•]\s+(.+)$/);
            const ol = l.match(/^\s*\d+\.\s+(.+)$/);
            if (ul) {
                if (inOl) { out.push('</ol>'); inOl = false; }
                if (!inUl) { out.push('<ul>'); inUl = true; }
                out.push('<li>' + ul[1] + '</li>');
            } else if (ol) {
                if (inUl) { out.push('</ul>'); inUl = false; }
                if (!inOl) { out.push('<ol>'); inOl = true; }
                out.push('<li>' + ol[1] + '</li>');
            } else {
                if (inUl) { out.push('</ul>'); inUl = false; }
                if (inOl) { out.push('</ol>'); inOl = false; }
                if (/^<h[34]>/.test(l) || /^@@MB_\d+@@$/.test(l.trim())) out.push(l);
                else if (l.trim() === '') out.push('');
                else out.push('<p>' + l + '</p>');
            }
        }
        if (inUl) out.push('</ul>');
        if (inOl) out.push('</ol>');
        let html = out.join('\n');
        blocks.forEach((b, i) => { html = html.replace('@@MB_' + i + '@@', b); });
        return html;
    }

    function getLiveAppData() {
        try { if (typeof appData !== 'undefined' && appData) return appData; } catch (e) {}
        return (typeof window !== 'undefined' && window.appData) ? window.appData : null;
    }

    function buildAgendaContext() {
        const d = getLiveAppData();
        if (!state.useAgendaContext || !d) return '';
        const today = d.currentDate || new Date().toISOString().slice(0, 10);
        const victories = (d.ruleOfThree || []).slice(0, 3)
            .map((v, i) => `  ${i + 1}. [${v.done ? 'FAIT' : 'À FAIRE'}] ${v.text}`)
            .join('\n');
        const sched = (d.schedule || []).slice(0, 8)
            .map(s => `  - ${s.time || ''} : ${s.title} [${s.done ? 'FAIT' : 'PRÉVU'}]`)
            .join('\n');
        const projs = (d.projects || []).filter(p => !p.archived).slice(0, 5)
            .map(p => `  - ${p.title} (${Math.round(p.progress || 0)} %)`)
            .join('\n');
        const parts = [`[Contexte Agenda My Reality — ${today}]`];
        if (victories) parts.push('Victoires du jour :\n' + victories);
        if (sched) parts.push('Créneaux du jour :\n' + sched);
        if (projs) parts.push('Projets actifs :\n' + projs);
        return parts.join('\n');
    }

    // Rafraîchit proprement les vues visibles (Paramètres, Chat principal et Colonne gauche)
    function refreshViews() {
        const settingsHost = document.getElementById('mathiasSettingsRoot');
        if (settingsHost) {
            settingsHost.innerHTML = buildSettingsInnerHtml();
        }
        const chatHost = document.getElementById('mathiasChatRoot');
        if (chatHost) {
            const prevIn = chatHost.querySelector('#mathiasInput');
            const prevVal = prevIn ? prevIn.value : '';
            const wasFocused = prevIn && document.activeElement === prevIn;
            chatHost.innerHTML = buildChatInnerHtml();
            const newIn = chatHost.querySelector('#mathiasInput');
            if (newIn && prevVal) newIn.value = prevVal;
            if (newIn && wasFocused) {
                try { newIn.focus(); } catch (e) { /* ignore */ }
            }
        }
        const sbHost = document.getElementById('mathiasSidebarPanel');
        const sbAside = document.getElementById('sidebarLeft');
        if (sbHost && sbAside && sbAside.classList.contains('mathias-sidebar-open')) {
            const prevSb = sbHost.querySelector('#mathiasSidebarInput');
            const prevSbVal = prevSb ? prevSb.value : '';
            const wasSbFocused = prevSb && document.activeElement === prevSb;
            sbHost.innerHTML = buildSidebarChatHtml();
            const newSb = sbHost.querySelector('#mathiasSidebarInput');
            if (newSb && prevSbVal) newSb.value = prevSbVal;
            if (newSb && wasSbFocused) {
                try { newSb.focus(); } catch (e) { /* ignore */ }
            }
        }
        const navDot = document.getElementById('mathiasNavStatusDot');
        if (navDot) {
            navDot.style.background = isConnected() ? '#10b981' : '#f59e0b';
        }
        scrollChatToBottom();
    }

    function scrollChatToBottom() {
        const sc = document.getElementById('mathiasMessagesScroll');
        if (sc) sc.scrollTop = sc.scrollHeight;
        const sbSc = document.getElementById('mathiasSidebarMessagesScroll');
        if (sbSc) sbSc.scrollTop = sbSc.scrollHeight;
    }

    function updateAllLiveStreams(htmlContent) {
        const els = document.querySelectorAll('.mth-live-stream, #mathiasLiveStream');
        els.forEach(el => {
            el.innerHTML = htmlContent + '<span class="mth-cursor"></span>';
        });
        scrollChatToBottom();
    }

    // ======================================================================
    // 1. MOTEUR NAVIGATEUR (@wllama/wllama@4.0.0 — 100 % LOCAL, 0 INSTALLATION)
    // ======================================================================
    async function loadBrowserModel(modelId) {
        if (isFileProtocol()) {
            rt.browserStatus = 'error';
            rt.browserError =
                "Le moteur IA intégré au navigateur nécessite d'ouvrir l'agenda via une adresse web (https://... ou http://localhost), et non en file:///. " +
                "Tu peux aussi utiliser le mode Ollama local ci-dessous.";
            refreshViews();
            return false;
        }
        const model = getBrowserModel(modelId || state.browserModelId);
        state.browserModelId = model.id;
        saveState();

        if (rt.wllama && rt.wllama.isModelLoaded() && rt.loadedBrowserModelId === model.id) {
            rt.browserStatus = 'ready';
            refreshViews();
            return true;
        }

        if (rt.downloadAbort) {
            try { rt.downloadAbort.abort(); } catch (e) { /* ignore */ }
        }
        const ac = new AbortController();
        rt.downloadAbort = ac;
        rt.browserStatus = 'loading';
        rt.browserPct = 0;
        rt.browserBytesText = 'Initialisation du moteur WebAssembly…';
        rt.browserError = '';
        refreshViews();

        try {
            const [mod, wasmMod] = await Promise.all([
                import(WLLAMA_CDN),
                import(WLLAMA_WASM_CDN)
            ]);
            const Wllama = mod.Wllama;
            const WasmFromCDN = wasmMod.default;

            if (rt.wllama) {
                try { await rt.wllama.exit(); } catch (e) { /* ignore */ }
                rt.wllama = null;
                rt.loadedBrowserModelId = null;
            }

            const wllama = new Wllama(WasmFromCDN, {
                allowOffline: true,
                suppressNativeLog: true
            });

            const threads = (typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated)
                ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1))
                : 1;

            await wllama.loadModelFromHF(
                { repo: model.repo, file: model.file },
                {
                    n_ctx: model.id === 'qwen-1.5b' ? 1536 : 2048,
                    n_batch: 256,
                    n_ubatch: 256,
                    n_parallel: 1,
                    n_threads: threads,
                    signal: ac.signal,
                    progressCallback: function (ev) {
                        const loaded = ev && ev.loaded ? ev.loaded : 0;
                        const total = ev && ev.total ? ev.total : 0;
                        const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
                        rt.browserPct = pct;
                        rt.browserBytesText = total > 0
                            ? `${fmtMB(loaded)} / ${fmtMB(total)} (${pct} %)`
                            : 'Chargement du modèle en mémoire…';
                        updateProgressDom();
                    }
                }
            );

            rt.wllama = wllama;
            rt.loadedBrowserModelId = model.id;
            rt.browserStatus = 'ready';
            rt.browserPct = 100;
            rt.browserBytesText = 'Prêt (en cache local)';
            rt.downloadAbort = null;
            if (!state.cachedBrowserModels.includes(model.id)) {
                state.cachedBrowserModels.push(model.id);
                saveState();
            }
            toast(`✓ Mathias (${model.name}) est prêt en local !`, 'success');
            refreshViews();
            return true;
        } catch (err) {
            rt.downloadAbort = null;
            if (ac.signal.aborted) {
                rt.browserStatus = 'idle';
                rt.browserBytesText = '';
                toast('Téléchargement annulé.', 'info');
            } else {
                rt.browserStatus = 'error';
                rt.browserError = (err && err.message) ? err.message : 'Erreur lors du chargement du modèle.';
                console.error('[Mathias] loadBrowserModel error:', err);
            }
            refreshViews();
            return false;
        }
    }

    function cancelBrowserDownload() {
        if (rt.downloadAbort) {
            try { rt.downloadAbort.abort(); } catch (e) { /* ignore */ }
            rt.downloadAbort = null;
        }
    }

    async function clearBrowserCache() {
        try {
            if (rt.wllama) {
                try { await rt.wllama.exit(); } catch (e) { /* ignore */ }
                rt.wllama = null;
            }
            if (typeof caches !== 'undefined' && caches.keys) {
                const keys = await caches.keys();
                for (const k of keys) {
                    if (/wllama|huggingface|gguf/i.test(k)) {
                        await caches.delete(k);
                    }
                }
            }
            if (navigator.storage && navigator.storage.getDirectory) {
                try {
                    const root = await navigator.storage.getDirectory();
                    for await (const [name] of root.entries()) {
                        if (/wllama|cache|gguf/i.test(name)) {
                            await root.removeEntry(name, { recursive: true });
                        }
                    }
                } catch (e) { /* ignore OPFS */ }
            }
        } catch (e) {
            console.warn('[Mathias] clearBrowserCache', e);
        }
        rt.loadedBrowserModelId = null;
        rt.browserStatus = 'idle';
        rt.browserPct = 0;
        rt.browserBytesText = '';
        state.cachedBrowserModels = [];
        saveState();
        toast('Cache local des modèles Mathias vidé.', 'info');
        refreshViews();
    }

    function updateProgressDom() {
        const bar = document.getElementById('mathiasProgressFill');
        const txt = document.getElementById('mathiasProgressText');
        if (bar) bar.style.width = rt.browserPct + '%';
        if (txt) txt.textContent = rt.browserBytesText;
    }

    // ======================================================================
    // 2. MOTEUR OLLAMA LOCAL (MODE PRO OPTIONNEL)
    // ======================================================================
    async function checkOllama(silent) {
        rt.ollamaStatus = 'checking';
        rt.ollamaError = '';
        if (!silent) refreshViews();
        const base = (state.ollamaEndpoint || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
        try {
            const ac = new AbortController();
            const timer = setTimeout(() => ac.abort(), 3000);
            const res = await fetch(base + '/api/tags', { method: 'GET', signal: ac.signal });
            clearTimeout(timer);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            rt.ollamaModels = Array.isArray(data.models) ? data.models.map(m => m.name) : [];
            rt.ollamaStatus = 'online';
            if (rt.ollamaModels.length > 0 && !rt.ollamaModels.includes(state.ollamaModel)) {
                state.ollamaModel = rt.ollamaModels[0];
                saveState();
            }
            if (!silent) toast(`✓ Ollama connecté (${rt.ollamaModels.length} modèle(s))`, 'success');
        } catch (err) {
            rt.ollamaStatus = 'offline';
            rt.ollamaModels = [];
            rt.ollamaError = (err && err.name === 'AbortError')
                ? 'Délai dépassé (Ollama non démarré)'
                : 'Ollama non détecté sur ' + base;
            if (!silent) toast('Ollama non détecté sur ce PC.', 'info');
        }
        refreshViews();
    }

    async function pullOllamaModel(modelName) {
        if (rt.ollamaPull) return;
        const base = (state.ollamaEndpoint || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
        rt.ollamaPull = { model: modelName, status: 'Démarrage…', pct: 0 };
        refreshViews();
        try {
            const res = await fetch(base + '/api/pull', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: modelName, stream: true })
            });
            if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);
            const reader = res.body.getReader();
            const dec = new TextDecoder();
            let buf = '';
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buf += dec.decode(value, { stream: true });
                const lines = buf.split('\n');
                buf = lines.pop() || '';
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const j = JSON.parse(line);
                        if (j.total && j.completed) {
                            rt.ollamaPull.pct = Math.min(100, Math.round((j.completed / j.total) * 100));
                        }
                        if (j.status) rt.ollamaPull.status = j.status;
                        const bar = document.getElementById('mathiasOllamaPullBar');
                        const lbl = document.getElementById('mathiasOllamaPullLbl');
                        if (bar) bar.style.width = rt.ollamaPull.pct + '%';
                        if (lbl) lbl.textContent = `${modelName} — ${rt.ollamaPull.status} (${rt.ollamaPull.pct} %)`;
                    } catch (e) { /* ignore partial json */ }
                }
            }
            rt.ollamaPull = null;
            state.ollamaModel = modelName;
            saveState();
            await checkOllama(true);
            toast(`✓ Modèle Ollama « ${modelName} » installé !`, 'success');
        } catch (err) {
            rt.ollamaPull = null;
            toast('Échec du téléchargement Ollama : vérifie qu’Ollama est lancé.', 'error');
            refreshViews();
        }
    }

    function downloadOllamaBat() {
        const script = [
            '@echo off',
            'chcp 6501 >nul',
            'title My Reality - Activateur Mathias (Ollama Local)',
            'echo ==========================================================',
            'echo   MY REALITY - ACTIVATION AUTOMATIQUE DE MATHIAS (OLLAMA)',
            'echo ==========================================================',
            'echo.',
            'echo [1/3] Autorisation connexion locale (OLLAMA_ORIGINS=*)...',
            'setx OLLAMA_ORIGINS "*" >nul 2>&1',
            'set "OLLAMA_ORIGINS=*"',
            'echo [2/3] Verification installation Ollama...',
            'where ollama >nul 2>&1',
            'if %ERRORLEVEL% NEQ 0 (',
            '  where winget >nul 2>&1',
            '  if %ERRORLEVEL% EQU 0 (',
            '    winget install -e --id Ollama.Ollama --accept-source-agreements --accept-package-agreements',
            '  ) else (',
            '    start "" "https://ollama.com/download"',
            '    echo Installez Ollama puis relancez ce fichier.',
            '    pause & exit /b',
            '  )',
            ')',
            'echo [3/3] Demarrage d Ollama + modele rapide llama3.2:3b...',
            'taskkill /F /IM ollama.exe >nul 2>&1',
            'timeout /t 1 /nobreak >nul',
            'start "" /B ollama serve >nul 2>&1',
            'timeout /t 2 /nobreak >nul',
            'ollama pull llama3.2:3b',
            'echo.',
            'echo TERMINE ! Retournez dans My Reality, Mathias est connecte.',
            'pause'
        ].join('\r\n');
        const blob = new Blob([script], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ACTIVER_MATHIAS_OLLAMA.bat';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('Script ACTIVER_MATHIAS_OLLAMA.bat téléchargé.', 'success');
    }

    // ======================================================================
    // 2.5 ACTIONS DIRECTES SUR L'AGENDA (AJOUT DE CRÉNEAU / VICTOIRE)
    // ======================================================================
    function pad2(n) { return String(n).padStart(2, '0'); }

    function dateToIsoLocal(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }

    function parseIsoLocal(iso) {
        const p = String(iso || '').split('-').map(Number);
        if (p.length === 3 && p[0] && p[1] && p[2]) return new Date(p[0], p[1] - 1, p[2]);
        return new Date();
    }

    function getBaseTodayIso() {
        try {
            if (typeof appData !== 'undefined' && appData && appData.currentDate) return appData.currentDate;
        } catch (e) { /* ignore */ }
        return dateToIsoLocal(new Date());
    }

    function formatDateFr(iso) {
        try {
            const d = parseIsoLocal(iso);
            return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) {
            return iso;
        }
    }

    function addAgendaSlotDirect(dateStr, timeStr, title, desc) {
        if (typeof appData === 'undefined' || !appData) return null;
        const newBlock = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            time: timeStr,
            title: title,
            desc: desc || 'Ajouté par Mathias (IA)',
            done: false
        };
        const dayData = (typeof getDayData === 'function')
            ? getDayData(dateStr)
            : ((appData.days = appData.days || {}), (appData.days[dateStr] = appData.days[dateStr] || { schedule: [], victories: [] }));
        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(newBlock);

        const realTodayStr = getBaseTodayIso();
        const tomorrowStr = (typeof getNextDateString === 'function')
            ? getNextDateString(realTodayStr)
            : dateToIsoLocal(new Date(parseIsoLocal(realTodayStr).getTime() + 86400000));

        if (dateStr === realTodayStr) {
            if (!Array.isArray(appData.schedule)) appData.schedule = [];
            appData.schedule.push(newBlock);
        }
        if (dateStr === tomorrowStr) {
            if (!Array.isArray(appData.tomorrowSchedule)) appData.tomorrowSchedule = [];
            appData.tomorrowSchedule.push(newBlock);
            appData.tomorrowPrepared = true;
        }

        try { if (typeof logActivity === 'function') logActivity('Mathias IA', `Créneau ajouté (${dateStr}) : ${timeStr} - ${title}`); } catch (e) {}
        try { if (typeof saveToStorage === 'function') saveToStorage(); } catch (e) {}
        try { if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule(); } catch (e) {}
        try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) {}
        try { if (typeof renderRealityAgenda === 'function') renderRealityAgenda(); } catch (e) {}
        return { dateStr, block: newBlock };
    }

    function addAgendaVictoryDirect(dateStr, text) {
        if (typeof appData === 'undefined' || !appData) return null;
        const dayData = (typeof getDayData === 'function')
            ? getDayData(dateStr)
            : ((appData.days = appData.days || {}), (appData.days[dateStr] = appData.days[dateStr] || { schedule: [], victories: [] }));
        if (!Array.isArray(dayData.victories)) dayData.victories = [];
        const item = { id: Date.now(), text: text, done: false };
        dayData.victories.push(item);

        const realTodayStr = getBaseTodayIso();
        const tomorrowStr = (typeof getNextDateString === 'function')
            ? getNextDateString(realTodayStr)
            : dateToIsoLocal(new Date(parseIsoLocal(realTodayStr).getTime() + 86400000));
        if (dateStr === realTodayStr) {
            if (!Array.isArray(appData.victories)) appData.victories = [];
            appData.victories.push(item);
        }
        if (dateStr === tomorrowStr) {
            if (!Array.isArray(appData.tomorrowVictories)) appData.tomorrowVictories = [];
            appData.tomorrowVictories.push(item);
            appData.tomorrowPrepared = true;
        }
        try { if (typeof logActivity === 'function') logActivity('Mathias IA', `Victoire ajoutée (${dateStr}) : ${text}`); } catch (e) {}
        try { if (typeof saveToStorage === 'function') saveToStorage(); } catch (e) {}
        try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) {}
        try { if (typeof renderRealityAgenda === 'function') renderRealityAgenda(); } catch (e) {}
        return { dateStr, item };
    }

    function buildScheduledSummaryText(titlePrefix) {
        const todayIso = getBaseTodayIso();
        const lines = [titlePrefix || `📋 **Résumé de ton Agenda — ${formatDateFr(todayIso)}**`, ''];
        try {
            if (typeof appData !== 'undefined' && appData) {
                const dayData = (appData.days && appData.days[todayIso]) || {};
                const vics = (Array.isArray(dayData.victories) && dayData.victories.length ? dayData.victories : appData.victories) || [];
                const sched = (Array.isArray(dayData.schedule) && dayData.schedule.length ? dayData.schedule : appData.schedule) || [];

                lines.push('**🏆 Victoires du jour :**');
                if (vics.length) {
                    vics.forEach(v => {
                        const txt = typeof v === 'string' ? v : (v.text || v.title || '');
                        if (txt) lines.push(`- ${v && v.done ? '✅' : '⬜'} ${txt}`);
                    });
                } else {
                    lines.push('- *(Aucune victoire programmée)*');
                }
                lines.push('');

                lines.push('**⚡ Créneaux & Emploi du temps :**');
                if (sched.length) {
                    sched.forEach(s => {
                        lines.push(`- ${s.done ? '✅' : '⬜'} **${s.time || ''}** — ${s.title || ''}`);
                    });
                } else {
                    lines.push('- *(Aucun créneau programmé)*');
                }
            } else {
                lines.push('*(Aucune donnée d’agenda disponible)*');
            }
        } catch (e) {
            lines.push('*(Impossible de lire les données de l’agenda)*');
        }
        return lines.join('\n');
    }

    async function runScheduledRoutine(r, headerTitle) {
        const now = new Date();
        const wantsAgenda = r.includeAgenda !== false;
        const baseSummary = wantsAgenda ? buildScheduledSummaryText(headerTitle) : headerTitle;
        const thread = getActiveThread();
        const botMsg = {
            role: 'assistant',
            content: baseSummary,
            at: now.toISOString(),
            streaming: false
        };
        thread.messages.push(botMsg);
        thread.updatedAt = now.toISOString();
        saveState();
        refreshViews();
        scrollChatToBottom();
        toast(`⏰ Mathias exécute ta routine de ${pad2(r.hour)}h${pad2(r.minute)} !`, 'success');

        // Si le moteur IA (navigateur ou Ollama) est connecté et libre, exécute exactement la consigne de l'utilisateur
        if (isConnected() && !rt.streaming) {
            rt.streaming = true;
            botMsg.streaming = true;
            botMsg.content = baseSummary + (wantsAgenda ? '\n\n**✨ Réponse de Mathias :**\n' : '\n\n');
            const ac = new AbortController();
            rt.chatAbort = ac;
            refreshViews();

            const userAsk = r.prompt || 'Fais un résumé motivant et utile de ma journée.';
            const compactAgenda = baseSummary.replace(/[*`_#]/g, '').replace(/\n{2,}/g, '\n').slice(0, 550);
            const promptContent = wantsAgenda
                ? `Agenda du jour :\n${compactAgenda}\n\nDemande : ${userAsk}\nRéponds en français de façon concise, complète et naturelle (sans recopier la liste).`
                : `Demande : ${userAsk}\nRéponds en français de façon concise, complète et naturelle.`;

            const payloadMessages = [
                { role: 'system', content: state.systemPrompt || DEFAULT_SYSTEM_PROMPT },
                { role: 'user', content: promptContent }
            ];

            let generatedText = '';
            const prefixText = baseSummary + (wantsAgenda ? '\n\n**✨ Réponse de Mathias :**\n' : '\n\n');
            botMsg.content = prefixText + '*(Mathias réfléchit…)*';
            refreshViews();

            const updateLive = function () {
                updateAllLiveStreams(renderMd(botMsg.content));
            };

            try {
                const runBrowserRoutine = async function () {
                    await rt.wllama.createChatCompletion({
                        messages: payloadMessages,
                        temperature: Number(state.temperature) || 0.7,
                        max_tokens: 900,
                        abortSignal: ac.signal,
                        stream: true,
                        onData: function (chunk) {
                            const piece = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
                            if (piece) {
                                generatedText += piece;
                                botMsg.content = prefixText + generatedText;
                                updateLive();
                            }
                        }
                    });
                };

                if (state.mode === 'browser' && rt.wllama) {
                    try {
                        await runBrowserRoutine();
                    } catch (firstErr) {
                        const msgStr = String(firstErr && firstErr.message || firstErr || '');
                        if (!ac.signal.aborted && /abort/i.test(msgStr)) {
                            try { await rt.wllama.exit(); } catch (e) { /* ignore */ }
                            rt.wllama = null;
                            rt.loadedBrowserModelId = null;
                            rt.browserStatus = 'idle';
                            const reloaded = await loadBrowserModel(state.browserModelId);
                            if (reloaded && rt.wllama) {
                                await runBrowserRoutine();
                            } else {
                                throw firstErr;
                            }
                        } else {
                            throw firstErr;
                        }
                    }
                } else if (state.mode === 'ollama') {
                    const base = (state.ollamaEndpoint || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
                    const res = await fetch(base + '/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        signal: ac.signal,
                        body: JSON.stringify({
                            model: state.ollamaModel,
                            messages: payloadMessages,
                            stream: true,
                            options: { temperature: Number(state.temperature) || 0.7 }
                        })
                    });
                    if (res.ok && res.body) {
                        const reader = res.body.getReader();
                        const dec = new TextDecoder();
                        let buf = '';
                        while (true) {
                            const { value, done } = await reader.read();
                            if (done) break;
                            buf += dec.decode(value, { stream: true });
                            const lines = buf.split('\n');
                            buf = lines.pop() || '';
                            for (const line of lines) {
                                if (!line.trim()) continue;
                                try {
                                    const j = JSON.parse(line);
                                    if (j.message && j.message.content) {
                                        generatedText += j.message.content;
                                        botMsg.content = prefixText + generatedText;
                                        updateLive();
                                    }
                                } catch (e) { /* ignore */ }
                            }
                        }
                    }
                }
            } catch (e) {
                const errMsg = e && e.message ? e.message : 'erreur moteur IA';
                botMsg.content += `*(Impossible de générer la réponse IA : ${errMsg})*`;
            } finally {
                delete botMsg.streaming;
                rt.streaming = false;
                rt.chatAbort = null;
                thread.updatedAt = new Date().toISOString();
                saveState();
                refreshViews();
                scrollChatToBottom();
            }
        }
    }

    function checkScheduledRoutines() {
        if (!Array.isArray(state.routines) || !state.routines.length) return;
        const now = new Date();
        const todayIso = dateToIsoLocal(now);
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const toRun = [];

        for (let i = state.routines.length - 1; i >= 0; i--) {
            const r = state.routines[i];
            if (!r) continue;
            const targetMins = (Number(r.hour) || 0) * 60 + (Number(r.minute) || 0);

            if (r.type === 'daily_summary') {
                if (r.lastRunDate !== todayIso && nowMins >= targetMins) {
                    r.lastRunDate = todayIso;
                    toRun.push({ r: Object.assign({}, r), title: `⏰ **Résumé quotidien (${pad2(r.hour)}h${pad2(r.minute)}) — ${formatDateFr(todayIso)}**` });
                }
            } else if (r.type === 'once_summary') {
                if (!r.done && (todayIso > r.date || (todayIso === r.date && nowMins >= targetMins))) {
                    r.done = true;
                    toRun.push({ r: Object.assign({}, r), title: `⏰ **Ton résumé programmé (${pad2(r.hour)}h${pad2(r.minute)}) — ${formatDateFr(todayIso)}**` });
                    state.routines.splice(i, 1);
                }
            }
        }

        if (toRun.length) {
            saveState();
            toRun.forEach(item => { runScheduledRoutine(item.r, item.title); });
        }
    }

    function tryExecuteRoutineIntent(rawText) {
        const text = String(rawText || '').trim();
        const lower = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

        // 1. Lister les routines programmées
        if (/\b(list\w*|voir|affich\w*|quelles?\s+sont|mes)\b/.test(lower) && /\b(routines?|rappels?\s+programm\w*|resumes?\s+programm\w*)\b/.test(lower)) {
            const list = state.routines || [];
            if (!list.length) {
                return { reply: '📭 Tu n’as aucune routine programmée pour le moment.\n\n*Exemple :* « Tous les jours à 9h fais-moi un résumé et donne-moi 3 conseils ».' };
            }
            const rows = list.map(r => {
                const freq = r.type === 'daily_summary' ? 'Tous les jours' : formatDateFr(r.date);
                return `- **${pad2(r.hour)}h${pad2(r.minute)}** (${freq}) : ${r.prompt || 'Résumé du jour'}`;
            });
            return { reply: `⏰ **Tes routines programmées (${list.length}) :**\n\n${rows.join('\n')}` };
        }

        // 2. Annulation d'une routine (à une heure précise ou toutes)
        if (/\b(arret\w*|desactiv\w*|supprim\w*|annul\w*)\b/.test(lower) && /\b(resum\w*|routine\w*|rappel\w*)\b/.test(lower)) {
            const tm = lower.match(/\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/);
            if (tm) {
                const hh = parseInt(tm[1], 10);
                const mm = tm[2] ? parseInt(tm[2], 10) : 0;
                const before = (state.routines || []).length;
                state.routines = (state.routines || []).filter(r => !(r.hour === hh && r.minute === mm));
                saveState();
                const removed = before - state.routines.length;
                return {
                    reply: removed > 0
                        ? `✅ **Routine de ${pad2(hh)}h${pad2(mm)} supprimée.**`
                        : `ℹ️ Aucune routine n’était programmée à **${pad2(hh)}h${pad2(mm)}**.`
                };
            }
            state.routines = [];
            saveState();
            return { reply: '✅ **Toutes les routines automatiques ont été désactivées.**' };
        }

        // 3. Programmation libre (tous les jours à Xh ... OU à Xh envoie/fais/donne/propose/rappelle/dis-moi ...)
        const timeMatch = lower.match(/\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/);
        if (!timeMatch) return null;

        const isDaily = /\b(tou[st]?\s+les\s+jours?|chaque\s+jour|chaque\s+matin|chaque\s+soir|a\s+chaque|quotidien\w*)\b/.test(lower);
        const hasBotActionCue = /\b(resum\w*|bilan|recap\w*|briefing|routine)\b/.test(lower);
        const isPureAgendaAdd = /\b(ajout\w*|met[st]?|mettre|planifi\w*|inscrit?\w*|rappel\w*|alerte\w*)\b/.test(lower) && !hasBotActionCue;
        if (isPureAgendaAdd || !hasBotActionCue) return null;

        const hour = parseInt(timeMatch[1], 10);
        const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
        const includeAgenda = /\b(resum\w*|bilan|recap\w*|tache\w*|agenda|journee|victoire\w*|creneau\w*|planning|emploi du temps|projet\w*|priorite\w*)\b/.test(lower);

        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const targetMins = hour * 60 + minute;
        let targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        if (!isDaily && targetMins < nowMins) {
            targetDate.setDate(targetDate.getDate() + 1);
        }
        const targetIso = dateToIsoLocal(targetDate);

        if (isDaily) {
            state.routines = (state.routines || []).filter(r => !(r.type === 'daily_summary' && r.hour === hour && r.minute === minute));
            state.routines.push({
                id: 'rt-' + Date.now(),
                type: 'daily_summary',
                hour,
                minute,
                prompt: text,
                includeAgenda,
                lastRunDate: targetMins < nowMins ? dateToIsoLocal(now) : ''
            });
            saveState();
            toast(`Routine quotidienne programmée à ${pad2(hour)}h${pad2(minute)}`, 'success');
            return {
                reply:
                    `⏰ **Routine quotidienne programmée !**\n\n` +
                    `- **Fréquence :** Tous les jours\n` +
                    `- **Heure :** ${pad2(hour)}h${pad2(minute)}\n` +
                    `- **Consigne :** ${text}\n\n` +
                    `Je l’exécuterai automatiquement ici à **${pad2(hour)}h${pad2(minute)}**. *(Tu peux dire « liste mes routines » ou « supprime la routine de ${pad2(hour)}h${pad2(minute)} »).*`
            };
        } else {
            state.routines.push({
                id: 'rt-' + Date.now(),
                type: 'once_summary',
                date: targetIso,
                hour,
                minute,
                prompt: text,
                includeAgenda,
                done: false
            });
            saveState();
            toast(`Routine programmée à ${pad2(hour)}h${pad2(minute)}`, 'success');
            return {
                reply:
                    `⏰ **Routine programmée !**\n\n` +
                    `- **Date :** ${formatDateFr(targetIso)}\n` +
                    `- **Heure :** ${pad2(hour)}h${pad2(minute)}\n` +
                    `- **Consigne :** ${text}\n\n` +
                    `Laisse cet onglet ouvert : j’exécuterai ta consigne automatiquement ici à **${pad2(hour)}h${pad2(minute)}** pile.`
            };
        }
    }

    function tryExecuteAgendaIntent(rawText) {
        const text = String(rawText || '').trim();
        const lower = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

        // Détecte une intention explicite d'ajouter / planifier / mettre dans l'agenda
        const hasAddVerb = /\b(ajout\w*|met[st]?|mettre|planifi\w*|programm\w*|not[ea]\w*|cre[ea]\w*|enregistr\w*|inscrit?\w*|rajout\w*|bloque\w*|fixe\w*)\b/.test(lower);
        const hasTime = /\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/.test(lower);
        const hasDateCue = /\b(aujourd'?hui|demain|apres[- ]demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|\d{1,2}\/\d{1,2})\b/.test(lower);
        const isVictoryIntent = /\bvictoire\b/.test(lower) && hasAddVerb;

        if (!isVictoryIntent && !(hasAddVerb && (hasTime || hasDateCue))) {
            return null;
        }

        // 1. Calcul de la date cible
        const baseDate = parseIsoLocal(getBaseTodayIso());
        let targetDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
        let dateMatchedToken = null;

        if (/\bapres[- ]demain\b/.test(lower)) {
            targetDate.setDate(targetDate.getDate() + 2);
            dateMatchedToken = /apr[eè]s[- ]demain/i;
        } else if (/\bdemain\b/.test(lower)) {
            targetDate.setDate(targetDate.getDate() + 1);
            dateMatchedToken = /\bdemain\b/i;
        } else if (/\baujourd'?hui\b/.test(lower)) {
            dateMatchedToken = /\baujourd['’]?hui\b/i;
        } else {
            const slashMatch = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
            if (slashMatch) {
                const dd = parseInt(slashMatch[1], 10);
                const mm = parseInt(slashMatch[2], 10) - 1;
                let yy = slashMatch[3] ? parseInt(slashMatch[3], 10) : baseDate.getFullYear();
                if (yy < 100) yy += 2000;
                targetDate = new Date(yy, mm, dd);
                dateMatchedToken = /\b(?:le\s+)?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/i;
            } else {
                const daysMap = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
                const dayMatch = lower.match(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+prochain)?\b/);
                if (dayMatch) {
                    const want = daysMap[dayMatch[1]];
                    let diff = (want - baseDate.getDay() + 7) % 7;
                    if (diff === 0) diff = 7;
                    targetDate.setDate(targetDate.getDate() + diff);
                    dateMatchedToken = new RegExp('\\b' + dayMatch[1] + '(?:\\s+prochain)?\\b', 'i');
                }
            }
        }
        const targetIso = dateToIsoLocal(targetDate);

        // Cas Victoire
        if (isVictoryIntent) {
            let vTitle = text
                .replace(/^.*?\bvictoire\b(?:\s+(?:pour|de|du|a|à))?\s*/i, '')
                .replace(/\b(demain|aujourd['’]?hui|apr[eè]s[- ]demain)\b/gi, '')
                .replace(/^[:\-\s]+/, '')
                .trim();
            if (!vTitle) vTitle = 'Victoire du jour';
            vTitle = vTitle.charAt(0).toUpperCase() + vTitle.slice(1);
            const addedV = addAgendaVictoryDirect(targetIso, vTitle);
            if (!addedV) return null;
            return {
                reply: `✅ **Victoire ajoutée dans ton Agenda !**\n\n- **Date :** ${formatDateFr(targetIso)}\n- **Victoire :** ${vTitle}\n\nElle est déjà visible dans ton onglet **Agenda** et dans le **Cockpit**.`
            };
        }

        // 2. Calcul de l'horaire (plage "10h à 11h30" ou heure simple "10h" / "10h30")
        let startH = 9, startM = 0, endH = 10, endM = 0;
        let timeRegexToStrip = null;

        const rangeMatch = text.match(/(?:de\s+)?(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:à|a|-|–|jusqu['’]?à)\s*(\d{1,2})\s*[h:]\s*(\d{2})?/i);
        if (rangeMatch) {
            startH = parseInt(rangeMatch[1], 10);
            startM = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : 0;
            endH = parseInt(rangeMatch[3], 10);
            endM = rangeMatch[4] ? parseInt(rangeMatch[4], 10) : 0;
            timeRegexToStrip = /(?:de\s+)?\d{1,2}\s*[h:]\s*(?:\d{2})?\s*(?:à|a|-|–|jusqu['’]?à)\s*\d{1,2}\s*[h:]\s*(?:\d{2})?/i;
        } else {
            const singleMatch = text.match(/(?:à|a|vers)?\s*\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/i);
            if (singleMatch) {
                startH = parseInt(singleMatch[1], 10);
                startM = singleMatch[2] ? parseInt(singleMatch[2], 10) : 0;
                // Durée optionnelle ("pendant 30 min", "pendant 2h", "pendant 1h30")
                let durMin = 60;
                const durH = text.match(/pendant\s+(\d+)\s*h(?:\s*(\d{1,2}))?/i);
                const durM = text.match(/pendant\s+(\d+)\s*(?:min|minutes?)/i);
                if (durH) durMin = parseInt(durH[1], 10) * 60 + (durH[2] ? parseInt(durH[2], 10) : 0);
                else if (durM) durMin = parseInt(durM[1], 10);
                const totalEnd = Math.min(23 * 60 + 59, startH * 60 + startM + durMin);
                endH = Math.floor(totalEnd / 60);
                endM = totalEnd % 60;
                timeRegexToStrip = /(?:à|a|vers)?\s*\b(?:[01]?\d|2[0-3])\s*[h:]\s*(?:[0-5]\d)?\b(?:\s*pendant\s+\d+\s*(?:h(?:\s*\d{1,2})?|min|minutes?))?/i;
            }
        }
        const timeStr = `${pad2(startH)}h${pad2(startM)} - ${pad2(endH)}h${pad2(endM)}`;

        // 3. Extraction propre du titre
        let title = text;
        if (timeRegexToStrip) title = title.replace(timeRegexToStrip, ' ');
        if (dateMatchedToken) title = title.replace(dateMatchedToken, ' ');
        title = title
            .replace(/\b(s['’]?il te pla[iî]t|stp|merci|mathias)\b/gi, ' ')
            .replace(/\b(peux[- ]tu|tu peux|est[- ]ce que tu peux|je veux|je voudrais)\b/gi, ' ')
            .replace(/\b(ajout\w*|met[st]?|mettre|planifi\w*|programm\w*|not[ea]\w*|cre[ea]\w*|enregistr\w*|rajout\w*|bloque\w*|fixe\w*)\b/gi, ' ')
            .replace(/\b(dans\s+(?:mon|l['’]?)\s*(?:agenda|calendrier|emploi du temps))\b/gi, ' ')
            .replace(/\b(un\s+cr[eé]neau|une\s+t[aâ]che|que|qu['’]|j['’]ai|jai|pour|le|la|les|au|du)\b/gi, ' ')
            .replace(/^[\s,.:;\-–]+|[\s,.:;\-–]+$/g, '')
            .replace(/\s{2,}/g, ' ')
            .trim();

        if (!title) title = 'Rendez-vous';
        title = title.charAt(0).toUpperCase() + title.slice(1);

        const added = addAgendaSlotDirect(targetIso, timeStr, title, 'Ajouté par Mathias (IA)');
        if (!added) return null;

        toast(`Créneau ajouté : ${title} (${timeStr})`, 'success');
        return {
            reply:
                `✅ **C’est ajouté dans ton Agenda !**\n\n` +
                `- **Date :** ${formatDateFr(targetIso)}\n` +
                `- **Horaire :** ${timeStr}\n` +
                `- **Titre :** ${title}\n\n` +
                `Tu peux le voir tout de suite dans l’onglet **Agenda** (et dans ton **Cockpit** le jour J).`
        };
    }

    function buildSystemPrompt(userQuery) {
        const base = state.systemPrompt || DEFAULT_SYSTEM_PROMPT;
        const style = COACH_STYLES[state.coachStyle] || COACH_STYLES.energizing;
        const chunks = [base, style.directive];
        if (state.userGoal && String(state.userGoal).trim()) {
            chunks.push('Grand objectif personnel de l’utilisateur (utilise-le pour le motiver) : ' + String(state.userGoal).trim().slice(0, 260));
        }
        if (state.useAgendaContext) {
            const ctx = (window.MathiasBrain && typeof window.MathiasBrain.buildContext === 'function')
                ? window.MathiasBrain.buildContext(userQuery || '', { largeContext: state.mode === 'ollama' })
                : buildAgendaContext();
            if (ctx) chunks.push(ctx);
        }
        if (window.MathiasActions && window.MathiasActions.SECRET_COMMAND_PROMPT) {
            chunks.push(window.MathiasActions.SECRET_COMMAND_PROMPT);
        }
        return chunks.join('\n\n');
    }

    // Appel IA utilitaire silencieux (utilisé par MathiasStudio pour Notes, Cartes et Tableaux)
    async function completeOnce(systemPrompt, userPrompt, maxTokens) {
        if (!isConnected() || rt.streaming) return null;
        const msgs = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ];
        if (state.mode === 'browser' && rt.wllama) {
            let acc = '';
            try {
                await rt.wllama.createChatCompletion({
                    messages: msgs,
                    temperature: 0.55,
                    top_p: 0.9,
                    repeat_penalty: 1.12,
                    max_tokens: maxTokens || 480,
                    stream: true,
                    onData: function (chunk) {
                        const piece = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
                        if (piece) acc += piece;
                    }
                });
                return acc.trim() || null;
            } catch (e) {
                return null;
            }
        }
        if (state.mode === 'ollama') {
            try {
                const base = (state.ollamaEndpoint || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
                const res = await fetch(base + '/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: state.ollamaModel,
                        messages: msgs,
                        stream: false,
                        options: { temperature: 0.55, top_p: 0.9, repeat_penalty: 1.12 }
                    })
                });
                if (!res.ok) return null;
                const data = await res.json();
                return (data && data.message && data.message.content) ? data.message.content.trim() : null;
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    function tryExecuteStudioChatIntent(rawText) {
        const text = String(rawText || '').trim();
        const lower = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

        // 0. Découpeur d'Objectifs Anti-procrastination (ex: "Découpe mon objectif : Trouver un appartement à Quillan")
        const sliceMatch = lower.match(/\b(decoup\w*|micro[- ]etape\w*|anti[- ]procrastination)\b/);
        if (sliceMatch && window.MathiasStudio && typeof window.MathiasStudio.sliceGoalIntoWeekAndNote === 'function') {
            let goal = text
                .replace(/^.*?\b(?:decoup\w*|micro[- ]etape\w*|anti[- ]procrastination)\b(?:\s+(?:mon|un|l['’])?\s*(?:gros\s+)?(?:objectif|projet|dossier|tache)?)?\s*(?:en\s+micro[- ]etapes?)?\s*[:\-–]?\s*/i, '')
                .replace(/^(?:pour|de|d['’])\s+/i, '')
                .trim();
            if (!goal) goal = text;
            return {
                asyncRun: async function () {
                    const res = await window.MathiasStudio.sliceGoalIntoWeekAndNote(goal, { openNotesTab: true });
                    if (!res || !res.ok) return '⚠️ Impossible de découper cet objectif pour le moment.';
                    const rows = (res.planned || []).map((p, i) => `${i + 1}. **${p.dayLabel} ${p.time}** (${p.duration} min) : ${p.text}`).join('\n');
                    return `✂️ **Objectif découpé en ${res.planned.length} micro-étapes !**\n\n${rows}\n\n✅ Chaque créneau est placé dans tes **créneaux libres de la semaine** (Agenda) et tout a été écrit dans la nouvelle page **Notes : « ${res.notePage ? res.notePage.title : goal} »**.`;
                }
            };
        }

        // 1. Création d'un tableau / projet complet (ex: "Crée un tableau pour lancer un site web")
        const boardMatch = lower.match(/\b(cre[ea]\w*|gener\w*|fais[- ]moi|fait[- ]moi|construi\w*|prepare\w*)\b.*?\b(tableau|projet|workflow|plan complet)\b/);
        if (boardMatch && window.MathiasStudio && typeof window.MathiasStudio.generateProjectBoard === 'function') {
            let goal = text
                .replace(/^.*?\b(?:tableau|projet|workflow|plan complet)\b(?:\s+(?:pour|sur|de|d['’]|appel[eé]|intitul[eé]))?\s*/i, '')
                .replace(/^[:\-\s]+/, '')
                .trim();
            if (!goal) goal = text;
            return {
                asyncRun: async function () {
                    const res = await window.MathiasStudio.generateProjectBoard(goal, { openProjectsTab: true });
                    if (!res || !res.ok) return '⚠️ Impossible de générer le tableau pour le moment.';
                    const list = (res.cards || []).map((c, i) => `${i + 1}. **${c.title}** (${(c.checklist || []).length} sous-tâches)`).join('\n');
                    return `✨ **Tableau de projet « ${res.project.title} » créé et prêt à l’emploi !**\n\n${list}\n\nJe l’ai ouvert dans **Projets & Workflows** : chaque carte contient déjà sa checklist prête à cocher.`;
                }
            };
        }

        // 2. Création rapide d'une page Note (ex: "Crée une note : Idées marketing")
        const noteMatch = lower.match(/^(?:cre[ea]\w*|ajout\w*|ouvr\w*)\s+(?:une\s+)?(?:page\s+)?note\b/);
        if (noteMatch && typeof window.createNotePageWith === 'function') {
            let nTitle = text.replace(/^.*?\bnote\b(?:\s+(?:appel[eé]e|intitul[eé]e|sur|pour))?\s*[:\-]?\s*/i, '').trim();
            if (!nTitle) nTitle = 'Nouvelle note';
            nTitle = nTitle.charAt(0).toUpperCase() + nTitle.slice(1);
            window.createNotePageWith(nTitle, '📋 Projets');
            return {
                reply: `📝 **Note « ${nTitle} » créée !**\n\nElle est ouverte dans ton onglet **Notes**. Tu peux utiliser les boutons **✨ Structurer**, **✍️ Rédiger** ou **☑ Actions** directement dans la barre d’outils.`
            };
        }

        // 3. Compléter la Note Stratégique du Cockpit
        const liveApp = getLiveAppData();
        if (/^(?:note\s+strategique|dans\s+le\s+cockpit|directive\s+du\s+jour)\s*[:\-]/i.test(lower) && liveApp) {
            const noteVal = text.replace(/^[^:\-]+[:\-]\s*/, '').trim();
            if (noteVal) {
                const next = liveApp.dailyNote ? (liveApp.dailyNote + '\n• ' + noteVal) : ('• ' + noteVal);
                if (typeof window.saveDailyNoteFromCockpit === 'function') window.saveDailyNoteFromCockpit(next);
                else liveApp.dailyNote = next;
                const ta = document.getElementById('dailyNoteTextarea');
                if (ta) ta.value = next;
                return { reply: `✅ **Ajouté à la Note Stratégique de ton Cockpit :**\n> ${noteVal}` };
            }
        }

        // 4. Cocher une Victoire ou un créneau comme fait (ex: "J'ai fini le sport")
        const doneMatch = lower.match(/^(?:j['’]?ai\s+(?:fini|termine|fait|accompli|valide)|coche|valide)\s+(.+)$/);
        if (doneMatch && liveApp) {
            const needle = doneMatch[1].replace(/^(?:le|la|les|l['’]|ma|mon|mes)\s+/i, '').trim();
            if (needle.length >= 3) {
                const vics = liveApp.ruleOfThree || [];
                const vi = vics.findIndex(v => !v.done && v.text && v.text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(needle));
                if (vi >= 0 && typeof window.toggleRuleThree === 'function') {
                    window.toggleRuleThree(vi);
                    return { reply: `🏆 **Bravo ! Victoire #${vi + 1} cochée dans ton Cockpit :** « ${vics[vi].text} ».\nContinue sur cette lancée !` };
                }
                const sched = liveApp.schedule || [];
                const si = sched.findIndex(s => !s.done && s.title && s.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(needle));
                if (si >= 0 && typeof window.toggleScheduleBlock === 'function') {
                    window.toggleScheduleBlock(si);
                    return { reply: `✅ **Super ! Créneau coché :** « ${sched[si].title} » (${sched[si].time || ''}).\nBelle exécution !` };
                }
            }
        }

        return null;
    }

    // ======================================================================
    // 3. ENVOI DE MESSAGE & STREAMING (MATHIAS)
    // ======================================================================
    async function sendMessage(overrideText, sourceInputId) {
        if (rt.streaming) return;
        const inputEl = sourceInputId
            ? document.getElementById(sourceInputId)
            : (document.getElementById('mathiasInput') || document.getElementById('mathiasSidebarInput'));
        const text = (typeof overrideText === 'string' ? overrideText : (inputEl ? inputEl.value : '')).trim();
        if (!text) return;

        // 0. Moteur de Commandes Secrètes & Questions Automatisées (Alertes & Rappels + Agenda)
        if (window.MathiasActions && typeof window.MathiasActions.handleOutgoingUserMessage === 'function') {
            const threadForAct = getActiveThread();
            const actRes = window.MathiasActions.handleOutgoingUserMessage(text, threadForAct);
            if (actRes && actRes.handled) {
                if (inputEl && typeof overrideText !== 'string') {
                    inputEl.value = '';
                    inputEl.style.height = 'auto';
                }
                if (threadForAct.messages.length === 0) {
                    threadForAct.title = text.length > 38 ? text.slice(0, 38) + '…' : text;
                }
                threadForAct.messages.push({ role: 'user', content: text, at: new Date().toISOString() });
                threadForAct.messages.push(actRes.botMessage);
                threadForAct.updatedAt = new Date().toISOString();
                saveState();
                refreshViews();
                scrollChatToBottom();
                return;
            }
        }

        // Exécution directe des commandes Studio (Tableau/Note/Cockpit), Routine ou Victoire Agenda
        const directAction = tryExecuteStudioChatIntent(text) || tryExecuteRoutineIntent(text) || tryExecuteAgendaIntent(text);
        if (directAction) {
            if (inputEl && typeof overrideText !== 'string') {
                inputEl.value = '';
                inputEl.style.height = 'auto';
            }
            const thread = getActiveThread();
            if (thread.messages.length === 0) {
                thread.title = text.length > 38 ? text.slice(0, 38) + '…' : text;
            }
            thread.messages.push({ role: 'user', content: text, at: new Date().toISOString() });
            if (typeof directAction.asyncRun === 'function') {
                const pendingMsg = { role: 'assistant', content: '⏳ *Mathias construit ton tableau de projet…*', at: new Date().toISOString() };
                thread.messages.push(pendingMsg);
                saveState();
                refreshViews();
                const finalReply = await directAction.asyncRun();
                pendingMsg.content = finalReply;
            } else {
                thread.messages.push({ role: 'assistant', content: directAction.reply, at: new Date().toISOString() });
            }
            thread.updatedAt = new Date().toISOString();
            saveState();
            refreshViews();
            return;
        }

        if (!isConnected()) {
            if (hasCachedSelectedBrowserModel()) {
                const ok = await loadBrowserModel(state.browserModelId);
                if (!ok) return;
            } else {
                toast('Active d’abord Mathias dans Paramètres > Mathias (IA).', 'info');
                return;
            }
        }

        if (inputEl && typeof overrideText !== 'string') {
            inputEl.value = '';
            inputEl.style.height = 'auto';
        }

        const thread = getActiveThread();
        if (thread.messages.length === 0) {
            thread.title = text.length > 38 ? text.slice(0, 38) + '…' : text;
        }
        thread.messages.push({ role: 'user', content: text, at: new Date().toISOString() });
        const botMsg = { role: 'assistant', content: '', at: new Date().toISOString(), streaming: true };
        thread.messages.push(botMsg);
        thread.updatedAt = new Date().toISOString();
        saveState();

        rt.streaming = true;
        const ac = new AbortController();
        rt.chatAbort = ac;
        refreshViews();

        const sys = buildSystemPrompt(text);
        const history = thread.messages
            .slice(0, -1)
            .slice(-6)
            .map(m => ({ role: m.role, content: String(m.content || '').slice(0, 1200) }));
        const payloadMessages = [{ role: 'system', content: sys }].concat(history);

        const updateLiveBubble = function () {
            const visibleText = (window.MathiasActions && typeof window.MathiasActions.stripSecretActionTags === 'function')
                ? window.MathiasActions.stripSecretActionTags(botMsg.content)
                : botMsg.content;
            updateAllLiveStreams(renderMd(visibleText));
        };

        const runBrowserCompletion = async function (msgs) {
            await rt.wllama.createChatCompletion({
                messages: msgs,
                temperature: Number(state.temperature) || 0.65,
                top_p: 0.9,
                repeat_penalty: 1.12,
                max_tokens: 900,
                abortSignal: ac.signal,
                stream: true,
                onData: function (chunk) {
                    const piece = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
                    if (piece) {
                        botMsg.content += piece;
                        updateLiveBubble();
                    }
                }
            });
        };

        try {
            if (state.mode === 'browser') {
                try {
                    await runBrowserCompletion(payloadMessages);
                } catch (firstErr) {
                    const msgStr = String(firstErr && firstErr.message || firstErr || '');
                    if (!ac.signal.aborted && /abort/i.test(msgStr)) {
                        // Le worker WASM a manqué de mémoire ou s'est arrêté : on le relance proprement depuis le cache local
                        if (rt.wllama) {
                            try { await rt.wllama.exit(); } catch (e) { /* ignore */ }
                        }
                        rt.wllama = null;
                        rt.loadedBrowserModelId = null;
                        rt.browserStatus = 'idle';
                        const reloaded = await loadBrowserModel(state.browserModelId);
                        if (!reloaded) throw firstErr;
                        botMsg.content = '';
                        const minimalMsgs = [
                            { role: 'system', content: state.systemPrompt || DEFAULT_SYSTEM_PROMPT },
                            { role: 'user', content: text.slice(0, 1200) }
                        ];
                        await runBrowserCompletion(minimalMsgs);
                    } else {
                        throw firstErr;
                    }
                }
            } else {
                const base = (state.ollamaEndpoint || DEFAULT_OLLAMA_URL).replace(/\/+$/, '');
                const res = await fetch(base + '/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    signal: ac.signal,
                    body: JSON.stringify({
                        model: state.ollamaModel,
                        messages: payloadMessages,
                        stream: true,
                        options: { temperature: Number(state.temperature) || 0.7 }
                    })
                });
                if (!res.ok || !res.body) throw new Error('Ollama HTTP ' + res.status);
                const reader = res.body.getReader();
                const dec = new TextDecoder();
                let buf = '';
                while (true) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    buf += dec.decode(value, { stream: true });
                    const lines = buf.split('\n');
                    buf = lines.pop() || '';
                    for (const line of lines) {
                        if (!line.trim()) continue;
                        try {
                            const j = JSON.parse(line);
                            if (j.message && j.message.content) {
                                botMsg.content += j.message.content;
                                updateLiveBubble();
                            }
                        } catch (e) { /* ignore */ }
                    }
                }
            }
        } catch (err) {
            if (!ac.signal.aborted) {
                const rawErr = err && err.message ? err.message : 'erreur moteur local';
                if (/abort/i.test(rawErr)) {
                    botMsg.content = botMsg.content || (
                        '⚠️ Le moteur IA du navigateur a manqué de mémoire vive sur cet onglet. ' +
                        'Ferme quelques onglets inutiles puis clique sur **Charger Mathias** dans **Paramètres → Mathias (IA)** (ou utilise **Ollama Local**).'
                    );
                } else {
                    botMsg.content = botMsg.content || ('⚠️ Impossible d’obtenir une réponse : ' + rawErr);
                }
            }
        } finally {
            delete botMsg.streaming;
            if (window.MathiasActions && typeof window.MathiasActions.processModelGeneratedSecretCommands === 'function') {
                window.MathiasActions.processModelGeneratedSecretCommands(botMsg.content, text, botMsg);
            }
            if (!botMsg.content.trim() && !botMsg.actionFlow) botMsg.content = '*(Réponse interrompue)*';
            rt.streaming = false;
            rt.chatAbort = null;
            thread.updatedAt = new Date().toISOString();
            saveState();
            refreshViews();
        }
    }

    function stopGeneration() {
        if (rt.chatAbort) {
            try { rt.chatAbort.abort(); } catch (e) { /* ignore */ }
        }
    }

    // ======================================================================
    // 4. RENDU PARAMÈTRES > MATHIAS (IA)
    // ======================================================================
    function buildSettingsInnerHtml() {
        const connected = isConnected();
        const curBrowser = getBrowserModel(state.browserModelId);
        const fileWarn = isFileProtocol() && state.mode === 'browser';

        const statusBadge = connected
            ? '<span class="mth-badge is-ok">● Mathias connecté</span>'
            : (rt.browserStatus === 'loading'
                ? '<span class="mth-badge is-warn">● Téléchargement en cours…</span>'
                : '<span class="mth-badge is-off">○ Non activé</span>');

        let modeBody = '';
        if (state.mode === 'browser') {
            const cards = BROWSER_MODELS.map(m => {
                const sel = m.id === state.browserModelId;
                const cached = state.cachedBrowserModels.includes(m.id);
                const loaded = rt.loadedBrowserModelId === m.id && rt.browserStatus === 'ready';
                return `
                    <button type="button" class="mth-model-card ${sel ? 'is-selected' : ''}" onclick="MathiasAI.selectBrowserModel('${m.id}')">
                        <div class="mth-mc-top">
                            <strong>${esc(m.name)}</strong>
                            <span class="mth-mc-size">${esc(m.sizeLabel)}</span>
                        </div>
                        <div class="mth-mc-tags">
                            <span class="mth-mc-tag">${esc(m.badge)}</span>
                            ${loaded ? '<span class="mth-mc-tag is-live">Actif en mémoire</span>' : (cached ? '<span class="mth-mc-tag is-cached">En cache local</span>' : '')}
                        </div>
                        <p class="mth-mc-desc">${esc(m.desc)}</p>
                    </button>
                `;
            }).join('');

            const isThisLoaded = rt.loadedBrowserModelId === curBrowser.id && rt.browserStatus === 'ready';
            const isThisCached = state.cachedBrowserModels.includes(curBrowser.id);

            modeBody = `
                ${fileWarn ? `
                    <div class="mth-alert is-warn">
                        <strong>Ouverture locale détectée (<code>file:///</code>)</strong>
                        <span>Pour activer l’IA 100 % navigateur sans rien installer, ouvre l’agenda via une adresse web (<code>https://</code> sur Netlify / GitHub Pages ou serveur <code>localhost</code>). Sinon, tu peux basculer sur le mode <b>Ollama Local</b> à droite.</span>
                    </div>
                ` : ''}
                <div class="mth-models-grid">${cards}</div>
                ${rt.browserStatus === 'loading' ? `
                    <div class="mth-progress-box">
                        <div class="mth-progress-head">
                            <span id="mathiasProgressText">${esc(rt.browserBytesText || 'Préparation…')}</span>
                            <button type="button" class="mth-btn-ghost" onclick="MathiasAI.cancelDownload()">Annuler</button>
                        </div>
                        <div class="mth-progress-track"><div id="mathiasProgressFill" class="mth-progress-fill" style="width:${rt.browserPct}%"></div></div>
                    </div>
                ` : ''}
                ${rt.browserError ? `<div class="mth-alert is-err">${esc(rt.browserError)}</div>` : ''}
                <div class="mth-actions-row">
                    <button type="button" class="mth-btn-primary" ${rt.browserStatus === 'loading' ? 'disabled' : ''} onclick="MathiasAI.activateBrowserModel()">
                        ${isThisLoaded ? '✓ Mathias actif (' + esc(curBrowser.name) + ')' : (isThisCached ? '⚡ Charger Mathias depuis le cache local' : '⬇ Télécharger & activer Mathias (' + esc(curBrowser.sizeLabel) + ')')}
                    </button>
                    ${connected ? `<button type="button" class="mth-btn-ok" onclick="MathiasAI.openChat()">Ouvrir le chat avec Mathias →</button>` : ''}
                    ${state.cachedBrowserModels.length > 0 ? `<button type="button" class="mth-btn-ghost" onclick="MathiasAI.clearCache()">Vider le cache modèle</button>` : ''}
                </div>
            `;
        } else {
            const installedOpts = rt.ollamaModels.length
                ? rt.ollamaModels.map(m => `<option value="${esc(m)}" ${m === state.ollamaModel ? 'selected' : ''}>${esc(m)}</option>`).join('')
                : `<option value="${esc(state.ollamaModel)}">${esc(state.ollamaModel)} (non détecté)</option>`;

            const presetCards = OLLAMA_PRESETS.map(p => {
                const has = rt.ollamaModels.some(m => m === p.id || m.startsWith(p.id + ':'));
                return `
                    <div class="mth-ollama-row">
                        <div>
                            <strong>${esc(p.name)}</strong> <span class="mth-muted">(${esc(p.size)})</span>
                            <div class="mth-muted">${esc(p.desc)}</div>
                        </div>
                        ${has
                            ? `<button type="button" class="mth-btn-ghost" onclick="MathiasAI.selectOllamaModel('${esc(p.id)}')">Utiliser</button>`
                            : `<button type="button" class="mth-btn-ghost" ${rt.ollamaStatus !== 'online' || rt.ollamaPull ? 'disabled' : ''} onclick="MathiasAI.pullOllama('${esc(p.id)}')">Installer</button>`}
                    </div>
                `;
            }).join('');

            modeBody = `
                <div class="mth-ollama-bar">
                    <label class="mth-field">
                        <span>Adresse locale Ollama</span>
                        <input type="text" class="mth-input" value="${esc(state.ollamaEndpoint)}" onchange="MathiasAI.setOllamaEndpoint(this.value)">
                    </label>
                    <label class="mth-field">
                        <span>Modèle actif</span>
                        <select class="mth-input" onchange="MathiasAI.selectOllamaModel(this.value)">${modelOpts}</select>
                    </label>
                    <button type="button" class="mth-btn-primary" onclick="MathiasAI.testOllama()">Tester connexion</button>
                </div>
                ${rt.ollamaPull ? `
                    <div class="mth-progress-box">
                        <div class="mth-progress-head"><span>Téléchargement Ollama : ${esc(rt.ollamaPull.model)} (${rt.ollamaPull.pct}%)</span></div>
                        <div class="mth-progress-track"><div class="mth-progress-fill" style="width:${rt.ollamaPull.pct}%"></div></div>
                    </div>
                ` : ""}
                <div class="mth-ollama-list">${presetCards}</div>
            `;
        }

        return `
            <div class="mth-set-wrap">
                <div class="mth-set-hero">
                    <div class="mth-set-hero-left">
                        <span class="mth-avatar-lg">${ROBOT_SVG_18}</span>
                        <div>
                            <div class="mth-set-title-row">
                                <h2>Mathias — Assistant IA local illimité</h2>
                                ${statusBadge}
                            </div>
                            <p>100 % gratuit, illimité à vie, sans compte ni quota. Une fois activé ici, discute avec Mathias dans <b>Services d’IA → Intégration d’IA</b>.</p>
                        </div>
                    </div>
                </div>

                <div class="mth-mode-switch" role="tablist">
                    <button type="button" class="mth-mode-btn ${state.mode === 'browser' ? 'is-active' : ''}" onclick="MathiasAI.setMode('browser')">
                        <strong>⚡ IA Intégrée Navigateur</strong>
                        <span>Recommandé · 0 installation · 0 alerte Windows · PC léger OK</span>
                    </button>
                    <button type="button" class="mth-mode-btn ${state.mode === 'ollama' ? 'is-active' : ''}" onclick="MathiasAI.setMode('ollama')">
                        <strong>🖥 Ollama Local (Mode Pro)</strong>
                        <span>Pour PC puissants · Modèles 3B à 8B en local sur le PC</span>
                    </button>
                </div>

                <div class="mth-panel">
                    ${modeBody}
                </div>

                <div class="mth-panel mth-persona-panel">
                    <div class="mth-persona-head">
                        <label class="mth-switch-row">
                            <input type="checkbox" ${state.useAgendaContext ? 'checked' : ''} onchange="MathiasAI.toggleAgendaContext(this.checked)">
                            <span>Cerveau omniscient : lire tout mon Agenda, Cockpit, Notes et Projets / Workflows</span>
                        </label>
                    </div>
                    <div class="mth-coach-grid">
                        <label class="mth-field">
                            <span>Style de coaching & motivation</span>
                            <select class="mth-input" onchange="MathiasAI.setCoachStyle(this.value)">
                                ${Object.keys(COACH_STYLES).map(k => `<option value="${k}" ${state.coachStyle === k ? 'selected' : ''}>${esc(COACH_STYLES[k].label)}</option>`).join('')}
                            </select>
                        </label>
                        <label class="mth-field">
                            <span>Mon grand objectif / ce qui me motive</span>
                            <input type="text" class="mth-input" value="${esc(state.userGoal || '')}" onchange="MathiasAI.setUserGoal(this.value)" placeholder="Ex : Lancer mon business et garder une discipline quotidienne">
                        </label>
                    </div>
                    <label class="mth-field">
                        <span>Instructions système de Mathias</span>
                        <textarea class="mth-input mth-textarea" rows="3" onchange="MathiasAI.setSystemPrompt(this.value)">${esc(state.systemPrompt)}</textarea>
                    </label>
                </div>
            </div>
        `;
    }

    function renderSettingsHtml() {
        return `<div id="mathiasSettingsRoot" class="mth-root">${buildSettingsInnerHtml()}</div>`;
    }

    function mountSettings() {
        if (state.mode === 'ollama') checkOllama(true);
    }

    // ======================================================================
    // 5. RENDU SERVICES D'IA > INTÉGRATION D'IA (CHAT ILLIMITÉ MATHIAS)
    // ======================================================================
    function buildChatInnerHtml() {
        const ready = isConnected();
        const cachedWake = !ready && hasCachedSelectedBrowserModel();

        if (!ready && !getActiveThread().messages.length) {
            const curM = getBrowserModel(state.browserModelId);
            return `
                <div class="mth-gate">
                    <div class="mth-gate-card">
                        <span class="mth-avatar-xl">${ROBOT_SVG_18}</span>
                        <h2>Parle avec Mathias en illimité</h2>
                        <p>
                            Mathias est ton assistant IA local 100 % gratuit, privé et sans aucun quota.
                            ${cachedWake
                                ? `Ton modèle <b>${esc(curM.name)}</b> est déjà enregistré dans le cache local : réveille-le en 1 clic sans rien retélécharger.`
                                : `Active-le en 1 clic depuis <b>Paramètres → Mathias (IA)</b> (fonctionne même sur un PC peu puissant).`}
                        </p>
                        ${rt.browserStatus === 'loading' ? `
                            <div class="mth-progress-box" style="width:100%;max-width:440px;">
                                <div class="mth-progress-head">
                                    <span id="mathiasProgressText">${esc(rt.browserBytesText || 'Chargement…')}</span>
                                    <button type="button" class="mth-btn-ghost" onclick="MathiasAI.cancelDownload()">Annuler</button>
                                </div>
                                <div class="mth-progress-track"><div id="mathiasProgressFill" class="mth-progress-fill" style="width:${rt.browserPct}%"></div></div>
                            </div>
                        ` : `
                            <div class="mth-gate-actions">
                                ${cachedWake
                                    ? `<button type="button" class="mth-btn-primary" onclick="MathiasAI.activateBrowserModel()">⚡ Réveiller Mathias (${esc(curM.name)})</button><button type="button" class="mth-btn-ghost" onclick="MathiasAI.openSettings()">Paramètres IA</button>`
                                    : `<button type="button" class="mth-btn-primary" onclick="MathiasAI.openSettings()">⚙ Activer Mathias dans Paramètres</button>`}
                            </div>
                        `}
                        ${rt.browserError ? `<div class="mth-alert is-err" style="max-width:480px;">${esc(rt.browserError)}</div>` : ''}
                    </div>
                </div>
            `;
        }

        const thread = getActiveThread();
        const activeModelLabel = state.mode === 'browser'
            ? getBrowserModel(rt.loadedBrowserModelId || state.browserModelId).name + ' · Navigateur'
            : state.ollamaModel + ' · Ollama';

        const threadsHtml = state.threads.map(t => {
            const act = t.id === thread.id;
            return `
                <div class="mth-thread-item ${act ? 'is-active' : ''}" onclick="MathiasAI.selectThread('${esc(t.id)}')">
                    <span class="mth-thread-title">${esc(t.title || 'Discussion')}</span>
                    ${state.threads.length > 1 ? `<button type="button" class="mth-thread-del" title="Supprimer" onclick="event.stopPropagation(); MathiasAI.deleteThread('${esc(t.id)}')">×</button>` : ''}
                </div>
            `;
        }).join('');

        let msgsHtml = '';
        if (!thread.messages.length) {
            msgsHtml = `
                <div class="mth-empty-chat">
                    <span class="mth-avatar-lg">${ROBOT_SVG_18}</span>
                    <h3>Salut, je suis Mathias.</h3>
                    <p>Pose-moi n’importe quelle question ou demande-moi de t’aider sur ta journée, tes projets ou tes idées.</p>
                    <div class="mth-starters">
                        <button type="button" class="mth-starter" onclick="MathiasAI.send('Fais un point rapide et concret sur ma journée.')">Bilan de ma journée</button>
                        <button type="button" class="mth-starter" onclick="MathiasAI.send('Aide-moi à prioriser mes 3 actions les plus importantes aujourd’hui.')">Prioriser mes 3 actions</button>
                        <button type="button" class="mth-starter" onclick="MathiasAI.send('Propose-moi un plan simple en 4 étapes pour avancer sur mon projet principal.')">Plan d’action projet</button>
                        <button type="button" class="mth-starter" onclick="MathiasAI.send('Donne-moi 3 idées pour gagner 1 heure de concentration aujourd’hui.')">Gagner 1 h de focus</button>
                    </div>
                </div>
            `;
        } else {
            msgsHtml = thread.messages.map(m => {
                const isUser = m.role === 'user';
                const liveAttr = m.streaming ? ' id="mathiasLiveStream"' : '';
                const bubbleCls = m.streaming ? 'mth-msg-bubble mth-live-stream' : 'mth-msg-bubble';
                return `
                    <div class="mth-msg ${isUser ? 'is-user' : 'is-bot'}">
                        ${isUser ? '' : `<span class="mth-msg-ava">${ROBOT_SVG_18}</span>`}
                        <div class="mth-msg-body">
                            <div class="mth-msg-who">${isUser ? 'Toi' : 'Mathias'}</div>
                            <div class="${bubbleCls}"${liveAttr}>${isUser ? esc(m.content).replace(/\n/g, '<br>') : (renderMd(m.content) + (m.streaming ? '<span class="mth-cursor"></span>' : ''))}</div>
                            ${!isUser && !m.streaming && window.MathiasActions ? window.MathiasActions.renderInteractiveFlowCardHtml(m) : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        return `
            <div class="mth-chat-shell">
                <aside class="mth-chat-side">
                    <button type="button" class="mth-new-chat-btn" onclick="MathiasAI.newThread()">+ Nouvelle discussion</button>
                    <div class="mth-thread-list">${threadsHtml}</div>
                </aside>
                <section class="mth-chat-main">
                    <header class="mth-chat-head">
                        <div class="mth-chat-ident">
                            <span class="mth-avatar-sm">${ROBOT_SVG_18}</span>
                            <div>
                                <strong>Mathias</strong>
                                <span class="mth-chat-model"><i class="mth-dot-on"></i>${esc(activeModelLabel)} · Illimité</span>
                            </div>
                        </div>
                        <div class="mth-chat-tools">
                            <label class="mth-ctx-chip" title="Injecter automatiquement le résumé de ton agenda dans les réponses de Mathias">
                                <input type="checkbox" ${state.useAgendaContext ? 'checked' : ''} onchange="MathiasAI.toggleAgendaContext(this.checked)">
                                <span>Contexte Agenda</span>
                            </label>
                            <button type="button" class="mth-btn-ghost" onclick="MathiasAI.openSettings()" title="Paramètres de Mathias">⚙ Paramètres</button>
                        </div>
                    </header>
                    <div id="mathiasMessagesScroll" class="mth-chat-scroll">${msgsHtml}</div>
                    <footer class="mth-chat-foot">
                        <div class="mth-composer">
                            <textarea id="mathiasInput" class="mth-composer-in" rows="1" placeholder="Écris à Mathias… (Entrée pour envoyer)"
                                onkeydown="MathiasAI.onInputKey(event)" oninput="MathiasAI.autoGrow(this)"></textarea>
                            ${rt.streaming
                                ? `<button type="button" class="mth-send-btn is-stop" onclick="MathiasAI.stop()">■ Arrêter</button>`
                                : `<button type="button" class="mth-send-btn" onclick="MathiasAI.send()">Envoyer</button>`}
                        </div>
                    </footer>
                </section>
            </div>
        `;
    }

    function buildSidebarChatHtml() {
        const connected = isConnected();
        const cachedWake = !connected && hasCachedSelectedBrowserModel();
        const thread = getActiveThread();
        const activeModelLabel = state.mode === 'browser'
            ? getBrowserModel(state.browserModelId).name
            : (state.ollamaModel || 'Ollama');

        const statusBanner = !connected
            ? (rt.browserStatus === 'loading'
                ? `<div class="mth-sb-banner">
                        <div class="mth-sb-banner-txt">⏳ Chargement… ${rt.browserPct}%</div>
                        <div class="mth-progress-track" style="height:4px;margin-top:5px;"><div class="mth-progress-fill" style="width:${rt.browserPct}%"></div></div>
                   </div>`
                : `<div class="mth-sb-banner">
                        <div class="mth-sb-banner-txt">${cachedWake ? 'Modèle prêt en cache local' : 'IA locale non activée'}</div>
                        <button type="button" class="mth-sb-activate-btn" onclick="${cachedWake ? 'MathiasAI.activateBrowserModel()' : 'MathiasAI.openSettings()'}">
                            ${cachedWake ? '▶ Réveiller Mathias' : '⚙ Activer Mathias'}
                        </button>
                   </div>`)
            : '';

        let msgsHtml = '';
        if (!thread.messages.length) {
            msgsHtml = `
                <div class="mth-sb-empty">
                    <div class="mth-sb-empty-icon">${ROBOT_SVG_18}</div>
                    <div class="mth-sb-empty-title">Mathias · Coach & Studio IA</div>
                    <div class="mth-sb-empty-sub">Je lis tout ton Agenda, ton Cockpit, tes Notes et tes Projets pour te guider et te motiver.</div>
                    <div class="mth-sb-chips">
                        <button type="button" class="mth-sb-chip" onclick="MathiasAI.runScript('briefing')">🔥 Briefing & Boost du jour</button>
                        <button type="button" class="mth-sb-chip" onclick="MathiasAI.runScript('slice')">✂️ Découper un gros objectif</button>
                        <button type="button" class="mth-sb-chip" onclick="MathiasAI.runScript('unblock')">🎯 Débloquer un projet</button>
                        <button type="button" class="mth-sb-chip" onclick="MathiasAI.runScript('board')">🧩 Générer un tableau de projet</button>
                    </div>
                </div>
            `;
        } else {
            msgsHtml = thread.messages.map(m => {
                const isUser = m.role === 'user';
                const cls = m.streaming ? 'mth-sb-msg-body mth-live-stream' : 'mth-sb-msg-body';
                return `
                    <div class="mth-sb-msg ${isUser ? 'is-user' : 'is-bot'}">
                        <div class="mth-sb-msg-who">${isUser ? 'Toi' : 'Mathias'}</div>
                        <div class="${cls}">${isUser ? esc(m.content).replace(/\n/g, '<br>') : renderMd(m.content)}${m.streaming ? '<span class="mth-cursor"></span>' : ''}</div>
                        ${!isUser && !m.streaming && window.MathiasActions ? window.MathiasActions.renderInteractiveFlowCardHtml(m) : ''}
                    </div>
                `;
            }).join('');
        }

        return `
            <div class="mth-sb-head">
                <button type="button" class="mth-sb-back-btn" onclick="MathiasAI.closeSidebar()" title="Réduire et revenir aux catégories de gauche">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                </button>
                <div class="mth-sb-ident">
                    <span class="mth-sb-avatar">${ROBOT_SVG_18}</span>
                    <div class="mth-sb-title-col">
                        <span class="mth-sb-name">Mathias</span>
                        <span class="mth-sb-status"><i class="${connected ? 'mth-dot-on' : 'mth-dot-off'}"></i>${connected ? esc(activeModelLabel) : 'En veille'}</span>
                    </div>
                </div>
                <div class="mth-sb-actions">
                    <button type="button" class="mth-sb-icon-btn" onclick="MathiasAI.newThread()" title="Nouvelle discussion">+</button>
                    <button type="button" class="mth-sb-icon-btn" onclick="MathiasAI.openSettings()" title="Paramètres de Mathias">⚙</button>
                </div>
            </div>
            ${statusBanner}
            <div id="mathiasSidebarMessagesScroll" class="mth-sb-scroll">${msgsHtml}</div>
            <div class="mth-sb-foot">
                <div class="mth-sb-quickbar">
                    <button type="button" class="mth-sb-qbtn" onclick="MathiasAI.runScript('briefing')" title="Briefing motivant du jour">🔥 Boost</button>
                    <button type="button" class="mth-sb-qbtn" onclick="MathiasAI.runScript('slice')" title="Découper un gros objectif en micro-étapes (Agenda + Note)">✂️ Découpe</button>
                    <button type="button" class="mth-sb-qbtn" onclick="MathiasAI.runScript('unblock')" title="Débloquer le projet actif">🎯 Projet</button>
                    <button type="button" class="mth-sb-qbtn" onclick="MathiasAI.runScript('board')" title="Générer un tableau de projet IA">🧩 Plan</button>
                </div>
                <div class="mth-sb-composer">
                    <textarea id="mathiasSidebarInput" class="mth-sb-input" rows="1" placeholder="Écris à Mathias…"
                        onkeydown="MathiasAI.onSidebarInputKey(event)" oninput="MathiasAI.autoGrow(this)"></textarea>
                    ${rt.streaming
                        ? `<button type="button" class="mth-sb-send is-stop" onclick="MathiasAI.stop()" title="Arrêter">■</button>`
                        : `<button type="button" class="mth-sb-send" onclick="MathiasAI.sendFromSidebar()" title="Envoyer">➤</button>`}
                </div>
            </div>
        `;
    }

    function openSidebarChat() {
        const aside = document.getElementById('sidebarLeft');
        const panel = document.getElementById('mathiasSidebarPanel');
        if (!aside || !panel) return;
        aside.classList.add('mathias-sidebar-open');
        panel.setAttribute('aria-hidden', 'false');
        panel.innerHTML = buildSidebarChatHtml();
        scrollChatToBottom();
        if (state.mode === 'ollama' && rt.ollamaStatus !== 'online') {
            checkOllama(true);
        }
        setTimeout(() => {
            const inp = document.getElementById('mathiasSidebarInput');
            if (inp) { try { inp.focus(); } catch (e) {} }
        }, 60);
    }

    function closeSidebarChat() {
        const aside = document.getElementById('sidebarLeft');
        const panel = document.getElementById('mathiasSidebarPanel');
        if (!aside || !panel) return;
        aside.classList.remove('mathias-sidebar-open');
        panel.setAttribute('aria-hidden', 'true');
    }

    function renderChatHtml() {
        return `<div id="mathiasChatRoot" class="mth-root mth-root-chat">${buildChatInnerHtml()}</div>`;
    }

    function mountChat() {
        if (state.mode === 'ollama' && rt.ollamaStatus !== 'online') {
            checkOllama(true);
        }
        scrollChatToBottom();
    }

    // ======================================================================
    // 6. ACTIONS PUBLIQUES
    // ======================================================================
    window.MathiasAI = {
        renderSettingsHtml: renderSettingsHtml,
        mountSettings: mountSettings,
        renderChatHtml: renderChatHtml,
        mountChat: mountChat,
        isConnected: isConnected,

        setMode: function (mode) {
            state.mode = mode === 'ollama' ? 'ollama' : 'browser';
            saveState();
            if (state.mode === 'ollama') checkOllama(true);
            refreshViews();
        },
        selectBrowserModel: function (id) {
            state.browserModelId = id;
            saveState();
            refreshViews();
        },
        activateBrowserModel: function () {
            loadBrowserModel(state.browserModelId);
        },
        cancelDownload: cancelBrowserDownload,
        clearCache: clearBrowserCache,

        checkOllama: checkOllama,
        setOllamaEndpoint: function (val) {
            state.ollamaEndpoint = String(val || DEFAULT_OLLAMA_URL).trim() || DEFAULT_OLLAMA_URL;
            saveState();
            checkOllama(true);
        },
        selectOllamaModel: function (m) {
            state.ollamaModel = m;
            saveState();
            refreshViews();
        },
        pullOllama: pullOllamaModel,
        downloadOllamaBat: downloadOllamaBat,

        completeOnce: completeOnce,
        setCoachStyle: function (v) {
            state.coachStyle = COACH_STYLES[v] ? v : 'energizing';
            saveState();
            toast('Style de coaching mis à jour.', 'success');
        },
        setUserGoal: function (v) {
            state.userGoal = String(v || '').trim().slice(0, 260);
            saveState();
            toast('Objectif personnel enregistré pour Mathias.', 'success');
        },
        runScript: function (key) {
            if (key === 'board') {
                if (window.MathiasStudio && typeof window.MathiasStudio.openBoardGeneratorModal === 'function') {
                    window.MathiasStudio.openBoardGeneratorModal('');
                }
                return;
            }
            if (key === 'slice') {
                if (window.MathiasStudio && typeof window.MathiasStudio.openGoalSlicerModal === 'function') {
                    window.MathiasStudio.openGoalSlicerModal('');
                }
                return;
            }
            const prompts = {
                briefing: "Fais-moi un briefing court et très motivant de ma journée en analysant mes Victoires du Cockpit, mes créneaux de l'Agenda et mes Projets actifs. Donne-moi ma priorité n°1 et 1 action immédiate de 5 minutes pour lancer l'élan.",
                unblock: "Analyse mes Projets de Vie & Workflows en cours, identifie l'étape la plus importante à débloquer maintenant et donne-moi 3 micro-actions simples et motivantes pour avancer dès aujourd'hui.",
                evening: "Fais le bilan de ce que j'ai accompli et de ce qui reste aujourd'hui dans mon Cockpit et mon Agenda, félicite-moi sur mes avancées et propose-moi 3 Victoires Capitales concrètes pour demain."
            };
            if (prompts[key]) sendMessage(prompts[key]);
        },

        toggleAgendaContext: function (v) {
            state.useAgendaContext = !!v;
            saveState();
            refreshViews();
        },
        setSystemPrompt: function (v) {
            state.systemPrompt = String(v || '').trim() || DEFAULT_SYSTEM_PROMPT;
            saveState();
            toast('Instructions de Mathias enregistrées.', 'success');
        },

        openSettings: function () {
            if (typeof window.openProjectSettingsPage === 'function') {
                window.openProjectSettingsPage('ai');
            }
        },
        openChat: function () {
            if (typeof window.openAiServicesPage === 'function') {
                window.openAiServicesPage('integrations');
            }
        },

        newThread: function () {
            if (rt.streaming) stopGeneration();
            const t = {
                id: 'mchat-' + Date.now(),
                title: 'Nouvelle discussion',
                updatedAt: new Date().toISOString(),
                messages: []
            };
            state.threads.unshift(t);
            state.activeThreadId = t.id;
            saveState();
            refreshViews();
        },
        selectThread: function (id) {
            if (rt.streaming) stopGeneration();
            state.activeThreadId = id;
            saveState();
            refreshViews();
        },
        deleteThread: function (id) {
            if (state.threads.length <= 1) return;
            state.threads = state.threads.filter(t => t.id !== id);
            if (state.activeThreadId === id) state.activeThreadId = state.threads[0].id;
            saveState();
            refreshViews();
        },

        openSidebar: openSidebarChat,
        closeSidebar: closeSidebarChat,
        toggleSidebar: function () {
            const aside = document.getElementById('sidebarLeft');
            if (aside && aside.classList.contains('mathias-sidebar-open')) closeSidebarChat();
            else openSidebarChat();
        },
        sendFromSidebar: function () {
            sendMessage(undefined, 'mathiasSidebarInput');
        },
        onSidebarInputKey: function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(undefined, 'mathiasSidebarInput');
            }
        },

        send: sendMessage,
        stop: stopGeneration,
        onInputKey: function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        },
        autoGrow: function (el) {
            el.style.height = 'auto';
            el.style.height = Math.min(140, el.scrollHeight) + 'px';
        },
        checkRoutines: checkScheduledRoutines,
        _getActiveThreadInternal: getActiveThread,
        _saveAndRefreshInternal: function () {
            saveState();
            refreshViews();
            scrollChatToBottom();
        }
    };

    // Vérifie toutes les 10 secondes s'il est l'heure d'envoyer un résumé programmé
    setTimeout(checkScheduledRoutines, 1500);
    setInterval(checkScheduledRoutines, 10000);
})();