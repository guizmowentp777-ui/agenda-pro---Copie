// ==========================================================================
// MODULE 04 — PROJETS & WORKFLOWS STRATÉGIQUES
// - Portefeuille projets avec priorité P1/P2/P3, vision, échéances & filtres
// - Workflows exécutables inline (cocher, ajouter, réordonner, envoyer en To-Do)
// - Vue Chronologie des échéances & chemin critique
// - Modèles de workflows prêts à l'emploi (Lancement, Audit, Sprint 30j)
// - Design monochrome pur : #080808 / #111111 / #F5F5F5 / #777777
// ==========================================================================
(function (global) {
  'use strict';

  const PROJECT_CATEGORIES = [
    'Architecture',
    'Stratégie',
    'Produit',
    'Santé',
    'Finance',
    'Personnel',
    'Opérations'
  ];

  const WORKFLOW_TEMPLATES = [
    {
      id: 'tpl_launch',
      label: 'Lancement Produit',
      steps: [
        'Définir la proposition de valeur & livrable final',
        'Construire le prototype fonctionnel v1',
        'Tester en conditions réelles & corriger les frictions',
        'Publier la version finale & mesurer l’adoption'
      ]
    },
    {
      id: 'tpl_sprint',
      label: 'Sprint 30 Jours',
      steps: [
        'Semaine 1 · Cadrage des 3 résultats mesurables',
        'Semaine 2 · Production cœur sans distraction',
        'Semaine 3 · Revue intermédiaire & ajustements',
        'Semaine 4 · Finalisation, documentation & bilan'
      ]
    },
    {
      id: 'tpl_audit',
      label: 'Audit & Optimisation',
      steps: [
        'Cartographier la situation actuelle et les goulots',
        'Identifier les 20 % d’actions à plus fort levier',
        'Déployer les correctifs prioritaires',
        'Valider les gains sur les indicateurs clés'
      ]
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function daysUntil(isoDate, todayIso) {
    if (!isoDate) return null;
    const p1 = String(todayIso).split('-').map(Number);
    const p2 = String(isoDate).split('-').map(Number);
    if (p1.length < 3 || p2.length < 3) return null;
    const d1 = new Date(p1[0], p1[1] - 1, p1[2]);
    const d2 = new Date(p2[0], p2[1] - 1, p2[2]);
    return Math.round((d2.getTime() - d1.getTime()) / 86400000);
  }

  function formatDeadlineBadge(isoDate, todayIso) {
    const diff = daysUntil(isoDate, todayIso);
    if (diff === null) return { text: 'Sans date', state: 'none' };
    if (diff < 0) return { text: `Retard ${Math.abs(diff)}j`, state: 'late' };
    if (diff === 0) return { text: 'Aujourd’hui', state: 'urgent' };
    if (diff <= 7) return { text: `J-${diff}`, state: 'soon' };
    return { text: `J-${diff}`, state: 'normal' };
  }

  function formatDateFr(isoDate) {
    if (!isoDate) return 'Non planifiée';
    const p = String(isoDate).split('-').map(Number);
    if (p.length < 3) return isoDate;
    const months = ['jan.', 'fév.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    return `${p[2]} ${months[(p[1] || 1) - 1] || ''} ${p[0]}`;
  }

  function computeProjectStats(project) {
    const wf = Array.isArray(project.workflows) ? project.workflows : [];
    const total = wf.length;
    const done = wf.filter(w => !!w.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const isComplete = total > 0 && done === total;
    const nextStep = wf.find(w => !w.done) || null;
    return { total, done, pct, isComplete, nextStep };
  }

  function createProjectsModule(app) {
    const state = {
      viewMode: 'portfolio', // 'portfolio' | 'timeline'
      filter: 'all', // 'all' | 'p1' | 'active' | 'done'
      category: 'ALL',
      query: '',
      expandedId: null
    };

    function getFilteredProjects() {
      const list = app.store.getData().projects || [];
      const q = state.query.trim().toLowerCase();

      return list
        .filter(p => {
          const st = computeProjectStats(p);
          if (state.filter === 'p1' && Number(p.priority) !== 1) return false;
          if (state.filter === 'active' && st.isComplete) return false;
          if (state.filter === 'done' && !st.isComplete) return false;
          if (state.category !== 'ALL' && p.category !== state.category) return false;
          if (q) {
            const hay = `${p.title} ${p.category} ${p.vision || ''} ${(p.workflows || []).map(w => w.text).join(' ')}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        })
        .sort((a, b) => {
          const sa = computeProjectStats(a);
          const sb = computeProjectStats(b);
          if (sa.isComplete !== sb.isComplete) return sa.isComplete ? 1 : -1;
          if ((Number(a.priority) || 3) !== (Number(b.priority) || 3)) {
            return (Number(a.priority) || 3) - (Number(b.priority) || 3);
          }
          return String(a.deadline || '9999-12-31').localeCompare(String(b.deadline || '9999-12-31'));
        });
    }

    function sendWorkflowToTodo(project, step) {
      const data = app.store.getData();
      let maxNum = 100;
      (data.generalTodos || []).forEach(t => {
        const m = String(t.code || '').match(/(\d+)$/);
        if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
      });
      const status = Number(project.priority) === 1 ? 'important' : 'normal';
      data.generalTodos.unshift({
        id: 'td_' + Date.now() + '_' + Math.floor(Math.random() * 100),
        code: `MR-${maxNum + 1}`,
        text: step.text,
        status,
        done: false,
        space: project.category || 'Projet',
        tag: (project.category || 'PROJET').toUpperCase().slice(0, 12),
        dueDate: project.deadline || '',
        starred: Number(project.priority) === 1,
        notes: `Issu du projet : ${project.title}`,
        subtasks: [],
        trashed: false,
        createdAt: new Date().toISOString()
      });
      app.store.save('project_to_todo');
      app.toast('Étape envoyée dans To-Do');
    }

    function openProjectSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.projects.find(p => p.id === editId) : null;
      const proj = existing || {
        title: '',
        category: 'Stratégie',
        priority: 1,
        deadline: app.store.addDaysIso(app.store.todayIso(), 30),
        vision: '',
        workflows: []
      };

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="prTitle">Nom du projet</label>
          <input id="prTitle" class="mros-input" type="text" value="${esc(proj.title)}" placeholder="Ex : Architecture Produit v2">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="prCat">Catégorie</label>
            <select id="prCat" class="mros-select">
              ${PROJECT_CATEGORIES.map(c => `<option value="${esc(c)}" ${proj.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="prPrio">Priorité</label>
            <select id="prPrio" class="mros-select">
              <option value="1" ${Number(proj.priority) === 1 ? 'selected' : ''}>P1 · Critique</option>
              <option value="2" ${Number(proj.priority) === 2 ? 'selected' : ''}>P2 · Majeur</option>
              <option value="3" ${Number(proj.priority) === 3 ? 'selected' : ''}>P3 · Secondaire</option>
            </select>
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="prDeadline">Échéance cible</label>
          <input id="prDeadline" class="mros-input" type="date" value="${esc(proj.deadline || '')}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="prVision">Vision & résultat attendu</label>
          <textarea id="prVision" class="mros-textarea" placeholder="Quel résultat concret marque le succès de ce projet ?">${esc(proj.vision || '')}</textarea>
        </div>
        ${!existing ? `
          <div class="mros-field">
            <label class="mros-field-label">Modèle de workflow initial (optionnel)</label>
            <div class="mros-chip-row" id="prTplRow">
              <button type="button" class="mros-chip is-active" data-pr-tpl="none">Vide</button>
              ${WORKFLOW_TEMPLATES.map(t => `<button type="button" class="mros-chip" data-pr-tpl="${t.id}">${esc(t.label)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="prDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="prSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Créer le projet'}</button>
      `;

      app.openSheet(existing ? 'Modifier le projet' : 'Nouveau projet stratégique', bodyHtml, footHtml, () => {
        let selectedTpl = 'none';
        const titleEl = document.getElementById('prTitle');
        if (titleEl) setTimeout(() => titleEl.focus(), 80);

        const tplRow = document.getElementById('prTplRow');
        if (tplRow) {
          tplRow.querySelectorAll('[data-pr-tpl]').forEach(btn => {
            btn.addEventListener('click', () => {
              selectedTpl = btn.getAttribute('data-pr-tpl') || 'none';
              tplRow.querySelectorAll('[data-pr-tpl]').forEach(b => b.classList.toggle('is-active', b === btn));
            });
          });
        }

        const saveBtn = document.getElementById('prSaveBtn');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            const title = (document.getElementById('prTitle').value || '').trim();
            if (!title) {
              app.toast('Indiquez un nom de projet');
              return;
            }
            const payload = {
              title,
              category: document.getElementById('prCat').value || 'Stratégie',
              priority: Number(document.getElementById('prPrio').value) || 1,
              deadline: document.getElementById('prDeadline').value || '',
              vision: (document.getElementById('prVision').value || '').trim()
            };

            if (existing) {
              Object.assign(existing, payload);
              app.toast('Projet mis à jour');
            } else {
              const tpl = WORKFLOW_TEMPLATES.find(t => t.id === selectedTpl);
              const workflows = tpl
                ? tpl.steps.map((txt, idx) => ({ id: `wf_${Date.now()}_${idx}`, text: txt, done: false }))
                : [];
              const newId = 'pr_' + Date.now();
              data.projects.unshift(Object.assign({ id: newId, workflows }, payload));
              state.expandedId = newId;
              app.toast('Projet créé');
            }

            app.store.save('project_save');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }

        const delBtn = document.getElementById('prDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.projects = data.projects.filter(p => p.id !== existing.id);
            if (state.expandedId === existing.id) state.expandedId = null;
            app.store.save('project_delete');
            app.closeSheet();
            app.toast('Projet supprimé');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function openTemplateApplySheet(projectId) {
      const data = app.store.getData();
      const proj = data.projects.find(p => p.id === projectId);
      if (!proj) return;

      const bodyHtml = `
        <p class="mros-pr-tpl-intro">Ajoutez instantanément une séquence d’étapes structurées au projet <strong>${esc(proj.title)}</strong>.</p>
        <div class="mros-pr-tpl-list">
          ${WORKFLOW_TEMPLATES.map(tpl => `
            <button type="button" class="mros-pr-tpl-card" data-apply-tpl="${tpl.id}">
              <div class="mros-pr-tpl-head">
                <strong>${esc(tpl.label)}</strong>
                <span>+${tpl.steps.length} étapes</span>
              </div>
              <ul>
                ${tpl.steps.map(s => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </button>
          `).join('')}
        </div>
      `;

      app.openSheet('Injecter un workflow type', bodyHtml, '', () => {
        document.querySelectorAll('[data-apply-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tplId = btn.getAttribute('data-apply-tpl');
            const tpl = WORKFLOW_TEMPLATES.find(t => t.id === tplId);
            if (!tpl) return;
            if (!Array.isArray(proj.workflows)) proj.workflows = [];
            tpl.steps.forEach((txt, idx) => {
              proj.workflows.push({
                id: `wf_${Date.now()}_${idx}_${Math.floor(Math.random() * 100)}`,
                text: txt,
                done: false
              });
            });
            app.store.save('project_apply_tpl');
            app.closeSheet();
            app.toast(`${tpl.steps.length} étapes injectées`);
            app.rerenderActiveModule();
          });
        });
      });
    }

    function renderSummaryStrip() {
      const projects = app.store.getData().projects || [];
      const today = app.store.todayIso();
      let totalSteps = 0;
      let doneSteps = 0;
      let p1Count = 0;
      let soonCount = 0;

      projects.forEach(p => {
        const st = computeProjectStats(p);
        totalSteps += st.total;
        doneSteps += st.done;
        if (Number(p.priority) === 1 && !st.isComplete) p1Count += 1;
        const diff = daysUntil(p.deadline, today);
        if (!st.isComplete && diff !== null && diff <= 14) soonCount += 1;
      });

      const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

      return `
        <div class="mros-kpi-strip mros-kpi-strip-4">
          <div class="mros-kpi-box">
            <span class="mros-kpi-val">${projects.length}</span>
            <span class="mros-kpi-lbl">Projets</span>
          </div>
          <div class="mros-kpi-box">
            <span class="mros-kpi-val">${pct}%</span>
            <span class="mros-kpi-lbl">Avancement</span>
          </div>
          <div class="mros-kpi-box">
            <span class="mros-kpi-val">${p1Count}</span>
            <span class="mros-kpi-lbl">P1 actifs</span>
          </div>
          <div class="mros-kpi-box">
            <span class="mros-kpi-val">${soonCount}</span>
            <span class="mros-kpi-lbl">≤ 14 jours</span>
          </div>
        </div>
      `;
    }

    function renderProjectDetailPane(project, today) {
      if (!project) {
        return `
          <div class="pc-empty-detail">
            <div class="mros-empty">Sélectionnez un projet à gauche ou créez-en un nouveau via <strong>+ Projet</strong>.</div>
          </div>
        `;
      }
      const st = computeProjectStats(project);
      const dl = formatDeadlineBadge(project.deadline, today);
      const wf = Array.isArray(project.workflows) ? project.workflows : [];

      return `
        <div class="pr-pc-detail">
          <div class="pr-pc-detail-head">
            <div class="pr-pc-detail-meta">
              <span class="mros-pr-prio">P${Number(project.priority) || 2}</span>
              <span class="mros-pr-cat">${esc(project.category || 'Projet')}</span>
              <span class="mros-pr-dl is-${dl.state}">${esc(dl.text)}</span>
              <span class="mros-pr-date-lbl">${esc(formatDateFr(project.deadline))}</span>
            </div>
            <div class="pr-pc-detail-title-row">
              <h3 class="pr-pc-detail-title">${esc(project.title)}</h3>
              <span class="pr-pc-detail-pct">${st.pct}%</span>
            </div>
            ${project.vision ? `<p class="pr-pc-detail-vision">${esc(project.vision)}</p>` : ''}
            <div class="mros-pr-bar-track" aria-hidden="true">
              <div class="mros-pr-bar-fill" style="width:${st.pct}%"></div>
            </div>
            <div class="pr-pc-detail-actions">
              <span class="pr-pc-steps-cnt">${st.done}/${st.total} étapes terminées</span>
              <div class="mros-inline-btns">
                <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" data-pr-edit="${esc(project.id)}">
                  ${global.MrosIcons.get('edit')}<span>Modifier</span>
                </button>
                <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" data-pr-tpl-btn="${esc(project.id)}">
                  ${global.MrosIcons.get('plus')}<span>Modèle</span>
                </button>
              </div>
            </div>
          </div>

          <div class="pr-pc-wf-scroll">
            <div class="mros-pr-wf-list">
              ${wf.length ? wf.map((step, idx) => `
                <div class="mros-pr-wf-row ${step.done ? 'is-done' : ''}">
                  <button type="button" class="mros-pr-wf-chk" data-wf-toggle="${esc(project.id)}|${esc(step.id)}" aria-label="Cocher l'étape">
                    ${step.done ? global.MrosIcons.get('check') : ''}
                  </button>
                  <div class="mros-pr-wf-txt" data-wf-toggle="${esc(project.id)}|${esc(step.id)}">
                    <span class="mros-pr-wf-num">${String(idx + 1).padStart(2, '0')}</span>
                    <span>${esc(step.text)}</span>
                  </div>
                  <div class="mros-pr-wf-tools">
                    ${idx > 0 ? `<button type="button" class="mros-pr-wf-mini" data-wf-move="${esc(project.id)}|${esc(step.id)}|-1" title="Monter">↑</button>` : ''}
                    ${!step.done ? `<button type="button" class="mros-pr-wf-mini" data-wf-todo="${esc(project.id)}|${esc(step.id)}" title="Envoyer vers To-Do">→</button>` : ''}
                    <button type="button" class="mros-pr-wf-mini" data-wf-del="${esc(project.id)}|${esc(step.id)}" title="Supprimer">×</button>
                  </div>
                </div>
              `).join('') : `<div class="mros-pr-wf-empty">Aucune étape de workflow. Ajoutez la première action ci-dessous ou injectez un modèle.</div>`}
            </div>
          </div>

          <div class="mros-pr-add-wf pr-pc-add-bar">
            <input type="text" class="mros-input" data-wf-input="${esc(project.id)}" placeholder="Ajouter une étape au workflow…">
            <button type="button" class="mros-btn mros-btn-primary mros-btn-sm" data-wf-add="${esc(project.id)}">+ Ajouter</button>
          </div>
        </div>
      `;
    }

    function renderProjectListRow(project, today) {
      const st = computeProjectStats(project);
      const dl = formatDeadlineBadge(project.deadline, today);
      const isSelected = state.expandedId === project.id;

      return `
        <button type="button" class="pr-pc-row ${st.isComplete ? 'is-complete' : ''} ${isSelected ? 'is-selected' : ''}" data-pr-toggle="${esc(project.id)}">
          <div class="pr-pc-row-top">
            <span class="mros-pr-prio">P${Number(project.priority) || 2}</span>
            <span class="mros-pr-cat">${esc(project.category || 'Projet')}</span>
            <span class="mros-pr-dl is-${dl.state}">${esc(dl.text)}</span>
          </div>
          <div class="pr-pc-row-title">
            <strong>${esc(project.title)}</strong>
            <span>${st.pct}%</span>
          </div>
          <div class="mros-pr-bar-track" aria-hidden="true">
            <div class="mros-pr-bar-fill" style="width:${st.pct}%"></div>
          </div>
          <div class="pr-pc-row-foot">
            <span>${st.done}/${st.total} étapes</span>
            <span>${st.nextStep ? esc(st.nextStep.text.slice(0, 28)) + (st.nextStep.text.length > 28 ? '…' : '') : (st.total ? 'Accompli' : 'Vide')}</span>
          </div>
        </button>
      `;
    }

    function renderTimelineView(projects, today) {
      if (!projects.length) {
        return `<div class="mros-empty">Aucun projet ne correspond aux filtres actifs.</div>`;
      }
      const dated = projects.slice().sort((a, b) =>
        String(a.deadline || '9999-12-31').localeCompare(String(b.deadline || '9999-12-31'))
      );

      return `
        <div class="mros-pr-timeline">
          ${dated.map(p => {
            const st = computeProjectStats(p);
            const dl = formatDeadlineBadge(p.deadline, today);
            return `
              <div class="mros-pr-tl-item ${st.isComplete ? 'is-complete' : ''}" data-pr-open-from-tl="${esc(p.id)}">
                <div class="mros-pr-tl-rail">
                  <span class="mros-pr-tl-dot ${st.isComplete ? 'is-done' : ''}"></span>
                  <span class="mros-pr-tl-line"></span>
                </div>
                <div class="mros-card mros-pr-tl-card">
                  <div class="mros-pr-tl-top">
                    <span class="mros-pr-tl-date">${esc(formatDateFr(p.deadline))}</span>
                    <span class="mros-pr-dl is-${dl.state}">${esc(dl.text)}</span>
                  </div>
                  <div class="mros-pr-tl-title">P${Number(p.priority) || 2} · ${esc(p.title)}</div>
                  <div class="mros-pr-bar-track" aria-hidden="true">
                    <div class="mros-pr-bar-fill" style="width:${st.pct}%"></div>
                  </div>
                  <div class="mros-pr-tl-sub">
                    <span>${st.done}/${st.total} étapes · ${st.pct}%</span>
                    <span>${st.nextStep ? esc(st.nextStep.text) : 'Terminé'}</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    function openGoalSplitterSheet() {
      const bodyHtml = `
        <p class="mros-pr-tpl-intro">Transformez un grand objectif ambitieux en un projet structuré avec <strong>5 jalons exécutables immédiatement</strong> (comme sur l’Agenda PC).</p>
        <div class="mros-field">
          <label class="mros-field-label" for="spGoalTitle">Grand objectif à découper</label>
          <input id="spGoalTitle" class="mros-input" type="text" placeholder="Ex : Lancer mon offre premium à 5 clients">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="spGoalHorizon">Horizon</label>
            <select id="spGoalHorizon" class="mros-select">
              <option value="14">Sprint 14 jours</option>
              <option value="30" selected>Cycle 30 jours</option>
              <option value="90">Trimestre 90 jours</option>
            </select>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="spGoalCat">Catégorie</label>
            <select id="spGoalCat" class="mros-select">
              ${PROJECT_CATEGORIES.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
      app.openSheet('✂️ Découper un objectif', bodyHtml, `
        <button type="button" id="spGoalCreateBtn" class="mros-btn mros-btn-primary">Générer le plan</button>
      `, () => {
        const inp = document.getElementById('spGoalTitle');
        if (inp) setTimeout(() => inp.focus(), 70);
        const btn = document.getElementById('spGoalCreateBtn');
        if (btn) {
          btn.addEventListener('click', () => {
            const title = (document.getElementById('spGoalTitle').value || '').trim();
            if (!title) { app.toast('Indiquez votre objectif principal'); return; }
            const days = Number(document.getElementById('spGoalHorizon').value) || 30;
            const cat = document.getElementById('spGoalCat').value || 'Stratégie';
            const data = app.store.getData();
            const newId = app.store.uid('pr');
            data.projects.unshift({
              id: newId,
              title,
              category: cat,
              priority: 1,
              deadline: app.store.addDaysIso(app.store.todayIso(), days),
              vision: `Objectif découpé sur ${days} jours en 5 étapes mesurables.`,
              workflows: [
                { id: app.store.uid('wf'), text: `J+1 · Définir le critère exact de réussite pour « ${title} »`, done: false },
                { id: app.store.uid('wf'), text: `J+${Math.max(3, Math.round(days * 0.2))} · Lister les ressources & supprimer les obstacles majeurs`, done: false },
                { id: app.store.uid('wf'), text: `J+${Math.max(5, Math.round(days * 0.45))} · Produire la version 1 testable sans perfectionnisme`, done: false },
                { id: app.store.uid('wf'), text: `J+${Math.max(8, Math.round(days * 0.75))} · Tester en réel, ajuster et verrouiller la qualité`, done: false },
                { id: app.store.uid('wf'), text: `J+${days} · Livraison finale, mesure des résultats & capitalisation`, done: false }
              ]
            });
            state.expandedId = newId;
            state.viewMode = 'portfolio';
            app.store.save('project_goal_split');
            app.closeSheet();
            app.toast('Objectif découpé en 5 jalons');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function topActionsHtml() {
      return `
        <button type="button" class="mros-btn-icon" id="prSplitBtn" aria-label="Découper un objectif" title="Découper un objectif">
          ${global.MrosIcons.get('scissors')}
        </button>
        <button type="button" class="mros-btn-icon" id="prTopAddBtn" aria-label="Nouveau projet" title="Nouveau projet">
          ${global.MrosIcons.get('plus')}
        </button>
      `;
    }

    function render() {
      const today = app.store.todayIso();
      const allProjects = app.store.getData().projects || [];
      const categories = ['ALL'].concat(Array.from(new Set(allProjects.map(p => p.category).filter(Boolean))));
      const filtered = getFilteredProjects();

      let selectedProj = filtered.find(p => p.id === state.expandedId) || null;
      if (!selectedProj && filtered.length > 0) {
        selectedProj = filtered[0];
        state.expandedId = selectedProj.id;
      }

      return `
        <div class="pc-split pr-pc-shell">
          <aside class="pc-pane-left pr-pc-left">
            <div class="pr-pc-left-top">
              ${renderSummaryStrip()}
              <div class="pr-pc-toolbar">
                <div class="mros-seg-bar">
                  <button type="button" class="mros-seg-btn ${state.viewMode === 'portfolio' ? 'is-active' : ''}" data-pr-view="portfolio">Portefeuille</button>
                  <button type="button" class="mros-seg-btn ${state.viewMode === 'timeline' ? 'is-active' : ''}" data-pr-view="timeline">Échéances</button>
                </div>
                <div class="mros-inline-btns">
                  <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="prInlineSplitBtn" title="Découper un objectif">✂️ Découper</button>
                  <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="prInlineAddBtn">+ Projet</button>
                </div>
              </div>
              <div class="mros-search-bar">
                ${global.MrosIcons.get('search')}
                <input type="search" id="prSearchInput" class="mros-search-input" value="${esc(state.query)}" placeholder="Filtrer un projet ou une étape…">
                ${state.query ? `<button type="button" id="prSearchClear" class="mros-search-clear" aria-label="Effacer">×</button>` : ''}
              </div>
              <div class="mros-chip-row">
                <button type="button" class="mros-chip ${state.filter === 'all' ? 'is-active' : ''}" data-pr-filter="all">Tous (${allProjects.length})</button>
                <button type="button" class="mros-chip ${state.filter === 'p1' ? 'is-active' : ''}" data-pr-filter="p1">P1</button>
                <button type="button" class="mros-chip ${state.filter === 'active' ? 'is-active' : ''}" data-pr-filter="active">En cours</button>
                <button type="button" class="mros-chip ${state.filter === 'done' ? 'is-active' : ''}" data-pr-filter="done">Terminés</button>
                ${categories.length > 2 ? categories.filter(c => c !== 'ALL').map(c => `
                  <button type="button" class="mros-chip ${state.category === c ? 'is-active' : ''}" data-pr-cat="${esc(c)}">${esc(c)}</button>
                `).join('') : ''}
              </div>
            </div>

            <div class="pr-pc-list-scroll">
              ${filtered.length
                ? filtered.map(p => renderProjectListRow(p, today)).join('')
                : `<div class="mros-empty">Aucun projet affiché.<br>Cliquez sur <strong>+ Projet</strong>.</div>`}
            </div>
          </aside>

          <section class="pc-pane-right pr-pc-right">
            ${state.viewMode === 'timeline'
              ? `<div class="pc-scroll-pad">${renderTimelineView(filtered, today)}</div>`
              : renderProjectDetailPane(selectedProj, today)}
          </section>
        </div>
      `;
    }

    function bind(bodyEl, topEl) {
      if (topEl) {
        const splitBtn = topEl.querySelector('#prSplitBtn');
        if (splitBtn) splitBtn.addEventListener('click', openGoalSplitterSheet);
        const addBtn = topEl.querySelector('#prTopAddBtn');
        if (addBtn) addBtn.addEventListener('click', () => openProjectSheet(null));
      }
      const inSplit = bodyEl.querySelector('#prInlineSplitBtn');
      if (inSplit) inSplit.addEventListener('click', openGoalSplitterSheet);
      const inAdd = bodyEl.querySelector('#prInlineAddBtn');
      if (inAdd) inAdd.addEventListener('click', () => openProjectSheet(null));

      bodyEl.querySelectorAll('[data-pr-view]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.viewMode = btn.getAttribute('data-pr-view') || 'portfolio';
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-pr-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.filter = btn.getAttribute('data-pr-filter') || 'all';
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-pr-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = btn.getAttribute('data-pr-cat') || 'ALL';
          state.category = state.category === c ? 'ALL' : c;
          app.rerenderActiveModule();
        });
      });

      const searchEl = bodyEl.querySelector('#prSearchInput');
      if (searchEl) {
        searchEl.addEventListener('input', e => {
          state.query = e.target.value || '';
          app.rerenderActiveModule();
          const nextInput = document.getElementById('prSearchInput');
          if (nextInput) {
            nextInput.focus();
            nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
          }
        });
      }

      const clearBtn = bodyEl.querySelector('#prSearchClear');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.query = '';
          app.rerenderActiveModule();
        });
      }

      bodyEl.querySelectorAll('[data-pr-toggle]').forEach(head => {
        head.addEventListener('click', () => {
          const id = head.getAttribute('data-pr-toggle');
          state.expandedId = id;
          state.viewMode = 'portfolio';
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-pr-open-from-tl]').forEach(item => {
        item.addEventListener('click', () => {
          const id = item.getAttribute('data-pr-open-from-tl');
          state.viewMode = 'portfolio';
          state.expandedId = id;
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-pr-edit]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          openProjectSheet(btn.getAttribute('data-pr-edit'));
        });
      });

      bodyEl.querySelectorAll('[data-pr-tpl-btn]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          openTemplateApplySheet(btn.getAttribute('data-pr-tpl-btn'));
        });
      });

      bodyEl.querySelectorAll('[data-wf-toggle]').forEach(el => {
        el.addEventListener('click', () => {
          const parts = (el.getAttribute('data-wf-toggle') || '').split('|');
          const proj = app.store.getData().projects.find(p => p.id === parts[0]);
          const step = proj && (proj.workflows || []).find(w => w.id === parts[1]);
          if (!step) return;
          step.done = !step.done;
          app.store.save('wf_toggle');
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-wf-move]').forEach(btn => {
        btn.addEventListener('click', () => {
          const parts = (btn.getAttribute('data-wf-move') || '').split('|');
          const proj = app.store.getData().projects.find(p => p.id === parts[0]);
          if (!proj || !Array.isArray(proj.workflows)) return;
          const idx = proj.workflows.findIndex(w => w.id === parts[1]);
          const delta = Number(parts[2]) || 0;
          const next = idx + delta;
          if (idx < 0 || next < 0 || next >= proj.workflows.length) return;
          const tmp = proj.workflows[idx];
          proj.workflows[idx] = proj.workflows[next];
          proj.workflows[next] = tmp;
          app.store.save('wf_reorder');
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-wf-todo]').forEach(btn => {
        btn.addEventListener('click', () => {
          const parts = (btn.getAttribute('data-wf-todo') || '').split('|');
          const proj = app.store.getData().projects.find(p => p.id === parts[0]);
          const step = proj && (proj.workflows || []).find(w => w.id === parts[1]);
          if (!proj || !step) return;
          sendWorkflowToTodo(proj, step);
        });
      });

      bodyEl.querySelectorAll('[data-wf-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const parts = (btn.getAttribute('data-wf-del') || '').split('|');
          const proj = app.store.getData().projects.find(p => p.id === parts[0]);
          if (!proj || !Array.isArray(proj.workflows)) return;
          proj.workflows = proj.workflows.filter(w => w.id !== parts[1]);
          app.store.save('wf_delete');
          app.rerenderActiveModule();
        });
      });

      const addStep = projId => {
        const input = bodyEl.querySelector(`[data-wf-input="${projId}"]`);
        const text = input ? (input.value || '').trim() : '';
        if (!text) return;
        const proj = app.store.getData().projects.find(p => p.id === projId);
        if (!proj) return;
        if (!Array.isArray(proj.workflows)) proj.workflows = [];
        proj.workflows.push({ id: app.store.uid('wf'), text, done: false });
        app.store.save('wf_add');
        app.rerenderActiveModule();
      };

      bodyEl.querySelectorAll('[data-wf-add]').forEach(btn => {
        btn.addEventListener('click', () => addStep(btn.getAttribute('data-wf-add')));
      });

      bodyEl.querySelectorAll('[data-wf-input]').forEach(inp => {
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addStep(inp.getAttribute('data-wf-input'));
          }
        });
      });
    }

    return {
      setSubPage: id => {
        if (id === 'timeline') {
          state.viewMode = 'timeline';
        } else {
          state.viewMode = 'portfolio';
          state.filter = id === 'portfolio' ? 'all' : id;
        }
      },
      topActionsHtml,
      render,
      bind
    };
  }

  global.MrosModProjects = {
    create: createProjectsModule
  };
})(window);
