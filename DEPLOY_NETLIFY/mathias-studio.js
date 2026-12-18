// ==========================================================================
// MY REALITY · MATHIAS STUDIO & CERVEAU OMNISCIENT
// Module structuré dédié à :
//   1. MathiasBrain  : Indexation locale (RAG) de tout l'Agenda, Cockpit, Notes & Projets/Workflows
//   2. MathiasStudio : Génération de tableaux/workflows complets, extraction d'actions,
//                      génération de sous-tâches sur cartes, et structuration/rédaction de Notes.
// ==========================================================================

(function () {
    'use strict';

    // ----------------------------------------------------------------------
    // UTILITAIRES INTERNES
    // ----------------------------------------------------------------------
    function norm(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function stripHtml(html) {
        if (!html) return '';
        const div = document.createElement('div');
        div.innerHTML = String(html);
        return (div.textContent || div.innerText || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function pad2(n) { return String(n).padStart(2, '0'); }

    function dateToIso(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }

    function parseIso(iso) {
        const p = String(iso || '').split('-').map(Number);
        if (p.length === 3 && p[0] && p[1] && p[2]) return new Date(p[0], p[1] - 1, p[2]);
        return new Date();
    }

    function addDaysIso(iso, delta) {
        const d = parseIso(iso);
        d.setDate(d.getDate() + delta);
        return dateToIso(d);
    }

    function notify(msg, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type || 'info');
        }
    }

    const STOP_WORDS = new Set([
        'les', 'des', 'une', 'pour', 'dans', 'avec', 'sur', 'par', 'que', 'qui', 'est', 'sont',
        'mon', 'mes', 'ton', 'tes', 'son', 'ses', 'nos', 'vos', 'aux', 'mais', 'pas', 'plus',
        'tout', 'tous', 'toute', 'toutes', 'faire', 'fais', 'fait', 'peux', 'veux', 'moi',
        'toi', 'lui', 'elle', 'nous', 'vous', 'ils', 'elles', 'cette', 'cet', 'ces', 'comme',
        'aussi', 'etre', 'avoir', 'quand', 'comment', 'pourquoi', 'quoi', 'quel', 'quelle',
        'agenda', 'note', 'notes', 'projet', 'projets', 'mathias', 'bonjour', 'salut', 'merci'
    ]);

    function tokenize(text) {
        return norm(text)
            .replace(/[^a-z0-9]+/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(w => w.length >= 3 && !STOP_WORDS.has(w));
    }

    // ----------------------------------------------------------------------
    // 1. MATHIAS BRAIN — LECTURE OMNISCIENTE DE TOUT MY REALITY (RAG LOCAL)
    // ----------------------------------------------------------------------
    function detectMentionedDateIso(query, todayIso) {
        const q = norm(query);
        if (!q) return null;
        if (/\bapres[- ]demain\b/.test(q)) return addDaysIso(todayIso, 2);
        if (/\bdemain\b/.test(q)) return addDaysIso(todayIso, 1);
        if (/\bhier\b/.test(q)) return addDaysIso(todayIso, -1);
        const slash = q.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
        if (slash) {
            const base = parseIso(todayIso);
            const dd = parseInt(slash[1], 10);
            const mm = parseInt(slash[2], 10) - 1;
            let yy = slash[3] ? parseInt(slash[3], 10) : base.getFullYear();
            if (yy < 100) yy += 2000;
            return dateToIso(new Date(yy, mm, dd));
        }
        const days = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
        const dm = q.match(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/);
        if (dm) {
            const base = parseIso(todayIso);
            let diff = (days[dm[1]] - base.getDay() + 7) % 7;
            if (diff === 0) diff = 7;
            return addDaysIso(todayIso, diff);
        }
        return null;
    }

    function getAllProjectsSummary() {
        const out = [];
        try {
            if (window.LP && window.LP.Store && typeof window.LP.Store.all === 'function') {
                const list = window.LP.Store.all() || [];
                list.forEach(p => {
                    const nodes = (p.graph && p.graph.nodes) || [];
                    const total = nodes.length;
                    const done = nodes.filter(n => n.status === 'done').length;
                    const active = nodes.filter(n => n.status === 'in_progress' || n.status === 'todo' || n.status === 'blocked');
                    const nextNode = active[0] || nodes.find(n => n.status !== 'done') || null;
                    out.push({
                        id: p.id,
                        title: p.title || 'Projet sans titre',
                        pillar: p.pillarLabel || p.pillar || '',
                        objective: p.objective || p.vision || '',
                        progress: Math.round(p.progress || (total ? (done / total) * 100 : 0)),
                        totalNodes: total,
                        doneNodes: done,
                        nextTitle: nextNode ? nextNode.title : '',
                        nextStatus: nextNode ? nextNode.status : '',
                        nextChecklist: nextNode && Array.isArray(nextNode.checklist) ? nextNode.checklist : [],
                        nodes: nodes.map(n => ({
                            id: n.id,
                            title: n.title,
                            status: n.status,
                            desc: n.description || '',
                            checklist: Array.isArray(n.checklist) ? n.checklist : []
                        }))
                    });
                });
            }
        } catch (e) { /* ignore */ }
        return out;
    }

    function getLiveAppData() {
        try {
            if (typeof appData !== 'undefined' && appData) return appData;
        } catch (e) { /* ignore */ }
        return (typeof window !== 'undefined' && window.appData) ? window.appData : null;
    }

    function searchNotesChunks(userQuery, maxChars) {
        const d = getLiveAppData();
        if (!d || !d.notes || !Array.isArray(d.notes.pages) || !d.notes.pages.length) return '';

        const pages = d.notes.pages;
        const qNorm = norm(userQuery || '');
        const qTokens = tokenize(userQuery || '');
        const wantsNotes = /\b(note|notes|page|pages|ecrit|ecris|dossier|document|resume|synth|idees?)\b/.test(qNorm);

        // Toujours fournir un index léger des titres de notes
        const titleIndex = pages.slice(0, 12).map(p => p.title || 'Sans titre').join(' · ');

        // Scoring par page et par paragraphe (RAG local même sur de longues notes multi-pages)
        const scored = [];
        pages.forEach(page => {
            const pTitle = page.title || 'Sans titre';
            const pTitleNorm = norm(pTitle);
            const pFolder = page.folder || '';
            const plain = stripHtml(page.content || '');
            const titleBonus = (qNorm && pTitleNorm.length >= 3 && qNorm.includes(pTitleNorm)) ? 12 : 0;

            if (!plain) {
                if (titleBonus > 0) scored.push({ score: titleBonus, title: pTitle, folder: pFolder, excerpt: '(Page vide)' });
                return;
            }

            // Découpage en paragraphes (~350 caractères max)
            const rawParas = plain.split(/\n{1,}/).map(s => s.trim()).filter(Boolean);
            const chunks = [];
            let cur = '';
            rawParas.forEach(para => {
                if ((cur + '\n' + para).length > 340 && cur) {
                    chunks.push(cur);
                    cur = para;
                } else {
                    cur = cur ? (cur + '\n' + para) : para;
                }
            });
            if (cur) chunks.push(cur);

            chunks.forEach((chunk, idx) => {
                const cNorm = norm(chunk);
                let score = titleBonus;
                qTokens.forEach(tk => {
                    if (pTitleNorm.includes(tk)) score += 4;
                    if (cNorm.includes(tk)) score += 2;
                });
                if (idx === 0 && wantsNotes) score += 1;
                if (score > 0) {
                    scored.push({ score, title: pTitle, folder: pFolder, excerpt: chunk.slice(0, 320) });
                }
            });
        });

        scored.sort((a, b) => b.score - a.score);

        const lines = [`Notes disponibles (${pages.length}) : ${titleIndex}`];
        let used = lines[0].length;
        const limit = maxChars || 520;
        const top = scored.slice(0, 4);
        top.forEach(item => {
            const entry = `  • [${item.title}] ${item.excerpt}`;
            if (used + entry.length <= limit) {
                lines.push(entry);
                used += entry.length;
            }
        });
        return lines.join('\n');
    }

    function buildOmniscientContext(userQuery, opts) {
        opts = opts || {};
        const isLargeModel = !!opts.largeContext; // true pour Ollama Pro, false pour Qwen 1.5B navigateur
        const d = getLiveAppData() || {};

        const today = d.currentDate || dateToIso(new Date());
        const tomorrow = addDaysIso(today, 1);
        const mentionedIso = detectMentionedDateIso(userQuery, today);
        const qNorm = norm(userQuery || '');
        const parts = [`[CONTEXTE COMPLET MY REALITY — Aujourd'hui : ${today}]`];

        // 1. COCKPIT DU JOUR (Victoires + Créneaux + Note stratégique)
        const vics = d.ruleOfThree || [];
        if (vics.length) {
            const doneV = vics.filter(v => v.done).length;
            const vList = vics.slice(0, 3).map((v, i) => `  ${i + 1}. [${v.done ? 'FAIT' : 'À FAIRE'}] ${v.text}`).join('\n');
            parts.push(`Cockpit — Victoires du jour (${doneV}/${vics.length}) :\n${vList}`);
        }
        const sched = d.schedule || [];
        if (sched.length) {
            const doneS = sched.filter(s => s.done).length;
            const sList = sched.slice(0, isLargeModel ? 12 : 6)
                .map(s => `  - ${s.time || ''} ${s.title} [${s.done ? 'FAIT' : 'PRÉVU'}]`)
                .join('\n');
            parts.push(`Agenda aujourd'hui (${doneS}/${sched.length} faits) :\n${sList}`);
        }
        if (d.dailyNote && String(d.dailyNote).trim()) {
            parts.push(`Note stratégique du Cockpit : ${String(d.dailyNote).trim().slice(0, isLargeModel ? 600 : 180)}`);
        }

        // 2. DEMAIN & DATE MENTIONNÉE / PROCHAINS JOURS
        const tmrDay = (d.days && d.days[tomorrow]) || {};
        const tmrSched = (tmrDay.schedule && tmrDay.schedule.length ? tmrDay.schedule : d.tomorrowSchedule) || [];
        if (tmrSched.length && (isLargeModel || /\b(demain|semaine|agenda|planning|prochain|bilan)\b/.test(qNorm))) {
            parts.push(`Agenda demain (${tomorrow}) :\n` + tmrSched.slice(0, 5).map(s => `  - ${s.time || ''} ${s.title}`).join('\n'));
        }
        if (mentionedIso && mentionedIso !== today && mentionedIso !== tomorrow && d.days && d.days[mentionedIso]) {
            const md = d.days[mentionedIso];
            const ms = (md.schedule || []).slice(0, 6).map(s => `  - ${s.time || ''} ${s.title}`).join('\n');
            if (ms) parts.push(`Agenda du ${mentionedIso} :\n${ms}`);
        }

        // 3. PROJETS DE VIE & WORKFLOWS (priorise le projet actif et les projets mentionnés dans la question)
        const projects = getAllProjectsSummary();
        if (projects.length) {
            const qTokens = tokenize(userQuery || '');
            const activePid = (window.LP && window.LP.Store && typeof window.LP.Store.getActiveId === 'function')
                ? String(window.LP.Store.getActiveId() || '')
                : '';
            const ranked = projects.slice().sort((a, b) => {
                const score = (p) => {
                    let s = String(p.id) === activePid ? 5 : 0;
                    const tNorm = norm(p.title);
                    qTokens.forEach(tk => { if (tNorm.includes(tk)) s += 10; });
                    return s;
                };
                return score(b) - score(a);
            });
            const projLines = ranked.slice(0, isLargeModel ? 10 : 4).map(p => {
                let line = `  • ${p.title} (${p.progress} %, ${p.doneNodes}/${p.totalNodes} étapes)`;
                if (p.nextTitle) line += ` → Prochaine étape : "${p.nextTitle}"`;
                const pMatch = qTokens.some(tk => norm(p.title).includes(tk)) || /\b(projet|workflow|etape|debloqu|tableau)\b/.test(qNorm);
                if (pMatch && p.nodes.length) {
                    const todoNodes = p.nodes.filter(n => n.status !== 'done').slice(0, isLargeModel ? 8 : 3);
                    if (todoNodes.length) {
                        line += '\n    Étapes à faire : ' + todoNodes.map(n => n.title).join(' ; ');
                    }
                }
                return line;
            });
            parts.push(`Projets de Vie & Workflows (${projects.length}) :\n${projLines.join('\n')}`);
        }

        // 4. NOTES (RAG LOCAL PAR PASSAGES)
        const notesChunk = searchNotesChunks(userQuery, isLargeModel ? 2200 : 380);
        if (notesChunk) parts.push(notesChunk);

        const joined = parts.join('\n\n');
        const hardCap = isLargeModel ? 4500 : 1600;
        return joined.slice(0, hardCap);
    }

    // ----------------------------------------------------------------------
    // 2. MOTEUR D'APPEL IA SILENCIEUX (UTILISE QWEN 1.5B OU OLLAMA SI CONNECTÉ)
    // ----------------------------------------------------------------------
    async function runAiUtilityPrompt(systemPrompt, userPrompt, maxTokens) {
        if (!window.MathiasAI || typeof window.MathiasAI.completeOnce !== 'function') return null;
        try {
            return await window.MathiasAI.completeOnce(systemPrompt, userPrompt, maxTokens || 520);
        } catch (e) {
            return null;
        }
    }

    // ----------------------------------------------------------------------
    // 3. EXTRACTION D'ACTIONS (ACTION ITEMS) DEPUIS UN TEXTE BRUT
    // ----------------------------------------------------------------------
    function parseActionLinesFromText(raw) {
        const lines = String(raw || '')
            .split(/\r?\n/)
            .map(l => l.replace(/^\s*(?:[-*•▪▸]|\d+[.)]|\[\s*[xX ]?\s*\])\s*/, '').trim())
            .filter(l => l.length >= 4 && l.length <= 180);

        const actionVerbRe = /\b(faire|envoyer|appeler|preparer|creer|valider|verifier|finaliser|rediger|contacter|planifier|mettre|ajouter|revoir|corriger|tester|publier|lancer|organiser|reserver|confirmer|suivre|relancer|definir|analyser|terminer|acheter|installer|configurer|partager|presenter|corriger|mettre a jour|demander|doit|devra|il faut|a faire|todo|action)\b/i;

        // Si le texte vient déjà de l'IA en liste, on garde les lignes propres
        const cleaned = [];
        const seen = new Set();
        lines.forEach(l => {
            const key = norm(l);
            if (!seen.has(key) && !/^(voici|liste|actions|taches|etapes|bien sur|d'accord)/i.test(key)) {
                seen.add(key);
                cleaned.push(l);
            }
        });
        if (cleaned.length >= 2 && cleaned.length <= 12) return cleaned;

        // Sinon découpage par phrases ET sous-clauses (virgules/deux-points contenant des actions)
        const sentences = String(raw || '')
            .replace(/\r?\n/g, '. ')
            .replace(/^[^:]{2,35}:\s*/, '')
            .split(/(?<=[.!?;])\s+|,\s+(?=[a-zàâéèêëîïôùûüç])/i)
            .map(s => s.replace(/^[-*•\d.)\s]+/, '').replace(/^(?:et|puis)\s+/i, '').replace(/[.]+$/, '').trim())
            .filter(s => s.length >= 6 && s.length <= 160);

        const picked = sentences.filter(s => actionVerbRe.test(norm(s)));
        const finalArr = (picked.length ? picked : sentences).slice(0, 8).map(s => s.charAt(0).toUpperCase() + s.slice(1));
        return finalArr.length ? finalArr : ['Relire et traiter les points clés du texte'];
    }

    async function extractActionItems(rawText) {
        const cleanedRaw = String(rawText || '').trim();
        if (!cleanedRaw) return [];

        const aiOut = await runAiUtilityPrompt(
            "Tu es un assistant productivité expert. Extrais uniquement les actions concrètes (Action Items) du texte fourni. " +
            "Réponds UNIQUEMENT par une liste de lignes commençant par '- ', chaque ligne commençant par un verbe d'action à l'infinitif (max 8 actions, courtes et précises, en français, sans introduction ni conclusion).",
            cleanedRaw.slice(0, 1400),
            360
        );
        if (aiOut && aiOut.trim().length > 8) {
            const parsed = parseActionLinesFromText(aiOut);
            if (parsed.length) return parsed;
        }
        return parseActionLinesFromText(cleanedRaw);
    }

    // ----------------------------------------------------------------------
    // 4. GÉNÉRATION DE SOUS-TÂCHES SUR UNE CARTE (1 CLIC)
    // ----------------------------------------------------------------------
    function fallbackSubtasksForCard(title, desc) {
        const t = String(title || 'cette étape').trim();
        const low = norm(t + ' ' + (desc || ''));
        if (/\b(site|web|page|landing|boutique|app|code)\b/.test(low)) {
            return [
                `Définir la structure et le contenu clé de : ${t}`,
                'Préparer les visuels, textes et appels à l’action',
                'Construire et mettre en page la version fonctionnelle',
                'Tester sur ordinateur et mobile (liens, vitesse, affichage)',
                'Mettre en ligne et valider le rendu final'
            ];
        }
        if (/\b(salon|evenement|event|conference|atelier|stand)\b/.test(low)) {
            return [
                `Lister les besoins logistiques et le budget pour : ${t}`,
                'Confirmer les prestataires, réservations et supports visuels',
                'Préparer le discours, la présentation et les documents',
                'Faire un point de contrôle complet 48h avant',
                'Assurer le suivi des contacts après l’événement'
            ];
        }
        if (/\b(video|youtube|contenu|article|post|newsletter|marketing)\b/.test(low)) {
            return [
                `Clarifier l’angle principal et le plan de : ${t}`,
                'Rédiger le script / brouillon structuré',
                'Produire les médias et peaufiner la mise en forme',
                'Relire, optimiser le titre et programmer la publication'
            ];
        }
        return [
            `Clarifier le résultat attendu pour : ${t}`,
            'Rassembler les informations et ressources nécessaires',
            `Exécuter le cœur de l’action (${t})`,
            'Relire, ajuster les détails et valider la finalisation'
        ];
    }

    async function generateSubtasksForNode(projectId, nodeId) {
        if (!window.LP || !window.LP.Store) return { ok: false, reason: 'Module Projets indisponible' };
        const p = window.LP.Store.get(projectId);
        const node = p && p.graph && p.graph.nodes.find(n => String(n.id) === String(nodeId));
        if (!p || !node) return { ok: false, reason: 'Carte introuvable' };

        const aiOut = await runAiUtilityPrompt(
            "Tu es un chef de projet expert. Génère une checklist de 4 à 6 sous-tâches concrètes, ordonnées et actionnables pour réaliser cette carte. " +
            "Réponds UNIQUEMENT par une liste de lignes commençant par '- ', en français, sans intro ni conclusion.",
            `Projet : ${p.title}\nCarte : ${node.title}\nDescription : ${node.description || '(aucune)'}`,
            320
        );

        let steps = aiOut ? parseActionLinesFromText(aiOut).slice(0, 6) : [];
        if (steps.length < 2) steps = fallbackSubtasksForCard(node.title, node.description);

        const existing = Array.isArray(node.checklist) ? node.checklist.map(c => ({ id: c.id, text: c.text, done: !!c.done })) : [];
        const existingNorm = new Set(existing.map(c => norm(c.text)));
        const uidFn = (window.LP.util && window.LP.util.uid) ? window.LP.util.uid : (() => 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
        let added = 0;
        steps.forEach(s => {
            if (!existingNorm.has(norm(s))) {
                existing.push({ id: uidFn('c'), text: s, done: false });
                existingNorm.add(norm(s));
                added++;
            }
        });

        window.LP.Store.updateNode(projectId, nodeId, { checklist: existing }, { discrete: true, label: 'Sous-tâches générées par Mathias' });
        notify(`✨ ${added} sous-tâches ajoutées dans « ${node.title} »`, 'success');
        return { ok: true, count: added, items: steps };
    }

    async function extractActionsIntoNode(projectId, nodeId, rawText) {
        if (!window.LP || !window.LP.Store) return { ok: false, reason: 'Module Projets indisponible' };
        const p = window.LP.Store.get(projectId);
        const node = p && p.graph && p.graph.nodes.find(n => String(n.id) === String(nodeId));
        if (!p || !node) return { ok: false, reason: 'Carte introuvable' };

        const items = await extractActionItems(rawText);
        if (!items.length) return { ok: false, reason: 'Aucune action détectée' };

        const existing = Array.isArray(node.checklist) ? node.checklist.map(c => ({ id: c.id, text: c.text, done: !!c.done })) : [];
        const uidFn = (window.LP.util && window.LP.util.uid) ? window.LP.util.uid : (() => 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
        items.forEach(txt => existing.push({ id: uidFn('c'), text: txt, done: false }));

        window.LP.Store.updateNode(projectId, nodeId, { checklist: existing }, { discrete: true, label: 'Actions extraites par Mathias' });
        notify(`📋 ${items.length} actions extraites dans « ${node.title} »`, 'success');
        return { ok: true, count: items.length, items };
    }

    // ----------------------------------------------------------------------
    // 5. GÉNÉRATION DE TABLEAUX / WORKFLOWS COMPLETS (PROJETS DE VIE)
    // ----------------------------------------------------------------------
    function buildSmartFallbackBoard(goal) {
        const g = String(goal || 'Nouveau projet').trim();
        const low = norm(g);

        if (/\b(site|web|e-?commerce|boutique|saas|app|application)\b/.test(low)) {
            return {
                title: g.charAt(0).toUpperCase() + g.slice(1),
                icon: '🌐',
                pillar: 'business',
                vision: `Concevoir, développer et mettre en ligne « ${g} » avec un rendu professionnel.`,
                cards: [
                    { title: 'Cadrage & Architecture', type: 'action', desc: 'Clarifier l’offre, la cible et l’arborescence des pages.', checklist: ['Définir la cible et la proposition de valeur', 'Dessiner le plan des pages clés', 'Choisir le nom de domaine et l’hébergement'] },
                    { title: 'Design & Contenus', type: 'action', desc: 'Créer l’identité visuelle et rédiger les textes persuasifs.', checklist: ['Définir la palette de couleurs et la typographie', 'Rédiger les textes d’accroche et offres', 'Préparer les visuels et preuves sociales'] },
                    { title: 'Développement & Intégration', type: 'action', desc: 'Construire les pages, formulaires et responsive mobile.', checklist: ['Intégrer la page d’accueil et les sections clés', 'Configurer les formulaires et appels à l’action', 'Vérifier l’affichage mobile et la vitesse'] },
                    { title: 'Mise en ligne & Promotion', type: 'milestone', desc: 'Déployer le site et lancer les premiers visiteurs.', checklist: ['Connecter le domaine et le HTTPS', 'Tester tous les boutons et parcours', 'Annoncer le lancement sur vos canaux'] }
                ]
            };
        }
        if (/\b(salon|evenement|event|foire|stand|conference|seminaire)\b/.test(low)) {
            return {
                title: g.charAt(0).toUpperCase() + g.slice(1),
                icon: '🎪',
                pillar: 'business',
                vision: `Organiser et réussir « ${g} » avec une logistique sans faille et un fort retour.`,
                cards: [
                    { title: 'Budget & Logistique', type: 'action', desc: 'Sécuriser l’emplacement, le budget et le planning.', checklist: ['Valider le budget global et les inscriptions', 'Réserver le stand, transport et hébergement', 'Lister le matériel technique nécessaire'] },
                    { title: 'Supports & Identité', type: 'action', desc: 'Préparer kakémonos, cartes, démos et offres salon.', checklist: ['Commander les supports imprimés et visuels', 'Préparer la démonstration produit / offre spéciale', 'Créer un QR code de prise de contact'] },
                    { title: 'Communication & RDV', type: 'action', desc: 'Inviter clients et prospects avant l’ouverture.', checklist: ['Envoyer l’invitation aux contacts prioritaires', 'Planifier les rendez-vous clés sur place', 'Préparer les publications réseaux sociaux'] },
                    { title: 'Jour J & Suivi Leads', type: 'milestone', desc: 'Exécution terrain et relance rapide sous 48h.', checklist: ['Installer et vérifier le stand la veille', 'Qualifier chaque contact rencontré', 'Envoyer les emails de suivi sous 48h'] }
                ]
            };
        }
        if (/\b(sport|muscu|poids|sante|marathon|courir|physique)\b/.test(low)) {
            return {
                title: g.charAt(0).toUpperCase() + g.slice(1),
                icon: '🏋️',
                pillar: 'sante',
                vision: `Atteindre « ${g} » grâce à une progression régulière et mesurable.`,
                cards: [
                    { title: 'Bilan initial & Objectifs', type: 'action', desc: 'Mesurer le point de départ et fixer les repères.', checklist: ['Noter les mensurations et performances actuelles', 'Fixer un objectif précis à 90 jours', 'Planifier les jours fixes d’entraînement'] },
                    { title: 'Programme & Nutrition', type: 'action', desc: 'Structurer les séances et les apports quotidiens.', checklist: ['Définir le plan d’entraînement hebdomadaire', 'Préparer les repas simples et équilibrés', 'Sanctuariser 7h30–8h de sommeil'] },
                    { title: 'Exécution & Suivi hebdo', type: 'action', desc: 'Tenir la constance chaque semaine.', checklist: ['Cocher chaque séance dans l’Agenda', 'Augmenter progressivement les charges / distances', 'Faire un bilan chaque dimanche'] },
                    { title: 'Validation du palier', type: 'milestone', desc: 'Mesurer la transformation et fixer le niveau suivant.', checklist: ['Comparer les résultats avant / après', 'Célébrer la discipline tenue', 'Définir le prochain palier'] }
                ]
            };
        }
        return {
            title: g.charAt(0).toUpperCase() + g.slice(1),
            icon: '🚀',
            pillar: 'perso',
            vision: `Mener à bien « ${g} » étape par étape avec clarté et régularité.`,
            cards: [
                { title: 'Phase 1 · Cadrage & Vision', type: 'action', desc: `Clarifier l’objectif final et les critères de réussite de « ${g} ».`, checklist: ['Définir l’objectif précis et l’échéance', 'Lister les ressources et contraintes', 'Identifier la priorité n°1 pour démarrer'] },
                { title: 'Phase 2 · Préparation & Plan', type: 'action', desc: 'Rassembler les outils, contacts et éléments nécessaires.', checklist: ['Découper le travail en blocs concrets', 'Bloquer des créneaux dédiés dans l’Agenda', 'Réunir tous les documents / outils utiles'] },
                { title: 'Phase 3 · Exécution principale', type: 'action', desc: 'Avancer sur les livrables essentiels sans dispersion.', checklist: ['Réaliser le premier livrable concret', 'Contrôler la qualité à mi-parcours', 'Corriger et finaliser les détails'] },
                { title: 'Phase 4 · Finalisation & Bilan', type: 'milestone', desc: 'Livrer, valider et capitaliser sur le résultat.', checklist: ['Effectuer la vérification finale complète', 'Mettre en place / livrer officiellement', 'Noter les apprentissages clés'] }
            ]
        };
    }

    function parseAiBoardSpec(aiText, fallbackGoal) {
        const lines = String(aiText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        let title = fallbackGoal.charAt(0).toUpperCase() + fallbackGoal.slice(1);
        let vision = '';
        const cards = [];

        lines.forEach(line => {
            const tm = line.match(/^TITRE\s*:\s*(.+)$/i);
            if (tm) { title = tm[1].trim().slice(0, 90); return; }
            const vm = line.match(/^VISION\s*:\s*(.+)$/i);
            if (vm) { vision = vm[1].trim().slice(0, 220); return; }
            const cm = line.match(/^CARTE\s*\d*\s*:\s*(.+)$/i);
            if (cm) {
                const parts = cm[1].split('|').map(s => s.trim());
                const cTitle = (parts[0] || '').slice(0, 90);
                const cDesc = (parts[1] || '').slice(0, 200);
                const cTasks = (parts[2] || '').split(/[;,]/).map(s => s.trim()).filter(s => s.length >= 3).slice(0, 5);
                if (cTitle) {
                    cards.push({
                        title: cTitle,
                        desc: cDesc,
                        type: 'action',
                        checklist: cTasks.length ? cTasks : fallbackSubtasksForCard(cTitle, cDesc).slice(0, 3)
                    });
                }
            }
        });

        if (cards.length < 3) return null;
        cards[cards.length - 1].type = 'milestone';
        return {
            title,
            icon: '🚀',
            pillar: 'business',
            vision: vision || `Réussir « ${title} » de façon structurée.`,
            cards: cards.slice(0, 5)
        };
    }

    async function generateProjectBoard(goalText, opts) {
        opts = opts || {};
        const goal = String(goalText || '').trim();
        if (!goal) return { ok: false, reason: 'Décris d’abord ton objectif.' };
        if (!window.LP || !window.LP.Store) return { ok: false, reason: 'Module Projets non initialisé.' };

        let spec = null;
        if (!opts.offlineOnly) {
            const aiRaw = await runAiUtilityPrompt(
                "Tu es un architecte de projets expert. Crée un tableau de projet complet en français au format STRICT suivant (rien d'autre) :\n" +
                "TITRE: <titre court du projet>\n" +
                "VISION: <1 phrase d'objectif clair>\n" +
                "CARTE: <Nom étape 1> | <courte description> | <tâche 1> ; <tâche 2> ; <tâche 3>\n" +
                "CARTE: <Nom étape 2> | <courte description> | <tâche 1> ; <tâche 2> ; <tâche 3>\n" +
                "CARTE: <Nom étape 3> | <courte description> | <tâche 1> ; <tâche 2> ; <tâche 3>\n" +
                "CARTE: <Nom étape 4> | <courte description> | <tâche 1> ; <tâche 2> ; <tâche 3>",
                `Objectif de l'utilisateur : ${goal}`,
                460
            );
            if (aiRaw) spec = parseAiBoardSpec(aiRaw, goal);
        }
        if (!spec) spec = buildSmartFallbackBoard(goal);

        const uidFn = (window.LP.util && window.LP.util.uid) ? window.LP.util.uid : (() => 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
        const proj = window.LP.Store.createProject({
            title: spec.title,
            vision: spec.vision,
            objective: spec.vision,
            icon: spec.icon || '🚀',
            pillar: spec.pillar || 'business'
        });

        let prevId = proj.graph.nodes[0] ? proj.graph.nodes[0].id : null;
        spec.cards.forEach((c, idx) => {
            const node = window.LP.Store.addNode(proj.id, {
                type: c.type || 'action',
                title: c.title,
                description: c.desc || '',
                priority: idx === 0 ? 'high' : 'normal',
                checklist: (c.checklist || []).map(txt => ({ id: uidFn('c'), text: txt, done: false }))
            }, {
                connectFrom: prevId,
                connectPort: 'bottom',
                connectToPort: 'top',
                record: false
            });
            if (node) prevId = node.id;
        });

        if (typeof window.LP.Store.autoLayout === 'function') {
            window.LP.Store.autoLayout(proj.id, null, { record: false });
        }
        if (window.LP.History && typeof window.LP.History.clear === 'function') {
            window.LP.History.clear(proj.id);
        }

        if (opts.openProjectsTab && typeof window.switchTab === 'function') {
            window.switchTab('tab-projects');
        }
        notify(`✨ Tableau « ${proj.title} » créé (${spec.cards.length} étapes prêtes)`, 'success');
        return { ok: true, project: proj, cardsCount: spec.cards.length, cards: spec.cards };
    }

    // ----------------------------------------------------------------------
    // 6. ASSISTANT DE NOTES (STRUCTURER · RÉDIGER · EXTRAIRE ACTIONS)
    // ----------------------------------------------------------------------
    function mdToCleanNoteHtml(md) {
        const lines = String(md || '').split(/\r?\n/);
        const out = [];
        let inUl = false;
        lines.forEach(raw => {
            const l = raw.trim();
            if (!l) {
                if (inUl) { out.push('</ul>'); inUl = false; }
                return;
            }
            const h3 = l.match(/^###\s+(.+)$/);
            const h2 = l.match(/^##\s+(.+)$/);
            const h1 = l.match(/^#\s+(.+)$/);
            const li = l.match(/^[-*•]\s+(.+)$/) || l.match(/^\d+[.)]\s+(.+)$/);
            const fmt = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');

            if (h1) { if (inUl) { out.push('</ul>'); inUl = false; } out.push(`<h2>${fmt(h1[1])}</h2>`); }
            else if (h2) { if (inUl) { out.push('</ul>'); inUl = false; } out.push(`<h3>${fmt(h2[1])}</h3>`); }
            else if (h3) { if (inUl) { out.push('</ul>'); inUl = false; } out.push(`<h4>${fmt(h3[1])}</h4>`); }
            else if (li) {
                if (!inUl) { out.push('<ul>'); inUl = true; }
                out.push(`<li>${fmt(li[1])}</li>`);
            } else {
                if (inUl) { out.push('</ul>'); inUl = false; }
                out.push(`<p>${fmt(l)}</p>`);
            }
        });
        if (inUl) out.push('</ul>');
        return out.join('\n');
    }

    function fallbackStructureNote(title, plain) {
        const lines = plain.split(/\n+/).map(s => s.trim()).filter(Boolean);
        const actions = parseActionLinesFromText(plain);
        const html = [
            `<h2>${esc(title || 'Synthèse structurée')}</h2>`,
            `<h3>Points clés</h3>`,
            `<ul>${lines.slice(0, 8).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`,
            `<h3>Plan d’action</h3>`,
            `<ul>${actions.map(a => `<li><label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox"> <span>${esc(a)}</span></label></li>`).join('')}</ul>`
        ];
        return html.join('\n');
    }

    async function assistCurrentNote(mode) {
        const editor = document.getElementById('noteEditor');
        const titleEl = document.getElementById('notePageTitle');
        if (!editor || editor.style.display === 'none') {
            notify('Ouvre ou crée d’abord une page Note pour utiliser Mathias.', 'info');
            return;
        }
        const title = (titleEl && titleEl.value.trim()) || 'Ma note';
        const plain = stripHtml(editor.innerHTML);

        const statusBadge = document.getElementById('notesAiStatus');
        const setBusy = (txt) => { if (statusBadge) { statusBadge.textContent = txt || ''; statusBadge.style.display = txt ? 'inline-flex' : 'none'; } };

        if (mode === 'structure') {
            if (!plain) { notify('Écris d’abord quelques idées dans la note à structurer.', 'info'); return; }
            setBusy('⏳ Structuration…');
            const aiOut = await runAiUtilityPrompt(
                "Tu es un assistant éditorial expert. Structure proprement cette note en français avec des titres clairs (##), des puces (-) et une section '## Actions à mener' à la fin. Garde toutes les informations importantes, sans blabla inutile.",
                `Titre : ${title}\nContenu brut :\n${plain.slice(0, 1500)}`,
                580
            );
            editor.innerHTML = aiOut ? mdToCleanNoteHtml(aiOut) : fallbackStructureNote(title, plain);
            setBusy('');
            if (typeof window.autoSaveNote === 'function') window.autoSaveNote();
            notify('✨ Note structurée proprement par Mathias', 'success');
            return;
        }

        if (mode === 'draft') {
            setBusy('⏳ Rédaction…');
            const seed = plain || title;
            const aiOut = await runAiUtilityPrompt(
                "Tu es un rédacteur professionnel francophone. Rédige un contenu clair, structuré, professionnel et directement exploitable (avec ## titres et puces si pertinent) à partir du titre et des indications fournies.",
                `Titre : ${title}\nIndications / début de note :\n${seed.slice(0, 1200)}`,
                620
            );
            const draftedHtml = aiOut
                ? mdToCleanNoteHtml(aiOut)
                : `<h2>${esc(title)}</h2><p><strong>Objectif :</strong> Clarifier et développer les axes essentiels liés à « ${esc(title)} ».</p><h3>1. Contexte & enjeux</h3><p>${esc(plain || 'Décrire ici les éléments de contexte principaux.')}</p><h3>2. Points clés à retenir</h3><ul><li>Priorité principale à traiter en premier</li><li>Ressources et interlocuteurs clés</li><li>Résultat attendu et échéance</li></ul><h3>3. Prochaines étapes</h3><ul><li>Valider le plan d’action</li><li>Bloquer un créneau dans l’Agenda</li></ul>`;
            editor.innerHTML = plain ? (editor.innerHTML + '<hr style="margin:16px 0;opacity:0.25;">' + draftedHtml) : draftedHtml;
            setBusy('');
            if (typeof window.autoSaveNote === 'function') window.autoSaveNote();
            notify('✍️ Contenu rédigé par Mathias', 'success');
            return;
        }

        if (mode === 'extract') {
            if (!plain) { notify('Colle ou écris un texte dans la note pour en extraire les actions.', 'info'); return; }
            setBusy('⏳ Extraction…');
            const items = await extractActionItems(plain);
            setBusy('');
            if (!items.length) { notify('Aucune action détectée dans cette note.', 'info'); return; }
            const block = `<div style="margin-top:16px;padding:12px 14px;border-left:3px solid #2563eb;background:rgba(37,99,235,0.06);border-radius:6px;">` +
                `<div style="font-weight:700;margin-bottom:6px;">✅ Actions extraites par Mathias (${items.length})</div>` +
                `<ul style="margin:0;padding-left:18px;">` +
                items.map(it => `<li style="margin:4px 0;"><label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox"> <span>${esc(it)}</span></label></li>`).join('') +
                `</ul></div>`;
            editor.innerHTML = editor.innerHTML + block;
            if (typeof window.autoSaveNote === 'function') window.autoSaveNote();
            notify(`☑ ${items.length} actions extraites dans ta note`, 'success');
        }
    }

    // ----------------------------------------------------------------------
    // 6.5 DÉCOUPEUR D'OBJECTIFS ANTI-PROCRASTINATION (15-30 MIN -> AGENDA + NOUVELLE PAGE NOTE)
    // ----------------------------------------------------------------------
    function parseTimeRangeToMins(timeStr) {
        const m = String(timeStr || '').match(/(\d{1,2})\s*[h:]\s*(\d{2})?\s*[-–àa]\s*(\d{1,2})\s*[h:]\s*(\d{2})?/i);
        if (!m) return null;
        const s = parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) : 0);
        const e = parseInt(m[3], 10) * 60 + (m[4] ? parseInt(m[4], 10) : 0);
        return (Number.isFinite(s) && Number.isFinite(e) && e > s) ? [s, e] : null;
    }

    function fmtMins(mins) {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return pad2(h) + 'h' + pad2(m);
    }

    function formatShortDayFr(iso) {
        try {
            const d = parseIso(iso);
            const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
            return s.charAt(0).toUpperCase() + s.slice(1);
        } catch (e) {
            return iso;
        }
    }

    function getBusyIntervalsForDate(iso) {
        const d = getLiveAppData();
        if (!d) return [];
        const todayIso = d.currentDate || dateToIso(new Date());
        const tmrIso = addDaysIso(todayIso, 1);
        const dayRec = (d.days && d.days[iso]) || {};
        let list = Array.isArray(dayRec.schedule) ? dayRec.schedule.slice() : [];
        if (iso === todayIso && Array.isArray(d.schedule)) list = list.concat(d.schedule);
        if (iso === tmrIso && Array.isArray(d.tomorrowSchedule)) list = list.concat(d.tomorrowSchedule);

        const intervals = [];
        list.forEach(item => {
            const r = parseTimeRangeToMins(item && item.time);
            if (r) intervals.push(r);
        });
        return intervals;
    }

    function findFreeSlotOnDate(iso, durationMin, preferredStartMins) {
        const busy = getBusyIntervalsForDate(iso);
        // Fenêtres libres réalistes dans la journée (matin, après-midi, fin d'après-midi)
        const candidates = [
            preferredStartMins || 600, // 10h00
            660, // 11h00
            840, // 14h00
            900, // 15h00
            990, // 16h30
            540, // 09h00
            750, // 12h30
            1080, // 18h00
            1140  // 19h00
        ];
        const buffer = 10;
        for (let i = 0; i < candidates.length; i++) {
            const start = candidates[i];
            const end = start + durationMin;
            const overlaps = busy.some(([bs, be]) => start < (be + buffer) && end > (bs - buffer));
            if (!overlaps) return [start, end];
        }
        // Scan fin par tranches de 15 min de 08h30 à 20h30
        for (let s = 510; s <= 1230 - durationMin; s += 15) {
            const e = s + durationMin;
            const overlaps = busy.some(([bs, be]) => s < be && e > bs);
            if (!overlaps) return [s, e];
        }
        return [600, 600 + durationMin];
    }

    function fallbackMicroStepsForGoal(goal) {
        const g = String(goal || '').trim();
        const low = norm(g);

        if (/\b(appart|logement|maison|studio|louer|location|bail|coloc|quillan|immo)\b/.test(low)) {
            return [
                { duration: 20, text: `Définir les critères précis (loyer max, surface, quartier) pour « ${g} »` },
                { duration: 25, text: 'Rassembler le dossier locataire en PDF (pièce d’identité, justificatifs de revenus, avis d’imposition)' },
                { duration: 20, text: 'Demander la garantie Visale ou préparer le dossier garant en ligne' },
                { duration: 25, text: 'Créer des alertes automatiques sur Leboncoin, SeLoger et agences locales' },
                { duration: 20, text: 'Contacter 3 propriétaires ou agences avec un message prêt à envoyer' },
                { duration: 30, text: 'Planifier et confirmer les 2 premières visites dans l’agenda' }
            ];
        }
        if (/\b(caf|apl|dossier|impot|securite sociale|ameli|prefecture|administratif|pole emploi|france travail|banque)\b/.test(low)) {
            return [
                { duration: 15, text: `Créer ou vérifier l’accès à votre espace en ligne pour « ${g} »` },
                { duration: 25, text: 'Lister et scanner tous les justificatifs demandés en PDF dans un dossier dédié' },
                { duration: 20, text: 'Remplir la première partie du formulaire (situation personnelle et coordonnées)' },
                { duration: 25, text: 'Téléverser les pièces justificatives et vérifier qu’il ne manque rien' },
                { duration: 15, text: 'Valider l’envoi du dossier et enregistrer l’accusé de réception' },
                { duration: 15, text: 'Programmer un rappel de suivi à J+7 pour vérifier l’avancement' }
            ];
        }
        if (/\b(site|web|business|client|vente|offre|entreprise|projet|application|app)\b/.test(low)) {
            return [
                { duration: 20, text: `Écrire en 5 lignes l’objectif précis et le résultat attendu pour « ${g} »` },
                { duration: 25, text: 'Lister les 3 livrables indispensables (et supprimer tout le superflu)' },
                { duration: 30, text: 'Créer la maquette ou le premier brouillon concret de la version simple' },
                { duration: 25, text: 'Préparer les textes clés et rassembler les ressources nécessaires' },
                { duration: 30, text: 'Tester la première version et corriger les 3 points les plus importants' },
                { duration: 20, text: 'Publier / présenter la version prête et noter les premiers retours' }
            ];
        }
        return [
            { duration: 15, text: `Clarifier le résultat exact attendu et la première info manquante pour « ${g} »` },
            { duration: 20, text: 'Rassembler tous les documents, liens ou contacts nécessaires au même endroit' },
            { duration: 25, text: 'Faire la toute première démarche concrète (inscription, appel ou brouillon)' },
            { duration: 30, text: 'Avancer sur le cœur de l’action sans distraction (timer 30 min)' },
            { duration: 20, text: 'Vérifier les détails manquants et relancer les interlocuteurs si besoin' },
            { duration: 15, text: 'Finaliser, valider et archiver la preuve de réussite' }
        ];
    }

    function parseAiMicroSteps(aiText) {
        const lines = String(aiText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const steps = [];
        lines.forEach(line => {
            const m = line.match(/^(?:ETAPE\s*\d*\s*:|[-*•]|\d+[.)])\s*(?:(\d{2})\s*(?:min|m)?\s*[|:\-–]\s*)?(.+)$/i);
            if (m) {
                let dur = m[1] ? parseInt(m[1], 10) : 20;
                if (dur < 15) dur = 15;
                if (dur > 30) dur = 30;
                const txt = String(m[2] || '').replace(/^\d+\s*min\s*[:\-–|]\s*/i, '').trim();
                if (txt.length >= 6 && !/^(voici|bien sur|etapes)/i.test(norm(txt))) {
                    steps.push({ duration: dur, text: txt.charAt(0).toUpperCase() + txt.slice(1) });
                }
            }
        });
        return steps.slice(0, 7);
    }

    async function sliceGoalIntoWeekAndNote(goalText, opts) {
        opts = opts || {};
        const goal = String(goalText || '').trim();
        if (!goal) return { ok: false, reason: 'Indique ton objectif à découper.' };

        // 1. Découpage en micro-étapes de 15 à 30 min (IA Qwen 1.5B / Ollama + fallback intelligent)
        let steps = [];
        if (!opts.offlineOnly) {
            const aiRaw = await runAiUtilityPrompt(
                "Tu es un coach anti-procrastination français. Découpe ce gros objectif en 5 à 6 micro-étapes très concrètes, faisables chacune en 15 à 30 minutes maximum, dans l'ordre chronologique. " +
                "Format STRICT (une ligne par étape, rien d'autre) :\n" +
                "ETAPE: 20 | <action concrète commençant par un verbe>\n" +
                "ETAPE: 25 | <action concrète commençant par un verbe>",
                `Objectif à découper : ${goal}`,
                420
            );
            if (aiRaw) steps = parseAiMicroSteps(aiRaw);
        }
        if (steps.length < 3) steps = fallbackMicroStepsForGoal(goal);

        // 2. Placement automatique dans les créneaux libres de la semaine
        const d = getLiveAppData();
        const baseTodayIso = (d && d.currentDate) ? d.currentDate : dateToIso(new Date());
        const tmrIso = addDaysIso(baseTodayIso, 1);
        const preferredHours = [600, 840, 660, 900, 600, 840, 660]; // 10h, 14h, 11h, 15h...
        const planned = [];

        steps.forEach((step, idx) => {
            const targetIso = addDaysIso(baseTodayIso, idx); // réparti sur les jours de la semaine
            const [startMin, endMin] = findFreeSlotOnDate(targetIso, step.duration, preferredHours[idx % preferredHours.length]);
            const timeStr = `${fmtMins(startMin)} - ${fmtMins(endMin)}`;
            const shortTitle = `✂️ ${step.text.length > 68 ? step.text.slice(0, 65) + '…' : step.text}`;
            const block = {
                id: Date.now() + idx * 17 + Math.floor(Math.random() * 10),
                time: timeStr,
                title: shortTitle,
                desc: `Objectif : ${goal} (${step.duration} min · anti-procrastination)`,
                done: false
            };

            if (d) {
                const dayData = (typeof window.getDayData === 'function')
                    ? window.getDayData(targetIso)
                    : ((d.days = d.days || {}), (d.days[targetIso] = d.days[targetIso] || { schedule: [], victories: [] }));
                if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
                dayData.schedule.push(block);

                if (targetIso === baseTodayIso) {
                    if (!Array.isArray(d.schedule)) d.schedule = [];
                    d.schedule.push(block);
                }
                if (targetIso === tmrIso) {
                    if (!Array.isArray(d.tomorrowSchedule)) d.tomorrowSchedule = [];
                    d.tomorrowSchedule.push(block);
                    d.tomorrowPrepared = true;
                }
            }

            planned.push({
                iso: targetIso,
                dayLabel: formatShortDayFr(targetIso),
                time: timeStr,
                duration: step.duration,
                text: step.text
            });
        });

        // 3. Création d'une NOUVELLE PAGE NOTE structurée avec le plan complet
        const totalMin = planned.reduce((s, p) => s + p.duration, 0);
        const noteTitle = `✂️ Plan · ${goal.charAt(0).toUpperCase() + goal.slice(1)}`;
        const noteHtml = [
            `<h2>✂️ ${esc(goal.charAt(0).toUpperCase() + goal.slice(1))}</h2>`,
            `<p><strong>Plan anti-procrastination généré par Mathias</strong> — ${planned.length} micro-étapes (total ~${totalMin} min) automatiquement placées dans vos créneaux libres de la semaine.</p>`,
            `<h3>📅 Planning des micro-étapes (15–30 min)</h3>`,
            `<ul style="list-style:none;padding-left:0;margin:10px 0;">`,
            ...planned.map((p, i) =>
                `<li style="margin:8px 0;padding:8px 12px;border:1px solid #d0d5dd;border-radius:8px;background:#ffffff;">` +
                `<label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;">` +
                `<input type="checkbox" style="margin-top:4px;">` +
                `<span><strong>${esc(p.dayLabel)} · ${esc(p.time)}</strong> <span style="color:#2563eb;font-weight:600;">(${p.duration} min)</span><br>Étape ${i + 1} : ${esc(p.text)}</span>` +
                `</label></li>`
            ),
            `</ul>`,
            `<div style="margin-top:14px;padding:10px 14px;border-left:3px solid #10b981;background:rgba(16,185,129,0.08);border-radius:6px;">` +
            `<strong>💡 Règle anti-procrastination :</strong> ne regarde pas toute la montagne — lance simplement le chrono sur <strong>l’Étape 1 (${planned[0].duration} min)</strong>. Chaque créneau est déjà bloqué dans ton Agenda.` +
            `</div>`
        ].join('\n');

        let createdPage = null;
        if (d) {
            const notes = (typeof window.getNotesData === 'function')
                ? window.getNotesData()
                : (d.notes = d.notes || { pages: [], folders: ['📋 Projets'], activePageId: null });
            createdPage = {
                id: Date.now() + 99,
                title: noteTitle,
                content: noteHtml,
                folder: '📋 Projets',
                tags: 'objectif, plan, anti-procrastination',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            notes.pages.unshift(createdPage);
            notes.activePageId = createdPage.id;
        }

        try { if (typeof window.logActivity === 'function') window.logActivity('Mathias IA', `Objectif découpé (${planned.length} micro-étapes) : ${goal}`); } catch (e) {}
        try { if (typeof window.saveToStorage === 'function') window.saveToStorage(); } catch (e) {}
        try { if (typeof window.renderExecutionSchedule === 'function') window.renderExecutionSchedule(); } catch (e) {}
        try { if (typeof window.renderCockpit === 'function') window.renderCockpit(); } catch (e) {}
        try { if (typeof window.renderRealityAgenda === 'function') window.renderRealityAgenda(); } catch (e) {}
        try { if (typeof window.renderNotesSidebar === 'function') window.renderNotesSidebar(); } catch (e) {}
        if (createdPage && typeof window.openNotePage === 'function') {
            try { window.openNotePage(createdPage.id); } catch (e) {}
        }
        if (opts.openNotesTab && typeof window.switchTab === 'function') {
            window.switchTab('tab-notes');
        }

        notify(`✂️ ${planned.length} micro-étapes placées dans l’Agenda + nouvelle Note créée !`, 'success');
        return { ok: true, goal, planned, notePage: createdPage };
    }

    function openGoalSlicerModal(prefill) {
        let overlay = document.getElementById('mathiasSlicerModal');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'mathiasSlicerModal';
            overlay.className = 'mth-modal-backdrop';
            overlay.innerHTML = `
                <div class="mth-modal-card" role="dialog" aria-modal="true" aria-label="Découpeur d'Objectifs Anti-procrastination">
                    <div class="mth-modal-head">
                        <div class="mth-modal-title">✂️ Découpeur d’Objectifs (Anti-procrastination)</div>
                        <button type="button" class="mth-modal-close" id="mthSlicerClose" aria-label="Fermer">✕</button>
                    </div>
                    <p class="mth-modal-sub">Entre un gros objectif. Mathias le découpe en micro-étapes de <strong>15 à 30 min</strong>, les place dans tes <strong>créneaux libres de la semaine</strong> et écrit tout dans une <strong>nouvelle page Notes</strong>.</p>
                    <textarea id="mthSlicerInput" class="mth-modal-textarea" rows="3" placeholder="Ex : Trouver un appartement à Quillan · Régler mon dossier CAF…"></textarea>
                    <div class="mth-modal-chips">
                        <button type="button" class="mth-modal-chip" data-goal="Trouver un appartement à Quillan">🏠 Trouver un appartement à Quillan</button>
                        <button type="button" class="mth-modal-chip" data-goal="Régler mon dossier CAF">📄 Régler mon dossier CAF</button>
                        <button type="button" class="mth-modal-chip" data-goal="Préparer et envoyer mes candidatures">💼 Préparer mes candidatures</button>
                    </div>
                    <div class="mth-modal-foot">
                        <span id="mthSlicerStatus" class="mth-modal-status"></span>
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="mth-btn-ghost" id="mthSlicerCancel">Annuler</button>
                            <button type="button" class="mth-btn-primary" id="mthSlicerRun">✂️ Découper & planifier</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);

            const close = () => { overlay.classList.remove('is-open'); };
            overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
            overlay.querySelector('#mthSlicerClose').addEventListener('click', close);
            overlay.querySelector('#mthSlicerCancel').addEventListener('click', close);
            overlay.querySelectorAll('.mth-modal-chip').forEach(btn => {
                btn.addEventListener('click', () => {
                    const inp = overlay.querySelector('#mthSlicerInput');
                    if (inp) { inp.value = btn.getAttribute('data-goal') || ''; inp.focus(); }
                });
            });
            overlay.querySelector('#mthSlicerRun').addEventListener('click', async () => {
                const inp = overlay.querySelector('#mthSlicerInput');
                const runBtn = overlay.querySelector('#mthSlicerRun');
                const st = overlay.querySelector('#mthSlicerStatus');
                const goal = inp ? inp.value.trim() : '';
                if (!goal) { if (inp) inp.focus(); return; }
                runBtn.disabled = true;
                st.textContent = '⏳ Découpage en micro-étapes & placement dans l’Agenda…';
                try {
                    const res = await sliceGoalIntoWeekAndNote(goal, { openNotesTab: true });
                    if (res && res.ok) close();
                    else st.textContent = res && res.reason ? res.reason : 'Erreur.';
                } finally {
                    runBtn.disabled = false;
                    st.textContent = '';
                }
            });
        }
        const inp = overlay.querySelector('#mthSlicerInput');
        if (inp) {
            inp.value = prefill || '';
            setTimeout(() => inp.focus(), 50);
        }
        overlay.classList.add('is-open');
    }

    // ----------------------------------------------------------------------
    // 7. MODALE ÉPURÉE : GÉNÉRER UN TABLEAU COMPLET AVEC MATHIAS
    // ----------------------------------------------------------------------
    function openBoardGeneratorModal(prefill) {
        let overlay = document.getElementById('mathiasBoardModal');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'mathiasBoardModal';
            overlay.className = 'mth-modal-backdrop';
            overlay.innerHTML = `
                <div class="mth-modal-card" role="dialog" aria-modal="true" aria-label="Générer un projet avec Mathias">
                    <div class="mth-modal-head">
                        <div class="mth-modal-title">✨ Générer un tableau de projet complet</div>
                        <button type="button" class="mth-modal-close" id="mthBoardClose" aria-label="Fermer">✕</button>
                    </div>
                    <p class="mth-modal-sub">Décris ton objectif en une phrase. Mathias crée un workflow prêt à l’emploi avec ses étapes, descriptions et checklists.</p>
                    <textarea id="mthBoardGoalInput" class="mth-modal-textarea" rows="3" placeholder="Ex : Lancer un site web professionnel · Préparer un salon · Créer mon offre de coaching…"></textarea>
                    <div class="mth-modal-chips">
                        <button type="button" class="mth-modal-chip" data-goal="Lancer un site web">🌐 Lancer un site web</button>
                        <button type="button" class="mth-modal-chip" data-goal="Préparer un salon professionnel">🎪 Préparer un salon</button>
                        <button type="button" class="mth-modal-chip" data-goal="Programme de transformation physique 90 jours">🏋️ Transformation 90 jours</button>
                    </div>
                    <div class="mth-modal-foot">
                        <span id="mthBoardStatus" class="mth-modal-status"></span>
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="mth-btn-ghost" id="mthBoardCancel">Annuler</button>
                            <button type="button" class="mth-btn-primary" id="mthBoardRun">✨ Générer le tableau</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);

            const close = () => { overlay.classList.remove('is-open'); };
            overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
            overlay.querySelector('#mthBoardClose').addEventListener('click', close);
            overlay.querySelector('#mthBoardCancel').addEventListener('click', close);
            overlay.querySelectorAll('.mth-modal-chip').forEach(btn => {
                btn.addEventListener('click', () => {
                    const inp = overlay.querySelector('#mthBoardGoalInput');
                    if (inp) { inp.value = btn.getAttribute('data-goal') || ''; inp.focus(); }
                });
            });
            overlay.querySelector('#mthBoardRun').addEventListener('click', async () => {
                const inp = overlay.querySelector('#mthBoardGoalInput');
                const runBtn = overlay.querySelector('#mthBoardRun');
                const st = overlay.querySelector('#mthBoardStatus');
                const goal = inp ? inp.value.trim() : '';
                if (!goal) { if (inp) inp.focus(); return; }
                runBtn.disabled = true;
                st.textContent = '⏳ Mathias structure les étapes et checklists…';
                try {
                    const res = await generateProjectBoard(goal, { openProjectsTab: true });
                    if (res && res.ok) close();
                    else st.textContent = res && res.reason ? res.reason : 'Erreur de génération.';
                } finally {
                    runBtn.disabled = false;
                    st.textContent = '';
                }
            });
        }
        const inp = overlay.querySelector('#mthBoardGoalInput');
        if (inp) {
            inp.value = prefill || '';
            setTimeout(() => inp.focus(), 50);
        }
        overlay.classList.add('is-open');
    }

    // Exports globaux propres et structurés
    window.MathiasBrain = {
        buildContext: buildOmniscientContext,
        getAllProjectsSummary: getAllProjectsSummary,
        searchNotesChunks: searchNotesChunks
    };

    window.MathiasStudio = {
        generateProjectBoard: generateProjectBoard,
        generateSubtasksForNode: generateSubtasksForNode,
        extractActionsIntoNode: extractActionsIntoNode,
        extractActionItems: extractActionItems,
        assistCurrentNote: assistCurrentNote,
        openBoardGeneratorModal: openBoardGeneratorModal,
        sliceGoalIntoWeekAndNote: sliceGoalIntoWeekAndNote,
        openGoalSlicerModal: openGoalSlicerModal
    };
})();
