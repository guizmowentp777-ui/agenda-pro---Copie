// ==========================================================================
// MY REALITY · ASSISTANT IA OLLAMA LOCAL
// Synchronisé en continu entre le mini-chat (colonne gauche sous Analytics)
// et l'espace principal (partie droite #tab-chatbot)
// ==========================================================================

(function () {
    const CB_STORAGE_KEY = 'my_reality_ollama_chat_v1';
    const CB_DEFAULT_ENDPOINT = 'http://127.0.0.1:11434';
    const CB_DEFAULT_SYSTEM = `Tu es l'Assistant IA personnel de My Reality (Life OS). Tu es brillant, structuré, bienveillant, direct et orienté action. Tu réponds en français clair et concis. Quand le contexte de l'agenda de l'utilisateur est fourni, tu t'appuies dessus pour donner des conseils concrets et personnalisés.`;

    const CB_RECOMMENDED_MODELS = [
        { id: 'llama3.2:3b', name: 'Llama 3.2 (3B)', size: '~2,0 Go', desc: 'Ultra rapide, idéal pour tous les PC' },
        { id: 'mistral', name: 'Mistral (7B)', size: '~4,1 Go', desc: 'Excellent en français & rédaction' },
        { id: 'qwen2.5:7b', name: 'Qwen 2.5 (7B)', size: '~4,7 Go', desc: 'Très intelligent, logique & planification' },
        { id: 'gemma3:4b', name: 'Gemma 3 (4B)', size: '~3,3 Go', desc: 'Moderne, fluide et équilibré' },
        { id: 'deepseek-r1:8b', name: 'DeepSeek R1 (8B)', size: '~4,9 Go', desc: 'Raisonnement stratégique avancé' }
    ];

    let cbState = loadCbState();
    let cbOllamaStatus = 'offline'; // 'offline' | 'checking' | 'online'
    let cbInstalledModels = [];
    let cbIsStreaming = false;
    let cbAbortController = null;
    let cbPullInProgress = null; // { model, status, pct }
    let cbLastCheckError = '';

    function defaultCbState() {
        const firstId = 'chat-' + Date.now();
        return {
            endpoint: CB_DEFAULT_ENDPOINT,
            model: 'llama3.2:3b',
            useAgendaContext: true,
            sidebarDocked: false,
            temperature: 0.7,
            systemPrompt: CB_DEFAULT_SYSTEM,
            activeThreadId: firstId,
            threads: [
                {
                    id: firstId,
                    title: 'Nouvelle discussion',
                    updatedAt: new Date().toISOString(),
                    messages: []
                }
            ]
        };
    }

    function loadCbState() {
        try {
            const raw = localStorage.getItem(CB_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.threads) && parsed.threads.length > 0) {
                    return Object.assign(defaultCbState(), parsed);
                }
            }
        } catch (e) {
            console.warn('Chatbot state load note:', e);
        }
        return defaultCbState();
    }

    function saveCbState() {
        try {
            localStorage.setItem(CB_STORAGE_KEY, JSON.stringify(cbState));
        } catch (e) {
            console.warn('Chatbot state save note:', e);
        }
    }

    function getActiveThread() {
        let t = cbState.threads.find(x => x.id === cbState.activeThreadId);
        if (!t) {
            if (cbState.threads.length === 0) {
                t = { id: 'chat-' + Date.now(), title: 'Nouvelle discussion', updatedAt: new Date().toISOString(), messages: [] };
                cbState.threads.unshift(t);
            } else {
                t = cbState.threads[0];
            }
            cbState.activeThreadId = t.id;
        }
        return t;
    }

    function esc(str) {
        if (typeof escapeHtml === 'function') return escapeHtml(str);
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Rendu Markdown sécurisé et léger
    function renderMarkdownSafe(text) {
        if (!text) return '';
        const codeBlocks = [];
        let safe = esc(text);

        // Extraire les blocs de code ```...```
        safe = safe.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
            const idx = codeBlocks.length;
            codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
            return `@@CODEBLOCK_${idx}@@`;
        });

        // Inline code
        safe = safe.replace(/`([^`\n]+)`/g, '<code>$1</code>');
        // Titres
        safe = safe.replace(/^### (.+)$/gm, '<h3>$1</h3>');
        safe = safe.replace(/^## (.+)$/gm, '<h2>$1</h2>');
        safe = safe.replace(/^# (.+)$/gm, '<h1>$1</h1>');
        // Liens Markdown [label](https://...)
        safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:underline;">$1</a>');
        // Gras & Italique
        safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        safe = safe.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

        // Listes à puces / numérotées
        const lines = safe.split('\n');
        let out = [];
        let inUl = false;
        let inOl = false;

        for (let i = 0; i < lines.length; i++) {
            const l = lines[i];
            const ulMatch = l.match(/^\s*[-*•]\s+(.+)$/);
            const olMatch = l.match(/^\s*\d+\.\s+(.+)$/);
            if (ulMatch) {
                if (inOl) { out.push('</ol>'); inOl = false; }
                if (!inUl) { out.push('<ul>'); inUl = true; }
                out.push(`<li>${ulMatch[1]}</li>`);
            } else if (olMatch) {
                if (inUl) { out.push('</ul>'); inUl = false; }
                if (!inOl) { out.push('<ol>'); inOl = true; }
                out.push(`<li>${olMatch[1]}</li>`);
            } else {
                if (inUl) { out.push('</ul>'); inUl = false; }
                if (inOl) { out.push('</ol>'); inOl = false; }
                if (/^<h[1-3]>/.test(l) || /^@@CODEBLOCK_\d+@@$/.test(l.trim())) {
                    out.push(l);
                } else if (/^\s*---+\s*$/.test(l)) {
                    out.push('<hr style="border:none;border-top:1px solid rgba(255,255,255,0.12);margin:10px 0;">');
                } else if (l.trim() === '') {
                    out.push('');
                } else {
                    out.push(`<p>${l}</p>`);
                }
            }
        }
        if (inUl) out.push('</ul>');
        if (inOl) out.push('</ol>');

        let html = out.join('\n');
        codeBlocks.forEach((blk, idx) => {
            html = html.replace(`@@CODEBLOCK_${idx}@@`, blk);
        });
        return html;
    }

    // Construit un résumé propre de l'Agenda / Projets / Habitudes pour Ollama
    function buildAgendaContextSummary() {
        if (typeof appData === 'undefined' || !appData) return '';
        const today = appData.currentDate || new Date().toISOString().slice(0, 10);
        const victories = (appData.ruleOfThree || []).map((v, i) => `  ${i + 1}. [${v.done ? 'FAIT' : 'À FAIRE'}] ${v.text}`).join('\n');
        const schedule = (appData.schedule || []).map(s => `  - ${s.time || ''} : ${s.title} [${s.done ? 'FAIT' : 'PRÉVU'}]`).join('\n');
        const habits = (appData.habits || []).map(h => `  - ${h.name} (${h.history && h.history[today] ? 'Fait aujourd\'hui' : 'Pas encore fait'}, série ${h.streak || 0}j)`).join('\n');
        const projects = (appData.projects || []).map(p => `  - ${p.title} (${p.progress || 0}%, échéance ${p.deadline || 'non définie'})`).join('\n');
        const notesCount = (appData.notes && appData.notes.pages) ? appData.notes.pages.length : 0;

        return [
            `[CONTEXTE TEMPS RÉEL DE L'AGENDA MY REALITY — Date : ${today}]`,
            victories ? `Victoires du jour :\n${victories}` : 'Victoires du jour : aucune définie',
            schedule ? `Créneaux du jour :\n${schedule}` : 'Créneaux du jour : aucun',
            habits ? `Habitudes :\n${habits}` : 'Habitudes : aucune',
            projects ? `Projets actifs :\n${projects}` : 'Projets actifs : aucun',
            `Nombre de pages de notes : ${notesCount}`
        ].join('\n\n');
    }

    // Réponse locale intelligente si Ollama est hors-ligne sur des questions Agenda
    function buildOfflineSmartReply(userText) {
        const lower = (userText || '').toLowerCase();
        const today = (typeof appData !== 'undefined' && appData && appData.currentDate) ? appData.currentDate : new Date().toISOString().slice(0, 10);

        if (typeof appData !== 'undefined' && appData && /(journée|bilan|aujourd|victoire|projet|habitude|agenda|créneau|discipline)/.test(lower)) {
            const vList = appData.ruleOfThree || [];
            const vDone = vList.filter(v => v.done).length;
            const sList = appData.schedule || [];
            const hList = appData.habits || [];
            const hDone = hList.filter(h => h.history && h.history[today]).length;
            const pList = appData.projects || [];

            let md = `### 📊 Aperçu en direct de votre Agenda (${today})\n\n`;
            md += `- **Victoires du jour :** ${vDone}/${vList.length} accomplies\n`;
            if (vList.length) {
                vList.forEach((v, i) => { md += `  - ${v.done ? '✅' : '⬜'} Victoire #${i + 1} : ${v.text}\n`; });
            }
            md += `- **Créneaux planifiés :** ${sList.length} créneau(x)\n`;
            sList.slice(0, 5).forEach(s => { md += `  - ${s.done ? '✅' : '⏰'} **${s.time || ''}** — ${s.title}\n`; });
            md += `- **Habitudes :** ${hDone}/${hList.length} validées aujourd'hui\n`;
            md += `- **Projets actifs :** ${pList.length}\n`;
            pList.slice(0, 4).forEach(p => { md += `  - 🚀 **${p.title}** (${p.progress || 0}%)\n`; });
            md += `\n---\n⚠️ *Ollama n'est pas encore démarré sur \`${cbState.endpoint}\`. Cliquez sur **📥 Installer / Modèles Ollama** en haut pour activer votre IA locale complète (gratuite et 100 % privée sur votre PC).*`;
            return md;
        }

        return `⚠️ **Ollama local n'est pas encore détecté** sur \`${cbState.endpoint}\`.\n\nPour activer le chatbot IA en local sur votre PC (100 % gratuit et hors-ligne) :\n1. Téléchargez et installez **Ollama** depuis [ollama.com/download](https://ollama.com/download) (ou cliquez sur **📥 Installer / Modèles Ollama** en haut).\n2. Double-cliquez sur \`INSTALLER_ET_ACTIVER_OLLAMA.bat\` dans le dossier de l'agenda pour autoriser la connexion locale automatiquement.\n3. Cliquez sur **↻ Tester / Actualiser** — vos modèles locaux apparaîtront aussitôt !`;
    }

    // ==========================================
    // CONNEXION & DÉTECTION OLLAMA LOCAL
    // ==========================================
    async function checkOllamaConnection(silent = false) {
        cbOllamaStatus = 'checking';
        cbLastCheckError = '';
        updateStatusIndicators();

        const baseUrl = (cbState.endpoint || CB_DEFAULT_ENDPOINT).replace(/\/+$/, '');
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 3000);
            const res = await fetch(`${baseUrl}/api/tags`, { method: 'GET', signal: ctrl.signal });
            clearTimeout(timer);

            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            cbInstalledModels = Array.isArray(data.models) ? data.models.map(m => m.name) : [];
            cbOllamaStatus = 'online';

            if (cbInstalledModels.length > 0 && !cbInstalledModels.includes(cbState.model)) {
                cbState.model = cbInstalledModels[0];
                saveCbState();
            }

            if (!silent && typeof showToast === 'function') {
                showToast(`✓ Ollama connecté (${cbInstalledModels.length} modèle(s) détecté(s))`, 'success');
            }
        } catch (err) {
            cbOllamaStatus = 'offline';
            cbInstalledModels = [];
            cbLastCheckError = (err && err.name === 'AbortError')
                ? 'Délai dépassé (Ollama non démarré)'
                : 'Connexion refusée ou CORS bloqué (lancez INSTALLER_ET_ACTIVER_OLLAMA.bat)';
            if (!silent && typeof showToast === 'function') {
                showToast(`Ollama non détecté sur ${baseUrl}`, 'info');
            }
        }

        updateStatusIndicators();
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
        renderOllamaSetupModalBody();
    }

    function updateStatusIndicators() {
        const dots = document.querySelectorAll('.cb-status-dot');
        dots.forEach(dot => {
            dot.classList.remove('online', 'checking');
            if (cbOllamaStatus === 'online') dot.classList.add('online');
            else if (cbOllamaStatus === 'checking') dot.classList.add('checking');
        });

        const dockModel = document.getElementById('cbDockModelLabel');
        if (dockModel) {
            dockModel.textContent = cbOllamaStatus === 'online'
                ? `Ollama · ${cbState.model}`
                : 'Ollama · Hors-ligne';
        }
    }

    // ==========================================
    // ENVOI & STREAMING OLLAMA (/api/chat)
    // ==========================================
    async function sendChatMessage(rawText, source) {
        const text = String(rawText || '').trim();
        if (!text) return;

        if (cbIsStreaming) {
            stopChatGeneration();
            return;
        }

        const thread = getActiveThread();
        const nowTime = new Date().toTimeString().slice(0, 5);

        // Titrer la discussion au 1er message
        if (thread.messages.length === 0) {
            thread.title = text.length > 34 ? text.slice(0, 34) + '…' : text;
        }

        thread.messages.push({ role: 'user', content: text, time: nowTime });
        thread.updatedAt = new Date().toISOString();

        // Vider les champs de saisie (dock gauche et page droite)
        const mainInput = document.getElementById('cbMainInput');
        const dockInput = document.getElementById('cbDockInput');
        if (mainInput) { mainInput.value = ''; mainInput.style.height = 'auto'; }
        if (dockInput) { dockInput.value = ''; }

        // Ajouter une bulle assistant prête pour le streaming
        const assistantMsg = {
            role: 'assistant',
            content: '',
            time: nowTime,
            model: cbOllamaStatus === 'online' ? cbState.model : 'Assistant local'
        };
        thread.messages.push(assistantMsg);
        saveCbState();

        cbIsStreaming = true;
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
        scrollChatViewsToBottom();

        // Vérification rapide si hors-ligne
        if (cbOllamaStatus !== 'online') {
            await checkOllamaConnection(true);
        }

        if (cbOllamaStatus !== 'online') {
            assistantMsg.content = buildOfflineSmartReply(text);
            assistantMsg.model = 'Mode hors-ligne';
            cbIsStreaming = false;
            saveCbState();
            renderSidebarChatDock();
            if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
                renderChatbotMainPage();
            }
            scrollChatViewsToBottom();
            return;
        }

        const baseUrl = (cbState.endpoint || CB_DEFAULT_ENDPOINT).replace(/\/+$/, '');
        const systemParts = [cbState.systemPrompt || CB_DEFAULT_SYSTEM];
        if (cbState.useAgendaContext) {
            const ctx = buildAgendaContextSummary();
            if (ctx) systemParts.push(ctx);
        }

        const apiMessages = [
            { role: 'system', content: systemParts.join('\n\n') },
            ...thread.messages.slice(0, -1).map(m => ({ role: m.role, content: m.content }))
        ];

        cbAbortController = new AbortController();
        assistantMsg.model = cbState.model;

        try {
            const response = await fetch(`${baseUrl}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: cbAbortController.signal,
                body: JSON.stringify({
                    model: cbState.model,
                    messages: apiMessages,
                    stream: true,
                    options: { temperature: Number(cbState.temperature) || 0.7 }
                })
            });

            if (!response.ok) {
                const errTxt = await response.text().catch(() => '');
                throw new Error(`Erreur Ollama (${response.status}) : ${errTxt || 'vérifiez que le modèle est bien téléchargé.'}`);
            }

            if (response.body && typeof response.body.getReader === 'function') {
                const reader = response.body.getReader();
                const decoder = new TextDecoder('utf-8');
                let buffer = '';
                let lastPaint = 0;

                while (true) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';

                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed) continue;
                        try {
                            const chunk = JSON.parse(trimmed);
                            if (chunk.message && chunk.message.content) {
                                assistantMsg.content += chunk.message.content;
                            }
                            if (chunk.error) {
                                throw new Error(chunk.error);
                            }
                        } catch (parseErr) {
                            if (parseErr instanceof SyntaxError) continue;
                            throw parseErr;
                        }
                    }

                    const now = performance.now();
                    if (now - lastPaint > 45) {
                        lastPaint = now;
                        updateStreamingBubbleDom(assistantMsg.content);
                    }
                }
            } else {
                const data = await response.json();
                assistantMsg.content = (data.message && data.message.content) || data.response || '';
            }

            if (!assistantMsg.content.trim()) {
                assistantMsg.content = '*(Réponse vide reçue d\'Ollama)*';
            }
        } catch (err) {
            if (err && err.name === 'AbortError') {
                assistantMsg.content += '\n\n*(Génération interrompue)*';
            } else {
                assistantMsg.content = `❌ **Impossible de joindre Ollama (${esc(cbState.model)})**\n\nDétail : \`${err.message || err}\`\n\nVérifiez qu'Ollama est lancé et que ce modèle est installé dans **📥 Installer / Modèles Ollama**.`;
            }
        } finally {
            cbIsStreaming = false;
            cbAbortController = null;
            thread.updatedAt = new Date().toISOString();
            saveCbState();
            renderSidebarChatDock();
            if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
                renderChatbotMainPage();
            }
            scrollChatViewsToBottom();
        }
    }

    function updateStreamingBubbleDom(content) {
        const html = renderMarkdownSafe(content || '...');
        const mainLive = document.getElementById('cbMainLiveBubble');
        if (mainLive) mainLive.innerHTML = html;
        const dockLive = document.getElementById('cbDockLiveBubble');
        if (dockLive) dockLive.innerHTML = html;
        scrollChatViewsToBottom();
        // S'assurer que le mini-chat entier (avec sa barre d'envoi) est bien visible dans la colonne de gauche
        const sbBody = dock.closest('.sidebar-body');
        if (sbBody) {
            sbBody.scrollTop = sbBody.scrollHeight;
        }
    }

    function scrollChatViewsToBottom() {
        const mainScroll = document.getElementById('cbMessagesScroll');
        if (mainScroll) mainScroll.scrollTop = mainScroll.scrollHeight;
        const dockScroll = document.getElementById('cbDockMessages');
        if (dockScroll) dockScroll.scrollTop = dockScroll.scrollHeight;
    }

    function stopChatGeneration() {
        if (cbAbortController) {
            cbAbortController.abort();
            cbAbortController = null;
        }
        cbIsStreaming = false;
    }

    // ==========================================
    // TÉLÉCHARGEMENT D'UN MODÈLE OLLAMA (/api/pull)
    // ==========================================
    async function pullOllamaModel(modelName) {
        const name = String(modelName || '').trim();
        if (!name) return;
        if (cbPullInProgress) {
            if (typeof showToast === 'function') showToast('Un téléchargement de modèle est déjà en cours.', 'info');
            return;
        }

        const baseUrl = (cbState.endpoint || CB_DEFAULT_ENDPOINT).replace(/\/+$/, '');
        cbPullInProgress = { model: name, status: 'Connexion à Ollama...', pct: 2 };
        renderOllamaSetupModalBody();

        try {
            const res = await fetch(`${baseUrl}/api/pull`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name, stream: true })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const reader = res.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const obj = JSON.parse(line);
                        if (obj.error) throw new Error(obj.error);
                        const pct = (obj.total && obj.completed)
                            ? Math.min(100, Math.round((obj.completed / obj.total) * 100))
                            : cbPullInProgress.pct;
                        cbPullInProgress = { model: name, status: obj.status || 'Téléchargement...', pct };
                        updatePullProgressDom();
                    } catch (e) {
                        if (!(e instanceof SyntaxError)) throw e;
                    }
                }
            }

            cbState.model = name;
            saveCbState();
            cbPullInProgress = null;
            await checkOllamaConnection(true);
            if (typeof showToast === 'function') showToast(`✓ Modèle "${name}" prêt dans Ollama !`, 'success');
        } catch (err) {
            cbPullInProgress = null;
            renderOllamaSetupModalBody();
            if (typeof showToast === 'function') showToast(`Erreur téléchargement : ${err.message}`, 'error');
        }
    }

    function updatePullProgressDom() {
        const box = document.getElementById('cbPullProgressBox');
        if (!box || !cbPullInProgress) return;
        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:#e2e8f0;">
                <span>⬇️ <strong>${esc(cbPullInProgress.model)}</strong> — ${esc(cbPullInProgress.status)}</span>
                <span style="color:var(--bugatti-cyan); font-weight:700;">${cbPullInProgress.pct}%</span>
            </div>
            <div class="cb-pull-progress"><div class="cb-pull-fill" style="width:${cbPullInProgress.pct}%;"></div></div>
        `;
    }

    // Génère et télécharge le script Windows .bat pour n'importe quel utilisateur de l'agenda
    function downloadOllamaSetupScript() {
        const script = [
            '@echo off',
            'chcp 65001 >nul',
            'title My Reality - Installation & Activation Ollama Local',
            'echo === Configuration OLLAMA_ORIGINS=* pour My Reality ===',
            'setx OLLAMA_ORIGINS "*" >nul 2>&1',
            'set "OLLAMA_ORIGINS=*"',
            'where ollama >nul 2>&1',
            'if %ERRORLEVEL% NEQ 0 (',
            '    where winget >nul 2>&1',
            '    if %ERRORLEVEL% EQU 0 (',
            '        winget install -e --id Ollama.Ollama --accept-source-agreements --accept-package-agreements',
            '    ) else (',
            '        start "" "https://ollama.com/download"',
            '        pause',
            '        exit /b',
            '    )',
            ')',
            'taskkill /F /IM ollama.exe >nul 2>&1',
            'taskkill /F /IM "ollama app.exe" >nul 2>&1',
            'timeout /t 1 /nobreak >nul',
            'start "" /B ollama serve >nul 2>&1',
            'timeout /t 2 /nobreak >nul',
            'echo Ollama est pret ! Revenez dans votre agenda My Reality et cliquez sur Actualiser.',
            'pause'
        ].join('\r\n');

        const blob = new Blob([script], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'INSTALLER_ET_ACTIVER_OLLAMA.bat';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (typeof showToast === 'function') showToast('⬇️ Script INSTALLER_ET_ACTIVER_OLLAMA.bat téléchargé !', 'success');
    }

    // ==========================================
    // GESTION DES CONVERSATIONS & MODES (GAUCHE / DROITE)
    // ==========================================
    function createNewChatThread() {
        const id = 'chat-' + Date.now();
        cbState.threads.unshift({
            id,
            title: 'Nouvelle discussion',
            updatedAt: new Date().toISOString(),
            messages: []
        });
        cbState.activeThreadId = id;
        saveCbState();
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
    }

    function selectChatThread(threadId) {
        cbState.activeThreadId = threadId;
        saveCbState();
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
        scrollChatViewsToBottom();
        // S'assurer que le mini-chat entier (avec sa barre d'envoi) est bien visible dans la colonne de gauche
        const sbBody = dock.closest('.sidebar-body');
        if (sbBody) {
            sbBody.scrollTop = sbBody.scrollHeight;
        }
    }

    function deleteChatThread(threadId, ev) {
        if (ev) ev.stopPropagation();
        cbState.threads = cbState.threads.filter(t => t.id !== threadId);
        if (cbState.threads.length === 0) {
            const id = 'chat-' + Date.now();
            cbState.threads.push({ id, title: 'Nouvelle discussion', updatedAt: new Date().toISOString(), messages: [] });
        }
        if (cbState.activeThreadId === threadId) {
            cbState.activeThreadId = cbState.threads[0].id;
        }
        saveCbState();
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
    }

    function clearActiveChatThread() {
        const t = getActiveThread();
        if (t.messages.length === 0) return;
        if (!confirm('Effacer tous les messages de cette conversation ?')) return;
        t.messages = [];
        t.title = 'Nouvelle discussion';
        t.updatedAt = new Date().toISOString();
        saveCbState();
        renderSidebarChatDock();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
    }

    function toggleSidebarChatDock(ev, forceState) {
        if (ev) ev.stopPropagation();
        cbState.sidebarDocked = (typeof forceState === 'boolean') ? forceState : !cbState.sidebarDocked;
        saveCbState();
        renderSidebarChatDock();
    }

    function dockToLeftAndReturnToAgenda() {
        cbState.sidebarDocked = true;
        saveCbState();
        renderSidebarChatDock();
        if (typeof switchTab === 'function') switchTab('tab-agenda');
        if (typeof showToast === 'function') showToast('◧ Assistant IA épinglé en continu dans la colonne de gauche.', 'info');
    }

    function openChatbotMainPage() {
        if (typeof switchTab === 'function') switchTab('tab-chatbot', true);
    }

    function setChatbotModel(modelId) {
        cbState.model = modelId;
        saveCbState();
        updateStatusIndicators();
        renderSidebarChatDock();
    }

    function toggleChatbotAgendaContext() {
        cbState.useAgendaContext = !cbState.useAgendaContext;
        saveCbState();
        if (typeof activeTabId !== 'undefined' && activeTabId === 'tab-chatbot') {
            renderChatbotMainPage();
        }
    }

    function copyChatMessageText(idx) {
        const t = getActiveThread();
        const msg = t.messages[idx];
        if (!msg) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(msg.content).catch(() => {});
        }
        if (typeof showToast === 'function') showToast('📋 Réponse copiée !', 'success');
    }

    // ==========================================
    // RENDU 1 : MINI-CHAT CONTINU COLONNE GAUCHE
    // ==========================================
    function renderSidebarChatDock() {
        const dock = document.getElementById('sidebarChatDock');
        const pinBtn = document.getElementById('cbDockPinBtn');
        if (!dock) return;

        if (pinBtn) {
            pinBtn.classList.toggle('pinned', !!cbState.sidebarDocked);
            pinBtn.title = cbState.sidebarDocked ? 'Replier le chat continu' : 'Épingler le chat en continu dans la colonne de gauche';
        }

        dock.classList.toggle('open', !!cbState.sidebarDocked);
        if (!cbState.sidebarDocked) {
            updateStatusIndicators();
            return;
        }

        const thread = getActiveThread();
        let msgsHtml = '';

        if (thread.messages.length === 0) {
            msgsHtml = `
                <div class="cb-dock-empty">
                    <div style="color:#e2e8f0; font-weight:700; margin-bottom:3px;">✨ Assistant IA continu</div>
                    <div>Posez une question sans quitter votre agenda.</div>
                    <div class="cb-dock-empty-chips">
                        <button type="button" class="cb-dock-chip" onclick="cbSendQuick('Fais un bilan rapide de ma journée et de mes priorités')">📅 Bilan de ma journée</button>
                        <button type="button" class="cb-dock-chip" onclick="cbSendQuick('Quels sont mes projets actifs et la prochaine action clé ?')">🚀 Mes projets actifs</button>
                        <button type="button" class="cb-dock-chip" onclick="openOllamaSetupModal()">📥 Connecter / Installer Ollama</button>
                    </div>
                </div>
            `;
        } else {
            msgsHtml = thread.messages.map((m, idx) => {
                const isLastStreaming = cbIsStreaming && idx === thread.messages.length - 1 && m.role === 'assistant';
                const body = m.role === 'user'
                    ? esc(m.content).replace(/\n/g, '<br>')
                    : `<div class="cb-md" ${isLastStreaming ? 'id="cbDockLiveBubble"' : ''}>${renderMarkdownSafe(m.content || (isLastStreaming ? 'Réflexion en cours…' : ''))}</div>`;
                return `<div class="cb-dock-msg ${m.role}">${body}</div>`;
            }).join('');
        }

        dock.innerHTML = `
            <div class="cb-dock-header">
                <div class="cb-dock-title-wrap" onclick="openOllamaSetupModal()" style="cursor:pointer;" title="Configurer Ollama">
                    <span class="cb-status-dot ${cbOllamaStatus === 'online' ? 'online' : (cbOllamaStatus === 'checking' ? 'checking' : '')}"></span>
                    <span class="cb-dock-model" id="cbDockModelLabel">${cbOllamaStatus === 'online' ? 'Ollama · ' + esc(cbState.model) : 'Ollama · Hors-ligne'}</span>
                </div>
                <div class="cb-dock-actions">
                    <button type="button" class="cb-mini-icon-btn" onclick="createNewChatThread()" title="Nouvelle discussion">＋</button>
                    <button type="button" class="cb-mini-icon-btn" onclick="openChatbotMainPage()" title="Ouvrir en grand à droite">⤢</button>
                    <button type="button" class="cb-mini-icon-btn" onclick="toggleSidebarChatDock(event, false)" title="Replier">✕</button>
                </div>
            </div>
            <div class="cb-dock-messages" id="cbDockMessages">${msgsHtml}</div>
            <div class="cb-dock-input-bar">
                <input type="text" id="cbDockInput" class="cb-dock-input"
                    placeholder="Parler à votre IA..."
                    onkeydown="if(event.key==='Enter'){event.preventDefault();cbSendFromDock();}">
                <button type="button" class="cb-dock-send ${cbIsStreaming ? 'stop' : ''}"
                    onclick="${cbIsStreaming ? 'stopChatGeneration()' : 'cbSendFromDock()'}"
                    title="${cbIsStreaming ? 'Arrêter' : 'Envoyer'}">${cbIsStreaming ? '⏹' : '➤'}</button>
            </div>
        `;
        scrollChatViewsToBottom();
        // S'assurer que le mini-chat entier (avec sa barre d'envoi) est bien visible dans la colonne de gauche
        const sbBody = dock.closest('.sidebar-body');
        if (sbBody) {
            sbBody.scrollTop = sbBody.scrollHeight;
        }
    }

    // ==========================================
    // RENDU 2 : PAGE PRINCIPALE À DROITE (#tab-chatbot)
    // ==========================================
    function renderChatbotMainPage() {
        const container = document.getElementById('tab-chatbot');
        if (!container) return;

        const thread = getActiveThread();
        const modelList = cbInstalledModels.length > 0
            ? cbInstalledModels
            : Array.from(new Set([cbState.model, ...CB_RECOMMENDED_MODELS.map(m => m.id)]));

        const threadsHtml = cbState.threads.map(t => `
            <div class="cb-thread-item ${t.id === thread.id ? 'active' : ''}" onclick="selectChatThread('${t.id}')">
                <span class="cb-thread-title" title="${esc(t.title)}">💬 ${esc(t.title)}</span>
                <button type="button" class="cb-thread-del" onclick="deleteChatThread('${t.id}', event)" title="Supprimer">✕</button>
            </div>
        `).join('');

        let messagesHtml = '';
        if (thread.messages.length === 0) {
            messagesHtml = `
                <div class="cb-welcome">
                    <div class="cb-welcome-emblem">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                        </svg>
                    </div>
                    <h2>Assistant IA · My Reality</h2>
                    <p>
                        Votre copilote privé propulsé par <strong>Ollama en local</strong> sur votre PC (100 % gratuit, sans cloud).
                        Discutez ici en grand écran ou épinglez-le en continu dans la colonne de gauche.
                    </p>
                    <div class="cb-starter-grid">
                        <button type="button" class="cb-starter-card" onclick="cbSendQuick('Fais un bilan complet de ma journée actuelle et aide-moi à prioriser mes actions')">
                            <span class="cb-starter-title">📅 Bilan &amp; priorités du jour</span>
                            <span class="cb-starter-sub">Analyse tes créneaux, victoires et habitudes en cours</span>
                        </button>
                        <button type="button" class="cb-starter-card" onclick="cbSendQuick('Aide-moi à définir mes 3 victoires capitales pour demain')">
                            <span class="cb-starter-title">🏆 Planifier mes 3 victoires</span>
                            <span class="cb-starter-sub">Structure un plan d'exécution clair et réaliste</span>
                        </button>
                        <button type="button" class="cb-starter-card" onclick="cbSendQuick('Analyse mes projets de vie actifs et propose les 3 prochaines étapes concrètes')">
                            <span class="cb-starter-title">🚀 Accélérer mes projets</span>
                            <span class="cb-starter-sub">Identifie les blocages et les prochains jalons</span>
                        </button>
                        <button type="button" class="cb-starter-card" onclick="cbSendQuick('Donne-moi un rituel mental et discipline de 15 minutes pour rester focalisé aujourd\\'hui')">
                            <span class="cb-starter-title">🔥 Coaching focus &amp; discipline</span>
                            <span class="cb-starter-sub">Boost d'énergie aligné avec ton rythme</span>
                        </button>
                    </div>
                    ${cbOllamaStatus !== 'online' ? `
                        <div class="cb-offline-banner">
                            <div>
                                <div style="font-size:0.84rem; font-weight:700; color:#fed7aa;">⚡ Connecter Ollama local en 1 clic</div>
                                <div style="font-size:0.75rem; color:#cbd5e1; margin-top:2px;">
                                    Téléchargez Ollama ou lancez <code>INSTALLER_ET_ACTIVER_OLLAMA.bat</code> pour activer l'IA locale illimitée sur ce PC.
                                </div>
                            </div>
                            <button type="button" class="cb-top-btn accent" onclick="openOllamaSetupModal()">📥 Installer / Configurer Ollama</button>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            messagesHtml = thread.messages.map((m, idx) => {
                const isLastStreaming = cbIsStreaming && idx === thread.messages.length - 1 && m.role === 'assistant';
                const body = m.role === 'user'
                    ? esc(m.content).replace(/\n/g, '<br>')
                    : `<div class="cb-md" ${isLastStreaming ? 'id="cbMainLiveBubble"' : ''}>${renderMarkdownSafe(m.content || (isLastStreaming ? 'Génération en cours…' : ''))}</div>`;
                const meta = m.role === 'assistant'
                    ? `<div class="cb-msg-meta"><span>${esc(m.model || cbState.model)} · ${esc(m.time || '')}</span><button type="button" class="cb-copy-msg-btn" onclick="copyChatMessageText(${idx})">📋 Copier</button></div>`
                    : '';
                return `
                    <div class="cb-msg-row ${m.role}">
                        <div class="cb-avatar ${m.role}">${m.role === 'user' ? 'MOI' : '✦'}</div>
                        <div class="cb-bubble">${body}${meta}</div>
                    </div>
                `;
            }).join('');
        }

        container.innerHTML = `
            <div class="cb-main-shell">
                <aside class="cb-threads-pane">
                    <button type="button" class="cb-new-chat-btn" onclick="createNewChatThread()">＋ Nouvelle discussion</button>
                    <div class="cb-section-label">Conversations (${cbState.threads.length})</div>
                    <div class="cb-threads-list">${threadsHtml}</div>
                    <div class="cb-quick-prompts-box">
                        <div class="cb-section-label" style="padding-top:0;">Actions Agenda</div>
                        <button type="button" class="cb-quick-btn" onclick="cbSendQuick('Fais le bilan de ma journée')">📅 Bilan de ma journée</button>
                        <button type="button" class="cb-quick-btn" onclick="cbSendQuick('Quelles sont mes prochaines étapes sur mes projets ?')">🚀 Suivi de mes projets</button>
                        <button type="button" class="cb-quick-btn" onclick="cbSendQuick('Aide-moi à renforcer mes habitudes aujourd\\'hui')">🔥 Coaching habitudes</button>
                    </div>
                </aside>

                <section class="cb-chat-pane">
                    <div class="cb-topbar">
                        <div class="cb-topbar-left">
                            <span class="cb-brand-title">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--bugatti-cyan)"><path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" /></svg>
                                Assistant IA
                            </span>
                            <button type="button" class="cb-ollama-pill ${cbOllamaStatus === 'online' ? 'online' : ''}" onclick="checkOllamaConnection(false)" title="Cliquer pour tester/actualiser la connexion Ollama">
                                <span class="cb-status-dot ${cbOllamaStatus === 'online' ? 'online' : (cbOllamaStatus === 'checking' ? 'checking' : '')}"></span>
                                <span>${cbOllamaStatus === 'online' ? 'Ollama connecté' : (cbOllamaStatus === 'checking' ? 'Connexion...' : 'Ollama hors-ligne ↻')}</span>
                            </button>
                            <select class="cb-model-select" onchange="setChatbotModel(this.value)" title="Modèle Ollama actif">
                                ${modelList.map(m => `<option value="${esc(m)}" ${m === cbState.model ? 'selected' : ''}>${esc(m)}</option>`).join('')}
                            </select>
                        </div>

                        <div class="cb-topbar-right">
                            <button type="button" class="cb-ctx-toggle ${cbState.useAgendaContext ? 'on' : ''}" onclick="toggleChatbotAgendaContext()" title="Partager l'état de votre agenda, projets et habitudes avec l'IA">
                                🧠 Contexte Agenda : ${cbState.useAgendaContext ? 'ON' : 'OFF'}
                            </button>
                            <button type="button" class="cb-top-btn" onclick="dockToLeftAndReturnToAgenda()" title="Épingler ce chat en continu dans la colonne de gauche et retourner à l'Agenda">
                                ◧ Colonne gauche
                            </button>
                            <button type="button" class="cb-top-btn accent" onclick="openOllamaSetupModal()">
                                📥 Installer / Modèles Ollama
                            </button>
                            <button type="button" class="cb-top-btn" onclick="clearActiveChatThread()" title="Effacer cette conversation">🗑️</button>
                        </div>
                    </div>

                    <div class="cb-messages-scroll" id="cbMessagesScroll">${messagesHtml}</div>

                    <div class="cb-composer-wrap">
                        <div class="cb-composer">
                            <textarea id="cbMainInput" class="cb-textarea" rows="1"
                                placeholder="Posez une question à votre IA locale Ollama... (Entrée pour envoyer)"
                                oninput="this.style.height='auto'; this.style.height=Math.min(140, this.scrollHeight)+'px';"
                                onkeydown="if(event.key==='Enter' && !event.shiftKey){event.preventDefault();cbSendFromMain();}"></textarea>
                            <button type="button" class="cb-send-btn ${cbIsStreaming ? 'stop' : ''}"
                                onclick="${cbIsStreaming ? 'stopChatGeneration()' : 'cbSendFromMain()'}">
                                ${cbIsStreaming ? '⏹ Arrêter' : 'Envoyer ➤'}
                            </button>
                        </div>
                        <div class="cb-composer-hint">
                            <span>🔒 100 % local sur votre PC via Ollama (${esc(cbState.endpoint)})</span>
                            <span>Entrée = envoyer · Shift + Entrée = nouvelle ligne</span>
                        </div>
                    </div>
                </section>
            </div>
        `;

        if (typeof tabRenderedVersion !== 'undefined' && typeof appDataVersion !== 'undefined') {
            tabRenderedVersion['tab-chatbot'] = appDataVersion;
        }
        scrollChatViewsToBottom();
        // S'assurer que le mini-chat entier (avec sa barre d'envoi) est bien visible dans la colonne de gauche
        const sbBody = dock.closest('.sidebar-body');
        if (sbBody) {
            sbBody.scrollTop = sbBody.scrollHeight;
        }
    }

    // ==========================================
    // MODAL INSTALLATION, CONFIG & TÉLÉCHARGEMENT MODÈLES OLLAMA
    // ==========================================
    function openOllamaSetupModal() {
        const modal = document.getElementById('ollamaSetupModal');
        if (!modal) return;
        renderOllamaSetupModalBody();
        modal.style.display = 'flex';
    }

    function renderOllamaSetupModalBody() {
        const body = document.getElementById('ollamaSetupModalBody');
        if (!body) return;

        const modelsCardsHtml = CB_RECOMMENDED_MODELS.map(m => {
            const installed = cbInstalledModels.some(im => im === m.id || im.startsWith(m.id.split(':')[0] + ':'));
            return `
                <div class="cb-model-card ${installed ? 'installed' : ''}">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <strong style="font-size:0.82rem; color:#ffffff;">${esc(m.name)}</strong>
                        <span style="font-size:0.7rem; color:#94a3b8;">${esc(m.size)}</span>
                    </div>
                    <span style="font-size:0.73rem; color:#94a3b8; line-height:1.35;">${esc(m.desc)}</span>
                    <div style="margin-top:4px; display:flex; gap:6px;">
                        ${installed
                            ? `<button type="button" class="btn btn-sm btn-success" style="flex:1; justify-content:center;" onclick="setChatbotModel('${esc(m.id)}'); closeModal('ollamaSetupModal');">✓ Utiliser</button>`
                            : `<button type="button" class="btn btn-sm btn-primary" style="flex:1; justify-content:center;" onclick="pullOllamaModel('${esc(m.id)}')">⬇️ Télécharger</button>`}
                    </div>
                </div>
            `;
        }).join('');

        body.innerHTML = `
            <div class="cb-setup-grid">
                <div class="cb-setup-box">
                    <h4>
                        <span>1. Connexion au serveur Ollama local</span>
                        <span style="font-size:0.76rem; color:${cbOllamaStatus === 'online' ? '#34d399' : '#fbbf24'};">
                            ${cbOllamaStatus === 'online' ? '● Connecté (' + cbInstalledModels.length + ' modèle(s))' : '● Hors-ligne'}
                        </span>
                    </h4>
                    <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                        <input type="text" id="cbEndpointInput" class="form-control" style="flex:1; min-width:200px;"
                            value="${esc(cbState.endpoint)}" placeholder="http://127.0.0.1:11434">
                        <button type="button" class="btn btn-sm btn-primary" onclick="saveOllamaConfigAndTest()">🔌 Tester &amp; Enregistrer</button>
                    </div>
                    ${cbLastCheckError ? `<div style="font-size:0.74rem; color:#fbbf24; margin-top:6px;">${esc(cbLastCheckError)}</div>` : ''}
                </div>

                <div class="cb-setup-box">
                    <h4><span>2. Installer Ollama sur n'importe quel PC (Gratuit &amp; 100 % Local)</span></h4>
                    <p style="font-size:0.78rem; color:#cbd5e1; line-height:1.45; margin-bottom:10px;">
                        Toute personne qui installe cet agenda peut activer l'IA locale en 2 clics :
                    </p>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <a href="https://ollama.com/download" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="text-decoration:none;">
                            🌐 Télécharger Ollama (Windows / Mac / Linux)
                        </a>
                        <button type="button" class="btn btn-sm" onclick="downloadOllamaSetupScript()">
                            ⬇️ Télécharger le script auto Windows (.bat)
                        </button>
                    </div>
                    <div class="cb-code-line">
                        <span>setx OLLAMA_ORIGINS "*" &amp;&amp; ollama serve</span>
                        <button type="button" class="cb-copy-msg-btn" onclick="copyOllamaCmd('setx OLLAMA_ORIGINS &quot;*&quot;')">Copier</button>
                    </div>
                </div>

                <div class="cb-setup-box">
                    <h4><span>3. Télécharger un modèle IA dans Ollama</span></h4>
                    <div id="cbPullProgressBox" style="margin-bottom:${cbPullInProgress ? '10px' : '0'};">
                        ${cbPullInProgress ? `<div style="font-size:0.78rem; color:#7dd3fc;">⬇️ ${esc(cbPullInProgress.model)} — ${esc(cbPullInProgress.status)} (${cbPullInProgress.pct}%)</div>` : ''}
                    </div>
                    <div class="cb-models-grid">${modelsCardsHtml}</div>
                    <div style="display:flex; gap:8px; margin-top:10px;">
                        <input type="text" id="cbCustomModelInput" class="form-control" style="flex:1; font-size:0.8rem;"
                            placeholder="Autre modèle Ollama (ex: llama3.1:8b, phi4, codellama...)">
                        <button type="button" class="btn btn-sm" onclick="pullOllamaModel(document.getElementById('cbCustomModelInput').value)">⬇️ Télécharger</button>
                    </div>
                </div>

                <div class="cb-setup-box">
                    <h4><span>4. Personnalité (Prompt Système) &amp; Créativité</span></h4>
                    <textarea id="cbSystemPromptInput" class="form-control" rows="3" style="width:100%; font-size:0.8rem; margin-bottom:8px;">${esc(cbState.systemPrompt)}</textarea>
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
                        <label style="font-size:0.78rem; color:#cbd5e1;">Température : <strong id="cbTempVal">${cbState.temperature}</strong></label>
                        <input type="range" id="cbTempInput" min="0" max="1" step="0.1" value="${cbState.temperature}" style="flex:1;"
                            oninput="document.getElementById('cbTempVal').textContent=this.value">
                        <button type="button" class="btn btn-sm btn-primary" onclick="saveOllamaPersona()">✓ Appliquer</button>
                    </div>
                </div>
            </div>
        `;
    }

    function saveOllamaConfigAndTest() {
        const inp = document.getElementById('cbEndpointInput');
        if (inp && inp.value.trim()) {
            cbState.endpoint = inp.value.trim().replace(/\/+$/, '');
            saveCbState();
        }
        checkOllamaConnection(false);
    }

    function saveOllamaPersona() {
        const sp = document.getElementById('cbSystemPromptInput');
        const tmp = document.getElementById('cbTempInput');
        if (sp) cbState.systemPrompt = sp.value.trim() || CB_DEFAULT_SYSTEM;
        if (tmp) cbState.temperature = parseFloat(tmp.value);
        saveCbState();
        if (typeof showToast === 'function') showToast('✓ Personnalité de l\'Assistant IA enregistrée.', 'success');
    }

    function copyOllamaCmd(cmd) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(cmd).catch(() => {});
        }
        if (typeof showToast === 'function') showToast('📋 Commande copiée !', 'success');
    }

    function cbSendFromMain() {
        const el = document.getElementById('cbMainInput');
        if (el) return sendChatMessage(el.value, 'main');
    }

    function cbSendFromDock() {
        const el = document.getElementById('cbDockInput');
        if (el) return sendChatMessage(el.value, 'dock');
    }

    function cbSendQuick(promptText) {
        return sendChatMessage(promptText, 'quick');
    }

    function initChatbotModule() {
        renderSidebarChatDock();
        // Vérification silencieuse d'Ollama en arrière-plan (sans bloquer l'affichage initial)
        setTimeout(() => checkOllamaConnection(true), 600);
    }

    // Exposition globale pour les handlers HTML
    window.renderChatbotMainPage = renderChatbotMainPage;
    window.renderSidebarChatDock = renderSidebarChatDock;
    window.toggleSidebarChatDock = toggleSidebarChatDock;
    window.dockToLeftAndReturnToAgenda = dockToLeftAndReturnToAgenda;
    window.openChatbotMainPage = openChatbotMainPage;
    window.createNewChatThread = createNewChatThread;
    window.selectChatThread = selectChatThread;
    window.deleteChatThread = deleteChatThread;
    window.clearActiveChatThread = clearActiveChatThread;
    window.setChatbotModel = setChatbotModel;
    window.toggleChatbotAgendaContext = toggleChatbotAgendaContext;
    window.copyChatMessageText = copyChatMessageText;
    window.cbSendFromMain = cbSendFromMain;
    window.cbSendFromDock = cbSendFromDock;
    window.cbSendQuick = cbSendQuick;
    window.stopChatGeneration = stopChatGeneration;
    window.checkOllamaConnection = checkOllamaConnection;
    window.openOllamaSetupModal = openOllamaSetupModal;
    window.pullOllamaModel = pullOllamaModel;
    window.downloadOllamaSetupScript = downloadOllamaSetupScript;
    window.saveOllamaConfigAndTest = saveOllamaConfigAndTest;
    window.saveOllamaPersona = saveOllamaPersona;
    window.copyOllamaCmd = copyOllamaCmd;
    window.initChatbotModule = initChatbotModule;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatbotModule);
    } else {
        initChatbotModule();
    }
})();
