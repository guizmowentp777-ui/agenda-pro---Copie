// ==========================================================================
// MY REALITY · DÉVELOPPEMENT PRO — LIVRE PERSONNEL, NUTRITION, PROGRAMMES & LUCIDITÉ
// - Diagnostic (3 piliers clairs) :
//     01 · Mon Livre (Histoire Personnelle, Identité & Cap · format livre pro & profond)
//     02 · Nutrition Mentale (Règle d'Or, Principes & Visualisation stratégique)
//     03 · Programmes & Protocoles Guidés (12 programmes · 250 questions · Moteur Clarté)
// - Lucidité (catégorie dédiée après Roue & Lectures) :
//     Conditionnements · Peurs principales · Blocages & Schémas répétitifs
// - Carnet d'Inspiration déplacé dans la To-Do Liste Générale (partage proStudio.nutrition.sparks)
// - Journal de Gratitude supprimé · 100 % localStorage (my_reality_devperso_v1)
// ==========================================================================
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayIso() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fmtDateShort(iso) {
    try {
      const p = String(iso).split('-').map(Number);
      const d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return iso;
    }
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function normSearch(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  const SUBTAB_KEY = 'my_reality_devperso_pro_subtab_v2';
  const CHAPTER_KEY = 'my_reality_devperso_book_chapter_v1';
  const VALID_SUBTABS = ['book', 'nutrition', 'programs'];
  const VALID_CHAPTERS = ['prologue', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'read'];

  const ui = {
    activeSubTab: (function () {
      try {
        const s = global.localStorage && global.localStorage.getItem(SUBTAB_KEY);
        return VALID_SUBTABS.includes(s) ? s : 'book';
      } catch (e) {
        return 'book';
      }
    })(),
    activeChapter: (function () {
      try {
        const c = global.localStorage && global.localStorage.getItem(CHAPTER_KEY);
        return VALID_CHAPTERS.includes(c) ? c : 'prologue';
      } catch (e) {
        return 'prologue';
      }
    })(),
    qSearch: '',
    qStatusFilter: 'all',
    qProgramFilter: 'all',
    qLimit: 30
  };

  let _ctx = { data: null, save: null, render: null, proto1j: null };

  // ------------------------------------------------------------------------
  // MODÈLE DE DONNÉES PERSISTÉ DANS data.proStudio (my_reality_devperso_v1)
  // ------------------------------------------------------------------------
  function ensureProStudio(data) {
    if (!data || typeof data !== 'object') return null;
    if (!data.proStudio || typeof data.proStudio !== 'object') data.proStudio = {};
    const ps = data.proStudio;

    // Lucidité · Diagnostic & Déconstruction
    if (!ps.diagnostic || typeof ps.diagnostic !== 'object') ps.diagnostic = {};
    if (!Array.isArray(ps.diagnostic.conditionings)) {
      ps.diagnostic.conditionings = [
        {
          id: 'cond_1',
          title: 'Consulter le téléphone dès le réveil',
          trigger: 'Réveil / ennui des premières minutes',
          replacement: '5 min de silence + lecture de mon Livre Personnel',
          mastered: false
        }
      ];
    }
    if (!Array.isArray(ps.diagnostic.fears)) {
      ps.diagnostic.fears = [
        {
          id: 'fear_1',
          title: 'Peur de ne pas être à la hauteur ou de lancer trop tôt',
          cost: 'Inaction prolongée et stagnation des projets clés',
          action: 'Publier ou livrer une première version imparfaite en 48h',
          mastered: false
        }
      ];
    }
    if (!Array.isArray(ps.diagnostic.patterns)) {
      ps.diagnostic.patterns = [
        {
          id: 'pat_1',
          title: 'Dispersion sur plusieurs idées au lieu d’achever une priorité',
          signal: 'Envie soudaine d’ouvrir un nouveau projet en plein blocage',
          rule: 'Règle d’arrêt : noter l’idée dans le Carnet d’Inspiration et terminer le bloc en cours',
          mastered: false
        }
      ];
    }

    // Mon Livre : fusion de Identité + Mission & Cap + Chapitres d'avancement datés
    if (!ps.identity || typeof ps.identity !== 'object') ps.identity = {};
    if (typeof ps.identity.oldStory !== 'string') ps.identity.oldStory = '';
    if (typeof ps.identity.newStory !== 'string') ps.identity.newStory = '';
    if (typeof ps.identity.standards !== 'string') ps.identity.standards = '';
    if (typeof ps.identity.posture !== 'string') ps.identity.posture = '';
    if (typeof ps.identity.dailyConduct !== 'string') ps.identity.dailyConduct = '';
    if (!Array.isArray(ps.identity.goals)) {
      ps.identity.goals = [
        { id: 'goal_1', title: 'Incarner une discipline quotidienne stable et sereine', horizon: '90 jours', status: 'En construction' }
      ];
    }

    if (!ps.mission || typeof ps.mission !== 'object') ps.mission = {};
    if (typeof ps.mission.statement !== 'string') ps.mission.statement = '';
    if (typeof ps.mission.skills !== 'string') ps.mission.skills = '';
    if (typeof ps.mission.values !== 'string') ps.mission.values = '';
    if (typeof ps.mission.impact !== 'string') ps.mission.impact = '';
    if (typeof ps.mission.freedom !== 'string') ps.mission.freedom = '';
    if (typeof ps.mission.vision1y !== 'string') ps.mission.vision1y = '';
    if (typeof ps.mission.vision3y !== 'string') ps.mission.vision3y = '';
    if (typeof ps.mission.vision5y !== 'string') ps.mission.vision5y = '';
    if (!Array.isArray(ps.mission.decisions)) ps.mission.decisions = [];

    if (!ps.book || typeof ps.book !== 'object') ps.book = {};
    if (typeof ps.book.title !== 'string') ps.book.title = 'Mon Histoire & Ma Direction';
    if (typeof ps.book.epigraph !== 'string') ps.book.epigraph = 'Tout ce que j’ai traversé devient la fondation de ce que je construis.';
    if (typeof ps.book.trialsForged !== 'string') ps.book.trialsForged = '';
    if (!Array.isArray(ps.book.chapters)) ps.book.chapters = [];

    // Nutrition Mentale (sparks reste conservé ici pour partage natif avec la To-Do Liste Générale)
    if (!ps.nutrition || typeof ps.nutrition !== 'object') ps.nutrition = {};
    if (!Array.isArray(ps.nutrition.principles)) {
      ps.nutrition.principles = [
        { id: 'pr_1', text: 'Focalise-toi sur ce que tu veux construire · Ignore ce que tu ne veux pas.' },
        { id: 'pr_2', text: 'L’identité se prouve par la constance des décisions quotidiennes, pas par l’intention.' }
      ];
    }
    if (!Array.isArray(ps.nutrition.visuals)) ps.nutrition.visuals = [];
    if (!Array.isArray(ps.nutrition.sparks)) {
      ps.nutrition.sparks = [
        { id: 'sp_1', tag: 'Principe', text: 'Nourrir son esprit chaque matin avant d’absorber le bruit extérieur.', date: todayIso() }
      ];
    }

    return ps;
  }

  // ------------------------------------------------------------------------
  // AGRÉGATEUR COMPLET DES 12 PROGRAMMES & 250 QUESTIONS (0 OUBLIÉE)
  // ------------------------------------------------------------------------
  function readMissionState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem('my_reality_mission_vie_v1');
      return raw ? JSON.parse(raw) : { answers: {}, completedLevels: {} };
    } catch (e) {
      return { answers: {}, completedLevels: {} };
    }
  }

  function writeMissionAnswer(qId, val) {
    if (global.MissionVieEngine && typeof global.MissionVieEngine.setAnswer === 'function') {
      try { global.MissionVieEngine.setAnswer(qId, val); return; } catch (e) { }
    }
    try {
      const st = readMissionState();
      if (!st.answers) st.answers = {};
      st.answers[qId] = String(val || '');
      global.localStorage.setItem('my_reality_mission_vie_v1', JSON.stringify(st));
    } catch (e) { }
  }

  function collectAllProgramsAndQuestions(data, proto1j) {
    const programs = [];
    const questions = [];

    if (proto1j && Array.isArray(proto1j.blocks)) {
      const ans = data.programAnswers || {};
      let total = 0, filled = 0;
      proto1j.blocks.forEach(b => {
        (b.questions || []).forEach(q => {
          total++;
          const val = String(ans[q.id] || '');
          if (val.trim()) filled++;
          questions.push({
            programId: proto1j.id,
            programTitle: proto1j.title,
            storeKey: 'programAnswers',
            qId: q.id,
            pillar: `${b.num} · ${b.title}`,
            label: q.label,
            hint: q.placeholder || b.hint || '',
            value: val
          });
        });
      });
      programs.push({ id: proto1j.id, code: 'P01', title: proto1j.title, badge: proto1j.badge || '5 Blocs · 16 Questions', summary: proto1j.summary || '', filled, total });
    }

    const mv = global.DevPersoMissionData;
    if (mv && Array.isArray(mv.levels)) {
      const mst = readMissionState();
      const mans = mst.answers || {};
      let total = 0, filled = 0;
      mv.levels.forEach(lvl => {
        (lvl.questions || []).forEach(q => {
          total++;
          const val = String(mans[q.id] || '');
          if (val.trim()) filled++;
          questions.push({
            programId: mv.id || 'mission-vie-souveraine',
            programTitle: mv.title || 'Mission de Vie',
            storeKey: '__mission__',
            qId: q.id,
            pillar: lvl.title || `Niveau ${lvl.num || ''}`,
            label: q.label || q.text || q.prompt || q.id,
            hint: q.placeholder || q.hint || '',
            value: val
          });
        });
      });
      programs.push({ id: mv.id || 'mission-vie-souveraine', code: 'P02', title: mv.title || 'Mission de Vie & Direction', badge: mv.badge || '8 Niveaux', summary: mv.summary || mv.subtitle || '', filled, total });
    }

    const gd = global.DevPersoGuideData;
    if (gd && Array.isArray(gd.items)) {
      const ans = data.guideAnswers || {};
      let total = 0, filled = 0;
      gd.items.forEach(it => {
        total++;
        const val = String(ans[it.id] || '');
        if (val.trim()) filled++;
        questions.push({
          programId: gd.id,
          programTitle: gd.title || 'Guide 113 Situations',
          storeKey: 'guideAnswers',
          qId: it.id,
          pillar: it.cat || 'Recadrage',
          label: `${it.trigger ? it.trigger + ' — ' : ''}${it.question || ''}`,
          hint: it.answer || '',
          value: val
        });
      });
      programs.push({ id: gd.id, code: 'P03', title: gd.title || 'Guide 113 Situations & Questions', badge: gd.badge || '113 Situations', summary: gd.summary || '', filled, total });
    }

    const stdModules = [
      { code: 'P04', globalKey: 'DevPersoOrgaData', storeKey: 'orgaAnswers' },
      { code: 'P05', globalKey: 'DevPersoTempsData', storeKey: 'tempsAnswers' },
      { code: 'P06', globalKey: 'DevPersoValeurData', storeKey: 'valeurAnswers' },
      { code: 'P07', globalKey: 'DevPersoEmotionsData', storeKey: 'emotionsAnswers' },
      { code: 'P08', globalKey: 'DevPersoFocusData', storeKey: 'focusAnswers' },
      { code: 'P09', globalKey: 'DevPersoDisciplinesData', storeKey: 'disciplinesAnswers' },
      { code: 'P10', globalKey: 'DevPersoAutonomieData', storeKey: 'autonomieAnswers' },
      { code: 'P11', globalKey: 'DevPersoPhiloData', storeKey: 'philoAnswers' },
      { code: 'P12', globalKey: 'DevPersoCreationData', storeKey: 'creationAnswers' }
    ];

    stdModules.forEach(mod => {
      const src = global[mod.globalKey];
      if (!src || !Array.isArray(src.questions)) return;
      const ans = data[mod.storeKey] || {};
      let total = 0, filled = 0;
      src.questions.forEach(q => {
        total++;
        const val = String(ans[q.id] || '');
        if (val.trim()) filled++;
        questions.push({
          programId: src.id,
          programTitle: src.title,
          storeKey: mod.storeKey,
          qId: q.id,
          pillar: q.pillar || q.rule || 'Réflexion',
          label: q.label,
          hint: q.hint || q.placeholder || '',
          value: val
        });
      });
      programs.push({ id: src.id, code: mod.code, title: src.title, badge: src.badge || `${total} questions`, summary: src.summary || '', filled, total });
    });

    const totalQ = questions.length;
    const filledQ = questions.filter(q => q.value.trim().length > 0).length;
    return { programs, questions, totalQ, filledQ };
  }

  function getBookChapterStatus(ps) {
    const id = ps.identity;
    const m = ps.mission;
    const bk = ps.book;
    return {
      prologue: !!(m.statement.trim() || bk.epigraph.trim()),
      ch1: !!(id.oldStory.trim() || bk.trialsForged.trim()),
      ch2: !!(id.newStory.trim() || id.standards.trim() || id.posture.trim() || id.dailyConduct.trim()),
      ch3: !!(m.skills.trim() || m.values.trim() || m.impact.trim() || m.freedom.trim()),
      ch4: !!(m.vision1y.trim() || m.vision3y.trim() || m.vision5y.trim() || id.goals.length > 0),
      ch5: !!(bk.chapters.length > 0 || m.decisions.length > 0)
    };
  }

  function getTabBadges(data, proto1j) {
    const ps = ensureProStudio(data);
    const diagAll = ps.diagnostic.conditionings.length + ps.diagnostic.fears.length + ps.diagnostic.patterns.length;
    const diagDone =
      ps.diagnostic.conditionings.filter(x => x.mastered).length +
      ps.diagnostic.fears.filter(x => x.mastered).length +
      ps.diagnostic.patterns.filter(x => x.mastered).length;
    const chSt = getBookChapterStatus(ps);
    const chDone = Object.values(chSt).filter(Boolean).length;
    const nutItems = ps.nutrition.principles.length + ps.nutrition.visuals.length;
    const progAgg = collectAllProgramsAndQuestions(data, proto1j);

    return {
      diagnostic: `${diagDone}/${diagAll}`,
      book:       `${chDone}/6 chap.`,
      nutrition:  `${nutItems}`,
      programs:   `${progAgg.filledQ}/${progAgg.totalQ}`
    };
  }

  // ------------------------------------------------------------------------
  // RUBAN INTERNE DE DIAGNOSTIC (3 PILIERS : MON LIVRE · NUTRITION · PROGRAMMES)
  // ------------------------------------------------------------------------
  function renderFlowRibbon(activeSec) {
    const badges = _ctx.data ? getTabBadges(_ctx.data, _ctx.proto1j) : {};
    const steps = [
      { id: 'book',      num: '01', label: 'Mon Livre · Histoire & Cap', meta: badges.book || '' },
      { id: 'nutrition', num: '02', label: 'Nutrition Mentale',          meta: badges.nutrition || '' },
      { id: 'programs',  num: '03', label: 'Programmes & Questions',     meta: badges.programs || '' }
    ];
    return `
      <div class="dpp-flow-ribbon" aria-label="Sous-catégories de Diagnostic">
        ${steps.map((s, idx) => `
          <button type="button" class="dpp-flow-step ${activeSec === s.id ? 'is-active' : ''}" onclick="DevPersoPro.setSubTab('${s.id}')">
            <span class="dpp-flow-num">${s.num}</span>
            <span class="dpp-flow-lbl">${s.label}</span>
            ${s.meta ? `<span class="dpp-flow-meta">${esc(s.meta)}</span>` : ''}
          </button>
          ${idx < steps.length - 1 ? '<span class="dpp-flow-arrow" aria-hidden="true">→</span>' : ''}
        `).join('')}
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // 01 · MON LIVRE PERSONNEL (FUSION IDENTITÉ + MISSION & CAP — FORMAT LIVRE)
  // ------------------------------------------------------------------------
  function renderPersonalBook(ps) {
    const id = ps.identity;
    const m = ps.mission;
    const bk = ps.book;
    const chSt = getBookChapterStatus(ps);
    const writtenCount = Object.values(chSt).filter(Boolean).length;
    const ch = VALID_CHAPTERS.includes(ui.activeChapter) ? ui.activeChapter : 'prologue';

    const chaptersMeta = [
      { id: 'prologue', roman: 'PROLOGUE',    title: 'Le Fil Rouge',           sub: 'Mission en 1 phrase & devise',   done: chSt.prologue },
      { id: 'ch1',      roman: 'CHAPITRE I',  title: 'D’où je viens',          sub: 'Vécu, épreuves & chapitre clos', done: chSt.ch1 },
      { id: 'ch2',      roman: 'CHAPITRE II', title: 'Qui je deviens',         sub: 'Histoire réécrite & identité',   done: chSt.ch2 },
      { id: 'ch3',      roman: 'CHAPITRE III',title: 'Mes Fondations',         sub: 'Forces, valeurs, impact',        done: chSt.ch3 },
      { id: 'ch4',      roman: 'CHAPITRE IV', title: 'L’Horizon & le Cap',     sub: 'Vision 1·3·5 ans & objectifs',   done: chSt.ch4 },
      { id: 'ch5',      roman: 'CHAPITRE V',  title: 'Chronique d’Avancement', sub: `${bk.chapters.length} récits · ${m.decisions.length} décisions`, done: chSt.ch5 }
    ];

    const orderIds = ['prologue', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5'];
    const curIdx = orderIds.indexOf(ch);
    const prevId = curIdx > 0 ? orderIds[curIdx - 1] : null;
    const nextId = (curIdx >= 0 && curIdx < orderIds.length - 1) ? orderIds[curIdx + 1] : null;

    let folioHtml = '';

    if (ch === 'prologue') {
      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">PROLOGUE · LE FIL ROUGE</div>
          <h2 class="dpp-folio-title">Le sens de mon histoire &amp; ma direction</h2>
          <p class="dpp-folio-quote">Un livre commence par une intention claire. Donne un titre à ton parcours et formule le fil conducteur qui relie ton vécu à ce que tu bâtis.</p>
        </div>

        <div class="dpp-folio-block is-featured">
          <label class="dpp-folio-label">Titre de mon Livre Personnel</label>
          <input type="text" class="dp-corp-input dpp-book-title-inp" value="${esc(bk.title)}"
            oninput="DevPersoPro.setBookField('title', this.value)"
            placeholder="Ex : Souveraineté & Maîtrise — Mon Livre de Trajectoire">
        </div>

        <div class="dpp-folio-block">
          <label class="dpp-folio-label">Ma Mission &amp; Direction en une phrase souveraine</label>
          <p class="dpp-hint">La boussole qui te recentre instantanément quand le bruit extérieur monte.</p>
          <textarea rows="3" class="dp-corp-input dpp-book-ta is-hero-ta"
            oninput="DevPersoPro.setMissionField('statement', this.value)"
            placeholder="Ex : Transformer mes expériences et mes compétences en systèmes concrets qui élèvent ma liberté, ma clarté et mon impact…">${esc(m.statement)}</textarea>
        </div>

        <div class="dpp-folio-block">
          <label class="dpp-folio-label">Épigraphe · Ce que je garde gravé en tête</label>
          <input type="text" class="dp-corp-input dpp-book-epigraph-inp" value="${esc(bk.epigraph)}"
            oninput="DevPersoPro.setBookField('epigraph', this.value)"
            placeholder="Une phrase d’ancrage qui résume la puissance de ton parcours…">
        </div>
      `;
    } else if (ch === 'ch1') {
      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">CHAPITRE I · LE VÉCU &amp; LA PUISSANCE ACQUISE</div>
          <h2 class="dpp-folio-title">D’où je viens &amp; ce que j’ai traversé</h2>
          <p class="dpp-folio-quote">Rien de ce que tu as traversé n’est perdu. Nommer avec lucidité l’ancien chapitre, c’est reprendre le pouvoir sur la suite.</p>
        </div>

        <div class="dpp-folio-block is-featured">
          <label class="dpp-folio-label">Les épreuves traversées &amp; la force qu’elles m’ont forgée</label>
          <p class="dpp-hint">Ce que la vie t’a appris à la dure, ce que tu as surmonté, et pourquoi tu es plus solide aujourd’hui.</p>
          <textarea rows="5" class="dp-corp-input dpp-book-ta"
            oninput="DevPersoPro.setBookField('trialsForged', this.value)"
            placeholder="Écris les moments décisifs, les obstacles dépassés et la force intérieure que tu en as tirée…">${esc(bk.trialsForged)}</textarea>
        </div>

        <div class="dpp-folio-block">
          <label class="dpp-folio-label">Le chapitre que je clos définitivement (Mon ancien scénario)</label>
          <p class="dpp-hint">Les limites, excuses ou anciens fonctionnements que tu laisses derrière toi à partir d’aujourd’hui.</p>
          <textarea rows="5" class="dp-corp-input dpp-book-ta"
            oninput="DevPersoPro.setIdentityField('oldStory', this.value)"
            placeholder="Ce que je refuse de répéter dans la suite de mon histoire…">${esc(id.oldStory)}</textarea>
        </div>
      `;
    } else if (ch === 'ch2') {
      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">CHAPITRE II · ARCHITECTURE DE SOI</div>
          <h2 class="dpp-folio-title">Qui je deviens · Mon Histoire Réécrite</h2>
          <p class="dpp-folio-quote">Écris au présent la personne que tu incarnes. L’identité précède toujours les résultats.</p>
        </div>

        <div class="dpp-folio-block is-featured">
          <label class="dpp-folio-label">Mon Histoire Réécrite (Le nouveau scénario de ma vie)</label>
          <p class="dpp-hint">Décris avec calme et précision la vie, la maîtrise, l’environnement et les résultats que tu construis.</p>
          <textarea rows="5" class="dp-corp-input dpp-book-ta"
            oninput="DevPersoPro.setIdentityField('newStory', this.value)"
            placeholder="Aujourd’hui, j’avance avec clarté et constance. Je bâtis une réalité où…">${esc(id.newStory)}</textarea>
        </div>

        <div class="dpp-grid-3">
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">01 · Standards non-négociables</label>
            <p class="dpp-hint">Ce que cette identité exige et ce qu’elle refuse.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setIdentityField('standards', this.value)"
              placeholder="Mes règles d’or personnelles…">${esc(id.standards)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">02 · Posture &amp; Décision</label>
            <p class="dpp-hint">Ta façon de réagir face au doute ou à la pression.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setIdentityField('posture', this.value)"
              placeholder="Calme, lucide, souverain…">${esc(id.posture)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">03 · Conduite quotidienne</label>
            <p class="dpp-hint">Les preuves concrètes visibles dans tes journées.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setIdentityField('dailyConduct', this.value)"
              placeholder="Deep Work, discipline physique, exécution…">${esc(id.dailyConduct)}</textarea>
          </div>
        </div>
      `;
    } else if (ch === 'ch3') {
      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">CHAPITRE III · FONDATIONS INTÉRIEURES</div>
          <h2 class="dpp-folio-title">Mes Forces, Valeurs, Impact &amp; Liberté</h2>
          <p class="dpp-folio-quote">Quatre piliers solides pour que ta direction repose sur qui tu es vraiment — et jamais sur le hasard.</p>
        </div>

        <div class="dpp-grid-2">
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">I · Compétences &amp; Forces réelles</label>
            <p class="dpp-hint">Ce que tu sais créer, résoudre ou maîtriser au plus haut niveau.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('skills', this.value)"
              placeholder="Tes talents concrets et les compétences clés que tu développes…">${esc(m.skills)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">II · Valeurs piliers</label>
            <p class="dpp-hint">Les principes non-négociables qui arbitrent tes choix.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('values', this.value)"
              placeholder="Ex : Souveraineté, exigence, clarté, loyauté, constance…">${esc(m.values)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">III · Impact &amp; Contribution</label>
            <p class="dpp-hint">La trace utile et durable que tu veux laisser autour de toi.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('impact', this.value)"
              placeholder="Ce que tu apportes au monde, à ton entourage ou à ton marché…">${esc(m.impact)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <label class="dpp-folio-label">IV · Liberté &amp; Architecture de vie</label>
            <p class="dpp-hint">L’indépendance temporelle, géographique et financière visée.</p>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('freedom', this.value)"
              placeholder="À quoi ressemble ton cadre de vie idéal et autonome…">${esc(m.freedom)}</textarea>
          </div>
        </div>
      `;
    } else if (ch === 'ch4') {
      const goalsHtml = id.goals.length
        ? id.goals.map(g => `
            <div class="dpp-goal-row ${g.status === 'Incarné' ? 'is-done' : ''}">
              <span class="dpp-horizon-tag">${esc(g.horizon || '1 an')}</span>
              <strong class="dpp-goal-title">${esc(g.title)}</strong>
              <div class="dpp-goal-actions">
                <button type="button" class="dpp-status-pill ${g.status === 'Incarné' ? 'is-done' : ''}"
                  onclick="DevPersoPro.toggleGoal('${esc(g.id)}')">${esc(g.status || 'En construction')}</button>
                <button type="button" class="dpp-icon-del" onclick="DevPersoPro.deleteGoal('${esc(g.id)}')" title="Supprimer">×</button>
              </div>
            </div>
          `).join('')
        : '<div class="dpp-empty">Ajoute tes objectifs & idéaux alignés ci-dessus.</div>';

      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">CHAPITRE IV · TRAJECTOIRE &amp; HORIZONS</div>
          <h2 class="dpp-folio-title">Cap à 1 an · 3 ans · 5 ans &amp; Objectifs</h2>
          <p class="dpp-folio-quote">Relie ta profondeur intérieure à des paliers mesurables dans le temps.</p>
        </div>

        <div class="dpp-grid-3">
          <div class="dpp-folio-subcard">
            <span class="dpp-col-badge is-blue">HORIZON 1 AN</span>
            <label class="dpp-folio-label" style="margin-top:4px;">Cap à 12 mois</label>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('vision1y', this.value)"
              placeholder="Résultats concrets, stabilité et projets livrés dans 1 an…">${esc(m.vision1y)}</textarea>
          </div>
          <div class="dpp-folio-subcard is-featured">
            <span class="dpp-col-badge is-gold">HORIZON 3 ANS</span>
            <label class="dpp-folio-label" style="margin-top:4px;">Cap à 3 ans</label>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('vision3y', this.value)"
              placeholder="Positionnement, patrimoine, liberté et maîtrise dans 3 ans…">${esc(m.vision3y)}</textarea>
          </div>
          <div class="dpp-folio-subcard">
            <span class="dpp-col-badge">HORIZON 5 ANS</span>
            <label class="dpp-folio-label" style="margin-top:4px;">Cap à 5 ans</label>
            <textarea rows="4" class="dp-corp-input dpp-book-ta"
              oninput="DevPersoPro.setMissionField('vision5y', this.value)"
              placeholder="Envergure globale de ton œuvre et de ta vie à 5 ans…">${esc(m.vision5y)}</textarea>
          </div>
        </div>

        <div class="dpp-folio-block">
          <div class="dpp-panel-head-row">
            <label class="dpp-folio-label" style="margin:0;">Mes Objectifs &amp; Idéaux alignés (${id.goals.length})</label>
            <div class="dpp-goal-add-bar">
              <select id="dppGoalHorizon" class="dp-corp-select dpp-sm-select">
                <option value="90 jours">90 jours</option>
                <option value="1 an" selected>1 an</option>
                <option value="3 ans">3 ans</option>
                <option value="5 ans">5 ans</option>
              </select>
              <input type="text" id="dppGoalInput" class="dp-corp-input dpp-sm-input" placeholder="Ajouter un objectif concret…"
                onkeydown="if(event.key==='Enter') DevPersoPro.addGoal()">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addGoal()">Ajouter</button>
            </div>
          </div>
          <div class="dpp-goals-list">${goalsHtml}</div>
        </div>
      `;
    } else if (ch === 'ch5') {
      const chaptersHtml = bk.chapters.length
        ? bk.chapters.map((entry, idx) => `
            <article class="dpp-chronicle-card">
              <div class="dpp-chronicle-head">
                <div class="dpp-chronicle-meta">
                  <span class="dpp-chronicle-num">ÉPISODE ${String(bk.chapters.length - idx).padStart(2, '0')}</span>
                  <span class="dpp-chronicle-date">${esc(fmtDateShort(entry.date || todayIso()))}</span>
                </div>
                <button type="button" class="dpp-icon-del" onclick="DevPersoPro.deleteBookChapter('${esc(entry.id)}')" title="Supprimer">×</button>
              </div>
              <input type="text" class="dp-corp-input dpp-chronicle-title-inp" value="${esc(entry.title || '')}"
                oninput="DevPersoPro.updateBookChapter('${esc(entry.id)}','title',this.value)"
                placeholder="Titre de cette étape vécue…">
              <textarea rows="3" class="dp-corp-input dpp-book-ta"
                oninput="DevPersoPro.updateBookChapter('${esc(entry.id)}','body',this.value)"
                placeholder="Ce qui s’est passé, ce que j’ai compris, comment j’ai grandi…">${esc(entry.body || '')}</textarea>
            </article>
          `).join('')
        : '<div class="dpp-empty">Ajoute ton premier chapitre vécu ou une étape marquante de ton avancement ci-dessus.</div>';

      const decisionsHtml = m.decisions.length
        ? m.decisions.map(dec => `
            <div class="dpp-goal-row ${dec.status === 'Exécutée' ? 'is-done' : ''}">
              <span class="dpp-horizon-tag">${esc(fmtDateShort(dec.date || todayIso()))}</span>
              <strong class="dpp-goal-title">${esc(dec.title)}</strong>
              <div class="dpp-goal-actions">
                <button type="button" class="dpp-status-pill ${dec.status === 'Exécutée' ? 'is-done' : ''}"
                  onclick="DevPersoPro.cycleDecision('${esc(dec.id)}')">${esc(dec.status || 'À trancher')}</button>
                <button type="button" class="dpp-icon-del" onclick="DevPersoPro.deleteDecision('${esc(dec.id)}')" title="Supprimer">×</button>
              </div>
            </div>
          `).join('')
        : '<div class="dpp-empty">Aucune décision structurante encore consignée.</div>';

      folioHtml = `
        <div class="dpp-folio-head">
          <div class="dpp-folio-roman">CHAPITRE V · CHRONIQUE VIVANTE DE MON AVANCEMENT</div>
          <h2 class="dpp-folio-title">Les chapitres que j’écris &amp; mes décisions pivots</h2>
          <p class="dpp-folio-quote">Reviens ici à chaque étape importante : consigne une victoire, un déclic, un tournant ou une décision majeure qui marque ton évolution.</p>
        </div>

        <div class="dpp-folio-block is-featured">
          <label class="dpp-folio-label">Ajouter un nouveau chapitre / tournant vécu</label>
          <div class="dpp-add-stack">
            <div class="dpp-add-row">
              <input type="text" id="dppChapTitleInp" class="dp-corp-input dpp-sm-input" placeholder="Titre du chapitre ou de l’étape franchie…">
              <input type="date" id="dppChapDateInp" class="dp-corp-input dpp-date-inp" value="${todayIso()}">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addBookChapter()">+ Consigner</button>
            </div>
            <textarea id="dppChapBodyInp" rows="2" class="dp-corp-input dpp-book-ta"
              placeholder="Raconte brièvement ce passage, ce qu’il t’a appris et la force que tu en retiens…"></textarea>
          </div>
          <div class="dpp-chronicle-list">${chaptersHtml}</div>
        </div>

        <div class="dpp-folio-block">
          <div class="dpp-panel-head-row">
            <label class="dpp-folio-label" style="margin:0;">Décisions structurantes (${m.decisions.length})</label>
            <div class="dpp-goal-add-bar">
              <input type="text" id="dppDecisionInp" class="dp-corp-input dpp-sm-input" placeholder="Consigner une décision qui change ma trajectoire…"
                onkeydown="if(event.key==='Enter') DevPersoPro.addDecision()">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addDecision()">Ajouter</button>
            </div>
          </div>
          <div class="dpp-goals-list">${decisionsHtml}</div>
        </div>
      `;
    } else {
      // VUE LECTURE COMPLÈTE (MANUSCRIT CONTINU)
      const secBlock = (roman, title, text) => text && text.trim()
        ? `<div class="dpp-read-sec"><span class="dpp-folio-roman">${roman}</span><h3>${title}</h3><p>${esc(text).replace(/\n/g, '<br>')}</p></div>`
        : '';

      const chaptersRead = bk.chapters.length
        ? `<div class="dpp-read-sec"><span class="dpp-folio-roman">CHAPITRE V · CHRONIQUE D’AVANCEMENT</span><h3>Étapes consignées</h3>${bk.chapters.map(c => `<div class="dpp-read-ep"><strong>${esc(c.title)} <em>(${esc(fmtDateShort(c.date || todayIso()))})</em></strong><p>${esc(c.body || '').replace(/\n/g, '<br>')}</p></div>`).join('')}</div>`
        : '';

      const hasAnyRead = m.statement.trim() || bk.trialsForged.trim() || id.oldStory.trim() || id.newStory.trim() || m.skills.trim() || m.vision1y.trim() || m.vision3y.trim() || bk.chapters.length > 0;

      folioHtml = `
        <div class="dpp-read-manuscript">
          <div class="dpp-read-cover">
            <span class="dpp-folio-roman">MANUSCRIT PERSONNEL · MY REALITY</span>
            <h1>${esc(bk.title || 'Mon Histoire & Ma Direction')}</h1>
            ${bk.epigraph ? `<blockquote>« ${esc(bk.epigraph)} »</blockquote>` : ''}
          </div>
          ${!hasAnyRead ? '<div class="dpp-empty">Commence à remplir le Prologue ou les Chapitres I à V à gauche pour voir ton livre complet prendre vie ici.</div>' : ''}
          ${secBlock('PROLOGUE', 'Ma Mission & Direction', m.statement)}
          ${secBlock('CHAPITRE I · LE VÉCU', 'Ce que j’ai traversé & la force acquise', bk.trialsForged)}
          ${secBlock('CHAPITRE I · CLÔTURE', 'L’ancien scénario que je quitte', id.oldStory)}
          ${secBlock('CHAPITRE II · IDENTITÉ', 'Mon Histoire Réécrite', id.newStory)}
          ${secBlock('STANDARDS', 'Mes Standards Non-Négociables', id.standards)}
          ${secBlock('POSTURE', 'Ma Posture & Prise de Décision', id.posture)}
          ${secBlock('CONDUITE', 'Mon Comportement Quotidien', id.dailyConduct)}
          ${secBlock('CHAPITRE III · FONDATIONS', 'Forces & Compétences', m.skills)}
          ${secBlock('VALEURS', 'Mes Valeurs Piliers', m.values)}
          ${secBlock('IMPACT', 'Ma Contribution Recherchée', m.impact)}
          ${secBlock('LIBERTÉ', 'Mon Architecture de Vie', m.freedom)}
          ${secBlock('CHAPITRE IV · HORIZONS', 'Vision à 1 an', m.vision1y)}
          ${secBlock('VISION 3 ANS', 'Vision à 3 ans', m.vision3y)}
          ${secBlock('VISION 5 ANS', 'Vision à 5 ans', m.vision5y)}
          ${chaptersRead}
        </div>
      `;
    }

    return `
      ${renderFlowRibbon('book')}
      <div class="dpp-book-shell">
        <!-- SOMMAIRE / DOS DU LIVRE À GAUCHE (NAVIGATION CLAIRE SANS JAMAIS SE PERDRE) -->
        <aside class="dpp-book-spine" aria-label="Chapitres de Mon Livre Personnel">
          <div class="dpp-spine-crest">
            <span class="dpp-spine-kicker">MON LIVRE PERSONNEL</span>
            <strong class="dpp-spine-title">${esc(bk.title || 'Mon Histoire & Ma Direction')}</strong>
            <div class="dpp-spine-prog">
              <div class="dpp-spine-prog-bar"><span style="width:${Math.round((writtenCount / 6) * 100)}%"></span></div>
              <span>${writtenCount}/6 chapitres</span>
            </div>
          </div>

          <div class="dpp-spine-nav">
            ${chaptersMeta.map(item => `
              <button type="button" class="dpp-spine-item ${ch === item.id ? 'is-active' : ''}" onclick="DevPersoPro.setBookChapter('${item.id}')">
                <span class="dpp-spine-dot ${item.done ? 'is-filled' : ''}" aria-hidden="true"></span>
                <span class="dpp-spine-item-txt">
                  <span class="dpp-spine-roman">${item.roman}</span>
                  <strong>${item.title}</strong>
                  <em>${esc(item.sub)}</em>
                </span>
              </button>
            `).join('')}
          </div>

          <div class="dpp-spine-foot">
            <button type="button" class="dpp-spine-action ${ch === 'read' ? 'is-active' : ''}" onclick="DevPersoPro.setBookChapter('${ch === 'read' ? 'prologue' : 'read'}')">
              ${ch === 'read' ? '← Revenir en mode Édition' : 'Lire tout mon livre'}
            </button>
            <button type="button" class="dpp-spine-action is-subtle" onclick="DevPerso.openProgram('mission-vie-souveraine')">
              Parcours Mission 8 Niveaux →
            </button>
          </div>
        </aside>

        <!-- PAGE OUVERTE À DROITE -->
        <section class="dpp-book-folio">
          <div class="dpp-folio-scroll">
            ${folioHtml}
          </div>
          ${ch !== 'read' ? `
            <div class="dpp-folio-pager">
              ${prevId ? `<button type="button" class="dpp-pager-btn" onclick="DevPersoPro.setBookChapter('${prevId}')">← Chapitre précédent</button>` : '<span></span>'}
              <span class="dpp-pager-save">Sauvegarde locale automatique</span>
              ${nextId ? `<button type="button" class="dpp-pager-btn is-next" onclick="DevPersoPro.setBookChapter('${nextId}')">Chapitre suivant →</button>` : `<button type="button" class="dpp-pager-btn is-next" onclick="DevPersoPro.setBookChapter('read')">Lire mon livre →</button>`}
            </div>
          ` : ''}
        </section>
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // 02 · NUTRITION MENTALE QUOTIDIENNE (SANS CARNET D'INSPIRATION -> DÉPLACÉ DANS TO-DO)
  // ------------------------------------------------------------------------
  function renderNutrition(data, ps) {
    const nut = ps.nutrition;
    const activePrinciple = data.affirmation || '';

    const principlesHtml = nut.principles.length
      ? nut.principles.map(p => {
        const isPinned = activePrinciple.trim() === (p.text || '').trim();
        return `
            <div class="dpp-principle-row ${isPinned ? 'is-pinned' : ''}">
              <span class="dpp-principle-txt">${esc(p.text)}</span>
              <div class="dpp-row-btns">
                <button type="button" class="dpp-pin-btn ${isPinned ? 'is-pinned' : ''}"
                  onclick="DevPersoPro.pinPrinciple('${esc(p.id)}')" title="Définir comme principe directeur actif">
                  ${isPinned ? 'Actif ★' : 'Activer'}
                </button>
                <button type="button" class="dpp-icon-del" onclick="DevPersoPro.deletePrinciple('${esc(p.id)}')" title="Supprimer">×</button>
              </div>
            </div>
          `;
      }).join('')
      : '<div class="dpp-empty">Ajoute tes phrases d’ancrage et principes directeurs.</div>';

    const visualsHtml = nut.visuals.length
      ? nut.visuals.map(v => `
          <div class="dpp-visual-card">
            <div class="dpp-visual-img-wrap">
              <img src="${esc(v.src)}" alt="${esc(v.title || 'Visualisation')}" loading="lazy">
              <button type="button" class="dpp-vis-del" onclick="DevPersoPro.deleteVisual('${esc(v.id)}')" title="Supprimer">×</button>
            </div>
            <div class="dpp-visual-meta">
              <strong>${esc(v.title || 'Objectif visuel')}</strong>
              ${v.goal ? `<span>${esc(v.goal)}</span>` : ''}
            </div>
          </div>
        `).join('')
      : '<div class="dpp-empty dpp-vis-empty">Ajoute des images de tes objectifs, standards ou idéaux (fichier local ou lien) pour nourrir ta visualisation stratégique.</div>';

    return `
      ${renderFlowRibbon('nutrition')}
      <div class="dp-corp-section-head">
        <div>
          <h2 class="dp-corp-h2">02 · Nutrition Mentale Quotidienne <span class="dpp-sub-tag">Focus &amp; Reprogrammation</span></h2>
          <p class="dp-corp-desc">Nourris continuellement ton esprit jour après jour de mots, principes directeurs et visualisations en phase avec tes objectifs.</p>
        </div>
        <div class="dpp-golden-rule">
          <span class="dpp-gr-kicker">RÈGLE D’OR</span>
          <strong>Focalise-toi sur ce que tu veux · Ignore ce que tu ne veux pas.</strong>
        </div>
      </div>

      <section class="dp-corp-panel dpp-active-principle-bar">
        <label class="dp-corp-label" for="dppActivePrincipleInp">Principe directeur actif du jour</label>
        <input type="text" id="dppActivePrincipleInp" class="dp-corp-input is-statement"
          value="${esc(activePrinciple)}"
          oninput="DevPerso.setAffirmation(this.value)"
          placeholder="La phrase directrice qui oriente tes décisions aujourd’hui…">
      </section>

      <div class="dpp-grid-2">
        <section class="dp-corp-panel dpp-sub-panel">
          <div class="dpp-col-head">
            <span class="dpp-col-badge is-gold">MOTS &amp; PRINCIPES</span>
            <h3>Bibliothèque de principes directeurs</h3>
            <p>Active un principe pour le placer en tête de ta journée.</p>
          </div>
          <div class="dpp-add-row">
            <input type="text" id="dppPrincipleInp" class="dp-corp-input dpp-sm-input"
              placeholder="Ajouter un mot-clé, un standard ou un principe directeur…"
              onkeydown="if(event.key==='Enter') DevPersoPro.addPrinciple()">
            <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addPrinciple()">Ajouter</button>
          </div>
          <div class="dpp-item-list">${principlesHtml}</div>
        </section>

        <section class="dp-corp-panel dpp-sub-panel">
          <div class="dpp-col-head">
            <span class="dpp-col-badge">VISUALISATION STRATÉGIQUE</span>
            <h3>Tableau d’images &amp; d’idéaux</h3>
            <p>Importe une image locale (compressée automatiquement) ou colle une URL pour ancrer visuellement tes objectifs.</p>
          </div>
          <div class="dpp-vis-form">
            <div class="dpp-add-row">
              <input type="text" id="dppVisTitle" class="dp-corp-input dpp-sm-input" placeholder="Titre (ex : Bureau minimaliste, Liberté…)">
              <input type="text" id="dppVisGoal" class="dp-corp-input dpp-sm-input" placeholder="Objectif relié (optionnel)">
            </div>
            <div class="dpp-add-row">
              <input type="text" id="dppVisUrl" class="dp-corp-input dpp-sm-input" placeholder="URL d’image (https://...) ou bouton Image →">
              <label class="dpp-file-btn" title="Importer une image depuis ton PC/téléphone">
                <span>+ Image</span>
                <input type="file" accept="image/*" style="display:none;" onchange="DevPersoPro.uploadVisualFile(this)">
              </label>
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addVisualUrl()">Ajouter</button>
            </div>
          </div>
          <div class="dpp-visuals-grid">${visualsHtml}</div>
        </section>
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // 03 · PROGRAMMES & PROTOCOLES GUIDÉS (12 PROGRAMMES + 250 QUESTIONS)
  // ------------------------------------------------------------------------
  function renderProgramsHub(data, proto1j) {
    const agg = collectAllProgramsAndQuestions(data, proto1j);
    const pctGlobal = agg.totalQ ? Math.round((agg.filledQ / agg.totalQ) * 100) : 0;

    const progCardsHtml = agg.programs.map(p => {
      const pct = p.total ? Math.round((p.filled / p.total) * 100) : 0;
      return `
        <button type="button" class="dpp-prog-card" onclick="DevPerso.openProgram('${esc(p.id)}')">
          <div class="dpp-prog-top">
            <span class="dpp-prog-code">${esc(p.code)}</span>
            <span class="dpp-prog-stat">${p.filled}/${p.total} réponses</span>
          </div>
          <strong class="dpp-prog-title">${esc(p.title)}</strong>
          <span class="dpp-prog-badge">${esc(p.badge)}</span>
          <div class="dpp-prog-bar"><span style="width:${pct}%"></span></div>
        </button>
      `;
    }).join('');

    const qNorm = normSearch(ui.qSearch);
    const filteredQs = agg.questions.filter(q => {
      if (ui.qProgramFilter !== 'all' && q.programId !== ui.qProgramFilter) return false;
      const hasVal = q.value.trim().length > 0;
      if (ui.qStatusFilter === 'answered' && !hasVal) return false;
      if (ui.qStatusFilter === 'unanswered' && hasVal) return false;
      if (qNorm) {
        const hay = normSearch(`${q.programTitle} ${q.pillar} ${q.label} ${q.hint} ${q.value}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });

    const visibleQs = filteredQs.slice(0, ui.qLimit);
    const remaining = Math.max(0, filteredQs.length - visibleQs.length);

    const qsHtml = visibleQs.length
      ? visibleQs.map(q => `
          <div class="dpp-q-card ${q.value.trim() ? 'is-answered' : ''}">
            <div class="dpp-q-head">
              <div class="dpp-q-tags">
                <span class="dpp-q-prog">${esc(q.programTitle)}</span>
                <span class="dpp-q-pillar">${esc(q.pillar)}</span>
              </div>
              <button type="button" class="dpp-q-open-btn" onclick="DevPerso.openProgram('${esc(q.programId)}')">Ouvrir le module →</button>
            </div>
            <div class="dpp-q-label">${esc(q.label)}</div>
            ${q.hint ? `<div class="dpp-q-hint">${esc(q.hint)}</div>` : ''}
            <textarea class="dp-corp-input dpp-q-ta" rows="2"
              placeholder="Écris ou mets à jour ta réponse (synchronisée directement avec le programme)…"
              oninput="DevPersoPro.setUnifiedAnswer('${esc(q.storeKey)}','${esc(q.qId)}',this.value)">${esc(q.value)}</textarea>
          </div>
        `).join('')
      : '<div class="dpp-empty">Aucune question ne correspond à ta recherche actuelle.</div>';

    return `
      ${renderFlowRibbon('programs')}
      <div class="dp-corp-section-head">
        <div>
          <h2 class="dp-corp-h2">03 · Programmes &amp; Protocoles Guidés <span class="dpp-sub-tag">Parcours Complet</span></h2>
          <p class="dp-corp-desc">L’intégralité de tes 12 formations, du Protocole 1 Jour Audio et de toutes leurs ${agg.totalQ} questions guidées — sans en oublier une seule.</p>
        </div>
        <div class="dp-corp-metrics">
          <div class="dp-corp-metric"><span>Programmes</span><strong>${agg.programs.length}</strong></div>
          <div class="dp-corp-metric-sep"></div>
          <div class="dp-corp-metric"><span>Questions répondues</span><strong id="dppUnifiedCount">${agg.filledQ} / ${agg.totalQ} (${pctGlobal}%)</strong></div>
        </div>
      </div>

      <section class="dp-corp-panel dpp-sub-panel">
        <div class="dpp-panel-head-row">
          <div>
            <h3>Bibliothèque des 12 Programmes &amp; Protocoles</h3>
            <p class="dpp-hint">Clique sur un module pour ouvrir son cours complet, son audio studio ou son parcours guidé.</p>
          </div>
        </div>
        <div class="dpp-progs-grid">${progCardsHtml}</div>
      </section>

      <section class="dp-corp-panel dpp-sub-panel">
        <div class="dpp-panel-head-row">
          <div>
            <h3>Moteur « Question → Clarté » (${filteredQs.length} / ${agg.totalQ} questions)</h3>
            <p class="dpp-hint">Cherche un blocage, un thème ou retrouve instantanément toutes tes réponses passées dans tous les protocoles.</p>
          </div>
        </div>

        <div class="dpp-q-controls">
          <input type="search" id="dppQSearchInp" class="dp-corp-input dpp-sm-input"
            value="${esc(ui.qSearch)}"
            oninput="DevPersoPro.setQSearch(this.value)"
            placeholder="Rechercher une question, un thème (peur, temps, identité, blocage…) ou une de tes réponses…">
          <select class="dp-corp-select dpp-sm-select" onchange="DevPersoPro.setQProgram(this.value)">
            <option value="all" ${ui.qProgramFilter === 'all' ? 'selected' : ''}>Tous les programmes (${agg.totalQ})</option>
            ${agg.programs.map(p => `
              <option value="${esc(p.id)}" ${ui.qProgramFilter === p.id ? 'selected' : ''}>${esc(p.code)} · ${esc(p.title)} (${p.filled}/${p.total})</option>
            `).join('')}
          </select>
          <div class="dpp-mini-filters">
            ${[
        ['all', 'Toutes'],
        ['answered', `Répondues (${agg.filledQ})`],
        ['unanswered', 'À répondre']
      ].map(([k, lbl]) => `
              <button type="button" class="dpp-mf-btn ${ui.qStatusFilter === k ? 'is-active' : ''}"
                onclick="DevPersoPro.setQStatus('${k}')">${lbl}</button>
            `).join('')}
          </div>
        </div>

        <div class="dpp-q-list">${qsHtml}</div>

        ${remaining > 0 ? `
          <div class="dpp-load-more-wrap">
            <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.loadMoreQuestions()">
              Afficher plus de questions (+${Math.min(40, remaining)} sur ${remaining} restantes)
            </button>
          </div>
        ` : ''}
      </section>
    `;
  }

  // ------------------------------------------------------------------------
  // LUCIDITÉ · DIAGNOSTIC & DÉCONSTRUCTION (CATÉGORIE DÉDIÉE APRÈS ROUE & LECTURES)
  // ------------------------------------------------------------------------
  function renderLucidityStandalone(data, saveFn, renderFn, proto1j) {
    _ctx = { data, save: saveFn, render: renderFn, proto1j };
    const ps = ensureProStudio(data);
    const d = ps.diagnostic;
    const total = d.conditionings.length + d.fears.length + d.patterns.length;
    const done =
      d.conditionings.filter(x => x.mastered).length +
      d.fears.filter(x => x.mastered).length +
      d.patterns.filter(x => x.mastered).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    function renderList(bucket, items, meta1Label, meta1Key, meta2Label, meta2Key, doneLabel, activeLabel) {
      if (!items.length) return '<div class="dpp-empty">Aucun élément enregistré. Ajoute ton premier point ci-dessus.</div>';
      return items.map(it => `
        <div class="dpp-diag-item ${it.mastered ? 'is-mastered' : ''}">
          <div class="dpp-diag-item-head">
            <button type="button" class="dpp-status-pill ${it.mastered ? 'is-done' : ''}"
              onclick="DevPersoPro.toggleDiag('${bucket}','${esc(it.id)}')">
              ${it.mastered ? doneLabel : activeLabel}
            </button>
            <strong class="dpp-diag-title">${esc(it.title)}</strong>
            <button type="button" class="dpp-icon-del" onclick="DevPersoPro.deleteDiag('${bucket}','${esc(it.id)}')" title="Supprimer">×</button>
          </div>
          <div class="dpp-diag-fields">
            <label class="dpp-mini-field">
              <span>${meta1Label}</span>
              <input type="text" class="dp-corp-input dpp-sm-input" value="${esc(it[meta1Key] || '')}"
                oninput="DevPersoPro.updateDiagField('${bucket}','${esc(it.id)}','${meta1Key}',this.value)">
            </label>
            <label class="dpp-mini-field">
              <span>${meta2Label}</span>
              <input type="text" class="dp-corp-input dpp-sm-input" value="${esc(it[meta2Key] || '')}"
                oninput="DevPersoPro.updateDiagField('${bucket}','${esc(it.id)}','${meta2Key}',this.value)">
            </label>
          </div>
        </div>
      `).join('');
    }

    return `
      <div class="dp-corp-section-head">
        <div>
          <h2 class="dp-corp-h2">Lucidité · Diagnostic &amp; Déconstruction <span class="dpp-sub-tag">Déblocage</span></h2>
          <p class="dp-corp-desc">Identifier sans filtre ce qui freine ta trajectoire — conditionnements, peurs et schémas répétitifs — pour les remplacer par des règles d’action.</p>
        </div>
        <div class="dp-corp-metrics">
          <div class="dp-corp-metric"><span>Points identifiés</span><strong>${total}</strong></div>
          <div class="dp-corp-metric-sep"></div>
          <div class="dp-corp-metric"><span>Maîtrisés</span><strong>${done} (${pct}%)</strong></div>
        </div>
      </div>

      <div class="dpp-grid-3">
        <section class="dp-corp-panel dpp-col-card">
          <div class="dpp-col-head">
            <span class="dpp-col-badge">A · CONDITIONNEMENTS</span>
            <h3>Habitudes à stopper</h3>
            <p>Repère le déclencheur exact et définis l’habitude de remplacement.</p>
          </div>
          <div class="dpp-add-stack">
            <input type="text" id="dppAddCondTitle" class="dp-corp-input dpp-sm-input" placeholder="Habitude / conditionnement à stopper…">
            <input type="text" id="dppAddCondA" class="dp-corp-input dpp-sm-input" placeholder="Déclencheur (quand ça arrive)…">
            <div class="dpp-add-row">
              <input type="text" id="dppAddCondB" class="dp-corp-input dpp-sm-input" placeholder="Habitude de remplacement…"
                onkeydown="if(event.key==='Enter') DevPersoPro.addDiag('conditionings')">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addDiag('conditionings')">+</button>
            </div>
          </div>
          <div class="dpp-item-list">
            ${renderList('conditionings', d.conditionings, 'Déclencheur', 'trigger', 'Remplacement', 'replacement', 'Maîtrisé ✓', 'À stopper')}
          </div>
        </section>

        <section class="dp-corp-panel dpp-col-card">
          <div class="dpp-col-head">
            <span class="dpp-col-badge is-amber">B · PEURS PRINCIPALES</span>
            <h3>Peurs à dépasser</h3>
            <p>Mesure le coût réel de l’inaction et pose l’action concrète de dépassement.</p>
          </div>
          <div class="dpp-add-stack">
            <input type="text" id="dppAddFearTitle" class="dp-corp-input dpp-sm-input" placeholder="Peur principale identifiée…">
            <input type="text" id="dppAddFearA" class="dp-corp-input dpp-sm-input" placeholder="Coût si je laisse cette peur décider…">
            <div class="dpp-add-row">
              <input type="text" id="dppAddFearB" class="dp-corp-input dpp-sm-input" placeholder="Action de dépassement concrète…"
                onkeydown="if(event.key==='Enter') DevPersoPro.addDiag('fears')">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addDiag('fears')">+</button>
            </div>
          </div>
          <div class="dpp-item-list">
            ${renderList('fears', d.fears, 'Coût de l’inaction', 'cost', 'Action de dépassement', 'action', 'Dépassée ✓', 'À affronter')}
          </div>
        </section>

        <section class="dp-corp-panel dpp-col-card">
          <div class="dpp-col-head">
            <span class="dpp-col-badge is-blue">C · SCHÉMAS RÉPÉTITIFS</span>
            <h3>Blocages &amp; boucles</h3>
            <p>Note ce qui revient en boucle, le signal d’alerte et ta règle de rupture.</p>
          </div>
          <div class="dpp-add-stack">
            <input type="text" id="dppAddPatTitle" class="dp-corp-input dpp-sm-input" placeholder="Blocage ou schéma qui se répète…">
            <input type="text" id="dppAddPatA" class="dp-corp-input dpp-sm-input" placeholder="Signal d’alerte précoce…">
            <div class="dpp-add-row">
              <input type="text" id="dppAddPatB" class="dp-corp-input dpp-sm-input" placeholder="Règle de rupture immédiate…"
                onkeydown="if(event.key==='Enter') DevPersoPro.addDiag('patterns')">
              <button type="button" class="dp-corp-btn-primary dpp-sm-btn" onclick="DevPersoPro.addDiag('patterns')">+</button>
            </div>
          </div>
          <div class="dpp-item-list">
            ${renderList('patterns', d.patterns, 'Signal d’alerte', 'signal', 'Règle de rupture', 'rule', 'Brisé ✓', 'Actif')}
          </div>
        </section>
      </div>
    `;
  }

  function renderSection(tabId, data, saveFn, renderFn, proto1j) {
    _ctx = { data, save: saveFn, render: renderFn, proto1j };
    const ps = ensureProStudio(data);
    const active = VALID_SUBTABS.includes(tabId) ? tabId : ui.activeSubTab;
    if (active === 'nutrition') return renderNutrition(data, ps);
    if (active === 'programs')  return renderProgramsHub(data, proto1j);
    return renderPersonalBook(ps);
  }

  function renderDiagnosticHub(data, saveFn, renderFn, proto1j) {
    return renderSection(ui.activeSubTab, data, saveFn, renderFn, proto1j);
  }

  function setSubTab(subId, skipRender) {
    if (subId === 'identity' || subId === 'mission') subId = 'book';
    const next = VALID_SUBTABS.includes(subId) ? subId : 'book';
    ui.activeSubTab = next;
    try { if (global.localStorage) global.localStorage.setItem(SUBTAB_KEY, next); } catch (e) { }
    if (!skipRender && typeof _ctx.render === 'function') _ctx.render();
  }

  function setBookChapter(chId) {
    const next = VALID_CHAPTERS.includes(chId) ? chId : 'prologue';
    ui.activeChapter = next;
    try { if (global.localStorage) global.localStorage.setItem(CHAPTER_KEY, next); } catch (e) {}
    if (typeof _ctx.render === 'function') _ctx.render();
  }

  function persist(rerender) {
    if (typeof _ctx.save === 'function') _ctx.save();
    if (rerender && typeof _ctx.render === 'function') _ctx.render();
  }

  global.DevPersoPro = {
    ensureProStudio,
    getTabBadges,
    renderLucidityStandalone,
    renderSection,
    renderDiagnosticHub,
    setSubTab,
    setBookChapter,
    getActiveSubTab: () => ui.activeSubTab,
    getActiveChapter: () => ui.activeChapter,
    collectAllProgramsAndQuestions,

    // Lucidité
    addDiag(bucket) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const map = {
        conditionings: { t: 'dppAddCondTitle', a: 'dppAddCondA', b: 'dppAddCondB', ka: 'trigger', kb: 'replacement', p: 'cond' },
        fears: { t: 'dppAddFearTitle', a: 'dppAddFearA', b: 'dppAddFearB', ka: 'cost', kb: 'action', p: 'fear' },
        patterns: { t: 'dppAddPatTitle', a: 'dppAddPatA', b: 'dppAddPatB', ka: 'signal', kb: 'rule', p: 'pat' }
      };
      const cfg = map[bucket];
      if (!cfg) return;
      const tEl = document.getElementById(cfg.t);
      const aEl = document.getElementById(cfg.a);
      const bEl = document.getElementById(cfg.b);
      const title = tEl ? tEl.value.trim() : '';
      if (!title) return;
      const item = { id: uid(cfg.p), title, mastered: false };
      item[cfg.ka] = aEl ? aEl.value.trim() : '';
      item[cfg.kb] = bEl ? bEl.value.trim() : '';
      ps.diagnostic[bucket].unshift(item);
      persist(true);
    },
    toggleDiag(bucket, id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const it = (ps.diagnostic[bucket] || []).find(x => x.id === id);
      if (!it) return;
      it.mastered = !it.mastered;
      persist(true);
    },
    updateDiagField(bucket, id, field, val) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const it = (ps.diagnostic[bucket] || []).find(x => x.id === id);
      if (!it) return;
      it[field] = String(val || '');
      persist(false);
    },
    deleteDiag(bucket, id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.diagnostic[bucket] = (ps.diagnostic[bucket] || []).filter(x => x.id !== id);
      persist(true);
    },

    // Mon Livre Personnel (Identité + Mission & Cap + Chapitres vécus)
    setBookField(field, val) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.book[field] = String(val || '');
      persist(false);
    },
    setIdentityField(field, val) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.identity[field] = String(val || '');
      persist(false);
    },
    setMissionField(field, val) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.mission[field] = String(val || '');
      persist(false);
    },
    addBookChapter() {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const tEl = document.getElementById('dppChapTitleInp');
      const dEl = document.getElementById('dppChapDateInp');
      const bEl = document.getElementById('dppChapBodyInp');
      const title = tEl ? tEl.value.trim() : '';
      const body = bEl ? bEl.value.trim() : '';
      if (!title && !body) return;
      ps.book.chapters.unshift({
        id: uid('chap'),
        title: title || 'Nouvelle étape de mon histoire',
        date: (dEl && dEl.value) || todayIso(),
        body
      });
      persist(true);
    },
    updateBookChapter(id, field, val) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const c = ps.book.chapters.find(x => x.id === id);
      if (!c) return;
      c[field] = String(val || '');
      persist(false);
    },
    deleteBookChapter(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.book.chapters = ps.book.chapters.filter(x => x.id !== id);
      persist(true);
    },
    addGoal() {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const inp = document.getElementById('dppGoalInput');
      const hor = document.getElementById('dppGoalHorizon');
      const title = inp ? inp.value.trim() : '';
      if (!title) return;
      ps.identity.goals.unshift({ id: uid('goal'), title, horizon: hor ? hor.value : '1 an', status: 'En construction' });
      persist(true);
    },
    toggleGoal(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const g = ps.identity.goals.find(x => x.id === id);
      if (!g) return;
      g.status = g.status === 'Incarné' ? 'En construction' : 'Incarné';
      persist(true);
    },
    deleteGoal(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.identity.goals = ps.identity.goals.filter(x => x.id !== id);
      persist(true);
    },
    addDecision() {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const inp = document.getElementById('dppDecisionInp');
      const title = inp ? inp.value.trim() : '';
      if (!title) return;
      ps.mission.decisions.unshift({ id: uid('dec'), title, date: todayIso(), status: 'À trancher' });
      persist(true);
    },
    cycleDecision(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const dec = ps.mission.decisions.find(x => x.id === id);
      if (!dec) return;
      const order = ['À trancher', 'Décidée', 'Exécutée'];
      dec.status = order[(order.indexOf(dec.status) + 1) % order.length];
      persist(true);
    },
    deleteDecision(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.mission.decisions = ps.mission.decisions.filter(x => x.id !== id);
      persist(true);
    },

    // Nutrition Mentale
    addPrinciple() {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const inp = document.getElementById('dppPrincipleInp');
      const text = inp ? inp.value.trim() : '';
      if (!text) return;
      ps.nutrition.principles.unshift({ id: uid('pr'), text });
      persist(true);
    },
    pinPrinciple(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const p = ps.nutrition.principles.find(x => x.id === id);
      if (!p) return;
      _ctx.data.affirmation = p.text;
      persist(true);
    },
    deletePrinciple(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.nutrition.principles = ps.nutrition.principles.filter(x => x.id !== id);
      persist(true);
    },
    addVisualUrl() {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      const urlEl = document.getElementById('dppVisUrl');
      const titleEl = document.getElementById('dppVisTitle');
      const goalEl = document.getElementById('dppVisGoal');
      const src = urlEl ? urlEl.value.trim() : '';
      if (!src) return;
      ps.nutrition.visuals.unshift({
        id: uid('vis'),
        src,
        title: (titleEl && titleEl.value.trim()) || 'Visualisation stratégique',
        goal: (goalEl && goalEl.value.trim()) || ''
      });
      persist(true);
    },
    uploadVisualFile(inputEl) {
      if (!_ctx.data || !inputEl || !inputEl.files || !inputEl.files[0]) return;
      const file = inputEl.files[0];
      const titleEl = document.getElementById('dppVisTitle');
      const goalEl = document.getElementById('dppVisGoal');
      const fallbackTitle = (titleEl && titleEl.value.trim()) || file.name.replace(/\.[^.]+$/, '');
      const goalTxt = (goalEl && goalEl.value.trim()) || '';

      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 640;
          let w = img.width || maxDim;
          let h = img.height || maxDim;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          const ps = ensureProStudio(_ctx.data);
          ps.nutrition.visuals.unshift({ id: uid('vis'), src: dataUrl, title: fallbackTitle, goal: goalTxt });
          persist(true);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    },
    deleteVisual(id) {
      if (!_ctx.data) return;
      const ps = ensureProStudio(_ctx.data);
      ps.nutrition.visuals = ps.nutrition.visuals.filter(x => x.id !== id);
      persist(true);
    },

    // Programmes & Moteur Question -> Clarté
    setQSearch(val) {
      ui.qSearch = String(val || '');
      ui.qLimit = 30;
      if (typeof _ctx.render === 'function') {
        _ctx.render();
        const el = document.getElementById('dppQSearchInp');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }
    },
    setQProgram(progId) {
      ui.qProgramFilter = progId || 'all';
      ui.qLimit = 30;
      if (typeof _ctx.render === 'function') _ctx.render();
    },
    setQStatus(status) {
      ui.qStatusFilter = status || 'all';
      ui.qLimit = 30;
      if (typeof _ctx.render === 'function') _ctx.render();
    },
    loadMoreQuestions() {
      ui.qLimit += 40;
      if (typeof _ctx.render === 'function') _ctx.render();
    },
    setUnifiedAnswer(storeKey, qId, val) {
      if (!_ctx.data) return;
      if (storeKey === '__mission__') {
        writeMissionAnswer(qId, val);
      } else {
        if (!_ctx.data[storeKey] || typeof _ctx.data[storeKey] !== 'object') _ctx.data[storeKey] = {};
        _ctx.data[storeKey][qId] = String(val || '');
        persist(false);
      }
      const agg = collectAllProgramsAndQuestions(_ctx.data, _ctx.proto1j);
      const pct = agg.totalQ ? Math.round((agg.filledQ / agg.totalQ) * 100) : 0;
      const cntEl = document.getElementById('dppUnifiedCount');
      if (cntEl) cntEl.textContent = `${agg.filledQ} / ${agg.totalQ} (${pct}%)`;
    }
  };
})(window);
