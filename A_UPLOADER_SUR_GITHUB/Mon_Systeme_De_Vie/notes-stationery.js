/* ==========================================================================
   MY REALITY · NOTES STATIONERY, CANVA ELEMENTS STUDIO & SHEET FULLSCREEN
   - 12 Supports physiques réalistes (2 Feuilles + 10 Cahiers & Carnets)
   - Studio Stylo Manuscrit Réaliste (3 stylos, 3 épaisseurs, 5 encres)
   - 66 Éléments Canva interactifs (formes, flèches, post-its, tampons,
     modules KPI/checklist/tableau/photo, stickers) + Dessin libre au stylo
   - Mode Plein Écran Feuille Entière (ajustement auto plein cadre + zoom)
   ========================================================================== */
(function (global) {
    'use strict';

    /* ======================================================================
       1. CATALOGUE DES 12 SUPPORTS (2 FEUILLES + 10 CAHIERS & CARNETS)
       ====================================================================== */
    const PAPER_CATALOG = [
        // --- Feuilles Volantes (2) ---
        { id: 'blank', cat: 'feuilles', icon: '📄', name: 'Feuille Blanche', shortName: 'Blanche', desc: 'Papier lisse 90g classique, épuré et lumineux.' },
        { id: 'seyes', cat: 'feuilles', icon: '▦', name: 'Feuille à Carreaux Oxford', shortName: 'Carreaux Séyès', desc: 'Vraie feuille perforée 9 trous, marge rouge & grands carreaux Séyès.' },

        // --- Cahiers & Brouillons (5) ---
        { id: 'brouillon', cat: 'cahiers', icon: '🗒️', name: 'Carnet de Brouillon', shortName: 'Brouillon', desc: 'Papier recyclé crème, agrafes métalliques, bande rouge & lignes douces.' },
        { id: 'cahier_spirale', cat: 'cahiers', icon: '🌀', name: 'Cahier à Spirale 5×5', shortName: 'Spirale 5×5', desc: 'Reliure double spirale métal & quadrillage petits carreaux 5×5.' },
        { id: 'bloc_jaune', cat: 'cahiers', icon: '🟨', name: 'Legal Pad Jaune', shortName: 'Legal Pad', desc: 'Bloc américain jaune canari, en-tête bordeaux à rivets & double marge.' },
        { id: 'cahier_ecolier', cat: 'cahiers', icon: '📕', name: 'Cahier d’Écolier Cousu', shortName: 'Cahier Cousu', desc: 'Couverture kraft cousue fil apparent & grands carreaux Séyès ivoire.' },
        { id: 'bloc_millimetre', cat: 'cahiers', icon: '📐', name: 'Bloc Millimétré Architecte', shortName: 'Millimétré', desc: 'Papier technique quadrillé millimétré ambre & cartouche projet.' },

        // --- Carnets & Journaux (5) ---
        { id: 'moleskine', cat: 'carnets', icon: '📓', name: 'Carnet Moleskine Noir', shortName: 'Moleskine', desc: 'Couverture rigide noire, papier ivoire ligné, élastique & ruban bordeaux.' },
        { id: 'bullet_dot', cat: 'carnets', icon: '⠿', name: 'Bullet Journal Pointillés', shortName: 'Bullet Dot', desc: 'Papier épais 120g à grille de points 5mm, moderne et créatif.' },
        { id: 'carnet_cuir', cat: 'carnets', icon: '🪶', name: 'Carnet Cuir Vintage', shortName: 'Cuir Vintage', desc: 'Cuir cognac surpiqué, papier parchemin vieilli & marque-page cuir.' },
        { id: 'carnet_kraft', cat: 'carnets', icon: '📦', name: 'Carnet Croquis Kraft', shortName: 'Carnet Kraft', desc: 'Papier kraft naturel texturé & dos toilé noir pour idées brutes.' },
        { id: 'carnet_cornell', cat: 'carnets', icon: '🎓', name: 'Carnet Méthode Cornell', shortName: 'Cornell Pro', desc: 'Mise en page structurée : colonne mots-clés, notes & synthèse basse.' }
    ];

    const PAPER_MAP = {};
    PAPER_CATALOG.forEach(p => { PAPER_MAP[p.id] = p; });

    const CAT_LABELS = [
        { id: 'all', label: 'Tous (12)' },
        { id: 'feuilles', label: '📄 Feuilles (2)' },
        { id: 'cahiers', label: '📒 Cahiers & Brouillons (5)' },
        { id: 'carnets', label: '📓 Carnets & Journaux (5)' }
    ];

    /* ======================================================================
       2. CATALOGUE CANVA (66 ÉLÉMENTS INTERACTIFS PAR CATÉGORIE)
       ====================================================================== */
    const CANVA_CATS = [
        { id: 'all', label: 'Tout' },
        { id: 'formes', label: 'Formes' },
        { id: 'lignes', label: 'Lignes & Flèches' },
        { id: 'postit', label: 'Post-its' },
        { id: 'badges', label: 'Bulles & Tampons' },
        { id: 'modules', label: 'Modules' },
        { id: 'stickers', label: 'Icônes' }
    ];

    const CANVA_ELEMENTS = [
        // --- FORMES (14) ---
        { id: 'sh_rect', cat: 'formes', label: 'Rectangle', kind: 'shape', shape: 'rect', w: 180, h: 100, fill: 'rgba(37,99,235,0.14)', stroke: '#2563eb', text: '' },
        { id: 'sh_rrect', cat: 'formes', label: 'Arrondi', kind: 'shape', shape: 'rrect', w: 180, h: 96, fill: 'rgba(14,165,233,0.14)', stroke: '#0284c7', text: '' },
        { id: 'sh_square', cat: 'formes', label: 'Carré', kind: 'shape', shape: 'rect', w: 120, h: 120, fill: 'rgba(99,102,241,0.15)', stroke: '#4f46e5', text: '' },
        { id: 'sh_circle', cat: 'formes', label: 'Cercle', kind: 'shape', shape: 'circle', w: 124, h: 124, fill: 'rgba(16,185,129,0.14)', stroke: '#059669', text: '' },
        { id: 'sh_oval', cat: 'formes', label: 'Ovale', kind: 'shape', shape: 'circle', w: 180, h: 96, fill: 'rgba(245,158,11,0.16)', stroke: '#d97706', text: '' },
        { id: 'sh_tri', cat: 'formes', label: 'Triangle', kind: 'shape', shape: 'triangle', w: 130, h: 116, fill: 'rgba(239,68,68,0.14)', stroke: '#dc2626', text: '' },
        { id: 'sh_diamond', cat: 'formes', label: 'Losange', kind: 'shape', shape: 'diamond', w: 130, h: 130, fill: 'rgba(139,92,246,0.15)', stroke: '#7c3aed', text: '' },
        { id: 'sh_penta', cat: 'formes', label: 'Pentagone', kind: 'shape', shape: 'pentagon', w: 126, h: 122, fill: 'rgba(20,184,166,0.15)', stroke: '#0d9488', text: '' },
        { id: 'sh_hexa', cat: 'formes', label: 'Hexagone', kind: 'shape', shape: 'hexagon', w: 132, h: 116, fill: 'rgba(37,99,235,0.14)', stroke: '#1d4ed8', text: '' },
        { id: 'sh_star5', cat: 'formes', label: 'Étoile', kind: 'shape', shape: 'star5', w: 118, h: 118, fill: 'rgba(245,158,11,0.22)', stroke: '#d97706', text: '' },
        { id: 'sh_burst', cat: 'formes', label: 'Éclat', kind: 'shape', shape: 'burst8', w: 124, h: 124, fill: 'rgba(244,63,94,0.18)', stroke: '#e11d48', text: 'TOP' },
        { id: 'sh_heart', cat: 'formes', label: 'Cœur', kind: 'shape', shape: 'heart', w: 112, h: 104, fill: 'rgba(239,68,68,0.2)', stroke: '#dc2626', text: '' },
        { id: 'sh_arrowblk', cat: 'formes', label: 'Flèche bloc', kind: 'shape', shape: 'arrowblock', w: 170, h: 72, fill: 'rgba(37,99,235,0.18)', stroke: '#1d4ed8', text: 'Étape' },
        { id: 'sh_ribbon', cat: 'formes', label: 'Bannière', kind: 'shape', shape: 'ribbon', w: 220, h: 58, fill: 'rgba(30,58,138,0.88)', stroke: '#1e3a8a', text: 'TITRE SECTION', textColor: '#ffffff' },

        // --- LIGNES & FLÈCHES (10) ---
        { id: 'ln_solid', cat: 'lignes', label: 'Trait droit', kind: 'line', shape: 'line_solid', w: 210, h: 28, stroke: '#1e293b' },
        { id: 'ln_dash', cat: 'lignes', label: 'Pointillés', kind: 'line', shape: 'line_dashed', w: 210, h: 28, stroke: '#475569' },
        { id: 'ln_arr', cat: 'lignes', label: 'Flèche →', kind: 'line', shape: 'arrow_right', w: 190, h: 36, stroke: '#1d4ed8' },
        { id: 'ln_darr', cat: 'lignes', label: 'Double ↔', kind: 'line', shape: 'arrow_both', w: 200, h: 36, stroke: '#1d4ed8' },
        { id: 'ln_curve1', cat: 'lignes', label: 'Courbe ⤴', kind: 'line', shape: 'arrow_curve_up', w: 160, h: 76, stroke: '#b91c1c' },
        { id: 'ln_curve2', cat: 'lignes', label: 'Courbe ⤵', kind: 'line', shape: 'arrow_curve_down', w: 160, h: 76, stroke: '#0f766e' },
        { id: 'ln_elbow', cat: 'lignes', label: 'Coudée ↳', kind: 'line', shape: 'arrow_elbow', w: 150, h: 86, stroke: '#1d4ed8' },
        { id: 'ln_brace', cat: 'lignes', label: 'Accolade {', kind: 'line', shape: 'brace_left', w: 42, h: 130, stroke: '#1e293b' },
        { id: 'ln_hl_y', cat: 'lignes', label: 'Fluo Jaune', kind: 'highlight', w: 210, h: 26, fill: 'rgba(250, 204, 21, 0.45)' },
        { id: 'ln_hl_p', cat: 'lignes', label: 'Fluo Rose', kind: 'highlight', w: 210, h: 26, fill: 'rgba(244, 114, 182, 0.36)' },

        // --- POST-ITS & PAPETERIE (8) ---
        { id: 'ps_yellow', cat: 'postit', label: 'Post-it Jaune', kind: 'sticky', w: 178, h: 162, fill: '#fef08a', text: 'Idée à ne pas oublier…' },
        { id: 'ps_pink', cat: 'postit', label: 'Post-it Rose', kind: 'sticky', w: 178, h: 162, fill: '#fbcfe8', text: 'Point prioritaire…' },
        { id: 'ps_blue', cat: 'postit', label: 'Post-it Bleu', kind: 'sticky', w: 178, h: 162, fill: '#bae6fd', text: 'Note rapide…' },
        { id: 'ps_mint', cat: 'postit', label: 'Post-it Menthe', kind: 'sticky', w: 178, h: 162, fill: '#bbf7d0', text: 'Action validée ✓' },
        { id: 'ps_kraft', cat: 'postit', label: 'Post-it Kraft', kind: 'sticky', w: 178, h: 162, fill: '#e5c8a2', text: 'Brouillon…' },
        { id: 'ps_bristol', cat: 'postit', label: 'Fiche Bristol', kind: 'bristol', w: 220, h: 140, fill: '#ffffff', text: 'Fiche mémo\n- Point 1\n- Point 2' },
        { id: 'ps_washi', cat: 'postit', label: 'Washi Tape', kind: 'washi', w: 140, h: 28, fill: '#60a5fa' },
        { id: 'ps_remember', cat: 'postit', label: 'À retenir', kind: 'callout', w: 240, h: 92, fill: 'rgba(37,99,235,0.09)', stroke: '#2563eb', text: 'À RETENIR : Point essentiel de cette page.' },

        // --- BULLES, BADGES & TAMPONS (10) ---
        { id: 'bd_speech', cat: 'badges', label: 'Bulle parole', kind: 'shape', shape: 'speech', w: 185, h: 110, fill: '#ffffff', stroke: '#1e293b', text: 'Commentaire…' },
        { id: 'bd_thought', cat: 'badges', label: 'Bulle pensée', kind: 'shape', shape: 'cloud', w: 185, h: 112, fill: '#ffffff', stroke: '#334155', text: 'Réflexion…' },
        { id: 'bd_prio', cat: 'badges', label: 'Badge Prio', kind: 'badge', w: 126, h: 36, fill: '#dc2626', text: 'PRIORITÉ', textColor: '#ffffff' },
        { id: 'bd_done', cat: 'badges', label: 'Badge Validé', kind: 'badge', w: 124, h: 36, fill: '#059669', text: 'VALIDÉ ✓', textColor: '#ffffff' },
        { id: 'bd_stamp_u', cat: 'badges', label: 'Tampon Urgent', kind: 'stamp', w: 150, h: 52, stroke: '#b91c1c', text: 'URGENT', rot: -10 },
        { id: 'bd_stamp_c', cat: 'badges', label: 'Confidentiel', kind: 'stamp', w: 175, h: 52, stroke: '#1e3a8a', text: 'CONFIDENTIEL', rot: -8 },
        { id: 'bd_stamp_k', cat: 'badges', label: 'Idée Clé', kind: 'stamp', w: 150, h: 52, stroke: '#b45309', text: 'IDÉE CLÉ', rot: -6 },
        { id: 'bd_num', cat: 'badges', label: 'Puce 01', kind: 'shape', shape: 'circle', w: 54, h: 54, fill: '#1d4ed8', stroke: '#1d4ed8', text: '01', textColor: '#ffffff' },
        { id: 'bd_stars', cat: 'badges', label: '5 Étoiles', kind: 'stars', w: 146, h: 38, stroke: '#d97706', text: '★★★★★' },
        { id: 'bd_tag', cat: 'badges', label: 'Étiquette', kind: 'badge', w: 138, h: 36, fill: '#1e293b', text: '#STRATÉGIE', textColor: '#f8fafc' },

        // --- MODULES & BLOCS VISUELS (10) ---
        { id: 'md_kpi', cat: 'modules', label: 'Carte KPI', kind: 'mod_kpi', w: 185, h: 102, stroke: '#2563eb', kicker: 'OBJECTIF CHIFFRÉ', text: '+42%', sub: 'Progression mensuelle' },
        { id: 'md_prog', cat: 'modules', label: 'Progression', kind: 'mod_progress', w: 220, h: 78, stroke: '#2563eb', kicker: 'AVANCEMENT', pct: 65 },
        { id: 'md_check', cat: 'modules', label: 'Checklist', kind: 'mod_checklist', w: 215, h: 145, stroke: '#059669', kicker: 'PLAN D’ACTION', items: [{ t: 'Action 1', d: true }, { t: 'Action 2', d: false }, { t: 'Action 3', d: false }] },
        { id: 'md_table', cat: 'modules', label: 'Tableau 3×3', kind: 'mod_table', w: 270, h: 138, stroke: '#334155' },
        { id: 'md_pros', cat: 'modules', label: 'Pour / Contre', kind: 'mod_pros', w: 268, h: 138, stroke: '#2563eb' },
        { id: 'md_photo', cat: 'modules', label: 'Cadre Photo', kind: 'mod_photo', w: 200, h: 220, text: 'Ma photo' },
        { id: 'md_quote', cat: 'modules', label: 'Citation', kind: 'mod_quote', w: 250, h: 102, stroke: '#1d4ed8', text: '« La clarté précède la maîtrise. »' },
        { id: 'md_step', cat: 'modules', label: 'Étape', kind: 'mod_step', w: 225, h: 86, stroke: '#7c3aed', kicker: 'ÉTAPE 01', text: 'Définir la cible exacte' },
        { id: 'md_matrix', cat: 'modules', label: 'Matrice 2×2', kind: 'mod_matrix', w: 260, h: 190, stroke: '#1e3a8a' },
        { id: 'md_goal', cat: 'modules', label: 'Objectif', kind: 'mod_goal', w: 230, h: 98, stroke: '#d97706', kicker: 'OBJECTIF CLÉ', text: 'Lancer la v2 avant vendredi' },

        // --- ICÔNES & STICKERS (14) ---
        { id: 'ic_bulb', cat: 'stickers', label: 'Idée', kind: 'sticker', w: 64, h: 64, text: '💡' },
        { id: 'ic_target', cat: 'stickers', label: 'Cible', kind: 'sticker', w: 64, h: 64, text: '🎯' },
        { id: 'ic_rocket', cat: 'stickers', label: 'Fusée', kind: 'sticker', w: 64, h: 64, text: '🚀' },
        { id: 'ic_fire', cat: 'stickers', label: 'Focus', kind: 'sticker', w: 64, h: 64, text: '🔥' },
        { id: 'ic_crown', cat: 'stickers', label: 'VIP', kind: 'sticker', w: 64, h: 64, text: '👑' },
        { id: 'ic_timer', cat: 'stickers', label: 'Temps', kind: 'sticker', w: 64, h: 64, text: '⏱️' },
        { id: 'ic_cal', cat: 'stickers', label: 'Agenda', kind: 'sticker', w: 64, h: 64, text: '📅' },
        { id: 'ic_chart', cat: 'stickers', label: 'Croissance', kind: 'sticker', w: 64, h: 64, text: '📈' },
        { id: 'ic_brain', cat: 'stickers', label: 'Stratégie', kind: 'sticker', w: 64, h: 64, text: '🧠' },
        { id: 'ic_gem', cat: 'stickers', label: 'Premium', kind: 'sticker', w: 64, h: 64, text: '💎' },
        { id: 'ic_warn', cat: 'stickers', label: 'Alerte', kind: 'sticker', w: 64, h: 64, text: '⚠️' },
        { id: 'ic_ok', cat: 'stickers', label: 'Validé', kind: 'sticker', w: 64, h: 64, text: '✅' },
        { id: 'ic_trophy', cat: 'stickers', label: 'Victoire', kind: 'sticker', w: 64, h: 64, text: '🏆' },
        { id: 'ic_pin', cat: 'stickers', label: 'Punaise', kind: 'sticker', w: 56, h: 56, text: '📌' }
    ];

    const QUICK_SWATCHES = ['#2563eb', '#1e293b', '#dc2626', '#059669', '#d97706', '#7c3aed', '#fef08a', '#ffffff'];

    const ui = {
        drawerOpen: false,
        canvaCat: 'all',
        canvaQuery: '',
        libCat: 'all',
        libEl: null,
        selectedId: null,
        ctxBarEl: null,
        // Drawing tool: null | 'pen' | 'penBold' | 'highlighter' | 'eraser'
        drawTool: null,
        drawing: false,
        activeStroke: null,
        // Sheet fullscreen + zoom (actif partout : vue normale ET plein écran)
        sheetFs: false,
        zoomMode: 'custom', // 'fit' | 'custom'
        zoomScale: 1
    };

    const interact = {
        mode: null, // 'drag' | 'resize' | 'rotate'
        elId: null,
        handle: null,
        startX: 0,
        startY: 0,
        origX: 0,
        origY: 0,
        origW: 0,
        origH: 0,
        origRot: 0,
        cx: 0,
        cy: 0
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function getCurrentPage() {
        if (typeof global.getNotesData !== 'function') return null;
        const notes = global.getNotesData();
        const activeId = (typeof global.getCurrentNoteId === 'function') ? global.getCurrentNoteId() : (notes && notes.activePageId);
        if (!activeId || !notes || !Array.isArray(notes.pages)) return null;
        return notes.pages.find(p => p.id === activeId) || null;
    }

    function persistNotes() {
        const page = getCurrentPage();
        if (page) {
            syncActiveNotebookSubpage(page);
            page.updatedAt = new Date().toISOString();
        }
        if (typeof global.saveToStorage === 'function') global.saveToStorage(true);
        if (global.NotesProWorkspace && typeof global.NotesProWorkspace.refreshWorkflowSyncButton === 'function') {
            global.NotesProWorkspace.refreshWorkflowSyncButton();
        }
    }

    /* ======================================================================
       2B. DIMENSIONS A4 EXACTES (21 × 29,7 CM = 794 × 1123 PX · 1:1,414),
           COULEUR PERSONNALISÉE DE FEUILLE & MOTEUR CARNETS OUVRABLES 3D
       ====================================================================== */
    const A4_PORTRAIT_W = 794;
    const A4_PORTRAIT_H = 1123;

    const NATURAL_PAPER_BG = {
        blank: '#F4E799',
        seyes: '#FCFCFD',
        brouillon: '#F2EBD9',
        cahier_spirale: '#FAFBFD',
        bloc_jaune: '#FDF2B3',
        cahier_ecolier: '#FAF6EA',
        bloc_millimetre: '#FBF7EC',
        moleskine: '#F7F2E4',
        bullet_dot: '#F9F8F3',
        carnet_cuir: '#F1E3C6',
        carnet_kraft: '#CFA97E',
        carnet_cornell: '#FCFBF7'
    };

    const SHEET_COLOR_PRESETS = [
        { hex: '', label: 'Origine' },
        { hex: '#F4E799', label: 'Jaune Agenda' },
        { hex: '#FFFFFF', label: 'Blanc LibreOffice' },
        { hex: '#FAF6EA', label: 'Ivoire Doux' },
        { hex: '#F3E8D2', label: 'Parchemin' },
        { hex: '#EADBC2', label: 'Beige Sable' },
        { hex: '#E8F2FF', label: 'Bleu Ciel' },
        { hex: '#E8F8F0', label: 'Menthe Douce' },
        { hex: '#FCEBF2', label: 'Rose Poudré' },
        { hex: '#F1ECFF', label: 'Lavande' },
        { hex: '#EEF2F6', label: 'Gris Perle' },
        { hex: '#182132', label: 'Ardoise Nuit' },
        { hex: '#0E131D', label: 'Noir Carbone' }
    ];

    function isNotebookPaper(paperId) {
        return Boolean(paperId && PAPER_MAP[paperId] && paperId !== 'blank' && paperId !== 'seyes');
    }

    function normalizeHexColor(val) {
        const s = String(val || '').trim();
        if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
        if (/^#[0-9a-fA-F]{3}$/.test(s)) {
            return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase();
        }
        return '';
    }

    function isHexColorDark(hex) {
        const h = normalizeHexColor(hex);
        if (!h) return false;
        const r = parseInt(h.slice(1, 3), 16) / 255;
        const g = parseInt(h.slice(3, 5), 16) / 255;
        const b = parseInt(h.slice(5, 7), 16) / 255;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        return lum < 0.36;
    }

    function getEffectiveSheetColor(page) {
        if (!page) return '';
        if (isNotebookPaper(page.paperStyle) && page.notebook && Array.isArray(page.notebook.pages)) {
            const idx = Number(page.notebook.currentIndex) || 0;
            if (idx >= 1 && idx <= page.notebook.pages.length) {
                const sub = page.notebook.pages[idx - 1];
                if (sub && sub.sheetColor) return normalizeHexColor(sub.sheetColor);
            }
        }
        return normalizeHexColor(page.sheetColor || '');
    }

    function applySheetColorToDom(page) {
        const doc = global.document;
        if (!doc) return;
        const frame = doc.getElementById('noteSheetFrame');
        const stage = doc.getElementById('notePaperStage');
        const swatch = doc.getElementById('noteSheetColorSwatch');
        const paperId = (page && PAPER_MAP[page.paperStyle]) ? page.paperStyle : 'blank';
        const customHex = getEffectiveSheetColor(page);
        const displayHex = customHex || NATURAL_PAPER_BG[paperId] || '#F4E799';
        const dark = customHex ? isHexColorDark(customHex) : false;

        if (frame) {
            if (customHex) {
                frame.classList.add('has-custom-sheet-color');
                frame.style.setProperty('--note-custom-sheet-bg', customHex);
            } else {
                frame.classList.remove('has-custom-sheet-color');
                frame.style.removeProperty('--note-custom-sheet-bg');
            }
            frame.classList.toggle('is-dark-sheet', dark);
        }
        if (stage) {
            stage.classList.toggle('is-dark-sheet', dark);
        }
        if (swatch) {
            swatch.style.background = displayHex;
        }
    }

    function setPageSheetColor(hexOrEmpty, applyAllNotebookPages) {
        let page = getCurrentPage();
        if (!page && typeof global.createNotePageWith === 'function') {
            global.createNotePageWith('Nouvelle feuille', '📝 Notes', { paperStyle: 'blank', sheetColor: normalizeHexColor(hexOrEmpty) || null });
            return;
        }
        if (!page) return;
        const clean = normalizeHexColor(hexOrEmpty) || null;

        if (isNotebookPaper(page.paperStyle)) {
            ensureNotebookStructure(page);
            const nb = page.notebook;
            const idx = Number(nb.currentIndex) || 0;
            if (applyAllNotebookPages || idx === 0 || idx > nb.pages.length) {
                page.sheetColor = clean;
                nb.pages.forEach(sp => { sp.sheetColor = clean; });
            } else {
                nb.pages[idx - 1].sheetColor = clean;
                page.sheetColor = clean;
            }
        } else {
            page.sheetColor = clean;
        }

        applySheetColorToDom(page);
        persistNotes();
    }

    let colorPopEl = null;
    function closeSheetColorPopover() {
        if (colorPopEl && colorPopEl.parentNode) colorPopEl.parentNode.removeChild(colorPopEl);
        colorPopEl = null;
        if (global.document) {
            global.document.querySelectorAll('#btnNoteSheetColor, #nsfsColorBtn').forEach(b => b.classList.remove('is-active'));
        }
    }

    function openSheetColorPopover(anchorBtn) {
        const doc = global.document;
        if (!doc || !doc.body) return;
        const wasOpen = Boolean(colorPopEl);
        closeSheetColorPopover();
        if (wasOpen) return;

        if (anchorBtn) anchorBtn.classList.add('is-active');
        const page = getCurrentPage();
        const paperId = (page && PAPER_MAP[page.paperStyle]) ? page.paperStyle : 'blank';
        const isNb = Boolean(page && isNotebookPaper(paperId));
        const activeCustom = getEffectiveSheetColor(page);
        const currentDisplay = activeCustom || NATURAL_PAPER_BG[paperId] || '#F4E799';

        const pop = doc.createElement('div');
        pop.id = 'noteSheetColorPopover';
        pop.className = 'notes-sheet-color-popover';
        pop.addEventListener('click', (e) => e.stopPropagation());
        pop.innerHTML = `
            <div class="nscp-head">
                <span>🎨 Couleur de la feuille</span>
                <button type="button" class="nscp-reset-btn" id="nscpResetBtn" title="Revenir à la teinte d’origine du support">↺ Origine</button>
            </div>
            <div class="nscp-swatches">
                ${SHEET_COLOR_PRESETS.filter(p => p.hex).map(p => `
                    <button type="button" class="nscp-swatch ${activeCustom === p.hex ? 'is-selected' : ''}" data-sc-hex="${p.hex}" style="background:${p.hex};" title="${esc(p.label)} (${p.hex})"></button>
                `).join('')}
            </div>
            <div class="nscp-custom-row">
                <label class="nscp-picker-lbl">
                    <input type="color" id="nscpNativePicker" value="${currentDisplay}">
                    <span>Couleur au choix</span>
                </label>
                <input type="text" id="nscpHexInput" class="nscp-hex-inp" value="${currentDisplay}" maxlength="7" spellcheck="false" aria-label="Code couleur hexadécimal">
            </div>
            ${isNb ? `<label class="nscp-all-nb-chk"><input type="checkbox" id="nscpApplyAllNb" checked><span>Appliquer à toutes les pages de ce carnet</span></label>` : ''}
        `;

        doc.body.appendChild(pop);
        colorPopEl = pop;

        const r = anchorBtn ? anchorBtn.getBoundingClientRect() : { left: 260, bottom: 110, top: 80 };
        const vw = global.innerWidth || 1280;
        const vh = global.innerHeight || 800;
        const pw = pop.offsetWidth || 268;
        const ph = pop.offsetHeight || 210;
        let left = Math.max(10, Math.min(vw - pw - 10, r.left));
        let top = r.bottom + 6;
        if (top + ph > vh - 10 && r.top - ph - 6 > 10) top = r.top - ph - 6;
        pop.style.left = Math.round(left) + 'px';
        pop.style.top = Math.round(top) + 'px';

        const shouldAll = () => {
            const chk = pop.querySelector('#nscpApplyAllNb');
            return chk ? chk.checked : false;
        };
        const syncPopSelection = (hex) => {
            const disp = hex || NATURAL_PAPER_BG[paperId] || '#F4E799';
            const nat = pop.querySelector('#nscpNativePicker');
            const inp = pop.querySelector('#nscpHexInput');
            if (nat) nat.value = disp;
            if (inp) inp.value = disp;
            pop.querySelectorAll('.nscp-swatch').forEach(sw => {
                sw.classList.toggle('is-selected', sw.getAttribute('data-sc-hex') === hex);
            });
        };

        pop.querySelectorAll('.nscp-swatch').forEach(sw => {
            sw.addEventListener('click', () => {
                const hex = sw.getAttribute('data-sc-hex');
                setPageSheetColor(hex, shouldAll());
                syncPopSelection(hex);
            });
        });

        const natPicker = pop.querySelector('#nscpNativePicker');
        if (natPicker) {
            natPicker.addEventListener('input', (e) => {
                const hex = normalizeHexColor(e.target.value);
                if (hex) {
                    setPageSheetColor(hex, shouldAll());
                    syncPopSelection(hex);
                }
            });
        }

        const hexInp = pop.querySelector('#nscpHexInput');
        if (hexInp) {
            hexInp.addEventListener('change', () => {
                const hex = normalizeHexColor(hexInp.value);
                if (hex) {
                    setPageSheetColor(hex, shouldAll());
                    syncPopSelection(hex);
                }
            });
        }

        const resetBtn = pop.querySelector('#nscpResetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                setPageSheetColor('', true);
                syncPopSelection('');
            });
        }
    }

    /* ======================================================================
       2C. GALERIE COMPLÈTE DES 12 SUPPORTS & CARNETS À L'OUVERTURE D'UNE PAGE
       ====================================================================== */
    let modalFilterCat = 'all';
    let modalBoundOnce = false;

    function renderModal12Grid(selectedPaperId, catFilter) {
        const doc = global.document;
        if (!doc) return;
        const grid = doc.getElementById('newNotePaperGrid');
        if (!grid) return;
        const cat = catFilter || modalFilterCat || 'all';
        modalFilterCat = cat;

        const tabsWrap = doc.getElementById('newNoteCatTabs');
        if (tabsWrap) {
            tabsWrap.querySelectorAll('[data-nncat]').forEach(t => {
                t.classList.toggle('is-active', t.getAttribute('data-nncat') === cat);
            });
        }

        const items = PAPER_CATALOG.filter(p => cat === 'all' || p.cat === cat);
        const curSel = (selectedPaperId && PAPER_MAP[selectedPaperId])
            ? selectedPaperId
            : ((doc.getElementById('newNotePaperInput') && doc.getElementById('newNotePaperInput').value) || 'blank');

        grid.innerHTML = items.map(p => {
            const isNb = isNotebookPaper(p.id);
            const badge = isNb ? '📖 Carnet ouvrable' : '📄 A4 · 21×29,7';
            const thumbHtml = isNb
                ? `<span class="nnpm-mini-book mc-${p.id}"><i class="nnpm-mb-spine"></i><i class="nnpm-mb-plaque"></i><i class="nnpm-mb-band"></i><i class="nnpm-mb-pages"></i></span>`
                : `<span class="notes-modal-paper-thumb notes-lib-mini-sheet p-${p.id}"></span>`;
            return `
                <button type="button" data-mp="${p.id}" class="notes-modal-paper-opt nnpm-card12 ${curSel === p.id ? 'is-selected' : ''}">
                    <span class="nnpm-card12-preview">
                        ${thumbHtml}
                        <em class="nnpm-card12-badge ${isNb ? 'is-book' : 'is-a4'}">${badge}</em>
                    </span>
                    <span class="nnpm-card12-meta">
                        <strong>${esc(p.icon + ' ' + p.name)}</strong>
                        <small>${esc(p.desc)}</small>
                    </span>
                </button>`;
        }).join('');

        grid.querySelectorAll('[data-mp]').forEach(btn => {
            btn.addEventListener('click', () => {
                const pid = btn.getAttribute('data-mp');
                if (typeof global.selectNewNoteModalPaper === 'function') {
                    global.selectNewNoteModalPaper(pid);
                }
            });
            btn.addEventListener('dblclick', () => {
                const pid = btn.getAttribute('data-mp');
                if (typeof global.selectNewNoteModalPaper === 'function') global.selectNewNoteModalPaper(pid);
                if (typeof global.confirmCreateNewNotePage === 'function') global.confirmCreateNewNotePage();
            });
        });
    }

    function prepareNewPageModal(selectedPaperId, defaultCatFilter) {
        const doc = global.document;
        if (!doc) return;
        const validPaper = (selectedPaperId && PAPER_MAP[selectedPaperId]) ? selectedPaperId : 'blank';
        const validCat = ['all', 'feuilles', 'cahiers', 'carnets'].includes(defaultCatFilter) ? defaultCatFilter : 'all';

        const colorHidden = doc.getElementById('newNoteSheetColorVal');
        if (colorHidden) colorHidden.value = '';
        const colorBar = doc.getElementById('newNoteColorBar');
        if (colorBar) {
            colorBar.querySelectorAll('.nnpm-cswatch').forEach(sw => {
                sw.classList.toggle('is-selected', (sw.getAttribute('data-nnc') || '') === '');
            });
        }

        if (!modalBoundOnce) {
            modalBoundOnce = true;
            const tabsWrap = doc.getElementById('newNoteCatTabs');
            if (tabsWrap) {
                tabsWrap.querySelectorAll('[data-nncat]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const c = btn.getAttribute('data-nncat') || 'all';
                        const cur = (doc.getElementById('newNotePaperInput') && doc.getElementById('newNotePaperInput').value) || 'blank';
                        renderModal12Grid(cur, c);
                    });
                });
            }
            if (colorBar) {
                colorBar.querySelectorAll('.nnpm-cswatch').forEach(sw => {
                    sw.addEventListener('click', () => {
                        const v = sw.getAttribute('data-nnc') || '';
                        const hid = doc.getElementById('newNoteSheetColorVal');
                        if (hid) hid.value = v;
                        colorBar.querySelectorAll('.nnpm-cswatch').forEach(b => b.classList.toggle('is-selected', b === sw));
                    });
                });
                const customInp = doc.getElementById('newNoteCustomColorPicker');
                if (customInp) {
                    customInp.addEventListener('input', (e) => {
                        const hex = normalizeHexColor(e.target.value);
                        const hid = doc.getElementById('newNoteSheetColorVal');
                        if (hid && hex) hid.value = hex;
                        colorBar.querySelectorAll('.nnpm-cswatch').forEach(b => b.classList.remove('is-selected'));
                    });
                }
            }
        }

        renderModal12Grid(validPaper, validCat);
        if (typeof global.selectNewNoteModalPaper === 'function') {
            global.selectNewNoteModalPaper(validPaper);
        }
    }

    /* ======================================================================
       2D. CARNETS RÉALISTES OUVRABLES PAGE PAR PAGE (COUVERTURE → PAGES → FIN)
           AVEC ANIMATION 3D RÉALISTE DE TOURNAGE DE PAGE
       ====================================================================== */
    const COVER_SPECS = {
        brouillon: {
            brand: 'PAPETERIE CLASSIQUE · 70G RECYCLÉ',
            kicker: 'CAHIER DE BROUILLON',
            emblem: '🗒️',
            colophon: 'BROUILLON AGRAFÉ · FABRICATION TRADITIONNELLE'
        },
        cahier_spirale: {
            brand: 'INGÉNIERIE & PROJETS · QUADRILLAGE 5×5',
            kicker: 'CAHIER SPIRALE DOUBLE MÉTAL',
            emblem: '🌀',
            colophon: 'RELIURE TWIN-WIRE · PAPIER VELOUTÉ 90G'
        },
        bloc_jaune: {
            brand: 'AMERICAN LEGAL PAD · CANARY EDITION',
            kicker: 'BLOC-NOTES EXÉCUTIF',
            emblem: '✒️',
            colophon: 'RELIURE SUPÉRIEURE RIVETÉE · DOUBLE MARGE'
        },
        cahier_ecolier: {
            brand: 'COLLECTION ÉCOLIER · GRANDS CARREAUX SÉYÈS',
            kicker: 'CAHIER COUSU FIL',
            emblem: '📕',
            colophon: 'PIQÛRE FIL TRADITIONNELLE · PAPIER IVOIRE 90G'
        },
        bloc_millimetre: {
            brand: 'STUDIO D’ARCHITECTURE · ÉCHELLE 1:1',
            kicker: 'CARNET MILLIMÉTRÉ TECHNIQUE',
            emblem: '📐',
            colophon: 'TRAME MILLIMÉTRÉE DE PRÉCISION · SÉRIE PRO'
        },
        moleskine: {
            brand: 'ÉDITION LÉGENDAIRE · PAPIER IVOIRE SANS ACIDE',
            kicker: 'CARNET MOLESKINE NOIR',
            emblem: '📓',
            colophon: 'COUVERTURE RIGIDE · ÉLASTIQUE & SIGNET TISSÉ'
        },
        bullet_dot: {
            brand: 'DOT GRID JOURNAL · PAPIER ÉPAIS 120G',
            kicker: 'BULLET JOURNAL PRO',
            emblem: '⠿',
            colophon: 'TRAME POINTILLÉE 5MM · INDEX & PAGES NUMÉROTÉES'
        },
        carnet_cuir: {
            brand: 'ATELIER ARTISANAL · PLEINE FLEUR COGNAC',
            kicker: 'CARNET CUIR VINTAGE',
            emblem: '🪶',
            colophon: 'SURPIQÛRE SELLIER · PAPIER PARCHEMIN VIEILLI'
        },
        carnet_kraft: {
            brand: 'ATELIER BRUT · FIBRES NATURELLES NON BLANCHIES',
            kicker: 'CARNET KRAFT & CROQUIS',
            emblem: '📦',
            colophon: 'DOS TOILÉ NOIR · KRAFT ÉPAIS 110G'
        },
        carnet_cornell: {
            brand: 'UNIVERSITÉ & STRATÉGIE · SYSTÈME STRUCTURÉ',
            kicker: 'CARNET MÉTHODE CORNELL',
            emblem: '🎓',
            colophon: 'COLONNE MOTS-CLÉS · NOTES & SYNTHÈSE EXÉCUTIVE'
        }
    };

    let flipAnimTimer = null;

    function makeBlankNotebookSubpage(num, sheetColor) {
        return {
            id: 'nbp_' + Date.now() + '_' + num + '_' + Math.floor(Math.random() * 999),
            content: '',
            elements: [],
            drawStrokes: [],
            sheetColor: sheetColor || null
        };
    }

    function initFreshNotebook(page, initialPages) {
        if (!page) return;
        const total = Math.max(2, Math.min(80, Number(initialPages) || 6));
        const subPages = [];
        for (let i = 1; i <= total; i++) {
            subPages.push(makeBlankNotebookSubpage(i, page.sheetColor || null));
        }
        if (page.content || (Array.isArray(page.elements) && page.elements.length) || (Array.isArray(page.drawStrokes) && page.drawStrokes.length)) {
            subPages[0].content = page.content || '';
            subPages[0].elements = Array.isArray(page.elements) ? JSON.parse(JSON.stringify(page.elements)) : [];
            subPages[0].drawStrokes = Array.isArray(page.drawStrokes) ? JSON.parse(JSON.stringify(page.drawStrokes)) : [];
        }
        page.notebook = {
            currentIndex: 0, // 0 = Couverture avant, 1..N = Pages intérieures, N+1 = Couverture arrière (Fin)
            pages: subPages
        };
    }

    function ensureNotebookStructure(page) {
        if (!page || !isNotebookPaper(page.paperStyle)) return null;
        if (!page.notebook || !Array.isArray(page.notebook.pages) || page.notebook.pages.length === 0) {
            const hadLegacyContent = Boolean(
                (page.content && String(page.content).trim()) ||
                (Array.isArray(page.elements) && page.elements.length > 0) ||
                (Array.isArray(page.drawStrokes) && page.drawStrokes.length > 0)
            );
            initFreshNotebook(page, 6);
            if (hadLegacyContent) {
                page.notebook.currentIndex = 1;
            }
        }
        const nb = page.notebook;
        if (typeof nb.currentIndex !== 'number' || isNaN(nb.currentIndex)) nb.currentIndex = 0;
        if (nb.currentIndex < 0) nb.currentIndex = 0;
        if (nb.currentIndex > nb.pages.length + 1) nb.currentIndex = nb.pages.length + 1;
        return nb;
    }

    function syncActiveNotebookSubpage(page) {
        if (!page || !isNotebookPaper(page.paperStyle) || !page.notebook || !Array.isArray(page.notebook.pages)) return;
        const nb = page.notebook;
        const idx = Number(nb.currentIndex) || 0;
        if (idx >= 1 && idx <= nb.pages.length) {
            const sub = nb.pages[idx - 1];
            const ed = global.document && global.document.getElementById('noteEditor');
            const active = getCurrentPage();
            if (ed && active && String(active.id) === String(page.id) && ed.dataset.nbCoverHidden !== '1') {
                page.content = ed.innerHTML;
            }
            sub.content = page.content || '';
            sub.elements = Array.isArray(page.elements) ? page.elements : [];
            sub.drawStrokes = Array.isArray(page.drawStrokes) ? page.drawStrokes : [];
            if (page.sheetColor !== undefined) sub.sheetColor = page.sheetColor || null;
        }
    }

    function ensureNotebookOpenForEditing() {
        const page = getCurrentPage();
        if (!page || !isNotebookPaper(page.paperStyle)) return page;
        const nb = ensureNotebookStructure(page);
        if (!nb) return page;
        if (nb.currentIndex === 0) {
            flipNotebookTo(1, { instant: true });
        } else if (nb.currentIndex > nb.pages.length) {
            flipNotebookTo(nb.pages.length, { instant: true });
        }
        return page;
    }

    function buildSpiralRingsHtml(sideCls) {
        let rings = '';
        for (let i = 0; i < 15; i++) {
            rings += '<i class="nb-spiral-loop"></i>';
        }
        return `<div class="nb-spiral-rails ${sideCls || ''}">${rings}</div>`;
    }

    function buildNotebookCoverHtml(page, side) {
        const paperId = (page && PAPER_MAP[page.paperStyle]) ? page.paperStyle : 'moleskine';
        const info = PAPER_MAP[paperId] || PAPER_CATALOG[7];
        const spec = COVER_SPECS[paperId] || COVER_SPECS.moleskine;
        const nb = ensureNotebookStructure(page);
        const total = nb ? nb.pages.length : 6;
        const title = (page && page.title) ? page.title : info.name;
        const folder = (page && page.folder) ? page.folder : '📝 Notes';
        const dateStr = (page && page.createdAt) ? page.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10);

        const extraDecor =
            paperId === 'cahier_spirale' ? buildSpiralRingsHtml(side === 'back' ? 'is-right' : 'is-left') :
            paperId === 'bloc_jaune' ? '<div class="nb-cov-legal-head"><i></i><i></i><i></i></div>' :
            paperId === 'carnet_cuir' ? '<span class="nb-cov-brass is-tl"></span><span class="nb-cov-brass is-tr"></span><span class="nb-cov-brass is-bl"></span><span class="nb-cov-brass is-br"></span><div class="nb-cov-leather-strap"><i></i></div>' :
            (paperId === 'moleskine' || paperId === 'bullet_dot') ? `<div class="nb-cov-elastic ${side === 'back' ? 'is-back' : ''}"></div><div class="nb-cov-ribbon-tail"></div>` :
            paperId === 'cahier_ecolier' ? '<div class="nb-cov-stitch-thread"></div>' :
            paperId === 'brouillon' ? '<div class="nb-cov-staples"><i></i><i></i></div>' : '';

        if (side === 'back') {
            return `
                <div class="nb-cover-surface is-back cover-${paperId}">
                    <div class="nb-cov-spine is-right"></div>
                    ${extraDecor}
                    <div class="nb-back-center">
                        <div class="nb-back-emblem">${spec.emblem}</div>
                        <div class="nb-back-stamp">FIN DU CARNET</div>
                        <div class="nb-back-title">${esc(title)}</div>
                        <div class="nb-back-meta">${total} ${total > 1 ? 'pages numérotées' : 'page'} · ${esc(folder)}</div>
                        <div class="nb-back-actions">
                            <button type="button" class="nb-cov-btn is-secondary" data-nb-act="prev-last">← Page ${total}</button>
                            <button type="button" class="nb-cov-btn is-accent" data-nb-act="add-page">+ Ajouter une page</button>
                            <button type="button" class="nb-cov-btn is-primary" data-nb-act="go-cover">↺ Refermer (Couverture)</button>
                        </div>
                    </div>
                    <div class="nb-back-colophon">${esc(spec.colophon)}</div>
                </div>`;
        }

        return `
            <div class="nb-cover-surface is-front cover-${paperId}" data-nb-open-zone="1">
                <div class="nb-cov-spine is-left"></div>
                ${extraDecor}
                <div class="nb-front-inner">
                    <div class="nb-cov-brand">${esc(spec.brand)}</div>
                    <div class="nb-cov-plaque" onclick="event.stopPropagation()">
                        <div class="nb-cov-kicker">${esc(spec.kicker)}</div>
                        <input type="text" class="nb-cov-title-inp" id="nbCoverTitleInput" value="${esc(title)}" placeholder="Titre du carnet…" aria-label="Titre du carnet">
                        <div class="nb-cov-plaque-meta">
                            <span>${esc(folder)}</span>
                            <span>•</span>
                            <span>${total} pages</span>
                            <span>•</span>
                            <span>${esc(dateStr)}</span>
                        </div>
                    </div>
                    <div class="nb-cov-open-cta">
                        <button type="button" class="nb-cov-open-btn" data-nb-act="open-first">
                            <span>📖 Ouvrir le carnet</span>
                            <span class="nb-cov-open-arr">→</span>
                        </button>
                        <span class="nb-cov-hint">Cliquez sur la couverture ou le bord droit pour tourner les pages</span>
                    </div>
                </div>
                <div class="nb-cov-corner-turn" data-nb-act="open-first" title="Ouvrir la couverture →"></div>
            </div>`;
    }

    function refreshNotebookCoverTitle(page) {
        const inp = global.document && global.document.getElementById('nbCoverTitleInput');
        if (inp && page && global.document.activeElement !== inp) {
            inp.value = page.title || '';
        }
    }

    function renderNotebookNavBar(page) {
        const doc = global.document;
        if (!doc) return;
        const bar = doc.getElementById('noteBookNavBar');
        if (!bar) return;

        if (!page || !isNotebookPaper(page.paperStyle)) {
            bar.style.display = 'none';
            bar.innerHTML = '';
            return;
        }

        const nb = ensureNotebookStructure(page);
        const total = nb.pages.length;
        const idx = nb.currentIndex;
        const info = PAPER_MAP[page.paperStyle] || PAPER_CATALOG[7];

        const posLabel = idx === 0
            ? 'Couverture avant'
            : (idx > total ? 'Fin du carnet (Dos)' : `Page ${idx} sur ${total}`);

        let optionsHtml = `<option value="0" ${idx === 0 ? 'selected' : ''}>📕 Couverture avant</option>`;
        for (let i = 1; i <= total; i++) {
            const sp = nb.pages[i - 1];
            const plain = String((sp && sp.content) || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            const snippet = plain ? (' — ' + plain.slice(0, 22) + (plain.length > 22 ? '…' : '')) : '';
            optionsHtml += `<option value="${i}" ${idx === i ? 'selected' : ''}>📄 Page ${i} / ${total}${esc(snippet)}</option>`;
        }
        optionsHtml += `<option value="${total + 1}" ${idx === total + 1 ? 'selected' : ''}>📘 Fin du carnet (Dos)</option>`;

        bar.style.display = 'flex';
        bar.innerHTML = `
            <div class="nbn-left">
                <span class="nbn-book-badge">${esc(info.icon + ' ' + info.shortName)}</span>
                <button type="button" class="nbn-btn ${idx === 0 ? 'is-active' : ''}" data-nb-nav="0" title="Aller à la couverture du carnet">Couverture</button>
            </div>
            <div class="nbn-center">
                <button type="button" class="nbn-arrow" data-nb-step="-1" ${idx <= 0 ? 'disabled' : ''} title="Tourner vers la page précédente">◀ Préc.</button>
                <select class="nbn-page-select" id="nbNavPageSelect" aria-label="Aller à une page du carnet" title="${esc(posLabel)}">
                    ${optionsHtml}
                </select>
                <button type="button" class="nbn-arrow" data-nb-step="1" ${idx >= total + 1 ? 'disabled' : ''} title="Tourner vers la page suivante">Suiv. ▶</button>
            </div>
            <div class="nbn-right">
                <button type="button" class="nbn-btn is-add" data-nb-add="1" title="Insérer une nouvelle page dans ce carnet">+ Page</button>
                ${(idx >= 1 && idx <= total && total > 1) ? `<button type="button" class="nbn-btn is-del" data-nb-del="1" title="Retirer cette page du carnet">🗑</button>` : ''}
                <button type="button" class="nbn-btn ${idx === total + 1 ? 'is-active' : ''}" data-nb-nav="${total + 1}" title="Aller à la fin du carnet (couverture arrière)">Fin</button>
            </div>
        `;

        bar.querySelectorAll('[data-nb-nav]').forEach(btn => {
            btn.addEventListener('click', () => flipNotebookTo(Number(btn.getAttribute('data-nb-nav'))));
        });
        bar.querySelectorAll('[data-nb-step]').forEach(btn => {
            btn.addEventListener('click', () => {
                const delta = Number(btn.getAttribute('data-nb-step')) || 0;
                flipNotebookTo(idx + delta);
            });
        });
        const sel = bar.querySelector('#nbNavPageSelect');
        if (sel) {
            sel.addEventListener('change', () => flipNotebookTo(Number(sel.value)));
        }
        const addBtn = bar.querySelector('[data-nb-add]');
        if (addBtn) {
            addBtn.addEventListener('click', () => addNotebookPage(true));
        }
        const delBtn = bar.querySelector('[data-nb-del]');
        if (delBtn) {
            delBtn.addEventListener('click', () => deleteCurrentNotebookPage());
        }
    }

    function renderNotebookPhysicalDecor(page) {
        const doc = global.document;
        if (!doc) return;
        const decor = doc.getElementById('noteBookPhysicalDecor');
        const stage = doc.getElementById('notePaperStage');
        const frame = doc.getElementById('noteSheetFrame');
        if (!decor || !stage || !frame) return;

        if (!page || !isNotebookPaper(page.paperStyle)) {
            stage.classList.remove('is-notebook-book', 'is-nb-cover-front', 'is-nb-cover-back', 'is-nb-open-page');
            frame.classList.remove('is-notebook-frame', 'is-nb-cover-active');
            decor.innerHTML = '';
            const cov = doc.getElementById('noteBookCoverOverlay');
            if (cov) { cov.style.display = 'none'; cov.innerHTML = ''; }
            const ed = doc.getElementById('noteEditor');
            if (ed) delete ed.dataset.nbCoverHidden;
            return;
        }

        const nb = ensureNotebookStructure(page);
        const total = Math.max(1, nb.pages.length);
        const idx = nb.currentIndex;
        const isFront = idx === 0;
        const isBack = idx > total;
        const isOpenPage = !isFront && !isBack;

        stage.classList.add('is-notebook-book');
        stage.classList.toggle('is-nb-cover-front', isFront);
        stage.classList.toggle('is-nb-cover-back', isBack);
        stage.classList.toggle('is-nb-open-page', isOpenPage);
        frame.classList.add('is-notebook-frame');
        frame.classList.toggle('is-nb-cover-active', isFront || isBack);

        // Épaisseur réaliste des tranches de pages à gauche et à droite selon la progression dans le carnet
        const progress = isFront ? 0 : (isBack ? 1 : (idx - 1) / Math.max(1, total));
        const rightStackPx = isFront ? 10 : (isBack ? 0 : Math.max(3, Math.round(11 * (1 - progress))));
        const leftStackPx = (isFront || idx <= 1) ? 0 : (isBack ? 10 : Math.max(3, Math.round(11 * progress)));

        decor.innerHTML = `
            ${leftStackPx > 0 ? `<div class="nb-paper-stack is-left" style="width:${leftStackPx}px;"></div>` : ''}
            ${rightStackPx > 0 ? `<div class="nb-paper-stack is-right" style="width:${rightStackPx}px;"></div>` : ''}
            <div class="nb-paper-stack-bottom"></div>
            ${isOpenPage ? `
                <div class="nb-open-spine-gutter"></div>
                <div class="nb-folio-badge">Page ${idx} / ${total}</div>
                <button type="button" class="nb-corner-hotspot is-prev" data-nb-corner="-1" title="← Page précédente" aria-label="Page précédente"></button>
                <button type="button" class="nb-corner-hotspot is-next" data-nb-corner="1" title="Tourner la page →" aria-label="Page suivante"></button>
            ` : ''}
        `;

        decor.querySelectorAll('[data-nb-corner]').forEach(btn => {
            btn.addEventListener('pointerdown', (e) => e.stopPropagation());
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const d = Number(btn.getAttribute('data-nb-corner')) || 1;
                flipNotebookTo(idx + d);
            });
        });
    }

    function loadNotebookIndexIntoDom(page, targetIdx) {
        if (!page || !isNotebookPaper(page.paperStyle)) return;
        const doc = global.document;
        const nb = ensureNotebookStructure(page);
        const total = nb.pages.length;
        const clamped = Math.max(0, Math.min(total + 1, Number(targetIdx) || 0));
        nb.currentIndex = clamped;

        const ed = doc && doc.getElementById('noteEditor');
        const cov = doc && doc.getElementById('noteBookCoverOverlay');
        const chrome = doc && doc.getElementById('noteSheetChrome');
        const svg = doc && doc.getElementById('noteDrawSvg');
        const canvasLayer = doc && doc.getElementById('noteCanvasLayer');

        if (clamped >= 1 && clamped <= total) {
            const sub = nb.pages[clamped - 1];
            page.content = sub.content || '';
            page.elements = Array.isArray(sub.elements) ? sub.elements : (sub.elements = []);
            page.drawStrokes = Array.isArray(sub.drawStrokes) ? sub.drawStrokes : (sub.drawStrokes = []);
            page.sheetColor = sub.sheetColor || null;

            if (cov) {
                cov.style.display = 'none';
                cov.innerHTML = '';
            }
            if (ed) {
                delete ed.dataset.nbCoverHidden;
                ed.style.display = 'block';
                ed.innerHTML = page.content;
            }
            if (chrome) chrome.style.visibility = 'visible';
            if (svg) svg.style.visibility = 'visible';
            if (canvasLayer) canvasLayer.style.visibility = 'visible';

            applySheetColorToDom(page);
            renderCanvasElements(page);
            if (global.NotesDrawStudio && typeof global.NotesDrawStudio.renderStrokes === 'function') {
                global.NotesDrawStudio.renderStrokes(page);
            } else {
                renderDrawStrokes(page);
            }
        } else {
            // Couverture avant (0) ou Couverture arrière (total + 1)
            const side = clamped === 0 ? 'front' : 'back';
            if (ed) {
                ed.dataset.nbCoverHidden = '1';
                ed.blur();
            }
            if (chrome) chrome.style.visibility = 'hidden';
            if (svg) svg.style.visibility = 'hidden';
            if (canvasLayer) canvasLayer.style.visibility = 'hidden';
            ui.selectedId = null;
            syncContextBar();

            if (cov) {
                cov.style.display = 'flex';
                cov.innerHTML = buildNotebookCoverHtml(page, side);

                const titleInp = cov.querySelector('#nbCoverTitleInput');
                if (titleInp) {
                    titleInp.addEventListener('click', (e) => e.stopPropagation());
                    titleInp.addEventListener('input', () => {
                        page.title = titleInp.value;
                        const ribTitle = doc.getElementById('notePageTitle');
                        if (ribTitle) ribTitle.value = titleInp.value;
                        page.updatedAt = new Date().toISOString();
                        if (typeof global.saveToStorage === 'function') global.saveToStorage(true);
                        if (typeof global.renderNotesSidebar === 'function') global.renderNotesSidebar();
                    });
                }

                cov.querySelectorAll('[data-nb-act]').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const act = btn.getAttribute('data-nb-act');
                        if (act === 'open-first') flipNotebookTo(1);
                        else if (act === 'prev-last') flipNotebookTo(total);
                        else if (act === 'add-page') addNotebookPage(false);
                        else if (act === 'go-cover') flipNotebookTo(0);
                    });
                });

                const openZone = cov.querySelector('[data-nb-open-zone]');
                if (openZone) {
                    openZone.addEventListener('click', (e) => {
                        if (e.target.closest('input, button')) return;
                        flipNotebookTo(1);
                    });
                }
            }
            applySheetColorToDom(page);
        }

        renderNotebookPhysicalDecor(page);
        renderNotebookNavBar(page);
        updateDocStatusBar(page);
    }

    function buildOutgoingFacePreviewHtml(page, idx) {
        const paperId = (page && PAPER_MAP[page.paperStyle]) ? page.paperStyle : 'moleskine';
        const nb = ensureNotebookStructure(page);
        const total = nb ? nb.pages.length : 1;
        if (idx === 0) {
            return `<div class="nb-flip-cov-clone">${buildNotebookCoverHtml(page, 'front')}</div>`;
        }
        if (idx > total) {
            return `<div class="nb-flip-cov-clone">${buildNotebookCoverHtml(page, 'back')}</div>`;
        }
        const sub = nb.pages[idx - 1] || {};
        const bg = normalizeHexColor(sub.sheetColor || page.sheetColor || '') || NATURAL_PAPER_BG[paperId] || '#F7F2E4';
        const dark = isHexColorDark(bg);
        const safeSnippet = String(sub.content || '')
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
        return `
            <div class="nb-flip-sheet-clone paper-${paperId}" style="background-color:${bg};color:${dark ? '#F1F5F9' : '#1F2A44'};">
                <div class="notes-sheet-chrome">${buildSheetChromeHtml(paperId)}</div>
                <div class="nb-flip-sheet-text">${safeSnippet}</div>
                <div class="nb-folio-badge">Page ${idx} / ${total}</div>
            </div>`;
    }

    function flipNotebookTo(targetIdx, opts) {
        const page = getCurrentPage();
        if (!page || !isNotebookPaper(page.paperStyle)) return;
        const nb = ensureNotebookStructure(page);
        const total = nb.pages.length;
        const nextIdx = Math.max(0, Math.min(total + 1, Number(targetIdx)));
        const prevIdx = nb.currentIndex;
        if (isNaN(nextIdx)) return;

        syncActiveNotebookSubpage(page);
        if (nextIdx === prevIdx && !(opts && opts.force)) {
            renderNotebookNavBar(page);
            return;
        }

        const doc = global.document;
        const flipLayer = doc && doc.getElementById('noteBookFlipLayer');
        const instant = Boolean(opts && opts.instant) || !flipLayer;

        const outgoingHtml = !instant ? buildOutgoingFacePreviewHtml(page, prevIdx) : '';
        const dir = nextIdx > prevIdx ? 'forward' : 'backward';

        // Mise à jour synchrone immédiate de l'état et du DOM vers la page cible
        loadNotebookIndexIntoDom(page, nextIdx);
        persistNotes();

        if (instant) return;

        if (flipAnimTimer) {
            clearTimeout(flipAnimTimer);
            flipAnimTimer = null;
        }

        const incomingHtml = dir === 'backward' ? buildOutgoingFacePreviewHtml(page, nextIdx) : '';
        const paperId = page.paperStyle || 'moleskine';
        const isCoverTurn = (dir === 'forward' && prevIdx === 0) || (dir === 'backward' && nextIdx === 0);
        const backBg = isCoverTurn ? '' : (getEffectiveSheetColor(page) || NATURAL_PAPER_BG[paperId] || '#F7F2E4');

        if (dir === 'forward') {
            flipLayer.innerHTML = `
                <div class="nb-flip-cast-shadow is-forward"></div>
                <div class="nb-flip-leaf is-turning-forward">
                    <div class="nb-flip-face is-front">${outgoingHtml}</div>
                    <div class="nb-flip-face is-back ${isCoverTurn ? ('is-endpaper ep-' + paperId) : ''}" ${backBg ? `style="background-color:${backBg};"` : ''}>
                        <div class="nb-flip-back-grain"></div>
                    </div>
                </div>`;
        } else {
            flipLayer.innerHTML = `
                <div class="nb-flip-underlay">${outgoingHtml}</div>
                <div class="nb-flip-cast-shadow is-backward"></div>
                <div class="nb-flip-leaf is-turning-backward">
                    <div class="nb-flip-face is-front">${incomingHtml}</div>
                    <div class="nb-flip-face is-back ${isCoverTurn ? ('is-endpaper ep-' + paperId) : ''}" ${backBg ? `style="background-color:${backBg};"` : ''}>
                        <div class="nb-flip-back-grain"></div>
                    </div>
                </div>`;
        }
        flipLayer.classList.add('is-animating');

        flipAnimTimer = setTimeout(() => {
            if (flipLayer) {
                flipLayer.classList.remove('is-animating');
                flipLayer.innerHTML = '';
            }
            flipAnimTimer = null;
        }, 560);
    }

    function addNotebookPage(afterCurrent) {
        const page = getCurrentPage();
        if (!page || !isNotebookPaper(page.paperStyle)) return;
        const nb = ensureNotebookStructure(page);
        syncActiveNotebookSubpage(page);

        const cur = nb.currentIndex;
        const insertAt = (afterCurrent && cur >= 1 && cur <= nb.pages.length) ? cur : nb.pages.length;
        const inheritedColor = getEffectiveSheetColor(page) || page.sheetColor || null;
        const created = makeBlankNotebookSubpage(nb.pages.length + 1, inheritedColor);
        nb.pages.splice(insertAt, 0, created);
        flipNotebookTo(insertAt + 1);
    }

    function deleteCurrentNotebookPage() {
        const page = getCurrentPage();
        if (!page || !isNotebookPaper(page.paperStyle)) return;
        const nb = ensureNotebookStructure(page);
        if (nb.pages.length <= 1) return;
        const cur = nb.currentIndex;
        if (cur < 1 || cur > nb.pages.length) return;
        nb.pages.splice(cur - 1, 1);
        const nextIdx = Math.min(cur, nb.pages.length);
        loadNotebookIndexIntoDom(page, nextIdx);
        persistNotes();
    }

    /* ======================================================================
       3. CHROME PHYSIQUE DYNAMIQUE DES 12 SUPPORTS
       ====================================================================== */
    function buildSheetChromeHtml(paperId) {
        switch (paperId) {
            case 'seyes':
                return `
                    <div class="seyes-grid-vertical"></div>
                    <div class="seyes-grid-horizontal"></div>
                    <div class="seyes-red-margin"></div>
                    <div class="seyes-holes-strip"></div>
                    <div class="seyes-corner is-tl"></div>
                    <div class="seyes-corner is-tr"></div>
                    <div class="seyes-corner is-bl"></div>
                    <div class="seyes-corner is-br"></div>
                    <div class="seyes-corner-arc is-tr"></div>
                    <div class="seyes-corner-arc is-br"></div>`;
            case 'brouillon':
                return `
                    <div class="brouillon-top-band"><span>Cahier de Brouillon</span><span>Papier recyclé · 70g</span></div>
                    <div class="brouillon-lines"></div>
                    <div class="brouillon-margin"></div>
                    <div class="brouillon-staples"></div>`;
            case 'cahier_spirale':
                return `
                    <div class="spirale-header-line"><span>CAHIER SPIRALE 5×5</span><span>DATE : ____ / ____ / ______</span></div>
                    <div class="spirale-grid-5x5"></div>
                    <div class="spirale-wire-strip"></div>`;
            case 'bloc_jaune':
                return `
                    <div class="legal-top-binding"><i class="legal-rivet"></i><i class="legal-rivet"></i><i class="legal-rivet"></i></div>
                    <div class="legal-lines"></div>
                    <div class="legal-double-margin"></div>`;
            case 'cahier_ecolier':
                return `
                    <div class="ecolier-vgrid"></div>
                    <div class="ecolier-seyes"></div>
                    <div class="ecolier-margin"></div>
                    <div class="ecolier-stitch"></div>`;
            case 'bloc_millimetre':
                return `
                    <div class="milli-grid"></div>
                    <div class="milli-cartouche">PAPIER MILLIMÉTRÉ · 1:1</div>`;
            case 'moleskine':
                return `
                    <div class="moleskine-lines"></div>
                    <div class="moleskine-ribbon"></div>
                    <div class="moleskine-elastic"></div>`;
            case 'bullet_dot':
                return `
                    <div class="bullet-dots"></div>
                    <div class="bullet-page-foot">BULLET JOURNAL · 120G</div>`;
            case 'carnet_cuir':
                return `
                    <div class="cuir-stitch-border"></div>
                    <div class="cuir-lines"></div>
                    <div class="cuir-bookmark"></div>`;
            case 'carnet_kraft':
                return `<div class="kraft-stamp">KRAFT · SKETCHBOOK</div>`;
            case 'carnet_cornell':
                return `
                    <div class="cornell-header"><span>SUJET / THÈME</span><span>MÉTHODE CORNELL · DATE</span></div>
                    <div class="cornell-cue-col">MOTS-CLÉS<br>&amp; QUESTIONS</div>
                    <div class="cornell-lines"></div>
                    <div class="cornell-summary">SYNTHÈSE &amp; POINTS À RETENIR</div>`;
            default:
                return '';
        }
    }

    function applyPageVisuals(page) {
        const paperId = (page && PAPER_MAP[page.paperStyle]) ? page.paperStyle : 'blank';
        const hw = !!(page && page.handwriting);
        const penStyle = (page && ['gel', 'bille', 'plume'].includes(page.penStyle)) ? page.penStyle : 'gel';
        const penNib = (page && ['fine', 'medium', 'bold'].includes(page.penNib)) ? page.penNib : 'medium';
        const ink = (page && page.inkColor) ? page.inkColor : '#22305a';
        const info = PAPER_MAP[paperId] || PAPER_CATALOG[0];

        const stage = global.document && global.document.getElementById('notePaperStage');
        if (stage) {
            PAPER_CATALOG.forEach(p => stage.classList.remove('paper-' + p.id));
            stage.classList.add('paper-' + paperId);
            stage.classList.toggle('is-physical-sheet', paperId !== 'blank');
            stage.classList.toggle('is-handwriting', hw);
            stage.classList.remove('pen-gel', 'pen-bille', 'pen-plume', 'nib-fine', 'nib-medium', 'nib-bold');
            stage.classList.add('pen-' + penStyle, 'nib-' + penNib);
            stage.style.setProperty('--note-ink-color', ink);
        }

        const chrome = global.document && global.document.getElementById('noteSheetChrome');
        if (chrome) {
            chrome.innerHTML = buildSheetChromeHtml(paperId);
        }

        // Sync toolbar controls
        const btnBlank = global.document && global.document.getElementById('btnNotePaperBlank');
        const btnSeyes = global.document && global.document.getElementById('btnNotePaperSeyes');
        if (btnBlank) btnBlank.classList.toggle('is-active', paperId === 'blank');
        if (btnSeyes) btnSeyes.classList.toggle('is-active', paperId === 'seyes');

        const libBtn = global.document && global.document.getElementById('btnNotePaperLibrary');
        const libLbl = global.document && global.document.getElementById('notePaperLibraryLbl');
        if (libBtn) libBtn.classList.toggle('is-notebook', paperId !== 'blank' && paperId !== 'seyes');
        if (libLbl) libLbl.textContent = (paperId !== 'blank' && paperId !== 'seyes') ? (info.icon + ' ' + info.shortName) : 'Carnets (12)';

        const btnHw = global.document && global.document.getElementById('btnNoteHandwriting');
        if (btnHw) {
            btnHw.classList.toggle('is-active', hw);
            btnHw.setAttribute('aria-pressed', hw ? 'true' : 'false');
        }
        const fsHwBtn = global.document && global.document.getElementById('nsfsHwBtn');
        if (fsHwBtn) fsHwBtn.classList.toggle('is-active', hw);

        const penStudio = global.document && global.document.getElementById('notesPenStudio');
        if (penStudio) {
            penStudio.classList.toggle('is-visible', hw);
            const selStyle = penStudio.querySelector('#notesPenStyleSelect');
            const selNib = penStudio.querySelector('#notesPenNibSelect');
            if (selStyle) selStyle.value = penStyle;
            if (selNib) selNib.value = penNib;
            penStudio.querySelectorAll('.notes-ink-dot').forEach(dot => {
                dot.classList.toggle('is-active', (dot.getAttribute('data-ink') || '').toLowerCase() === ink.toLowerCase());
            });
        }

        // Gestion Carnet multi-pages ouvrable vs Feuille A4 simple
        if (page && isNotebookPaper(paperId)) {
            const nb = ensureNotebookStructure(page);
            loadNotebookIndexIntoDom(page, nb.currentIndex);
        } else {
            renderNotebookPhysicalDecor(null);
            renderNotebookNavBar(null);
            applySheetColorToDom(page);
            renderCanvasElements(page);
            if (global.NotesDrawStudio && typeof global.NotesDrawStudio.renderStrokes === 'function') {
                global.NotesDrawStudio.renderStrokes(page);
            } else {
                renderDrawStrokes(page);
            }
        }
        if (ui.sheetFs) applySheetZoom();
    }

    function setPenStyle(style) {
        const page = getCurrentPage();
        if (!page) return;
        page.penStyle = ['gel', 'bille', 'plume'].includes(style) ? style : 'gel';
        applyPageVisuals(page);
        persistNotes();
        const ed = global.document.getElementById('noteEditor');
        if (ed) ed.focus();
    }

    function setPenNib(nib) {
        const page = getCurrentPage();
        if (!page) return;
        page.penNib = ['fine', 'medium', 'bold'].includes(nib) ? nib : 'medium';
        applyPageVisuals(page);
        persistNotes();
        const ed = global.document.getElementById('noteEditor');
        if (ed) ed.focus();
    }

    /* ======================================================================
       4. BIBLIOTHÈQUE VISUELLE DES 12 SUPPORTS (MODALE ORGANISÉE)
       ====================================================================== */
    function closeLibrary() {
        if (ui.libEl && ui.libEl.parentNode) ui.libEl.parentNode.removeChild(ui.libEl);
        ui.libEl = null;
    }

    function renderLibraryBody(wrap) {
        const page = getCurrentPage();
        const curPaper = (page && page.paperStyle) || 'blank';
        const body = wrap.querySelector('#notesLibBody');
        if (!body) return;

        const sections = [
            { cat: 'feuilles', title: 'Feuilles Volantes', sub: 'Papier classique & Oxford Séyès perforée' },
            { cat: 'cahiers', title: 'Cahiers & Blocs de Brouillon', sub: 'Brouillon, Spirale, Legal Pad, Écolier & Millimétré' },
            { cat: 'carnets', title: 'Carnets de Notes & Journaux', sub: 'Moleskine, Bullet Dot, Cuir, Kraft & Méthode Cornell' }
        ].filter(sec => ui.libCat === 'all' || ui.libCat === sec.cat);

        body.innerHTML = sections.map(sec => {
            const items = PAPER_CATALOG.filter(p => p.cat === sec.cat);
            return `
                <div>
                    <div class="notes-lib-section-title">${esc(sec.title)} <span>· ${esc(sec.sub)}</span></div>
                    <div class="notes-lib-grid">
                        ${items.map(p => `
                            <div class="notes-lib-card ${curPaper === p.id ? 'is-current' : ''}" data-paper="${p.id}">
                                <div class="notes-lib-preview">
                                    <div class="notes-lib-mini-sheet p-${p.id}"></div>
                                </div>
                                <div class="notes-lib-info">
                                    <div class="notes-lib-card-top">
                                        <span class="notes-lib-name">${esc(p.icon + ' ' + p.name)}</span>
                                    </div>
                                    <div class="notes-lib-desc">${esc(p.desc)}</div>
                                    <div class="notes-lib-card-foot">
                                        <span class="notes-lib-apply-tag">${curPaper === p.id ? '✓ Support actif' : (page ? 'Appliquer à la page' : 'Ouvrir ce support')}</span>
                                        <button type="button" class="notes-lib-new-btn" data-new-paper="${p.id}" title="Créer une nouvelle page avec ce support">+ Nouveau</button>
                                    </div>
                                </div>
                            </div>`).join('')}
                    </div>
                </div>`;
        }).join('');

        body.querySelectorAll('.notes-lib-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const newBtn = e.target && e.target.closest ? e.target.closest('[data-new-paper]') : null;
                if (newBtn) {
                    e.stopPropagation();
                    const pid = newBtn.getAttribute('data-new-paper');
                    closeLibrary();
                    if (typeof global.openCreateNoteModal === 'function') global.openCreateNoteModal(null, pid, false);
                    return;
                }
                const pid = card.getAttribute('data-paper');
                closeLibrary();
                if (typeof global.setNotePaperStyle === 'function') global.setNotePaperStyle(pid);
            });
        });
    }

    function openLibrary() {
        closeLibrary();
        if (typeof global.openCreateNoteModal === 'function') {
            global.openCreateNoteModal(null, 'moleskine', false, 'all');
        }
    }

    /* ======================================================================
       5. MOTEUR D'ÉLÉMENTS CANVA SUR LA FEUILLE (66 ÉLÉMENTS + DESSIN LIBRE)
       ====================================================================== */
    function renderShapeSvg(el) {
        const fill = el.fill || 'transparent';
        const stroke = el.stroke || '#2563eb';
        const sw = el.strokeWidth || 2.4;
        switch (el.shape) {
            case 'rect':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="96" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/></svg>`;
            case 'rrect':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="96" rx="14" ry="14" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/></svg>`;
            case 'circle':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><ellipse cx="50" cy="50" rx="47" ry="47" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/></svg>`;
            case 'triangle':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="50,4 96,95 4,95" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'diamond':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="50,3 97,50 50,97 3,50" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'pentagon':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="50,3 97,38 79,95 21,95 3,38" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'hexagon':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="25,4 75,4 98,50 75,96 25,96 2,50" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'star5':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100"><polygon points="50,4 63,36 97,38 70,60 79,94 50,75 21,94 30,60 3,38 37,36" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'burst8':
                return `<svg class="nc-el-svg" viewBox="0 0 100 100"><polygon points="50,2 60,24 84,16 76,40 98,50 76,60 84,84 60,76 50,98 40,76 16,84 24,60 2,50 24,40 16,16 40,24" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'heart':
                return `<svg class="nc-el-svg" viewBox="0 0 100 92"><path d="M50 86 C15 62 4 44 4 27 C4 12 16 4 29 4 C39 4 46 10 50 18 C54 10 61 4 71 4 C84 4 96 12 96 27 C96 44 85 62 50 86 Z" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'arrowblock':
                return `<svg class="nc-el-svg" viewBox="0 0 100 60" preserveAspectRatio="none"><polygon points="2,15 66,15 66,3 98,30 66,57 66,45 2,45" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'ribbon':
                return `<svg class="nc-el-svg" viewBox="0 0 200 50" preserveAspectRatio="none"><polygon points="0,4 200,4 188,25 200,46 0,46 12,25" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/></svg>`;
            case 'speech':
                return `<svg class="nc-el-svg" viewBox="0 0 120 80" preserveAspectRatio="none"><path d="M12,4 H108 Q116,4 116,12 V54 Q116,62 108,62 H42 L20,76 L26,62 H12 Q4,62 4,54 V12 Q4,4 12,4 Z" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'cloud':
                return `<svg class="nc-el-svg" viewBox="0 0 120 80"><path d="M28,60 H92 C104,60 112,52 112,42 C112,33 105,25 96,24 C94,12 83,4 70,4 C59,4 50,10 46,19 C43,17 39,16 34,16 C22,16 14,25 14,36 C8,39 6,45 8,51 C10,57 18,60 28,60 Z" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><circle cx="26" cy="70" r="4" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="1.6"/><circle cx="17" cy="76" r="2.4" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="1.4"/></svg>`;
            case 'line_solid':
                return `<svg class="nc-el-svg" viewBox="0 0 100 20" preserveAspectRatio="none"><line x1="2" y1="10" x2="98" y2="10" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'line_dashed':
                return `<svg class="nc-el-svg" viewBox="0 0 100 20" preserveAspectRatio="none"><line x1="2" y1="10" x2="98" y2="10" stroke="${esc(stroke)}" stroke-width="2.6" stroke-dasharray="7 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'arrow_right':
                return `<svg class="nc-el-svg" viewBox="0 0 100 24" preserveAspectRatio="none"><line x1="2" y1="12" x2="90" y2="12" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="82,4 95,12 82,20" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'arrow_both':
                return `<svg class="nc-el-svg" viewBox="0 0 100 24" preserveAspectRatio="none"><line x1="8" y1="12" x2="92" y2="12" stroke="${esc(stroke)}" stroke-width="3" vector-effect="non-scaling-stroke"/><polyline points="17,4 5,12 17,20" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="83,4 95,12 83,20" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
            case 'arrow_curve_up':
                return `<svg class="nc-el-svg" viewBox="0 0 100 60"><path d="M6,50 Q48,4 92,24" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round"/><polyline points="82,12 94,25 78,30" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
            case 'arrow_curve_down':
                return `<svg class="nc-el-svg" viewBox="0 0 100 60"><path d="M6,10 Q48,56 92,36" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round"/><polyline points="78,30 94,35 82,48" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
            case 'arrow_elbow':
                return `<svg class="nc-el-svg" viewBox="0 0 100 60"><polyline points="8,8 8,44 90,44" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><polyline points="80,36 93,44 80,52" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
            case 'brace_left':
                return `<svg class="nc-el-svg" viewBox="0 0 36 100"><path d="M30,4 C16,4 16,18 16,32 C16,44 12,48 4,50 C12,52 16,56 16,68 C16,82 16,96 30,96" fill="none" stroke="${esc(stroke)}" stroke-width="3" stroke-linecap="round"/></svg>`;
            default:
                return '';
        }
    }

    function renderElementInnerHtml(el) {
        const textColor = el.textColor || '#1e293b';
        if (el.kind === 'shape') {
            return `${renderShapeSvg(el)}<div class="nc-el-text" contenteditable="false" style="color:${esc(textColor)};">${esc(el.text || '')}</div>`;
        }
        if (el.kind === 'line') {
            return renderShapeSvg(el);
        }
        if (el.kind === 'highlight') {
            return `<div style="width:100%;height:100%;border-radius:4px;background:${esc(el.fill || 'rgba(250,204,21,0.45)')};mix-blend-mode:multiply;"></div>`;
        }
        if (el.kind === 'sticky') {
            return `<div class="nc-sticky" style="background:${esc(el.fill || '#fef08a')};"><div class="nc-el-text" contenteditable="false">${esc(el.text || '')}</div></div>`;
        }
        if (el.kind === 'bristol') {
            return `<div class="nc-sticky" style="background:#ffffff;border:1px solid #cbd5e1;background-image:repeating-linear-gradient(180deg,transparent 0 21px,rgba(148,163,184,0.35) 21px 22px);"><div class="nc-el-text" contenteditable="false" style="font-family:inherit;font-size:0.78rem;white-space:pre-wrap;">${esc(el.text || '')}</div></div>`;
        }
        if (el.kind === 'washi') {
            return `<div class="nc-washi" style="background:${esc(el.fill || '#60a5fa')};"></div>`;
        }
        if (el.kind === 'callout') {
            return `<div class="nc-module-card" style="background:${esc(el.fill || 'rgba(37,99,235,0.08)')};border-color:${esc(el.stroke || '#2563eb')};border-left-width:4px;"><div class="nc-el-text" contenteditable="false" style="text-align:left;padding:0;font-size:0.78rem;color:#0f172a;">${esc(el.text || '')}</div></div>`;
        }
        if (el.kind === 'badge') {
            return `<div style="width:100%;height:100%;border-radius:99px;background:${esc(el.fill || '#2563eb')};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.18);"><div class="nc-el-text" contenteditable="false" style="color:${esc(el.textColor || '#ffffff')};font-size:0.72rem;font-weight:800;letter-spacing:0.06em;">${esc(el.text || '')}</div></div>`;
        }
        if (el.kind === 'stamp') {
            return `<div class="nc-stamp" style="color:${esc(el.stroke || '#b91c1c')};"><div class="nc-el-text" contenteditable="false" style="color:inherit;font-size:0.9rem;font-weight:900;">${esc(el.text || '')}</div></div>`;
        }
        if (el.kind === 'stars') {
            return `<div class="nc-el-text" contenteditable="false" style="color:${esc(el.stroke || '#d97706')};font-size:1.35rem;letter-spacing:3px;">${esc(el.text || '★★★★★')}</div>`;
        }
        if (el.kind === 'sticker') {
            return `<div style="font-size:${Math.round(Math.min(el.w, el.h) * 0.68)}px;line-height:1;">${esc(el.text || '⭐')}</div>`;
        }
        if (el.kind === 'mod_kpi') {
            return `<div class="nc-module-card" style="border-color:${esc(el.stroke || '#2563eb')};">
                <div class="nc-mod-kicker" style="color:${esc(el.stroke || '#2563eb')};">${esc(el.kicker || 'KPI')}</div>
                <div class="nc-mod-big nc-el-text" contenteditable="false" style="text-align:left;padding:0;">${esc(el.text || '+42%')}</div>
                <div class="nc-mod-sub">${esc(el.sub || 'Objectif')}</div>
            </div>`;
        }
        if (el.kind === 'mod_progress') {
            const pct = Math.max(0, Math.min(100, Number(el.pct) || 0));
            return `<div class="nc-module-card" style="border-color:${esc(el.stroke || '#2563eb')};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="nc-mod-kicker" style="color:${esc(el.stroke || '#2563eb')};">${esc(el.kicker || 'PROGRESSION')}</span>
                    <strong style="font-size:0.75rem;color:#0f172a;">${pct}%</strong>
                </div>
                <div class="nc-prog-track" data-prog-id="${esc(el.id)}" title="Cliquer pour ajuster le %"><div class="nc-prog-fill" style="width:${pct}%;background:${esc(el.stroke || '#2563eb')};"></div></div>
            </div>`;
        }
        if (el.kind === 'mod_checklist') {
            const items = Array.isArray(el.items) ? el.items : [{ t: 'Action 1', d: false }];
            return `<div class="nc-module-card" style="border-color:${esc(el.stroke || '#059669')};">
                <div class="nc-mod-kicker" style="color:${esc(el.stroke || '#059669')};">${esc(el.kicker || 'CHECKLIST')}</div>
                <div style="display:flex;flex-direction:column;gap:4px;font-size:0.74rem;">
                    ${items.map((it, idx) => `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-chk-el="${esc(el.id)}" data-chk-idx="${idx}" ${it.d ? 'checked' : ''} style="accent-color:${esc(el.stroke || '#059669')};"><span style="${it.d ? 'text-decoration:line-through;opacity:0.6;' : ''}">${esc(it.t)}</span></label>`).join('')}
                </div>
            </div>`;
        }
        if (el.kind === 'mod_table') {
            return `<div class="nc-module-card" style="padding:6px;border-color:${esc(el.stroke || '#334155')};">
                <div class="nc-el-text" contenteditable="false" style="padding:0;text-align:left;font-size:0.7rem;font-weight:500;">
                    <table style="width:100%;border-collapse:collapse;">
                        <tr><th style="border:1px solid #cbd5e1;padding:3px;background:#f1f5f9;">Élément</th><th style="border:1px solid #cbd5e1;padding:3px;background:#f1f5f9;">Statut</th><th style="border:1px solid #cbd5e1;padding:3px;background:#f1f5f9;">Note</th></tr>
                        <tr><td style="border:1px solid #cbd5e1;padding:3px;">Ligne 1</td><td style="border:1px solid #cbd5e1;padding:3px;">En cours</td><td style="border:1px solid #cbd5e1;padding:3px;">—</td></tr>
                        <tr><td style="border:1px solid #cbd5e1;padding:3px;">Ligne 2</td><td style="border:1px solid #cbd5e1;padding:3px;">À faire</td><td style="border:1px solid #cbd5e1;padding:3px;">—</td></tr>
                    </table>
                </div>
            </div>`;
        }
        if (el.kind === 'mod_pros') {
            return `<div class="nc-module-card" style="padding:8px;border-color:${esc(el.stroke || '#2563eb')};">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;height:100%;font-size:0.72rem;">
                    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:5px;padding:5px;"><strong style="color:#15803d;font-size:0.65rem;">✓ POUR</strong><div class="nc-el-text" contenteditable="false" style="text-align:left;padding:2px 0 0;font-size:0.72rem;">${esc(el.text || '• Avantage 1\n• Avantage 2')}</div></div>
                    <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:5px;padding:5px;"><strong style="color:#b91c1c;font-size:0.65rem;">✕ CONTRE</strong><div style="font-size:0.7rem;color:#7f1d1d;padding-top:2px;">• Risque 1<br>• Risque 2</div></div>
                </div>
            </div>`;
        }
        if (el.kind === 'mod_photo') {
            return `<div class="nc-photo-frame">
                ${el.imgData ? `<img src="${esc(el.imgData)}" alt="Image">` : `<button type="button" class="nc-photo-upload-btn" data-photo-el="${esc(el.id)}">📷 Importer une image</button>`}
                <div class="nc-el-text" contenteditable="false" style="font-size:0.72rem;color:#475569;padding:2px 0 0;font-family:'Caveat',cursive;font-size:1rem;">${esc(el.text || 'Ma photo')}</div>
            </div>`;
        }
        if (el.kind === 'mod_quote') {
            return `<div class="nc-module-card" style="border-left:4px solid ${esc(el.stroke || '#1d4ed8')};background:rgba(248,250,252,0.94);">
                <div class="nc-el-text" contenteditable="false" style="text-align:left;padding:0;font-style:italic;font-size:0.86rem;color:#1e293b;">${esc(el.text || '« Citation inspirante… »')}</div>
            </div>`;
        }
        if (el.kind === 'mod_step' || el.kind === 'mod_goal') {
            return `<div class="nc-module-card" style="border-color:${esc(el.stroke || '#7c3aed')};border-top:3px solid ${esc(el.stroke || '#7c3aed')};">
                <div class="nc-mod-kicker" style="color:${esc(el.stroke || '#7c3aed')};">${esc(el.kicker || 'ÉTAPE')}</div>
                <div class="nc-el-text" contenteditable="false" style="text-align:left;padding:0;font-size:0.82rem;color:#0f172a;">${esc(el.text || '')}</div>
            </div>`;
        }
        if (el.kind === 'mod_matrix') {
            return `<div class="nc-module-card" style="padding:6px;border-color:${esc(el.stroke || '#1e3a8a')};">
                <div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4px;height:100%;font-size:0.65rem;font-weight:700;">
                    <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:4px;padding:5px;color:#991b1b;">Q1 · URGENT + IMPORTANT</div>
                    <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:4px;padding:5px;color:#1e40af;">Q2 · PLANIFIER</div>
                    <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:4px;padding:5px;color:#92400e;">Q3 · DÉLÉGUER</div>
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;padding:5px;color:#475569;">Q4 · ÉLIMINER</div>
                </div>
            </div>`;
        }
        return '';
    }

    function renderCanvasElements(page) {
        const layer = global.document && global.document.getElementById('noteCanvasLayer');
        if (!layer) return;
        const list = (page && Array.isArray(page.elements)) ? page.elements : [];

        layer.innerHTML = list.map((el, idx) => {
            const isSel = ui.selectedId === el.id;
            const rot = Number(el.rot) || 0;
            const op = el.opacity != null ? Number(el.opacity) : 1;
            const z = el.z != null ? Number(el.z) : (10 + idx);
            return `
                <div class="nc-el ${isSel ? 'is-selected' : ''}" data-nc-id="${esc(el.id)}"
                    style="left:${Math.round(el.x)}px;top:${Math.round(el.y)}px;width:${Math.round(el.w)}px;height:${Math.round(el.h)}px;transform:rotate(${rot}deg);opacity:${op};z-index:${z};">
                    <div class="nc-el-inner">${renderElementInnerHtml(el)}</div>
                    <span class="nc-handle h-nw" data-h="nw"></span>
                    <span class="nc-handle h-ne" data-h="ne"></span>
                    <span class="nc-handle h-sw" data-h="sw"></span>
                    <span class="nc-handle h-se" data-h="se"></span>
                    <span class="nc-rotate-handle" data-rot="1" title="Faire pivoter">↻</span>
                </div>`;
        }).join('');

        // Wire interactive listeners inside elements
        layer.querySelectorAll('.nc-el').forEach(node => {
            const id = node.getAttribute('data-nc-id');
            node.addEventListener('pointerdown', (ev) => onElementPointerDown(ev, id, node));
            node.addEventListener('dblclick', (ev) => {
                ev.stopPropagation();
                const txt = node.querySelector('.nc-el-text');
                if (txt) {
                    node.classList.add('is-editing');
                    txt.setAttribute('contenteditable', 'true');
                    txt.focus();
                    const finish = () => {
                        txt.setAttribute('contenteditable', 'false');
                        node.classList.remove('is-editing');
                        const pg = getCurrentPage();
                        const item = pg && Array.isArray(pg.elements) ? pg.elements.find(x => x.id === id) : null;
                        if (item) {
                            item.text = txt.innerText;
                            persistNotes();
                        }
                        txt.removeEventListener('blur', finish);
                    };
                    txt.addEventListener('blur', finish);
                }
            });
        });

        layer.querySelectorAll('[data-prog-id]').forEach(track => {
            track.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const id = track.getAttribute('data-prog-id');
                const r = track.getBoundingClientRect();
                const pct = Math.max(0, Math.min(100, Math.round(((ev.clientX - r.left) / Math.max(1, r.width)) * 100 / 5) * 5));
                const pg = getCurrentPage();
                const item = pg && pg.elements ? pg.elements.find(x => x.id === id) : null;
                if (item) {
                    item.pct = pct;
                    persistNotes();
                    renderCanvasElements(pg);
                }
            });
        });

        layer.querySelectorAll('[data-chk-el]').forEach(cb => {
            cb.addEventListener('change', (ev) => {
                ev.stopPropagation();
                const id = cb.getAttribute('data-chk-el');
                const idx = parseInt(cb.getAttribute('data-chk-idx'), 10);
                const pg = getCurrentPage();
                const item = pg && pg.elements ? pg.elements.find(x => x.id === id) : null;
                if (item && item.items && item.items[idx]) {
                    item.items[idx].d = cb.checked;
                    persistNotes();
                    renderCanvasElements(pg);
                }
            });
        });

        layer.querySelectorAll('[data-photo-el]').forEach(btn => {
            btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const id = btn.getAttribute('data-photo-el');
                triggerPhotoUpload(id);
            });
        });

        syncContextBar();
    }

    function triggerPhotoUpload(elId) {
        if (!global.document) return;
        const inp = global.document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/*';
        inp.onchange = () => {
            const file = inp.files && inp.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const pg = getCurrentPage();
                const item = pg && pg.elements ? pg.elements.find(x => x.id === elId) : null;
                if (item) {
                    item.imgData = String(reader.result || '');
                    persistNotes();
                    renderCanvasElements(pg);
                }
            };
            reader.readAsDataURL(file);
        };
        inp.click();
    }

    function addCanvaElement(tplId) {
        const tpl = CANVA_ELEMENTS.find(e => e.id === tplId);
        if (!tpl) return;
        let page = getCurrentPage();
        if (!page) {
            if (typeof global.createNotePageWith === 'function') {
                global.createNotePageWith('Ma page créative', '📝 Notes', { paperStyle: 'blank', handwriting: false });
                page = getCurrentPage();
            }
            if (!page) return;
        }
        ensureNotebookOpenForEditing();
        if (!Array.isArray(page.elements)) page.elements = [];

        const offset = (page.elements.length % 6) * 22;
        const baseX = (page.paperStyle === 'seyes' ? 185 : 90) + offset;
        const baseY = 140 + offset;

        const created = {
            id: 'nc_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            tplId: tpl.id,
            kind: tpl.kind,
            shape: tpl.shape || '',
            x: baseX,
            y: baseY,
            w: tpl.w || 160,
            h: tpl.h || 90,
            rot: tpl.rot || 0,
            opacity: 1,
            z: 10 + page.elements.length,
            fill: tpl.fill || '',
            stroke: tpl.stroke || '#2563eb',
            textColor: tpl.textColor || '',
            text: tpl.text || '',
            kicker: tpl.kicker || '',
            sub: tpl.sub || '',
            pct: tpl.pct != null ? tpl.pct : 65,
            items: tpl.items ? tpl.items.map(i => Object.assign({}, i)) : null,
            imgData: ''
        };

        page.elements.push(created);
        ui.selectedId = created.id;
        setDrawTool(null);
        persistNotes();
        renderCanvasElements(page);
    }

    function ensureContextBar() {
        if (ui.ctxBarEl && ui.ctxBarEl.parentNode) return ui.ctxBarEl;
        if (!global.document || !global.document.body) return null;
        const bar = global.document.createElement('div');
        bar.id = 'noteCanvaCtxBar';
        bar.className = 'nc-ctx-bar';
        bar.innerHTML = `
            ${QUICK_SWATCHES.map(c => `<button type="button" class="nc-ctx-swatch" data-c="${c}" style="background:${c};" title="Couleur"></button>`).join('')}
            <span class="nc-ctx-sep"></span>
            <input type="range" class="nc-ctx-range" id="ncCtxOp" min="20" max="100" value="100" title="Opacité">
            <span class="nc-ctx-sep"></span>
            <button type="button" class="nc-ctx-btn" id="ncCtxFront" title="Avancer">↑</button>
            <button type="button" class="nc-ctx-btn" id="ncCtxBack" title="Reculer">↓</button>
            <button type="button" class="nc-ctx-btn" id="ncCtxDup" title="Dupliquer">⧉</button>
            <button type="button" class="nc-ctx-btn is-del" id="ncCtxDel" title="Supprimer">✕</button>`;

        bar.addEventListener('pointerdown', (e) => e.stopPropagation());
        bar.querySelectorAll('.nc-ctx-swatch').forEach(sw => {
            sw.addEventListener('click', () => {
                const col = sw.getAttribute('data-c');
                mutateSelected(el => {
                    if (el.kind === 'sticky' || el.kind === 'washi' || el.kind === 'badge' || el.kind === 'highlight') {
                        el.fill = el.kind === 'highlight' ? col + '66' : col;
                    } else if (el.kind === 'shape') {
                        el.stroke = col;
                        el.fill = col === '#ffffff' ? '#ffffff' : (col + '26');
                    } else {
                        el.stroke = col;
                    }
                });
            });
        });
        const opIn = bar.querySelector('#ncCtxOp');
        if (opIn) opIn.addEventListener('input', (e) => {
            const v = Math.max(0.2, Math.min(1, Number(e.target.value) / 100));
            mutateSelected(el => { el.opacity = v; });
        });
        const btnFront = bar.querySelector('#ncCtxFront');
        if (btnFront) btnFront.addEventListener('click', () => mutateSelected(el => { el.z = (el.z || 10) + 5; }));
        const btnBack = bar.querySelector('#ncCtxBack');
        if (btnBack) btnBack.addEventListener('click', () => mutateSelected(el => { el.z = Math.max(2, (el.z || 10) - 5); }));
        const btnDup = bar.querySelector('#ncCtxDup');
        if (btnDup) btnDup.addEventListener('click', duplicateSelected);
        const btnDel = bar.querySelector('#ncCtxDel');
        if (btnDel) btnDel.addEventListener('click', deleteSelected);

        global.document.body.appendChild(bar);
        ui.ctxBarEl = bar;
        return bar;
    }

    function syncContextBar() {
        const bar = ensureContextBar();
        if (!bar) return;
        const page = getCurrentPage();
        const item = (page && ui.selectedId && Array.isArray(page.elements))
            ? page.elements.find(x => x.id === ui.selectedId)
            : null;
        if (!item) {
            bar.classList.remove('is-open');
            return;
        }
        const domEl = global.document.querySelector('.nc-el[data-nc-id="' + item.id + '"]');
        if (!domEl) {
            bar.classList.remove('is-open');
            return;
        }
        const r = domEl.getBoundingClientRect();
        const opIn = bar.querySelector('#ncCtxOp');
        if (opIn) opIn.value = Math.round((item.opacity != null ? item.opacity : 1) * 100);
        bar.classList.add('is-open');
        const bw = bar.offsetWidth || 320;
        const x = Math.max(10, Math.min((global.innerWidth || 1280) - bw - 10, r.left + r.width / 2 - bw / 2));
        const y = Math.max(56, r.top - 42);
        bar.style.left = Math.round(x) + 'px';
        bar.style.top = Math.round(y) + 'px';
    }

    function mutateSelected(fn) {
        const page = getCurrentPage();
        if (!page || !ui.selectedId || !Array.isArray(page.elements)) return;
        const item = page.elements.find(x => x.id === ui.selectedId);
        if (!item) return;
        fn(item);
        persistNotes();
        renderCanvasElements(page);
    }

    function duplicateSelected() {
        const page = getCurrentPage();
        if (!page || !ui.selectedId || !Array.isArray(page.elements)) return;
        const item = page.elements.find(x => x.id === ui.selectedId);
        if (!item) return;
        const copy = JSON.parse(JSON.stringify(item));
        copy.id = 'nc_' + Date.now() + '_' + Math.floor(Math.random() * 999);
        copy.x += 22;
        copy.y += 22;
        copy.z = (item.z || 10) + 1;
        page.elements.push(copy);
        ui.selectedId = copy.id;
        persistNotes();
        renderCanvasElements(page);
    }

    function deleteSelected() {
        const page = getCurrentPage();
        if (!page || !ui.selectedId || !Array.isArray(page.elements)) return;
        page.elements = page.elements.filter(x => x.id !== ui.selectedId);
        ui.selectedId = null;
        persistNotes();
        renderCanvasElements(page);
    }

    function currentScaleFactor() {
        return (ui.zoomScale > 0) ? ui.zoomScale : 1;
    }

    function onElementPointerDown(ev, id, domEl) {
        if (ev.button !== 0) return;
        if (ev.target && ev.target.closest && ev.target.closest('input, button, [contenteditable="true"]')) return;
        ev.stopPropagation();

        const page = getCurrentPage();
        const item = page && Array.isArray(page.elements) ? page.elements.find(x => x.id === id) : null;
        if (!item) return;

        ui.selectedId = id;
        global.document.querySelectorAll('.nc-el.is-selected').forEach(n => n.classList.toggle('is-selected', n === domEl));
        syncContextBar();

        const hEl = ev.target && ev.target.closest ? ev.target.closest('.nc-handle') : null;
        const rotEl = ev.target && ev.target.closest ? ev.target.closest('.nc-rotate-handle') : null;
        const rect = domEl.getBoundingClientRect();

        interact.elId = id;
        interact.startX = ev.clientX;
        interact.startY = ev.clientY;
        interact.origX = item.x;
        interact.origY = item.y;
        interact.origW = item.w;
        interact.origH = item.h;
        interact.origRot = Number(item.rot) || 0;
        interact.cx = rect.left + rect.width / 2;
        interact.cy = rect.top + rect.height / 2;

        if (rotEl) {
            interact.mode = 'rotate';
            ev.preventDefault();
        } else if (hEl) {
            interact.mode = 'resize';
            interact.handle = hEl.getAttribute('data-h');
            ev.preventDefault();
        } else {
            interact.mode = 'drag';
            ev.preventDefault();
        }
    }

    function onGlobalPointerMove(ev) {
        if (ui.drawing && ui.activeStroke) {
            const pt = sheetLocalPoint(ev.clientX, ev.clientY);
            if (pt) {
                ui.activeStroke.pts.push([Math.round(pt.x), Math.round(pt.y)]);
                renderDrawStrokes(getCurrentPage());
            }
            return;
        }
        if (!interact.mode || !interact.elId) return;
        const page = getCurrentPage();
        const item = page && page.elements ? page.elements.find(x => x.id === interact.elId) : null;
        const domEl = global.document.querySelector('.nc-el[data-nc-id="' + interact.elId + '"]');
        if (!item || !domEl) return;

        const sc = currentScaleFactor();
        const dx = (ev.clientX - interact.startX) / sc;
        const dy = (ev.clientY - interact.startY) / sc;

        if (interact.mode === 'drag') {
            item.x = Math.max(0, interact.origX + dx);
            item.y = Math.max(0, interact.origY + dy);
            domEl.style.left = Math.round(item.x) + 'px';
            domEl.style.top = Math.round(item.y) + 'px';
        } else if (interact.mode === 'resize') {
            let nx = interact.origX, ny = interact.origY, nw = interact.origW, nh = interact.origH;
            if (interact.handle.includes('e')) nw = Math.max(28, interact.origW + dx);
            if (interact.handle.includes('s')) nh = Math.max(22, interact.origH + dy);
            if (interact.handle.includes('w')) { nw = Math.max(28, interact.origW - dx); nx = interact.origX + (interact.origW - nw); }
            if (interact.handle.includes('n')) { nh = Math.max(22, interact.origH - dy); ny = interact.origY + (interact.origH - nh); }
            item.x = Math.max(0, nx); item.y = Math.max(0, ny); item.w = nw; item.h = nh;
            domEl.style.left = Math.round(item.x) + 'px';
            domEl.style.top = Math.round(item.y) + 'px';
            domEl.style.width = Math.round(item.w) + 'px';
            domEl.style.height = Math.round(item.h) + 'px';
        } else if (interact.mode === 'rotate') {
            const ang = Math.atan2(ev.clientY - interact.cy, ev.clientX - interact.cx) * (180 / Math.PI) - 90;
            item.rot = Math.round(ang);
            domEl.style.transform = `rotate(${item.rot}deg)`;
        }
        syncContextBar();
    }

    function onGlobalPointerUp() {
        if (ui.drawing) {
            ui.drawing = false;
            ui.activeStroke = null;
            persistNotes();
        }
        if (interact.mode) {
            interact.mode = null;
            interact.elId = null;
            persistNotes();
        }
    }

    /* ======================================================================
       6. DESSIN LIBRE AU STYLO & SURLIGNEUR SUR LA FEUILLE (SVG)
       ====================================================================== */
    function sheetLocalPoint(clientX, clientY) {
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        const sc = currentScaleFactor();
        return { x: (clientX - r.left) / sc, y: (clientY - r.top) / sc };
    }

    function setDrawTool(tool) {
        ui.drawTool = (ui.drawTool === tool) ? null : tool;
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        if (frame) frame.classList.toggle('is-drawing-mode', !!ui.drawTool);
        if (ui.drawTool) {
            ui.selectedId = null;
            syncContextBar();
        }
        renderElementsDrawer();
        updateDocStatusBar();
    }

    function clearDrawStrokes() {
        const page = getCurrentPage();
        if (!page) return;
        page.drawStrokes = [];
        persistNotes();
        renderDrawStrokes(page);
    }

    function renderDrawStrokes(page) {
        const svg = global.document && global.document.getElementById('noteDrawSvg');
        if (!svg) return;
        const strokes = (page && Array.isArray(page.drawStrokes)) ? page.drawStrokes : [];
        svg.innerHTML = strokes.map(st => {
            if (!st.pts || st.pts.length < 2) return '';
            const d = 'M' + st.pts.map(p => p[0] + ',' + p[1]).join(' L');
            return `<path d="${d}" fill="none" stroke="${esc(st.color)}" stroke-width="${Number(st.width) || 2.5}" stroke-opacity="${Number(st.opacity) || 0.92}" stroke-linecap="round" stroke-linejoin="round"/>`;
        }).join('');
    }

    function bindDrawSvg() {
        const svg = global.document && global.document.getElementById('noteDrawSvg');
        if (!svg || svg._boundDraw) return;
        svg._boundDraw = true;
        svg.addEventListener('pointerdown', (ev) => {
            if (!ui.drawTool || ev.button !== 0) return;
            const page = getCurrentPage();
            if (!page) return;
            ev.preventDefault();
            ev.stopPropagation();
            if (!Array.isArray(page.drawStrokes)) page.drawStrokes = [];
            const pt = sheetLocalPoint(ev.clientX, ev.clientY);
            if (!pt) return;

            if (ui.drawTool === 'eraser') {
                page.drawStrokes = page.drawStrokes.filter(st => !(st.pts || []).some(p => Math.hypot(p[0] - pt.x, p[1] - pt.y) < 18));
                persistNotes();
                renderDrawStrokes(page);
                return;
            }
            const ink = page.inkColor || '#22305a';
            const stroke = {
                color: ui.drawTool === 'highlighter' ? '#facc15' : ink,
                width: ui.drawTool === 'highlighter' ? 16 : (ui.drawTool === 'penBold' ? 4.5 : 2.4),
                opacity: ui.drawTool === 'highlighter' ? 0.36 : 0.92,
                pts: [[Math.round(pt.x), Math.round(pt.y)], [Math.round(pt.x) + 1, Math.round(pt.y) + 1]]
            };
            page.drawStrokes.push(stroke);
            ui.drawing = true;
            ui.activeStroke = stroke;
            renderDrawStrokes(page);
        });
    }

    /* ======================================================================
       7. PANNEAU LATÉRAL CANVA DES ÉLÉMENTS
       ====================================================================== */
    function toggleElementsDrawer(force) {
        ui.drawerOpen = (force === undefined) ? !ui.drawerOpen : !!force;
        const dr = global.document && global.document.getElementById('noteElementsDrawer');
        if (dr) dr.classList.toggle('is-open', ui.drawerOpen);
        const btn = global.document && global.document.getElementById('btnNoteElementsDrawer');
        if (btn) btn.classList.toggle('is-active', ui.drawerOpen);
        const fsBtn = global.document && global.document.getElementById('nsfsElementsBtn');
        if (fsBtn) fsBtn.classList.toggle('is-active', ui.drawerOpen);
        if (ui.drawerOpen) renderElementsDrawer();
        setTimeout(applySheetZoom, 30);
    }

    function miniPreviewIcon(item) {
        if (item.kind === 'sticker') return item.text;
        if (item.kind === 'shape' || item.kind === 'line') return renderShapeSvg(item);
        if (item.kind === 'sticky') return `<span style="display:inline-block;width:22px;height:20px;border-radius:2px 2px 6px 2px;background:${esc(item.fill)};box-shadow:0 2px 5px rgba(0,0,0,0.4);"></span>`;
        if (item.kind === 'washi') return `<span style="display:inline-block;width:26px;height:9px;background:${esc(item.fill)};opacity:0.85;"></span>`;
        if (item.kind === 'highlight') return `<span style="display:inline-block;width:26px;height:9px;border-radius:2px;background:${esc(item.fill)};"></span>`;
        if (item.kind === 'badge') return `<span style="display:inline-block;padding:2px 5px;border-radius:99px;background:${esc(item.fill)};color:#fff;font-size:0.5rem;font-weight:800;">TAG</span>`;
        if (item.kind === 'stamp') return `<span style="display:inline-block;padding:1px 4px;border:1.5px solid ${esc(item.stroke)};color:${esc(item.stroke)};font-size:0.48rem;font-weight:900;transform:rotate(-8deg);">STAMP</span>`;
        if (item.kind === 'stars') return '★★★';
        if (item.kind === 'mod_photo') return '🖼️';
        if (item.kind === 'mod_checklist') return '☑️';
        if (item.kind === 'mod_table') return '⊞';
        if (item.kind === 'mod_matrix') return '▦';
        if (item.kind === 'mod_kpi') return '📊';
        if (item.kind === 'mod_progress') return '▬';
        if (item.kind === 'mod_quote') return '❝';
        if (item.kind === 'mod_pros') return '⚖️';
        return '❖';
    }

    function renderElementsDrawer() {
        const dr = global.document && global.document.getElementById('noteElementsDrawer');
        if (!dr) return;
        const q = ui.canvaQuery.trim().toLowerCase();
        const items = CANVA_ELEMENTS.filter(it => {
            if (ui.canvaCat !== 'all' && it.cat !== ui.canvaCat) return false;
            if (q && !it.label.toLowerCase().includes(q) && !it.cat.toLowerCase().includes(q)) return false;
            return true;
        });

        const groups = CANVA_CATS.filter(c => c.id !== 'all' && (ui.canvaCat === 'all' || ui.canvaCat === c.id));
        const bodyHtml = groups.map(g => {
            const list = items.filter(i => i.cat === g.id);
            if (!list.length) return '';
            return `
                <div>
                    <div class="ned-sec-lbl">${esc(g.label)} (${list.length})</div>
                    <div class="ned-grid">
                        ${list.map(it => `
                            <button type="button" class="ned-item" data-add-nc="${it.id}" title="Ajouter « ${esc(it.label)} » sur la feuille">
                                <span class="ned-item-ico">${miniPreviewIcon(it)}</span>
                                <span>${esc(it.label)}</span>
                            </button>`).join('')}
                    </div>
                </div>`;
        }).join('') || '<div style="text-align:center;color:#64748b;font-size:0.75rem;padding:24px 8px;">Aucun élément trouvé.</div>';

        dr.innerHTML = `
            <div class="ned-head">
                <strong>✨ Éléments Canva (${CANVA_ELEMENTS.length})</strong>
                <button type="button" class="ned-close" id="nedCloseBtn" title="Fermer">✕</button>
            </div>
            <div class="ned-search-wrap">
                <input type="text" class="ned-search" id="nedSearchInp" placeholder="🔍 Forme, flèche, post-it, KPI, photo…" value="${esc(ui.canvaQuery)}">
            </div>
            <div class="ned-draw-bar">
                <button type="button" class="ned-draw-btn ${ui.drawTool === 'pen' ? 'is-active' : ''}" data-dtool="pen" title="Dessin libre stylo fin">✏️ Stylo</button>
                <button type="button" class="ned-draw-btn ${ui.drawTool === 'penBold' ? 'is-active' : ''}" data-dtool="penBold" title="Marqueur épais">🖊️ Marqueur</button>
                <button type="button" class="ned-draw-btn ${ui.drawTool === 'highlighter' ? 'is-active' : ''}" data-dtool="highlighter" title="Surligneur fluo">🖍️ Fluo</button>
                <button type="button" class="ned-draw-btn ${ui.drawTool === 'eraser' ? 'is-active' : ''}" data-dtool="eraser" title="Gomme">🧽</button>
                <button type="button" class="ned-draw-btn" id="nedClearDraw" title="Effacer tous les traits">🗑️</button>
            </div>
            <div class="ned-cats">
                ${CANVA_CATS.map(c => `<button type="button" class="ned-cat-pill ${ui.canvaCat === c.id ? 'is-active' : ''}" data-ncat="${c.id}">${esc(c.label)}</button>`).join('')}
            </div>
            <div class="ned-body">${bodyHtml}</div>`;

        const closeBtn = dr.querySelector('#nedCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => toggleElementsDrawer(false));
        const sInp = dr.querySelector('#nedSearchInp');
        if (sInp) sInp.addEventListener('input', () => {
            ui.canvaQuery = sInp.value;
            renderElementsDrawer();
            const again = dr.querySelector('#nedSearchInp');
            if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
        });
        dr.querySelectorAll('[data-dtool]').forEach(b => b.addEventListener('click', () => setDrawTool(b.getAttribute('data-dtool'))));
        const clrDraw = dr.querySelector('#nedClearDraw');
        if (clrDraw) clrDraw.addEventListener('click', clearDrawStrokes);
        dr.querySelectorAll('[data-ncat]').forEach(b => b.addEventListener('click', () => { ui.canvaCat = b.getAttribute('data-ncat'); renderElementsDrawer(); }));
        dr.querySelectorAll('[data-add-nc]').forEach(b => b.addEventListener('click', () => addCanvaElement(b.getAttribute('data-add-nc'))));
    }

    /* ======================================================================
       8. ZOOM FEUILLE (VUE NORMALE + PLEIN ÉCRAN), BARRE DE STATUT & NAVIGATION
       ====================================================================== */
    let sheetFrameRO = null;
    let stageWheelBound = false;

    function ensureZoomBox(stage, frame) {
        if (!stage || !frame) return null;
        let box = global.document && global.document.getElementById('noteSheetZoomBox');
        if (!box) {
            box = global.document.createElement('div');
            box.id = 'noteSheetZoomBox';
            box.className = 'notes-sheet-zoom-box';
            if (frame.parentNode === stage) {
                stage.insertBefore(box, frame);
                box.appendChild(frame);
            }
        }
        if (!sheetFrameRO && typeof global.ResizeObserver === 'function') {
            sheetFrameRO = new global.ResizeObserver(() => {
                syncZoomBoxDimensions();
            });
            sheetFrameRO.observe(frame);
        }
        if (!stageWheelBound && stage && typeof stage.addEventListener === 'function') {
            stageWheelBound = true;
            stage.addEventListener('wheel', (ev) => {
                if (ev.ctrlKey || ev.metaKey) {
                    ev.preventDefault();
                    const step = ev.deltaY < 0 ? 0.1 : -0.1;
                    setSheetZoomMode('step', step);
                }
            }, { passive: false });
        }
        return box;
    }

    function syncZoomBoxDimensions() {
        const frame = global.document && global.document.getElementById('noteSheetFrame');
        const box = global.document && global.document.getElementById('noteSheetZoomBox');
        if (!frame || !box) return;
        const isLand = frame.classList.contains('is-landscape');
        const naturalW = frame.offsetWidth || (isLand ? A4_PORTRAIT_H : A4_PORTRAIT_W);
        const naturalH = Math.max(frame.offsetHeight || (isLand ? A4_PORTRAIT_W : A4_PORTRAIT_H), isLand ? A4_PORTRAIT_W : A4_PORTRAIT_H);
        const sc = ui.zoomScale > 0 ? ui.zoomScale : 1;
        box.style.width = Math.round(naturalW * sc) + 'px';
        box.style.height = Math.round(naturalH * sc) + 'px';
    }

    function updateDocStatusBar(pageArg) {
        const doc = global.document;
        if (!doc) return;
        const page = pageArg !== undefined ? pageArg : getCurrentPage();
        const bar = doc.getElementById('noteDocStatusBar');
        if (bar) {
            bar.style.display = page ? 'flex' : 'none';
        }
        if (!page) return;

        const isLand = page.orientation === 'landscape';
        const orientBtn = doc.getElementById('noteSbOrient');
        if (orientBtn) {
            if (isNotebookPaper(page.paperStyle) && page.notebook) {
                const tot = page.notebook.pages ? page.notebook.pages.length : 1;
                const cur = page.notebook.currentIndex || 0;
                const nbTxt = cur === 0 ? 'Couverture' : (cur > tot ? 'Fin' : `P. ${cur}/${tot}`);
                orientBtn.textContent = (isLand ? '▭ Horizontal · ' : '📖 Carnet · ') + nbTxt;
            } else {
                orientBtn.textContent = isLand ? '▭ A4 Horizontal (29,7×21)' : '📄 A4 Portrait (21×29,7)';
            }
        }

        const ed = doc.getElementById('noteEditor');
        const rawTxt = ed ? (ed.innerText || ed.textContent || '') : '';
        const trimmed = rawTxt.replace(/\u00a0/g, ' ').trim();
        const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
        const chars = trimmed.length;
        const statsEl = doc.getElementById('noteSbStats');
        if (statsEl) {
            statsEl.textContent = `${words} ${words > 1 ? 'mots' : 'mot'} · ${chars} ${chars > 1 ? 'caractères' : 'caractère'}`;
        }

        const isDraw = !!(ui.drawTool || (global.NotesDrawStudio && typeof global.NotesDrawStudio.isOpen === 'function' && global.NotesDrawStudio.isOpen()));
        const modeEl = doc.getElementById('noteSbMode');
        if (modeEl) {
            modeEl.classList.toggle('is-draw', isDraw);
            modeEl.textContent = isDraw
                ? '🎨 Mode Dessin · Molette, barre à droite ou Espace+glisser pour défiler'
                : '✏️ Mode Écriture · Molette ou barre à droite pour descendre';
        }
    }

    function scrollSheetTo(where) {
        const stage = global.document && global.document.getElementById('notePaperStage');
        if (!stage) return;
        const top = where === 'bottom' ? Math.max(0, stage.scrollHeight - stage.clientHeight) : 0;
        if (typeof stage.scrollTo === 'function') {
            stage.scrollTo({ top: top, behavior: 'smooth' });
        } else {
            stage.scrollTop = top;
        }
    }

    function applySheetZoom() {
        const doc = global.document;
        const stage = doc && doc.getElementById('notePaperStage');
        const frame = doc && doc.getElementById('noteSheetFrame');
        if (!stage || !frame) return;

        const box = ensureZoomBox(stage, frame);
        const isLand = frame.classList.contains('is-landscape') || stage.classList.contains('is-landscape');
        const naturalW = frame.offsetWidth || (isLand ? A4_PORTRAIT_H : A4_PORTRAIT_W);
        const naturalH = Math.max(frame.offsetHeight || (isLand ? A4_PORTRAIT_W : A4_PORTRAIT_H), isLand ? A4_PORTRAIT_W : A4_PORTRAIT_H);

        if (ui.zoomMode === 'fit') {
            const availW = Math.max(280, (stage.clientWidth || (global.innerWidth || 1280) - 340) - 64);
            const availH = Math.max(260, (stage.clientHeight || (global.innerHeight || 800) - 180) - 64);
            const scale = Math.min(1.05, availW / naturalW, availH / naturalH);
            ui.zoomScale = Math.max(0.4, Math.min(2.0, Number(scale.toFixed(3))));
            stage.classList.add('is-fit-whole');
        } else {
            stage.classList.remove('is-fit-whole');
            ui.zoomScale = Math.max(0.4, Math.min(2.0, Number((ui.zoomScale || 1).toFixed(2))));
        }

        frame.style.transformOrigin = 'top left';
        frame.style.transform = Math.abs(ui.zoomScale - 1) < 0.002 ? '' : `scale(${ui.zoomScale})`;
        frame.style.marginBottom = '';
        if (box) {
            box.style.width = Math.round(naturalW * ui.zoomScale) + 'px';
            box.style.height = Math.round(naturalH * ui.zoomScale) + 'px';
        }

        const pct = Math.round(ui.zoomScale * 100);
        const lbl = doc.getElementById('nsfsZoomLbl');
        if (lbl) lbl.textContent = pct + '%';
        const sbPct = doc.getElementById('noteSbZoomPct');
        if (sbPct) sbPct.textContent = pct + '%';
        const sbSlider = doc.getElementById('noteSbZoomSlider');
        if (sbSlider) sbSlider.value = String(Math.max(40, Math.min(200, pct)));

        const fitBtn = doc.getElementById('nsfsFitBtn');
        const fullBtn = doc.getElementById('nsfs100Btn');
        const sbFitBtn = doc.getElementById('noteSbFitBtn');
        if (fitBtn) fitBtn.classList.toggle('is-active', ui.zoomMode === 'fit');
        if (sbFitBtn) sbFitBtn.classList.toggle('is-active', ui.zoomMode === 'fit');
        if (fullBtn) fullBtn.classList.toggle('is-active', ui.zoomMode === 'custom' && Math.abs(ui.zoomScale - 1) < 0.02);
        syncContextBar();
    }

    function setSheetFullscreen(enable) {
        const next = !!enable;
        if (next && !getCurrentPage()) {
            if (typeof global.createNotePageWith === 'function') {
                global.createNotePageWith('Ma feuille', '📝 Notes', { paperStyle: 'seyes', handwriting: false });
            }
        }
        ui.sheetFs = next;
        ui.zoomMode = next ? 'fit' : 'custom';
        if (!next) ui.zoomScale = 1;
        if (global.document && global.document.body) {
            global.document.body.classList.toggle('mr-note-sheet-fullscreen', next);
        }
        const btn = global.document && global.document.getElementById('btnNoteSheetFullscreen');
        if (btn) btn.classList.toggle('is-active', next);
        requestAnimationFrame(() => {
            applySheetZoom();
            updateDocStatusBar();
        });
    }

    function toggleSheetFullscreen() {
        setSheetFullscreen(!ui.sheetFs);
    }

    function setSheetZoomPercent(pctVal) {
        const pct = Math.max(40, Math.min(200, Number(pctVal) || 100));
        ui.zoomMode = 'custom';
        ui.zoomScale = Number((pct / 100).toFixed(2));
        applySheetZoom();
    }

    function setSheetZoomMode(mode, delta) {
        if (mode === 'fit') {
            ui.zoomMode = 'fit';
        } else if (mode === '100') {
            ui.zoomMode = 'custom';
            ui.zoomScale = 1;
        } else if (mode === 'step') {
            ui.zoomMode = 'custom';
            ui.zoomScale = Math.max(0.4, Math.min(2.0, Number(((ui.zoomScale || 1) + (delta || 0)).toFixed(2))));
        }
        applySheetZoom();
    }

    /* ======================================================================
       9. ÉCOUTEURS GLOBAUX & INITIALISATION
       ====================================================================== */
    if (typeof global.addEventListener === 'function') {
        global.addEventListener('pointermove', onGlobalPointerMove, true);
        global.addEventListener('pointerup', onGlobalPointerUp, true);
        global.addEventListener('resize', () => { applySheetZoom(); });
        global.addEventListener('pointerdown', (ev) => {
            if (colorPopEl && ev.target && ev.target.closest && !ev.target.closest('#noteSheetColorPopover, #btnNoteSheetColor, #nsfsColorBtn')) {
                closeSheetColorPopover();
            }
            if (!ui.selectedId) return;
            if (ev.target && ev.target.closest && (ev.target.closest('.nc-el') || ev.target.closest('#noteCanvaCtxBar'))) return;
            ui.selectedId = null;
            if (global.document) global.document.querySelectorAll('.nc-el.is-selected').forEach(n => n.classList.remove('is-selected'));
            syncContextBar();
        });
        global.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
                if (colorPopEl) { closeSheetColorPopover(); return; }
                if (ui.libEl) { closeLibrary(); return; }
                if (ui.drawTool) { setDrawTool(null); return; }
                if (ui.selectedId) { ui.selectedId = null; syncContextBar(); if (global.document) global.document.querySelectorAll('.nc-el.is-selected').forEach(n => n.classList.remove('is-selected')); return; }
                if (ui.sheetFs) { ev.preventDefault(); ev.stopImmediatePropagation(); setSheetFullscreen(false); return; }
            }
            if ((ev.key === 'Delete' || ev.key === 'Backspace') && ui.selectedId) {
                const act = global.document && global.document.activeElement;
                if (act && (act.isContentEditable || act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) return;
                ev.preventDefault();
                deleteSelected();
            }
        }, true);
    }

    global.NotesStationery = {
        PAPER_CATALOG,
        PAPER_MAP,
        CANVA_ELEMENTS,
        A4_PORTRAIT_W,
        A4_PORTRAIT_H,
        SHEET_COLOR_PRESETS,
        NATURAL_PAPER_BG,
        isNotebookPaper,
        initFreshNotebook,
        ensureNotebookStructure,
        syncActiveNotebookSubpage,
        ensureNotebookOpenForEditing,
        flipNotebookTo,
        addNotebookPage,
        deleteCurrentNotebookPage,
        refreshNotebookCoverTitle,
        setPageSheetColor,
        getEffectiveSheetColor,
        openSheetColorPopover,
        closeSheetColorPopover,
        applySheetColorToDom,
        prepareNewPageModal,
        onOpenPage: function (page) {
            ui.selectedId = null;
            closeSheetColorPopover();
            setDrawTool(null);
            bindDrawSvg();
            applyPageVisuals(page);
            updateDocStatusBar(page);
            requestAnimationFrame(applySheetZoom);
        },
        onClosePage: function () {
            ui.selectedId = null;
            closeSheetColorPopover();
            setDrawTool(null);
            if (ui.sheetFs) setSheetFullscreen(false);
            applyPageVisuals(null);
            updateDocStatusBar(null);
        },
        applyPageVisuals,
        applySheetZoom,
        updateDocStatusBar,
        scrollSheetTo,
        setSheetZoomPercent,
        openLibrary,
        closeLibrary,
        setPenStyle,
        setPenNib,
        toggleElementsDrawer,
        addCanvaElement,
        setDrawTool,
        clearDrawStrokes,
        toggleSheetFullscreen,
        setSheetFullscreen,
        setSheetZoomMode,
        buildSheetChromeHtml,
        renderElementInnerHtml,
        getPaperInfo: (id) => PAPER_MAP[id] || PAPER_CATALOG[0]
    };
})(typeof window !== 'undefined' ? window : globalThis);
