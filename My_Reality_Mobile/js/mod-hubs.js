// ==========================================================================
// MODULES 08 & 09 — OUTILS (HUB + FOCUS / DÉPENSES / SÉANCES)
//                 & LOGICIELS (MON BOT IA · SUITE APPS · COFFRE LOCAL)
// Architecture institutionnelle sobre : 70 % monochrome #080808/#111111 +
// 30 % accents dorés champagne & sémantiques PC, barre widget inférieure
// ==========================================================================
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ========================================================================
  // MODULE 08 — OUTILS (CATALOGUE PC + FOCUS + DÉPENSES + SÉANCES)
  // ========================================================================
  function createOutilsModule(app) {
    const state = {
      subPage: 'catalog' // 'catalog' | 'focus' | 'expenses' | 'sessions'
    };

    function renderCatalog() {
      const stats = app.store.getQuickStats();
      const cards = [
        {
          id: 'focus',
          icon: 'focus',
          title: 'Focus · Deep Work',
          status: 'Activé',
          metric: `${stats.focusMinutesToday} min aujourd’hui`,
          desc: 'Chronomètre circulaire haute précision, croissance botanique en 5 stades et bouclier anti-distraction.',
          cta: 'Ouvrir →'
        },
        {
          id: 'expenses',
          icon: 'expenses',
          title: 'Dépenses & Budget',
          status: 'Activé',
          metric: `${stats.monthExpenses} € ce mois`,
          desc: 'Suivi mensuel du plafond, projection fin de mois, catégories et journal des charges.',
          cta: 'Ouvrir →'
        },
        {
          id: 'sessions',
          icon: 'sessions',
          title: 'Séances Sport',
          status: 'Activé',
          metric: `${stats.sportSessionsCount} séances`,
          desc: 'Carnet d’entraînement, intensité RPE 1–10, modèles de séances et chrono repos intégré.',
          cta: 'Ouvrir →'
        },
        {
          id: 'jump_usb',
          icon: 'download',
          title: 'Sauvegarde Clé USB',
          status: 'Local 100 %',
          metric: 'JSON Portable',
          desc: 'Exporter et restaurer l’intégralité de votre base locale entre PC et mobile sans cloud.',
          cta: 'Gérer →'
        },
        {
          id: 'jump_split',
          icon: 'scissors',
          title: 'Découpeur d’Objectif',
          status: 'Activé',
          metric: '5 jalons auto',
          desc: 'Transforme un grand objectif en feuille de route structurée directement dans Projets.',
          cta: 'Lancer →'
        }
      ];

      return `
        <div class="dp-pc-single-scroll">
          <div class="mros-card mros-hub-banner" style="padding:10px 12px;">
            <div class="mros-hb-chart-kicker">SUITE D’OUTILS OPÉRATIONNELS · PAYSAGE PC</div>
            <p class="mros-hub-banner-txt">Basculez instantanément via la colonne gauche entre le Catalogue, Focus Deep Work, Dépenses et Séances Sport.</p>
          </div>
          <div class="pc-cards-3">
            ${cards.map(c => `
              <button type="button" class="mros-card mros-hub-card" data-outil-open="${esc(c.id)}">
                <div class="mros-hub-card-top">
                  <span class="mros-hub-ico">${global.MrosIcons.get(c.icon)}</span>
                  <span class="mros-hub-status">${esc(c.status)}</span>
                </div>
                <strong class="mros-hub-title">${esc(c.title)}</strong>
                <span class="mros-hub-metric">${esc(c.metric)}</span>
                <p class="mros-hub-desc">${esc(c.desc)}</p>
                <span class="mros-hub-cta">${esc(c.cta)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    const OUTILS_NAV = [
      { id: 'catalog',  label: 'Catalogue', icon: '⚡' },
      { id: 'focus',    label: 'Focus',     icon: '🎯' },
      { id: 'expenses', label: 'Dépenses',  icon: '💳' },
      { id: 'sessions', label: 'Séances',   icon: '🏋️' }
    ];

    return {
      setSubPage: id => {
        if (['catalog', 'focus', 'expenses', 'sessions'].includes(id)) state.subPage = id;
      },
      topActionsHtml: () => {
        if (state.subPage !== 'catalog' && app.subModules && app.subModules[state.subPage]) {
          return app.subModules[state.subPage].topActionsHtml();
        }
        return '';
      },
      render: () => {
        const rightHtml = state.subPage !== 'catalog' && app.subModules && app.subModules[state.subPage]
          ? app.subModules[state.subPage].render()
          : renderCatalog();
        return `
          <div class="pc-shell hub-pc-shell">
            <aside class="pc-sidebar">
              <div class="pc-sb-kicker">OUTILS · PC</div>
              ${OUTILS_NAV.map(it => `
                <button type="button" class="pc-sb-btn ${state.subPage === it.id ? 'is-active' : ''}" data-outil-nav="${it.id}">
                  <span class="pc-sb-ico">${it.icon}</span>
                  <span>${it.label}</span>
                </button>
              `).join('')}
            </aside>
            <section class="pc-main hub-pc-main">
              ${rightHtml}
            </section>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        bodyEl.querySelectorAll('[data-outil-nav]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.subPage = btn.getAttribute('data-outil-nav') || 'catalog';
            app.rerenderActiveModule();
          });
        });

        const mainPane = bodyEl.querySelector('.hub-pc-main') || bodyEl;
        if (state.subPage !== 'catalog' && app.subModules && app.subModules[state.subPage]) {
          app.subModules[state.subPage].bind(mainPane, topEl);
          return;
        }
        mainPane.querySelectorAll('[data-outil-open]').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-outil-open');
            if (target === 'jump_usb') {
              app.openModule('settings', 'usb');
            } else if (target === 'jump_split') {
              app.openModule('projects');
            } else if (['focus', 'expenses', 'sessions'].includes(target)) {
              state.subPage = target;
              app.rerenderActiveModule();
            }
          });
        });
      }
    };
  }

  // ========================================================================
  // MODULE 09 — LOGICIELS (MON BOT IA · SUITE APPS · COFFRE LOCAL)
  // ========================================================================
  function createLogicielsModule(app) {
    const state = {
      subPage: 'bot' // 'bot' | 'suite' | 'vault'
    };

    function openVaultSheet(editId) {
      const data = app.store.getData();
      if (!Array.isArray(data.vaultItems)) data.vaultItems = [];
      const existing = editId ? data.vaultItems.find(v => v.id === editId) : null;
      const item = existing || { title: '', tag: 'PRIVÉ', content: '' };

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="vlTitle">Intitulé de l’archive</label>
          <input id="vlTitle" class="mros-input" type="text" value="${esc(item.title)}" placeholder="Ex : Procédure clé USB, Accès locaux…">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="vlTag">Classification</label>
          <input id="vlTag" class="mros-input" type="text" value="${esc(item.tag || 'PRIVÉ')}" placeholder="SYSTÈME, CAP, PRIVÉ">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="vlContent">Contenu stocké 100 % localement</label>
          <textarea id="vlContent" class="mros-textarea" placeholder="Informations stockées exclusivement sur cet appareil…">${esc(item.content || '')}</textarea>
        </div>
      `;
      const footHtml = `
        ${existing ? `<button type="button" id="vlDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="vlSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Archiver'}</button>
      `;

      app.openSheet(existing ? 'Archive Coffre Local' : 'Nouvelle archive Coffre', bodyHtml, footHtml, () => {
        document.getElementById('vlSaveBtn').addEventListener('click', () => {
          const title = (document.getElementById('vlTitle').value || '').trim();
          if (!title) { app.toast('Titre requis'); return; }
          const payload = {
            title,
            tag: (document.getElementById('vlTag').value || 'PRIVÉ').trim().toUpperCase(),
            content: (document.getElementById('vlContent').value || '').trim(),
            updatedAt: new Date().toISOString()
          };
          if (existing) Object.assign(existing, payload);
          else data.vaultItems.unshift(Object.assign({ id: app.store.uid('vl') }, payload));
          app.store.save('vault_save');
          app.closeSheet();
          app.toast(existing ? 'Archive mise à jour' : 'Ajoutée au Coffre local');
          app.rerenderActiveModule();
        });
        const delBtn = document.getElementById('vlDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.vaultItems = data.vaultItems.filter(v => v.id !== existing.id);
            app.store.save('vault_del');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }
      });
    }

    function renderSuite() {
      const apps = [
        { id: 'bot', icon: 'bot', title: 'Mon Bot · Interface Chat IA', status: 'Actif', desc: 'Chat local avec commandes /bilan, /agenda, /urgences, /habitudes et branchement API/Ollama prêt.' },
        { id: 'vault', icon: 'lock', title: 'Coffre Local Privé', status: 'Actif', desc: 'Archives stratégiques stockées uniquement sur cet appareil et exportables sur clé USB.' },
        { id: 'crm_soon', icon: 'logiciels', title: 'Logiciel CRM Commercial', status: 'Phase suivante', desc: 'Pipeline clients, contrats et suivi commercial — prévu dans la prochaine itération dédiée.' },
        { id: 'studio_soon', icon: 'sparkles', title: 'Studio & Automatisations', status: 'Phase suivante', desc: 'Extensions créatives et connecteurs externes — réservé pour l’étape suivante.' }
      ];

      return `
        <div class="dp-pc-single-scroll">
          <div class="mros-card mros-hub-banner" style="padding:10px 12px;">
            <div class="mros-hb-chart-kicker">LOGICIELS & EXTENSIONS MY REALITY</div>
            <p class="mros-hub-banner-txt">Espace centralisant votre Bot IA, votre Coffre local et les futurs logiciels métier.</p>
          </div>
          <div class="pc-cards-2">
            ${apps.map(a => `
              <button type="button" class="mros-card mros-hub-card ${a.status !== 'Actif' ? 'is-muted' : ''}" data-log-open="${esc(a.id)}">
                <div class="mros-hub-card-top">
                  <span class="mros-hub-ico">${global.MrosIcons.get(a.icon)}</span>
                  <span class="mros-hub-status">${esc(a.status)}</span>
                </div>
                <strong class="mros-hub-title">${esc(a.title)}</strong>
                <p class="mros-hub-desc">${esc(a.desc)}</p>
                <span class="mros-hub-cta">${a.status === 'Actif' ? 'Ouvrir →' : 'Bientôt'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    function renderVault() {
      const items = app.store.getData().vaultItems || [];
      return `
        <div class="dp-pc-single-scroll">
          <div class="mros-card" style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div class="mros-hb-chart-kicker">COFFRE LOCAL SOUVERAIN (${items.length} archives)</div>
              <p class="mros-hub-banner-txt">Stocké exclusivement dans votre mémoire locale, inclus dans la sauvegarde USB JSON.</p>
            </div>
            <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="vlInlineAddBtn">+ Archive</button>
          </div>
          ${items.length ? `
            <div class="pc-cards-2">
              ${items.map(v => `
                <article class="mros-card mros-nt-card" data-vl-edit="${esc(v.id)}">
                  <div class="mros-nt-card-head">
                    <span class="mros-pill-mono">${esc(v.tag || 'PRIVÉ')}</span>
                  </div>
                  <h3 class="mros-nt-title">${esc(v.title)}</h3>
                  <p class="mros-nt-excerpt">${esc(v.content || '')}</p>
                </article>
              `).join('')}
            </div>
          ` : `<div class="mros-empty">Aucune archive dans le Coffre local.<br>Cliquez sur <strong>+ Archive</strong> pour en créer une.</div>`}
        </div>
      `;
    }

    const LOG_NAV = [
      { id: 'bot',   label: 'Mon Bot IA',   icon: '🤖' },
      { id: 'suite', label: 'Suite Apps',   icon: '🧩' },
      { id: 'vault', label: 'Coffre Local', icon: '🔐' }
    ];

    return {
      setSubPage: id => {
        if (['bot', 'suite', 'vault'].includes(id)) state.subPage = id;
      },
      topActionsHtml: () => {
        if (state.subPage === 'bot' && app.subModules && app.subModules.bot) {
          return app.subModules.bot.topActionsHtml();
        }
        if (state.subPage === 'vault') {
          return `<button type="button" class="mros-btn-icon" id="vlAddTopBtn" title="Nouvelle archive">${global.MrosIcons.get('plus')}</button>`;
        }
        return '';
      },
      render: () => {
        let rightHtml = '';
        if (state.subPage === 'bot' && app.subModules && app.subModules.bot) {
          rightHtml = app.subModules.bot.render();
        } else if (state.subPage === 'vault') {
          rightHtml = renderVault();
        } else {
          rightHtml = renderSuite();
        }
        return `
          <div class="pc-shell hub-pc-shell">
            <aside class="pc-sidebar">
              <div class="pc-sb-kicker">LOGICIELS · PC</div>
              ${LOG_NAV.map(it => `
                <button type="button" class="pc-sb-btn ${state.subPage === it.id ? 'is-active' : ''}" data-log-nav="${it.id}">
                  <span class="pc-sb-ico">${it.icon}</span>
                  <span>${it.label}</span>
                </button>
              `).join('')}
            </aside>
            <section class="pc-main hub-pc-main">
              ${rightHtml}
            </section>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        bodyEl.querySelectorAll('[data-log-nav]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.subPage = btn.getAttribute('data-log-nav') || 'bot';
            app.rerenderActiveModule();
          });
        });

        const mainPane = bodyEl.querySelector('.hub-pc-main') || bodyEl;
        if (state.subPage === 'bot' && app.subModules && app.subModules.bot) {
          app.subModules.bot.bind(mainPane, topEl);
          return;
        }
        if (topEl) {
          const addBtn = topEl.querySelector('#vlAddTopBtn');
          if (addBtn) addBtn.addEventListener('click', () => openVaultSheet(null));
        }
        const inAdd = mainPane.querySelector('#vlInlineAddBtn');
        if (inAdd) inAdd.addEventListener('click', () => openVaultSheet(null));
        mainPane.querySelectorAll('[data-log-open]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-log-open');
            if (id === 'bot' || id === 'vault') {
              state.subPage = id;
              app.rerenderActiveModule();
            } else {
              app.toast('Prévu pour la prochaine phase logicielle');
            }
          });
        });
        mainPane.querySelectorAll('[data-vl-edit]').forEach(card => {
          card.addEventListener('click', () => openVaultSheet(card.getAttribute('data-vl-edit')));
        });
      }
    };
  }

  global.MrosModOutils = { create: createOutilsModule };
  global.MrosModLogiciels = { create: createLogicielsModule };
})(window);
