// ==========================================================================
// MODULES 09, 10 & 11 — DÉPENSES · SÉANCES SPORT · ANALYTICS EXÉCUTIFS
// 09 · Dépenses : jauge budget mensuel, projection fin de mois, répartition
//      par catégorie, charges fixes modèles & journal filtrable
// 10 · Séances : carnet sportif, intensité RPE 1-10, modèles de séances &
//      chrono repos interactif entre séries (30s–180s + bip doux)
// 11 · Analytics : indice d'exécution global SVG, graphique 14 jours
//      multi-séries, diagnostic stratégique & synthèse copiable
// Palette strictement monochrome : #080808 / #111111 / #F5F5F5 / #777777
// ==========================================================================
(function (global) {
  'use strict';

  const MONTHS_FR = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const EXPENSE_CATEGORIES = [
    'Fixe',
    'Essentiel',
    'Business',
    'Santé',
    'Personnel',
    'Investissement'
  ];

  const WORKOUT_TEMPLATES = [
    { title: 'Force Haut du Corps', duration: 55, intensity: 8, exercises: 'Tractions 4x10 · Développé couché 4x8 · Rowing 4x10 · Dips 3x12 · Gainage 3x90s' },
    { title: 'Force Bas & Explosivité', duration: 50, intensity: 8, exercises: 'Squat 5x5 · Soulevé de terre roumain 4x8 · Fentes bulgares 3x10 · Mollets 4x15' },
    { title: 'Cardio Tempo 6 km', duration: 35, intensity: 7, exercises: 'Échauffement 8 min · 4 km allure seuil · Retour au calme 5 min' },
    { title: 'HIIT & Conditionnement', duration: 25, intensity: 9, exercises: '10 rounds · 40s Burpees/Sprint · 20s Repos · Mobilité hanches 5 min' },
    { title: 'Mobilité & Récupération', duration: 30, intensity: 4, exercises: 'Ouverture thoracique · Hanches 90/90 · Respiration nasale 10 min' }
  ];

  const REST_PRESETS = [30, 60, 90, 120, 180];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatEuro(val) {
    const n = Math.round(Number(val) || 0);
    return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`;
  }

  function makeMonthKey(year, monthIdx) {
    return `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  }

  function playRestBeep() {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [880, 1046].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.1, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.28);
      });
    } catch (e) { }
  }

  // ========================================================================
  // MODULE 09 — DÉPENSES & BUDGET MENSUEL
  // ========================================================================
  function createExpensesModule(app) {
    const now = new Date();
    const state = {
      year: now.getFullYear(),
      month: now.getMonth(),
      category: 'ALL',
      query: ''
    };

    function getMonthExpenses() {
      const mk = makeMonthKey(state.year, state.month);
      return (app.store.getData().expenses || [])
        .filter(e => String(e.date || '').startsWith(mk))
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    }

    function openBudgetSheet() {
      const data = app.store.getData();
      const cur = Number(data.settings.monthlyBudget) || 2200;
      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="exBudgetCap">Plafond mensuel (€)</label>
          <input id="exBudgetCap" class="mros-input" type="number" min="100" step="50" value="${cur}">
        </div>
        <p class="mros-hb-hint">Ce plafond sert au calcul du reste à vivre quotidien et à la jauge de trésorerie.</p>
      `;
      app.openSheet('Calibrer le budget mensuel', bodyHtml, `
        <button type="button" id="exBudgetSave" class="mros-btn mros-btn-primary">Enregistrer</button>
      `, () => {
        const btn = document.getElementById('exBudgetSave');
        if (btn) {
          btn.addEventListener('click', () => {
            const val = Math.max(100, Number(document.getElementById('exBudgetCap').value) || 2200);
            data.settings.monthlyBudget = val;
            app.store.save('budget_update');
            app.closeSheet();
            app.toast(`Plafond fixé à ${formatEuro(val)}`);
            app.rerenderActiveModule();
          });
        }
      });
    }

    function openExpenseSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.expenses.find(e => e.id === editId) : null;
      const defaultDate = (state.year === new Date().getFullYear() && state.month === new Date().getMonth())
        ? app.store.todayIso()
        : `${makeMonthKey(state.year, state.month)}-01`;

      const exp = existing || {
        date: defaultDate,
        label: '',
        amount: '',
        category: 'Essentiel'
      };

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="exLabel">Intitulé de la dépense</label>
          <input id="exLabel" class="mros-input" type="text" value="${esc(exp.label)}" placeholder="Ex : Courses alimentation, Outil SaaS…">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="exAmount">Montant (€)</label>
            <input id="exAmount" class="mros-input" type="number" step="0.01" min="0" value="${esc(exp.amount)}" placeholder="0">
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="exDate">Date</label>
            <input id="exDate" class="mros-input" type="date" value="${esc(exp.date)}">
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="exCat">Catégorie</label>
          <select id="exCat" class="mros-select">
            ${EXPENSE_CATEGORIES.map(c => `<option value="${esc(c)}" ${exp.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="exDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="exSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Ajouter'}</button>
      `;

      app.openSheet(existing ? 'Modifier la dépense' : 'Nouvelle dépense', bodyHtml, footHtml, () => {
        const lblEl = document.getElementById('exLabel');
        if (lblEl) setTimeout(() => lblEl.focus(), 80);

        const saveBtn = document.getElementById('exSaveBtn');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            const label = (document.getElementById('exLabel').value || '').trim();
            const amount = Number(document.getElementById('exAmount').value);
            if (!label) { app.toast('Indiquez un intitulé'); return; }
            if (!(amount > 0)) { app.toast('Indiquez un montant supérieur à 0'); return; }
            const payload = {
              label,
              amount: Math.round(amount * 100) / 100,
              date: document.getElementById('exDate').value || defaultDate,
              category: document.getElementById('exCat').value || 'Essentiel'
            };
            if (existing) {
              Object.assign(existing, payload);
              app.toast('Dépense mise à jour');
            } else {
              data.expenses.unshift(Object.assign({ id: 'ex_' + Date.now() }, payload));
              app.toast(`Dépense ajoutée (${formatEuro(payload.amount)})`);
            }
            app.store.save('expense_save');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }

        const delBtn = document.getElementById('exDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.expenses = data.expenses.filter(e => e.id !== existing.id);
            app.store.save('expense_delete');
            app.closeSheet();
            app.toast('Dépense supprimée');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function topActionsHtml() {
      return `
        <button type="button" class="mros-btn-icon" id="exBudgetBtn" aria-label="Plafond budget" title="Plafond mensuel">
          ${global.MrosIcons.get('sliders')}
        </button>
        <button type="button" class="mros-btn-icon" id="exTopAddBtn" aria-label="Ajouter une dépense" title="Ajouter une dépense">
          ${global.MrosIcons.get('plus')}
        </button>
      `;
    }

    function render() {
      const data = app.store.getData();
      const budget = Math.max(1, Number(data.settings.monthlyBudget) || 2200);
      const monthList = getMonthExpenses();
      const totalSpent = monthList.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
      const remaining = budget - totalSpent;
      const usedPct = Math.min(100, Math.round((totalSpent / budget) * 100));
      const overBudget = remaining < 0;

      const daysTotal = new Date(state.year, state.month + 1, 0).getDate();
      const isCurMonth = state.year === new Date().getFullYear() && state.month === new Date().getMonth();
      const dayElapsed = isCurMonth ? Math.max(1, new Date().getDate()) : daysTotal;
      const daysLeft = Math.max(1, daysTotal - dayElapsed + 1);
      const dailyAllow = remaining > 0 ? Math.floor(remaining / daysLeft) : 0;
      const projectedEnd = Math.round((totalSpent / dayElapsed) * daysTotal);

      // Répartition par catégorie
      const catSums = {};
      monthList.forEach(e => {
        const c = e.category || 'Autre';
        catSums[c] = (catSums[c] || 0) + (Number(e.amount) || 0);
      });
      const catRows = Object.keys(catSums)
        .map(name => ({ name, amount: catSums[name], pct: totalSpent > 0 ? Math.round((catSums[name] / totalSpent) * 100) : 0 }))
        .sort((a, b) => b.amount - a.amount);

      const q = state.query.trim().toLowerCase();
      const visibleList = monthList.filter(e => {
        if (state.category !== 'ALL' && e.category !== state.category) return false;
        if (q && !`${e.label} ${e.category} ${e.date}`.toLowerCase().includes(q)) return false;
        return true;
      });

      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-hb-month-bar">
              <button type="button" class="mros-btn-icon" data-ex-nav="-1" aria-label="Mois précédent">${global.MrosIcons.get('chevL')}</button>
              <div class="mros-hb-month-title">${MONTHS_FR[state.month]} <span>${state.year}</span></div>
              <button type="button" class="mros-btn-icon" data-ex-nav="1" aria-label="Mois suivant">${global.MrosIcons.get('chevR')}</button>
            </div>

            <div class="mros-card mros-ex-hero">
              <div class="mros-ex-hero-top">
                <div>
                  <div class="mros-hb-chart-kicker">DÉPENSES DU MOIS</div>
                  <div class="mros-ex-hero-total">${formatEuro(totalSpent)}</div>
                </div>
                <div class="mros-ex-hero-right">
                  <span class="mros-ex-cap">Plafond ${formatEuro(budget)}</span>
                  <strong class="mros-ex-rem ${overBudget ? 'is-over' : ''}">
                    ${overBudget ? `Dépassement ${formatEuro(Math.abs(remaining))}` : `Reste ${formatEuro(remaining)}`}
                  </strong>
                </div>
              </div>
              <div class="mros-pr-bar-track mros-ex-bar"><div class="mros-pr-bar-fill" style="width:${usedPct}%"></div></div>
              <div class="mros-ex-hero-foot">
                <span>Utilisé : <strong>${usedPct}%</strong></span>
                <span>Cible / jour : <strong>${formatEuro(dailyAllow)}</strong></span>
                <span>Proj. fin mois : <strong>${formatEuro(projectedEnd)}</strong></span>
              </div>
            </div>

            ${catRows.length ? `
              <div class="mros-card mros-ex-cat-card">
                <div class="mros-section-label">
                  <span>RÉPARTITION PAR CATÉGORIE</span>
                  <span>${catRows.length} postes</span>
                </div>
                <div class="mros-ex-cat-bars">
                  ${catRows.map(c => `
                    <div class="mros-ex-cat-row" data-ex-cat="${esc(c.name)}">
                      <div class="mros-ex-cat-head">
                        <span>${esc(c.name)}</span>
                        <strong>${formatEuro(c.amount)} <em>(${c.pct}%)</em></strong>
                      </div>
                      <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${c.pct}%"></div></div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-search-bar">
              ${global.MrosIcons.get('search')}
              <input type="search" id="exSearchInput" class="mros-search-input" value="${esc(state.query)}" placeholder="Rechercher une écriture…">
            </div>

            <div class="mros-chip-row">
              <button type="button" class="mros-chip ${state.category === 'ALL' ? 'is-active' : ''}" data-ex-cat="ALL">Toutes (${monthList.length})</button>
              ${EXPENSE_CATEGORIES.map(c => `
                <button type="button" class="mros-chip ${state.category === c ? 'is-active' : ''}" data-ex-cat="${esc(c)}">${esc(c)}</button>
              `).join('')}
            </div>

            <div class="mros-card mros-ex-ledger-card">
              <div class="mros-section-label">
                <span>JOURNAL DES ÉCRITURES (${visibleList.length})</span>
                <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="exInlineAddBtn">+ Dépense</button>
              </div>
              ${visibleList.length ? `
                <div class="mros-ex-ledger">
                  ${visibleList.map(e => `
                    <button type="button" class="mros-ex-row" data-ex-edit="${esc(e.id)}">
                      <div class="mros-ex-row-main">
                        <strong>${esc(e.label)}</strong>
                        <span>${esc(e.date)} · ${esc(e.category)}</span>
                      </div>
                      <span class="mros-ex-row-amt">${formatEuro(e.amount)}</span>
                    </button>
                  `).join('')}
                </div>
              ` : `<div class="mros-empty">Aucune dépense enregistrée sur cette période.</div>`}
            </div>
          </div>
        </div>
      `;
    }

    function bind(bodyEl, topEl) {
      if (topEl) {
        const addBtn = topEl.querySelector('#exTopAddBtn');
        if (addBtn) addBtn.addEventListener('click', () => openExpenseSheet(null));
        const budBtn = topEl.querySelector('#exBudgetBtn');
        if (budBtn) budBtn.addEventListener('click', openBudgetSheet);
      }
      const inAdd = bodyEl.querySelector('#exInlineAddBtn');
      if (inAdd) inAdd.addEventListener('click', () => openExpenseSheet(null));

      bodyEl.querySelectorAll('[data-ex-nav]').forEach(btn => {
        btn.addEventListener('click', () => {
          const dt = new Date(state.year, state.month + (Number(btn.getAttribute('data-ex-nav')) || 0), 1);
          state.year = dt.getFullYear();
          state.month = dt.getMonth();
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-ex-cat]').forEach(el => {
        el.addEventListener('click', () => {
          const cat = el.getAttribute('data-ex-cat') || 'ALL';
          state.category = state.category === cat && cat !== 'ALL' ? 'ALL' : cat;
          app.rerenderActiveModule();
        });
      });

      const searchEl = bodyEl.querySelector('#exSearchInput');
      if (searchEl) {
        searchEl.addEventListener('input', e => {
          state.query = e.target.value || '';
          app.rerenderActiveModule();
          const next = document.getElementById('exSearchInput');
          if (next) {
            next.focus();
            next.setSelectionRange(next.value.length, next.value.length);
          }
        });
      }

      bodyEl.querySelectorAll('[data-ex-edit]').forEach(row => {
        row.addEventListener('click', () => openExpenseSheet(row.getAttribute('data-ex-edit')));
      });
    }

    return {
      topActionsHtml,
      render,
      bind
    };
  }

  // ========================================================================
  // MODULE 10 — SÉANCES SPORT & CHRONO REPOS INTERACTIF
  // ========================================================================
  function createSessionsModule(app) {
    const state = {
      restPreset: 90,
      restRemaining: 90,
      restRunning: false,
      restEndAt: 0,
      restTimerId: null
    };

    function stopRestInterval() {
      if (state.restTimerId) {
        clearInterval(state.restTimerId);
        state.restTimerId = null;
      }
    }

    function updateRestDom() {
      const valEl = document.getElementById('spRestVal');
      const barEl = document.getElementById('spRestBar');
      const pct = Math.max(0, Math.min(100, Math.round((state.restRemaining / Math.max(1, state.restPreset)) * 100)));
      if (valEl) {
        const m = Math.floor(state.restRemaining / 60);
        const s = state.restRemaining % 60;
        valEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      if (barEl) barEl.style.width = `${pct}%`;
    }

    function startRestTimer() {
      if (state.restRunning) return;
      if (state.restRemaining <= 0) state.restRemaining = state.restPreset;
      state.restRunning = true;
      state.restEndAt = Date.now() + state.restRemaining * 1000;
      stopRestInterval();
      state.restTimerId = setInterval(() => {
        const left = Math.ceil((state.restEndAt - Date.now()) / 1000);
        if (left <= 0) {
          state.restRemaining = 0;
          state.restRunning = false;
          stopRestInterval();
          playRestBeep();
          if (navigator.vibrate) try { navigator.vibrate([60, 50, 60]); } catch (e) { }
          app.toast('Repos terminé · Série suivante');
          state.restRemaining = state.restPreset;
          app.rerenderActiveModule();
        } else {
          state.restRemaining = left;
          updateRestDom();
        }
      }, 200);
      app.rerenderActiveModule();
    }

    function pauseRestTimer() {
      if (!state.restRunning) return;
      state.restRemaining = Math.max(0, Math.ceil((state.restEndAt - Date.now()) / 1000));
      state.restRunning = false;
      stopRestInterval();
      app.rerenderActiveModule();
    }

    function resetRestTimer() {
      stopRestInterval();
      state.restRunning = false;
      state.restRemaining = state.restPreset;
      app.rerenderActiveModule();
    }

    function openSessionSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.sportSessions.find(s => s.id === editId) : null;
      const ses = existing || {
        date: app.store.todayIso(),
        title: '',
        duration: 50,
        intensity: 8,
        exercises: ''
      };

      const bodyHtml = `
        ${!existing ? `
          <div class="mros-field">
            <label class="mros-field-label">Modèles de séance</label>
            <div class="mros-chip-row">
              ${WORKOUT_TEMPLATES.map((t, idx) => `<button type="button" class="mros-chip" data-sp-tpl="${idx}">${esc(t.title.split(' ')[0])} ${esc(t.title.split(' ')[1] || '')}</button>`).join('')}
            </div>
          </div>
        ` : ''}
        <div class="mros-field">
          <label class="mros-field-label" for="spTitle">Intitulé de la séance</label>
          <input id="spTitle" class="mros-input" type="text" value="${esc(ses.title)}" placeholder="Ex : Force Haut du Corps">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="spDate">Date</label>
            <input id="spDate" class="mros-input" type="date" value="${esc(ses.date)}">
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="spDur">Durée (min)</label>
            <input id="spDur" class="mros-input" type="number" min="5" max="300" value="${Number(ses.duration) || 45}">
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="spInt">Intensité RPE (<span id="spIntOut">${Number(ses.intensity) || 7}</span>/10)</label>
          <input id="spInt" class="mros-range" type="range" min="1" max="10" step="1" value="${Number(ses.intensity) || 7}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="spEx">Exercices & charges (séparés par « · »)</label>
          <textarea id="spEx" class="mros-textarea" placeholder="Tractions 4x10 · Développé 4x8 · Gainage 3x90s">${esc(ses.exercises || '')}</textarea>
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="spDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="spSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Enregistrer séance'}</button>
      `;

      app.openSheet(existing ? 'Modifier la séance' : 'Nouvelle séance sport', bodyHtml, footHtml, () => {
        const rpeInput = document.getElementById('spInt');
        const rpeOut = document.getElementById('spIntOut');
        if (rpeInput && rpeOut) {
          rpeInput.addEventListener('input', () => { rpeOut.textContent = rpeInput.value; });
        }

        document.querySelectorAll('[data-sp-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tpl = WORKOUT_TEMPLATES[Number(btn.getAttribute('data-sp-tpl'))];
            if (!tpl) return;
            document.getElementById('spTitle').value = tpl.title;
            document.getElementById('spDur').value = tpl.duration;
            document.getElementById('spInt').value = tpl.intensity;
            if (rpeOut) rpeOut.textContent = String(tpl.intensity);
            document.getElementById('spEx').value = tpl.exercises;
          });
        });

        const saveBtn = document.getElementById('spSaveBtn');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            const title = (document.getElementById('spTitle').value || '').trim();
            if (!title) { app.toast('Indiquez un intitulé de séance'); return; }
            const payload = {
              title,
              date: document.getElementById('spDate').value || app.store.todayIso(),
              duration: Math.max(5, Number(document.getElementById('spDur').value) || 45),
              intensity: Math.max(1, Math.min(10, Number(document.getElementById('spInt').value) || 7)),
              exercises: (document.getElementById('spEx').value || '').trim()
            };
            if (existing) {
              Object.assign(existing, payload);
              app.toast('Séance mise à jour');
            } else {
              data.sportSessions.unshift(Object.assign({ id: 'sp_' + Date.now() }, payload));
              app.toast('Séance enregistrée');
            }
            app.store.save('sport_save');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }

        const delBtn = document.getElementById('spDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.sportSessions = data.sportSessions.filter(s => s.id !== existing.id);
            app.store.save('sport_delete');
            app.closeSheet();
            app.toast('Séance supprimée');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function topActionsHtml() {
      return `
        <button type="button" class="mros-btn-icon" id="spTopAddBtn" aria-label="Nouvelle séance" title="Nouvelle séance">
          ${global.MrosIcons.get('plus')}
        </button>
      `;
    }

    function render() {
      const sessions = (app.store.getData().sportSessions || [])
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      const totalMin = sessions.reduce((a, s) => a + (Number(s.duration) || 0), 0);
      const avgInt = sessions.length
        ? (sessions.reduce((a, s) => a + (Number(s.intensity) || 0), 0) / sessions.length).toFixed(1)
        : '0.0';

      const today = app.store.todayIso();
      const weekSet = new Set();
      for (let i = 0; i < 7; i++) weekSet.add(app.store.addDaysIso(today, -i));
      const weekCount = sessions.filter(s => weekSet.has(s.date)).length;

      const restM = Math.floor(state.restRemaining / 60);
      const restS = state.restRemaining % 60;
      const restPct = Math.max(0, Math.min(100, Math.round((state.restRemaining / Math.max(1, state.restPreset)) * 100)));

      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-kpi-strip mros-kpi-strip-4">
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${weekCount}</span>
                <span class="mros-kpi-lbl">7 jours</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${sessions.length}</span>
                <span class="mros-kpi-lbl">Total</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${totalMin}m</span>
                <span class="mros-kpi-lbl">Volume</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${avgInt}</span>
                <span class="mros-kpi-lbl">RPE moy.</span>
              </div>
            </div>

            <div class="mros-card mros-sp-rest-card">
              <div class="mros-section-label">
                <span>CHRONO REPOS ENTRE SÉRIES</span>
                <span>${state.restRunning ? 'EN COURS' : 'PRÊT'}</span>
              </div>
              <div class="mros-sp-rest-main">
                <div id="spRestVal" class="mros-sp-rest-val">${String(restM).padStart(2, '0')}:${String(restS).padStart(2, '0')}</div>
                <div class="mros-sp-rest-actions">
                  <button type="button" id="spRestToggle" class="mros-btn mros-btn-primary mros-btn-sm">
                    ${state.restRunning ? global.MrosIcons.get('pause') : global.MrosIcons.get('play')}
                    <span>${state.restRunning ? 'Pause' : 'Lancer'}</span>
                  </button>
                  <button type="button" id="spRestReset" class="mros-btn-icon" aria-label="Réinitialiser">
                    ${global.MrosIcons.get('reset')}
                  </button>
                </div>
              </div>
              <div class="mros-pr-bar-track"><div id="spRestBar" class="mros-pr-bar-fill" style="width:${restPct}%"></div></div>
              <div class="mros-chip-row mros-sp-rest-presets">
                ${REST_PRESETS.map(sec => `
                  <button type="button" class="mros-chip ${state.restPreset === sec ? 'is-active' : ''}" data-sp-rest="${sec}">${sec}s</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-section-label">
              <span>CARNET DES SÉANCES (${sessions.length})</span>
              <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="spInlineAddBtn">+ Séance</button>
            </div>
            <div class="mros-sp-list">
              ${sessions.length ? sessions.map(s => {
                const items = String(s.exercises || '').split('·').map(x => x.trim()).filter(Boolean);
                const rpe = Math.max(1, Math.min(10, Number(s.intensity) || 7));
                return `
                  <article class="mros-card mros-sp-card" data-sp-edit="${esc(s.id)}">
                    <div class="mros-sp-card-top">
                      <span class="mros-sp-date">${esc(s.date)}</span>
                      <span class="mros-sp-badges">
                        <span>${Number(s.duration) || 0} min</span>
                        <span>RPE ${rpe}/10</span>
                      </span>
                    </div>
                    <h3 class="mros-sp-title">${esc(s.title)}</h3>
                    <div class="mros-sp-rpe-bar" aria-hidden="true">
                      ${Array.from({ length: 10 }, (_, idx) => `<span class="${idx < rpe ? 'is-on' : ''}"></span>`).join('')}
                    </div>
                    ${items.length ? `
                      <div class="mros-sp-ex-pills">
                        ${items.map(ex => `<span class="mros-sp-ex-pill">${esc(ex)}</span>`).join('')}
                      </div>
                    ` : ''}
                  </article>
                `;
              }).join('') : `<div class="mros-empty">Aucune séance enregistrée.<br>Cliquez sur <strong>+ Séance</strong> pour démarrer.</div>`}
            </div>
          </div>
        </div>
      `;
    }

    function bind(bodyEl, topEl) {
      if (topEl) {
        const addBtn = topEl.querySelector('#spTopAddBtn');
        if (addBtn) addBtn.addEventListener('click', () => openSessionSheet(null));
      }
      const inSpAdd = bodyEl.querySelector('#spInlineAddBtn');
      if (inSpAdd) inSpAdd.addEventListener('click', () => openSessionSheet(null));

      const toggleBtn = bodyEl.querySelector('#spRestToggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          if (state.restRunning) pauseRestTimer();
          else startRestTimer();
        });
      }

      const resetBtn = bodyEl.querySelector('#spRestReset');
      if (resetBtn) resetBtn.addEventListener('click', resetRestTimer);

      bodyEl.querySelectorAll('[data-sp-rest]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sec = Number(btn.getAttribute('data-sp-rest')) || 90;
          stopRestInterval();
          state.restRunning = false;
          state.restPreset = sec;
          state.restRemaining = sec;
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-sp-edit]').forEach(card => {
        card.addEventListener('click', () => openSessionSheet(card.getAttribute('data-sp-edit')));
      });
    }

    return {
      topActionsHtml,
      render,
      bind
    };
  }

  // ========================================================================
  // MODULE 11 — ANALYTICS EXÉCUTIFS TRANS-MODULES
  // ========================================================================
  function createAnalyticsModule(app) {
    const state = {
      subPage: 'overview' // 'overview' | 'trend' | 'signals'
    };
    function buildFourteenDaySeries() {
      const data = app.store.getData();
      const today = app.store.todayIso();
      const habits = data.habits || [];
      const focusSessions = data.focusSessions || [];
      const sportSessions = data.sportSessions || [];

      const out = [];
      for (let i = 13; i >= 0; i--) {
        const iso = app.store.addDaysIso(today, -i);
        const mk = iso.slice(0, 7);
        const dayKey = String(Number(iso.slice(8, 10)));

        let hDone = 0;
        habits.forEach(h => {
          if (h.checks && h.checks[mk] && h.checks[mk][dayKey]) hDone += 1;
        });
        const habitPct = habits.length ? Math.round((hDone / habits.length) * 100) : 0;

        const focusMin = focusSessions
          .filter(s => s.date === iso)
          .reduce((a, s) => a + (Number(s.minutes) || 0), 0);
        const focusPct = Math.min(100, Math.round((focusMin / 120) * 100));

        const hasSport = sportSessions.some(s => s.date === iso);
        out.push({ iso, dayLabel: iso.slice(8, 10), habitPct, focusMin, focusPct, hasSport });
      }
      return out;
    }

    function buildInsights(stats) {
      const data = app.store.getData();
      const insights = [];

      if (stats.urgentTodos > 0) {
        insights.push({
          tag: 'PRIORITÉ',
          title: `${stats.urgentTodos} tâche${stats.urgentTodos > 1 ? 's' : ''} urgente${stats.urgentTodos > 1 ? 's' : ''} en attente`,
          detail: 'Traitez en priorité vos éléments critiques avant d’ouvrir de nouveaux chantiers.',
          target: 'todo',
          cta: 'Ouvrir To-Do'
        });
      }

      if (stats.victoriesDone < 3) {
        insights.push({
          tag: 'COCKPIT',
          title: `Top 3 Victoires : ${stats.victoriesDone}/3 accomplies`,
          detail: 'Verrouillez la prochaine victoire sur un bloc Deep Work de 45 min.',
          target: 'cockpit',
          cta: 'Voir Cockpit'
        });
      }

      const sortedPillars = (data.pillars || []).slice().sort((a, b) => (Number(a.score) || 0) - (Number(b.score) || 0));
      if (sortedPillars.length) {
        const low = sortedPillars[0];
        insights.push({
          tag: 'ALIGNEMENT',
          title: `Levier le plus fort : ${low.name} (${low.score}/10)`,
          detail: 'Élever votre pilier le plus bas améliore la stabilité globale de l’ensemble du système.',
          target: 'devperso',
          cta: 'Calibrer'
        });
      }

      insights.push({
        tag: 'PROJETS',
        title: `Portefeuille Projets à ${stats.projectProgress}% d’avancement`,
        detail: `${stats.projectCount} projets actifs · avancez l’étape suivante de votre priorité P1.`,
        target: 'projects',
        cta: 'Projets'
      });

      return insights;
    }

    function buildClipboardSummary(stats) {
      const data = app.store.getData();
      return [
        `MY REALITY · RAPPORT EXÉCUTIF (${app.store.todayIso()})`,
        `----------------------------------------`,
        `Indice global d'exécution : ${stats.globalScore}%`,
        `Top 3 Victoires du Jour   : ${stats.victoriesDone}/3`,
        `Habitudes du jour         : ${stats.habitTodayDone}/${stats.habitTotal} (${stats.habitTodayPct}%)`,
        `Tâches ouvertes / urgentes: ${stats.openTodos} (${stats.urgentTodos} urgentes)`,
        `Projets actifs            : ${stats.projectCount} (${stats.projectProgress}% avancement)`,
        `Deep Work aujourd'hui     : ${stats.focusMinutesToday} min`,
        `Alignement 10 Piliers     : ${stats.pillarAvg}/10`,
        `Budget mensuel            : ${stats.monthExpenses} € / ${data.settings.monthlyBudget} €`,
        `Séances sport enregistrées: ${stats.sportSessionsCount}`
      ].join('\n');
    }

    function renderMultiSeriesSvg(series) {
      const W = 340;
      const H = 136;
      const padL = 26;
      const padR = 10;
      const padT = 14;
      const padB = 22;
      const pw = W - padL - padR;
      const ph = H - padT - padB;

      const xAt = idx => padL + (idx / Math.max(1, series.length - 1)) * pw;
      const yAt = pct => padT + ph - (Math.max(0, Math.min(100, pct)) / 100) * ph;

      const habitPath = series.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(pt.habitPct).toFixed(1)}`).join(' ');
      const focusPath = series.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(pt.focusPct).toFixed(1)}`).join(' ');
      const areaPath = `${habitPath} L ${xAt(series.length - 1).toFixed(1)} ${(padT + ph).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + ph).toFixed(1)} Z`;

      return `
        <div class="mros-card mros-an-chart-card">
          <div class="mros-section-label">
            <span>TRAJECTOIRE 14 JOURS</span>
            <span>Habitudes · Focus · Sport</span>
          </div>
          <svg class="mros-an-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique 14 jours habitudes et focus">
            <defs>
              <linearGradient id="mrosAnGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#10b981" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="#10b981" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            ${[0, 50, 100].map(v => {
              const y = yAt(v);
              return `
                <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="${v === 0 ? '' : '2 3'}"/>
                <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="8" font-family="JetBrains Mono, monospace">${v}</text>
              `;
            }).join('')}
            <path d="${areaPath}" fill="url(#mrosAnGrad)"/>
            <path d="${focusPath}" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3 3"/>
            <path d="${habitPath}" fill="none" stroke="#10b981" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
            ${series.map((pt, i) => `
              ${pt.hasSport ? `<circle cx="${xAt(i).toFixed(1)}" cy="${(padT + ph - 5).toFixed(1)}" r="2.6" fill="#ff5f00"/>` : ''}
              ${i % 3 === 0 || i === series.length - 1 ? `<text x="${xAt(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="#64748b" font-size="7.8" font-family="JetBrains Mono, monospace">${pt.dayLabel}</text>` : ''}
            `).join('')}
          </svg>
          <div class="mros-an-legend">
            <span><i class="is-solid"></i> Habitudes (%)</span>
            <span><i class="is-dashed"></i> Focus (cible 2h)</span>
            <span><i class="is-dot"></i> Séance sport</span>
          </div>
        </div>
      `;
    }

    function topActionsHtml() {
      return `
        <button type="button" class="mros-btn-icon" id="anCopyReportBtn" aria-label="Copier le rapport" title="Copier la synthèse">
          ${global.MrosIcons.get('download')}
        </button>
      `;
    }

    function render() {
      const stats = app.store.getQuickStats();
      const series = buildFourteenDaySeries();
      const insights = buildInsights(stats);
      const radius = 42;
      const circ = 2 * Math.PI * radius;
      const offset = circ * (1 - stats.globalScore / 100);

      return `
        <div class="pc-grid-2 dp-pc-grid an-pc-shell">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-an-hero">
              <div class="mros-an-ring-wrap">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="${radius}" fill="none" stroke="rgba(245,245,245,0.12)" stroke-width="5"/>
                  <circle cx="50" cy="50" r="${radius}" fill="none" stroke="${stats.globalScore >= 75 ? '#10b981' : '#d8be8a'}" stroke-width="5" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 50 50)"/>
                </svg>
                <div class="mros-an-ring-val">
                  <strong>${stats.globalScore}%</strong>
                  <span>INDICE</span>
                </div>
              </div>
              <div class="mros-an-hero-meta">
                <div class="mros-hb-chart-kicker">SCORE D’EXÉCUTION GLOBAL</div>
                <p class="mros-an-hero-desc">Synthèse pondérée de vos 3 Victoires (40 %), Rituels (35 %) et Blocs planifiés (25 %).</p>
                <div class="mros-an-hero-pills">
                  <span>Piliers ${stats.pillarAvg}/10</span>
                  <span>Projets ${stats.projectProgress}%</span>
                </div>
              </div>
            </div>

            <div class="mros-kpi-strip mros-kpi-strip-4">
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${stats.victoriesDone}/3</span>
                <span class="mros-kpi-lbl">Victoires</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${stats.habitTodayPct}%</span>
                <span class="mros-kpi-lbl">Rituels</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${stats.focusMinutesToday}m</span>
                <span class="mros-kpi-lbl">Focus</span>
              </div>
              <div class="mros-kpi-box">
                <span class="mros-kpi-val">${stats.openTodos}</span>
                <span class="mros-kpi-lbl">Tâches</span>
              </div>
            </div>

            ${renderMultiSeriesSvg(series)}
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-an-insights-card">
              <div class="mros-section-label">
                <span>DIAGNOSTIC STRATÉGIQUE (${insights.length} signaux)</span>
                <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="anInlineCopyBtn">Copier rapport</button>
              </div>
              <div class="mros-an-insights">
                ${insights.map(ins => `
                  <div class="mros-an-insight-row">
                    <div class="mros-an-insight-main">
                      <span class="mros-an-tag">${esc(ins.tag)}</span>
                      <strong>${esc(ins.title)}</strong>
                      <p>${esc(ins.detail)}</p>
                    </div>
                    <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" data-an-jump="${esc(ins.target)}">${esc(ins.cta)}</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function bind(bodyEl, topEl) {
      const doCopy = () => {
        const text = buildClipboardSummary(app.store.getQuickStats());
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text)
            .then(() => app.toast('Synthèse exécutive copiée'))
            .catch(() => app.toast('Copie bloquée par le navigateur'));
        } else {
          app.toast('Presse-papiers indisponible');
        }
      };
      if (topEl) {
        const copyBtn = topEl.querySelector('#anCopyReportBtn');
        if (copyBtn) copyBtn.addEventListener('click', doCopy);
      }
      const inCopy = bodyEl.querySelector('#anInlineCopyBtn');
      if (inCopy) inCopy.addEventListener('click', doCopy);

      bodyEl.querySelectorAll('[data-an-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-an-jump');
          if (target) app.openModule(target);
        });
      });
    }

    return {
      setSubPage: id => {
        if (['overview', 'trend', 'signals'].includes(id)) state.subPage = id;
      },
      topActionsHtml,
      render,
      bind
    };
  }

  global.MrosModExpenses = {
    create: createExpensesModule
  };

  global.MrosModSessions = {
    create: createSessionsModule
  };

  global.MrosModAnalytics = {
    create: createAnalyticsModule
  };
})(window);
