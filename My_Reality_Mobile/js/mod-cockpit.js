// ==========================================================================
// MODULE 02 — COCKPIT PC COMPACTISÉ EN FORMAT PAYSAGE (2 COLONNES)
// Utilisé depuis le tiroir déroulant haut→bas (Cockpit ▾) ET depuis le Home :
//  - Bannière PC Rituel J+1 en haut → [ Programmer J+1 ]
//  - Colonne gauche : Anneau d'exécution + Citation du Jour + Top 3 Victoires du Jour + J+1
//  - Colonne droite : Emploi du temps prioritaire 5 niveaux + ⇅ Priorité + + Bloc
// ==========================================================================
(function (global) {
  'use strict';

  const BLOCK_PRIORITIES = [
    { level: 1, label: 'Critique', color: '#ef4444', soft: 'rgba(239, 68, 68, 0.16)' },
    { level: 2, label: 'Haute',    color: '#ff5f00', soft: 'rgba(255, 95, 0, 0.16)' },
    { level: 3, label: 'Normale',  color: '#0066ff', soft: 'rgba(0, 102, 255, 0.16)' },
    { level: 4, label: 'Routine',  color: '#10b981', soft: 'rgba(16, 185, 129, 0.16)' },
    { level: 5, label: 'Bonus',    color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.16)' }
  ];

  function prioMeta(lvl) {
    return BLOCK_PRIORITIES.find(p => p.level === Number(lvl)) || BLOCK_PRIORITIES[2];
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createCockpitModule(app) {
    const state = {
      sortByPriority: false
    };

    function openVictoryEditor(listKey, idx) {
      const data = app.store.getData();
      const item = data[listKey][idx];
      if (!item) return;

      app.openSheet(
        listKey === 'ruleOfThree' ? `Top 3 · Victoire N°${idx + 1}` : `Demain · Victoire N°${idx + 1}`,
        `
          <div class="mros-field">
            <label class="mros-field-label" for="ckVicText">Objectif décisif</label>
            <input id="ckVicText" class="mros-input" type="text" value="${esc(item.text)}" placeholder="Quelle victoire rend cette journée réussie ?">
          </div>
        `,
        `<button type="button" id="ckVicSave" class="mros-btn mros-btn-primary">Valider</button>`,
        () => {
          const inp = document.getElementById('ckVicText');
          if (inp) setTimeout(() => inp.focus(), 60);
          document.getElementById('ckVicSave').addEventListener('click', () => {
            const val = (inp.value || '').trim();
            if (!val) return;
            item.text = val;
            app.store.save('cockpit_victory');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }
      );
    }

    function openScheduleSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.schedule.find(s => String(s.id) === String(editId)) : null;
      const item = existing || { time: '16:30 - 17:30', title: '', desc: '', priority: 2 };
      let pickedPrio = Number(item.priority) || 3;

      app.openSheet(
        existing ? 'Modifier le bloc' : 'Nouveau bloc horaire',
        `
          <div class="mros-field-row">
            <div class="mros-field">
              <label class="mros-field-label" for="ckScTime">Plage horaire</label>
              <input id="ckScTime" class="mros-input" type="text" value="${esc(item.time)}" placeholder="08:30 - 11:00">
            </div>
            <div class="mros-field">
              <label class="mros-field-label" for="ckScTitle">Titre</label>
              <input id="ckScTitle" class="mros-input" type="text" value="${esc(item.title)}" placeholder="Deep Work Produit">
            </div>
          </div>
          <div class="mros-field">
            <span class="mros-field-label">Priorité du bloc</span>
            <div class="mros-color-picker-row" id="ckPrioPicker">
              ${BLOCK_PRIORITIES.map(p => `
                <button type="button" class="mros-color-chip ${pickedPrio === p.level ? 'is-active' : ''}" data-ck-prio="${p.level}" style="--chip-c:${p.color};--chip-soft:${p.soft}">
                  <i style="background:${p.color}"></i><span>${p.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="ckScDesc">Description</label>
            <input id="ckScDesc" class="mros-input" type="text" value="${esc(item.desc || '')}" placeholder="Action précise…">
          </div>
        `,
        `
          ${existing ? `<button type="button" id="ckScDel" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
          <button type="button" id="ckScSave" class="mros-btn mros-btn-primary">Enregistrer</button>
        `,
        () => {
          document.querySelectorAll('#ckPrioPicker [data-ck-prio]').forEach(btn => {
            btn.addEventListener('click', () => {
              pickedPrio = Number(btn.getAttribute('data-ck-prio')) || 3;
              document.querySelectorAll('#ckPrioPicker [data-ck-prio]').forEach(b => b.classList.toggle('is-active', b === btn));
            });
          });
          document.getElementById('ckScSave').addEventListener('click', () => {
            const title = (document.getElementById('ckScTitle').value || '').trim();
            if (!title) { app.toast('Titre requis'); return; }
            const payload = {
              time: (document.getElementById('ckScTime').value || '09:00 - 10:00').trim(),
              title,
              priority: pickedPrio,
              desc: (document.getElementById('ckScDesc').value || '').trim()
            };
            if (existing) Object.assign(existing, payload);
            else data.schedule.push(Object.assign({ id: app.store.uid('sc'), done: false }, payload));
            app.store.save('cockpit_schedule');
            app.closeSheet();
            app.rerenderActiveModule();
          });
          const del = document.getElementById('ckScDel');
          if (del && existing) {
            del.addEventListener('click', () => {
              data.schedule = data.schedule.filter(s => String(s.id) !== String(existing.id));
              app.store.save('cockpit_schedule_del');
              app.closeSheet();
              app.rerenderActiveModule();
            });
          }
        }
      );
    }

    function openTomorrowRitualSheet() {
      const data = app.store.getData();
      const tm = data.tomorrowVictories;
      app.openSheet(
        'Programmer ma Journée de Demain (J+1)',
        `
          <p class="mros-ritual-intro">Verrouillez les 3 victoires de demain dès ce soir pour exécuter dès le réveil sans hésitation.</p>
          ${tm.map((v, i) => `
            <div class="mros-field">
              <label class="mros-field-label" for="ckTm_${i}">Demain · Victoire N°${i + 1}</label>
              <input id="ckTm_${i}" class="mros-input" type="text" value="${esc(v.text)}" placeholder="Priorité décisive ${i + 1}">
            </div>
          `).join('')}
        `,
        `
          <button type="button" id="ckPromoteBtn" class="mros-btn">Basculer → Auj.</button>
          <button type="button" id="ckTmSave" class="mros-btn mros-btn-primary">Verrouiller J+1</button>
        `,
        () => {
          document.getElementById('ckTmSave').addEventListener('click', () => {
            tm.forEach((v, i) => {
              const val = (document.getElementById(`ckTm_${i}`).value || '').trim();
              if (val) v.text = val;
            });
            data.tomorrowPrepared = true;
            app.store.save('cockpit_j1');
            app.closeSheet();
            app.toast('Journée de demain préparée');
            app.rerenderActiveModule();
          });
          document.getElementById('ckPromoteBtn').addEventListener('click', () => {
            tm.forEach((v, i) => {
              const val = (document.getElementById(`ckTm_${i}`).value || '').trim();
              if (val) v.text = val;
              if (data.ruleOfThree[i]) {
                data.ruleOfThree[i].text = v.text;
                data.ruleOfThree[i].done = false;
              }
            });
            data.tomorrowPrepared = false;
            app.store.save('cockpit_promote');
            app.closeSheet();
            app.toast('Top 3 basculé sur aujourd’hui');
            app.rerenderActiveModule();
          });
        }
      );
    }

    return {
      topActionsHtml: () => '',
      render: () => {
        const data = app.store.getData();
        const quote = app.store.getDailyQuote();
        const vicDone = data.ruleOfThree.filter(v => v.done).length;
        const scDone = data.schedule.filter(s => s.done).length;
        const scTotal = data.schedule.length || 1;
        const execPct = Math.round(((vicDone / 3) * 0.55 + (scDone / scTotal) * 0.45) * 100);
        const circ = 2 * Math.PI * 24;
        const dash = circ - (execPct / 100) * circ;
        const ringColor = execPct >= 75 ? '#10b981' : '#d8be8a';

        const schedList = state.sortByPriority
          ? data.schedule.slice().sort((a, b) => (Number(a.priority) || 3) - (Number(b.priority) || 3))
          : data.schedule;

        return `
          <div class="ck-pc-shell">
            <div class="ck-pc-banner">
              <div class="ck-pc-banner-left">
                <span>✨</span>
                <span>Programmez votre journée de demain, vos tâches du jour s’afficheront prêtes à être exécutées</span>
              </div>
              <button type="button" class="mros-btn mros-btn-xs mros-btn-accent" id="ckRitualBtn">
                ${data.tomorrowPrepared ? '✓ J+1 Verrouillé' : 'Programmer J+1 →'}
              </button>
            </div>

            <div class="ck-pc-grid">
              <div class="ck-pc-col-left">
                <div class="mros-card mros-ck-hero ck-pc-hero-compact">
                  <div class="mros-ck-ring-wrap" style="width:54px;height:54px;">
                    <svg viewBox="0 0 60 60" class="mros-ck-ring">
                      <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(245,245,245,0.1)" stroke-width="4"/>
                      <circle cx="30" cy="30" r="24" fill="none" stroke="${ringColor}" stroke-width="4" stroke-linecap="round"
                        stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}" transform="rotate(-90 30 30)"/>
                    </svg>
                    <span class="mros-ck-ring-val" style="font-size:0.72rem;">${execPct}%</span>
                  </div>
                  <div class="mros-ck-hero-meta">
                    <div class="mros-ck-hero-kicker">DIRECTION DU JOUR</div>
                    <div class="mros-ck-hero-title">${vicDone}/3 Victoires · ${scDone}/${data.schedule.length} Blocs</div>
                  </div>
                </div>

                <div class="mros-card mros-ck-quote ck-pc-quote-compact" id="ckNextQuote" title="Changer de citation">
                  <p>« ${esc(quote.text)} »</p>
                  <strong>— ${esc(quote.author)} ↻</strong>
                </div>

                <div class="mros-card ck-pc-vics-card">
                  <div class="mros-section-label">
                    <span>TOP 3 VICTOIRES DU JOUR</span>
                    <span>${vicDone} / 3</span>
                  </div>
                  <div class="mros-ck-vics">
                    ${data.ruleOfThree.map((v, idx) => `
                      <div class="mros-ck-vic ${v.done ? 'is-done' : ''}">
                        <button type="button" class="mros-check-circle ${v.done ? 'is-on' : ''}" data-vic-toggle="${idx}">
                          ${v.done ? global.MrosIcons.get('check') : ''}
                        </button>
                        <button type="button" class="mros-ck-vic-txt" data-vic-edit="${idx}">
                          <span class="mros-ck-vic-num">0${idx + 1}</span>
                          <span>${esc(v.text)}</span>
                        </button>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="ck-pc-col-right">
                <div class="mros-card ck-pc-sched-card">
                  <div class="mros-section-label">
                    <span>FEUILLE DE ROUTE DU JOUR (${data.schedule.length})</span>
                    <div class="mros-inline-btns">
                      <button type="button" class="mros-btn mros-btn-xs ${state.sortByPriority ? 'mros-btn-primary' : ''}" id="ckSortBtn">⇅ Priorité</button>
                      <button type="button" class="mros-btn mros-btn-xs mros-btn-primary" id="ckAddBlockBtn">+ New</button>
                    </div>
                  </div>
                  <div class="mros-ck-sched">
                    ${schedList.map(s => {
                      const pm = prioMeta(s.priority);
                      return `
                        <div class="mros-ck-row ${s.done ? 'is-done' : ''}" data-sc-edit="${esc(s.id)}" style="--ev-c:${pm.color}">
                          <button type="button" class="mros-check-circle ${s.done ? 'is-on' : ''}" data-sc-toggle="${esc(s.id)}">
                            ${s.done ? global.MrosIcons.get('check') : ''}
                          </button>
                          <div class="mros-ck-row-body">
                            <div class="mros-ck-row-top">
                              <span class="mros-ck-time">${esc(s.time)}</span>
                              <span class="mros-pill-color" style="--pill-c:${pm.color};--pill-soft:${pm.soft}">${pm.label}</span>
                            </div>
                            <strong class="mros-ck-stitle">${esc(s.title)}</strong>
                            ${s.desc ? `<span class="mros-ck-sdesc">${esc(s.desc)}</span>` : ''}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      bind: bodyEl => {
        const ritBtn = bodyEl.querySelector('#ckRitualBtn');
        if (ritBtn) ritBtn.addEventListener('click', openTomorrowRitualSheet);

        const quoteCard = bodyEl.querySelector('#ckNextQuote');
        if (quoteCard) {
          quoteCard.addEventListener('click', () => { app.store.nextDailyQuote(); app.rerenderActiveModule(); });
        }

        const sortBtn = bodyEl.querySelector('#ckSortBtn');
        if (sortBtn) {
          sortBtn.addEventListener('click', () => { state.sortByPriority = !state.sortByPriority; app.rerenderActiveModule(); });
        }

        const addBlock = bodyEl.querySelector('#ckAddBlockBtn');
        if (addBlock) addBlock.addEventListener('click', () => openScheduleSheet(null));

        bodyEl.querySelectorAll('[data-vic-toggle]').forEach(btn => {
          btn.addEventListener('click', () => {
            const v = app.store.getData().ruleOfThree[parseInt(btn.getAttribute('data-vic-toggle'), 10)];
            if (v) { v.done = !v.done; app.store.save('cockpit_vic_toggle'); app.rerenderActiveModule(); }
          });
        });

        bodyEl.querySelectorAll('[data-vic-edit]').forEach(btn => {
          btn.addEventListener('click', () => openVictoryEditor('ruleOfThree', parseInt(btn.getAttribute('data-vic-edit'), 10)));
        });

        bodyEl.querySelectorAll('[data-sc-toggle]').forEach(btn => {
          btn.addEventListener('click', ev => {
            ev.stopPropagation();
            const s = app.store.getData().schedule.find(x => String(x.id) === String(btn.getAttribute('data-sc-toggle')));
            if (s) { s.done = !s.done; app.store.save('cockpit_sc_toggle'); app.rerenderActiveModule(); }
          });
        });

        bodyEl.querySelectorAll('[data-sc-edit]').forEach(row => {
          row.addEventListener('click', () => openScheduleSheet(row.getAttribute('data-sc-edit')));
        });
      }
    };
  }

  global.MrosModCockpit = { create: createCockpitModule };
})(window);
