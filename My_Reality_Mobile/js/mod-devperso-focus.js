// ==========================================================================
// MODULES 07 & 08 — DÉVELOPPEMENT PRO COMPLET (PARITÉ PC) + FOCUS DEEP WORK
// 07 · Dév. Pro (5 sous-onglets compacts) :
//      1) Roue 10 Piliers (Radar SVG coloré + diagnostic + sliders)
//      2) Cap Mental & Gratitudes (Affirmation, 3 Gratitudes, Leçon, Journal)
//      3) Lectures & Compétences (Livres, Formations, progression, notes clés)
//      4) Protocole 1 Jour (« Changer de Vie en 1 Journée » · 5 blocs sauvés)
//      5) 10 Formations & Guide de Recadrage Mental (fiches + exercices sauvés)
// 08 · Focus Deep Work : Chrono SVG Bugatti Chiron, liaison Victoires/To-Do,
//      croissance botanique 5 stades, compteur distractions, carillon & 7 jours
// ==========================================================================
(function (global) {
  'use strict';

  const REFLECTION_PROMPTS = [
    'Quelle action unique aurait le plus fort levier sur les 7 prochains jours ?',
    'Où ai-je laissé mon attention se fragmenter aujourd’hui, et comment verrouiller ce point ?',
    'Quel système simple puis-je automatiser ou supprimer pour gagner en clarté ?',
    'Quelle décision difficile suis-je en train de repousser ?',
    'Qu’est-ce qui m’a donné le plus d’énergie calme cette semaine ?',
    'Si je ne gardais que 2 projets majeurs ce trimestre, lesquels survivraient ?',
    'Mon emploi du temps d’aujourd’hui reflète-t-il vraiment mes 3 piliers prioritaires ?',
    'Quelle norme personnelle mérite d’être élevée d’un cran dès demain matin ?'
  ];

  // Les 5 blocs réels du protocole PC « Changer de Vie en 1 Journée »
  const PROTOCOL_1DAY_BLOCKS = [
    {
      id: 'b1',
      title: 'Bloc 1 · Lucide face au statu quo',
      color: '#ef4444',
      questions: [
        { id: 'b1_q1', label: '1. Quelle est cette douleur de fond persistante que tu as appris à tolérer ?' },
        { id: 'b1_q2', label: '2. Si quelqu’un observait tes actions cette semaine sans écouter tes paroles, que conclurait-il ?' },
        { id: 'b1_q3', label: '3. Qu’est-ce que tu te dis depuis un an que tu ferais sans l’avoir commencé ?' },
        { id: 'b1_q4', label: '4. Si rien ne change dans 5 ans, décris une journée ordinaire : ce que tu fais et ressens.' }
      ]
    },
    {
      id: 'b2',
      title: 'Bloc 2 · Identité cible à 3 ans',
      color: '#0066ff',
      questions: [
        { id: 'b2_q1', label: '1. À quoi ressemble la personne que tu veux ÊTRE dans 3 ans ?' },
        { id: 'b2_q2', label: '2. Quelle est la différence principale entre cette personne et toi aujourd’hui ?' },
        { id: 'b2_q3', label: '3. Quelle croyance rendrait cette nouvelle vie naturelle plutôt que forcée ?' }
      ]
    },
    {
      id: 'b3',
      title: 'Bloc 3 · Action de rupture immédiate',
      color: '#ff5f00',
      questions: [
        { id: 'b3_q1', label: 'Quelle action repoussée depuis longtemps cette nouvelle identité ferait-elle AUJOURD’HUI ?' }
      ]
    },
    {
      id: 'b4',
      title: 'Bloc 4 · Anti-Vision & Vision',
      color: '#8b5cf6',
      questions: [
        { id: 'b4_q1', label: '1. Quelle est la vraie raison qui t’avait gardé bloqué jusqu’ici ?' },
        { id: 'b4_q2', label: '2. Ton Anti-Vision (1 phrase) : ce que tu refuses de laisser ta vie devenir.' },
        { id: 'b4_q3', label: '3. Ta Vision (1 phrase) : ce que tu es en train de construire.' }
      ]
    },
    {
      id: 'b5',
      title: 'Bloc 5 · Feuille de route 3A → Demain',
      color: '#10b981',
      questions: [
        { id: 'b5_q1', label: '1. Vision à 3 ans (cap clair et concret)' },
        { id: 'b5_q2', label: '2. Objectif mesurable à 3 mois' },
        { id: 'b5_q3', label: '3. Ce qui doit être vrai dans 30 jours' },
        { id: 'b5_q4', label: '4. 1 à 3 actions concrètes pour DEMAIN matin' }
      ]
    }
  ];

  // Les 10 formations & guide de recadrage du PC réunis en fiches interactives
  const PC_COURSES = [
    {
      id: 'guide-recadrage-113',
      tag: 'GUIDE',
      color: '#38bdf8',
      title: 'Guide d’Aide & Recadrage Mental',
      summary: 'Basculer immédiatement d’un état de blocage ou de doute vers une lucidité calme et orientée action.',
      principles: [
        'Séparer les faits bruts de l’histoire émotionnelle ajoutée par le mental.',
        'Remplacer « pourquoi moi ? » par « quel levier puis-je activer dans les 10 prochaines minutes ? ».',
        'Réduire l’horizon à la plus petite action irréversible possible.'
      ],
      prompt: 'Quelle situation mérite aujourd’hui un recadrage factuel en 2 phrases ?'
    },
    {
      id: 'formation-organisation-personnelle',
      tag: 'SYSTÈME',
      color: '#0066ff',
      title: 'Organisation Personnelle : Maîtriser sa Vie',
      summary: 'Passer du mode réactif subi au mode intentionnel grâce à une architecture de capture, revue et exécution.',
      principles: [
        'Sortir 100 % des boucles ouvertes de sa tête vers un système fiable (To-Do + Agenda).',
        'Préparer la journée la veille : un cerveau qui planifie le matin perd son meilleur pic cognitif.',
        'Protéger une revue hebdomadaire non négociable.'
      ],
      prompt: 'Quelle habitude d’organisation supprime le plus de chaos dans ta semaine ?'
    },
    {
      id: 'formation-maitrise-temps',
      tag: 'TEMPS',
      color: '#ff5f00',
      title: 'Maîtrise du Temps : Séparer Majeur et Mineur',
      summary: 'Protéger son temps sur les 20 % d’actions à impact majeur et dire non sans culpabilité au bruit mineur.',
      principles: [
        'Ne jamais passer un temps majeur sur des choses mineures.',
        'Bloquer les créneaux critiques dans l’Agenda avant d’accepter les sollicitations externes.',
        'Regrouper les tâches administratives en un bloc court dédié.'
      ],
      prompt: 'Quelles sont tes 2 activités MAJEURES à sanctuariser cette semaine ?'
    },
    {
      id: 'formation-valeur-liberte',
      tag: 'VALEUR',
      color: '#f59e0b',
      title: 'Valeur Personnelle, Objectifs & Liberté',
      summary: 'Augmenter sa valeur apportée au marché par la compétence rare, la fiabilité et la discipline financière.',
      principles: [
        'On est rémunéré à la hauteur de la valeur apportée, pas simplement au temps passé.',
        'Travailler plus fort sur soi-même que sur son travail.',
        'Mesurer précisément ses résultats et capitaliser chaque expérience.'
      ],
      prompt: 'Quelle compétence rare peux-tu renforcer de 30 min par jour ce mois-ci ?'
    },
    {
      id: 'formation-maitrise-emotionnelle',
      tag: 'CALME',
      color: '#14b8a6',
      title: 'Maîtrise Émotionnelle & Lâcher-Prise',
      summary: 'Couper la corde qui retient la montgolfière : observer les émotions sans s’y identifier.',
      principles: [
        'Une émotion dure 90 secondes physiologiquement ; le reste est entretenu par la rumination.',
        'Respiration lente + posture droite + écriture froide rétablissent le contrôle.',
        'Choisir sa réponse dans l’espace entre le stimulus et la réaction.'
      ],
      prompt: 'Quel « rocher » inutile acceptes-tu de lâcher dès aujourd’hui ?'
    },
    {
      id: 'formation-concentration-productivite',
      tag: 'FOCUS',
      color: '#6366f1',
      title: 'Concentration Profonde & Vitesse d’Exécution',
      summary: 'Les 7 leviers concrets pour multiplier sa profondeur de travail et éliminer la fragmentation.',
      principles: [
        'Une seule tâche visible, zéro onglet superflu, téléphone hors de vue.',
        'Travailler par blocs ultradiens de 45 à 90 minutes avec vraie coupure ensuite.',
        'Définir le livrable précis AVANT de lancer le chronomètre.'
      ],
      prompt: 'Quelle distraction principale vas-tu verrouiller pour ton prochain bloc Focus ?'
    },
    {
      id: 'formation-disciplines-saisons',
      tag: 'DISCIPLINE',
      color: '#10b981',
      title: 'Petites Disciplines & Saisons de la Vie',
      summary: 'L’effet cumulé des micro-disciplines quotidiennes à travers les hivers, printemps, étés et automnes.',
      principles: [
        'Ce qui est facile à faire est aussi facile à ne pas faire : l’écart se creuse sur 12 mois.',
        'En hiver, renforcer ses fondations ; au printemps, planter massivement.',
        'Chaque action quotidienne est un vote pour ton identité future.'
      ],
      prompt: 'Quelle micro-discipline de 5 minutes t’engages-tu à ne jamais briser ?'
    },
    {
      id: 'formation-autopreparation-autonomie',
      tag: 'AUTONOMIE',
      color: '#8b5cf6',
      title: 'Auto-Préparation & Effet Boule de Neige',
      summary: 'Devenir autonome dans son apprentissage, son énergie et sa progression sans attendre de validation externe.',
      principles: [
        'Transformer chaque journée en boucle : Planifier → Exécuter → Mesurer → Ajuster.',
        'Créer un momentum par une victoire rapide dès la première heure.',
        'Construire des checklists personnelles réutilisables.'
      ],
      prompt: 'Quelle première victoire simple lance ton effet boule de neige chaque matin ?'
    },
    {
      id: 'formation-philosophie-voile',
      tag: 'PHILO',
      color: '#ec4899',
      title: 'Philosophie Personnelle & Régler sa Voile',
      summary: 'Le même vent souffle pour tous : c’est le réglage de ta voile (tes choix & pensées) qui fixe la destination.',
      principles: [
        'Passer de suiveur passif à étudiant autonome de sa propre vie.',
        'Rédiger ses principes non négociables et les relire chaque semaine.',
        'Assumer 100 % de responsabilité sur ses ajustements.'
      ],
      prompt: 'Quel principe personnel guide tes décisions difficiles cette année ?'
    },
    {
      id: 'formation-idee-realite',
      tag: 'CRÉATION',
      color: '#f43f5e',
      title: 'Transformer une Idée en Réalité',
      summary: 'Aligner clarté de vision, foi lucide et passage à l’action concret pour matérialiser un projet.',
      principles: [
        'Voir la réalité telle qu’elle est, sans la minimiser ni la dramatiser.',
        'Visualiser l’état cible précis, puis découper la première brique testable en 48h.',
        'Itérer dans le réel plutôt que polir dans l’abstrait.'
      ],
      prompt: 'Quelle idée importante vas-tu transformer en prototype concret cette semaine ?'
    }
  ];

  const FOCUS_PRESETS = [
    { minutes: 25, label: '25m' },
    { minutes: 45, label: '45m' },
    { minutes: 60, label: '60m' },
    { minutes: 90, label: '90m' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMmSs(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function playSoftChime() {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [528, 660, 792].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.16 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.95);
      });
    } catch (e) { }
  }

  // ========================================================================
  // MODULE 07 — DÉVELOPPEMENT PRO COMPLET (5 SOUS-ONGLETS)
  // ========================================================================
  function createDevPersoModule(app) {
    const state = {
      tab: 'habits', // 'habits' | 'radar' | 'cap' | 'protocol1d' | 'learnings' | 'courses'
      promptIndex: new Date().getDate() % REFLECTION_PROMPTS.length,
      openBlockId: 'b1',
      selectedCourseId: PC_COURSES[0].id
    };

    function renderRadarSvg(pillars) {
      const size = 286;
      const cx = size / 2;
      const cy = size / 2;
      const maxR = 92;
      const count = pillars.length || 1;
      const levels = [2, 4, 6, 8, 10];

      const pointAt = (index, value) => {
        const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
        const r = (Math.max(0, Math.min(10, value)) / 10) * maxR;
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
      };

      const ringsSvg = levels.map(lv => {
        const pts = [];
        for (let i = 0; i < count; i++) {
          const p = pointAt(i, lv);
          pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
        }
        return `<polygon points="${pts.join(' ')}" fill="none" stroke="rgba(148,163,184,${lv === 10 ? '0.26' : '0.1'})" stroke-width="1"/>`;
      }).join('');

      const spokesSvg = pillars.map((pil, i) => {
        const outer = pointAt(i, 10);
        const lblPos = pointAt(i, 12.2);
        const shortName = String(pil.name || '').split('&')[0].trim().slice(0, 12);
        const anchor = Math.abs(lblPos.x - cx) < 12 ? 'middle' : (lblPos.x > cx ? 'start' : 'end');
        return `
          <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="rgba(148,163,184,0.12)" stroke-width="1"/>
          <text x="${lblPos.x.toFixed(1)}" y="${(lblPos.y + 3).toFixed(1)}" text-anchor="${anchor}" fill="#cbd5e1" font-size="8.2" font-family="Inter, sans-serif" font-weight="500">${esc(shortName)}</text>
        `;
      }).join('');

      const dataPoints = pillars.map((pil, i) => Object.assign(pointAt(i, Number(pil.score) || 0), { color: pil.color || '#38bdf8' }));
      const polyStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const avg = pillars.length
        ? (pillars.reduce((acc, p) => acc + (Number(p.score) || 0), 0) / pillars.length).toFixed(1)
        : '0.0';

      return `
        <div class="mros-card mros-dp-radar-card">
          <div class="mros-dp-radar-head">
            <div>
              <div class="mros-hb-chart-kicker">ROUE DE VIE · 10 PILIERS</div>
              <div class="mros-dp-radar-sub">Alignement stratégique global</div>
            </div>
            <div class="mros-dp-avg-pill">
              <strong style="color:#38bdf8">${avg}</strong><span>/10</span>
            </div>
          </div>

          <svg class="mros-dp-radar-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="Radar des 10 piliers de développement">
            ${ringsSvg}
            ${spokesSvg}
            <polygon points="${polyStr}" fill="rgba(0,102,255,0.22)" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/>
            ${dataPoints.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="${p.color}" stroke="#080d1a" stroke-width="1.4"/>`).join('')}
          </svg>
        </div>
      `;
    }

    function openIntrospectionSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.introspections.find(x => x.id === editId) : null;
      const entry = existing || { date: app.store.todayIso(), lesson: '', gratitude: '', adjustment: '' };

      const bodyHtml = `
        <div class="mros-dp-prompt-box">
          <span>Question de clarté</span>
          <p>${esc(REFLECTION_PROMPTS[state.promptIndex])}</p>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="dpDate">Date</label>
          <input id="dpDate" class="mros-input" type="date" value="${esc(entry.date)}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="dpLesson">Leçon clé / Prise de conscience</label>
          <textarea id="dpLesson" class="mros-textarea" placeholder="Ce que j’ai compris ou observé aujourd’hui…">${esc(entry.lesson || '')}</textarea>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="dpGratitude">Victoire ou gratitude</label>
          <input id="dpGratitude" class="mros-input" type="text" value="${esc(entry.gratitude || '')}" placeholder="Fait concret dont je suis fier…">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="dpAdjust">Ajustement pour demain</label>
          <input id="dpAdjust" class="mros-input" type="text" value="${esc(entry.adjustment || '')}" placeholder="Micro-correction concrète…">
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="dpDelEntry" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="dpSaveEntry" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Archiver'}</button>
      `;

      app.openSheet(existing ? 'Modifier la réflexion' : 'Nouvelle introspection', bodyHtml, footHtml, () => {
        const lessonEl = document.getElementById('dpLesson');
        if (lessonEl) setTimeout(() => lessonEl.focus(), 70);

        document.getElementById('dpSaveEntry').addEventListener('click', () => {
          const lesson = (document.getElementById('dpLesson').value || '').trim();
          const gratitude = (document.getElementById('dpGratitude').value || '').trim();
          const adjustment = (document.getElementById('dpAdjust').value || '').trim();
          if (!lesson && !gratitude) { app.toast('Rédigez au moins une leçon ou gratitude'); return; }
          const payload = { date: document.getElementById('dpDate').value || app.store.todayIso(), lesson, gratitude, adjustment };
          if (existing) { Object.assign(existing, payload); app.toast('Entrée mise à jour'); }
          else { data.introspections.unshift(Object.assign({ id: app.store.uid('in') }, payload)); app.toast('Introspection archivée'); }
          app.store.save('introspection_save');
          app.closeSheet();
          app.rerenderActiveModule();
        });

        const delBtn = document.getElementById('dpDelEntry');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.introspections = data.introspections.filter(x => x.id !== existing.id);
            app.store.save('introspection_delete');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }
      });
    }

    function openLearningSheet(editId) {
      const data = app.store.getData();
      const existing = editId ? data.learnings.find(l => l.id === editId) : null;
      const lr = existing || { title: '', kind: 'Livre', status: 'En cours', progress: 20, note: '' };

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="lrTitle">Titre (Livre, Cours ou Compétence)</label>
          <input id="lrTitle" class="mros-input" type="text" value="${esc(lr.title)}" placeholder="Ex : L’Effet Cumulé — Darren Hardy">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="lrKind">Type</label>
            <select id="lrKind" class="mros-select">
              ${['Livre', 'Formation', 'Compétence', 'Podcast'].map(k => `<option value="${k}" ${lr.kind === k ? 'selected' : ''}>${k}</option>`).join('')}
            </select>
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="lrStatus">Statut</label>
            <select id="lrStatus" class="mros-select">
              ${['En cours', 'Terminé', 'À lire'].map(st => `<option value="${st}" ${lr.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="lrProg">Progression (<span id="lrProgOut">${Number(lr.progress) || 0}</span>%)</label>
          <input id="lrProg" class="mros-range" type="range" min="0" max="100" step="5" value="${Number(lr.progress) || 0}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="lrNote">Synthèse & idées à appliquer</label>
          <textarea id="lrNote" class="mros-textarea" placeholder="Principes clés retenus…">${esc(lr.note || '')}</textarea>
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="lrDelBtn" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="lrSaveBtn" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Ajouter'}</button>
      `;

      app.openSheet(existing ? 'Modifier lecture / compétence' : 'Nouvelle lecture / compétence', bodyHtml, footHtml, () => {
        const progEl = document.getElementById('lrProg');
        const outEl = document.getElementById('lrProgOut');
        if (progEl && outEl) progEl.addEventListener('input', () => { outEl.textContent = progEl.value; });

        document.getElementById('lrSaveBtn').addEventListener('click', () => {
          const title = (document.getElementById('lrTitle').value || '').trim();
          if (!title) { app.toast('Indiquez un titre'); return; }
          const status = document.getElementById('lrStatus').value || 'En cours';
          const progress = status === 'Terminé' ? 100 : (Number(document.getElementById('lrProg').value) || 0);
          const payload = {
            title,
            kind: document.getElementById('lrKind').value || 'Livre',
            status,
            progress,
            note: (document.getElementById('lrNote').value || '').trim()
          };
          if (existing) Object.assign(existing, payload);
          else data.learnings.unshift(Object.assign({ id: app.store.uid('lr') }, payload));
          app.store.save('learning_save');
          app.closeSheet();
          app.toast(existing ? 'Mis à jour' : 'Ajouté à votre bibliothèque');
          app.rerenderActiveModule();
        });

        const delBtn = document.getElementById('lrDelBtn');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.learnings = data.learnings.filter(l => l.id !== existing.id);
            app.store.save('learning_del');
            app.closeSheet();
            app.rerenderActiveModule();
          });
        }
      });
    }

    function openCourseSheet(courseId) {
      const course = PC_COURSES.find(c => c.id === courseId);
      if (!course) return;
      const data = app.store.getData();
      const savedAns = (data.courseAnswers && data.courseAnswers[course.id]) || '';

      const bodyHtml = `
        <div class="mros-dp-course-hero" style="--c-col:${course.color}">
          <span class="mros-pill-color" style="--pill-c:${course.color};--pill-soft:rgba(0,102,255,0.16)">${esc(course.tag)}</span>
          <p>${esc(course.summary)}</p>
        </div>
        <div class="mros-field">
          <span class="mros-field-label">Lois & Principes Clés</span>
          <div class="mros-dp-laws">
            ${course.principles.map((pr, idx) => `
              <div class="mros-dp-law">
                <span style="color:${course.color}">0${idx + 1}</span>
                <p>${esc(pr)}</p>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="dpCourseAns">Exercice d’application personnel</label>
          <p class="mros-hb-hint" style="margin-bottom:4px;">${esc(course.prompt)}</p>
          <textarea id="dpCourseAns" class="mros-textarea" placeholder="Votre engagement concret…">${esc(savedAns)}</textarea>
        </div>
      `;

      app.openSheet(course.title, bodyHtml, `
        <button type="button" id="dpCourseSave" class="mros-btn mros-btn-primary">Enregistrer mon exercice</button>
      `, () => {
        document.getElementById('dpCourseSave').addEventListener('click', () => {
          if (!data.courseAnswers) data.courseAnswers = {};
          data.courseAnswers[course.id] = (document.getElementById('dpCourseAns').value || '').trim();
          app.store.save('course_answer');
          app.closeSheet();
          app.toast('Application enregistrée');
          app.rerenderActiveModule();
        });
      });
    }

    function renderRadarTab(data) {
      const pillars = data.pillars || [];
      const sorted = pillars.slice().sort((a, b) => (Number(a.score) || 0) - (Number(b.score) || 0));
      const weakest = sorted[0];
      const strongest = sorted[sorted.length - 1];

      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            ${renderRadarSvg(pillars)}
            ${weakest && strongest ? `
              <div class="mros-dp-diag-grid">
                <div class="mros-card mros-dp-diag-card" style="border-top:2px solid ${strongest.color || '#10b981'}">
                  <span class="mros-dp-diag-lbl">FORCE DOMINANTE</span>
                  <strong>${esc(strongest.name)}</strong>
                  <em style="color:${strongest.color || '#10b981'}">${strongest.score}/10</em>
                </div>
                <div class="mros-card mros-dp-diag-card" style="border-top:2px solid ${weakest.color || '#ff5f00'}">
                  <span class="mros-dp-diag-lbl">LEVIER PRIORITAIRE</span>
                  <strong>${esc(weakest.name)}</strong>
                  <em style="color:${weakest.color || '#ff5f00'}">${weakest.score}/10</em>
                </div>
              </div>
            ` : ''}
          </div>
          <div class="mros-card mros-dp-sliders-card dp-pc-col-scroll">
            <div class="mros-section-label"><span>CALIBRATION DES 10 PILIERS</span><span>1 à 10</span></div>
            <div class="mros-dp-pillar-list">
              ${pillars.map((pil, idx) => `
                <div class="mros-dp-pillar-row">
                  <div class="mros-dp-pillar-head">
                    <span class="mros-dp-pillar-name"><i class="mros-nt-fdot" style="background:${pil.color || '#0066ff'}"></i><em>${String(idx + 1).padStart(2, '0')}</em> ${esc(pil.name)}</span>
                    <div class="mros-dp-stepper">
                      <button type="button" data-pil-step="${esc(pil.id)}|-1">−</button>
                      <strong style="color:${pil.color || '#f8fafc'}">${pil.score}</strong>
                      <button type="button" data-pil-step="${esc(pil.id)}|1">+</button>
                    </div>
                  </div>
                  <input type="range" class="mros-range" min="1" max="10" step="1" value="${pil.score}" data-pil-range="${esc(pil.id)}" style="accent-color:${pil.color || '#0066ff'}">
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderCapTab(data) {
      const g = data.dailyGratitude || {};
      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-dp-cap-card">
              <div class="mros-section-label"><span>AFFIRMATION & CAP MENTAL</span><span>Auto-sauvé</span></div>
              <textarea id="dpAffirmInp" class="mros-textarea" style="min-height:58px;" placeholder="Mon cap identitaire du jour…">${esc(data.affirmation || '')}</textarea>
            </div>

            <div class="mros-card mros-dp-cap-card">
              <div class="mros-section-label"><span>3 GRATITUDES & LEÇON DU JOUR</span><span>${esc(app.store.todayIso())}</span></div>
              <div class="mros-mod-stack" style="gap:6px;">
                <input id="dpGrat1" class="mros-input" type="text" value="${esc(g.g1 || '')}" placeholder="1. Gratitude / Fait positif N°1">
                <input id="dpGrat2" class="mros-input" type="text" value="${esc(g.g2 || '')}" placeholder="2. Gratitude / Fait positif N°2">
                <input id="dpGrat3" class="mros-input" type="text" value="${esc(g.g3 || '')}" placeholder="3. Gratitude / Fait positif N°3">
                <input id="dpGratLesson" class="mros-input" type="text" value="${esc(g.lesson || '')}" placeholder="Leçon clé retenue aujourd’hui…">
                <button type="button" id="dpSaveCapBtn" class="mros-btn mros-btn-primary mros-btn-xs">Enregistrer le Cap du Jour</button>
              </div>
            </div>
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-dp-prompt-card">
              <div class="mros-section-label">
                <span>QUESTION D’INTROSPECTION</span>
                <button type="button" class="mros-dp-next-prompt" id="dpNextPromptBtn">Autre →</button>
              </div>
              <p class="mros-dp-prompt-txt">${esc(REFLECTION_PROMPTS[state.promptIndex])}</p>
              <button type="button" class="mros-btn mros-btn-ghost mros-btn-xs" id="dpAnswerPromptBtn">+ Archiver une entrée datée</button>
            </div>

            <div class="mros-dp-journal-list">
              ${(data.introspections || []).map(item => `
                <article class="mros-card mros-dp-entry" data-dp-edit-entry="${esc(item.id)}">
                  <div class="mros-dp-entry-date">${esc(item.date)}</div>
                  ${item.lesson ? `<p class="mros-dp-entry-lesson">${esc(item.lesson)}</p>` : ''}
                  ${item.gratitude ? `<div class="mros-dp-entry-meta"><strong>Victoire :</strong> ${esc(item.gratitude)}</div>` : ''}
                  ${item.adjustment ? `<div class="mros-dp-entry-meta"><strong>Ajustement :</strong> ${esc(item.adjustment)}</div>` : ''}
                </article>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderLearningsTab(data) {
      const list = data.learnings || [];
      const done = list.filter(l => l.status === 'Terminé').length;
      return `
        <div class="dp-pc-single-scroll">
          <div class="dp-pc-top-strip">
            <div class="mros-kpi-strip mros-kpi-strip-3" style="flex:1;">
              <div class="mros-kpi-box"><span class="mros-kpi-val">${list.length}</span><span class="mros-kpi-lbl">Total</span></div>
              <div class="mros-kpi-box"><span class="mros-kpi-val" style="color:#38bdf8">${list.filter(l => l.status === 'En cours').length}</span><span class="mros-kpi-lbl">En cours</span></div>
              <div class="mros-kpi-box"><span class="mros-kpi-val" style="color:#10b981">${done}</span><span class="mros-kpi-lbl">Terminés</span></div>
            </div>
            <button type="button" class="mros-btn mros-btn-primary mros-btn-xs" id="dpInlineAddLearningBtn">+ Lecture / Cours</button>
          </div>
          <div class="pc-cards-2">
            ${list.length ? list.map(l => {
              const col = l.status === 'Terminé' ? '#10b981' : (l.status === 'En cours' ? '#0066ff' : '#94a3b8');
              return `
                <article class="mros-card mros-dp-lr-card" data-lr-edit="${esc(l.id)}">
                  <div class="mros-dp-lr-top">
                    <span class="mros-pill-color" style="--pill-c:${col};--pill-soft:rgba(0,102,255,0.14)">${esc(l.kind)} · ${esc(l.status)}</span>
                    <strong style="color:${col}">${Number(l.progress) || 0}%</strong>
                  </div>
                  <h3 class="mros-nt-title">${esc(l.title)}</h3>
                  <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${Number(l.progress) || 0}%;background:${col}"></div></div>
                  ${l.note ? `<p class="mros-nt-excerpt">${esc(l.note)}</p>` : ''}
                </article>
              `;
            }).join('') : `<div class="mros-empty">Ajoutez vos lectures, formations et compétences clés via <strong>+ Lecture / Cours</strong>.</div>`}
          </div>
        </div>
      `;
    }

    function renderProtocol1DayTab(data) {
      const ans = data.protocol1DayAnswers || {};
      const allQs = PROTOCOL_1DAY_BLOCKS.flatMap(b => b.questions);
      const answeredCount = allQs.filter(q => (ans[q.id] || '').trim().length > 0).length;
      const pct = Math.round((answeredCount / Math.max(1, allQs.length)) * 100);
      const activeBlk = PROTOCOL_1DAY_BLOCKS.find(b => b.id === state.openBlockId) || PROTOCOL_1DAY_BLOCKS[0];

      return `
        <div class="pc-grid-2 dp-pc-grid dp-pc-p1-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-dp-p1-hero">
              <div class="mros-dp-lr-top">
                <span class="mros-hb-chart-kicker">CHANGER DE VIE EN 1 JOURNÉE</span>
                <strong style="color:#ff5f00">${answeredCount}/${allQs.length} (${pct}%)</strong>
              </div>
              <div class="mros-pr-bar-track"><div class="mros-pr-bar-fill" style="width:${pct}%;background:#ff5f00"></div></div>
            </div>
            ${PROTOCOL_1DAY_BLOCKS.map(blk => {
              const isOpen = activeBlk.id === blk.id;
              const bDone = blk.questions.filter(q => (ans[q.id] || '').trim().length > 0).length;
              return `
                <button type="button" class="mros-card mros-dp-p1-block ${isOpen ? 'is-selected' : ''}" data-p1-toggle="${blk.id}" style="border-left:3px solid ${blk.color};text-align:left;">
                  <div class="mros-dp-p1-head">
                    <div>
                      <strong>${esc(blk.title)}</strong>
                      <span>${bDone}/${blk.questions.length} complété${bDone > 1 ? 's' : ''}</span>
                    </div>
                    <em>${isOpen ? '→' : ''}</em>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="mros-card dp-pc-col-scroll" style="border-top:2px solid ${activeBlk.color}">
            <div class="mros-section-label">
              <span>${esc(activeBlk.title.toUpperCase())}</span>
              <span>Auto-sauvé localement</span>
            </div>
            <div class="mros-dp-p1-qs">
              ${activeBlk.questions.map(q => `
                <div class="mros-field">
                  <label class="mros-field-label" for="p1_${q.id}">${esc(q.label)}</label>
                  <textarea id="p1_${q.id}" class="mros-textarea mros-dp-p1-ta" data-p1-ans="${q.id}" placeholder="Écrivez avec une honnêteté totale…">${esc(ans[q.id] || '')}</textarea>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderCoursesTab(data) {
      const ans = data.courseAnswers || {};
      const done = PC_COURSES.filter(c => (ans[c.id] || '').trim().length > 0).length;
      const activeCourse = PC_COURSES.find(c => c.id === state.selectedCourseId) || PC_COURSES[0];
      const savedAns = ans[activeCourse.id] || '';

      return `
        <div class="pc-grid-2 dp-pc-grid dp-pc-courses-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card" style="padding:8px 10px;">
              <div class="mros-dp-lr-top">
                <span class="mros-hb-chart-kicker">10 FORMATIONS PC</span>
                <strong style="color:#38bdf8">${done}/${PC_COURSES.length}</strong>
              </div>
              <div class="mros-pr-bar-track" style="margin-top:4px;"><div class="mros-pr-bar-fill" style="width:${Math.round((done / PC_COURSES.length) * 100)}%;background:#38bdf8"></div></div>
            </div>
            ${PC_COURSES.map(c => {
              const hasNote = (ans[c.id] || '').trim().length > 0;
              const isSel = activeCourse.id === c.id;
              return `
                <button type="button" class="mros-card mros-dp-course-card ${isSel ? 'is-selected' : ''}" data-dp-select-course="${c.id}" style="border-left:3px solid ${c.color}">
                  <div class="mros-dp-lr-top">
                    <span class="mros-pill-color" style="--pill-c:${c.color};--pill-soft:rgba(0,102,255,0.14)">${esc(c.tag)}</span>
                    <span class="mros-td-code" style="color:${hasNote ? '#10b981' : '#94a3b8'}">${hasNote ? '✓ Appliquée' : '→'}</span>
                  </div>
                  <strong class="mros-dp-course-title">${esc(c.title)}</strong>
                </button>
              `;
            }).join('')}
          </div>

          <div class="mros-card dp-pc-col-scroll" style="border-top:2px solid ${activeCourse.color}">
            <div class="mros-dp-lr-top" style="margin-bottom:4px;">
              <span class="mros-pill-color" style="--pill-c:${activeCourse.color};--pill-soft:rgba(0,102,255,0.16)">${esc(activeCourse.tag)}</span>
              <span class="mros-td-code">Fiche interactive PC</span>
            </div>
            <h3 class="nt-pc-doc-title" style="margin-bottom:4px;">${esc(activeCourse.title)}</h3>
            <p class="mros-nt-excerpt" style="margin-bottom:8px;">${esc(activeCourse.summary)}</p>
            <div class="mros-dp-laws" style="margin-bottom:10px;">
              ${activeCourse.principles.map((pr, idx) => `
                <div class="mros-dp-law">
                  <span style="color:${activeCourse.color}">0${idx + 1}</span>
                  <p>${esc(pr)}</p>
                </div>
              `).join('')}
            </div>
            <div class="mros-field">
              <label class="mros-field-label" for="dpLiveCourseAns">Exercice : ${esc(activeCourse.prompt)}</label>
              <textarea id="dpLiveCourseAns" class="mros-textarea" data-dp-live-course="${activeCourse.id}" placeholder="Votre engagement concret…">${esc(savedAns)}</textarea>
            </div>
            <button type="button" id="dpLiveCourseSaveBtn" class="mros-btn mros-btn-primary mros-btn-xs" style="margin-top:6px;">Enregistrer mon application</button>
          </div>
        </div>
      `;
    }

    const DP_NAV_ITEMS = [
      { id: 'habits',     label: 'Habitudes Pro', icon: '🔥' },
      { id: 'radar',      label: 'Roue 10 Piliers', icon: '🧭' },
      { id: 'cap',        label: 'Cap & Gratitudes', icon: '✨' },
      { id: 'protocol1d', label: 'Protocole 1 Jour', icon: '⚡' },
      { id: 'learnings',  label: 'Lectures & Skills', icon: '📚' },
      { id: 'courses',    label: '10 Formations PC', icon: '🎓' }
    ];

    return {
      setSubPage: id => {
        if (['habits', 'radar', 'cap', 'protocol1d', 'learnings', 'courses'].includes(id)) {
          state.tab = id;
        }
      },
      topActionsHtml: () => {
        if (state.tab === 'habits' && app.subModules && app.subModules.habits) {
          return app.subModules.habits.topActionsHtml();
        }
        if (state.tab === 'learnings') {
          return `<button type="button" class="mros-btn-icon" id="dpTopAddBtn" title="Ajouter une lecture">${global.MrosIcons.get('plus')}</button>`;
        }
        return `<button type="button" class="mros-btn-icon" id="dpTopAddBtn" title="Nouvelle introspection">${global.MrosIcons.get('plus')}</button>`;
      },
      render: () => {
        const data = app.store.getData();
        let rightHtml = '';
        if (state.tab === 'habits' && app.subModules && app.subModules.habits) {
          rightHtml = app.subModules.habits.render();
        } else if (state.tab === 'radar') {
          rightHtml = renderRadarTab(data);
        } else if (state.tab === 'cap') {
          rightHtml = renderCapTab(data);
        } else if (state.tab === 'protocol1d') {
          rightHtml = renderProtocol1DayTab(data);
        } else if (state.tab === 'learnings') {
          rightHtml = renderLearningsTab(data);
        } else if (state.tab === 'courses') {
          rightHtml = renderCoursesTab(data);
        }

        return `
          <div class="pc-shell dp-pc-shell">
            <aside class="pc-sidebar">
              <div class="pc-sb-kicker">DÉV. PRO · PC</div>
              ${DP_NAV_ITEMS.map(it => `
                <button type="button" class="pc-sb-btn ${state.tab === it.id ? 'is-active' : ''}" data-dp-tab="${it.id}">
                  <span class="pc-sb-ico">${it.icon}</span>
                  <span>${it.label}</span>
                </button>
              `).join('')}
            </aside>
            <section class="pc-main dp-pc-main">
              ${rightHtml}
            </section>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        bodyEl.querySelectorAll('[data-dp-tab]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.tab = btn.getAttribute('data-dp-tab') || 'habits';
            app.rerenderActiveModule();
          });
        });

        if (state.tab === 'habits' && app.subModules && app.subModules.habits) {
          const mainPane = bodyEl.querySelector('.dp-pc-main') || bodyEl;
          app.subModules.habits.bind(mainPane, topEl);
          return;
        }
        if (topEl) {
          const addBtn = topEl.querySelector('#dpTopAddBtn');
          if (addBtn) {
            addBtn.addEventListener('click', () => {
              if (state.tab === 'learnings') openLearningSheet(null);
              else openIntrospectionSheet(null);
            });
          }
        }

        const inAddLr = bodyEl.querySelector('#dpInlineAddLearningBtn');
        if (inAddLr) inAddLr.addEventListener('click', () => openLearningSheet(null));

        const updateScore = (id, nextVal) => {
          const pil = app.store.getData().pillars.find(p => p.id === id);
          if (!pil) return;
          pil.score = Math.max(1, Math.min(10, Number(nextVal) || 5));
          app.store.save('pillar_score');
          app.rerenderActiveModule();
        };

        bodyEl.querySelectorAll('[data-pil-step]').forEach(btn => {
          btn.addEventListener('click', () => {
            const parts = (btn.getAttribute('data-pil-step') || '').split('|');
            const pil = app.store.getData().pillars.find(p => p.id === parts[0]);
            if (pil) updateScore(pil.id, (Number(pil.score) || 5) + (Number(parts[1]) || 0));
          });
        });

        bodyEl.querySelectorAll('[data-pil-range]').forEach(rng => {
          rng.addEventListener('change', e => updateScore(rng.getAttribute('data-pil-range'), e.target.value));
        });

        const saveCapBtn = bodyEl.querySelector('#dpSaveCapBtn');
        if (saveCapBtn) {
          saveCapBtn.addEventListener('click', () => {
            const d = app.store.getData();
            d.affirmation = (document.getElementById('dpAffirmInp').value || '').trim();
            d.dailyGratitude = {
              date: app.store.todayIso(),
              g1: (document.getElementById('dpGrat1').value || '').trim(),
              g2: (document.getElementById('dpGrat2').value || '').trim(),
              g3: (document.getElementById('dpGrat3').value || '').trim(),
              lesson: (document.getElementById('dpGratLesson').value || '').trim()
            };
            app.store.save('devperso_cap');
            app.toast('Cap & Gratitudes enregistrés');
          });
        }

        const nextPrompt = bodyEl.querySelector('#dpNextPromptBtn');
        if (nextPrompt) {
          nextPrompt.addEventListener('click', () => {
            state.promptIndex = (state.promptIndex + 1) % REFLECTION_PROMPTS.length;
            app.rerenderActiveModule();
          });
        }

        const answerPrompt = bodyEl.querySelector('#dpAnswerPromptBtn');
        if (answerPrompt) answerPrompt.addEventListener('click', () => openIntrospectionSheet(null));

        bodyEl.querySelectorAll('[data-dp-edit-entry]').forEach(card => {
          card.addEventListener('click', () => openIntrospectionSheet(card.getAttribute('data-dp-edit-entry')));
        });

        bodyEl.querySelectorAll('[data-lr-edit]').forEach(card => {
          card.addEventListener('click', () => openLearningSheet(card.getAttribute('data-lr-edit')));
        });

        bodyEl.querySelectorAll('[data-p1-toggle]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.openBlockId = btn.getAttribute('data-p1-toggle') || 'b1';
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-p1-ans]').forEach(ta => {
          ta.addEventListener('change', () => {
            const d = app.store.getData();
            if (!d.protocol1DayAnswers) d.protocol1DayAnswers = {};
            d.protocol1DayAnswers[ta.getAttribute('data-p1-ans')] = ta.value || '';
            app.store.save('protocol_1d_ans');
          });
        });

        bodyEl.querySelectorAll('[data-dp-select-course]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.selectedCourseId = btn.getAttribute('data-dp-select-course') || PC_COURSES[0].id;
            app.rerenderActiveModule();
          });
        });

        const liveCourseBtn = bodyEl.querySelector('#dpLiveCourseSaveBtn');
        if (liveCourseBtn) {
          liveCourseBtn.addEventListener('click', () => {
            const ta = bodyEl.querySelector('#dpLiveCourseAns');
            if (!ta) return;
            const cid = ta.getAttribute('data-dp-live-course');
            const d = app.store.getData();
            if (!d.courseAnswers) d.courseAnswers = {};
            d.courseAnswers[cid] = (ta.value || '').trim();
            app.store.save('course_answer');
            app.toast('Application enregistrée');
            app.rerenderActiveModule();
          });
        }
      }
    };
  }

  // ========================================================================
  // MODULE 08 — FOCUS DEEP WORK (BUGATTI CHIRON + BOTANIQUE 5 STADES)
  // ========================================================================
  function renderBotanicalStageSvg(progress) {
    const p = Math.max(0, Math.min(1, progress));
    const col = p >= 0.85 ? '#10b981' : '#38bdf8';
    return `
      <svg class="mros-fc-plant" viewBox="0 0 80 64" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="16" y1="58" x2="64" y2="58" stroke="rgba(148,163,184,0.35)"/>
        <circle cx="40" cy="54" r="3" fill="${p >= 0.01 ? col : 'none'}"/>
        ${p >= 0.15 ? `<path d="M40 54 C40 46 40 42 40 36"/>` : ''}
        ${p >= 0.35 ? `<path d="M40 42 C34 40 31 35 32 31 C36 31 39 35 40 40"/><path d="M40 40 C46 38 49 33 48 29 C44 29 41 33 40 38"/>` : ''}
        ${p >= 0.62 ? `<path d="M40 36 L40 20"/><path d="M40 29 C33 26 28 21 29 16 C34 17 38 22 40 27"/><path d="M40 27 C47 24 52 19 51 14 C46 15 42 20 40 25"/>` : ''}
        ${p >= 0.88 ? `<path d="M40 20 C36 14 37 8 40 6 C43 8 44 14 40 20"/><circle cx="40" cy="11" r="1.5" fill="#10b981"/>` : ''}
      </svg>
    `;
  }

  function createFocusModule(app) {
    const state = {
      durationMin: 45,
      remainingSec: 45 * 60,
      running: false,
      startedAtMs: 0,
      endAtMs: 0,
      intention: 'Bloc Deep Work prioritaire',
      distractions: 0,
      soundEnabled: true,
      tickId: null
    };

    function stopInterval() {
      if (state.tickId) { clearInterval(state.tickId); state.tickId = null; }
    }

    function updateTimerDomOnly() {
      const timeEl = document.getElementById('fcTimeDisplay');
      const ringEl = document.getElementById('fcRingProgress');
      const pctEl = document.getElementById('fcPctLabel');
      const total = Math.max(1, state.durationMin * 60);
      const progress = Math.max(0, Math.min(1, 1 - state.remainingSec / total));

      if (timeEl) timeEl.textContent = formatMmSs(state.remainingSec);
      if (pctEl) pctEl.textContent = `${Math.round(progress * 100)}%`;
      if (ringEl) {
        const circ = 2 * Math.PI * 86;
        ringEl.setAttribute('stroke-dashoffset', String((circ * (1 - progress)).toFixed(2)));
      }
    }

    function recordCompletedSession(minutesOverride) {
      const mins = Math.max(1, Math.round(minutesOverride || state.durationMin));
      const data = app.store.getData();
      data.focusSessions.unshift({
        id: app.store.uid('fs'),
        date: app.store.todayIso(),
        label: (state.intention || 'Session Deep Work').trim(),
        minutes: mins,
        distractions: state.distractions,
        completedAt: new Date().toISOString()
      });
      app.store.save('focus_complete');
    }

    function startTimer() {
      if (state.running) return;
      if (state.remainingSec <= 0) state.remainingSec = state.durationMin * 60;
      state.running = true;
      state.startedAtMs = Date.now();
      state.endAtMs = state.startedAtMs + state.remainingSec * 1000;
      stopInterval();
      state.tickId = setInterval(() => {
        const left = Math.ceil((state.endAtMs - Date.now()) / 1000);
        if (left <= 0) {
          state.remainingSec = 0;
          state.running = false;
          stopInterval();
          recordCompletedSession(state.durationMin);
          if (state.soundEnabled) playSoftChime();
          app.toast(`Session ${state.durationMin} min accomplie`);
          state.remainingSec = state.durationMin * 60;
          state.distractions = 0;
          app.rerenderActiveModule();
        } else {
          state.remainingSec = left;
          updateTimerDomOnly();
        }
      }, 250);
      app.rerenderActiveModule();
    }

    function pauseTimer() {
      if (!state.running) return;
      state.remainingSec = Math.max(0, Math.ceil((state.endAtMs - Date.now()) / 1000));
      state.running = false;
      stopInterval();
      app.rerenderActiveModule();
    }

    function resetTimer() {
      stopInterval();
      state.running = false;
      state.remainingSec = state.durationMin * 60;
      state.distractions = 0;
      app.rerenderActiveModule();
    }

    function openManualSessionSheet() {
      const victories = (app.store.getData().ruleOfThree || []).filter(v => v.text);
      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="fcManLabel">Intention / Sujet</label>
          <input id="fcManLabel" class="mros-input" type="text" value="${esc(state.intention)}" placeholder="Ex : Rédaction architecture">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="fcManMin">Durée effectuée (minutes)</label>
          <input id="fcManMin" class="mros-input" type="number" min="5" max="240" value="45">
        </div>
        ${victories.length ? `
          <div class="mros-field">
            <label class="mros-field-label">Lier à une Victoire du Jour</label>
            <div class="mros-chip-row">
              ${victories.map(v => `<button type="button" class="mros-chip" data-fc-pick-v="${esc(v.text)}">${esc(v.text.slice(0, 26))}</button>`).join('')}
            </div>
          </div>
        ` : ''}
      `;
      app.openSheet('Journaliser un bloc Deep Work', bodyHtml, `
        <button type="button" id="fcManSave" class="mros-btn mros-btn-primary">Enregistrer</button>
      `, () => {
        document.querySelectorAll('[data-fc-pick-v]').forEach(btn => {
          btn.addEventListener('click', () => { document.getElementById('fcManLabel').value = btn.getAttribute('data-fc-pick-v') || ''; });
        });
        document.getElementById('fcManSave').addEventListener('click', () => {
          const lbl = (document.getElementById('fcManLabel').value || '').trim() || 'Bloc Deep Work';
          const mins = Math.max(5, Math.min(300, Number(document.getElementById('fcManMin').value) || 45));
          state.intention = lbl;
          recordCompletedSession(mins);
          app.closeSheet();
          app.toast(`+${mins} min ajoutées au Focus`);
          app.rerenderActiveModule();
        });
      });
    }

    function renderSevenDayChart() {
      const sessions = app.store.getData().focusSessions || [];
      const today = app.store.todayIso();
      const days = [];
      let maxMin = 60;
      for (let i = 6; i >= 0; i--) {
        const iso = app.store.addDaysIso(today, -i);
        const mins = sessions.filter(s => s.date === iso).reduce((a, s) => a + (Number(s.minutes) || 0), 0);
        if (mins > maxMin) maxMin = mins;
        days.push({ iso, label: iso.slice(8, 10), mins, isToday: i === 0 });
      }
      return `
        <div class="mros-card mros-fc-week-card">
          <div class="mros-section-label"><span>RYTHME DEEP WORK · 7 JOURS</span><span>Minutes / jour</span></div>
          <div class="mros-hb-wday-bars">
            ${days.map(d => {
              const hPct = Math.round((d.mins / maxMin) * 100);
              return `
                <div class="mros-hb-wcol ${d.isToday ? 'is-today' : ''}">
                  <span class="mros-hb-wval">${d.mins ? d.mins + 'm' : '·'}</span>
                  <div class="mros-hb-wtrack"><div class="mros-hb-wfill" style="height:${hPct}%;background:${d.isToday ? '#ff5f00' : '#0066ff'}"></div></div>
                  <span class="mros-hb-wlbl">${d.isToday ? 'Auj' : d.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    return {
      topActionsHtml: () => `
        <button type="button" class="mros-btn-icon" id="fcTopAddBtn" title="Ajouter une session">${global.MrosIcons.get('plus')}</button>
      `,
      render: () => {
        const data = app.store.getData();
        const today = app.store.todayIso();
        const sessions = data.focusSessions || [];
        const todayMin = sessions.filter(s => s.date === today).reduce((a, s) => a + (Number(s.minutes) || 0), 0);
        const totalMin = sessions.reduce((a, s) => a + (Number(s.minutes) || 0), 0);
        const totalSec = Math.max(1, state.durationMin * 60);
        const progress = Math.max(0, Math.min(1, 1 - state.remainingSec / totalSec));
        const radius = 86;
        const circ = 2 * Math.PI * radius;
        const dashOffset = circ * (1 - progress);
        const stageLabel = progress < 0.15 ? 'Graine' : (progress < 0.35 ? 'Ancrage' : (progress < 0.62 ? 'Flux' : (progress < 0.88 ? 'Profondeur' : 'Maîtrise')));
        const quickTargets = (data.ruleOfThree || []).filter(v => !v.done && v.text).slice(0, 2);

        return `
          <div class="pc-grid-2 dp-pc-grid fc-pc-grid">
            <div class="mros-card mros-fc-timer-card fc-pc-left">
              <div class="mros-fc-presets">
                ${FOCUS_PRESETS.map(p => `<button type="button" class="mros-chip ${state.durationMin === p.minutes ? 'is-active' : ''}" data-fc-preset="${p.minutes}" ${state.running ? 'disabled' : ''}>${p.label}</button>`).join('')}
              </div>

              <div class="mros-fc-dial-wrap fc-pc-dial">
                <svg class="mros-fc-dial-svg" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="${radius}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="5"/>
                  <circle id="fcRingProgress" cx="100" cy="100" r="${radius}" fill="none" stroke="${state.running ? '#ff5f00' : '#0066ff'}" stroke-width="5" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" transform="rotate(-90 100 100)"/>
                </svg>
                <div class="mros-fc-dial-center">
                  ${renderBotanicalStageSvg(progress)}
                  <div id="fcTimeDisplay" class="mros-fc-time">${formatMmSs(state.remainingSec)}</div>
                  <div class="mros-fc-stage-line">
                    <span id="fcPctLabel">${Math.round(progress * 100)}%</span><span>·</span><span>${stageLabel}</span>
                  </div>
                </div>
              </div>

              <div class="mros-fc-intent-row">
                <input id="fcIntentInput" class="mros-input" type="text" value="${esc(state.intention)}" placeholder="Intention du bloc Deep Work…">
              </div>

              <div class="mros-fc-controls">
                <button type="button" id="fcResetBtn" class="mros-btn-icon" aria-label="Réinitialiser">${global.MrosIcons.get('reset')}</button>
                <button type="button" id="fcMainBtn" class="mros-btn mros-btn-primary mros-fc-main-btn">
                  ${state.running ? global.MrosIcons.get('pause') : global.MrosIcons.get('play')}
                  <span>${state.running ? 'Pause' : 'Démarrer le Focus'}</span>
                </button>
                <button type="button" id="fcSoundBtn" class="mros-btn-icon ${state.soundEnabled ? 'is-on' : ''}" aria-label="Son">${state.soundEnabled ? '♪' : '×'}</button>
              </div>

              <div class="mros-fc-subbar">
                <button type="button" id="fcDistractBtn" class="mros-btn mros-btn-ghost mros-btn-xs">Distractions (${state.distractions})</button>
                ${state.running || state.remainingSec < state.durationMin * 60 ? `<button type="button" id="fcFinishEarlyBtn" class="mros-btn mros-btn-ghost mros-btn-xs">Valider le bloc</button>` : ''}
              </div>
            </div>

            <div class="dp-pc-col-scroll">
              <div class="mros-kpi-strip mros-kpi-strip-3">
                <div class="mros-kpi-box"><span class="mros-kpi-val" style="color:#38bdf8">${todayMin}m</span><span class="mros-kpi-lbl">Aujourd’hui</span></div>
                <div class="mros-kpi-box"><span class="mros-kpi-val">${(totalMin / 60).toFixed(1)}h</span><span class="mros-kpi-lbl">Cumul</span></div>
                <div class="mros-kpi-box"><span class="mros-kpi-val" style="color:#10b981">${sessions.length}</span><span class="mros-kpi-lbl">Blocs</span></div>
              </div>

              ${quickTargets.length ? `
                <div class="mros-chip-row">
                  ${quickTargets.map(v => `<button type="button" class="mros-chip" data-fc-bind-vic="${esc(v.text)}">🎯 ${esc(v.text.slice(0, 28))}…</button>`).join('')}
                </div>
              ` : ''}

              ${renderSevenDayChart()}

              <div class="mros-card mros-fc-log-card">
                <div class="mros-section-label"><span>HISTORIQUE DES SESSIONS</span><span>${sessions.length}</span></div>
                ${sessions.length ? `
                  <div class="mros-fc-log-list">
                    ${sessions.slice(0, 12).map(s => `
                      <div class="mros-fc-log-row">
                        <div class="mros-fc-log-main">
                          <strong>${esc(s.label)}</strong>
                          <span>${esc(s.date)}${s.distractions ? ` · ${s.distractions} distractions` : ''}</span>
                        </div>
                        <div class="mros-fc-log-right">
                          <span class="mros-fc-min-pill" style="color:#38bdf8">${Number(s.minutes) || 0} min</span>
                          <button type="button" class="mros-pr-wf-mini" data-fc-del="${esc(s.id)}">×</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : `<div class="mros-empty">Aucune session terminée.</div>`}
              </div>
            </div>
          </div>
        `;
      },
      bind: (bodyEl, topEl) => {
        if (topEl) {
          const addBtn = topEl.querySelector('#fcTopAddBtn');
          if (addBtn) addBtn.addEventListener('click', openManualSessionSheet);
        }

        bodyEl.querySelectorAll('[data-fc-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (state.running) return;
            state.durationMin = Number(btn.getAttribute('data-fc-preset')) || 45;
            state.remainingSec = state.durationMin * 60;
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-fc-bind-vic]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.intention = btn.getAttribute('data-fc-bind-vic') || state.intention;
            app.rerenderActiveModule();
          });
        });

        const intentInput = bodyEl.querySelector('#fcIntentInput');
        if (intentInput) intentInput.addEventListener('input', e => { state.intention = e.target.value || ''; });

        const mainBtn = bodyEl.querySelector('#fcMainBtn');
        if (mainBtn) mainBtn.addEventListener('click', () => { if (state.running) pauseTimer(); else startTimer(); });

        const resetBtn = bodyEl.querySelector('#fcResetBtn');
        if (resetBtn) resetBtn.addEventListener('click', resetTimer);

        const soundBtn = bodyEl.querySelector('#fcSoundBtn');
        if (soundBtn) {
          soundBtn.addEventListener('click', () => {
            state.soundEnabled = !state.soundEnabled;
            app.toast(state.soundEnabled ? 'Carillon activé' : 'Mode silencieux');
            app.rerenderActiveModule();
          });
        }

        const distBtn = bodyEl.querySelector('#fcDistractBtn');
        if (distBtn) {
          distBtn.addEventListener('click', () => {
            state.distractions += 1;
            app.toast('Distraction bloquée');
            app.rerenderActiveModule();
          });
        }

        const earlyBtn = bodyEl.querySelector('#fcFinishEarlyBtn');
        if (earlyBtn) {
          earlyBtn.addEventListener('click', () => {
            const elapsedMin = Math.max(1, Math.round((state.durationMin * 60 - state.remainingSec) / 60));
            pauseTimer();
            recordCompletedSession(elapsedMin);
            state.remainingSec = state.durationMin * 60;
            state.distractions = 0;
            app.toast(`Bloc validé (${elapsedMin} min)`);
            app.rerenderActiveModule();
          });
        }

        bodyEl.querySelectorAll('[data-fc-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-fc-del');
            const data = app.store.getData();
            data.focusSessions = data.focusSessions.filter(s => s.id !== id);
            app.store.save('focus_delete');
            app.rerenderActiveModule();
          });
        });
      }
    };
  }

  global.MrosModDevPerso = { create: createDevPersoModule, PROTOCOL_1DAY_BLOCKS, PC_COURSES };
  global.MrosModFocus = { create: createFocusModule };
})(window);
