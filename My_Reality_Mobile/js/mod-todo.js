// ==========================================================================
// MODULE 06 — TO-DO LISTE GÉNÉRALE PC COMPACTISÉE EN FORMAT PAYSAGE
// Utilisée à la fois depuis le tiroir déroulant haut→bas (To-Do Liste ▾)
// ET depuis le lanceur Home (06 | To-Do Liste) :
//  - Colonne gauche sombre identique au PC (Pôles, Favoris, Corbeille)
//  - Barre supérieure : Vos tâches | Tableaux | Chronologie | Rapports + Créer
//    alignés à gauche, titre centré « To-Do Liste Générale », recherche à droite
//  - Tableau Kanban 5 colonnes côte à côte (Bonus, Normal, Important, Urgent, Terminé)
//  - Création inline dans chaque colonne, coche sur place (bug corrigé), sous-tâches
// ==========================================================================
(function (global) {
  'use strict';

  const COLUMNS = [
    { id: 'bonus',     label: 'Bonus',     color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.16)' },
    { id: 'normal',    label: 'Normal',    color: '#3b82f6', soft: 'rgba(59, 130, 246, 0.16)' },
    { id: 'important', label: 'Important', color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.16)' },
    { id: 'urgent',    label: 'Urgent',    color: '#ef4444', soft: 'rgba(239, 68, 68, 0.16)' },
    { id: 'done',      label: 'Terminé',   color: '#10b981', soft: 'rgba(16, 185, 129, 0.16)', isDone: true }
  ];

  const STATUS_META = {
    bonus:     { label: 'BONUS',     rank: 1, color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.16)' },
    normal:    { label: 'NORMAL',    rank: 2, color: '#3b82f6', soft: 'rgba(59, 130, 246, 0.16)' },
    important: { label: 'IMPORTANT', rank: 3, color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.16)' },
    urgent:    { label: 'URGENT',    rank: 4, color: '#ef4444', soft: 'rgba(239, 68, 68, 0.16)' },
    done:      { label: 'TERMINÉ',   rank: 0, color: '#10b981', soft: 'rgba(16, 185, 129, 0.16)' }
  };

  const SPACES = ['Direction', 'Produit', 'Opérations', 'Personnel'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createTodoModule(app) {
    const state = {
      view: 'board', // 'board' | 'list' | 'timeline' | 'reports' | 'trash'
      space: 'ALL',
      onlyStarred: false,
      search: '',
      creatingCol: null
    };

    function nextCode(list) {
      let max = 100;
      list.forEach(t => {
        const m = String(t.code || '').match(/(\d+)$/);
        if (m) max = Math.max(max, parseInt(m[1], 10));
      });
      return `MR-${max + 1}`;
    }

    function isTaskDone(t) {
      return !!t.done || t.status === 'done';
    }

    function priorityRankOf(t) {
      const lane = t.status === 'done'
        ? (t.prevStatus && STATUS_META[t.prevStatus] ? t.prevStatus : 'done')
        : t.status;
      return (STATUS_META[lane] && STATUS_META[lane].rank) || 0;
    }

    function toggleTaskDoneById(id) {
      const list = app.store.getData().generalTodos || [];
      const item = list.find(x => String(x.id) === String(id));
      if (!item) return null;
      if (isTaskDone(item)) {
        item.done = false;
        if (item.status === 'done') {
          item.status = item.prevStatus && item.prevStatus !== 'done' ? item.prevStatus : 'normal';
        }
      } else {
        if (item.status !== 'done') item.prevStatus = item.status;
        item.done = true;
      }
      app.store.save('todo_toggle');
      return item;
    }

    function moveTaskToCol(id, colId) {
      const list = app.store.getData().generalTodos || [];
      const item = list.find(x => String(x.id) === String(id));
      if (!item || !STATUS_META[colId]) return;
      if (colId === 'done') {
        if (item.status !== 'done') item.prevStatus = item.status;
        item.status = 'done';
        item.done = true;
      } else {
        item.status = colId;
        item.prevStatus = colId;
        item.done = false;
      }
      app.store.save('todo_move');
      app.rerenderActiveModule();
    }

    function getFiltered(activeList) {
      const q = state.search.trim().toLowerCase();
      return activeList.filter(t => {
        if (state.space !== 'ALL' && t.space !== state.space) return false;
        if (state.onlyStarred && !t.starred) return false;
        if (q) {
          const hay = `${t.text || ''} ${t.tag || ''} ${t.code || ''} ${t.space || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function openTodoSheet(editId, defaultCol) {
      const data = app.store.getData();
      const existing = editId ? data.generalTodos.find(t => String(t.id) === String(editId)) : null;
      const t = existing || {
        text: '',
        status: defaultCol || 'normal',
        done: defaultCol === 'done',
        space: state.space !== 'ALL' ? state.space : 'Direction',
        tag: '',
        dueDate: '',
        notes: '',
        starred: false,
        subtasks: []
      };

      let pickedStatus = t.status;
      let pickedStar = !!t.starred;

      const renderSubHtml = () => (t.subtasks || []).map(s => `
        <div class="mros-td-subrow ${s.done ? 'is-done' : ''}">
          <button type="button" class="mros-check-circle mros-check-sm ${s.done ? 'is-on' : ''}" data-sub-tog="${esc(s.id)}">
            ${s.done ? global.MrosIcons.get('check') : ''}
          </button>
          <span>${esc(s.text)}</span>
          <button type="button" class="mros-btn-ghost mros-btn-xs" data-sub-del="${esc(s.id)}">✕</button>
        </div>
      `).join('');

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="tdTitle">Intitulé de la tâche</label>
          <input id="tdTitle" class="mros-input" type="text" value="${esc(t.text)}" placeholder="Ex : Valider le livrable prioritaire">
        </div>
        <div class="mros-field">
          <span class="mros-field-label">Colonne / Importance</span>
          <div class="mros-color-picker-row" id="tdStatusPicker">
            ${COLUMNS.map(c => `
              <button type="button" class="mros-color-chip ${pickedStatus === c.id ? 'is-active' : ''}" data-pick-st="${c.id}" style="--chip-c:${c.color};--chip-soft:${c.soft}">
                <i style="background:${c.color}"></i><span>${c.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="tdSpace">Pôle</label>
            <select id="tdSpace" class="mros-select">
              ${SPACES.map(sp => `<option value="${sp}" ${t.space === sp ? 'selected' : ''}>${sp}</option>`).join('')}
            </select>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="tdDue">Échéance</label>
            <input id="tdDue" class="mros-input" type="date" value="${esc(t.dueDate || '')}">
          </div>
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="tdTag">Étiquette</label>
            <input id="tdTag" class="mros-input" type="text" value="${esc(t.tag || '')}" placeholder="CLIENT, SYSTÈME…">
          </div>
          <div class="mros-field">
            <span class="mros-field-label">Favori</span>
            <button type="button" id="tdStarBtn" class="mros-btn ${pickedStar ? 'mros-btn-primary' : ''}">${pickedStar ? '★ Prioritaire' : '☆ Marquer'}</button>
          </div>
        </div>
        ${existing ? `
          <div class="mros-field">
            <span class="mros-field-label">Sous-tâches</span>
            <div id="tdSubList" class="mros-td-sublist">${renderSubHtml()}</div>
            <div class="mros-inline-add">
              <input id="tdNewSubInp" class="mros-input" type="text" placeholder="Nouvelle sous-tâche…">
              <button type="button" id="tdAddSubBtn" class="mros-btn">+</button>
            </div>
          </div>` : ''}
        <div class="mros-field">
          <label class="mros-field-label" for="tdNotes">Notes</label>
          <textarea id="tdNotes" class="mros-textarea" placeholder="Détails…">${esc(t.notes || '')}</textarea>
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="tdTrashBtn" class="mros-btn mros-btn-danger">Corbeille</button>` : ''}
        <button type="button" id="tdSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Créer'}</button>
      `;

      app.openSheet(existing ? `${t.code || 'Tâche'} · Détails` : 'Nouvelle tâche', bodyHtml, footHtml, () => {
        const titleEl = document.getElementById('tdTitle');
        if (!existing && titleEl) setTimeout(() => titleEl.focus(), 60);

        document.querySelectorAll('#tdStatusPicker [data-pick-st]').forEach(btn => {
          btn.addEventListener('click', () => {
            pickedStatus = btn.getAttribute('data-pick-st');
            document.querySelectorAll('#tdStatusPicker [data-pick-st]').forEach(b => b.classList.toggle('is-active', b === btn));
          });
        });

        const starBtn = document.getElementById('tdStarBtn');
        if (starBtn) {
          starBtn.addEventListener('click', () => {
            pickedStar = !pickedStar;
            starBtn.classList.toggle('mros-btn-primary', pickedStar);
            starBtn.textContent = pickedStar ? '★ Prioritaire' : '☆ Marquer';
          });
        }

        function bindSubs() {
          const host = document.getElementById('tdSubList');
          if (!host || !existing) return;
          host.querySelectorAll('[data-sub-tog]').forEach(b => {
            b.addEventListener('click', () => {
              const sub = existing.subtasks.find(x => String(x.id) === String(b.getAttribute('data-sub-tog')));
              if (sub) { sub.done = !sub.done; app.store.save('todo_sub'); host.innerHTML = renderSubHtml(); bindSubs(); }
            });
          });
          host.querySelectorAll('[data-sub-del]').forEach(b => {
            b.addEventListener('click', () => {
              const sid = b.getAttribute('data-sub-del');
              existing.subtasks = existing.subtasks.filter(x => String(x.id) !== String(sid));
              app.store.save('todo_sub_del'); host.innerHTML = renderSubHtml(); bindSubs();
            });
          });
        }
        bindSubs();

        const addSubBtn = document.getElementById('tdAddSubBtn');
        if (addSubBtn && existing) {
          addSubBtn.addEventListener('click', () => {
            const inp = document.getElementById('tdNewSubInp');
            const txt = (inp.value || '').trim();
            if (!txt) return;
            existing.subtasks.push({ id: app.store.uid('st'), text: txt, done: false });
            inp.value = '';
            app.store.save('todo_sub_add');
            document.getElementById('tdSubList').innerHTML = renderSubHtml();
            bindSubs();
          });
        }

        document.getElementById('tdSaveBtn').addEventListener('click', () => {
          const text = (document.getElementById('tdTitle').value || '').trim();
          if (!text) { app.toast('Intitulé requis'); return; }
          const payload = {
            text,
            status: pickedStatus,
            prevStatus: pickedStatus !== 'done' ? pickedStatus : (existing && existing.prevStatus) || 'normal',
            done: pickedStatus === 'done',
            space: document.getElementById('tdSpace').value || 'Direction',
            dueDate: document.getElementById('tdDue').value || '',
            tag: (document.getElementById('tdTag').value || '').trim().toUpperCase(),
            starred: pickedStar,
            notes: (document.getElementById('tdNotes').value || '').trim()
          };
          if (existing) Object.assign(existing, payload);
          else {
            data.generalTodos.unshift(Object.assign({
              id: app.store.uid('td'),
              code: nextCode(data.generalTodos),
              subtasks: [],
              trashed: false,
              createdAt: new Date().toISOString()
            }, payload));
          }
          app.store.save('todo_save');
          app.closeSheet();
          app.rerenderActiveModule();
        });

        const trashBtn = document.getElementById('tdTrashBtn');
        if (trashBtn && existing) {
          trashBtn.addEventListener('click', () => {
            existing.trashed = true;
            app.store.save('todo_trash');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }
      });
    }

    function renderBoardView(list) {
      const today = app.store.todayIso();
      return `
        <div class="jra-board">
          ${COLUMNS.map(col => {
            const tasks = list.filter(t => col.isDone ? isTaskDone(t) : (!isTaskDone(t) && t.status === col.id));
            const creating = state.creatingCol === col.id;
            return `
              <div class="jra-col" style="--col-c:${col.color};--col-soft:${col.soft}">
                <div class="jra-col-head">
                  <span class="jra-col-dot" style="background:${col.color}"></span>
                  <span class="jra-col-title">${col.label}</span>
                  <span class="jra-col-cnt">${tasks.length}</span>
                  <button type="button" class="jra-col-plus" data-jra-start-add="${col.id}" title="Ajouter">+</button>
                </div>
                <div class="jra-col-list">
                  ${creating ? `
                    <div class="jra-inline-box">
                      <input type="text" id="jraInlineInp" class="jra-inline-inp" placeholder="Nouvelle tâche (${col.label})…">
                      <div class="jra-inline-acts">
                        <button type="button" class="jra-mini-btn" id="jraInlineCancel">Annuler</button>
                        <button type="button" class="jra-mini-btn is-primary" id="jraInlineCommit" data-col="${col.id}">Créer</button>
                      </div>
                    </div>
                  ` : ''}
                  ${tasks.map(t => {
                    const done = isTaskDone(t);
                    const subTot = (t.subtasks || []).length;
                    const subDone = (t.subtasks || []).filter(s => s.done).length;
                    const isLate = !done && t.dueDate && t.dueDate < today;
                    return `
                      <div class="jra-card ${done ? 'is-done' : ''}" data-td-open="${esc(String(t.id))}">
                        <div class="jra-card-top">
                          <button type="button" class="jra-chk ${done ? 'is-on' : ''}" data-td-toggle="${esc(String(t.id))}" aria-label="Cocher">
                            ${done ? global.MrosIcons.get('check') : ''}
                          </button>
                          <div class="jra-card-title">${t.starred ? '<span class="mros-star-gold">★</span> ' : ''}${esc(t.text)}</div>
                        </div>
                        <div class="jra-card-foot">
                          <span class="jra-code">${esc(t.code || '')}</span>
                          ${t.tag ? `<span class="jra-tag">${esc(t.tag)}</span>` : ''}
                          ${t.dueDate ? `<span class="jra-code ${isLate ? 'is-late' : ''}">${esc(t.dueDate.slice(5))}</span>` : ''}
                          ${subTot ? `<span class="jra-code">✓${subDone}/${subTot}</span>` : ''}
                          ${!col.isDone ? `<button type="button" class="jra-quick-done" data-td-move="${esc(String(t.id))}|done" title="Terminer">✓</button>` : `<button type="button" class="jra-quick-done" data-td-move="${esc(String(t.id))}|normal" title="Rouvrir">↺</button>`}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
                ${!creating ? `<button type="button" class="jra-col-add" data-jra-start-add="${col.id}">+ Créer</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    function renderListView(list) {
      const sorted = list.slice().sort((a, b) => priorityRankOf(b) - priorityRankOf(a));
      return `
        <div class="jra-list-scroll">
          ${sorted.length ? sorted.map(t => {
            const done = isTaskDone(t);
            const sm = STATUS_META[done ? 'done' : (STATUS_META[t.status] ? t.status : 'normal')];
            return `
              <div class="jra-list-row ${done ? 'is-done' : ''}" data-td-open="${esc(String(t.id))}">
                <button type="button" class="jra-chk ${done ? 'is-on' : ''}" data-td-toggle="${esc(String(t.id))}">${done ? global.MrosIcons.get('check') : ''}</button>
                <span class="jra-code">${esc(t.code || '')}</span>
                <span class="jra-list-title">${t.starred ? '<span class="mros-star-gold">★</span> ' : ''}${esc(t.text)}</span>
                <span class="mros-pill-color" style="--pill-c:${sm.color};--pill-soft:${sm.soft}">${sm.label}</span>
                <span class="jra-code">${esc(t.space || '')}</span>
                <span class="jra-code">${esc(t.dueDate || '—')}</span>
              </div>
            `;
          }).join('') : '<div class="mros-empty">Aucune tâche trouvée.</div>'}
        </div>
      `;
    }

    function renderTimelineView(list) {
      const today = app.store.todayIso();
      const open = list.filter(t => !isTaskDone(t));
      const cols = [
        { title: 'En retard', color: '#ef4444', items: open.filter(t => t.dueDate && t.dueDate < today) },
        { title: 'Aujourd’hui', color: '#ff5f00', items: open.filter(t => t.dueDate === today) },
        { title: 'À venir', color: '#3b82f6', items: open.filter(t => t.dueDate && t.dueDate > today) },
        { title: 'Sans date', color: '#7d838c', items: open.filter(t => !t.dueDate) }
      ];
      return `
        <div class="jra-board jra-board-4">
          ${cols.map(c => `
            <div class="jra-col" style="--col-c:${c.color}">
              <div class="jra-col-head">
                <span class="jra-col-dot" style="background:${c.color}"></span>
                <span class="jra-col-title">${c.title}</span>
                <span class="jra-col-cnt">${c.items.length}</span>
              </div>
              <div class="jra-col-list">
                ${c.items.map(t => `
                  <div class="jra-card" data-td-open="${esc(String(t.id))}">
                    <div class="jra-card-top">
                      <button type="button" class="jra-chk" data-td-toggle="${esc(String(t.id))}"></button>
                      <div class="jra-card-title">${esc(t.text)}</div>
                    </div>
                    <div class="jra-card-foot"><span class="jra-code">${esc(t.code)}</span><span class="jra-code">${esc(t.dueDate || '')}</span></div>
                  </div>
                `).join('') || '<div class="mros-td-col-empty">Aucun</div>'}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderReportsView(list) {
      const total = list.length || 1;
      const doneCnt = list.filter(isTaskDone).length;
      return `
        <div class="jra-reports-grid">
          <div class="mros-card">
            <div class="mros-section-label"><span>PAR PRIORITÉ</span><span>${list.length} tickets</span></div>
            <div class="mros-ex-cat-bars">
              ${COLUMNS.map(c => {
                const cnt = list.filter(t => c.isDone ? isTaskDone(t) : (!isTaskDone(t) && t.status === c.id)).length;
                const p = Math.round((cnt / total) * 100);
                return `
                  <div class="mros-ex-cat-row">
                    <div class="mros-ex-cat-head"><span>${c.label}</span><strong>${cnt} <em>(${p}%)</em></strong></div>
                    <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${p}%;background:${c.color}"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="mros-card">
            <div class="mros-section-label"><span>PAR PÔLE · ACCOMPLISSEMENT ${Math.round((doneCnt / total) * 100)}%</span></div>
            <div class="mros-ex-cat-bars">
              ${SPACES.map(sp => {
                const cnt = list.filter(t => t.space === sp).length;
                const p = Math.round((cnt / total) * 100);
                return `
                  <div class="mros-ex-cat-row">
                    <div class="mros-ex-cat-head"><span>${sp}</span><strong>${cnt} <em>(${p}%)</em></strong></div>
                    <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${p}%;background:#d8be8a"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderTrashView(trashed) {
      return `
        <div class="jra-list-scroll">
          <div class="mros-section-label">
            <span>CORBEILLE (${trashed.length})</span>
            ${trashed.length ? `<button type="button" class="mros-btn mros-btn-xs" id="tdEmptyTrashBtn">Vider</button>` : ''}
          </div>
          ${trashed.length ? trashed.map(t => `
            <div class="jra-list-row">
              <span class="jra-list-title">${esc(t.text)}</span>
              <button type="button" class="mros-btn mros-btn-xs" data-td-restore="${esc(String(t.id))}">Restaurer</button>
              <button type="button" class="mros-btn mros-btn-xs mros-btn-danger" data-td-purge="${esc(String(t.id))}">Supprimer</button>
            </div>
          `).join('') : '<div class="mros-empty">La corbeille est vide.</div>'}
        </div>
      `;
    }

    return {
      toggleTaskDoneById,
      topActionsHtml: () => '',
      render: () => {
        const all = app.store.getData().generalTodos || [];
        const active = all.filter(t => !t.trashed);
        const trashed = all.filter(t => t.trashed);
        const filtered = getFiltered(active);

        return `
          <div class="jra-shell">
            <aside class="jra-sidebar">
              <div class="jra-sb-group">
                <div class="jra-sb-kicker">PÔLES</div>
                <button type="button" class="jra-sb-item ${state.space === 'ALL' && !state.onlyStarred && state.view !== 'trash' ? 'is-active' : ''}" data-jra-space="ALL"><span>Tous</span><em>${active.length}</em></button>
                ${SPACES.map(sp => {
                  const cnt = active.filter(t => t.space === sp).length;
                  return `<button type="button" class="jra-sb-item ${state.space === sp ? 'is-active' : ''}" data-jra-space="${sp}"><span>${sp}</span><em>${cnt}</em></button>`;
                }).join('')}
              </div>
              <div class="jra-sb-group">
                <div class="jra-sb-kicker">FILTRES</div>
                <button type="button" class="jra-sb-item ${state.onlyStarred ? 'is-active' : ''}" id="jraStarFilter"><span>★ Favoris</span><em>${active.filter(t => t.starred).length}</em></button>
                <button type="button" class="jra-sb-item ${state.view === 'trash' ? 'is-active' : ''}" data-jra-view="trash"><span>Corbeille</span><em>${trashed.length}</em></button>
              </div>
            </aside>

            <section class="jra-main">
              <header class="jra-header">
                <div class="jra-header-left">
                  <button type="button" class="jra-nav-tab ${state.view === 'list' ? 'is-active' : ''}" data-jra-view="list">Vos tâches</button>
                  <button type="button" class="jra-nav-tab ${state.view === 'board' ? 'is-active' : ''}" data-jra-view="board">Tableaux</button>
                  <button type="button" class="jra-nav-tab ${state.view === 'timeline' ? 'is-active' : ''}" data-jra-view="timeline">Chronologie</button>
                  <button type="button" class="jra-nav-tab ${state.view === 'reports' ? 'is-active' : ''}" data-jra-view="reports">Rapports</button>
                  <button type="button" class="jra-create-btn" id="jraTopCreateBtn">+ Créer</button>
                </div>
                <div class="jra-header-title">To-Do Liste Générale</div>
                <div class="jra-header-right">
                  <input type="search" id="jraSearchInp" class="jra-search" value="${esc(state.search)}" placeholder="Filtrer…">
                </div>
              </header>

              <div class="jra-content">
                ${state.view === 'board' ? renderBoardView(filtered) : ''}
                ${state.view === 'list' ? renderListView(filtered) : ''}
                ${state.view === 'timeline' ? renderTimelineView(filtered) : ''}
                ${state.view === 'reports' ? renderReportsView(filtered) : ''}
                ${state.view === 'trash' ? renderTrashView(trashed) : ''}
              </div>
            </section>
          </div>
        `;
      },
      bind: bodyEl => {
        bodyEl.querySelectorAll('[data-jra-view]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.view = btn.getAttribute('data-jra-view') || 'board';
            state.creatingCol = null;
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-jra-space]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.space = btn.getAttribute('data-jra-space') || 'ALL';
            state.onlyStarred = false;
            if (state.view === 'trash') state.view = 'board';
            app.rerenderActiveModule();
          });
        });

        const starFilter = bodyEl.querySelector('#jraStarFilter');
        if (starFilter) {
          starFilter.addEventListener('click', () => {
            state.onlyStarred = !state.onlyStarred;
            if (state.view === 'trash') state.view = 'board';
            app.rerenderActiveModule();
          });
        }

        const createBtn = bodyEl.querySelector('#jraTopCreateBtn');
        if (createBtn) createBtn.addEventListener('click', () => openTodoSheet(null, 'normal'));

        const searchInp = bodyEl.querySelector('#jraSearchInp');
        if (searchInp) {
          searchInp.addEventListener('input', () => {
            state.search = searchInp.value || '';
            const pos = searchInp.selectionStart;
            app.rerenderActiveModule();
            const again = bodyEl.querySelector('#jraSearchInp');
            if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { } }
          });
        }

        bodyEl.querySelectorAll('[data-jra-start-add]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.creatingCol = btn.getAttribute('data-jra-start-add');
            app.rerenderActiveModule();
            const inp = bodyEl.querySelector('#jraInlineInp');
            if (inp) setTimeout(() => inp.focus(), 40);
          });
        });

        const commitInline = () => {
          const inp = bodyEl.querySelector('#jraInlineInp');
          const txt = inp ? (inp.value || '').trim() : '';
          const colId = state.creatingCol || 'normal';
          if (!txt) { state.creatingCol = null; app.rerenderActiveModule(); return; }
          const list = app.store.getData().generalTodos;
          list.unshift({
            id: app.store.uid('td'),
            code: nextCode(list),
            text: txt,
            status: colId,
            prevStatus: colId !== 'done' ? colId : 'normal',
            done: colId === 'done',
            space: state.space !== 'ALL' ? state.space : 'Direction',
            tag: '',
            dueDate: '',
            notes: '',
            subtasks: [],
            starred: false,
            trashed: false,
            createdAt: new Date().toISOString()
          });
          state.creatingCol = null;
          app.store.save('todo_inline_add');
          app.rerenderActiveModule();
        };

        const inlineCommit = bodyEl.querySelector('#jraInlineCommit');
        const inlineCancel = bodyEl.querySelector('#jraInlineCancel');
        const inlineInp = bodyEl.querySelector('#jraInlineInp');
        if (inlineCommit) inlineCommit.addEventListener('click', commitInline);
        if (inlineCancel) inlineCancel.addEventListener('click', () => { state.creatingCol = null; app.rerenderActiveModule(); });
        if (inlineInp) inlineInp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commitInline(); } });

        bodyEl.querySelectorAll('[data-td-toggle]').forEach(btn => {
          btn.addEventListener('click', ev => {
            ev.stopPropagation();
            const updated = toggleTaskDoneById(btn.getAttribute('data-td-toggle'));
            if (updated) app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-td-move]').forEach(btn => {
          btn.addEventListener('click', ev => {
            ev.stopPropagation();
            const p = (btn.getAttribute('data-td-move') || '').split('|');
            moveTaskToCol(p[0], p[1]);
          });
        });

        bodyEl.querySelectorAll('[data-td-open]').forEach(card => {
          card.addEventListener('click', () => openTodoSheet(card.getAttribute('data-td-open')));
        });

        bodyEl.querySelectorAll('[data-td-restore]').forEach(btn => {
          btn.addEventListener('click', () => {
            const it = app.store.getData().generalTodos.find(x => String(x.id) === String(btn.getAttribute('data-td-restore')));
            if (it) { it.trashed = false; app.store.save('todo_restore'); app.rerenderActiveModule(); }
          });
        });

        bodyEl.querySelectorAll('[data-td-purge]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-td-purge');
            const d = app.store.getData();
            d.generalTodos = d.generalTodos.filter(x => String(x.id) !== String(id));
            app.store.save('todo_purge');
            app.rerenderActiveModule();
          });
        });

        const emptyBtn = bodyEl.querySelector('#tdEmptyTrashBtn');
        if (emptyBtn) {
          emptyBtn.addEventListener('click', () => {
            const d = app.store.getData();
            d.generalTodos = d.generalTodos.filter(x => !x.trashed);
            app.store.save('todo_empty_trash');
            app.rerenderActiveModule();
          });
        }
      },
      setView: v => { state.view = v; }
    };
  }

  global.MrosModTodo = { create: createTodoModule };
})(window);
