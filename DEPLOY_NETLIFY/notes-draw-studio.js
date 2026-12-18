/* ==========================================================================
   NOTES · STUDIO DE DESSIN COMPLET & ORIENTATION PORTRAIT / HORIZONTAL
   - 11 outils structurés : Stylo, Feutre, Marqueur, Surligneur Fluo, Crayon,
     Pinceau, Ligne, Flèche, Rectangle, Cercle, Gomme
   - Nuancier 16 couleurs pro + sélecteur libre, épaisseur 1..36px, opacité,
     trait plein / pointillés, Annuler (Ctrl+Z) / Rétablir (Ctrl+Y), persistance
   - Bascule Portrait / Horizontal (Paysage) sauvegardée par page
   ========================================================================== */
(function (global) {
    'use strict';

    const TOOLS = [
        { id: 'pan', label: 'Main / Défiler', group: 'trace', defWidth: 2.4, defOpacity: 1, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>' },
        { id: 'pen', label: 'Stylo', group: 'trace', defWidth: 2.4, defOpacity: 0.96, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>' },
        { id: 'felt', label: 'Feutre', group: 'trace', defWidth: 6, defOpacity: 0.9, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>' },
        { id: 'marker', label: 'Marqueur', group: 'trace', defWidth: 13, defOpacity: 0.88, cap: 'square', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17.25V21h3.75L19.81 7.94l-3.75-3.75L3 17.25z"/><path d="M14.5 5.5l4 4"/></svg>' },
        { id: 'highlighter', label: 'Surligneur', group: 'trace', defWidth: 20, defOpacity: 0.38, cap: 'butt', dash: false, isHl: true,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>' },
        { id: 'pencil', label: 'Crayon', group: 'trace', defWidth: 1.8, defOpacity: 0.68, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>' },
        { id: 'brush', label: 'Pinceau', group: 'trace', defWidth: 10, defOpacity: 0.84, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>' },

        { id: 'line', label: 'Ligne', group: 'shapes', defWidth: 2.8, defOpacity: 0.96, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="4" y1="20" x2="20" y2="4"/></svg>' },
        { id: 'arrow', label: 'Flèche', group: 'shapes', defWidth: 2.8, defOpacity: 0.96, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="19" x2="19" y2="5"/><polyline points="10 5 19 5 19 14"/></svg>' },
        { id: 'rect', label: 'Rectangle', group: 'shapes', defWidth: 2.6, defOpacity: 0.95, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/></svg>' },
        { id: 'ellipse', label: 'Cercle', group: 'shapes', defWidth: 2.6, defOpacity: 0.95, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="12" rx="9" ry="7"/></svg>' },
        { id: 'eraser', label: 'Gomme', group: 'shapes', defWidth: 20, defOpacity: 1, cap: 'round', dash: false,
          ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>' }
    ];

    const SWATCHES = [
        { hex: '#111827', name: 'Noir carbone' },
        { hex: '#475569', name: 'Gris graphite' },
        { hex: '#1d4ed8', name: 'Bleu stylo' },
        { hex: '#1e3a8a', name: 'Bleu nuit' },
        { hex: '#dc2626', name: 'Rouge' },
        { hex: '#f43f5e', name: 'Corail' },
        { hex: '#f97316', name: 'Orange' },
        { hex: '#d97706', name: 'Ambre' },
        { hex: '#facc15', name: 'Jaune fluo' },
        { hex: '#84cc16', name: 'Vert lime' },
        { hex: '#15803d', name: 'Vert forêt' },
        { hex: '#10b981', name: 'Émeraude' },
        { hex: '#06b6d4', name: 'Cyan' },
        { hex: '#7c3aed', name: 'Violet' },
        { hex: '#d946ef', name: 'Magenta' },
        { hex: '#ffffff', name: 'Blanc' }
    ];

    const state = {
        open: false,
        tool: 'pen',
        color: '#1d4ed8',
        width: 2.5,
        opacity: 0.96,
        dashed: false,
        drawing: false,
        erasing: false,
        panning: false,
        spaceDown: false,
        panStartX: 0,
        panStartY: 0,
        panScrollL: 0,
        panScrollT: 0,
        activeStroke: null,
        undoStack: [],
        redoStack: []
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function getCurrentPage() {
        if (typeof global.getNotesData !== 'function') return null;
        const notes = global.getNotesData();
        if (!notes || !Array.isArray(notes.pages)) return null;
        const id = (typeof global.getCurrentNoteId === 'function' && global.getCurrentNoteId())
            || (typeof global.activeNoteId !== 'undefined' && global.activeNoteId)
            || notes.activePageId
            || null;
        if (!id) return null;
        return notes.pages.find((p) => String(p.id) === String(id)) || null;
    }

    function persistNotes() {
        const page = getCurrentPage();
        if (page) {
            if (global.NotesStationery && typeof global.NotesStationery.syncActiveNotebookSubpage === 'function') {
                global.NotesStationery.syncActiveNotebookSubpage(page);
            }
            page.updatedAt = new Date().toISOString();
        }
        if (typeof global.saveToStorage === 'function') {
            try { global.saveToStorage(true); } catch (e) { }
        }
        if (global.NotesProWorkspace && typeof global.NotesProWorkspace.refreshWorkflowSyncButton === 'function') {
            global.NotesProWorkspace.refreshWorkflowSyncButton();
        }
    }

    function cloneStrokes(page) {
        if (!page || !Array.isArray(page.drawStrokes)) return [];
        return JSON.parse(JSON.stringify(page.drawStrokes));
    }

    function pushUndoSnapshot(page) {
        if (!page) return;
        state.undoStack.push(cloneStrokes(page));
        if (state.undoStack.length > 40) state.undoStack.shift();
        state.redoStack = [];
    }

    /* ======================================================================
       1. ORIENTATION PORTRAIT / HORIZONTAL (PAYSAGE)
       ====================================================================== */
    function applyOrientationToDom(page) {
        const orient = (page && page.orientation === 'landscape') ? 'landscape' : 'portrait';
        const isLand = orient === 'landscape';
        const stage = global.document && global.document.getElementById('notePaperStage');
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        if (stage) stage.classList.toggle('is-landscape', isLand);
        if (frame) frame.classList.toggle('is-landscape', isLand);

        const btnP = global.document && global.document.getElementById('btnNoteOrientPortrait');
        const btnL = global.document && global.document.getElementById('btnNoteOrientLandscape');
        if (btnP) btnP.classList.toggle('is-active', !isLand);
        if (btnL) btnL.classList.toggle('is-active', isLand);

        const fsBtn = global.document && global.document.getElementById('nsfsOrientBtn');
        if (fsBtn) {
            fsBtn.classList.toggle('is-active', isLand);
            fsBtn.textContent = isLand ? '▯ Portrait' : '▭ Horizontal';
        }

        if (global.NotesStationery && typeof global.NotesStationery.applySheetZoom === 'function') {
            setTimeout(() => {
                global.NotesStationery.applySheetZoom();
                if (typeof global.NotesStationery.updateDocStatusBar === 'function') {
                    global.NotesStationery.updateDocStatusBar(page);
                }
            }, 25);
        }
    }

    function setPageOrientation(orient) {
        let page = getCurrentPage();
        if (!page && typeof global.createNotePageWith === 'function') {
            global.createNotePageWith('Nouvelle page', '📝 Notes', { paperStyle: 'blank', handwriting: false });
            page = getCurrentPage();
        }
        if (!page) return;
        page.orientation = (orient === 'landscape') ? 'landscape' : 'portrait';
        persistNotes();
        applyOrientationToDom(page);
    }

    function togglePageOrientation() {
        const page = getCurrentPage();
        const next = (page && page.orientation === 'landscape') ? 'portrait' : 'landscape';
        setPageOrientation(next);
    }

    /* ======================================================================
       2. RENDU VECTORIEL LISSE (COURBES QUADRATIQUES + FORMES + FLÈCHES)
       ====================================================================== */
    function buildSmoothPath(pts) {
        if (!pts || pts.length < 2) return '';
        if (pts.length === 2) {
            return `M${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]}`;
        }
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length - 1; i++) {
            const mx = ((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1);
            const my = ((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1);
            d += ` Q${pts[i][0]},${pts[i][1]} ${mx},${my}`;
        }
        const last = pts[pts.length - 1];
        d += ` L${last[0]},${last[1]}`;
        return d;
    }

    function renderSingleStrokeSvg(st) {
        if (!st) return '';
        const col = esc(st.color || '#1d4ed8');
        const w = Number(st.width) || 2.5;
        const op = st.opacity != null ? Number(st.opacity) : 0.94;
        const cap = esc(st.cap || 'round');
        const dashAttr = st.dashed ? ` stroke-dasharray="${Math.max(4, Math.round(w * 2.2))} ${Math.max(4, Math.round(w * 1.8))}"` : '';
        const hlCls = (st.tool === 'highlighter' || st.isHl) ? ' class="nds-hl-path"' : '';

        if (st.kind === 'line' && st.x1 != null) {
            return `<line${hlCls} x1="${st.x1}" y1="${st.y1}" x2="${st.x2}" y2="${st.y2}" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="${cap}"${dashAttr}/>`;
        }
        if (st.kind === 'arrow' && st.x1 != null) {
            const dx = st.x2 - st.x1;
            const dy = st.y2 - st.y1;
            const ang = Math.atan2(dy, dx);
            const headLen = Math.max(10, w * 4.2);
            const a1 = ang - Math.PI / 6.5;
            const a2 = ang + Math.PI / 6.5;
            const hx1 = (st.x2 - headLen * Math.cos(a1)).toFixed(1);
            const hy1 = (st.y2 - headLen * Math.sin(a1)).toFixed(1);
            const hx2 = (st.x2 - headLen * Math.cos(a2)).toFixed(1);
            const hy2 = (st.y2 - headLen * Math.sin(a2)).toFixed(1);
            return `<g stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round" fill="none">` +
                `<line x1="${st.x1}" y1="${st.y1}" x2="${st.x2}" y2="${st.y2}"${dashAttr}/>` +
                `<polyline points="${hx1},${hy1} ${st.x2},${st.y2} ${hx2},${hy2}"/>` +
                `</g>`;
        }
        if (st.kind === 'rect' && st.x1 != null) {
            const x = Math.min(st.x1, st.x2);
            const y = Math.min(st.y1, st.y2);
            const rw = Math.max(2, Math.abs(st.x2 - st.x1));
            const rh = Math.max(2, Math.abs(st.y2 - st.y1));
            return `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="3" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}"${dashAttr}/>`;
        }
        if (st.kind === 'ellipse' && st.x1 != null) {
            const cx = ((st.x1 + st.x2) / 2).toFixed(1);
            const cy = ((st.y1 + st.y2) / 2).toFixed(1);
            const rx = Math.max(2, Math.abs(st.x2 - st.x1) / 2).toFixed(1);
            const ry = Math.max(2, Math.abs(st.y2 - st.y1) / 2).toFixed(1);
            return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}"${dashAttr}/>`;
        }

        const pts = st.pts || [];
        if (pts.length < 2) return '';
        const d = buildSmoothPath(pts);
        return `<path${hlCls} d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="${cap}" stroke-linejoin="round"${dashAttr}/>`;
    }

    function renderStrokes(page) {
        const svg = global.document && global.document.getElementById('noteDrawSvg');
        if (!svg) return;
        const strokes = (page && Array.isArray(page.drawStrokes)) ? page.drawStrokes : [];
        svg.innerHTML = strokes.map(renderSingleStrokeSvg).join('');
    }

    function strokeHitByPoint(st, x, y, radius) {
        if (!st) return false;
        const r = Math.max(14, radius || 18);
        if (st.kind === 'line' || st.kind === 'arrow') {
            const dx = st.x2 - st.x1, dy = st.y2 - st.y1;
            const lenSq = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((x - st.x1) * dx + (y - st.y1) * dy) / lenSq));
            return Math.hypot(x - (st.x1 + t * dx), y - (st.y1 + t * dy)) <= r + (st.width || 2) / 2;
        }
        if (st.kind === 'rect' || st.kind === 'ellipse') {
            const minX = Math.min(st.x1, st.x2) - r;
            const maxX = Math.max(st.x1, st.x2) + r;
            const minY = Math.min(st.y1, st.y2) - r;
            const maxY = Math.max(st.y1, st.y2) + r;
            return x >= minX && x <= maxX && y >= minY && y <= maxY;
        }
        return (st.pts || []).some((p) => Math.hypot(p[0] - x, p[1] - y) <= r + (st.width || 2) / 2);
    }

    function getSheetScaleFactor() {
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        if (!frame) return 1;
        const r = frame.getBoundingClientRect();
        const ow = frame.offsetWidth || r.width || 1;
        return r.width > 0 ? (r.width / ow) : 1;
    }

    function localPoint(clientX, clientY) {
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        const sc = getSheetScaleFactor();
        return { x: Math.round((clientX - r.left) / sc), y: Math.round((clientY - r.top) / sc) };
    }

    /* ======================================================================
       3. GESTION DU DOCK PALETTE DE DESSIN
       ====================================================================== */
    function ensureDockEl() {
        let dock = global.document && global.document.getElementById('notesDrawStudioDock');
        if (dock) return dock;
        const ws = global.document && global.document.querySelector('#tab-notes .notes-sheet-workspace-row');
        if (!ws || !ws.parentNode) return null;
        dock = global.document.createElement('div');
        dock.id = 'notesDrawStudioDock';
        dock.className = 'nds-dock';
        dock.setAttribute('role', 'toolbar');
        dock.setAttribute('aria-label', 'Palette de dessin complète');
        ws.parentNode.insertBefore(dock, ws);
        return dock;
    }

    function syncFrameDrawingClasses() {
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        const stage = global.document && global.document.getElementById('notePaperStage');
        if (frame) {
            frame.classList.toggle('is-drawing-mode', !!state.open);
            frame.classList.toggle('is-eraser-cursor', !!state.open && state.tool === 'eraser');
        }
        if (stage) {
            stage.classList.toggle('is-panning-sheet', !!state.open && (state.tool === 'pan' || state.spaceDown));
            stage.classList.toggle('is-panning-active', !!state.panning);
        }
        const tbBtn = global.document && global.document.getElementById('btnNoteDrawStudio');
        if (tbBtn) tbBtn.classList.toggle('is-active', !!state.open);
        const fsBtn = global.document && global.document.getElementById('nsfsDrawBtn');
        if (fsBtn) fsBtn.classList.toggle('is-active', !!state.open);
        if (global.NotesStationery && typeof global.NotesStationery.updateDocStatusBar === 'function') {
            global.NotesStationery.updateDocStatusBar();
        }
    }

    function renderDock() {
        const dock = ensureDockEl();
        if (!dock) return;
        dock.classList.toggle('is-open', !!state.open);
        syncFrameDrawingClasses();
        if (!state.open) return;

        const traceTools = TOOLS.filter((t) => t.group === 'trace');
        const shapeTools = TOOLS.filter((t) => t.group === 'shapes');
        const page = getCurrentPage();
        const strokeCount = (page && Array.isArray(page.drawStrokes)) ? page.drawStrokes.length : 0;
        const dotPreviewPx = Math.max(3, Math.min(20, Math.round(state.width)));

        dock.innerHTML = `
            <div class="nds-row">
                <div class="nds-group">
                    <span class="nds-group-label">Crayons &amp; Feutres</span>
                    ${traceTools.map((t) => `
                        <button type="button" class="nds-tool-btn ${state.tool === t.id ? 'is-active' : ''}"
                            onclick="NotesDrawStudio.selectTool('${t.id}')" title="${esc(t.label)}">
                            ${t.ico}<span>${esc(t.label)}</span>
                        </button>
                    `).join('')}
                </div>
                <div class="nds-group">
                    <span class="nds-group-label">Formes &amp; Gomme</span>
                    ${shapeTools.map((t) => `
                        <button type="button" class="nds-tool-btn ${t.id === 'eraser' ? 'is-eraser' : ''} ${state.tool === t.id ? 'is-active' : ''}"
                            onclick="NotesDrawStudio.selectTool('${t.id}')" title="${esc(t.label)}">
                            ${t.ico}<span>${esc(t.label)}</span>
                        </button>
                    `).join('')}
                </div>
                <div class="nds-group">
                    <button type="button" class="nds-tool-btn" onclick="NotesDrawStudio.undo()" ${state.undoStack.length ? '' : 'disabled'} title="Annuler (Ctrl+Z)">↶ Annuler</button>
                    <button type="button" class="nds-tool-btn" onclick="NotesDrawStudio.redo()" ${state.redoStack.length ? '' : 'disabled'} title="Rétablir (Ctrl+Y)">↷ Rétablir</button>
                    <button type="button" class="nds-tool-btn" onclick="NotesDrawStudio.clearAll()" ${strokeCount ? '' : 'disabled'} title="Effacer tous les dessins de cette page">Effacer (${strokeCount})</button>
                    <button type="button" class="nds-tool-btn is-exit" onclick="NotesDrawStudio.setOpen(false)" title="Quitter le mode dessin pour revenir au texte">✓ Mode Texte</button>
                </div>
            </div>
            <div class="nds-row">
                <div class="nds-group">
                    <span class="nds-group-label">Couleurs</span>
                    <div class="nds-swatches">
                        ${SWATCHES.map((sw) => `
                            <button type="button" class="nds-swatch ${state.color.toLowerCase() === sw.hex.toLowerCase() ? 'is-active' : ''}"
                                style="background:${sw.hex};" title="${esc(sw.name)}"
                                onclick="NotesDrawStudio.setColor('${sw.hex}')"></button>
                        `).join('')}
                        <input type="color" class="nds-color-custom" value="${esc(state.color)}"
                            title="Choisir une couleur personnalisée"
                            oninput="NotesDrawStudio.setColor(this.value, true)"
                            onchange="NotesDrawStudio.setColor(this.value)">
                    </div>
                </div>
                <div class="nds-group">
                    <span class="nds-group-label">Épaisseur</span>
                    <span class="nds-size-dot-box" title="Aperçu du trait">
                        <span class="nds-size-dot" id="ndsSizeDot" style="width:${dotPreviewPx}px;height:${dotPreviewPx}px;background:${esc(state.color)};opacity:${state.opacity};"></span>
                    </span>
                    <button type="button" class="nds-quick-sz ${state.width <= 3 ? 'is-active' : ''}" onclick="NotesDrawStudio.setWidth(2)">S</button>
                    <button type="button" class="nds-quick-sz ${state.width > 3 && state.width <= 8 ? 'is-active' : ''}" onclick="NotesDrawStudio.setWidth(6)">M</button>
                    <button type="button" class="nds-quick-sz ${state.width > 8 && state.width <= 16 ? 'is-active' : ''}" onclick="NotesDrawStudio.setWidth(13)">L</button>
                    <button type="button" class="nds-quick-sz ${state.width > 16 ? 'is-active' : ''}" onclick="NotesDrawStudio.setWidth(24)">XL</button>
                    <div class="nds-slider-wrap">
                        <input type="range" class="nds-slider" min="1" max="36" step="0.5" value="${state.width}"
                            oninput="NotesDrawStudio.setWidth(this.value, true)">
                        <span class="nds-val" id="ndsWidthVal">${Math.round(state.width)}px</span>
                    </div>
                </div>
                <div class="nds-group">
                    <span class="nds-group-label">Opacité</span>
                    <div class="nds-slider-wrap">
                        <input type="range" class="nds-slider" min="15" max="100" step="1" value="${Math.round(state.opacity * 100)}"
                            oninput="NotesDrawStudio.setOpacity(this.value / 100, true)">
                        <span class="nds-val" id="ndsOpVal">${Math.round(state.opacity * 100)}%</span>
                    </div>
                    <button type="button" class="nds-quick-sz ${!state.dashed ? 'is-active' : ''}" onclick="NotesDrawStudio.setDashed(false)" title="Trait continu">───</button>
                    <button type="button" class="nds-quick-sz ${state.dashed ? 'is-active' : ''}" onclick="NotesDrawStudio.setDashed(true)" title="Trait en pointillés">- - -</button>
                </div>
            </div>
        `;
    }

    function selectTool(toolId) {
        const def = TOOLS.find((t) => t.id === toolId);
        if (!def) return;
        state.tool = def.id;
        state.width = def.defWidth;
        state.opacity = def.defOpacity;
        if (def.id === 'highlighter' && (state.color === '#111827' || state.color === '#1d4ed8' || state.color === '#1e3a8a')) {
            state.color = '#facc15';
        } else if (def.id === 'pencil') {
            state.color = '#475569';
        }
        renderDock();
    }

    function setColor(hex, silent) {
        state.color = String(hex || '#1d4ed8');
        if (silent) {
            const dot = document.getElementById('ndsSizeDot');
            if (dot) dot.style.background = state.color;
            return;
        }
        renderDock();
    }

    function setWidth(w, silent) {
        state.width = Math.max(1, Math.min(36, Number(w) || 2.5));
        if (silent) {
            const val = document.getElementById('ndsWidthVal');
            if (val) val.textContent = Math.round(state.width) + 'px';
            const dot = document.getElementById('ndsSizeDot');
            if (dot) {
                const px = Math.max(3, Math.min(20, Math.round(state.width)));
                dot.style.width = px + 'px';
                dot.style.height = px + 'px';
            }
            return;
        }
        renderDock();
    }

    function setOpacity(op, silent) {
        state.opacity = Math.max(0.15, Math.min(1, Number(op) || 0.95));
        if (silent) {
            const val = document.getElementById('ndsOpVal');
            if (val) val.textContent = Math.round(state.opacity * 100) + '%';
            const dot = document.getElementById('ndsSizeDot');
            if (dot) dot.style.opacity = String(state.opacity);
            return;
        }
        renderDock();
    }

    function setDashed(flag) {
        state.dashed = !!flag;
        renderDock();
    }

    function setOpen(flag) {
        const next = !!flag;
        if (next && !getCurrentPage() && typeof global.createNotePageWith === 'function') {
            global.createNotePageWith('Ma page', '📝 Notes', { paperStyle: 'blank', handwriting: false });
        }
        if (next && global.NotesStationery && typeof global.NotesStationery.ensureNotebookOpenForEditing === 'function') {
            global.NotesStationery.ensureNotebookOpenForEditing();
        }
        state.open = next;
        if (next && global.NotesStationery && typeof global.NotesStationery.setDrawTool === 'function') {
            // Désactiver l'ancien mini-outil pour éviter toute double capture
            global.NotesStationery.setDrawTool(null);
        }
        renderDock();
    }

    function toggleOpen() {
        setOpen(!state.open);
    }

    function undo() {
        const page = getCurrentPage();
        if (!page || !state.undoStack.length) return;
        state.redoStack.push(cloneStrokes(page));
        page.drawStrokes = state.undoStack.pop();
        persistNotes();
        renderStrokes(page);
        renderDock();
    }

    function redo() {
        const page = getCurrentPage();
        if (!page || !state.redoStack.length) return;
        state.undoStack.push(cloneStrokes(page));
        page.drawStrokes = state.redoStack.pop();
        persistNotes();
        renderStrokes(page);
        renderDock();
    }

    function clearAll() {
        const page = getCurrentPage();
        if (!page || !Array.isArray(page.drawStrokes) || !page.drawStrokes.length) return;
        pushUndoSnapshot(page);
        page.drawStrokes = [];
        persistNotes();
        renderStrokes(page);
        renderDock();
    }

    /* ======================================================================
       4. CAPTURE POINTEUR HAUTE FLUIDITÉ SUR #noteDrawSvg
       ====================================================================== */
    function bindCanvasEvents() {
        const svg = global.document && global.document.getElementById('noteDrawSvg');
        if (!svg || svg._ndsBound) return;
        svg._ndsBound = true;

        svg.addEventListener('pointerdown', (ev) => {
            if (!state.open) return;
            const stage = global.document && global.document.getElementById('notePaperStage');
            // Clic milieu, outil Main ou Espace maintenu -> défilement fluide de la feuille
            if (ev.button === 1 || state.tool === 'pan' || state.spaceDown) {
                if (!stage) return;
                ev.preventDefault();
                ev.stopPropagation();
                state.panning = true;
                state.panStartX = ev.clientX;
                state.panStartY = ev.clientY;
                state.panScrollL = stage.scrollLeft;
                state.panScrollT = stage.scrollTop;
                syncFrameDrawingClasses();
                return;
            }
            if (ev.button !== 0) return;
            const page = getCurrentPage();
            if (!page) return;
            ev.preventDefault();
            ev.stopPropagation();

            const pt = localPoint(ev.clientX, ev.clientY);
            if (!pt) return;
            if (!Array.isArray(page.drawStrokes)) page.drawStrokes = [];

            if (state.tool === 'eraser') {
                const hitAny = page.drawStrokes.some((st) => strokeHitByPoint(st, pt.x, pt.y, state.width));
                if (hitAny) {
                    pushUndoSnapshot(page);
                    page.drawStrokes = page.drawStrokes.filter((st) => !strokeHitByPoint(st, pt.x, pt.y, state.width));
                    renderStrokes(page);
                }
                state.erasing = true;
                return;
            }

            pushUndoSnapshot(page);
            const toolDef = TOOLS.find((t) => t.id === state.tool) || TOOLS[0];
            const isShape = (state.tool === 'line' || state.tool === 'arrow' || state.tool === 'rect' || state.tool === 'ellipse');
            const stroke = isShape
                ? {
                    kind: state.tool,
                    tool: state.tool,
                    color: state.color,
                    width: state.width,
                    opacity: state.opacity,
                    cap: toolDef.cap,
                    dashed: state.dashed,
                    x1: pt.x, y1: pt.y, x2: pt.x + 1, y2: pt.y + 1
                }
                : {
                    kind: 'free',
                    tool: state.tool,
                    isHl: !!toolDef.isHl,
                    color: state.color,
                    width: state.width,
                    opacity: state.opacity,
                    cap: toolDef.cap,
                    dashed: state.dashed,
                    pts: [[pt.x, pt.y], [pt.x + 1, pt.y + 1]]
                };

            page.drawStrokes.push(stroke);
            state.drawing = true;
            state.activeStroke = stroke;
            renderStrokes(page);
        }, true);

        global.addEventListener('pointermove', (ev) => {
            if (!state.open) return;
            if (state.panning) {
                const stage = global.document && global.document.getElementById('notePaperStage');
                if (stage) {
                    stage.scrollLeft = state.panScrollL - (ev.clientX - state.panStartX);
                    stage.scrollTop = state.panScrollT - (ev.clientY - state.panStartY);
                }
                return;
            }
            if (state.erasing) {
                const page = getCurrentPage();
                const pt = localPoint(ev.clientX, ev.clientY);
                if (!page || !pt || !Array.isArray(page.drawStrokes)) return;
                const before = page.drawStrokes.length;
                page.drawStrokes = page.drawStrokes.filter((st) => !strokeHitByPoint(st, pt.x, pt.y, state.width));
                if (page.drawStrokes.length !== before) renderStrokes(page);
                return;
            }
            if (!state.drawing || !state.activeStroke) return;
            // Auto-défilement doux quand on dessine près du bord haut ou bas de la fenêtre Notes
            const stage = global.document && global.document.getElementById('notePaperStage');
            if (stage) {
                const sr = stage.getBoundingClientRect();
                if (ev.clientY > sr.bottom - 42) stage.scrollTop += 14;
                else if (ev.clientY < sr.top + 42) stage.scrollTop -= 14;
            }
            const page = getCurrentPage();
            const pt = localPoint(ev.clientX, ev.clientY);
            if (!page || !pt) return;

            const st = state.activeStroke;
            if (st.kind === 'line' || st.kind === 'arrow') {
                let x2 = pt.x, y2 = pt.y;
                if (ev.shiftKey) {
                    const dx = x2 - st.x1, dy = y2 - st.y1;
                    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
                    const dist = Math.hypot(dx, dy);
                    x2 = Math.round(st.x1 + dist * Math.cos(ang));
                    y2 = Math.round(st.y1 + dist * Math.sin(ang));
                }
                st.x2 = x2;
                st.y2 = y2;
            } else if (st.kind === 'rect' || st.kind === 'ellipse') {
                st.x2 = pt.x;
                st.y2 = pt.y;
            } else {
                const last = st.pts[st.pts.length - 1];
                if (!last || Math.hypot(pt.x - last[0], pt.y - last[1]) >= 2) {
                    st.pts.push([pt.x, pt.y]);
                }
            }
            renderStrokes(page);
        }, true);

        global.addEventListener('pointerup', () => {
            if (state.panning) {
                state.panning = false;
                syncFrameDrawingClasses();
            }
            if (state.drawing || state.erasing) {
                state.drawing = false;
                state.erasing = false;
                state.activeStroke = null;
                persistNotes();
                renderDock();
            }
        }, true);

        global.addEventListener('keydown', (ev) => {
            if (!state.open) return;
            if (ev.code === 'Space' && !ev.repeat) {
                const act = global.document && global.document.activeElement;
                if (!act || (!act.isContentEditable && act.tagName !== 'INPUT' && act.tagName !== 'TEXTAREA')) {
                    ev.preventDefault();
                    state.spaceDown = true;
                    syncFrameDrawingClasses();
                    return;
                }
            }
            if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !ev.shiftKey) {
                ev.preventDefault();
                undo();
            } else if ((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === 'y' || (ev.key.toLowerCase() === 'z' && ev.shiftKey))) {
                ev.preventDefault();
                redo();
            } else if (ev.key === 'Escape') {
                setOpen(false);
            }
        }, true);

        global.addEventListener('keyup', (ev) => {
            if (ev.code === 'Space' && state.spaceDown) {
                state.spaceDown = false;
                state.panning = false;
                syncFrameDrawingClasses();
            }
        }, true);
    }

    function onOpenPage(page) {
        state.undoStack = [];
        state.redoStack = [];
        bindCanvasEvents();
        applyOrientationToDom(page);
        renderStrokes(page);
        if (state.open) renderDock();
    }

    function onClosePage() {
        state.open = false;
        state.undoStack = [];
        state.redoStack = [];
        renderDock();
        applyOrientationToDom(null);
    }

    // Patch non-invasif sur NotesStationery.onOpenPage / onClosePage pour se synchroniser à chaque ouverture de note
    function hookStationery() {
        bindCanvasEvents();
        const ns = global.NotesStationery;
        if (!ns || ns._ndsHooked) return;
        ns._ndsHooked = true;
        const origOpen = ns.onOpenPage;
        const origClose = ns.onClosePage;
        const origApply = ns.applyPageVisuals;
        ns.onOpenPage = function (page) {
            if (origOpen) origOpen.call(ns, page);
            onOpenPage(page);
        };
        ns.onClosePage = function () {
            if (origClose) origClose.call(ns);
            onClosePage();
        };
        ns.applyPageVisuals = function (page) {
            if (origApply) origApply.call(ns, page);
            applyOrientationToDom(page);
            renderStrokes(page);
        };
    }

    global.NotesDrawStudio = {
        isOpen: () => !!state.open,
        setPageOrientation,
        togglePageOrientation,
        applyOrientationToDom,
        setOpen,
        toggleOpen,
        selectTool,
        setColor,
        setWidth,
        setOpacity,
        setDashed,
        undo,
        redo,
        clearAll,
        renderStrokes,
        renderSingleStrokeSvg,
        onOpenPage,
        onClosePage
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hookStationery);
    } else {
        setTimeout(hookStationery, 30);
    }
})(typeof window !== 'undefined' ? window : this);
