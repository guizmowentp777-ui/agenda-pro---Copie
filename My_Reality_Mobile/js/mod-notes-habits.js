// ==========================================================================
// MODULES 05 & 06 — NOTES (DOSSIERS PERSO) + HABIT TRACKER PRO (PARITÉ PC)
// 05 · Notes : dossiers personnalisés (+ créer/gérer), épingles, tags,
//      recherche, modèles, lecteur Markdown-lite & export texte
// 06 · Habitudes Pro : emojis, cases bleues #2383e2, anneaux verts #10b981,
//      courbe spline monotone 0-100 % dynamique avec ligne objectif 80 %,
//      fiche détaillée OPEN par habitude (note, calendrier mensuel, séries),
//      vues Tableau / Calendrier / Stats & réinitialisation du jour
// ==========================================================================
(function (global) {
  'use strict';

  const MONTHS_FR = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  const WDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const EMOJI_PRESETS = ['⏰', '🛏️', '🍺', '📵', '🌕', '🚿', '🍔', '🏋️', '📚', '🧘', '💧', '✍️', '🏃', '🎯', '🔥', '🧠', '🌿', '💻', '☀️', '🛡️'];
  const FOLDER_COLORS = {
    'Stratégie': '#0066ff',
    'Système':   '#38bdf8',
    'Projets':   '#8b5cf6',
    'Personnel': '#10b981',
    'Archives':  '#f59e0b'
  };

  const NOTE_TEMPLATES = [
    {
      id: 'weekly',
      label: 'Revue Hebdo',
      folder: 'Système',
      tags: ['Revue', 'Système'],
      title: 'Revue Hebdomadaire',
      content: '## 1. Victoires de la semaine\n- \n- \n\n## 2. Frictions identifiées\n- \n\n## 3. Priorités semaine suivante\n1. \n2. \n3. \n\n## 4. Sauvegarde locale\n- Export JSON USB vérifié.'
    },
    {
      id: 'decision',
      label: 'Décision',
      folder: 'Stratégie',
      tags: ['Décision', 'Stratégie'],
      title: 'Note de Décision Stratégique',
      content: '## Contexte\n\n## Options évaluées\n- Option A : \n- Option B : \n\n## Critère décisif\n\n## Action immédiate & date de réévaluation'
    },
    {
      id: 'brief',
      label: 'Brief Exécutif',
      folder: 'Projets',
      tags: ['Brief', 'Produit'],
      title: 'Brief Projet',
      content: '## Objectif mesurable\n\n## Périmètre inclus\n- \n\n## Hors périmètre\n- \n\n## Jalons clés\n- J+7 : \n- J+21 : '
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function folderColor(name) {
    return FOLDER_COLORS[name] || '#ff5f00';
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso).slice(0, 10);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch (e) {
      return '';
    }
  }

  function wordCount(text) {
    const cleaned = String(text || '').trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).length;
  }

  function renderMarkdownLite(text) {
    const lines = String(text || '').split('\n');
    let html = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        html += '<div class="mros-md-gap"></div>';
      } else if (line.startsWith('## ')) {
        html += `<h4 class="mros-md-h2">${esc(line.slice(3))}</h4>`;
      } else if (line.startsWith('# ')) {
        html += `<h3 class="mros-md-h1">${esc(line.slice(2))}</h3>`;
      } else if (line.startsWith('- ') || line.startsWith('• ')) {
        html += `<div class="mros-md-li"><span class="mros-md-dot">•</span><span>${esc(line.slice(2))}</span></div>`;
      } else if (/^\d+\.\s+/.test(line)) {
        const idx = line.indexOf('.');
        html += `<div class="mros-md-li"><span class="mros-md-num">${esc(line.slice(0, idx + 1))}</span><span>${esc(line.slice(idx + 1).trim())}</span></div>`;
      } else {
        html += `<p class="mros-md-p">${esc(line)}</p>`;
      }
    }
    return html || '<p class="mros-md-p">Note vide.</p>';
  }

  // ========================================================================
  // MODULE 05 — NOTES & DOSSIERS PERSONNALISÉS
  // ========================================================================
  function createNotesModule(app) {
    const state = {
      folder: 'ALL',
      query: '',
      sort: 'recent',
      selectedId: null,
      editMode: false
    };

    function getFolders() {
      const data = app.store.getData();
      const set = new Set(Array.isArray(data.noteFolders) ? data.noteFolders : ['Stratégie', 'Système', 'Projets', 'Personnel', 'Archives']);
      (data.notes || []).forEach(n => { if (n.folder) set.add(n.folder); });
      return Array.from(set);
    }

    function openFolderManagerSheet() {
      const data = app.store.getData();
      const folders = getFolders();
      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="ntNewFolderInp">Créer un dossier personnalisé</label>
          <div class="mros-inline-add">
            <input id="ntNewFolderInp" class="mros-input" type="text" placeholder="Ex : Clients, Lectures, Idées…">
            <button type="button" id="ntAddFolderBtn" class="mros-btn mros-btn-primary">+</button>
          </div>
        </div>
        <div class="mros-section-label" style="margin-top:8px;"><span>DOSSIERS EXISTANTS (${folders.length})</span></div>
        <div class="mros-nt-folder-list">
          ${folders.map(f => {
            const cnt = (data.notes || []).filter(n => n.folder === f).length;
            return `
              <div class="mros-nt-folder-row">
                <span class="mros-nt-fdot" style="background:${folderColor(f)}"></span>
                <strong>${esc(f)}</strong>
                <em>${cnt} note${cnt > 1 ? 's' : ''}</em>
                ${folders.length > 1 ? `<button type="button" class="mros-pr-wf-mini" data-nt-del-folder="${esc(f)}" title="Supprimer">×</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      app.openSheet('Dossiers de Notes', bodyHtml, `<button type="button" id="ntFolderClose" class="mros-btn mros-btn-primary">Terminé</button>`, () => {
        const addFn = () => {
          const inp = document.getElementById('ntNewFolderInp');
          const name = (inp && inp.value || '').trim();
          if (!name) return;
          if (!Array.isArray(data.noteFolders)) data.noteFolders = getFolders();
          if (!data.noteFolders.includes(name)) {
            data.noteFolders.push(name);
            app.store.save('note_folder_add');
            app.toast(`Dossier « ${name} » créé`);
          }
          openFolderManagerSheet();
          app.rerenderActiveModule();
        };
        const addBtn = document.getElementById('ntAddFolderBtn');
        if (addBtn) addBtn.addEventListener('click', addFn);
        const inp = document.getElementById('ntNewFolderInp');
        if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFn(); } });

        document.querySelectorAll('[data-nt-del-folder]').forEach(btn => {
          btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-nt-del-folder');
            data.noteFolders = getFolders().filter(f => f !== name);
            if (state.folder === name) state.folder = 'ALL';
            app.store.save('note_folder_del');
            openFolderManagerSheet();
            app.rerenderActiveModule();
          });
        });

        const closeBtn = document.getElementById('ntFolderClose');
        if (closeBtn) closeBtn.addEventListener('click', () => app.closeSheet());
      });
    }

    function getFilteredNotes() {
      const notes = app.store.getData().notes || [];
      const q = state.query.trim().toLowerCase();
      return notes
        .filter(n => {
          if (state.folder === 'PINNED' && !n.pinned) return false;
          if (state.folder !== 'ALL' && state.folder !== 'PINNED' && n.folder !== state.folder) return false;
          if (q) {
            const hay = `${n.title} ${n.content} ${n.folder} ${(n.tags || []).join(' ')}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        })
        .sort((a, b) => {
          if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
          if (state.sort === 'alpha') return String(a.title || '').localeCompare(String(b.title || ''));
          return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
        });
    }

    function openNoteReaderSheet(noteId) {
      const data = app.store.getData();
      const note = data.notes.find(n => n.id === noteId);
      if (!note) return;
      const fc = folderColor(note.folder);

      const bodyHtml = `
        <div class="mros-nt-reader-meta">
          <span class="mros-pill-color" style="--pill-c:${fc};--pill-soft:rgba(0,102,255,0.14)">${esc(note.folder || 'Général')}</span>
          <span>${wordCount(note.content)} mots</span>
          <span>${esc(formatShortDate(note.updatedAt))}</span>
        </div>
        ${(note.tags || []).length ? `
          <div class="mros-nt-tags-row">
            ${note.tags.map(t => `<span class="mros-nt-tag">#${esc(t)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="mros-nt-reader-body">${renderMarkdownLite(note.content)}</div>
      `;

      const footHtml = `
        <button type="button" id="ntReaderCopy" class="mros-btn mros-btn-ghost">Copier</button>
        <button type="button" id="ntReaderDup" class="mros-btn mros-btn-ghost">Dupliquer</button>
        <button type="button" id="ntReaderEdit" class="mros-btn mros-btn-primary">Éditer</button>
      `;

      app.openSheet(note.title || 'Note sans titre', bodyHtml, footHtml, () => {
        const copyBtn = document.getElementById('ntReaderCopy');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            const txt = `${note.title}\n\n${note.content || ''}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt).then(() => app.toast('Note copiée')).catch(() => app.toast('Copie bloquée'));
            }
          });
        }
        const dupBtn = document.getElementById('ntReaderDup');
        if (dupBtn) {
          dupBtn.addEventListener('click', () => {
            data.notes.unshift({
              id: app.store.uid('nt'),
              title: `${note.title} (copie)`,
              folder: note.folder || 'Système',
              pinned: false,
              tags: (note.tags || []).slice(),
              content: note.content || '',
              updatedAt: new Date().toISOString()
            });
            app.store.save('note_duplicate');
            app.closeSheet();
            app.toast('Note dupliquée');
            app.rerenderActiveModule();
          });
        }
        const editBtn = document.getElementById('ntReaderEdit');
        if (editBtn) editBtn.addEventListener('click', () => openNoteEditorSheet(note.id));
      });
    }

    function openNoteEditorSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.notes.find(n => n.id === editId) : null;
      const folders = getFolders();
      const seed = existing || {
        title: '',
        folder: state.folder !== 'ALL' && state.folder !== 'PINNED' ? state.folder : (folders[0] || 'Stratégie'),
        pinned: false,
        tags: [],
        content: ''
      };

      const bodyHtml = `
        ${!existing ? `
          <div class="mros-field">
            <label class="mros-field-label">Modèles rapides</label>
            <div class="mros-chip-row">
              ${NOTE_TEMPLATES.map(t => `<button type="button" class="mros-chip" data-nt-tpl="${t.id}">${esc(t.label)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
        <div class="mros-field">
          <label class="mros-field-label" for="ntTitle">Titre</label>
          <input id="ntTitle" class="mros-input" type="text" value="${esc(seed.title)}" placeholder="Titre de la note…">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="ntFolder">Dossier</label>
            <select id="ntFolder" class="mros-select">
              ${folders.map(f => `<option value="${esc(f)}" ${seed.folder === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}
            </select>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="ntTags">Tags (virgules)</label>
            <input id="ntTags" class="mros-input" type="text" value="${esc((seed.tags || []).join(', '))}" placeholder="Focus, Revue">
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="ntContent">Contenu (supporte ## Titres et - Listes)</label>
          <textarea id="ntContent" class="mros-textarea mros-nt-editor-area" placeholder="Rédigez votre pensée structurée…">${esc(seed.content || '')}</textarea>
        </div>
        <label class="mros-toggle-line">
          <input id="ntPinned" type="checkbox" ${seed.pinned ? 'checked' : ''}>
          <span>Épingler en haut des archives</span>
        </label>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="ntDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="ntSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Créer la note'}</button>
      `;

      app.openSheet(existing ? 'Modifier la note' : 'Nouvelle page', bodyHtml, footHtml, () => {
        const titleEl = document.getElementById('ntTitle');
        if (titleEl && !existing) setTimeout(() => titleEl.focus(), 70);

        document.querySelectorAll('[data-nt-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tpl = NOTE_TEMPLATES.find(t => t.id === btn.getAttribute('data-nt-tpl'));
            if (!tpl) return;
            document.getElementById('ntTitle').value = tpl.title;
            document.getElementById('ntFolder').value = tpl.folder;
            document.getElementById('ntTags').value = tpl.tags.join(', ');
            document.getElementById('ntContent').value = tpl.content;
            app.toast(`Modèle « ${tpl.label} » appliqué`);
          });
        });

        document.getElementById('ntSaveBtn').addEventListener('click', () => {
          const title = (document.getElementById('ntTitle').value || '').trim();
          const content = (document.getElementById('ntContent').value || '').trim();
          if (!title && !content) { app.toast('Ajoutez un titre ou du contenu'); return; }
          const tags = (document.getElementById('ntTags').value || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
          const payload = {
            title: title || 'Note sans titre',
            folder: document.getElementById('ntFolder').value || 'Stratégie',
            pinned: !!document.getElementById('ntPinned').checked,
            tags,
            content,
            updatedAt: new Date().toISOString()
          };
          if (existing) { Object.assign(existing, payload); app.toast('Note enregistrée'); }
          else { data.notes.unshift(Object.assign({ id: app.store.uid('nt') }, payload)); app.toast('Page créée'); }
          app.store.save('note_save');
          app.closeSheet();
          app.rerenderActiveModule();
        });

        const delBtn = document.getElementById('ntDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.notes = data.notes.filter(n => n.id !== existing.id);
            app.store.save('note_delete');
            app.closeSheet();
            app.toast('Note supprimée');
            app.rerenderActiveModule();
          });
        }
      });
    }

    return {
      setSubPage: id => {
        if (id === 'all') state.folder = 'ALL';
        else if (id === 'pinned') state.folder = 'PINNED';
        else if (id === 'folders') openFolderManagerSheet();
      },
      topActionsHtml: () => `
        <button type="button" class="mros-btn-icon" id="ntFolderBtn" aria-label="Gérer les dossiers" title="Dossiers">
          ${global.MrosIcons.get('folder')}
        </button>
        <button type="button" class="mros-btn-icon" id="ntTopAddBtn" aria-label="Nouvelle note" title="Nouvelle note">
          ${global.MrosIcons.get('plus')}
        </button>
      `,
      render: () => {
        const notes = app.store.getData().notes || [];
        const pinnedCount = notes.filter(n => n.pinned).length;
        const folders = getFolders();
        const filtered = getFilteredNotes();
        const totalWords = notes.reduce((acc, n) => acc + wordCount(n.content), 0);

        let selected = filtered.find(n => n.id === state.selectedId) || notes.find(n => n.id === state.selectedId) || null;
        if (!selected && filtered.length) {
          selected = filtered[0];
          state.selectedId = selected.id;
        }
        const selFc = selected ? folderColor(selected.folder) : '#d8be8a';

        return `
          <div class="pc-split nt-pc-shell">
            <aside class="pc-pane-left nt-pc-left">
              <div class="nt-pc-left-top">
                <div class="mros-kpi-strip mros-kpi-strip-3">
                  <div class="mros-kpi-box"><span class="mros-kpi-val">${notes.length}</span><span class="mros-kpi-lbl">Pages</span></div>
                  <div class="mros-kpi-box"><span class="mros-kpi-val">${folders.length}</span><span class="mros-kpi-lbl">Dossiers</span></div>
                  <div class="mros-kpi-box"><span class="mros-kpi-val">${totalWords}</span><span class="mros-kpi-lbl">Mots</span></div>
                </div>
                <div class="nt-pc-left-btns">
                  <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="ntInlineAddBtn">+ Nouvelle page</button>
                  <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="ntInlineFoldersBtn">Dossiers</button>
                </div>
                <div class="mros-search-bar">
                  ${global.MrosIcons.get('search')}
                  <input type="search" id="ntSearchInput" class="mros-search-input" value="${esc(state.query)}" placeholder="Rechercher notes & tags…">
                  <button type="button" id="ntSortToggle" class="mros-search-sort">${state.sort === 'recent' ? 'Récent' : 'A-Z'}</button>
                </div>
                <div class="mros-chip-row">
                  <button type="button" class="mros-chip ${state.folder === 'ALL' ? 'is-active' : ''}" data-nt-folder="ALL">Toutes (${notes.length})</button>
                  <button type="button" class="mros-chip ${state.folder === 'PINNED' ? 'is-active' : ''}" data-nt-folder="PINNED">★ (${pinnedCount})</button>
                  ${folders.map(f => `
                    <button type="button" class="mros-chip mros-chip-dot ${state.folder === f ? 'is-active' : ''}" data-nt-folder="${esc(f)}" style="--dot-c:${folderColor(f)}">
                      <i style="background:${folderColor(f)}"></i><span>${esc(f)}</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="nt-pc-list-scroll">
                ${filtered.length ? filtered.map(n => {
                  const excerpt = String(n.content || '').replace(/[#•\-]+/g, ' ').replace(/\s+/g, ' ').trim();
                  const fc = folderColor(n.folder);
                  const isSel = selected && selected.id === n.id;
                  return `
                    <div class="nt-pc-row ${isSel ? 'is-selected' : ''}" data-nt-select="${esc(n.id)}" style="--nt-c:${fc}">
                      <div class="nt-pc-row-top">
                        <span class="nt-pc-fbadge" style="color:${fc}">${esc(n.folder || 'Général')}</span>
                        <span class="mros-nt-time">${esc(formatShortDate(n.updatedAt))}</span>
                      </div>
                      <div class="nt-pc-row-title">${n.pinned ? '<span class="mros-star-gold">★</span> ' : ''}${esc(n.title)}</div>
                      <div class="nt-pc-row-exc">${esc(excerpt.slice(0, 72))}${excerpt.length > 72 ? '…' : ''}</div>
                    </div>
                  `;
                }).join('') : `<div class="mros-empty">Aucune note dans ce dossier.</div>`}
              </div>
            </aside>

            <section class="pc-pane-right nt-pc-right">
              ${selected ? `
                <div class="nt-pc-doc-head">
                  <div class="nt-pc-doc-meta">
                    <span class="mros-pill-color" style="--pill-c:${selFc};--pill-soft:rgba(0,102,255,0.14)">${esc(selected.folder || 'Général')}</span>
                    <span class="nt-pc-doc-stat">${wordCount(selected.content)} mots · ${esc(formatShortDate(selected.updatedAt))}</span>
                  </div>
                  <div class="mros-inline-btns">
                    <button type="button" class="mros-btn mros-btn-xs ${state.editMode ? 'mros-btn-primary' : 'mros-btn-ghost'}" id="ntToggleEditBtn">${state.editMode ? '✓ Lecture' : 'Éditer'}</button>
                    <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" data-nt-pin="${esc(selected.id)}">${selected.pinned ? '★ Épinglée' : '☆ Épingler'}</button>
                    <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="ntInlineCopyBtn">Copier</button>
                    <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="ntInlineDupBtn">Dupliquer</button>
                    <button type="button" class="mros-btn mros-btn-danger mros-btn-xs" id="ntInlineDelBtn">×</button>
                  </div>
                </div>

                ${state.editMode ? `
                  <div class="nt-pc-editor-body">
                    <div class="nt-pc-ed-row">
                      <input type="text" id="ntLiveTitle" class="mros-input nt-pc-ed-title" value="${esc(selected.title)}" placeholder="Titre de la page…">
                      <select id="ntLiveFolder" class="mros-select nt-pc-ed-folder">
                        ${folders.map(f => `<option value="${esc(f)}" ${selected.folder === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}
                      </select>
                      <input type="text" id="ntLiveTags" class="mros-input nt-pc-ed-tags" value="${esc((selected.tags || []).join(', '))}" placeholder="Tags (virgules)">
                    </div>
                    <div class="mros-chip-row nt-pc-tpl-strip">
                      ${NOTE_TEMPLATES.map(t => `<button type="button" class="mros-chip" data-nt-live-tpl="${t.id}">+ ${esc(t.label)}</button>`).join('')}
                    </div>
                    <textarea id="ntLiveContent" class="mros-textarea nt-pc-ed-area" placeholder="Rédigez en Markdown (## Titre, - Liste)…">${esc(selected.content || '')}</textarea>
                    <div class="nt-pc-ed-foot">
                      <span>Sauvegarde locale instantanée</span>
                      <button type="button" id="ntLiveSaveBtn" class="mros-btn mros-btn-primary mros-btn-xs">Enregistrer & Aperçu</button>
                    </div>
                  </div>
                ` : `
                  <div class="nt-pc-reader-scroll">
                    <h2 class="nt-pc-doc-title">${esc(selected.title)}</h2>
                    ${(selected.tags || []).length ? `<div class="mros-nt-tags-row" style="margin-bottom:8px;">${selected.tags.map(t => `<span class="mros-nt-tag">#${esc(t)}</span>`).join('')}</div>` : ''}
                    <div class="mros-nt-reader-body">${renderMarkdownLite(selected.content)}</div>
                  </div>
                `}
              ` : `
                <div class="pc-empty-detail">
                  <div class="mros-empty">Sélectionnez une note ou créez une nouvelle page.</div>
                </div>
              `}
            </section>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        const createNewNoteInline = () => {
          const data = app.store.getData();
          const folders = getFolders();
          const targetFolder = state.folder !== 'ALL' && state.folder !== 'PINNED' ? state.folder : (folders[0] || 'Stratégie');
          const id = app.store.uid('nt');
          data.notes.unshift({
            id,
            title: 'Nouvelle page',
            folder: targetFolder,
            pinned: false,
            tags: [],
            content: '## Idée principale\n- ',
            updatedAt: new Date().toISOString()
          });
          state.selectedId = id;
          state.editMode = true;
          app.store.save('note_create_inline');
          app.rerenderActiveModule();
        };

        if (topEl) {
          const fBtn = topEl.querySelector('#ntFolderBtn');
          if (fBtn) fBtn.addEventListener('click', openFolderManagerSheet);
          const addBtn = topEl.querySelector('#ntTopAddBtn');
          if (addBtn) addBtn.addEventListener('click', createNewNoteInline);
        }

        const inAdd = bodyEl.querySelector('#ntInlineAddBtn');
        if (inAdd) inAdd.addEventListener('click', createNewNoteInline);
        const inFld = bodyEl.querySelector('#ntInlineFoldersBtn');
        if (inFld) inFld.addEventListener('click', openFolderManagerSheet);

        const searchEl = bodyEl.querySelector('#ntSearchInput');
        if (searchEl) {
          searchEl.addEventListener('input', e => {
            state.query = e.target.value || '';
            app.rerenderActiveModule();
            const next = document.getElementById('ntSearchInput');
            if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
          });
        }

        const sortBtn = bodyEl.querySelector('#ntSortToggle');
        if (sortBtn) {
          sortBtn.addEventListener('click', () => {
            state.sort = state.sort === 'recent' ? 'alpha' : 'recent';
            app.rerenderActiveModule();
          });
        }

        bodyEl.querySelectorAll('[data-nt-folder]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.folder = btn.getAttribute('data-nt-folder') || 'ALL';
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-nt-select]').forEach(row => {
          row.addEventListener('click', () => {
            state.selectedId = row.getAttribute('data-nt-select');
            state.editMode = false;
            app.rerenderActiveModule();
          });
        });

        const getSelectedNote = () => (app.store.getData().notes || []).find(n => n.id === state.selectedId);

        const commitLiveEdits = () => {
          const note = getSelectedNote();
          if (!note) return;
          const titleEl = bodyEl.querySelector('#ntLiveTitle');
          const fldEl = bodyEl.querySelector('#ntLiveFolder');
          const tagsEl = bodyEl.querySelector('#ntLiveTags');
          const cntEl = bodyEl.querySelector('#ntLiveContent');
          if (titleEl) note.title = (titleEl.value || '').trim() || 'Note sans titre';
          if (fldEl) note.folder = fldEl.value || 'Stratégie';
          if (tagsEl) note.tags = (tagsEl.value || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
          if (cntEl) note.content = cntEl.value || '';
          note.updatedAt = new Date().toISOString();
          app.store.save('note_live_save');
        };

        const toggleEdit = bodyEl.querySelector('#ntToggleEditBtn');
        if (toggleEdit) {
          toggleEdit.addEventListener('click', () => {
            if (state.editMode) commitLiveEdits();
            state.editMode = !state.editMode;
            app.rerenderActiveModule();
          });
        }

        const saveBtn = bodyEl.querySelector('#ntLiveSaveBtn');
        if (saveBtn) {
          saveBtn.addEventListener('click', () => {
            commitLiveEdits();
            state.editMode = false;
            app.toast('Page enregistrée');
            app.rerenderActiveModule();
          });
        }

        ['#ntLiveTitle', '#ntLiveFolder', '#ntLiveTags', '#ntLiveContent'].forEach(sel => {
          const el = bodyEl.querySelector(sel);
          if (el) el.addEventListener('change', commitLiveEdits);
        });

        bodyEl.querySelectorAll('[data-nt-live-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tpl = NOTE_TEMPLATES.find(t => t.id === btn.getAttribute('data-nt-live-tpl'));
            if (!tpl) return;
            const tEl = bodyEl.querySelector('#ntLiveTitle');
            const fEl = bodyEl.querySelector('#ntLiveFolder');
            const tgEl = bodyEl.querySelector('#ntLiveTags');
            const cEl = bodyEl.querySelector('#ntLiveContent');
            if (tEl) tEl.value = tpl.title;
            if (fEl) fEl.value = tpl.folder;
            if (tgEl) tgEl.value = tpl.tags.join(', ');
            if (cEl) cEl.value = tpl.content;
            commitLiveEdits();
            app.toast(`Modèle « ${tpl.label} » appliqué`);
          });
        });

        bodyEl.querySelectorAll('[data-nt-pin]').forEach(btn => {
          btn.addEventListener('click', e => {
            e.stopPropagation();
            const note = app.store.getData().notes.find(n => n.id === btn.getAttribute('data-nt-pin'));
            if (!note) return;
            note.pinned = !note.pinned;
            app.store.save('note_pin');
            app.rerenderActiveModule();
          });
        });

        const copyBtn = bodyEl.querySelector('#ntInlineCopyBtn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            const note = getSelectedNote();
            if (!note) return;
            const txt = `${note.title}\n\n${note.content || ''}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt).then(() => app.toast('Note copiée')).catch(() => app.toast('Copie bloquée'));
            }
          });
        }

        const dupBtn = bodyEl.querySelector('#ntInlineDupBtn');
        if (dupBtn) {
          dupBtn.addEventListener('click', () => {
            const note = getSelectedNote();
            if (!note) return;
            const data = app.store.getData();
            const id = app.store.uid('nt');
            data.notes.unshift({
              id,
              title: `${note.title} (copie)`,
              folder: note.folder || 'Système',
              pinned: false,
              tags: (note.tags || []).slice(),
              content: note.content || '',
              updatedAt: new Date().toISOString()
            });
            state.selectedId = id;
            app.store.save('note_duplicate');
            app.toast('Page dupliquée');
            app.rerenderActiveModule();
          });
        }

        const delBtn = bodyEl.querySelector('#ntInlineDelBtn');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            const note = getSelectedNote();
            if (!note) return;
            const data = app.store.getData();
            data.notes = data.notes.filter(n => n.id !== note.id);
            state.selectedId = null;
            state.editMode = false;
            app.store.save('note_delete');
            app.toast('Page supprimée');
            app.rerenderActiveModule();
          });
        }
      }
    };
  }

  // ========================================================================
  // MODULE 06 — HABIT TRACKER PRO (PARITÉ PC : EMOJIS, #2383e2, ANNEAUX VERTS, OPEN)
  // ========================================================================
  function buildMonotoneSplinePath(points) {
    const n = points.length;
    if (n === 0) return '';
    if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    if (n === 2) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;

    const dx = new Array(n - 1);
    const dy = new Array(n - 1);
    const slopes = new Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      dx[i] = points[i + 1].x - points[i].x;
      dy[i] = points[i + 1].y - points[i].y;
      slopes[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
    }

    const m = new Array(n);
    m[0] = slopes[0];
    m[n - 1] = slopes[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) * 0.5;
    }

    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(slopes[i]) < 1e-6) {
        m[i] = 0; m[i + 1] = 0;
      } else {
        const a = m[i] / slopes[i];
        const b = m[i + 1] / slopes[i];
        const sumSq = a * a + b * b;
        if (sumSq > 9) {
          const tau = 3 / Math.sqrt(sumSq);
          m[i] = tau * a * slopes[i];
          m[i + 1] = tau * b * slopes[i];
        }
      }
    }

    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i];
      const cp1x = points[i].x + h / 3;
      const cp1y = points[i].y + (m[i] * h) / 3;
      const cp2x = points[i + 1].x - h / 3;
      const cp2y = points[i + 1].y - (m[i + 1] * h) / 3;
      d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
    }
    return d;
  }

  function daysInMonth(year, monthIdx) {
    return new Date(year, monthIdx + 1, 0).getDate();
  }

  function makeMonthKey(year, monthIdx) {
    return `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  }

  function renderMiniRingSvg(pct) {
    const r = 9;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `
      <svg class="mros-hb-ring" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.4"/>
        <circle cx="12" cy="12" r="${r}" fill="none" stroke="#10b981" stroke-width="2.4" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 12 12)"/>
      </svg>
    `;
  }

  function createHabitsModule(app) {
    const now = new Date();
    const state = {
      year: now.getFullYear(),
      month: now.getMonth(),
      tab: 'table', // 'table' | 'calendar' | 'stats'
      selectedDay: now.getDate()
    };

    function getMonthMetrics() {
      const data = app.store.getData();
      const habits = data.habits || [];
      const mk = makeMonthKey(state.year, state.month);
      const totalDays = daysInMonth(state.year, state.month);
      const isCurrentMonth = state.year === new Date().getFullYear() && state.month === new Date().getMonth();
      const activeDayLimit = isCurrentMonth ? new Date().getDate() : totalDays;
      const goalPctLine = Number(data.habitTrackerMeta && data.habitTrackerMeta.goalPct) || 80;

      const dailyPcts = [];
      const dailyCounts = [];
      let totalChecks = 0;
      const totalPossibleToDate = habits.length * activeDayLimit;

      for (let d = 1; d <= totalDays; d++) {
        const key = String(d);
        let checked = 0;
        for (let h = 0; h < habits.length; h++) {
          if (habits[h].checks && habits[h].checks[mk] && habits[h].checks[mk][key]) checked += 1;
        }
        const pct = habits.length > 0 ? Math.round((checked / habits.length) * 100) : 0;
        dailyCounts.push(checked);
        dailyPcts.push(pct);
        if (d <= activeDayLimit) totalChecks += checked;
      }

      const monthAvgPct = totalPossibleToDate > 0 ? Math.round((totalChecks / totalPossibleToDate) * 100) : 0;
      const selDay = Math.min(state.selectedDay, totalDays);
      const selPct = dailyPcts[selDay - 1] || 0;
      const selDone = dailyCounts[selDay - 1] || 0;

      const perHabit = habits.map(h => {
        const map = (h.checks && h.checks[mk]) || {};
        let count = 0;
        let currentStreak = 0;
        let bestStreak = 0;
        let running = 0;
        for (let d = 1; d <= totalDays; d++) {
          if (map[String(d)]) {
            count += 1;
            running += 1;
            if (running > bestStreak) bestStreak = running;
          } else {
            running = 0;
          }
        }
        for (let d = activeDayLimit; d >= 1; d--) {
          if (map[String(d)]) currentStreak += 1;
          else break;
        }
        const goal = Math.max(1, Number(h.goal) || totalDays);
        const goalPct = Math.min(100, Math.round((count / goal) * 100));
        return { habit: h, count, goal, goalPct, currentStreak, bestStreak };
      });

      const weekdaySums = [0, 0, 0, 0, 0, 0, 0];
      const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
      for (let d = 1; d <= activeDayLimit; d++) {
        const dt = new Date(state.year, state.month, d);
        const w = (dt.getDay() + 6) % 7;
        weekdaySums[w] += dailyPcts[d - 1];
        weekdayCounts[w] += 1;
      }
      const weekdayAvgs = weekdaySums.map((s, idx) => weekdayCounts[idx] > 0 ? Math.round(s / weekdayCounts[idx]) : 0);

      return {
        mk, habits, totalDays, activeDayLimit, isCurrentMonth, goalPctLine,
        dailyPcts, dailyCounts, monthAvgPct, totalChecks, selDay, selPct, selDone, perHabit, weekdayAvgs
      };
    }

    function toggleHabitCheck(habitId, day) {
      const data = app.store.getData();
      const habit = data.habits.find(h => String(h.id) === String(habitId));
      if (!habit) return;
      const mk = makeMonthKey(state.year, state.month);
      if (!habit.checks) habit.checks = {};
      if (!habit.checks[mk]) habit.checks[mk] = {};
      const k = String(day);
      if (habit.checks[mk][k]) delete habit.checks[mk][k];
      else habit.checks[mk][k] = true;
      app.store.save('habit_toggle');
      app.rerenderActiveModule();
    }

    function openHabitSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.habits.find(h => String(h.id) === String(editId)) : null;
      const totalDays = daysInMonth(state.year, state.month);
      const mk = makeMonthKey(state.year, state.month);
      const hb = existing || { emoji: '🎯', name: '', goal: Math.min(25, totalDays), note: '', checks: {} };
      let pickedEmoji = hb.emoji || '🎯';

      const map = (hb.checks && hb.checks[mk]) || {};
      let miniCalCells = '';
      if (existing) {
        for (let d = 1; d <= totalDays; d++) {
          const on = !!map[String(d)];
          miniCalCells += `<button type="button" class="mros-hb-open-day ${on ? 'is-on' : ''}" data-hb-open-tog="${d}">${d}</button>`;
        }
      }

      const bodyHtml = `
        <div class="mros-field">
          <span class="mros-field-label">Icône / Emoji</span>
          <div class="mros-emoji-grid" id="hbEmojiGrid">
            ${EMOJI_PRESETS.map(em => `<button type="button" class="mros-emoji-btn ${pickedEmoji === em ? 'is-active' : ''}" data-pick-em="${em}">${em}</button>`).join('')}
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="hbName">Nom de l’habitude</label>
          <input id="hbName" class="mros-input" type="text" value="${esc(hb.name)}" placeholder="Ex : 45 min Deep Work matinal">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="hbGoal">Objectif mensuel (jours sur ${totalDays})</label>
          <input id="hbGoal" class="mros-input" type="number" min="1" max="${totalDays}" value="${Number(hb.goal) || 25}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="hbNote">Note & règle personnelle</label>
          <textarea id="hbNote" class="mros-textarea" placeholder="Déclencheur, horaire, astuce pour ne jamais manquer…">${esc(hb.note || '')}</textarea>
        </div>
        ${existing ? `
          <div class="mros-field">
            <span class="mros-field-label">Jours validés · ${MONTHS_FR[state.month]} ${state.year}</span>
            <div class="mros-hb-open-grid">${miniCalCells}</div>
          </div>
        ` : `<p class="mros-hb-hint">Le graphique 0–100 % se recalcule dynamiquement sur vos ${data.habits.length + 1} habitudes actives.</p>`}
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="hbDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="hbSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Ajouter'}</button>
      `;

      app.openSheet(existing ? `${pickedEmoji} ${hb.name}` : 'Nouvelle habitude', bodyHtml, footHtml, () => {
        const nameEl = document.getElementById('hbName');
        if (!existing && nameEl) setTimeout(() => nameEl.focus(), 70);

        document.querySelectorAll('#hbEmojiGrid [data-pick-em]').forEach(btn => {
          btn.addEventListener('click', () => {
            pickedEmoji = btn.getAttribute('data-pick-em') || '🎯';
            document.querySelectorAll('#hbEmojiGrid [data-pick-em]').forEach(b => b.classList.toggle('is-active', b === btn));
          });
        });

        document.querySelectorAll('[data-hb-open-tog]').forEach(btn => {
          btn.addEventListener('click', () => {
            const d = Number(btn.getAttribute('data-hb-open-tog'));
            toggleHabitCheck(existing.id, d);
            btn.classList.toggle('is-on');
          });
        });

        document.getElementById('hbSaveBtn').addEventListener('click', () => {
          const name = (document.getElementById('hbName').value || '').trim();
          if (!name) { app.toast('Saisissez un nom d’habitude'); return; }
          const goal = Math.max(1, Math.min(31, Number(document.getElementById('hbGoal').value) || 25));
          const note = (document.getElementById('hbNote').value || '').trim();
          if (existing) {
            existing.emoji = pickedEmoji;
            existing.name = name;
            existing.goal = goal;
            existing.note = note;
            app.toast('Habitude mise à jour');
          } else {
            data.habits.push({ id: app.store.uid('hb'), emoji: pickedEmoji, name, goal, note, checks: {} });
            app.toast('Habitude ajoutée · courbe recalculée');
          }
          app.store.save('habit_save');
          app.closeSheet();
          app.rerenderActiveModule();
        });

        const delBtn = document.getElementById('hbDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.habits = data.habits.filter(h => h.id !== existing.id);
            app.store.save('habit_delete');
            app.closeSheet();
            app.toast('Habitude supprimée');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function openDayChecklistSheet(day) {
      const metrics = getMonthMetrics();
      const mk = metrics.mk;
      const bodyHtml = `
        <div class="mros-hb-day-sheet-top">
          <span>Jour ${day} ${MONTHS_FR[state.month]} ${state.year}</span>
          <strong>${metrics.dailyPcts[day - 1] || 0}%</strong>
        </div>
        <div class="mros-hb-day-checks">
          ${metrics.habits.map(h => {
            const checked = !!(h.checks && h.checks[mk] && h.checks[mk][String(day)]);
            return `
              <button type="button" class="mros-hb-quick-row ${checked ? 'is-done' : ''}" data-hb-sheet-chk="${esc(h.id)}">
                <span class="mros-hb-quick-box">${checked ? global.MrosIcons.get('check') : ''}</span>
                <span class="mros-hb-quick-name">${esc(h.emoji || '•')} ${esc(h.name)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      app.openSheet(`Rituels du ${day} ${MONTHS_FR[state.month]}`, bodyHtml, `
        <button type="button" id="hbDaySheetClose" class="mros-btn mros-btn-primary">Terminé</button>
      `, () => {
        document.querySelectorAll('[data-hb-sheet-chk]').forEach(btn => {
          btn.addEventListener('click', () => {
            toggleHabitCheck(btn.getAttribute('data-hb-sheet-chk'), day);
            openDayChecklistSheet(day);
          });
        });
        const doneBtn = document.getElementById('hbDaySheetClose');
        if (doneBtn) doneBtn.addEventListener('click', () => app.closeSheet());
      });
    }

    function renderSplineChart(metrics) {
      const W = 340;
      const H = 132;
      const padL = 28;
      const padR = 8;
      const padT = 12;
      const padB = 22;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const totalDays = metrics.totalDays;

      const pts = [];
      for (let d = 1; d <= totalDays; d++) {
        const x = padL + ((d - 1) / Math.max(1, totalDays - 1)) * plotW;
        const pct = metrics.dailyPcts[d - 1] || 0;
        const y = padT + plotH - (pct / 100) * plotH;
        pts.push({ x, y, d, pct });
      }

      const activePts = pts.slice(0, metrics.activeDayLimit);
      const linePath = buildMonotoneSplinePath(activePts);
      const areaPath = activePts.length > 1
        ? `${linePath} L ${activePts[activePts.length - 1].x.toFixed(2)} ${(padT + plotH).toFixed(2)} L ${activePts[0].x.toFixed(2)} ${(padT + plotH).toFixed(2)} Z`
        : '';

      const selPt = pts[metrics.selDay - 1] || pts[0];
      const goalY = padT + plotH - (metrics.goalPctLine / 100) * plotH;

      return `
        <div class="mros-card mros-hb-chart-card">
          <div class="mros-hb-chart-head">
            <div>
              <div class="mros-hb-chart-kicker">HABIT TRACKER PRO · 0–100 %</div>
              <div class="mros-hb-chart-sub">Jour ${metrics.selDay} : <strong>${metrics.selDone}/${metrics.habits.length}</strong> (${metrics.selPct}%)</div>
            </div>
            <div class="mros-hb-chart-avg">
              <strong style="color:#10b981">${metrics.monthAvgPct}%</strong>
              <span>Moy. mois</span>
            </div>
          </div>

          <svg class="mros-hb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe mensuelle dynamique 0 à 100 pourcent">
            <defs>
              <linearGradient id="mrosHbProGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#10b981" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="#10b981" stop-opacity="0.01"/>
              </linearGradient>
            </defs>

            ${[0, 25, 50, 75, 100].map(v => {
              const y = padT + plotH - (v / 100) * plotH;
              return `
                <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,${v === 0 || v === 100 ? '0.2' : '0.09'})" stroke-width="1" stroke-dasharray="${v === 0 ? '' : '2 3'}"/>
                <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="8" font-family="JetBrains Mono, monospace">${v}</text>
              `;
            }).join('')}

            <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${W - padR}" y2="${goalY.toFixed(1)}" stroke="#f59e0b" stroke-opacity="0.65" stroke-width="1" stroke-dasharray="4 3"/>
            <text x="${W - padR - 2}" y="${(goalY - 3).toFixed(1)}" text-anchor="end" fill="#f59e0b" font-size="7.2" font-family="JetBrains Mono, monospace">CIBLE ${metrics.goalPctLine}%</text>

            ${areaPath ? `<path d="${areaPath}" fill="url(#mrosHbProGrad)"/>` : ''}
            ${linePath ? `<path d="${linePath}" fill="none" stroke="#10b981" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` : ''}

            ${selPt ? `
              <line x1="${selPt.x.toFixed(1)}" y1="${padT}" x2="${selPt.x.toFixed(1)}" y2="${padT + plotH}" stroke="rgba(56,189,248,0.5)" stroke-width="1" stroke-dasharray="2 2"/>
              <circle cx="${selPt.x.toFixed(1)}" cy="${selPt.y.toFixed(1)}" r="3.8" fill="#080d1a" stroke="#38bdf8" stroke-width="2"/>
            ` : ''}

            ${[1, 5, 10, 15, 20, 25, totalDays].map(dayNum => {
              const p = pts[dayNum - 1];
              if (!p) return '';
              return `<text x="${p.x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="${dayNum === metrics.selDay ? '#38bdf8' : '#64748b'}" font-size="8" font-family="JetBrains Mono, monospace">${dayNum}</text>`;
            }).join('')}

            ${pts.map(p => `
              <rect x="${(p.x - plotW / totalDays / 2).toFixed(1)}" y="${padT}" width="${(plotW / totalDays).toFixed(1)}" height="${plotH}" fill="transparent" class="mros-hb-hit" data-hb-select-day="${p.d}"/>
            `).join('')}
          </svg>
        </div>
      `;
    }

    function renderTableTab(metrics) {
      if (!metrics.habits.length) {
        return `<div class="mros-empty">Aucune habitude configurée.<br>Cliquez sur <strong>+ Habitude</strong> pour créer votre premier rituel.</div>`;
      }

      const dayHeaders = [];
      for (let d = 1; d <= metrics.totalDays; d++) {
        dayHeaders.push(`<th class="mros-hb-th-day ${d === metrics.selDay ? 'is-sel' : ''}" data-hb-select-day="${d}">${d}</th>`);
      }

      return `
        <div class="hb-pc-top-row">
          ${renderSplineChart(metrics)}
          <div class="mros-card mros-hb-today-card hb-pc-quick-card">
            <div class="mros-section-label">
              <span>MY HABITS · JOUR ${metrics.selDay}</span>
              <span>${metrics.selDone}/${metrics.habits.length} · ${metrics.selPct}%</span>
            </div>
            <div class="mros-hb-quick-list hb-pc-quick-scroll">
              ${metrics.perHabit.map(item => {
                const h = item.habit;
                const checked = !!(h.checks && h.checks[metrics.mk] && h.checks[metrics.mk][String(metrics.selDay)]);
                return `
                  <div class="mros-hb-quick-item ${checked ? 'is-done' : ''}">
                    <button type="button" class="mros-hb-quick-box" data-hb-chk="${esc(h.id)}|${metrics.selDay}" aria-label="Cocher ${esc(h.name)}">
                      ${checked ? global.MrosIcons.get('check') : ''}
                    </button>
                    <div class="mros-hb-quick-main" data-hb-chk="${esc(h.id)}|${metrics.selDay}">
                      <span class="mros-hb-quick-name"><em class="mros-hb-em">${esc(h.emoji || '•')}</em> ${esc(h.name)}</span>
                      <span class="mros-hb-quick-meta">${item.count}/${item.goal}j · 🔥 ${item.currentStreak}j</span>
                    </div>
                    <div class="mros-hb-ring-pct">
                      ${renderMiniRingSvg(item.goalPct)}
                      <span>${item.goalPct}%</span>
                    </div>
                    <button type="button" class="mros-hb-open-pill" data-hb-edit="${esc(h.id)}">OPEN</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="mros-card mros-hb-matrix-card hb-pc-matrix-card">
          <div class="mros-section-label">
            <span>MATRICE MENSUELLE (1–${metrics.totalDays}) · ${MONTHS_FR[state.month]} ${state.year}</span>
            <span>Touchez une case pour cocher</span>
          </div>
          <div class="mros-hb-matrix-scroll hb-pc-matrix-scroll">
            <table class="mros-hb-matrix">
              <thead>
                <tr>
                  <th class="mros-hb-th-name">Habitude</th>
                  ${dayHeaders.join('')}
                  <th class="mros-hb-th-pct">%</th>
                </tr>
              </thead>
              <tbody>
                ${metrics.perHabit.map(item => {
                  const h = item.habit;
                  const map = (h.checks && h.checks[metrics.mk]) || {};
                  let cells = '';
                  for (let d = 1; d <= metrics.totalDays; d++) {
                    const on = !!map[String(d)];
                    cells += `
                      <td class="mros-hb-cell ${d === metrics.selDay ? 'is-sel' : ''}">
                        <button type="button" class="mros-hb-dot ${on ? 'is-on' : ''}" data-hb-chk="${esc(h.id)}|${d}" aria-label="${esc(h.name)} jour ${d}"></button>
                      </td>
                    `;
                  }
                  return `
                    <tr>
                      <td class="mros-hb-td-name" data-hb-edit="${esc(h.id)}">${esc(h.emoji || '')} ${esc(h.name)}</td>
                      ${cells}
                      <td class="mros-hb-td-pct">${item.goalPct}%</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderCalendarTab(metrics) {
      const first = new Date(state.year, state.month, 1);
      const offset = (first.getDay() + 6) % 7;
      let cells = '';
      for (let i = 0; i < offset; i++) cells += `<div class="mros-hb-cal-pad"></div>`;
      for (let d = 1; d <= metrics.totalDays; d++) {
        const pct = metrics.dailyPcts[d - 1] || 0;
        const alpha = pct === 0 ? 0.05 : (0.14 + (pct / 100) * 0.72);
        const isHigh = pct >= 70;
        cells += `
          <button type="button" class="mros-hb-cal-day ${d === metrics.selDay ? 'is-sel' : ''} ${isHigh ? 'is-high' : ''}" data-hb-select-day="${d}" style="background:rgba(16,185,129,${alpha.toFixed(2)})">
            <strong>${d}</strong>
            <span>${pct}%</span>
          </button>
        `;
      }
      return `
        <div class="pc-grid-2 hb-pc-split-body">
          <div class="mros-card mros-hb-cal-card">
            <div class="mros-section-label">
              <span>CALENDRIER D’INTENSITÉ</span>
              <span>Touchez un jour</span>
            </div>
            <div class="mros-hb-cal-wdays">${WDAYS_FR.map(w => `<span>${w}</span>`).join('')}</div>
            <div class="mros-hb-cal-grid">${cells}</div>
          </div>
          <div class="mros-card hb-pc-quick-card">
            <div class="mros-section-label">
              <span>RITUELS DU ${metrics.selDay} ${MONTHS_FR[state.month].toUpperCase()}</span>
              <strong style="color:#10b981">${metrics.selPct}%</strong>
            </div>
            <div class="mros-hb-quick-list hb-pc-quick-scroll">
              ${metrics.perHabit.map(item => {
                const h = item.habit;
                const checked = !!(h.checks && h.checks[metrics.mk] && h.checks[metrics.mk][String(metrics.selDay)]);
                return `
                  <div class="mros-hb-quick-item ${checked ? 'is-done' : ''}">
                    <button type="button" class="mros-hb-quick-box" data-hb-chk="${esc(h.id)}|${metrics.selDay}">
                      ${checked ? global.MrosIcons.get('check') : ''}
                    </button>
                    <div class="mros-hb-quick-main" data-hb-chk="${esc(h.id)}|${metrics.selDay}">
                      <span class="mros-hb-quick-name"><em class="mros-hb-em">${esc(h.emoji || '•')}</em> ${esc(h.name)}</span>
                    </div>
                    <button type="button" class="mros-hb-open-pill" data-hb-edit="${esc(h.id)}">OPEN</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderStatsTab(metrics) {
      const ranked = metrics.perHabit.slice().sort((a, b) => b.goalPct - a.goalPct);
      return `
        <div class="pc-grid-2 hb-pc-split-body">
          <div class="mros-card mros-hb-stats-card">
            <div class="mros-section-label"><span>CONSTANCE PAR JOUR DE SEMAINE</span><span>Moyenne %</span></div>
            <div class="mros-hb-wday-bars">
              ${WDAYS_FR.map((w, idx) => {
                const val = metrics.weekdayAvgs[idx] || 0;
                return `
                  <div class="mros-hb-wcol">
                    <span class="mros-hb-wval">${val}%</span>
                    <div class="mros-hb-wtrack"><div class="mros-hb-wfill" style="height:${val}%"></div></div>
                    <span class="mros-hb-wlbl">${w}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="mros-card mros-hb-rank-card">
            <div class="mros-section-label"><span>CLASSEMENT DES RITUELS</span><span>Série & Objectif</span></div>
            <div class="mros-hb-rank-list hb-pc-quick-scroll">
              ${ranked.map((item, idx) => `
                <div class="mros-hb-rank-row" data-hb-edit="${esc(item.habit.id)}">
                  <div class="mros-hb-rank-top">
                    <span class="mros-hb-rank-num">${String(idx + 1).padStart(2, '0')}</span>
                    <span class="mros-hb-rank-name">${esc(item.habit.emoji || '')} ${esc(item.habit.name)}</span>
                    <strong class="mros-hb-rank-pct" style="color:#10b981">${item.goalPct}%</strong>
                  </div>
                  <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${item.goalPct}%;background:#10b981"></div></div>
                  <div class="mros-hb-rank-sub">
                    <span>${item.count}/${item.goal} jours</span>
                    <span>Série ${item.currentStreak}j · Record ${item.bestStreak}j</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    return {
      topActionsHtml: () => `
        <button type="button" class="mros-btn mros-btn-xs" id="hbResetDayBtn" title="Réinitialiser le jour sélectionné">Reset J</button>
        <button type="button" class="mros-btn-icon" id="hbTopAddBtn" aria-label="Nouvelle habitude" title="Nouvelle habitude">
          ${global.MrosIcons.get('plus')}
        </button>
      `,
      render: () => {
        const metrics = getMonthMetrics();
        return `
          <div class="hb-pc-shell">
            <div class="hb-pc-toolbar">
              <div class="hb-pc-tb-left">
                <button type="button" class="mros-btn-icon" data-hb-nav="-1" aria-label="Mois précédent">${global.MrosIcons.get('chevL')}</button>
                <div class="mros-hb-month-title">${MONTHS_FR[state.month]} <span>${state.year}</span></div>
                <button type="button" class="mros-btn-icon" data-hb-nav="1" aria-label="Mois suivant">${global.MrosIcons.get('chevR')}</button>
              </div>
              <div class="mros-seg-bar hb-pc-seg">
                <button type="button" class="mros-seg-btn ${state.tab === 'table' ? 'is-active' : ''}" data-hb-tab="table">Tableau</button>
                <button type="button" class="mros-seg-btn ${state.tab === 'calendar' ? 'is-active' : ''}" data-hb-tab="calendar">Calendrier</button>
                <button type="button" class="mros-seg-btn ${state.tab === 'stats' ? 'is-active' : ''}" data-hb-tab="stats">Stats</button>
              </div>
              <div class="hb-pc-tb-right">
                <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="hbInlineResetBtn">Reset J${metrics.selDay}</button>
                <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="hbInlineAddBtn">+ Habitude</button>
              </div>
            </div>

            <div class="hb-pc-body">
              ${state.tab === 'table' ? renderTableTab(metrics) : ''}
              ${state.tab === 'calendar' ? renderCalendarTab(metrics) : ''}
              ${state.tab === 'stats' ? renderStatsTab(metrics) : ''}
            </div>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        const doReset = () => {
          const mk = makeMonthKey(state.year, state.month);
          const k = String(state.selectedDay);
          (app.store.getData().habits || []).forEach(h => {
            if (h.checks && h.checks[mk]) delete h.checks[mk][k];
          });
          app.store.save('habit_reset_day');
          app.toast(`Jour ${state.selectedDay} réinitialisé`);
          app.rerenderActiveModule();
        };

        if (topEl) {
          const addBtn = topEl.querySelector('#hbTopAddBtn');
          if (addBtn) addBtn.addEventListener('click', () => openHabitSheet(null));
          const resetBtn = topEl.querySelector('#hbResetDayBtn');
          if (resetBtn) resetBtn.addEventListener('click', doReset);
        }

        const inAdd = bodyEl.querySelector('#hbInlineAddBtn');
        if (inAdd) inAdd.addEventListener('click', () => openHabitSheet(null));
        const inRst = bodyEl.querySelector('#hbInlineResetBtn');
        if (inRst) inRst.addEventListener('click', doReset);

        bodyEl.querySelectorAll('[data-hb-nav]').forEach(btn => {
          btn.addEventListener('click', () => {
            const dt = new Date(state.year, state.month + (Number(btn.getAttribute('data-hb-nav')) || 0), 1);
            state.year = dt.getFullYear();
            state.month = dt.getMonth();
            state.selectedDay = Math.min(state.selectedDay, daysInMonth(state.year, state.month));
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-hb-tab]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.tab = btn.getAttribute('data-hb-tab') || 'table';
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-hb-select-day]').forEach(el => {
          el.addEventListener('click', () => {
            state.selectedDay = Number(el.getAttribute('data-hb-select-day')) || 1;
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-hb-chk]').forEach(el => {
          el.addEventListener('click', () => {
            const parts = (el.getAttribute('data-hb-chk') || '').split('|');
            toggleHabitCheck(parts[0], Number(parts[1]) || state.selectedDay);
          });
        });

        bodyEl.querySelectorAll('[data-hb-edit]').forEach(el => {
          el.addEventListener('click', e => {
            e.stopPropagation();
            openHabitSheet(el.getAttribute('data-hb-edit'));
          });
        });

        bodyEl.querySelectorAll('[data-hb-open-day]').forEach(btn => {
          btn.addEventListener('click', () => {
            const d = Number(btn.getAttribute('data-hb-open-day')) || 1;
            state.selectedDay = d;
            openDayChecklistSheet(d);
          });
        });
      }
    };
  }

  global.MrosModNotes = { create: createNotesModule };
  global.MrosModHabits = { create: createHabitsModule, buildMonotoneSplinePath };
})(window);
