// ==========================================================================
// MODULE 09 — MON BOT (INTERFACE CHAT IA TEMPORAIRE + COMMANDES LOCALES)
// - Interface de discussion épurée, prête pour le branchement futur du bot
// - Fils de discussion locaux persistés (créer / changer / vider)
// - Commandes rapides connectées en direct aux données locales :
//   /bilan · /agenda · /urgences · /habitudes · /projets · /citation
// - Panneau de configuration endpoint prêt pour Ollama / API distante plus tard
// ==========================================================================
(function (global) {
  'use strict';

  const QUICK_PROMPTS = [
    { label: '/bilan',     text: '/bilan' },
    { label: '/agenda',    text: '/agenda' },
    { label: '/urgences',  text: '/urgences' },
    { label: '/habitudes', text: '/habitudes' },
    { label: '/projets',   text: '/projets' },
    { label: '/citation',  text: '/citation' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMsgHtml(text) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch (e) {
      return '';
    }
  }

  function createBotChatModule(app) {
    const state = {
      activeThreadId: null,
      draft: ''
    };

    function getThreads() {
      const data = app.store.getData();
      if (!Array.isArray(data.botThreads) || !data.botThreads.length) {
        data.botThreads = [{
          id: app.store.uid('th'),
          title: 'Session Principale',
          updatedAt: new Date().toISOString(),
          messages: []
        }];
      }
      return data.botThreads;
    }

    function getActiveThread() {
      const threads = getThreads();
      let th = threads.find(t => t.id === state.activeThreadId);
      if (!th) {
        th = threads[0];
        state.activeThreadId = th.id;
      }
      return th;
    }

    function buildLocalReply(userText) {
      const q = String(userText || '').trim().toLowerCase();
      const data = app.store.getData();
      const stats = app.store.getQuickStats();
      const today = app.store.todayIso();

      if (q.includes('/bilan') || q.includes('bilan') || q.includes('résumé') || q.includes('resume')) {
        const nextVic = (data.ruleOfThree || []).find(v => !v.done);
        return [
          `**Bilan temps réel (${today})**`,
          `• Indice global d’exécution : **${stats.globalScore}%**`,
          `• Top 3 Victoires : **${stats.victoriesDone}/3**${nextVic ? ` (prochaine : ${nextVic.text})` : ' (toutes validées !)'}`,
          `• Habitudes du jour : **${stats.habitTodayDone}/${stats.habitTotal}** (${stats.habitTodayPct}%)`,
          `• Tâches ouvertes : **${stats.openTodos}** dont **${stats.urgentTodos} urgente(s)**`,
          `• Deep Work aujourd’hui : **${stats.focusMinutesToday} min** · Projets : **${stats.projectProgress}%**`
        ].join('\n');
      }

      if (q.includes('/agenda') || q.includes('agenda') || q.includes('créneau') || q.includes('programme')) {
        const evs = (data.events || [])
          .filter(e => e.date === today)
          .sort((a, b) => String(a.start).localeCompare(String(b.start)));
        if (!evs.length) return `Aucun créneau enregistré dans votre Agenda pour aujourd’hui (${today}).`;
        return [
          `**Agenda du jour (${evs.length} créneaux)**`,
          ...evs.map(e => `• ${e.done ? '✓' : '○'} **${e.start}–${e.end}** · ${e.title} (${e.category})`)
        ].join('\n');
      }

      if (q.includes('/urgences') || q.includes('urgent') || q.includes('tâche') || q.includes('todo')) {
        const urg = (data.generalTodos || []).filter(t => !t.trashed && !t.done && t.status === 'urgent');
        const imp = (data.generalTodos || []).filter(t => !t.trashed && !t.done && t.status === 'important');
        const lines = [`**Priorités To-Do actives** (${stats.openTodos} ouvertes)`];
        if (urg.length) {
          lines.push('**Urgent :**');
          urg.slice(0, 5).forEach(t => lines.push(`• [${t.code}] ${t.text}${t.dueDate ? ` (${t.dueDate})` : ''}`));
        } else {
          lines.push('• Aucune tâche urgente en attente.');
        }
        if (imp.length) {
          lines.push('**Important :**');
          imp.slice(0, 4).forEach(t => lines.push(`• [${t.code}] ${t.text}`));
        }
        return lines.join('\n');
      }

      if (q.includes('/habitudes') || q.includes('habitude') || q.includes('rituel')) {
        const mk = app.store.monthKeyOf(new Date());
        const dStr = String(new Date().getDate());
        const todoHab = (data.habits || []).filter(h => !(h.checks && h.checks[mk] && h.checks[mk][dStr]));
        if (!todoHab.length) return `**100 % des habitudes validées aujourd’hui !** Excellente discipline.`;
        return [
          `**Rituels restants aujourd’hui (${stats.habitTodayDone}/${stats.habitTotal} · ${stats.habitTodayPct}%)**`,
          ...todoHab.map(h => `• ${h.emoji || '•'} ${h.name}`)
        ].join('\n');
      }

      if (q.includes('/projets') || q.includes('projet') || q.includes('workflow')) {
        const projs = data.projects || [];
        if (!projs.length) return 'Aucun projet enregistré pour le moment.';
        return [
          `**Portefeuille Projets (${projs.length})**`,
          ...projs.map(p => {
            const wf = p.workflows || [];
            const dn = wf.filter(w => w.done).length;
            const pct = wf.length ? Math.round((dn / wf.length) * 100) : 0;
            return `• **P${p.priority || 2} · ${p.title}** — ${pct}% (${dn}/${wf.length} étapes)`;
          })
        ].join('\n');
      }

      if (q.includes('/citation') || q.includes('citation') || q.includes('motivat')) {
        const qt = app.store.nextDailyQuote();
        return `« ${qt.text} »\n— **${qt.author}**`;
      }

      return [
        `Message bien reçu dans l’interface **Mon Bot** (mode local temporaire).`,
        `Quand vous connecterez votre bot final dans l’icône réglages en haut à droite, vos messages seront relayés automatiquement.`,
        `En attendant, utilisez **/bilan**, **/agenda**, **/urgences**, **/habitudes**, **/projets** ou **/citation** pour interroger votre agenda local en direct.`
      ].join('\n\n');
    }

    function sendMessage(rawText) {
      const text = String(rawText || '').trim();
      if (!text) return;
      const th = getActiveThread();
      const nowIso = new Date().toISOString();
      th.messages.push({ id: app.store.uid('msg'), role: 'user', time: nowIso, text });
      if (th.messages.length <= 2 && th.title === 'Nouvelle discussion') {
        th.title = text.slice(0, 26);
      }
      const reply = buildLocalReply(text);
      th.messages.push({ id: app.store.uid('msg'), role: 'assistant', time: new Date().toISOString(), text: reply });
      th.updatedAt = new Date().toISOString();
      state.draft = '';
      app.store.save('bot_message');
      app.rerenderActiveModule();
      const scroller = document.getElementById('botMsgScroll');
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }

    function openBotConfigSheet() {
      const cfg = app.store.getData().botConfig || {};
      const bodyHtml = `
        <p class="mros-pr-tpl-intro">Interface temporaire prête pour brancher votre bot personnel (Ollama local, serveur privé ou webhook API).</p>
        <div class="mros-field">
          <label class="mros-field-label" for="botNameInp">Nom affiché du Bot</label>
          <input id="botNameInp" class="mros-input" type="text" value="${esc(cfg.botName || 'Mon Bot · My Reality')}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="botEndpointInp">URL Endpoint Bot (optionnel · pour plus tard)</label>
          <input id="botEndpointInp" class="mros-input" type="url" value="${esc(cfg.endpoint || '')}" placeholder="Ex : http://127.0.0.1:11434/api/chat">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="botSysInp">Consigne système</label>
          <textarea id="botSysInp" class="mros-textarea">${esc(cfg.systemPrompt || '')}</textarea>
        </div>
      `;
      app.openSheet('Configuration Mon Bot', bodyHtml, `
        <button type="button" id="botClearThread" class="mros-btn mros-btn-danger">Vider ce fil</button>
        <button type="button" id="botSaveCfg" class="mros-btn mros-btn-primary">Enregistrer</button>
      `, () => {
        document.getElementById('botSaveCfg').addEventListener('click', () => {
          const data = app.store.getData();
          data.botConfig = {
            botName: (document.getElementById('botNameInp').value || '').trim() || 'Mon Bot',
            endpoint: (document.getElementById('botEndpointInp').value || '').trim(),
            model: (document.getElementById('botEndpointInp').value || '').trim() ? 'Endpoint configuré' : 'Mode Local (en attente connexion)',
            systemPrompt: (document.getElementById('botSysInp').value || '').trim()
          };
          app.store.save('bot_cfg');
          app.closeSheet();
          app.toast('Configuration Bot enregistrée');
          app.rerenderActiveModule();
        });

        document.getElementById('botClearThread').addEventListener('click', () => {
          const th = getActiveThread();
          th.messages = [];
          app.store.save('bot_clear');
          app.closeSheet();
          app.toast('Fil de discussion vidé');
          app.rerenderActiveModule();
        });
      });
    }

    return {
      topActionsHtml: () => `
        <button type="button" class="mros-btn-icon" id="botNewThreadBtn" title="Nouvelle discussion">${global.MrosIcons.get('plus')}</button>
        <button type="button" class="mros-btn-icon" id="botCfgBtn" title="Configuration Bot">${global.MrosIcons.get('sliders')}</button>
      `,
      render: () => {
        const data = app.store.getData();
        const cfg = data.botConfig || {};
        const threads = getThreads();
        const active = getActiveThread();
        const connected = !!(cfg.endpoint && cfg.endpoint.trim());

        return `
          <div class="mros-bot-shell">
            <div class="mros-bot-status-bar">
              <span class="mros-bot-dot ${connected ? 'is-live' : ''}"></span>
              <div class="mros-bot-status-txt">
                <strong>${esc(cfg.botName || 'Mon Bot · My Reality')}</strong>
                <span>${connected ? 'Endpoint prêt' : 'Interface locale active · Connexion bot à venir'}</span>
              </div>
            </div>

            ${threads.length > 1 ? `
              <div class="mros-chip-row mros-bot-threads">
                ${threads.map(t => `
                  <button type="button" class="mros-chip ${t.id === active.id ? 'is-active' : ''}" data-bot-thread="${esc(t.id)}">${esc(t.title)}</button>
                `).join('')}
              </div>
            ` : ''}

            <div class="mros-bot-messages" id="botMsgScroll">
              ${(active.messages || []).length ? active.messages.map(m => `
                <div class="mros-bot-msg is-${m.role}">
                  <div class="mros-bot-bubble">
                    <div class="mros-bot-bubble-txt">${formatMsgHtml(m.text)}</div>
                    <span class="mros-bot-bubble-time">${esc(formatTime(m.time))}</span>
                  </div>
                </div>
              `).join('') : `
                <div class="mros-empty">Nouvelle session prête.<br>Utilisez une commande rapide ci-dessous ou écrivez votre message.</div>
              `}
            </div>

            <div class="mros-chip-row mros-bot-quick">
              ${QUICK_PROMPTS.map(p => `<button type="button" class="mros-chip" data-bot-quick="${esc(p.text)}">${esc(p.label)}</button>`).join('')}
            </div>

            <div class="mros-bot-composer">
              <input id="botComposerInp" class="mros-input" type="text" value="${esc(state.draft)}" placeholder="Écrire à Mon Bot ou /bilan…">
              <button type="button" id="botSendBtn" class="mros-btn mros-btn-primary mros-bot-send" aria-label="Envoyer">
                ${global.MrosIcons.get('send')}
              </button>
            </div>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        if (topEl) {
          const cfgBtn = topEl.querySelector('#botCfgBtn');
          if (cfgBtn) cfgBtn.addEventListener('click', openBotConfigSheet);
          const newBtn = topEl.querySelector('#botNewThreadBtn');
          if (newBtn) {
            newBtn.addEventListener('click', () => {
              const threads = getThreads();
              const id = app.store.uid('th');
              threads.unshift({ id, title: 'Nouvelle discussion', updatedAt: new Date().toISOString(), messages: [] });
              state.activeThreadId = id;
              app.store.save('bot_new_thread');
              app.rerenderActiveModule();
            });
          }
        }

        bodyEl.querySelectorAll('[data-bot-thread]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.activeThreadId = btn.getAttribute('data-bot-thread');
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-bot-quick]').forEach(btn => {
          btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-bot-quick')));
        });

        const inp = bodyEl.querySelector('#botComposerInp');
        const sendBtn = bodyEl.querySelector('#botSendBtn');
        if (inp) {
          inp.addEventListener('input', () => { state.draft = inp.value || ''; });
          inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              sendMessage(inp.value);
            }
          });
        }
        if (sendBtn) {
          sendBtn.addEventListener('click', () => sendMessage(inp ? inp.value : state.draft));
        }

        const scroller = bodyEl.querySelector('#botMsgScroll');
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      }
    };
  }

  global.MrosModBot = { create: createBotChatModule };
})(window);
