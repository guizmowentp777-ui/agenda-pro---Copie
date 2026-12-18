/* ==========================================================================
   MY REALITY · NOTES PRO WORKSPACE ENGINE
   - Explorateur hiérarchique : 4 catégories (Projets, Idées, Important, Notes)
     avec bouton "+" -> Nouveau Dossier OU Nouvelle Feuille seule
   - Séparation claire Dossiers / Feuilles individuelles + Drag & Drop complet
   - Sélecteur visuel de Tableaux (grille 8×8 + 6 modèles pro) + Barre flottante tableau
   - Studio d'Insertion organisé (Blocs éditoriaux, Formes & Flèches, Post-its, Modules)
   - Pont de transfert & navigation directe vers Projets de Vie & Workflows (LP.Store)
   ========================================================================== */
(function (global) {
    'use strict';

    const CATEGORIES = [
        { id: '📋 Projets', label: 'Projets', emoji: '📋', accent: '#3b82f6' },
        { id: '💡 Idées', label: 'Idées', emoji: '💡', accent: '#f59e0b' },
        { id: '📌 Important', label: 'Important', emoji: '📌', accent: '#ef4444' },
        { id: '📝 Notes', label: 'Notes', emoji: '📝', accent: '#10b981' }
    ];

    const FOLDER_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];
    const BLOCK_EMOJIS = ['📚', '🎓', '📋', '💼', '🎯', '🧠', '⚡', '💰', '🗂️', '📖', '💡', '📌', '📝', '🔥', '🌱', '🛠️'];

    function getAllCategories(notesObj) {
        const n = notesObj || (typeof global.getNotesData === 'function' ? global.getNotesData() : null);
        const custom = (n && Array.isArray(n.customCategories)) ? n.customCategories : [];
        const normalized = custom
            .filter(c => c && c.id && c.label)
            .map(c => ({
                id: c.id,
                label: c.label,
                emoji: c.emoji || '📚',
                accent: c.accent || '#3b82f6',
                isCustom: true
            }));
        return [...CATEGORIES, ...normalized];
    }

    const state = {
        filterMode: 'all', // 'all' | 'pinned'
        collapsedCats: {},
        draggingPageId: null,
        pendingSubFolderId: null, // utilisé lors de l'ouverture de newNotePageModal
        activePopEl: null,
        activeModalEl: null,
        activeTableEl: null,
        activeCellEl: null,
        tableBarEl: null,
        insertTab: 'blocks'
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function uid(prefix) {
        return (prefix || 'nf') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function notify(msg, type) {
        if (typeof global.showToast === 'function') {
            global.showToast(msg, type || 'success');
        } else if (global.LP && global.LP.ui && typeof global.LP.ui.toast === 'function') {
            global.LP.ui.toast(msg);
        }
    }

    /* ======================================================================
       1. MODÈLE DE DONNÉES NOTES & SOUS-DOSSIERS (100 % RÉTRO-COMPATIBLE)
       ====================================================================== */
    function ensureNotesSchema() {
        if (typeof global.getNotesData !== 'function') return { pages: [], folders: CATEGORIES.map(c => c.id), subFolders: [], customCategories: [] };
        const notes = global.getNotesData();
        if (!Array.isArray(notes.pages)) notes.pages = [];
        if (!Array.isArray(notes.subFolders)) notes.subFolders = [];
        if (!Array.isArray(notes.customCategories)) notes.customCategories = [];

        const allCats = getAllCategories(notes);
        const validCatIds = allCats.map(c => c.id);
        notes.folders = validCatIds;
        const subMap = {};
        notes.subFolders.forEach(sf => {
            if (!sf || !sf.id) return;
            if (!validCatIds.includes(sf.category)) sf.category = '📝 Notes';
            if (!sf.color) sf.color = '#3b82f6';
            subMap[sf.id] = sf;
        });

        notes.pages.forEach(p => {
            if (!p.folder || !validCatIds.includes(p.folder)) {
                p.folder = '📝 Notes';
            }
            if (p.subFolderId) {
                const sf = subMap[p.subFolderId];
                if (!sf) {
                    p.subFolderId = null;
                } else if (sf.category !== p.folder) {
                    // Toujours aligner la catégorie de la feuille sur celle de son dossier
                    p.folder = sf.category;
                }
            } else {
                p.subFolderId = null;
            }
            if (!Array.isArray(p.linkedProjects)) p.linkedProjects = [];
        });
        return notes;
    }

    function getActivePage() {
        const notes = ensureNotesSchema();
        const curId = (typeof global.getCurrentNoteId === 'function')
            ? global.getCurrentNoteId()
            : (typeof currentNoteId !== 'undefined' ? currentNoteId : notes.activePageId);
        if (!curId) return null;
        return notes.pages.find(p => String(p.id) === String(curId)) || null;
    }

    function saveNotesNow() {
        if (typeof global.saveToStorage === 'function') global.saveToStorage(true);
    }

    /* ======================================================================
       2. FERMETURE PROPRE DES POPOVERS & MODALES
       ====================================================================== */
    function closeActivePopover() {
        if (state.activePopEl && state.activePopEl.parentNode) {
            state.activePopEl.parentNode.removeChild(state.activePopEl);
        }
        state.activePopEl = null;
        const ribPop = global.document.getElementById('npwRibbonMenuPop');
        if (ribPop) ribPop.classList.remove('is-open');
        global.document.querySelectorAll('.npw-cat-plus-btn.is-open, .npw-tb-btn.is-open').forEach(b => b.classList.remove('is-open'));
    }

    function closeActiveModal() {
        if (state.activeModalEl && state.activeModalEl.parentNode) {
            state.activeModalEl.parentNode.removeChild(state.activeModalEl);
        }
        state.activeModalEl = null;
    }

    function positionPopoverNear(popEl, anchorEl, alignRight) {
        const r = anchorEl.getBoundingClientRect();
        const vw = global.innerWidth || 1280;
        const vh = global.innerHeight || 800;
        popEl.style.top = '0px';
        popEl.style.left = '0px';
        global.document.body.appendChild(popEl);
        const pw = popEl.offsetWidth || 240;
        const ph = popEl.offsetHeight || 160;
        let left = alignRight ? (r.right - pw) : r.left;
        let top = r.bottom + 6;
        if (left + pw > vw - 12) left = vw - pw - 12;
        if (left < 10) left = 10;
        if (top + ph > vh - 12 && r.top - ph - 6 > 10) top = r.top - ph - 6;
        popEl.style.left = Math.round(left) + 'px';
        popEl.style.top = Math.round(top) + 'px';
    }

    /* ======================================================================
       3. EXPLORATEUR GAUCHE "MES PAGES" (DOSSIERS + FEUILLES SEULES + DRAG & DROP)
       ====================================================================== */
    function upgradeSidebarHeader() {
        const sb = global.document && global.document.getElementById('notesSidebar');
        if (!sb || sb.dataset.npwUpgraded === '1') return;
        sb.dataset.npwUpgraded = '1';

        const tree = global.document.getElementById('notesPagesTree');
        const oldSearch = global.document.getElementById('notesSearchInput');
        const prevVal = oldSearch ? oldSearch.value : '';

        // Nettoyage de l'ancien en-tête basique tout en conservant #notesSearchInput et #notesPagesTree
        Array.from(sb.children).forEach(ch => {
            if (ch !== tree) sb.removeChild(ch);
        });

        const headerWrap = global.document.createElement('div');
        headerWrap.className = 'npw-sb-header-host';
        headerWrap.innerHTML = `
            <div class="npw-sb-top">
                <div class="npw-sb-brand">
                    <div class="npw-sb-title">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                        </svg>
                        <span>Mes Pages</span>
                    </div>
                    <span class="npw-sb-stats" id="notesCount">0 dossier · 0 feuille</span>
                </div>
                <div class="npw-sb-top-actions">
                    <button type="button" class="npw-sb-transfer-btn" id="npwSbTransferBtn" title="Sélectionner des feuilles ou dossiers et les transférer dans un Projet de Vie / Workflow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M7 17L17 7"></path>
                            <path d="M7 7h10v10"></path>
                        </svg>
                        <span>Workflow</span>
                    </button>
                </div>
            </div>
            <div class="npw-sb-search-row" style="margin-top:8px;">
                <div class="npw-sb-search-wrap">
                    <svg class="npw-sb-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="7"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input type="text" id="notesSearchInput" class="form-control" placeholder="Rechercher feuille ou dossier...">
                </div>
                <div class="npw-sb-filter-pills">
                    <button type="button" class="npw-sb-fpill is-active" data-npw-filter="all">Tout afficher</button>
                    <button type="button" class="npw-sb-fpill" data-npw-filter="pinned">★ Épinglées</button>
                </div>
            </div>
        `;
        sb.insertBefore(headerWrap, tree);

        const sInp = global.document.getElementById('notesSearchInput');
        if (sInp) {
            sInp.value = prevVal;
            sInp.addEventListener('input', () => renderExplorer());
        }
        const trBtn = global.document.getElementById('npwSbTransferBtn');
        if (trBtn) trBtn.addEventListener('click', () => openWorkflowTransferModal());

        headerWrap.querySelectorAll('[data-npw-filter]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.filterMode = btn.getAttribute('data-npw-filter') || 'all';
                headerWrap.querySelectorAll('[data-npw-filter]').forEach(b => b.classList.toggle('is-active', b === btn));
                renderExplorer();
            });
        });

        // Bouton "+" structuré & pro en bas à droite de la colonne Mes Pages pour créer un nouveau bloc catégorie
        if (!sb.querySelector('#npwSbAddCatBtn')) {
            const footBar = global.document.createElement('div');
            footBar.className = 'npw-sb-footer-bar';
            footBar.innerHTML = `
                <button type="button" class="npw-sb-add-cat-btn" id="npwSbAddCatBtn" title="Créer un nouveau bloc (ex : Mes leçons, Clients, Objectifs…)" aria-label="Créer un nouveau bloc catégorie">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                </button>
            `;
            sb.appendChild(footBar);
            footBar.querySelector('#npwSbAddCatBtn').addEventListener('click', (e) => {
                e.stopPropagation();
                openCreateCategoryBlockModal();
            });
        }
    }

    function svgFolderIcon(isOpen) {
        return isOpen
            ? '<svg class="npw-folder-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h4.17a2 2 0 0 1 1.41.59l1.33 1.33a1 1 0 0 0 .71.29H19.5A2.5 2.5 0 0 1 22 8.71V9.5H4.8a2 2 0 0 0-1.93 1.47L2 14.2V6.5z" opacity="0.55"/><path d="M4.6 11h16.1a1.3 1.3 0 0 1 1.25 1.66l-1.65 5.8A2 2 0 0 1 18.38 20H3.62a1.6 1.6 0 0 1-1.54-2.04l1.58-5.5A1.9 1.9 0 0 1 5.48 11z"/></svg>'
            : '<svg class="npw-folder-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.42.59l1.5 1.5a1 1 0 0 0 .7.29h5.48A2.5 2.5 0 0 1 21 8.88v8.62A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11z"/></svg>';
    }

    function getPagePaperBadge(page) {
        if (page.paperStyle && page.paperStyle !== 'blank' && global.NotesStationery && typeof global.NotesStationery.getPaperInfo === 'function') {
            const info = global.NotesStationery.getPaperInfo(page.paperStyle);
            if (info && info.icon) return info.icon;
        }
        return '📄';
    }

    function createPageRowEl(page, activePageId) {
        const row = global.document.createElement('div');
        const isActive = String(activePageId) === String(page.id);
        row.className = 'npw-page-row' + (isActive ? ' is-active' : '');
        row.setAttribute('draggable', 'true');
        row.dataset.pageId = String(page.id);

        const hasWf = Array.isArray(page.linkedProjects) && page.linkedProjects.length > 0;
        const dateShort = page.updatedAt ? page.updatedAt.slice(5, 10) : '';

        row.innerHTML = `
            <span class="npw-page-grip" title="Glisser dans un dossier ou une autre catégorie">⋮⋮</span>
            <span class="npw-page-doc-ico" title="Support de la feuille">${getPagePaperBadge(page)}</span>
            <span class="npw-page-title">${esc(page.title || 'Sans titre')}</span>
            ${page.pinned ? '<span class="npw-page-pin" title="Feuille épinglée">★</span>' : ''}
            ${hasWf ? '<span class="npw-page-wf-dot" title="Transférée dans un Projet de Vie / Workflow"></span>' : ''}
            <span class="npw-page-date">${esc(dateShort)}</span>
            <span class="npw-page-acts">
                <button type="button" class="npw-mini-act" data-p-act="wf" title="Transférer vers Projet / Workflow">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>
                </button>
                <button type="button" class="npw-mini-act" data-p-act="more" title="Options de la feuille">
                    <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                </button>
            </span>
        `;

        row.addEventListener('click', (e) => {
            const actBtn = e.target.closest('[data-p-act]');
            if (actBtn) {
                e.stopPropagation();
                const act = actBtn.getAttribute('data-p-act');
                if (act === 'wf') openWorkflowTransferModal({ pageIds: [page.id] });
                else if (act === 'more') openPageContextMenu(page, actBtn);
                return;
            }
            if (typeof global.openNotePage === 'function') global.openNotePage(page.id);
        });

        row.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPageContextMenu(page, row);
        });

        row.addEventListener('dragstart', (e) => {
            state.draggingPageId = page.id;
            row.classList.add('is-dragging');
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                try { e.dataTransfer.setData('text/plain', String(page.id)); } catch (_) { }
            }
        });

        row.addEventListener('dragend', () => {
            state.draggingPageId = null;
            row.classList.remove('is-dragging');
            global.document.querySelectorAll('.is-drop-over, .is-drop-target').forEach(n => {
                n.classList.remove('is-drop-over', 'is-drop-target');
            });
        });

        return row;
    }

    function movePageToDestination(pageId, targetCategory, targetSubFolderId) {
        const notes = ensureNotesSchema();
        const page = notes.pages.find(p => String(p.id) === String(pageId));
        if (!page) return;
        const sf = targetSubFolderId ? notes.subFolders.find(f => String(f.id) === String(targetSubFolderId)) : null;
        const finalCat = sf ? sf.category : (targetCategory || page.folder);
        const finalSub = sf ? sf.id : null;

        if (page.folder === finalCat && page.subFolderId === finalSub) return;

        page.folder = finalCat;
        page.subFolderId = finalSub;
        if (sf) sf.collapsed = false;
        state.collapsedCats[finalCat] = false;
        page.updatedAt = new Date().toISOString();

        saveNotesNow();
        syncDocRibbonLocationSelect();
        renderExplorer();
        notify(sf ? `« ${page.title} » rangée dans le dossier « ${sf.name} »` : `« ${page.title} » placée en feuille seule dans ${finalCat}`);
    }

    function sortPagesSmart(list) {
        return list.slice().sort((a, b) => {
            if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
            const ta = a.updatedAt || a.createdAt || '';
            const tb = b.updatedAt || b.createdAt || '';
            return tb.localeCompare(ta);
        });
    }

    function renderExplorer() {
        upgradeSidebarHeader();
        const notes = ensureNotesSchema();
        const tree = global.document && global.document.getElementById('notesPagesTree');
        if (!tree) return;

        const countEl = global.document.getElementById('notesCount');
        const totalFolders = notes.subFolders.length;
        const totalPages = notes.pages.length;
        if (countEl) {
            countEl.textContent = `${totalFolders} dossier${totalFolders > 1 ? 's' : ''} · ${totalPages} feuille${totalPages > 1 ? 's' : ''}`;
        }

        const q = (global.document.getElementById('notesSearchInput')?.value || '').trim().toLowerCase();
        const activePage = getActivePage();
        const activeId = activePage ? activePage.id : null;

        tree.innerHTML = '';

        getAllCategories(notes).forEach(cat => {
            const catSubFolders = notes.subFolders.filter(sf => sf.category === cat.id);
            let catPages = notes.pages.filter(p => p.folder === cat.id);
            if (state.filterMode === 'pinned') {
                catPages = catPages.filter(p => !!p.pinned);
            }

            const matchingSubFolders = catSubFolders.filter(sf => {
                if (!q) return true;
                const nameMatch = (sf.name || '').toLowerCase().includes(q);
                const hasChildMatch = catPages.some(p => p.subFolderId === sf.id && (
                    (p.title || '').toLowerCase().includes(q) || (p.tags || '').toLowerCase().includes(q)
                ));
                return nameMatch || hasChildMatch;
            });

            const standalonePages = sortPagesSmart(catPages.filter(p => !p.subFolderId && (!q ||
                (p.title || '').toLowerCase().includes(q) || (p.tags || '').toLowerCase().includes(q)
            )));

            if (q && matchingSubFolders.length === 0 && standalonePages.length === 0) return;

            const isCatCollapsed = !q && !!state.collapsedCats[cat.id];
            const block = global.document.createElement('div');
            block.className = 'npw-cat-block' + (isCatCollapsed ? ' is-collapsed' : '');
            block.style.setProperty('--cat-accent', cat.accent);

            const head = global.document.createElement('div');
            head.className = 'npw-cat-head';
            head.innerHTML = `
                <div class="npw-cat-head-left">
                    <svg class="npw-cat-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                    <span class="npw-cat-name">${esc(cat.emoji + ' ' + cat.label)}</span>
                </div>
                <div class="npw-cat-head-right">
                    ${cat.isCustom ? `<button type="button" class="npw-mini-act npw-cat-edit-btn" title="Modifier ou supprimer ce bloc">⋯</button>` : ''}
                    <span class="npw-cat-count" title="${catSubFolders.length} dossier(s), ${catPages.length} feuille(s)">${catPages.length}</span>
                    <button type="button" class="npw-cat-plus-btn" title="Ajouter un dossier ou une feuille seule dans ${esc(cat.label)}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                    </button>
                </div>
            `;

            const editCatBtn = head.querySelector('.npw-cat-edit-btn');
            if (editCatBtn) {
                editCatBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openCreateCategoryBlockModal(cat);
                });
            }

            const plusBtn = head.querySelector('.npw-cat-plus-btn');
            plusBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openCategoryPlusMenu(cat, plusBtn);
            });

            head.addEventListener('click', () => {
                state.collapsedCats[cat.id] = !state.collapsedCats[cat.id];
                renderExplorer();
            });

            // Déposer sur l'en-tête de catégorie -> transforme en feuille seule dans cette catégorie
            head.addEventListener('dragover', (e) => {
                if (!state.draggingPageId) return;
                e.preventDefault();
                block.classList.add('is-drop-target');
            });
            head.addEventListener('dragleave', () => block.classList.remove('is-drop-target'));
            head.addEventListener('drop', (e) => {
                e.preventDefault();
                block.classList.remove('is-drop-target');
                const pid = state.draggingPageId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
                if (pid) movePageToDestination(pid, cat.id, null);
            });

            block.appendChild(head);

            const body = global.document.createElement('div');
            body.className = 'npw-cat-body';

            // ZONE A : DOSSIERS DE LA CATÉGORIE
            if (matchingSubFolders.length > 0) {
                const divLbl = global.document.createElement('div');
                divLbl.className = 'npw-zone-divider';
                divLbl.innerHTML = `<span>📁 Dossiers (${matchingSubFolders.length})</span>`;
                body.appendChild(divLbl);

                matchingSubFolders.forEach(sf => {
                    let sfPages = sortPagesSmart(catPages.filter(p => p.subFolderId === sf.id));
                    if (q && !(sf.name || '').toLowerCase().includes(q)) {
                        sfPages = sfPages.filter(p => (p.title || '').toLowerCase().includes(q) || (p.tags || '').toLowerCase().includes(q));
                    }
                    const isFldCollapsed = !q && !!sf.collapsed;
                    const fCard = global.document.createElement('div');
                    fCard.className = 'npw-folder-card' + (isFldCollapsed ? ' is-collapsed' : '');
                    fCard.style.setProperty('--fld-color', sf.color || cat.accent);

                    const fRow = global.document.createElement('div');
                    fRow.className = 'npw-folder-row';
                    fRow.innerHTML = `
                        <div class="npw-folder-left">
                            <svg class="npw-folder-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                                <polyline points="6 9 12 15 18 9"></polyline>
                            </svg>
                            ${svgFolderIcon(!isFldCollapsed)}
                            <span class="npw-folder-title">${esc(sf.name)}</span>
                        </div>
                        <div class="npw-folder-right">
                            <span class="npw-folder-badge">${sfPages.length}</span>
                            <button type="button" class="npw-mini-act" data-f-act="add" title="Nouvelle feuille dans ce dossier">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                            </button>
                            <button type="button" class="npw-mini-act" data-f-act="more" title="Options du dossier">
                                <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                            </button>
                        </div>
                    `;

                    fRow.addEventListener('click', (e) => {
                        const actBtn = e.target.closest('[data-f-act]');
                        if (actBtn) {
                            e.stopPropagation();
                            const act = actBtn.getAttribute('data-f-act');
                            if (act === 'add') openNewSheetInTarget(cat.id, sf.id);
                            else if (act === 'more') openFolderContextMenu(sf, actBtn);
                            return;
                        }
                        sf.collapsed = !sf.collapsed;
                        saveNotesNow();
                        renderExplorer();
                    });

                    // Drop d'une feuille dans ce dossier !
                    fCard.addEventListener('dragover', (e) => {
                        if (!state.draggingPageId) return;
                        e.preventDefault();
                        e.stopPropagation();
                        fCard.classList.add('is-drop-over');
                    });
                    fCard.addEventListener('dragleave', () => fCard.classList.remove('is-drop-over'));
                    fCard.addEventListener('drop', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        fCard.classList.remove('is-drop-over');
                        const pid = state.draggingPageId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
                        if (pid) movePageToDestination(pid, cat.id, sf.id);
                    });

                    fCard.appendChild(fRow);

                    const childrenWrap = global.document.createElement('div');
                    childrenWrap.className = 'npw-folder-children';
                    if (sfPages.length === 0) {
                        const emp = global.document.createElement('div');
                        emp.className = 'npw-folder-empty';
                        emp.innerHTML = `<span>Dossier vide (glissez ici)</span><button type="button">+ Feuille</button>`;
                        emp.querySelector('button').addEventListener('click', (e) => {
                            e.stopPropagation();
                            openNewSheetInTarget(cat.id, sf.id);
                        });
                        childrenWrap.appendChild(emp);
                    } else {
                        sfPages.forEach(p => childrenWrap.appendChild(createPageRowEl(p, activeId)));
                    }
                    fCard.appendChild(childrenWrap);
                    body.appendChild(fCard);
                });
            }

            // ZONE B : FEUILLES INDIVIDUELLES (HORS DOSSIER)
            const standaloneZone = global.document.createElement('div');
            standaloneZone.className = 'npw-standalone-dropzone';

            if (matchingSubFolders.length > 0 && standalonePages.length > 0) {
                const divStandalone = global.document.createElement('div');
                divStandalone.className = 'npw-zone-divider';
                divStandalone.innerHTML = `<span>📄 Feuilles seules (${standalonePages.length})</span>`;
                standaloneZone.appendChild(divStandalone);
            }

            if (standalonePages.length > 0) {
                standalonePages.forEach(p => standaloneZone.appendChild(createPageRowEl(p, activeId)));
            } else if (matchingSubFolders.length === 0) {
                const emptyBox = global.document.createElement('div');
                emptyBox.className = 'npw-cat-empty-actions';
                emptyBox.innerHTML = `
                    <button type="button" class="npw-cat-empty-btn" data-emp="folder">📁 + Dossier</button>
                    <button type="button" class="npw-cat-empty-btn" data-emp="sheet">📄 + Feuille seule</button>
                `;
                emptyBox.querySelector('[data-emp="folder"]').addEventListener('click', () => openCreateFolderModal(cat.id));
                emptyBox.querySelector('[data-emp="sheet"]').addEventListener('click', () => openNewSheetInTarget(cat.id, null));
                standaloneZone.appendChild(emptyBox);
            }

            standaloneZone.addEventListener('dragover', (e) => {
                if (!state.draggingPageId) return;
                e.preventDefault();
                e.stopPropagation();
                standaloneZone.classList.add('is-drop-over');
            });
            standaloneZone.addEventListener('dragleave', () => standaloneZone.classList.remove('is-drop-over'));
            standaloneZone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                standaloneZone.classList.remove('is-drop-over');
                const pid = state.draggingPageId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
                if (pid) movePageToDestination(pid, cat.id, null);
            });

            body.appendChild(standaloneZone);
            block.appendChild(body);
            tree.appendChild(block);
        });

        syncDocRibbonLocationSelect();
    }

    /* ======================================================================
       4. MENU "+" SUR CATÉGORIE, CRÉATION DE DOSSIER & MENUS CONTEXTUELS
       ====================================================================== */
    function openCategoryPlusMenu(cat, anchorBtn) {
        const wasOpen = anchorBtn.classList.contains('is-open');
        closeActivePopover();
        if (wasOpen) return;
        anchorBtn.classList.add('is-open');

        const pop = global.document.createElement('div');
        pop.className = 'npw-popover-menu';
        pop.innerHTML = `
            <div class="npw-pop-kicker">Ajouter dans ${esc(cat.emoji + ' ' + cat.label)}</div>
            <button type="button" class="npw-pop-item" data-choice="folder">
                <span class="npw-pop-ico" style="color:${cat.accent};">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.42.59l1.5 1.5a1 1 0 0 0 .7.29h5.48A2.5 2.5 0 0 1 21 8.88v8.62A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11z"/></svg>
                </span>
                <span class="npw-pop-copy">
                    <strong>Nouveau Dossier</strong>
                    <span>Créer un dossier pour y réunir plusieurs feuilles &amp; documents</span>
                </span>
            </button>
            <button type="button" class="npw-pop-item" data-choice="sheet">
                <span class="npw-pop-ico">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
                </span>
                <span class="npw-pop-copy">
                    <strong>Nouvelle Feuille seule</strong>
                    <span>Ouvrir un document individuel directement dans ${esc(cat.label)}</span>
                </span>
            </button>
        `;
        pop.querySelector('[data-choice="folder"]').addEventListener('click', () => {
            closeActivePopover();
            openCreateFolderModal(cat.id);
        });
        pop.querySelector('[data-choice="sheet"]').addEventListener('click', () => {
            closeActivePopover();
            openNewSheetInTarget(cat.id, null);
        });

        state.activePopEl = pop;
        positionPopoverNear(pop, anchorBtn, false);
    }

    function openNewSheetInTarget(categoryId, subFolderId) {
        state.pendingSubFolderId = subFolderId || null;
        if (typeof global.openCreateNoteModal === 'function') {
            global.openCreateNoteModal(categoryId);
            populateModalSubFolderSelect(categoryId, subFolderId);
        }
    }

    function openCreateCategoryBlockModal(existingCat) {
        closeActivePopover();
        closeActiveModal();
        const isEdit = !!existingCat;
        let chosenEmoji = isEdit ? (existingCat.emoji || '📚') : '📚';
        let chosenAccent = isEdit ? (existingCat.accent || '#3b82f6') : '#3b82f6';
        const initialTitle = isEdit ? (existingCat.label || '') : 'Projets';

        const wrap = global.document.createElement('div');
        wrap.className = 'npw-modal-backdrop';
        wrap.innerHTML = `
            <div class="npw-dialog is-compact npw-cat-creator-dlg" onclick="event.stopPropagation()">
                <div class="npw-dlg-head">
                    <div class="npw-dlg-head-title">
                        <h3>${isEdit ? 'Modifier le bloc' : 'Créer un nouveau bloc'}</h3>
                        <p>Cliquez directement sur le titre du bloc ci-dessous pour le renommer (ex : Mes leçons).</p>
                    </div>
                    <button type="button" class="npw-dlg-close" id="npwCatClose">&times;</button>
                </div>

                <div class="npw-cat-creator-body">
                    <div class="npw-cat-preview-label">Aperçu réel de votre bloc</div>
                    <div class="npw-cat-block npw-cat-live-preview" id="npwCatLivePreview" style="--cat-accent:${chosenAccent};">
                        <div class="npw-cat-head">
                            <div class="npw-cat-head-left">
                                <svg class="npw-cat-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                                <span class="npw-cat-prev-emoji" id="npwCatPrevEmoji">${esc(chosenEmoji)}</span>
                                <input type="text" id="npwCatTitleInp" class="npw-cat-inline-input" value="${esc(initialTitle)}" placeholder="Ex : Mes leçons..." maxlength="36" autocomplete="off" spellcheck="false">
                            </div>
                            <div class="npw-cat-head-right">
                                <span class="npw-cat-count">0</span>
                                <span class="npw-cat-plus-btn" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                                        <line x1="12" y1="5" x2="12" y2="19"></line>
                                        <line x1="5" y1="12" x2="19" y2="12"></line>
                                    </svg>
                                </span>
                            </div>
                        </div>
                        <div class="npw-cat-body">
                            <div class="npw-cat-empty-actions">
                                <span class="npw-cat-empty-btn">📁 + Dossier</span>
                                <span class="npw-cat-empty-btn">📄 + Feuille seule</span>
                            </div>
                        </div>
                    </div>

                    <div class="npw-cat-picker-sec">
                        <label>Icône du bloc</label>
                        <div class="npw-cat-emoji-grid" id="npwCatEmojis">
                            ${BLOCK_EMOJIS.map(em => `<button type="button" class="npw-cat-emoji-btn ${em === chosenEmoji ? 'is-selected' : ''}" data-em="${esc(em)}">${em}</button>`).join('')}
                        </div>
                    </div>

                    <div class="npw-cat-picker-sec">
                        <label>Couleur de repère</label>
                        <div class="npw-color-dots" id="npwCatColors">
                            ${FOLDER_COLORS.map(col => `<button type="button" class="npw-color-dot ${col.toLowerCase() === chosenAccent.toLowerCase() ? 'is-selected' : ''}" data-col="${col}" style="background:${col};"></button>`).join('')}
                        </div>
                    </div>
                </div>

                <div class="npw-dlg-foot">
                    ${isEdit ? `<button type="button" class="npw-btn npw-btn-danger" id="npwCatDelete" style="margin-right:auto;">Supprimer</button>` : ''}
                    <button type="button" class="npw-btn" id="npwCatCancel">Annuler</button>
                    <button type="button" class="npw-btn is-primary" id="npwCatSave">${isEdit ? '✓ Enregistrer' : '✓ Créer le bloc'}</button>
                </div>
            </div>
        `;

        const previewEl = wrap.querySelector('#npwCatLivePreview');
        const emojiEl = wrap.querySelector('#npwCatPrevEmoji');
        const titleInp = wrap.querySelector('#npwCatTitleInp');

        wrap.addEventListener('click', closeActiveModal);
        wrap.querySelector('#npwCatClose').addEventListener('click', closeActiveModal);
        wrap.querySelector('#npwCatCancel').addEventListener('click', closeActiveModal);

        wrap.querySelectorAll('.npw-cat-emoji-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                chosenEmoji = btn.getAttribute('data-em') || '📚';
                if (emojiEl) emojiEl.textContent = chosenEmoji;
                wrap.querySelectorAll('.npw-cat-emoji-btn').forEach(b => b.classList.toggle('is-selected', b === btn));
                if (titleInp) titleInp.focus();
            });
        });

        wrap.querySelectorAll('.npw-color-dot').forEach(dot => {
            dot.addEventListener('click', () => {
                chosenAccent = dot.getAttribute('data-col') || '#3b82f6';
                if (previewEl) previewEl.style.setProperty('--cat-accent', chosenAccent);
                wrap.querySelectorAll('.npw-color-dot').forEach(d => d.classList.toggle('is-selected', d === dot));
            });
        });

        const delBtn = wrap.querySelector('#npwCatDelete');
        if (delBtn && isEdit) {
            delBtn.addEventListener('click', () => {
                const notes = ensureNotesSchema();
                const oldId = existingCat.id;
                notes.customCategories = notes.customCategories.filter(c => c.id !== oldId);
                notes.subFolders.forEach(sf => { if (sf.category === oldId) sf.category = '📝 Notes'; });
                notes.pages.forEach(p => { if (p.folder === oldId) p.folder = '📝 Notes'; });
                saveNotesNow();
                closeActiveModal();
                renderExplorer();
                syncDocRibbonLocationSelect();
                notify(`Bloc « ${existingCat.label} » supprimé (pages déplacées dans Notes)`, 'info');
            });
        }

        const submit = () => {
            const rawLabel = (titleInp ? titleInp.value : '').trim();
            if (!rawLabel) {
                if (titleInp) titleInp.focus();
                return;
            }
            const notes = ensureNotesSchema();
            const newId = `${chosenEmoji} ${rawLabel}`;
            const allExisting = getAllCategories(notes);
            const duplicate = allExisting.find(c => c.id.toLowerCase() === newId.toLowerCase() && (!isEdit || c.id !== existingCat.id));
            if (duplicate) {
                notify(`Un bloc « ${rawLabel} » existe déjà`, 'warning');
                if (titleInp) { titleInp.focus(); titleInp.select(); }
                return;
            }

            if (isEdit) {
                const target = notes.customCategories.find(c => c.id === existingCat.id);
                if (target) {
                    const oldId = target.id;
                    target.id = newId;
                    target.label = rawLabel;
                    target.emoji = chosenEmoji;
                    target.accent = chosenAccent;
                    if (oldId !== newId) {
                        notes.subFolders.forEach(sf => { if (sf.category === oldId) sf.category = newId; });
                        notes.pages.forEach(p => { if (p.folder === oldId) p.folder = newId; });
                    }
                }
                notify(`Bloc « ${rawLabel} » mis à jour`);
            } else {
                notes.customCategories.push({
                    id: newId,
                    label: rawLabel,
                    emoji: chosenEmoji,
                    accent: chosenAccent,
                    createdAt: new Date().toISOString()
                });
                state.collapsedCats[newId] = false;
                notify(`Bloc « ${rawLabel} » créé`);
            }

            saveNotesNow();
            closeActiveModal();
            renderExplorer();
            syncDocRibbonLocationSelect();
            const tree = global.document.getElementById('notesPagesTree');
            if (tree && !isEdit) tree.scrollTop = tree.scrollHeight;
        };

        wrap.querySelector('#npwCatSave').addEventListener('click', submit);
        if (titleInp) {
            titleInp.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') submit();
            });
        }

        state.activeModalEl = wrap;
        global.document.body.appendChild(wrap);
        setTimeout(() => {
            if (titleInp) { titleInp.focus(); titleInp.select(); }
        }, 40);
    }

    function openCreateFolderModal(defaultCategoryId, existingFolder) {
        closeActiveModal();
        const isEdit = !!existingFolder;
        const allCats = getAllCategories();
        let chosenCat = isEdit ? existingFolder.category : (defaultCategoryId || '📋 Projets');
        let chosenColor = isEdit ? (existingFolder.color || '#3b82f6') : (allCats.find(c => c.id === chosenCat)?.accent || '#3b82f6');

        const wrap = global.document.createElement('div');
        wrap.className = 'npw-modal-backdrop';
        wrap.innerHTML = `
            <div class="npw-dialog is-compact" onclick="event.stopPropagation()">
                <div class="npw-dlg-head">
                    <div class="npw-dlg-head-title">
                        <h3>📁 ${isEdit ? 'Modifier le dossier' : 'Créer un nouveau dossier'}</h3>
                        <p>Réunissez plusieurs feuilles, plans et documents au même endroit.</p>
                    </div>
                    <button type="button" class="npw-dlg-close" id="npwFldClose">&times;</button>
                </div>
                <div style="padding:16px 20px; display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label style="font-size:0.75rem; font-weight:700; color:#cbd5e1; display:block; margin-bottom:6px;">Nom du dossier *</label>
                        <input type="text" id="npwFldNameInp" class="form-control" value="${esc(isEdit ? existingFolder.name : '')}" placeholder="Ex : Lancement SaaS, Clients Q1, Recherches..." style="width:100%; background:#080b12 !important; border:1px solid rgba(255,255,255,0.14) !important; color:#fff !important; padding:9px 11px; border-radius:7px; font-size:0.86rem;">
                    </div>
                    <div>
                        <label style="font-size:0.75rem; font-weight:700; color:#cbd5e1; display:block; margin-bottom:6px;">Catégorie</label>
                        <select id="npwFldCatSel" class="form-control" style="width:100%; background:#080b12 !important; border:1px solid rgba(255,255,255,0.14) !important; color:#fff !important; padding:8px 11px; border-radius:7px; font-size:0.84rem;">
                            ${allCats.map(c => `<option value="${esc(c.id)}" ${c.id === chosenCat ? 'selected' : ''}>${esc(c.id)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="font-size:0.75rem; font-weight:700; color:#cbd5e1; display:block; margin-bottom:7px;">Couleur du dossier</label>
                        <div class="npw-color-dots" id="npwFldColors">
                            ${FOLDER_COLORS.map(col => `<button type="button" class="npw-color-dot ${col.toLowerCase() === chosenColor.toLowerCase() ? 'is-selected' : ''}" data-col="${col}" style="background:${col};"></button>`).join('')}
                        </div>
                    </div>
                    ${!isEdit ? `
                        <label style="display:flex; align-items:center; gap:8px; font-size:0.78rem; color:#cbd5e1; cursor:pointer; padding:8px 10px; border-radius:7px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">
                            <input type="checkbox" id="npwFldCreateSheetChk" checked style="accent-color:#2563eb; width:15px; height:15px;">
                            <span>Ouvrir immédiatement une 1ère feuille dans ce dossier</span>
                        </label>
                    ` : ''}
                </div>
                <div class="npw-dlg-foot">
                    <button type="button" class="npw-btn" id="npwFldCancel">Annuler</button>
                    <button type="button" class="npw-btn is-primary" id="npwFldSave">${isEdit ? 'Enregistrer' : 'Créer le dossier'}</button>
                </div>
            </div>
        `;

        wrap.addEventListener('click', closeActiveModal);
        wrap.querySelector('#npwFldClose').addEventListener('click', closeActiveModal);
        wrap.querySelector('#npwFldCancel').addEventListener('click', closeActiveModal);

        wrap.querySelectorAll('.npw-color-dot').forEach(dot => {
            dot.addEventListener('click', () => {
                chosenColor = dot.getAttribute('data-col') || '#3b82f6';
                wrap.querySelectorAll('.npw-color-dot').forEach(d => d.classList.toggle('is-selected', d === dot));
            });
        });

        const submit = () => {
            const name = (wrap.querySelector('#npwFldNameInp').value || '').trim();
            if (!name) {
                wrap.querySelector('#npwFldNameInp').focus();
                return;
            }
            const catId = wrap.querySelector('#npwFldCatSel').value || '📋 Projets';
            const notes = ensureNotesSchema();

            if (isEdit) {
                existingFolder.name = name;
                existingFolder.category = catId;
                existingFolder.color = chosenColor;
                notes.pages.forEach(p => {
                    if (p.subFolderId === existingFolder.id) p.folder = catId;
                });
                saveNotesNow();
                closeActiveModal();
                renderExplorer();
                notify(`Dossier « ${name} » mis à jour`);
            } else {
                const newFld = {
                    id: uid('nf'),
                    name: name,
                    category: catId,
                    color: chosenColor,
                    collapsed: false,
                    createdAt: new Date().toISOString()
                };
                notes.subFolders.push(newFld);
                state.collapsedCats[catId] = false;
                const openFirst = !!wrap.querySelector('#npwFldCreateSheetChk')?.checked;
                saveNotesNow();
                closeActiveModal();
                renderExplorer();
                notify(`Dossier « ${name} » créé dans ${catId}`);
                if (openFirst) {
                    openNewSheetInTarget(catId, newFld.id);
                }
            }
        };

        wrap.querySelector('#npwFldSave').addEventListener('click', submit);
        wrap.querySelector('#npwFldNameInp').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submit();
        });

        state.activeModalEl = wrap;
        global.document.body.appendChild(wrap);
        setTimeout(() => {
            const inp = wrap.querySelector('#npwFldNameInp');
            if (inp) { inp.focus(); inp.select(); }
        }, 40);
    }

    function openFolderContextMenu(sf, anchorEl) {
        closeActivePopover();
        const notes = ensureNotesSchema();
        const folderPages = notes.pages.filter(p => p.subFolderId === sf.id);

        const pop = global.document.createElement('div');
        pop.className = 'npw-popover-menu';
        pop.innerHTML = `
            <div class="npw-pop-kicker">📁 ${esc(sf.name)} (${folderPages.length})</div>
            <button type="button" class="npw-pop-item" data-fa="new-sheet">
                <span class="npw-pop-ico">+</span>
                <span class="npw-pop-copy"><strong>Nouvelle feuille ici</strong><span>Créer un document dans ce dossier</span></span>
            </button>
            <button type="button" class="npw-pop-item" data-fa="transfer">
                <span class="npw-pop-ico">⇄</span>
                <span class="npw-pop-copy"><strong>Transférer vers Workflow</strong><span>Envoyer toutes les feuilles du dossier</span></span>
            </button>
            <button type="button" class="npw-pop-item" data-fa="edit">
                <span class="npw-pop-ico">✎</span>
                <span class="npw-pop-copy"><strong>Renommer / Couleur</strong><span>Modifier le nom, la couleur ou la catégorie</span></span>
            </button>
            <div class="npw-pop-sep"></div>
            <button type="button" class="npw-pop-item is-danger" data-fa="delete">
                <span class="npw-pop-ico" style="color:#f87171;">🗑</span>
                <span class="npw-pop-copy"><strong>Supprimer le dossier</strong><span>Les feuilles seront conservées en feuilles seules</span></span>
            </button>
        `;

        pop.querySelector('[data-fa="new-sheet"]').addEventListener('click', () => {
            closeActivePopover();
            openNewSheetInTarget(sf.category, sf.id);
        });
        pop.querySelector('[data-fa="transfer"]').addEventListener('click', () => {
            closeActivePopover();
            openWorkflowTransferModal({ folderId: sf.id });
        });
        pop.querySelector('[data-fa="edit"]').addEventListener('click', () => {
            closeActivePopover();
            openCreateFolderModal(sf.category, sf);
        });
        pop.querySelector('[data-fa="delete"]').addEventListener('click', () => {
            closeActivePopover();
            notes.pages.forEach(p => {
                if (p.subFolderId === sf.id) p.subFolderId = null;
            });
            notes.subFolders = notes.subFolders.filter(f => f.id !== sf.id);
            saveNotesNow();
            renderExplorer();
            notify(`Dossier « ${sf.name} » supprimé (feuilles conservées)`);
        });

        state.activePopEl = pop;
        positionPopoverNear(pop, anchorEl, false);
    }

    function openPageContextMenu(page, anchorEl) {
        closeActivePopover();
        const notes = ensureNotesSchema();
        const allFolders = notes.subFolders;

        const moveOptionsHtml = allFolders.map(sf =>
            `<button type="button" class="npw-pop-item" data-move-sf="${esc(sf.id)}">
                <span class="npw-pop-ico" style="color:${esc(sf.color || '#60a5fa')};">📁</span>
                <span class="npw-pop-copy"><strong>${esc(sf.name)}</strong><span>${esc(sf.category)}</span></span>
            </button>`
        ).join('');

        const pop = global.document.createElement('div');
        pop.className = 'npw-popover-menu';
        pop.style.maxHeight = '420px';
        pop.style.overflowY = 'auto';
        pop.innerHTML = `
            <div class="npw-pop-kicker">📄 ${esc(page.title || 'Feuille')}</div>
            <button type="button" class="npw-pop-item" data-pa="pin">
                <span class="npw-pop-ico">★</span>
                <span class="npw-pop-copy"><strong>${page.pinned ? 'Désépingler' : 'Épingler en haut'}</strong><span>Accès prioritaire dans sa catégorie</span></span>
            </button>
            <button type="button" class="npw-pop-item" data-pa="wf">
                <span class="npw-pop-ico">⇄</span>
                <span class="npw-pop-copy"><strong>Transférer vers Projet / Workflow</strong><span>Choisir le projet et l’emplacement</span></span>
            </button>
            <button type="button" class="npw-pop-item" data-pa="dup">
                <span class="npw-pop-ico">⧉</span>
                <span class="npw-pop-copy"><strong>Dupliquer cette feuille</strong><span>Copie complète (texte, éléments, dessins)</span></span>
            </button>
            <button type="button" class="npw-pop-item" data-pa="dl">
                <span class="npw-pop-ico">⬇</span>
                <span class="npw-pop-copy"><strong>Télécharger / Exporter</strong><span>PDF, PNG, Word, Markdown…</span></span>
            </button>
            ${page.subFolderId ? `
                <div class="npw-pop-sep"></div>
                <button type="button" class="npw-pop-item" data-pa="unfolder">
                    <span class="npw-pop-ico">📄</span>
                    <span class="npw-pop-copy"><strong>Sortir du dossier (Feuille seule)</strong><span>Laisser seule dans ${esc(page.folder)}</span></span>
                </button>
            ` : ''}
            ${allFolders.length ? `
                <div class="npw-pop-sep"></div>
                <div class="npw-pop-kicker">Ranger dans un dossier</div>
                ${moveOptionsHtml}
            ` : ''}
            <div class="npw-pop-sep"></div>
            <button type="button" class="npw-pop-item is-danger" data-pa="del">
                <span class="npw-pop-ico" style="color:#f87171;">🗑</span>
                <span class="npw-pop-copy"><strong>Supprimer la feuille</strong><span>Suppression immédiate</span></span>
            </button>
        `;

        pop.querySelector('[data-pa="pin"]').addEventListener('click', () => {
            closeActivePopover();
            page.pinned = !page.pinned;
            saveNotesNow();
            renderExplorer();
        });
        pop.querySelector('[data-pa="wf"]').addEventListener('click', () => {
            closeActivePopover();
            openWorkflowTransferModal({ pageIds: [page.id] });
        });
        pop.querySelector('[data-pa="dup"]').addEventListener('click', () => {
            closeActivePopover();
            const copy = JSON.parse(JSON.stringify(page));
            copy.id = Date.now() + Math.floor(Math.random() * 999);
            copy.title = (page.title || 'Feuille') + ' (copie)';
            copy.createdAt = copy.updatedAt = new Date().toISOString();
            notes.pages.unshift(copy);
            saveNotesNow();
            renderExplorer();
            if (typeof global.openNotePage === 'function') global.openNotePage(copy.id);
            notify(`Feuille dupliquée : ${copy.title}`);
        });
        pop.querySelector('[data-pa="dl"]').addEventListener('click', () => {
            closeActivePopover();
            if (global.NotesExport && typeof global.NotesExport.openModal === 'function') {
                global.NotesExport.openModal(page.id);
            }
        });
        const unf = pop.querySelector('[data-pa="unfolder"]');
        if (unf) {
            unf.addEventListener('click', () => {
                closeActivePopover();
                movePageToDestination(page.id, page.folder, null);
            });
        }
        pop.querySelectorAll('[data-move-sf]').forEach(btn => {
            btn.addEventListener('click', () => {
                const sfId = btn.getAttribute('data-move-sf');
                closeActivePopover();
                movePageToDestination(page.id, null, sfId);
            });
        });
        pop.querySelector('[data-pa="del"]').addEventListener('click', () => {
            closeActivePopover();
            const wasActive = getActivePage() && String(getActivePage().id) === String(page.id);
            notes.pages = notes.pages.filter(p => String(p.id) !== String(page.id));
            if (wasActive) {
                if (typeof global.setCurrentNoteId === 'function') global.setCurrentNoteId(null);
                else if (typeof currentNoteId !== 'undefined') currentNoteId = null;
                notes.activePageId = null;
                const ps = global.document.getElementById('notePaperStage');
                const ed = global.document.getElementById('noteEditor');
                const hdr = global.document.getElementById('notePageHeader');
                const rib = global.document.getElementById('notesUnifiedRibbon');
                const ph = global.document.getElementById('noteEditorPlaceholder');
                if (ps) ps.style.display = 'none';
                if (ed) ed.style.display = 'none';
                if (hdr) hdr.style.display = 'none';
                if (rib) rib.classList.remove('has-open-page');
                if (ph) ph.style.display = 'flex';
                if (global.NotesStationery && typeof global.NotesStationery.onClosePage === 'function') {
                    global.NotesStationery.onClosePage();
                } else if (typeof global.applyNotePaperAndHandwritingUi === 'function') {
                    global.applyNotePaperAndHandwritingUi(null);
                }
            }
            saveNotesNow();
            renderExplorer();
            notify(`Feuille supprimée : ${page.title}`);
        });

        state.activePopEl = pop;
        positionPopoverNear(pop, anchorEl, false);
    }

    /* ======================================================================
       5. SYNCHRONISATION DU SÉLECTEUR D'EMPLACEMENT (CATÉGORIE + DOSSIER)
       ====================================================================== */
    function populateModalSubFolderSelect(categoryId, preselectSubId) {
        const modal = global.document && global.document.getElementById('newNotePageModal');
        const catSel = global.document && global.document.getElementById('newNoteFolderSelect');
        if (!modal || !catSel) return;

        let subGroup = global.document.getElementById('npwModalSubFolderGroup');
        if (!subGroup) {
            subGroup = global.document.createElement('div');
            subGroup.id = 'npwModalSubFolderGroup';
            subGroup.className = 'form-group';
            subGroup.style.marginBottom = '16px';
            subGroup.innerHTML = `
                <label style="font-size:0.82rem; font-weight:600; color:var(--silver-metal); margin-bottom:6px; display:block;">Rangement dans cette catégorie</label>
                <select id="newNoteSubFolderSelect" class="form-control"
                    style="width:100%; font-size:0.86rem; padding:8px 12px; background:#121212 !important; border:1px solid #3c4043 !important; color:#ffffff !important; border-radius:6px;">
                </select>
            `;
            catSel.parentNode.insertAdjacentElement('afterend', subGroup);
            catSel.addEventListener('change', () => populateModalSubFolderSelect(catSel.value, null));
        }

        const subSel = global.document.getElementById('newNoteSubFolderSelect');
        if (!subSel) return;
        const notes = ensureNotesSchema();
        const cat = categoryId || catSel.value || '📋 Projets';
        const list = notes.subFolders.filter(sf => sf.category === cat);
        const chosen = (preselectSubId !== undefined && preselectSubId !== null) ? preselectSubId : state.pendingSubFolderId;

        subSel.innerHTML = `<option value="">📄 Feuille seule (hors dossier)</option>` +
            list.map(sf => `<option value="${esc(sf.id)}" ${sf.id === chosen ? 'selected' : ''}>📁 Dossier : ${esc(sf.name)}</option>`).join('');
    }

    function syncDocRibbonLocationSelect() {
        const sel = global.document && global.document.getElementById('notePageFolder');
        const hdr = global.document && global.document.getElementById('notePageHeader');
        if (!sel) return;
        const notes = ensureNotesSchema();
        const page = getActivePage();

        let html = '';
        getAllCategories(notes).forEach(cat => {
            html += `<option value="cat::${esc(cat.id)}">${esc(cat.id)} — Feuille seule</option>`;
            notes.subFolders.filter(sf => sf.category === cat.id).forEach(sf => {
                html += `<option value="sf::${esc(sf.id)}">${esc(cat.id)} › 📁 ${esc(sf.name)}</option>`;
            });
        });
        sel.innerHTML = html;

        if (page) {
            sel.value = page.subFolderId ? `sf::${page.subFolderId}` : `cat::${page.folder || '📋 Projets'}`;
        }

        // Badge "Lié au workflow" + bouton transfert rapide dans le ruban haut de la feuille
        if (hdr) {
            let badge = global.document.getElementById('npwDocLinkedWfPill');
            if (!badge) {
                badge = global.document.createElement('button');
                badge.type = 'button';
                badge.id = 'npwDocLinkedWfPill';
                badge.className = 'npw-linked-wf-pill';
                hdr.insertBefore(badge, hdr.querySelector('.notes-rib-del-btn'));
            }
            const links = (page && Array.isArray(page.linkedProjects)) ? page.linkedProjects : [];
            if (links.length > 0) {
                const last = links[links.length - 1];
                badge.style.display = 'inline-flex';
                badge.innerHTML = `🔗 ${esc(last.projectTitle || 'Workflow')} →`;
                badge.title = 'Ouvrir directement ce Projet de Vie & Workflow';
                badge.onclick = () => navigateToProjectWorkflow(last.projectId);
            } else {
                badge.style.display = 'none';
            }
        }
        refreshWorkflowSyncButton();
    }

    /* ======================================================================
       6. BARRE D'OUTILS ÉPURÉE + SÉLECTEUR DE TABLEAUX + STUDIO FORMES & BLOCS
       ====================================================================== */
    function upgradeNotesToolbar() {
        const tb = global.document && global.document.getElementById('notesToolbar');
        const paperControls = global.document && global.document.getElementById('notesPaperControls');
        if (!tb || !paperControls || tb.dataset.npwToolbar === '1') return;
        tb.dataset.npwToolbar = '1';

        // Détacher #notesPaperControls pour le placer proprement sur la Ligne 2
        paperControls.parentNode.removeChild(paperControls);

        tb.innerHTML = `
            <div class="npw-tb-row">
                <div class="npw-tb-cluster" aria-label="Style du texte">
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('bold')" title="Gras (Ctrl+B)"><b>B</b></button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('italic')" title="Italique (Ctrl+I)"><i>I</i></button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('underline')" title="Souligné (Ctrl+U)"><u>U</u></button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('strikeThrough')" title="Barré"><s>S</s></button>
                    <select id="notesFontSize" class="npw-tb-select" onchange="noteExecCmd('fontSize', this.value)" title="Taille du texte">
                        <option value="2">12</option>
                        <option value="3" selected>14</option>
                        <option value="4">16</option>
                        <option value="5">20</option>
                        <option value="6">24</option>
                        <option value="7">32</option>
                    </select>
                    <input type="color" id="notesFontColor" class="npw-tb-color" value="#1e293b" onchange="noteExecCmd('foreColor', this.value)" title="Couleur du texte">
                    <input type="color" id="notesBgColor" class="npw-tb-color" value="#fef08a" onchange="noteExecCmd('hiliteColor', this.value)" title="Surligner le texte">
                </div>

                <div class="npw-tb-cluster" aria-label="Titres et listes">
                    <button type="button" class="npw-tb-btn" onclick="noteInsertHeading('h1')" title="Grand titre H1"><b>H1</b></button>
                    <button type="button" class="npw-tb-btn" onclick="noteInsertHeading('h2')" title="Sous-titre H2"><b>H2</b></button>
                    <button type="button" class="npw-tb-btn" onclick="noteInsertHeading('h3')" title="Section H3"><b>H3</b></button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('justifyLeft')" title="Aligner à gauche">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>
                    </button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('justifyCenter')" title="Centrer">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
                    </button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('insertUnorderedList')" title="Liste à puces">•≡</button>
                    <button type="button" class="npw-tb-btn" onclick="noteExecCmd('insertOrderedList')" title="Liste numérotée">1.</button>
                    <button type="button" class="npw-tb-btn" onclick="noteInsertChecklist()" title="Insérer une checklist interactive">☑</button>
                </div>

                <div class="npw-tb-cluster" aria-label="Tableaux, formes, blocs et workflow">
                    <button type="button" class="npw-tb-btn is-accent" id="npwBtnTableStudio" title="Insérer un tableau sur mesure ou un modèle prêt à l’emploi">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
                        <span>Tableau ▾</span>
                    </button>
                    <button type="button" class="npw-tb-btn is-accent" id="npwBtnInsertStudio" title="Ajouter des formes, flèches, post-its, encarts, colonnes, KPI, cadres photo…">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 19 9 12 16 5 9 12 2"/><circle cx="17.5" cy="17.5" r="3.5"/><rect x="3" y="15" width="7" height="6" rx="1"/></svg>
                        <span>Formes &amp; Blocs ▾</span>
                    </button>
                    <button type="button" class="npw-tb-btn is-workflow" id="npwBtnTransferWf" title="Ajouter cette feuille telle quelle dans un Projet / Workflow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="4" width="7" height="6" rx="1.2"></rect>
                            <rect x="14" y="4" width="7" height="6" rx="1.2"></rect>
                            <rect x="8.5" y="14" width="7" height="6" rx="1.2"></rect>
                            <path d="M6.5 10v2.5h11V10M12 12.5V14"></path>
                        </svg>
                        <span id="npwBtnTransferWfLbl">+ Workflow</span>
                    </button>
                </div>

                <button type="button" class="npw-tb-btn npw-tb-menu-btn" id="npwBtnRibbonMenu" title="Options de la page, nouvelle page, Découper, Workflow &amp; Télécharger" aria-label="Menu Notes" aria-haspopup="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                        <line x1="4" y1="6" x2="20" y2="6"></line>
                        <line x1="4" y1="12" x2="20" y2="12"></line>
                        <line x1="4" y1="18" x2="20" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="npw-tb-row" id="npwToolbarRow2"></div>
        `;

        const row2 = tb.querySelector('#npwToolbarRow2');
        row2.appendChild(paperControls);

        // Déplacer tout le contenu de la bande supérieure (#notesUnifiedRibbon) dans le menu ☰ à droite
        let ribPop = global.document.getElementById('npwRibbonMenuPop');
        if (!ribPop) {
            ribPop = global.document.createElement('div');
            ribPop.id = 'npwRibbonMenuPop';
            ribPop.className = 'npw-ribbon-menu-pop';
            ribPop.innerHTML = `
                <div class="npw-rmp-sec npw-rmp-doc-sec" id="npwRmpDocSec">
                    <div class="npw-rmp-label">Page active</div>
                    <div class="npw-rmp-doc-slot" id="npwRmpDocSlot"></div>
                    <div class="npw-rmp-doc-empty" id="npwRmpDocEmpty">Aucune page ouverte</div>
                </div>
                <div class="npw-rmp-sep"></div>
                <div class="npw-rmp-sec">
                    <div class="npw-rmp-label">Actions &amp; Export</div>
                    <div class="npw-rmp-actions-slot" id="npwRmpActionsSlot"></div>
                </div>
            `;
            ribPop.addEventListener('click', (e) => {
                e.stopPropagation();
                if (e.target.closest('.notes-rib-btn, .notes-rib-del-btn')) {
                    ribPop.classList.remove('is-open');
                    const mBtn = global.document.getElementById('npwBtnRibbonMenu');
                    if (mBtn) mBtn.classList.remove('is-open');
                }
            });
            global.document.body.appendChild(ribPop);

            const noteHdr = global.document.getElementById('notePageHeader');
            const docSlot = ribPop.querySelector('#npwRmpDocSlot');
            if (noteHdr && docSlot) docSlot.appendChild(noteHdr);

            const ribActions = global.document.querySelector('#notesUnifiedRibbon .notes-ribbon-actions');
            const actSlot = ribPop.querySelector('#npwRmpActionsSlot');
            if (ribActions && actSlot) actSlot.appendChild(ribActions);
        }

        const menuBtn = tb.querySelector('#npwBtnRibbonMenu');
        if (menuBtn) {
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pop = global.document.getElementById('npwRibbonMenuPop');
                if (!pop) return;
                const wasOpen = pop.classList.contains('is-open');
                closeActivePopover();
                if (wasOpen) return;

                const hdr = global.document.getElementById('notePageHeader');
                const emptyLbl = pop.querySelector('#npwRmpDocEmpty');
                const hasPage = !!(hdr && hdr.style.display !== 'none');
                if (emptyLbl) emptyLbl.style.display = hasPage ? 'none' : 'block';

                menuBtn.classList.add('is-open');
                pop.classList.add('is-open');
                const r = menuBtn.getBoundingClientRect();
                const vw = global.innerWidth || 1280;
                const vh = global.innerHeight || 800;
                const pw = pop.offsetWidth || 300;
                const ph = pop.offsetHeight || 260;
                let left = r.right - pw;
                let top = r.bottom + 6;
                if (left < 10) left = 10;
                if (left + pw > vw - 10) left = vw - pw - 10;
                if (top + ph > vh - 12 && r.top - ph - 6 > 10) top = r.top - ph - 6;
                pop.style.left = Math.round(left) + 'px';
                pop.style.top = Math.round(top) + 'px';
            });
        }

        tb.querySelector('#npwBtnTableStudio').addEventListener('click', (e) => {
            e.stopPropagation();
            openTablePickerPopover(e.currentTarget);
        });
        tb.querySelector('#npwBtnInsertStudio').addEventListener('click', (e) => {
            e.stopPropagation();
            openInsertStudioPopover(e.currentTarget);
        });
        tb.querySelector('#npwBtnTransferWf').addEventListener('click', () => {
            const active = getActivePage();
            const status = getPageWorkflowSyncStatus(active);
            if (active && status.state === 'dirty') {
                syncPageToLinkedWorkflows(active);
                return;
            }
            openWorkflowTransferModal(active ? { pageIds: [active.id] } : {});
        });
        refreshWorkflowSyncButton();
    }

    function ensureOpenSheetForInsert() {
        let page = getActivePage();
        if (!page && typeof global.createNotePageWith === 'function') {
            global.createNotePageWith('Nouvelle feuille', '📝 Notes', { paperStyle: 'blank', handwriting: false });
            page = getActivePage();
        }
        if (page && global.NotesStationery && typeof global.NotesStationery.ensureNotebookOpenForEditing === 'function') {
            global.NotesStationery.ensureNotebookOpenForEditing();
        }
        return page;
    }

    function insertHtmlAtEditor(html) {
        if (!ensureOpenSheetForInsert()) return;
        const ed = global.document.getElementById('noteEditor');
        if (!ed) return;
        ed.focus();
        const sel = global.getSelection ? global.getSelection() : null;
        if (!sel || !sel.rangeCount || !ed.contains(sel.anchorNode)) {
            const range = global.document.createRange();
            range.selectNodeContents(ed);
            range.collapse(false);
            if (sel) { sel.removeAllRanges(); sel.addRange(range); }
        }
        global.document.execCommand('insertHTML', false, html);
        if (typeof global.autoSaveNote === 'function') global.autoSaveNote();
        refreshWorkflowSyncButton();
    }

    function buildTableHtml(cols, rows, headers, sampleRows, themeCls) {
        const ths = [];
        for (let c = 0; c < cols; c++) {
            ths.push(`<th>${esc((headers && headers[c]) || ('Colonne ' + (c + 1)))}</th>`);
        }
        const trs = [];
        for (let r = 0; r < rows; r++) {
            const tds = [];
            for (let c = 0; c < cols; c++) {
                const val = (sampleRows && sampleRows[r] && sampleRows[r][c]) ? sampleRows[r][c] : '&nbsp;';
                tds.push(`<td>${val}</td>`);
            }
            trs.push(`<tr>${tds.join('')}</tr>`);
        }
        return `<table class="npw-pro-table ${themeCls || ''}"><thead><tr>${ths.join('')}</tr></thead><tbody>${trs.join('')}</tbody></table><p><br></p>`;
    }

    function openTablePickerPopover(anchorBtn) {
        const wasOpen = anchorBtn.classList.contains('is-open');
        closeActivePopover();
        if (wasOpen) return;
        anchorBtn.classList.add('is-open');

        const pop = global.document.createElement('div');
        pop.className = 'npw-table-picker';
        pop.onclick = (e) => e.stopPropagation();

        let cellsHtml = '';
        for (let r = 1; r <= 8; r++) {
            for (let c = 1; c <= 8; c++) {
                cellsHtml += `<div class="npw-tp-cell" data-r="${r}" data-c="${c}"></div>`;
            }
        }

        pop.innerHTML = `
            <div class="npw-tp-head">
                <span>Insérer un tableau</span>
                <span class="npw-tp-dim" id="npwTpDimLbl">3 × 3</span>
            </div>
            <div class="npw-tp-grid" id="npwTpGrid">${cellsHtml}</div>
            <div class="npw-pop-kicker" style="padding:2px 0 0;">Modèles prêts à l’emploi</div>
            <div class="npw-tp-templates">
                <button type="button" class="npw-tp-tpl-btn" data-tpl="project">📋 Suivi de projet</button>
                <button type="button" class="npw-tp-tpl-btn" data-tpl="budget">💰 Budget &amp; Chiffres</button>
                <button type="button" class="npw-tp-tpl-btn" data-tpl="proscons">⚖️ Pour / Contre</button>
                <button type="button" class="npw-tp-tpl-btn" data-tpl="weekly">📅 Planning Hebdo</button>
                <button type="button" class="npw-tp-tpl-btn" data-tpl="crm">🤝 Contacts / CRM</button>
                <button type="button" class="npw-tp-tpl-btn" data-tpl="kpi">🎯 Objectifs &amp; KPI</button>
            </div>
        `;

        const dimLbl = pop.querySelector('#npwTpDimLbl');
        const allCells = Array.from(pop.querySelectorAll('.npw-tp-cell'));
        const lightUp = (maxC, maxR) => {
            dimLbl.textContent = `${maxC} × ${maxR}`;
            allCells.forEach(cell => {
                const c = Number(cell.dataset.c), r = Number(cell.dataset.r);
                cell.classList.toggle('is-lit', c <= maxC && r <= maxR);
            });
        };
        lightUp(3, 3);

        allCells.forEach(cell => {
            cell.addEventListener('mouseenter', () => lightUp(Number(cell.dataset.c), Number(cell.dataset.r)));
            cell.addEventListener('click', () => {
                const cols = Number(cell.dataset.c);
                const rows = Math.max(1, Number(cell.dataset.r));
                closeActivePopover();
                insertHtmlAtEditor(buildTableHtml(cols, rows));
            });
        });

        const TPLS = {
            project: () => buildTableHtml(4, 3, ['Action / Livrable', 'Responsable', 'Échéance', 'Statut'], [
                ['Cadrage & Architecture', 'Moi', 'Cette semaine', 'En cours'],
                ['Développement MVP', 'Équipe', 'Vendredi', 'À lancer'],
                ['Validation & Déploiement', 'Moi', 'Fin du mois', 'Planifié']
            ], ''),
            budget: () => buildTableHtml(4, 3, ['Poste', 'Budget Prévu', 'Coût Réel', 'Écart'], [
                ['Outils & Logiciels', '150 €', '120 €', '+30 €'],
                ['Marketing & Acquisition', '500 €', '480 €', '+20 €'],
                ['Total', '650 €', '600 €', '+50 €']
            ], 'theme-emerald'),
            proscons: () => buildTableHtml(3, 3, ['Critère', '✅ Points Forts (Pour)', '⚠️ Risques (Contre)'], [
                ['Impact', 'Gain de temps immédiat', 'Temps de mise en place'],
                ['Coût / ROI', 'Rentable dès le mois 1', 'Investissement initial'],
                ['Décision finale', 'Validé', 'À encadrer']
            ], 'theme-amber'),
            weekly: () => buildTableHtml(5, 3, ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'], [
                ['Priorité 1', 'Priorité 1', 'Priorité 1', 'Priorité 1', 'Bilan hebdo'],
                ['Deep Work', 'Appels', 'Production', 'Suivi clients', 'Planification']
            ], 'theme-slate'),
            crm: () => buildTableHtml(4, 3, ['Contact / Client', 'Entreprise', 'Besoin clé', 'Prochaine action'], [
                ['Nom du contact', 'Société A', 'Offre accompagnement', 'Appeler jeudi 14h'],
                ['Prospect 2', 'Société B', 'Devis envoyé', 'Relancer lundi']
            ], ''),
            kpi: () => buildTableHtml(4, 3, ['Indicateur (KPI)', 'Valeur actuelle', 'Objectif cible', 'Progression'], [
                ['Chiffre d’affaires', '4 200 €', '10 000 €', '42 %'],
                ['Taux de complétion', '78 %', '95 %', 'En hausse']
            ], 'theme-emerald')
        };

        pop.querySelectorAll('[data-tpl]').forEach(btn => {
            btn.addEventListener('click', () => {
                const fn = TPLS[btn.getAttribute('data-tpl')];
                closeActivePopover();
                if (fn) insertHtmlAtEditor(fn());
            });
        });

        state.activePopEl = pop;
        positionPopoverNear(pop, anchorBtn, false);
    }

    /* Barre flottante automatique d'édition de tableau (ajout/retrait lignes/colonnes/couleurs) */
    function initSmartTableFloatbar() {
        if (state.tableBarEl) return;
        const bar = global.document.createElement('div');
        bar.className = 'npw-table-floatbar';
        bar.innerHTML = `
            <button type="button" class="npw-tf-btn" data-tact="add-row">+ Ligne</button>
            <button type="button" class="npw-tf-btn" data-tact="add-col">+ Colonne</button>
            <button type="button" class="npw-tf-btn" data-tact="del-row">− Ligne</button>
            <button type="button" class="npw-tf-btn" data-tact="del-col">− Colonne</button>
            <button type="button" class="npw-tf-btn" data-tact="theme">🎨 Style</button>
            <button type="button" class="npw-tf-btn is-del" data-tact="del-table">🗑 Tableau</button>
        `;
        global.document.body.appendChild(bar);
        state.tableBarEl = bar;

        bar.addEventListener('mousedown', (e) => e.preventDefault());
        bar.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-tact]');
            if (!btn || !state.activeTableEl) return;
            const act = btn.getAttribute('data-tact');
            const tbl = state.activeTableEl;
            const cell = state.activeCellEl;
            const row = cell ? cell.parentElement : tbl.rows[tbl.rows.length - 1];
            const colIdx = cell ? cell.cellIndex : 0;

            if (act === 'add-row') {
                const cols = (tbl.rows[0] ? tbl.rows[0].cells.length : 3);
                const targetSection = tbl.tBodies[0] || tbl;
                const newRow = targetSection.insertRow(row && row.parentElement === targetSection ? row.sectionRowIndex + 1 : -1);
                for (let i = 0; i < cols; i++) {
                    const td = newRow.insertCell(-1);
                    td.innerHTML = '&nbsp;';
                }
            } else if (act === 'add-col') {
                Array.from(tbl.rows).forEach((r, rIdx) => {
                    const isHead = r.parentElement.tagName === 'THEAD' || (rIdx === 0 && r.cells[0]?.tagName === 'TH');
                    const el = global.document.createElement(isHead ? 'th' : 'td');
                    el.innerHTML = isHead ? 'Colonne' : '&nbsp;';
                    const ref = r.cells[colIdx + 1] || null;
                    r.insertBefore(el, ref);
                });
            } else if (act === 'del-row') {
                if (tbl.rows.length <= 1) { tbl.remove(); hideTableBar(); }
                else if (row) row.remove();
            } else if (act === 'del-col') {
                const cols = tbl.rows[0] ? tbl.rows[0].cells.length : 0;
                if (cols <= 1) { tbl.remove(); hideTableBar(); }
                else {
                    Array.from(tbl.rows).forEach(r => { if (r.cells[colIdx]) r.deleteCell(colIdx); });
                }
            } else if (act === 'theme') {
                tbl.classList.add('npw-pro-table');
                const themes = ['', 'theme-emerald', 'theme-amber', 'theme-slate'];
                const cur = themes.findIndex(t => t && tbl.classList.contains(t));
                const next = themes[(cur + 2) % themes.length];
                themes.forEach(t => { if (t) tbl.classList.remove(t); });
                if (next) tbl.classList.add(next);
            } else if (act === 'del-table') {
                tbl.remove();
                hideTableBar();
            }
            if (typeof global.autoSaveNote === 'function') global.autoSaveNote();
            repositionTableBar();
        });

        const checkSelectionInTable = () => {
            const ed = global.document.getElementById('noteEditor');
            if (!ed || ed.offsetParent === null) { hideTableBar(); return; }
            const sel = global.getSelection ? global.getSelection() : null;
            if (!sel || !sel.anchorNode || !ed.contains(sel.anchorNode)) { hideTableBar(); return; }
            const el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
            const cell = el && el.closest ? el.closest('td, th') : null;
            const tbl = cell ? cell.closest('table') : null;
            if (!tbl || !ed.contains(tbl)) { hideTableBar(); return; }
            state.activeTableEl = tbl;
            state.activeCellEl = cell;
            repositionTableBar();
        };

        global.document.addEventListener('selectionchange', checkSelectionInTable);
        if (typeof global.addEventListener === 'function') {
            global.addEventListener('scroll', repositionTableBar, true);
        }
    }

    function hideTableBar() {
        state.activeTableEl = null;
        state.activeCellEl = null;
        if (state.tableBarEl) state.tableBarEl.classList.remove('is-visible');
    }

    function repositionTableBar() {
        if (!state.tableBarEl || !state.activeTableEl || !state.activeTableEl.isConnected) {
            hideTableBar();
            return;
        }
        const r = state.activeTableEl.getBoundingClientRect();
        state.tableBarEl.classList.add('is-visible');
        const top = Math.max(8, r.top - 34);
        const left = Math.max(10, Math.min(r.left, (global.innerWidth || 1280) - 380));
        state.tableBarEl.style.top = Math.round(top) + 'px';
        state.tableBarEl.style.left = Math.round(left) + 'px';
    }

    /* Studio d'Insertion organisé : Blocs de texte, Formes & Flèches, Post-its & Tampons, Modules */
    const EDITORIAL_BLOCKS = [
        { id: 'callout_info', ico: '💡', title: 'Encart Idée / Info', sub: 'Bloc mis en valeur bleu', html: '<div style="background:#eff6ff;border-left:4px solid #2563eb;border-radius:0 8px 8px 0;padding:12px 16px;margin:12px 0;color:#1e3a8a;"><strong>💡 Idée clé :</strong> Rédigez votre point essentiel ici…</div><p><br></p>' },
        { id: 'callout_ok', ico: '✅', title: 'Encart Décision', sub: 'Validation émeraude', html: '<div style="background:#ecfdf5;border-left:4px solid #059669;border-radius:0 8px 8px 0;padding:12px 16px;margin:12px 0;color:#065f46;"><strong>✅ Décision validée :</strong> Action retenue…</div><p><br></p>' },
        { id: 'callout_warn', ico: '⚠️', title: 'Encart Vigilance', sub: 'Point d’attention ambre', html: '<div style="background:#fffbeb;border-left:4px solid #d97706;border-radius:0 8px 8px 0;padding:12px 16px;margin:12px 0;color:#92400e;"><strong>⚠️ Point de vigilance :</strong> Élément à surveiller…</div><p><br></p>' },
        { id: 'cols2', ico: '◫', title: '2 Colonnes côte à côte', sub: 'Mise en page structurée', html: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0;"><div style="background:rgba(241,245,249,0.85);border:1px solid #cbd5e1;border-radius:8px;padding:12px;"><strong>Colonne A</strong><p style="margin:6px 0 0;">Contenu gauche…</p></div><div style="background:rgba(241,245,249,0.85);border:1px solid #cbd5e1;border-radius:8px;padding:12px;"><strong>Colonne B</strong><p style="margin:6px 0 0;">Contenu droite…</p></div></div><p><br></p>' },
        { id: 'kpi3', ico: '📊', title: 'Bandeau 3 KPI', sub: 'Chiffres & objectifs', html: '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0;"><div style="background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #2563eb;border-radius:8px;padding:10px 12px;"><div style="font-size:0.7rem;font-weight:700;color:#64748b;text-transform:uppercase;">OBJECTIF</div><div style="font-size:1.25rem;font-weight:800;color:#0f172a;">10 000 €</div></div><div style="background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #10b981;border-radius:8px;padding:10px 12px;"><div style="font-size:0.7rem;font-weight:700;color:#64748b;text-transform:uppercase;">AVANCEMENT</div><div style="font-size:1.25rem;font-weight:800;color:#059669;">65 %</div></div><div style="background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #f59e0b;border-radius:8px;padding:10px 12px;"><div style="font-size:0.7rem;font-weight:700;color:#64748b;text-transform:uppercase;">ÉCHÉANCE</div><div style="font-size:1.25rem;font-weight:800;color:#0f172a;">J - 14</div></div></div><p><br></p>' },
        { id: 'steps3', ico: '1→3', title: 'Plan en 3 Étapes', sub: 'Timeline numérotée', html: '<div style="display:flex;flex-direction:column;gap:8px;margin:12px 0;padding:12px;background:rgba(248,250,252,0.85);border:1px solid #cbd5e1;border-radius:8px;"><div><span style="display:inline-block;background:#2563eb;color:#fff;font-weight:700;font-size:0.72rem;padding:1px 7px;border-radius:99px;margin-right:8px;">ÉTAPE 1</span><strong>Cadrage &amp; préparation</strong></div><div><span style="display:inline-block;background:#2563eb;color:#fff;font-weight:700;font-size:0.72rem;padding:1px 7px;border-radius:99px;margin-right:8px;">ÉTAPE 2</span><strong>Exécution principale</strong></div><div><span style="display:inline-block;background:#059669;color:#fff;font-weight:700;font-size:0.72rem;padding:1px 7px;border-radius:99px;margin-right:8px;">ÉTAPE 3</span><strong>Validation &amp; livraison</strong></div></div><p><br></p>' },
        { id: 'toggle', ico: '▸', title: 'Bloc Dépliable', sub: 'Accordéon synthèse', html: '<details open style="margin:10px 0;border:1px solid #cbd5e1;border-radius:8px;padding:9px 13px;background:rgba(248,250,252,0.8);"><summary style="font-weight:700;cursor:pointer;color:#0f172a;">Section dépliable (cliquer)</summary><div style="margin-top:8px;color:#334155;">Détails complémentaires…</div></details><p><br></p>' },
        { id: 'quote', ico: '❝', title: 'Citation Exécutive', sub: 'Mise en exergue sobre', html: '<blockquote style="margin:14px 0;padding:10px 16px;border-left:3px solid #0f172a;font-style:italic;color:#334155;background:rgba(241,245,249,0.6);">« La clarté d’un plan détermine la vitesse d’exécution. »</blockquote><p><br></p>' },
        { id: 'code', ico: '</>', title: 'Bloc Code / Prompt', sub: 'Monospace sombre', html: '<pre style="background:#0f172a;color:#e2e8f0;padding:12px 14px;border-radius:8px;font-family:monospace;font-size:0.84rem;overflow-x:auto;margin:12px 0;">// Code, commande ou prompt IA…</pre><p><br></p>' },
        { id: 'badges', ico: '🏷️', title: 'Badges de Statut', sub: 'Prioritaire / En cours', html: '<span style="display:inline-block;background:#dbeafe;color:#1e40af;font-weight:700;font-size:0.74rem;padding:2px 9px;border-radius:99px;margin-right:6px;">EN COURS</span>&nbsp;' },
        { id: 'divider', ico: '―', title: 'Séparateur Visuel', sub: 'Ligne de section nette', html: '<hr style="border:none;border-top:1.5px solid #cbd5e1;margin:18px 0;"><p><br></p>' },
        { id: 'date', ico: '🕒', title: 'Horodatage du jour', sub: 'Date automatique', html: `<span style="display:inline-block;background:#f1f5f9;border:1px solid #cbd5e1;color:#334155;font-size:0.76rem;font-weight:600;padding:2px 8px;border-radius:5px;">📅 ${new Date().toLocaleDateString('fr-FR')}</span>&nbsp;` }
    ];

    function buildEditorialBlockPreviewHtml(block) {
        const cleanHtml = String(block.html || '').replace(/<p><br><\/p>\s*$/i, '');
        const isInline = block.id === 'badges' || block.id === 'divider' || block.id === 'date';
        return `
            <div class="npw-ins-vstage is-block-stage">
                <div class="npw-ins-block-mini ${isInline ? 'is-inline-sample' : ''}">${cleanHtml}</div>
            </div>`;
    }

    function buildCanvaElementPreviewHtml(item) {
        const ns = global.NotesStationery;
        const inner = (ns && typeof ns.renderElementInnerHtml === 'function')
            ? ns.renderElementInnerHtml(item)
            : esc(item.label || '');
        const isCompact = item.cat === 'stickers' || item.cat === 'formes' || item.cat === 'lignes';
        const stageW = isCompact ? 168 : 226;
        const stageH = isCompact ? 82 : 104;
        const w = Math.max(36, Number(item.w) || 160);
        const h = Math.max(24, Number(item.h) || 84);
        const fitScale = Math.min(1, (stageW - 22) / w, (stageH - 18) / h);
        const rot = Number(item.rot) || 0;
        return `
            <div class="npw-ins-vstage ${isCompact ? 'is-compact-stage' : 'is-module-stage'}">
                <div class="npw-ins-canva-mini" style="width:${w}px;height:${h}px;transform:scale(${fitScale.toFixed(3)}) rotate(${rot}deg);">
                    ${inner}
                </div>
            </div>`;
    }

    function openInsertStudioPopover(anchorBtn) {
        const wasOpen = anchorBtn.classList.contains('is-open');
        closeActivePopover();
        if (wasOpen) return;
        anchorBtn.classList.add('is-open');

        if (!['blocks', 'modules', 'stickies', 'shapes', 'stickers'].includes(state.insertTab)) {
            state.insertTab = 'blocks';
        }
        let searchQuery = '';

        const pop = global.document.createElement('div');
        pop.className = 'npw-insert-popover is-visual-studio';
        pop.onclick = (e) => e.stopPropagation();

        pop.innerHTML = `
            <div class="npw-ins-top">
                <div class="npw-ins-top-title">
                    <strong>❖ Formes, Structures &amp; Blocs</strong>
                    <span>Aperçu visuel exact — cliquez sur une structure pour la poser sur la feuille</span>
                </div>
                <div class="npw-ins-top-right">
                    <input type="search" class="npw-ins-search" id="npwInsSearchInp" placeholder="Rechercher un bloc, tableau, post-it, flèche…" autocomplete="off">
                    <button type="button" class="npw-ins-close" id="npwInsCloseBtn" title="Fermer">✕</button>
                </div>
            </div>
            <div class="npw-ins-head">
                <div class="npw-ins-tabs" id="npwInsTabsBar"></div>
            </div>
            <div class="npw-ins-body is-visual-grid" id="npwInsCardsHost"></div>
        `;

        const renderTabContent = () => {
            const canvaAll = (global.NotesStationery && Array.isArray(global.NotesStationery.CANVA_ELEMENTS))
                ? global.NotesStationery.CANVA_ELEMENTS
                : [];
            const q = searchQuery.trim().toLowerCase();

            const tabDefs = [
                { id: 'blocks', label: `Blocs de page (${EDITORIAL_BLOCKS.length})` },
                { id: 'modules', label: `Modules & Tableaux (${canvaAll.filter(x => x.cat === 'modules').length})` },
                { id: 'stickies', label: `Post-its & Tampons (${canvaAll.filter(x => x.cat === 'postit' || x.cat === 'badges').length})` },
                { id: 'shapes', label: `Formes & Flèches (${canvaAll.filter(x => x.cat === 'formes' || x.cat === 'lignes').length})` },
                { id: 'stickers', label: `Icônes (${canvaAll.filter(x => x.cat === 'stickers').length})` }
            ];

            const tabsBar = pop.querySelector('#npwInsTabsBar');
            if (tabsBar) {
                tabsBar.innerHTML = tabDefs.map(t =>
                    `<button type="button" class="npw-ins-tab ${state.insertTab === t.id ? 'is-active' : ''}" data-itab="${t.id}">${esc(t.label)}</button>`
                ).join('');
                tabsBar.querySelectorAll('[data-itab]').forEach(t => {
                    t.addEventListener('click', () => {
                        state.insertTab = t.getAttribute('data-itab');
                        renderTabContent();
                    });
                });
            }

            const host = pop.querySelector('#npwInsCardsHost');
            if (!host) return;
            host.classList.toggle('is-compact-cols', !q && (state.insertTab === 'shapes' || state.insertTab === 'stickers'));

            let cardsHtml = '';

            if (q) {
                const matchBlocks = EDITORIAL_BLOCKS.filter(b =>
                    (b.title + ' ' + b.sub).toLowerCase().includes(q)
                );
                const matchCanva = canvaAll.filter(it =>
                    (it.label + ' ' + it.cat + ' ' + (it.text || '') + ' ' + (it.kicker || '')).toLowerCase().includes(q)
                );
                cardsHtml =
                    matchBlocks.map(b => `
                        <button type="button" class="npw-ins-vcard" data-ins-block="${b.id}">
                            ${buildEditorialBlockPreviewHtml(b)}
                            <div class="npw-ins-vfoot">
                                <div class="npw-ins-vmeta"><strong>${esc(b.title)}</strong><span>${esc(b.sub)}</span></div>
                                <em class="npw-ins-vcta">+ Insérer</em>
                            </div>
                        </button>`).join('') +
                    matchCanva.map(it => `
                        <button type="button" class="npw-ins-vcard" data-ins-canva="${esc(it.id)}">
                            ${buildCanvaElementPreviewHtml(it)}
                            <div class="npw-ins-vfoot">
                                <div class="npw-ins-vmeta"><strong>${esc(it.label)}</strong><span>Libre &amp; déplaçable</span></div>
                                <em class="npw-ins-vcta">+ Poser</em>
                            </div>
                        </button>`).join('');
                if (!cardsHtml) {
                    cardsHtml = `<div class="npw-ins-empty">Aucun élément trouvé pour « ${esc(searchQuery)} ».</div>`;
                }
            } else if (state.insertTab === 'blocks') {
                cardsHtml = EDITORIAL_BLOCKS.map(b => `
                    <button type="button" class="npw-ins-vcard" data-ins-block="${b.id}">
                        ${buildEditorialBlockPreviewHtml(b)}
                        <div class="npw-ins-vfoot">
                            <div class="npw-ins-vmeta"><strong>${esc(b.title)}</strong><span>${esc(b.sub)}</span></div>
                            <em class="npw-ins-vcta">+ Insérer</em>
                        </div>
                    </button>
                `).join('');
            } else {
                const allowedCats = state.insertTab === 'shapes'
                    ? ['formes', 'lignes']
                    : (state.insertTab === 'stickies'
                        ? ['postit', 'badges']
                        : (state.insertTab === 'modules' ? ['modules'] : ['stickers']));
                const items = canvaAll.filter(it => allowedCats.includes(it.cat));
                cardsHtml = items.map(it => `
                    <button type="button" class="npw-ins-vcard" data-ins-canva="${esc(it.id)}">
                        ${buildCanvaElementPreviewHtml(it)}
                        <div class="npw-ins-vfoot">
                            <div class="npw-ins-vmeta"><strong>${esc(it.label)}</strong><span>Libre &amp; déplaçable</span></div>
                            <em class="npw-ins-vcta">+ Poser</em>
                        </div>
                    </button>
                `).join('');
            }

            host.innerHTML = cardsHtml;

            host.querySelectorAll('[data-ins-block]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const b = EDITORIAL_BLOCKS.find(x => x.id === btn.getAttribute('data-ins-block'));
                    closeActivePopover();
                    if (b) insertHtmlAtEditor(b.html);
                });
            });

            host.querySelectorAll('[data-ins-canva]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const cid = btn.getAttribute('data-ins-canva');
                    closeActivePopover();
                    ensureOpenSheetForInsert();
                    if (global.NotesStationery && typeof global.NotesStationery.addCanvaElement === 'function') {
                        global.NotesStationery.addCanvaElement(cid);
                    }
                });
            });
        };

        const closeBtn = pop.querySelector('#npwInsCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', closeActivePopover);

        const searchInp = pop.querySelector('#npwInsSearchInp');
        if (searchInp) {
            searchInp.addEventListener('input', () => {
                searchQuery = searchInp.value || '';
                renderTabContent();
            });
        }

        renderTabContent();
        state.activePopEl = pop;
        positionPopoverNear(pop, anchorBtn, false);
    }

    /* ======================================================================
       7. PONT DE TRANSFERT, FEUILLE A4 RÉELLE DANS WORKFLOW & MÀJ EN 1 CLIC
       ====================================================================== */
    function ensureLPStoreReady() {
        if (!global.LP || !global.LP.Store) return null;
        try { global.LP.Store.init(); } catch (e) { console.warn('[Notes->LP]', e); }
        return global.LP.Store;
    }

    function captureLivePageValues(page) {
        if (!page) return null;
        const active = getActivePage();
        if (active && String(active.id) === String(page.id) && global.document) {
            const ed = global.document.getElementById('noteEditor');
            const ti = global.document.getElementById('notePageTitle');
            if (ed && ed.style.display !== 'none' && ed.dataset.nbCoverHidden !== '1') page.content = ed.innerHTML;
            if (ti && ti.value !== undefined && ti.offsetParent !== null) page.title = ti.value;
            if (global.NotesStationery && typeof global.NotesStationery.syncActiveNotebookSubpage === 'function') {
                global.NotesStationery.syncActiveNotebookSubpage(page);
            }
        }
        return page;
    }

    function buildNoteSheetSnapshot(page) {
        captureLivePageValues(page);
        let contentSrc = String(page.content || '');
        let elSrc = Array.isArray(page.elements) ? page.elements : [];
        let stSrc = Array.isArray(page.drawStrokes) ? page.drawStrokes : [];
        let sheetCol = page.sheetColor || null;

        if (page.notebook && Array.isArray(page.notebook.pages) && page.notebook.pages.length > 0) {
            const idx = Number(page.notebook.currentIndex) || 0;
            const targetSub = (idx >= 1 && idx <= page.notebook.pages.length)
                ? page.notebook.pages[idx - 1]
                : (page.notebook.pages.find(sp => (sp.content && sp.content.trim()) || (sp.elements && sp.elements.length) || (sp.drawStrokes && sp.drawStrokes.length)) || page.notebook.pages[0]);
            if (targetSub) {
                contentSrc = String(targetSub.content || '');
                elSrc = Array.isArray(targetSub.elements) ? targetSub.elements : [];
                stSrc = Array.isArray(targetSub.drawStrokes) ? targetSub.drawStrokes : [];
                if (targetSub.sheetColor) sheetCol = targetSub.sheetColor;
            }
        }

        return {
            title: page.title || 'Feuille sans titre',
            folder: page.folder || '📝 Notes',
            paperStyle: page.paperStyle || 'blank',
            sheetColor: sheetCol,
            orientation: page.orientation === 'landscape' ? 'landscape' : 'portrait',
            handwriting: !!page.handwriting,
            penStyle: page.penStyle || 'gel',
            penNib: page.penNib || 'medium',
            inkColor: page.inkColor || '#22305a',
            content: contentSrc,
            elements: JSON.parse(JSON.stringify(elSrc)),
            drawStrokes: JSON.parse(JSON.stringify(stSrc)),
            updatedAt: page.updatedAt || new Date().toISOString()
        };
    }

    function computePageSignature(page) {
        if (!page) return '';
        const snap = buildNoteSheetSnapshot(page);
        return JSON.stringify([
            snap.title,
            snap.paperStyle,
            snap.sheetColor,
            snap.orientation,
            snap.handwriting,
            snap.penStyle,
            snap.penNib,
            snap.inkColor,
            snap.content,
            snap.elements,
            snap.drawStrokes
        ]);
    }

    function getActiveValidWorkflowLinks(page) {
        if (!page || !Array.isArray(page.linkedProjects) || !page.linkedProjects.length) return [];
        const store = ensureLPStoreReady();
        if (!store) return page.linkedProjects.slice();
        return page.linkedProjects.filter(lnk => {
            if (!lnk || !lnk.projectId) return false;
            const proj = store.get(lnk.projectId);
            if (!proj || !proj.graph || !Array.isArray(proj.graph.nodes)) return false;
            if (!lnk.nodeId) return true;
            return proj.graph.nodes.some(n => String(n.id) === String(lnk.nodeId));
        });
    }

    function getPageWorkflowSyncStatus(page) {
        if (!page) return { state: 'none', links: [] };
        const validLinks = getActiveValidWorkflowLinks(page);
        if (!validLinks.length) return { state: 'none', links: [] };
        const sigNow = computePageSignature(page);
        const isDirty = validLinks.some(l => !l.syncedSig || l.syncedSig !== sigNow);
        return { state: isDirty ? 'dirty' : 'synced', links: validLinks, sigNow };
    }

    function refreshWorkflowSyncButton() {
        const btn = global.document && global.document.getElementById('npwBtnTransferWf');
        const lbl = global.document && global.document.getElementById('npwBtnTransferWfLbl');
        if (!btn || !lbl) return;
        const page = getActivePage();
        const st = getPageWorkflowSyncStatus(page);

        btn.classList.remove('is-workflow-dirty', 'is-workflow-synced');
        if (st.state === 'dirty') {
            btn.classList.add('is-workflow-dirty');
            lbl.textContent = '↻ MàJ Workflow';
            const names = st.links.map(l => l.projectTitle || 'Workflow').join(', ');
            btn.title = `Feuille modifiée — cliquer pour mettre à jour dans : ${names}`;
        } else if (st.state === 'synced') {
            btn.classList.add('is-workflow-synced');
            lbl.textContent = '✓ Workflow';
            const names = st.links.map(l => l.projectTitle || 'Workflow').join(', ');
            btn.title = `Synchronisée dans : ${names} (cliquer pour transférer dans un autre workflow)`;
        } else {
            lbl.textContent = '+ Workflow';
            btn.title = 'Ajouter cette feuille telle quelle dans un Projet / Workflow';
        }
    }

    function syncPageToLinkedWorkflows(page) {
        if (!page) return 0;
        const store = ensureLPStoreReady();
        if (!store) return 0;
        const validLinks = getActiveValidWorkflowLinks(page);
        if (!validLinks.length) return 0;

        const snap = buildNoteSheetSnapshot(page);
        const parsed = htmlToCleanTextAndChecklist(snap.content);
        const sigNow = computePageSignature(page);
        let updatedCount = 0;

        validLinks.forEach(lnk => {
            const proj = store.get(lnk.projectId);
            if (!proj || !proj.graph || !Array.isArray(proj.graph.nodes)) return;
            const targetNode = proj.graph.nodes.find(n =>
                (lnk.nodeId && String(n.id) === String(lnk.nodeId)) ||
                (n.data && String(n.data.sourceNoteId) === String(page.id))
            );
            if (!targetNode) return;

            const isLand = snap.orientation === 'landscape';
            const wasLand = targetNode.data && targetNode.data.noteSnapshot && targetNode.data.noteSnapshot.orientation === 'landscape';
            const patch = {
                title: snap.title,
                note: parsed.cleanText.slice(0, 2400),
                data: {
                    isNoteSheet: targetNode.type === 'note' ? true : !!(targetNode.data && targetNode.data.isNoteSheet),
                    sourceNoteId: page.id,
                    tag: (snap.folder || 'Notes').replace(/^[^\wÀ-ÿ]+\s*/, '') || 'Feuille',
                    noteSnapshot: snap
                }
            };
            if (targetNode.type !== 'note') {
                patch.checklist = parsed.checklist;
            }
            if (targetNode.data && targetNode.data.isNoteSheet && isLand !== wasLand) {
                patch.w = isLand ? 460 : 340;
                patch.h = isLand ? 385 : 510;
            }

            store.updateNode(proj.id, targetNode.id, patch, { label: 'Mise à jour depuis Notes', reason: 'note-sync' });
            lnk.nodeId = targetNode.id;
            lnk.projectTitle = proj.title;
            lnk.syncedAt = new Date().toISOString();
            lnk.syncedSig = sigNow;
            updatedCount++;
        });

        page.linkedProjects = validLinks;
        saveNotesNow();
        renderExplorer();
        refreshWorkflowSyncButton();
        if (updatedCount > 0) {
            notify(`« ${snap.title} » mise à jour dans ${updatedCount} workflow${updatedCount > 1 ? 's' : ''} !`);
        }
        return updatedCount;
    }

    function openSourceNoteForEdit(sourceNoteId, projectId, nodeId) {
        const notes = ensureNotesSchema();
        const page = notes.pages.find(p => String(p.id) === String(sourceNoteId));
        if (!page) {
            notify('Cette feuille source n’existe plus dans Notes.', 'warning');
            return;
        }
        const store = ensureLPStoreReady();
        const proj = (store && projectId) ? store.get(projectId) : null;
        if (proj) {
            if (!Array.isArray(page.linkedProjects)) page.linkedProjects = [];
            const existing = page.linkedProjects.find(l => String(l.projectId) === String(proj.id) && (!nodeId || String(l.nodeId) === String(nodeId)));
            if (!existing) {
                page.linkedProjects.push({
                    projectId: proj.id,
                    projectTitle: proj.title,
                    nodeId: nodeId || null,
                    syncedAt: new Date().toISOString(),
                    syncedSig: computePageSignature(page)
                });
                saveNotesNow();
            } else if (!existing.syncedSig) {
                existing.syncedSig = computePageSignature(page);
                saveNotesNow();
            }
        }

        if (typeof global.switchTab === 'function') {
            global.switchTab('tab-notes', true);
        }
        if (typeof global.openNotePage === 'function') {
            global.openNotePage(page.id);
        }
        setTimeout(() => {
            syncDocRibbonLocationSelect();
            refreshWorkflowSyncButton();
            const ed = global.document && global.document.getElementById('noteEditor');
            if (ed) ed.focus();
        }, 60);
    }

    function sanitizeSheetHtml(html) {
        return String(html || '')
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
            .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    }

    function fallbackStrokeSvg(st) {
        if (!st) return '';
        const col = esc(st.color || '#1d4ed8');
        const w = Number(st.width) || 2.5;
        const op = st.opacity != null ? Number(st.opacity) : 0.94;
        const cap = esc(st.cap || 'round');
        const dash = st.dashed ? ` stroke-dasharray="${Math.max(4, Math.round(w * 2.2))} ${Math.max(4, Math.round(w * 1.8))}"` : '';
        if (st.kind === 'line' && st.x1 != null) {
            return `<line x1="${st.x1}" y1="${st.y1}" x2="${st.x2}" y2="${st.y2}" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="${cap}"${dash}/>`;
        }
        if (st.kind === 'rect' && st.x1 != null) {
            return `<rect x="${Math.min(st.x1, st.x2)}" y="${Math.min(st.y1, st.y2)}" width="${Math.max(2, Math.abs(st.x2 - st.x1))}" height="${Math.max(2, Math.abs(st.y2 - st.y1))}" rx="3" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}"${dash}/>`;
        }
        if (st.kind === 'ellipse' && st.x1 != null) {
            return `<ellipse cx="${((st.x1 + st.x2) / 2).toFixed(1)}" cy="${((st.y1 + st.y2) / 2).toFixed(1)}" rx="${Math.max(2, Math.abs(st.x2 - st.x1) / 2).toFixed(1)}" ry="${Math.max(2, Math.abs(st.y2 - st.y1) / 2).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}"${dash}/>`;
        }
        const pts = st.pts || [];
        if (pts.length < 2) return '';
        const d = 'M' + pts.map(p => `${p[0]},${p[1]}`).join(' L');
        return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="${cap}" stroke-linejoin="round"${dash}/>`;
    }

    function renderWorkflowSheetBody(node) {
        const d = (node && node.data) || {};
        let snap = d.noteSnapshot || null;
        if (!snap && d.sourceNoteId) {
            const notes = ensureNotesSchema();
            const livePg = notes.pages.find(p => String(p.id) === String(d.sourceNoteId));
            if (livePg) snap = buildNoteSheetSnapshot(livePg);
        }
        if (!snap) {
            snap = { title: (node && node.title) || 'Feuille', paperStyle: 'blank', orientation: 'portrait', content: esc((node && node.note) || ''), elements: [], drawStrokes: [] };
        }

        const paperId = snap.paperStyle || 'blank';
        const isPhysical = paperId !== 'blank';
        const isLandscape = snap.orientation === 'landscape';
        const baseW = isLandscape ? 1123 : 794;
        const baseH = isLandscape ? 794 : 1123;
        const penStyle = snap.penStyle || 'gel';
        const penNib = snap.penNib || 'medium';
        const ink = snap.inkColor || '#22305a';
        const customBg = snap.sheetColor || (paperId === 'blank' ? '#F4E799' : '');

        const chromeHtml = (isPhysical && global.NotesStationery && typeof global.NotesStationery.buildSheetChromeHtml === 'function')
            ? global.NotesStationery.buildSheetChromeHtml(paperId)
            : '';

        const elementsHtml = (Array.isArray(snap.elements) ? snap.elements : []).map((el, idx) => {
            const inner = (global.NotesStationery && typeof global.NotesStationery.renderElementInnerHtml === 'function')
                ? global.NotesStationery.renderElementInnerHtml(el)
                : '';
            const rot = Number(el.rot) || 0;
            const op = el.opacity != null ? Number(el.opacity) : 1;
            const z = el.z != null ? Number(el.z) : (10 + idx);
            return `<div class="nc-el lp-ns-el" style="left:${Math.round(el.x || 0)}px;top:${Math.round(el.y || 0)}px;width:${Math.round(el.w || 120)}px;height:${Math.round(el.h || 80)}px;transform:rotate(${rot}deg);opacity:${op};z-index:${z};"><div class="nc-el-inner">${inner}</div></div>`;
        }).join('');

        const strokeFn = (global.NotesDrawStudio && typeof global.NotesDrawStudio.renderSingleStrokeSvg === 'function')
            ? global.NotesDrawStudio.renderSingleStrokeSvg
            : fallbackStrokeSvg;
        const strokesHtml = (Array.isArray(snap.drawStrokes) ? snap.drawStrokes : []).map(strokeFn).join('');

        const stageCls = [
            'lp-ns-stage',
            'paper-' + paperId,
            isPhysical ? 'is-physical-sheet' : 'is-blank-sheet',
            snap.handwriting ? 'is-handwriting' : '',
            'pen-' + penStyle,
            'nib-' + penNib,
            isLandscape ? 'is-landscape' : 'is-portrait'
        ].filter(Boolean).join(' ');

        const safeContent = sanitizeSheetHtml(snap.content);

        return `
            <div class="lp-ns-viewport ${isLandscape ? 'is-landscape' : 'is-portrait'}" style="--ns-base-w:${baseW};--ns-base-h:${baseH};">
                <div class="${stageCls}" style="--note-ink-color:${esc(ink)};width:${baseW}px;height:${baseH}px;">
                    <div class="lp-ns-frame" ${customBg ? `style="background-color:${esc(customBg)} !important;"` : ''}>
                        <div class="notes-sheet-chrome">${chromeHtml}</div>
                        <div class="lp-ns-editor">${safeContent || '<p style="opacity:0.42;font-style:italic;">Feuille prête à être complétée…</p>'}</div>
                        <div class="lp-ns-elements">${elementsHtml}</div>
                        <svg class="lp-ns-draw-svg" viewBox="0 0 ${baseW} ${baseH}" preserveAspectRatio="none">${strokesHtml}</svg>
                    </div>
                </div>
                <div class="lp-ns-hover-hint">Double-cliquer pour modifier dans Notes</div>
            </div>
        `;
    }

    function htmlToCleanTextAndChecklist(html) {
        const tmp = global.document.createElement('div');
        tmp.innerHTML = String(html || '');

        const checklist = [];
        // Extraire les cases à cocher et les items de liste comme sous-tâches actionnables
        tmp.querySelectorAll('label, li').forEach(node => {
            const chk = node.querySelector ? node.querySelector('input[type="checkbox"]') : null;
            if (chk || node.tagName === 'LI') {
                const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
                if (txt && txt.length <= 160 && checklist.length < 15) {
                    checklist.push({ text: txt, done: !!(chk && chk.checked) });
                }
            }
        });

        // Texte propre lisible avec sauts de ligne conservés
        tmp.querySelectorAll('br, p, div, tr, li, h1, h2, h3').forEach(el => {
            el.insertAdjacentText('afterend', '\n');
        });
        const cleanText = (tmp.textContent || '')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        return { cleanText, checklist };
    }

    function navigateToProjectWorkflow(projectId) {
        const store = ensureLPStoreReady();
        if (store && projectId) {
            store.setActive(projectId);
            store.setPref('view', 'canvas');
        }
        if (typeof global.switchTab === 'function') {
            global.switchTab('tab-projects', true);
        }
    }

    function openWorkflowTransferModal(opts) {
        closeActivePopover();
        closeActiveModal();
        const o = opts || {};
        const notes = ensureNotesSchema();
        const store = ensureLPStoreReady();
        const projects = store ? store.all() : [];
        const activeProjId = store ? store.getActiveId() : null;

        // Pré-sélection intelligente des feuilles demandées
        const selectedIds = new Set();
        if (Array.isArray(o.pageIds)) {
            o.pageIds.forEach(id => selectedIds.add(String(id)));
        } else if (o.folderId) {
            notes.pages.filter(p => p.subFolderId === o.folderId).forEach(p => selectedIds.add(String(p.id)));
        } else {
            const cur = getActivePage();
            if (cur) selectedIds.add(String(cur.id));
        }

        let targetMode = projects.length > 0 ? 'existing' : 'new'; // 'existing' | 'new'
        let chosenProjectId = (activeProjId && projects.some(p => String(p.id) === String(activeProjId)))
            ? activeProjId
            : (projects[0] ? projects[0].id : null);
        let cardKind = 'sheet'; // 'sheet' (Feuille A4 réelle telle quelle) | 'chain' (Feuilles chaînées) | 'action' (Étape checklist)
        let anchorNodeId = '';
        let treeSearch = '';
        let newProjTitle = o.folderId ? (notes.subFolders.find(f => f.id === o.folderId)?.name || 'Nouveau Projet') : 'Mon Nouveau Projet';
        let newProjPillar = 'carriere';

        const wrap = global.document.createElement('div');
        wrap.className = 'npw-modal-backdrop';

        const renderModalInner = () => {
            const chosenProj = projects.find(p => String(p.id) === String(chosenProjectId)) || null;
            const anchorNodes = (chosenProj && chosenProj.graph && Array.isArray(chosenProj.graph.nodes))
                ? chosenProj.graph.nodes
                : [];

            // Construction de l'arbre à cocher (Catégories -> Dossiers -> Feuilles)
            let treeHtml = '';
            getAllCategories(notes).forEach(cat => {
                const catFolders = notes.subFolders.filter(sf => sf.category === cat.id);
                const catPages = notes.pages.filter(p => p.folder === cat.id && (!treeSearch || (p.title || '').toLowerCase().includes(treeSearch)));
                if (catFolders.length === 0 && catPages.length === 0) return;

                let catInner = '';
                catFolders.forEach(sf => {
                    const sfPages = catPages.filter(p => p.subFolderId === sf.id);
                    if (treeSearch && sfPages.length === 0 && !(sf.name || '').toLowerCase().includes(treeSearch)) return;
                    const allChecked = sfPages.length > 0 && sfPages.every(p => selectedIds.has(String(p.id)));
                    catInner += `
                        <label class="npw-wf-chk-row is-folder">
                            <input type="checkbox" data-chk-folder="${esc(sf.id)}" ${allChecked ? 'checked' : ''} ${sfPages.length === 0 ? 'disabled' : ''}>
                            <span>📁 ${esc(sf.name)} <small style="color:#64748b;">(${sfPages.length})</small></span>
                        </label>
                    `;
                    sfPages.forEach(p => {
                        catInner += `
                            <label class="npw-wf-chk-row is-subpage">
                                <input type="checkbox" data-chk-page="${esc(p.id)}" ${selectedIds.has(String(p.id)) ? 'checked' : ''}>
                                <span>${getPagePaperBadge(p)} ${esc(p.title || 'Sans titre')}</span>
                            </label>
                        `;
                    });
                });

                catPages.filter(p => !p.subFolderId).forEach(p => {
                    catInner += `
                        <label class="npw-wf-chk-row">
                            <input type="checkbox" data-chk-page="${esc(p.id)}" ${selectedIds.has(String(p.id)) ? 'checked' : ''}>
                            <span>${getPagePaperBadge(p)} ${esc(p.title || 'Sans titre')}</span>
                        </label>
                    `;
                });

                if (catInner) {
                    treeHtml += `<div><div class="npw-wf-cat-lbl"><span>${esc(cat.id)}</span></div>${catInner}</div>`;
                }
            });

            if (!treeHtml) {
                treeHtml = `<div style="padding:24px 12px;text-align:center;color:#64748b;font-size:0.78rem;">Aucune feuille trouvée. Créez d’abord une feuille dans Notes.</div>`;
            }

            // Tri des projets : le workflow actuellement ouvert en premier !
            const orderedProjects = projects.slice().sort((a, b) => {
                const aOpen = String(a.id) === String(activeProjId);
                const bOpen = String(b.id) === String(activeProjId);
                if (aOpen !== bOpen) return aOpen ? -1 : 1;
                return 0;
            });

            const projectsHtml = orderedProjects.map(p => {
                const isOpenNow = String(p.id) === String(activeProjId);
                const isSel = targetMode === 'existing' && String(p.id) === String(chosenProjectId);
                const nCount = (p.graph && p.graph.nodes) ? p.graph.nodes.length : 0;
                return `
                    <div class="npw-proj-card ${isSel ? 'is-selected' : ''}" data-pick-proj="${esc(p.id)}">
                        <div class="npw-proj-left">
                            <span class="npw-proj-ico" style="border:1px solid ${esc(p.color || '#3b82f6')}55;">${esc(p.icon || '🚀')}</span>
                            <div class="npw-proj-meta">
                                <div class="npw-proj-title">
                                    <span>${esc(p.title)}</span>
                                    ${isOpenNow ? '<span class="npw-open-pill">● Workflow ouvert</span>' : ''}
                                </div>
                                <div class="npw-proj-sub">${esc(p.pillarLabel || 'Projet')} · ${nCount} carte${nCount > 1 ? 's' : ''} · ${Math.round(p.progress || 0)} %</div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            wrap.innerHTML = `
                <div class="npw-dialog" onclick="event.stopPropagation()">
                    <div class="npw-dlg-head">
                        <div class="npw-dlg-head-title">
                            <h3>⇄ Transférer vers Projets de Vie &amp; Workflows</h3>
                            <p>Sélectionnez vos feuilles ou dossiers, puis choisissez dans quel projet / workflow les intégrer.</p>
                        </div>
                        <button type="button" class="npw-dlg-close" id="npwWfClose">&times;</button>
                    </div>

                    <div class="npw-wf-grid">
                        <!-- COLONNE 1 : SÉLECTION DES FEUILLES & DOSSIERS -->
                        <div class="npw-wf-col">
                            <div class="npw-wf-step-hdr">
                                <span class="npw-wf-step-title">1. Feuilles &amp; Dossiers (${selectedIds.size} sélectionnée${selectedIds.size > 1 ? 's' : ''})</span>
                                <div style="display:flex;gap:6px;">
                                    <button type="button" class="npw-tf-btn" id="npwWfSelAll">Tout</button>
                                    <button type="button" class="npw-tf-btn" id="npwWfSelNone">Aucun</button>
                                </div>
                            </div>
                            <input type="text" id="npwWfSearch" class="form-control" value="${esc(treeSearch)}" placeholder="Filtrer les feuilles..." style="background:#080b12 !important;border:1px solid rgba(255,255,255,0.1) !important;color:#fff !important;padding:6px 10px;border-radius:6px;font-size:0.76rem;">
                            <div class="npw-wf-tree">${treeHtml}</div>
                        </div>

                        <!-- COLONNE 2 : NAVIGATION & CHOIX DU PROJET / WORKFLOW CIBLE -->
                        <div class="npw-wf-col">
                            <div class="npw-wf-step-hdr">
                                <span class="npw-wf-step-title">2. Destination dans Projets de Vie &amp; Workflows</span>
                                <button type="button" class="npw-tf-btn ${targetMode === 'new' ? 'is-active' : ''}" id="npwWfToggleNew" style="${targetMode === 'new' ? 'background:#2563eb;color:#fff;' : ''}">
                                    ${targetMode === 'new' ? '← Choisir un projet existant' : '+ Nouveau Projet & Workflow'}
                                </button>
                            </div>

                            ${targetMode === 'existing' && orderedProjects.length > 0 ? `
                                <div class="npw-proj-list">${projectsHtml}</div>
                                <div>
                                    <label style="font-size:0.71rem;font-weight:700;color:#94a3b8;display:block;margin-bottom:4px;">Emplacement dans le canvas « ${esc(chosenProj ? chosenProj.title : '')} »</label>
                                    <select id="npwWfAnchorSel" class="form-control" style="width:100%;background:#080b12 !important;border:1px solid rgba(255,255,255,0.12) !important;color:#fff !important;padding:7px 10px;border-radius:7px;font-size:0.77rem;">
                                        <option value="" ${anchorNodeId === '' ? 'selected' : ''}>✦ Placement libre structuré sur la carte du workflow</option>
                                        ${anchorNodes.map(n => `<option value="${esc(n.id)}" ${String(anchorNodeId) === String(n.id) ? 'selected' : ''}>↳ Relier à la suite de : ${esc(n.title || n.type)}</option>`).join('')}
                                    </select>
                                </div>
                            ` : `
                                <div style="padding:12px;border-radius:9px;background:#131a2a;border:1px solid rgba(96,165,250,0.35);display:flex;flex-direction:column;gap:10px;">
                                    <div style="font-size:0.76rem;font-weight:700;color:#93c5fd;">🚀 Créer un nouveau Projet de Vie &amp; Workflow</div>
                                    <input type="text" id="npwNewProjTitle" class="form-control" value="${esc(newProjTitle)}" placeholder="Titre du nouveau projet..." style="background:#080b12 !important;border:1px solid rgba(255,255,255,0.14) !important;color:#fff !important;padding:8px 10px;border-radius:6px;font-size:0.82rem;">
                                    <select id="npwNewProjPillar" class="form-control" style="background:#080b12 !important;border:1px solid rgba(255,255,255,0.14) !important;color:#fff !important;padding:7px 10px;border-radius:6px;font-size:0.78rem;">
                                        <option value="carriere" ${newProjPillar === 'carriere' ? 'selected' : ''}>💼 Carrière &amp; Business</option>
                                        <option value="finance" ${newProjPillar === 'finance' ? 'selected' : ''}>💰 Finances &amp; Patrimoine</option>
                                        <option value="sante" ${newProjPillar === 'sante' ? 'selected' : ''}>🫀 Santé &amp; Énergie</option>
                                        <option value="croissance" ${newProjPillar === 'croissance' ? 'selected' : ''}>🧠 Apprentissage &amp; Compétences</option>
                                        <option value="creation" ${newProjPillar === 'creation' ? 'selected' : ''}>🎨 Création &amp; Projets</option>
                                    </select>
                                </div>
                            `}

                            <div style="margin-top:4px;">
                                <span class="npw-wf-step-title" style="display:block;margin-bottom:6px;">3. Format intégré dans le Workflow</span>
                                <div class="npw-mode-cards">
                                    <button type="button" class="npw-mode-card ${cardKind === 'sheet' ? 'is-selected' : ''}" data-mkind="sheet">
                                        <strong>📄 Feuille réelle</strong>
                                        <span>Feuille A4 telle quelle (papier, schémas, écriture)</span>
                                    </button>
                                    <button type="button" class="npw-mode-card ${cardKind === 'chain' ? 'is-selected' : ''}" data-mkind="chain">
                                        <strong>🔗 Feuilles chaînées</strong>
                                        <span>Feuilles réelles reliées 1 → 2 → 3</span>
                                    </button>
                                    <button type="button" class="npw-mode-card ${cardKind === 'action' ? 'is-selected' : ''}" data-mkind="action">
                                        <strong>⚡ Étape d’Action</strong>
                                        <span>Carte exécutable + checklist extraite</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="npw-dlg-foot">
                        <span style="font-size:0.74rem;color:#94a3b8;">
                            ${selectedIds.size > 0 ? `Prêt à transférer <strong>${selectedIds.size}</strong> feuille${selectedIds.size > 1 ? 's' : ''}` : 'Cochez au moins une feuille à gauche'}
                        </span>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="npw-btn" id="npwWfCancel">Annuler</button>
                            <button type="button" class="npw-btn" id="npwWfSendStay" ${selectedIds.size === 0 ? 'disabled style="opacity:0.45;"' : ''}>Transférer (rester ici)</button>
                            <button type="button" class="npw-btn is-primary" id="npwWfSendGo" ${selectedIds.size === 0 ? 'disabled style="opacity:0.45;"' : ''}>Transférer &amp; Ouvrir le Workflow →</button>
                        </div>
                    </div>
                </div>
            `;

            wrap.querySelector('#npwWfClose').onclick = closeActiveModal;
            wrap.querySelector('#npwWfCancel').onclick = closeActiveModal;

            const sInp = wrap.querySelector('#npwWfSearch');
            if (sInp) {
                sInp.addEventListener('input', () => {
                    treeSearch = sInp.value.trim().toLowerCase();
                    renderModalInner();
                    const again = wrap.querySelector('#npwWfSearch');
                    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
                });
            }

            wrap.querySelector('#npwWfSelAll').onclick = () => {
                notes.pages.forEach(p => selectedIds.add(String(p.id)));
                renderModalInner();
            };
            wrap.querySelector('#npwWfSelNone').onclick = () => {
                selectedIds.clear();
                renderModalInner();
            };

            wrap.querySelectorAll('[data-chk-page]').forEach(chk => {
                chk.addEventListener('change', () => {
                    const id = chk.getAttribute('data-chk-page');
                    if (chk.checked) selectedIds.add(id);
                    else selectedIds.delete(id);
                    renderModalInner();
                });
            });

            wrap.querySelectorAll('[data-chk-folder]').forEach(chk => {
                chk.addEventListener('change', () => {
                    const fid = chk.getAttribute('data-chk-folder');
                    notes.pages.filter(p => p.subFolderId === fid).forEach(p => {
                        if (chk.checked) selectedIds.add(String(p.id));
                        else selectedIds.delete(String(p.id));
                    });
                    renderModalInner();
                });
            });

            const toggleNewBtn = wrap.querySelector('#npwWfToggleNew');
            if (toggleNewBtn) {
                toggleNewBtn.onclick = () => {
                    if (projects.length === 0) return;
                    targetMode = targetMode === 'new' ? 'existing' : 'new';
                    renderModalInner();
                };
            }

            wrap.querySelectorAll('[data-pick-proj]').forEach(card => {
                card.addEventListener('click', () => {
                    chosenProjectId = card.getAttribute('data-pick-proj');
                    anchorNodeId = '';
                    renderModalInner();
                });
            });

            const anchorSel = wrap.querySelector('#npwWfAnchorSel');
            if (anchorSel) {
                anchorSel.addEventListener('change', () => { anchorNodeId = anchorSel.value; });
            }

            const npTitle = wrap.querySelector('#npwNewProjTitle');
            if (npTitle) npTitle.addEventListener('input', () => { newProjTitle = npTitle.value; });
            const npPil = wrap.querySelector('#npwNewProjPillar');
            if (npPil) npPil.addEventListener('change', () => { newProjPillar = npPil.value; });

            wrap.querySelectorAll('[data-mkind]').forEach(btn => {
                btn.addEventListener('click', () => {
                    cardKind = btn.getAttribute('data-mkind');
                    renderModalInner();
                });
            });

            const executeTransfer = (openAfter) => {
                if (selectedIds.size === 0 || !store) return;
                const pagesToTransfer = notes.pages.filter(p => selectedIds.has(String(p.id)));
                if (!pagesToTransfer.length) return;

                let destProject = null;
                if (targetMode === 'new' || projects.length === 0) {
                    destProject = store.createProject({
                        title: (newProjTitle || '').trim() || pagesToTransfer[0].title || 'Projet issu des Notes',
                        pillar: newProjPillar || 'carriere',
                        objective: `Exécuter les ${pagesToTransfer.length} feuille(s) transférées depuis Notes`,
                        icon: '📋'
                    });
                    if (destProject && destProject.graph && destProject.graph.nodes[0]) {
                        anchorNodeId = destProject.graph.nodes[0].id;
                    }
                } else {
                    destProject = store.get(chosenProjectId);
                }

                if (!destProject) return;

                const spot = store._freeSpot(destProject);
                let prevNodeId = anchorNodeId || null;

                pagesToTransfer.forEach((pg, idx) => {
                    const snap = buildNoteSheetSnapshot(pg);
                    const parsed = htmlToCleanTextAndChecklist(snap.content);
                    const isSheetMode = cardKind === 'sheet' || cardKind === 'chain';
                    const nodeType = isSheetMode ? 'note' : 'action';
                    const isLand = snap.orientation === 'landscape';
                    const nodeW = isSheetMode ? (isLand ? 460 : 340) : 340;
                    const nodeH = isSheetMode ? (isLand ? 385 : 510) : null;
                    const gapX = nodeW + 64;
                    const gapY = (nodeH || 210) + 60;
                    const posX = cardKind === 'chain' ? (spot.x + idx * gapX) : (spot.x + (idx % 2) * gapX);
                    const posY = cardKind === 'chain' ? spot.y : (spot.y + Math.floor(idx / 2) * gapY);

                    const nodePartial = {
                        type: nodeType,
                        title: snap.title || ('Feuille ' + (idx + 1)),
                        note: parsed.cleanText.slice(0, 2400),
                        checklist: isSheetMode ? [] : parsed.checklist,
                        x: posX,
                        y: posY,
                        w: nodeW,
                        data: isSheetMode
                            ? {
                                isNoteSheet: true,
                                sourceNoteId: pg.id,
                                tag: (snap.folder || 'Notes').replace(/^[^\wÀ-ÿ]+\s*/, '') || 'Feuille',
                                noteSnapshot: snap
                            }
                            : { sourceNoteId: pg.id, noteSnapshot: snap }
                    };
                    if (nodeH) nodePartial.h = nodeH;

                    const connectOpts = prevNodeId
                        ? (cardKind === 'chain'
                            ? { connectFrom: prevNodeId, connectPort: 'right', connectToPort: 'left' }
                            : { connectFrom: prevNodeId, connectPort: 'bottom', connectToPort: 'top' })
                        : {};

                    const createdNode = store.addNode(destProject.id, nodePartial, connectOpts);

                    if (createdNode && (cardKind === 'chain' || (targetMode === 'new' && idx === 0))) {
                        prevNodeId = createdNode.id;
                    }

                    const sigNow = computePageSignature(pg);
                    if (!Array.isArray(pg.linkedProjects)) pg.linkedProjects = [];
                    pg.linkedProjects = pg.linkedProjects.filter(l => !(String(l.projectId) === String(destProject.id) && (!createdNode || String(l.nodeId) === String(createdNode.id))));
                    pg.linkedProjects.push({
                        projectId: destProject.id,
                        projectTitle: destProject.title,
                        nodeId: createdNode ? createdNode.id : null,
                        syncedAt: new Date().toISOString(),
                        syncedSig: sigNow
                    });
                });

                saveNotesNow();
                closeActiveModal();
                renderExplorer();
                refreshWorkflowSyncButton();
                notify(`${pagesToTransfer.length} feuille${pagesToTransfer.length > 1 ? 's' : ''} intégrée${pagesToTransfer.length > 1 ? 's' : ''} dans « ${destProject.title} »`);

                if (openAfter) {
                    navigateToProjectWorkflow(destProject.id);
                }
            };

            const btnStay = wrap.querySelector('#npwWfSendStay');
            const btnGo = wrap.querySelector('#npwWfSendGo');
            if (btnStay) btnStay.onclick = () => executeTransfer(false);
            if (btnGo) btnGo.onclick = () => executeTransfer(true);
        };

        wrap.addEventListener('click', closeActiveModal);
        renderModalInner();
        state.activeModalEl = wrap;
        global.document.body.appendChild(wrap);
    }

    /* ======================================================================
       8. MENU RAPIDE "/" DANS L'ÉDITEUR & BRANCHEMENT SUR APP.JS
       ====================================================================== */
    function bindSlashQuickInsert() {
        const ed = global.document && global.document.getElementById('noteEditor');
        if (!ed || ed.dataset.npwSlash === '1') return;
        ed.dataset.npwSlash = '1';

        ed.addEventListener('keyup', (e) => {
            if (e.key !== '/') return;
            const sel = global.getSelection ? global.getSelection() : null;
            if (!sel || !sel.rangeCount) return;
            const node = sel.anchorNode;
            const txt = node && node.textContent ? node.textContent.trim() : '';
            if (txt !== '/') return;

            const rect = sel.getRangeAt(0).getBoundingClientRect();
            closeActivePopover();
            const pop = global.document.createElement('div');
            pop.className = 'npw-popover-menu';
            pop.innerHTML = `
                <div class="npw-pop-kicker">Insertion rapide (/)</div>
                <button type="button" class="npw-pop-item" data-sl="table"><span class="npw-pop-ico">⊞</span><span class="npw-pop-copy"><strong>Tableau 3×3</strong><span>Grille structurée éditable</span></span></button>
                <button type="button" class="npw-pop-item" data-sl="todo"><span class="npw-pop-ico">☑</span><span class="npw-pop-copy"><strong>Checklist</strong><span>Cases à cocher</span></span></button>
                <button type="button" class="npw-pop-item" data-sl="callout"><span class="npw-pop-ico">💡</span><span class="npw-pop-copy"><strong>Encart Idée clé</strong><span>Bloc mis en valeur</span></span></button>
                <button type="button" class="npw-pop-item" data-sl="cols"><span class="npw-pop-ico">◫</span><span class="npw-pop-copy"><strong>2 Colonnes</strong><span>Côte à côte</span></span></button>
                <button type="button" class="npw-pop-item" data-sl="kpi"><span class="npw-pop-ico">📊</span><span class="npw-pop-copy"><strong>Bandeau 3 KPI</strong><span>Objectifs chiffrés</span></span></button>
            `;
            pop.querySelectorAll('[data-sl]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const kind = btn.getAttribute('data-sl');
                    closeActivePopover();
                    if (node && node.nodeType === 3 && node.textContent.trim() === '/') {
                        node.textContent = '';
                    }
                    if (kind === 'table') insertHtmlAtEditor(buildTableHtml(3, 3));
                    else if (kind === 'todo' && typeof global.noteInsertChecklist === 'function') global.noteInsertChecklist();
                    else if (kind === 'callout') insertHtmlAtEditor(EDITORIAL_BLOCKS[0].html);
                    else if (kind === 'cols') insertHtmlAtEditor(EDITORIAL_BLOCKS[3].html);
                    else if (kind === 'kpi') insertHtmlAtEditor(EDITORIAL_BLOCKS[4].html);
                });
            });
            state.activePopEl = pop;
            pop.style.left = Math.max(12, Math.round(rect.left || 240)) + 'px';
            pop.style.top = Math.max(12, Math.round((rect.bottom || 240) + 6)) + 'px';
            global.document.body.appendChild(pop);
        });
    }

    function hookGlobalNotesFunctions() {
        // 1. Remplacer renderNotesSidebar par notre explorateur complet Dossiers + Feuilles seules
        global.renderNotesSidebar = renderExplorer;

        // 2. Enrichir updateFolderSelect / updateNoteFolder pour gérer Catégorie + Sous-dossier
        global.updateFolderSelect = syncDocRibbonLocationSelect;
        global.updateNoteFolder = function () {
            const sel = global.document.getElementById('notePageFolder');
            const page = getActivePage();
            if (!sel || !page) return;
            const val = sel.value || '';
            if (val.startsWith('sf::')) {
                movePageToDestination(page.id, null, val.slice(4));
            } else if (val.startsWith('cat::')) {
                movePageToDestination(page.id, val.slice(5), null);
            }
        };

        // 3. Intercepter openCreateNoteModal & confirmCreateNewNotePage pour gérer le sous-dossier choisi
        const origOpenModal = global.openCreateNoteModal;
        if (typeof origOpenModal === 'function' && !origOpenModal._npwWrapped) {
            const wrappedOpen = function (targetFolder) {
                origOpenModal.apply(this, arguments);
                populateModalSubFolderSelect(targetFolder || '📋 Projets', state.pendingSubFolderId);
            };
            wrappedOpen._npwWrapped = true;
            global.openCreateNoteModal = wrappedOpen;
        }

        const origCreateWith = global.createNotePageWith;
        if (typeof origCreateWith === 'function' && !origCreateWith._npwWrapped) {
            const wrappedCreateWith = function (title, folder, opts) {
                const subSel = global.document.getElementById('newNoteSubFolderSelect');
                const chosenSub = (opts && opts.subFolderId !== undefined)
                    ? opts.subFolderId
                    : (state.pendingSubFolderId || (subSel ? subSel.value : '') || null);
                state.pendingSubFolderId = null;

                origCreateWith(title, folder, opts);
                const created = getActivePage();
                if (created) {
                    const notes = ensureNotesSchema();
                    const sf = chosenSub ? notes.subFolders.find(f => f.id === chosenSub) : null;
                    created.subFolderId = (sf && sf.category === created.folder) ? sf.id : null;
                    if (sf) sf.collapsed = false;
                    saveNotesNow();
                    renderExplorer();
                }
            };
            wrappedCreateWith._npwWrapped = true;
            global.createNotePageWith = wrappedCreateWith;
        }

        const origOpenNotePage = global.openNotePage;
        if (typeof origOpenNotePage === 'function' && !origOpenNotePage._npwWrapped) {
            const wrappedOpenPage = function (pageId) {
                origOpenNotePage(pageId);
                syncDocRibbonLocationSelect();
                refreshWorkflowSyncButton();
            };
            wrappedOpenPage._npwWrapped = true;
            global.openNotePage = wrappedOpenPage;
        }

        // Surveiller toute modification de la feuille pour basculer le bouton sur "↻ MàJ Workflow"
        ['autoSaveNote', 'updateNoteTitle', 'setNotePaperStyle', 'toggleNoteHandwriting', 'setNoteInkColor'].forEach(fnName => {
            const orig = global[fnName];
            if (typeof orig === 'function' && !orig._npwDirtyWrapped) {
                const wrapped = function () {
                    const res = orig.apply(this, arguments);
                    refreshWorkflowSyncButton();
                    return res;
                };
                wrapped._npwDirtyWrapped = true;
                global[fnName] = wrapped;
            }
        });

        const edEl = global.document && global.document.getElementById('noteEditor');
        if (edEl && !edEl.dataset.npwDirtyBound) {
            edEl.dataset.npwDirtyBound = '1';
            edEl.addEventListener('input', refreshWorkflowSyncButton);
        }
        const tiEl = global.document && global.document.getElementById('notePageTitle');
        if (tiEl && !tiEl.dataset.npwDirtyBound) {
            tiEl.dataset.npwDirtyBound = '1';
            tiEl.addEventListener('input', refreshWorkflowSyncButton);
        }

        // 4. Remplacer noteInsertTable par l'ouverture du sélecteur ou tableau pro
        global.noteInsertTable = function () {
            const btn = global.document.getElementById('npwBtnTableStudio');
            if (btn) openTablePickerPopover(btn);
            else insertHtmlAtEditor(buildTableHtml(3, 3));
        };
    }

    function init() {
        if (!global.document) return;
        upgradeNotesToolbar();
        upgradeSidebarHeader();
        hookGlobalNotesFunctions();
        initSmartTableFloatbar();
        bindSlashQuickInsert();
        renderExplorer();

        global.document.addEventListener('click', (e) => {
            if (state.activePopEl && !state.activePopEl.contains(e.target) && !e.target.closest('.npw-cat-plus-btn, #npwBtnTableStudio, #npwBtnInsertStudio, [data-p-act], [data-f-act]')) {
                closeActivePopover();
            }
        });
        global.document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (state.activePopEl) closeActivePopover();
                else if (state.activeModalEl) closeActiveModal();
            }
        });
    }

    global.NotesProWorkspace = {
        init,
        renderExplorer,
        openCreateFolderModal,
        openWorkflowTransferModal,
        openTablePickerPopover,
        openInsertStudioPopover,
        movePageToDestination,
        navigateToProjectWorkflow,
        openSourceNoteForEdit,
        renderWorkflowSheetBody,
        syncPageToLinkedWorkflows,
        refreshWorkflowSyncButton,
        getPageWorkflowSyncStatus,
        buildNoteSheetSnapshot
    };

    if (global.document) {
        if (global.document.readyState === 'loading') {
            global.document.addEventListener('DOMContentLoaded', init);
        } else {
            init();
        }
    }
})(typeof window !== 'undefined' ? window : globalThis);
