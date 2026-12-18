// ==========================================================================
// MY REALITY MOBILE OS v2 — MOTEUR DE STOCKAGE 100 % LOCAL & PARITÉ PC
// - Zéro serveur, zéro cloud : 100 % stocké dans localStorage de l'appareil
// - Parité complète avec l'Agenda PC (Agenda coloré, Cockpit + citations,
//   To-Do 5 priorités, Projets + découpeur, Notes + dossiers perso,
//   Habit Tracker Pro + emojis/objectifs, Dév. Pro complet 10 piliers +
//   Lectures + Protocole 1 Jour + 10 Formations, Focus, Mon Bot, USB, RGB)
// - Import/Export JSON portable clé USB compatible PC (LifeOS_Chiron_Database
//   & my_reality_devperso_v1)
// ==========================================================================
(function (global) {
  'use strict';

  const STORAGE_KEY = 'MyReality_MobileOS_v1';
  const LEGACY_PC_KEY = 'LifeOS_Chiron_Database';
  const LEGACY_DP_KEY = 'my_reality_devperso_v1';

  const AGENDA_CATEGORIES = [
    { id: 'Focus',     label: 'Focus',     color: '#0066ff', soft: 'rgba(0, 102, 255, 0.16)' },
    { id: 'Direction', label: 'Direction', color: '#ff5f00', soft: 'rgba(255, 95, 0, 0.16)' },
    { id: 'Projet',    label: 'Projet',    color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.16)' },
    { id: 'Stratégie', label: 'Stratégie', color: '#38bdf8', soft: 'rgba(56, 189, 248, 0.16)' },
    { id: 'Santé',     label: 'Santé',     color: '#10b981', soft: 'rgba(16, 185, 129, 0.16)' },
    { id: 'Personnel', label: 'Personnel', color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.16)' }
  ];

  const DAILY_QUOTES = [
    { text: 'Si tu veux grandir, mets-toi dans l’inconfort.', author: 'My Reality · Discipline' },
    { text: 'Si tu veux des résultats, agis. Le parfait n’existe pas, l’action si.', author: 'My Reality · Exécution' },
    { text: 'Être constant est le secret de la réalité désirée.', author: 'My Reality · Constance' },
    { text: 'Quand ton esprit change, ta perception change, et ta réalité commence à changer.', author: 'My Reality · Clarté' },
    { text: 'Action constante, visualisation et confiance en soi inébranlable : c’est la formule du succès.', author: 'My Reality · Vision' },
    { text: 'Moins tu négocies avec tes objectifs, plus tu te rapproches de la transformation.', author: 'My Reality · Focus' },
    { text: 'Moins tu cherches l’approbation des autres, plus tu dégages d’authenticité.', author: 'My Reality · Souveraineté' },
    { text: 'Transmute chaque friction en action : tout est du carburant pour ta progression.', author: 'My Reality · Alchimie' },
    { text: 'On ne s’élève pas au niveau de ses objectifs, on descend au niveau de ses systèmes.', author: 'James Clear' },
    { text: 'La clarté précède la maîtrise : une journée préparée la veille est déjà à moitié gagnée.', author: 'My Reality OS' },
    { text: 'Ce qui compte le plus ne doit jamais être à la merci de ce qui compte le moins.', author: 'Goethe' },
    { text: 'La constance calme bat toujours l’intensité sporadique.', author: 'Sénèque' },
    { text: 'L’attention est ta ressource souveraine : protège tes deux premières heures.', author: 'Cal Newport' },
    { text: 'Agis comme la personne que tu veux devenir dans trois ans, dès le premier bloc du matin.', author: 'Protocole 1 Jour' }
  ];

  function pad2(n) { return String(n).padStart(2, '0'); }
  function isoOf(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function todayIso() { return isoOf(new Date()); }
  function addDaysIso(iso, delta) {
    const p = String(iso || todayIso()).split('-').map(Number);
    const d = new Date(p[0], (p[1] || 1) - 1, (p[2] || 1) + delta);
    return isoOf(d);
  }
  function monthKeyOf(d) {
    const dt = d || new Date();
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
  }
  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createDefaultData() {
    const t0 = todayIso();
    const t1 = addDaysIso(t0, 1);
    const t2 = addDaysIso(t0, 2);
    const tm1 = addDaysIso(t0, -1);
    const mk = monthKeyOf(new Date());
    const todayDay = new Date().getDate();

    const makeChecks = pattern => {
      const obj = {};
      for (let d = 1; d <= todayDay; d++) {
        if (pattern(d)) obj[String(d)] = true;
      }
      return obj;
    };

    return {
      schemaVersion: 3,
      updatedAt: new Date().toISOString(),
      settings: {
        userName: 'My Reality',
        monthlyBudget: 2200,
        quoteIndex: new Date().getDate() % DAILY_QUOTES.length,
        waveConfig: {
          waveRadius: 96,
          pullStrength: 34,
          pushStrength: 18,
          maxScale: 1.24,
          arcRadius: 74,
          springStiffness: 0.24,
          springDamping: 0.72,
          rowPitch: 48,
          hapticsEnabled: true
        }
      },
      // 01 · AGENDA (créneaux datés + victoires par date, parité PC)
      events: [
        { id: 'ev_1', date: t0, start: '08:30', end: '11:30', title: '🔥 DEEP WORK 1 : Victoire N°1', category: 'Focus', notes: 'Priorité absolue · aucune distraction', attachment: '', notificationEve: { enabled: false, time: '20:00' }, done: false },
        { id: 'ev_2', date: t0, start: '11:45', end: '12:30', title: 'Point exécution & coordination', category: 'Direction', notes: 'Revue priorités hebdomadaires.', attachment: '', notificationEve: { enabled: false, time: '20:00' }, done: false },
        { id: 'ev_3', date: t0, start: '14:00', end: '16:30', title: 'Production produit & livrable Q1', category: 'Projet', notes: 'Finaliser la version prête au test.', attachment: '', notificationEve: { enabled: true, time: '20:30' }, done: false },
        { id: 'ev_4', date: t0, start: '18:00', end: '19:00', title: 'Entraînement physique & vitalité', category: 'Santé', notes: 'Force + mobilité 15 min.', attachment: '', notificationEve: { enabled: false, time: '20:00' }, done: false },
        { id: 'ev_5', date: t1, start: '09:00', end: '11:30', title: 'Session stratégie & vision 3 ans', category: 'Stratégie', notes: 'Bilan trimestriel et cap.', attachment: '', notificationEve: { enabled: true, time: '21:00' }, done: false },
        { id: 'ev_6', date: t2, start: '10:00', end: '11:00', title: 'Revue système & sauvegarde USB', category: 'Personnel', notes: 'Export JSON local + nettoyage.', attachment: '', notificationEve: { enabled: false, time: '20:00' }, done: false }
      ],
      dailyVictories: {},
      // 02 · COCKPIT
      ruleOfThree: [
        { id: 'v1', text: 'Finaliser la proposition stratégique prioritaire', done: true },
        { id: 'v2', text: 'Compléter 90 minutes de Deep Work ininterrompu', done: false },
        { id: 'v3', text: 'Clôture du soir & préparation des 3 Victoires J+1', done: false }
      ],
      tomorrowVictories: [
        { id: 'tv1', text: 'Déployer la nouvelle itération produit', done: false },
        { id: 'tv2', text: 'Revue complète des indicateurs hebdomadaires', done: false },
        { id: 'tv3', text: 'Session lecture stratégique 45 min', done: false }
      ],
      tomorrowPrepared: false,
      schedule: [
        { id: 'sc_1', time: '07:00 - 08:15', title: 'Routine matinale & clarté mentale', desc: 'Hydratation, silence, cap du jour', priority: 4, done: true },
        { id: 'sc_2', time: '08:30 - 11:00', title: 'DEEP WORK I · Victoire N°1', desc: 'Bloc haute valeur sans distraction', priority: 1, done: true },
        { id: 'sc_3', time: '11:15 - 12:30', title: 'Coordination & messages essentiels', desc: 'Traitement rapide en lot', priority: 3, done: false },
        { id: 'sc_4', time: '14:00 - 16:30', title: 'DEEP WORK II · Victoire N°2', desc: 'Avancement projet majeur', priority: 2, done: false },
        { id: 'sc_5', time: '18:00 - 19:00', title: 'Sport & vitalité physique', desc: 'Renforcement & récupération', priority: 4, done: false },
        { id: 'sc_6', time: '21:00 - 21:30', title: 'Clôture & rituel J+1', desc: 'Bilan, Top 3 de demain, déconnexion', priority: 5, done: false }
      ],
      // 03 · TO-DO LISTE GÉNÉRALE (5 priorités : bonus, normal, important, urgent, done)
      generalTodos: [
        { id: 'td_1', code: 'MR-101', text: 'Valider le livrable prioritaire avant 18h', status: 'urgent', done: false, space: 'Direction', tag: 'CLIENT', dueDate: t0, starred: true, notes: 'Vérifier les 3 indicateurs clés avant envoi.', subtasks: [{ id: 'st1', text: 'Relire synthèse', done: true }, { id: 'st2', text: 'Exporter PDF final', done: false }], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_2', code: 'MR-102', text: 'Boucler la revue prioritaire de la semaine', status: 'urgent', done: false, space: 'Direction', tag: 'CAP', dueDate: tm1, starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_3', code: 'MR-103', text: 'Structurer la feuille de route du trimestre', status: 'important', done: false, space: 'Produit', tag: 'STRATÉGIE', dueDate: t1, starred: true, notes: 'Aligner les jalons avec les 3 projets majeurs.', subtasks: [{ id: 'st3', text: 'Jalons M1', done: true }, { id: 'st4', text: 'Jalons M2', done: false }], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_4', code: 'MR-104', text: 'Optimiser la routine de sauvegarde locale USB', status: 'important', done: false, space: 'Opérations', tag: 'SYSTÈME', dueDate: t2, starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_5', code: 'MR-105', text: 'Mettre à jour la base de connaissances', status: 'normal', done: false, space: 'Opérations', tag: 'DOCS', dueDate: '', starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_6', code: 'MR-106', text: 'Archiver les notes de la semaine passée', status: 'normal', done: false, space: 'Personnel', tag: 'ORGANISATION', dueDate: t2, starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_7', code: 'MR-107', text: 'Explorer des lectures sur la maîtrise attentionnelle', status: 'bonus', done: false, space: 'Personnel', tag: 'VEILLE', dueDate: '', starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() },
        { id: 'td_8', code: 'MR-108', text: 'Définir le protocole matinal 07h00', status: 'done', done: true, space: 'Personnel', tag: 'RITUEL', dueDate: tm1, starred: false, notes: '', subtasks: [], trashed: false, createdAt: new Date().toISOString() }
      ],
      // 04 · PROJETS & WORKFLOWS
      projects: [
        {
          id: 'pr_1',
          title: 'Système Personnel Haute Performance',
          category: 'Architecture',
          priority: 1,
          deadline: addDaysIso(t0, 21),
          vision: 'Unifier agenda, pilotage quotidien, tâches, habitudes et développement pro dans un système 100 % souverain.',
          workflows: [
            { id: 'wf_1', text: 'Consolidation architecture locale PC & Mobile', done: true },
            { id: 'wf_2', text: 'Interface Android tactile à vague magnétique', done: true },
            { id: 'wf_3', text: 'Protocole de sauvegarde USB hebdomadaire', done: false },
            { id: 'wf_4', text: 'Revue mensuelle automatisée des 10 piliers', done: false }
          ]
        },
        {
          id: 'pr_2',
          title: 'Expansion Professionnelle & Offre Premium',
          category: 'Stratégie',
          priority: 1,
          deadline: addDaysIso(t0, 45),
          vision: 'Positionner une offre claire, mesurable et à forte valeur ajoutée.',
          workflows: [
            { id: 'wf_5', text: 'Cartographie des résultats clients clés', done: true },
            { id: 'wf_6', text: 'Création du dossier de présentation exécutif', done: false },
            { id: 'wf_7', text: 'Plan de prospection ciblée 30 jours', done: false }
          ]
        },
        {
          id: 'pr_3',
          title: 'Condition Physique & Endurance 2026',
          category: 'Santé',
          priority: 2,
          deadline: addDaysIso(t0, 90),
          vision: 'Maintenir 4 séances hebdomadaires et un sommeil régulier.',
          workflows: [
            { id: 'wf_8', text: 'Programme force 4 jours structuré', done: true },
            { id: 'wf_9', text: 'Suivi charges progressives chaque semaine', done: false }
          ]
        }
      ],
      // 05 · NOTES & DOSSIERS PERSONNALISÉS
      noteFolders: ['Stratégie', 'Système', 'Projets', 'Personnel', 'Archives'],
      notes: [
        { id: 'nt_1', title: 'Principes d’exécution quotidienne', folder: 'Stratégie', pinned: true, tags: ['Focus', 'Règles'], content: '## Règles de base\n1. Définir les 3 Victoires la veille.\n2. Protéger les 2 premières heures de la matinée.\n3. Mesurer les actions réelles plutôt que les intentions.\n4. Réduire le bruit visuel au strict essentiel.', updatedAt: new Date().toISOString() },
        { id: 'nt_2', title: 'Check-list revue hebdomadaire', folder: 'Système', pinned: true, tags: ['Revue'], content: '- Vider la boîte de réception tâches.\n- Vérifier le taux d’habitudes mensuel.\n- Exporter une copie locale de sécurité sur clé USB.\n- Calibrer les 3 priorités de la semaine suivante.', updatedAt: new Date().toISOString() },
        { id: 'nt_3', title: 'Idées d’amélioration produit', folder: 'Projets', pinned: false, tags: ['Produit'], content: 'Explorer des gestes rapides à une main pour la prise de note instantanée et le pilotage rapide.', updatedAt: new Date().toISOString() }
      ],
      // 06 · HABITUDES & RITUELS PRO (PARITÉ PC HABIT TRACKER PRO)
      habitMonthKey: mk,
      habitTrackerMeta: {
        goalPct: 80,
        showGoalLine: true
      },
      habits: [
        { id: 'hb_1', emoji: '⏰', name: 'Wake up at 5', goal: 26, note: 'Réveil net sans snooze, verre d’eau immédiat.', checks: { [mk]: makeChecks(d => d % 5 !== 0) } },
        { id: 'hb_2', emoji: '🛏️', name: 'Make my bed', goal: 28, note: 'Première victoire ordonnée en 60 secondes.', checks: { [mk]: makeChecks(d => d !== 4) } },
        { id: 'hb_3', emoji: '📵', name: 'Not Scrolling', goal: 24, note: 'Zéro scroll passif avant 11h00.', checks: { [mk]: makeChecks(d => d % 4 !== 0) } },
        { id: 'hb_4', emoji: '🧠', name: '90 min Deep Work', goal: 24, note: 'Bloc prioritaire sans notifications.', checks: { [mk]: makeChecks(d => d % 4 !== 1) } },
        { id: 'hb_5', emoji: '🏋️', name: 'Workout', goal: 20, note: 'Force, cardio ou mobilité 45 min.', checks: { [mk]: makeChecks(d => d % 2 === 1 || d % 6 === 0) } },
        { id: 'hb_6', emoji: '📚', name: 'Reading 30 min', goal: 25, note: 'Lecture stratégique ou biographie.', checks: { [mk]: makeChecks(d => d % 3 !== 0) } },
        { id: 'hb_7', emoji: '🌕', name: 'Préparation J+1', goal: 28, note: 'Verrouiller le Top 3 de demain avant 22h.', checks: { [mk]: makeChecks(d => d !== 3 && d !== 8) } }
      ],
      // 07 · DÉVELOPPEMENT PRO COMPLET (10 PILIERS + CAP + LECTURES + PROTOCOLE 1J + FORMATIONS)
      pillars: [
        { id: 'conscience', name: 'Clarté & Présence', score: 8, color: '#0066ff' },
        { id: 'discipline', name: 'Discipline d’Exécution', score: 8, color: '#ff5f00' },
        { id: 'energie', name: 'Énergie & Vitalité', score: 7, color: '#10b981' },
        { id: 'focus', name: 'Focus Profond', score: 8, color: '#38bdf8' },
        { id: 'finances', name: 'Maîtrise Financière', score: 7, color: '#f59e0b' },
        { id: 'creation', name: 'Création & Produit', score: 9, color: '#8b5cf6' },
        { id: 'relations', name: 'Réseau & Leadership', score: 7, color: '#ec4899' },
        { id: 'apprentissage', name: 'Apprentissage Continu', score: 8, color: '#14b8a6' },
        { id: 'equilibre', name: 'Calme & Détachement', score: 7, color: '#6366f1' },
        { id: 'vision', name: 'Vision Stratégique', score: 9, color: '#f43f5e' }
      ],
      affirmation: 'Je construis ma discipline chaque jour par des actions simples, mesurées et constantes.',
      dailyGratitude: {
        date: t0,
        g1: 'Clarté sur mon système d’exécution PC & Mobile.',
        g2: 'Énergie stable pour tenir mes engagements.',
        g3: 'Progression concrète sur mes projets prioritaires.',
        lesson: 'Un système visuellement structuré supprime la friction au démarrage.'
      },
      introspections: [
        { id: 'in_1', date: t0, lesson: 'Un système visuellement calme réduit drastiquement la friction mentale au démarrage.', gratitude: 'Progression constante sur l’outil personnel.', adjustment: 'Protéger le bloc 08h30-11h00 en mode avion.' }
      ],
      learnings: [
        { id: 'lr_1', title: 'Atomic Habits — James Clear', kind: 'Livre', status: 'En cours', progress: 68, note: '1 % mieux chaque jour grâce aux systèmes plutôt qu’aux seuls objectifs.' },
        { id: 'lr_2', title: 'Deep Work — Cal Newport', kind: 'Livre', status: 'Terminé', progress: 100, note: 'La capacité à se concentrer sans distraction devient un avantage rare.' },
        { id: 'lr_3', title: 'Architecture de Systèmes Personnels', kind: 'Compétence', status: 'En cours', progress: 80, note: 'Standardiser les revues quotidiennes et hebdomadaires.' }
      ],
      protocol1DayAnswers: {},
      courseAnswers: {},
      // 08 · FOCUS DEEP WORK
      focusSessions: [
        { id: 'fs_1', date: t0, label: 'Architecture mobile', minutes: 45, distractions: 0, completedAt: new Date().toISOString() },
        { id: 'fs_2', date: tm1, label: 'Revue stratégique Q1', minutes: 60, distractions: 1, completedAt: new Date().toISOString() }
      ],
      // 09 · MON BOT (INTERFACE CHAT PRÊTE + HISTORIQUE LOCAL)
      botConfig: {
        botName: 'Mon Bot · My Reality',
        endpoint: '',
        model: 'Mode Local (en attente connexion)',
        systemPrompt: 'Assistant exécutif personnel My Reality : clair, structuré, direct et orienté action.'
      },
      botThreads: [
        {
          id: 'th_main',
          title: 'Session Principale',
          updatedAt: new Date().toISOString(),
          messages: [
            {
              id: 'm_welcome',
              role: 'assistant',
              time: new Date().toISOString(),
              text: 'Interface **Mon Bot** prête.\n\nEn attendant le branchement de votre moteur IA final, je peux déjà lire votre agenda local en temps réel :\n• Tapez **/bilan** pour votre synthèse du jour\n• Tapez **/agenda** pour vos créneaux du jour\n• Tapez **/urgences** pour vos tâches urgentes\n• Tapez **/habitudes** pour vos rituels restants\n• Ou posez-moi directement une question sur votre organisation.'
            }
          ]
        }
      ],
      // Coffre local privé (accessible depuis 09 · Logiciels)
      vaultItems: [
        { id: 'vl_1', title: 'Règles de sécurité & clé USB', tag: 'SYSTÈME', content: 'Exporter le fichier JSON local chaque dimanche soir sur la clé USB principale.', updatedAt: new Date().toISOString() },
        { id: 'vl_2', title: 'Vision long terme 3 ans', tag: 'CAP', content: 'Souveraineté opérationnelle, clarté mentale et exécution constante.', updatedAt: new Date().toISOString() }
      ],
      // Données financières/sport conservées pour compatibilité complète sauvegarde USB & Outils
      expenses: [
        { id: 'ex_1', date: t0, label: 'Logement & charges fixes', amount: 880, category: 'Fixe' },
        { id: 'ex_2', date: t0, label: 'Alimentation & nutrition', amount: 245, category: 'Essentiel' }
      ],
      sportSessions: [
        { id: 'sp_1', date: t0, title: 'Force Haut du Corps', duration: 55, intensity: 8, exercises: 'Tractions 4x10 · Développé 4x8 · Gainage 3x90s' }
      ]
    };
  }

  function createStore() {
    let data = null;
    const listeners = new Set();

    function notify(reason) {
      listeners.forEach(fn => {
        try { fn(data, reason); } catch (e) { }
      });
    }

    function migrate(raw) {
      const def = createDefaultData();
      if (!raw || typeof raw !== 'object') return def;

      const merged = Object.assign({}, def, raw);
      merged.settings = Object.assign({}, def.settings, raw.settings || {});
      merged.settings.waveConfig = Object.assign({}, def.settings.waveConfig, (raw.settings && raw.settings.waveConfig) || {});
      merged.habitTrackerMeta = Object.assign({}, def.habitTrackerMeta, raw.habitTrackerMeta || {});
      merged.dailyGratitude = Object.assign({}, def.dailyGratitude, raw.dailyGratitude || {});
      merged.botConfig = Object.assign({}, def.botConfig, raw.botConfig || {});
      if (!merged.protocol1DayAnswers || typeof merged.protocol1DayAnswers !== 'object') merged.protocol1DayAnswers = {};
      if (!merged.courseAnswers || typeof merged.courseAnswers !== 'object') merged.courseAnswers = {};

      if (!Array.isArray(merged.events)) merged.events = def.events;
      if (!merged.dailyVictories || typeof merged.dailyVictories !== 'object') merged.dailyVictories = {};
      if (!Array.isArray(merged.ruleOfThree)) merged.ruleOfThree = def.ruleOfThree;
      if (!Array.isArray(merged.tomorrowVictories)) merged.tomorrowVictories = def.tomorrowVictories;
      if (!Array.isArray(merged.schedule)) merged.schedule = def.schedule;
      if (!Array.isArray(merged.generalTodos)) merged.generalTodos = def.generalTodos;
      if (!Array.isArray(merged.projects)) merged.projects = def.projects;
      if (!Array.isArray(merged.noteFolders) || !merged.noteFolders.length) merged.noteFolders = def.noteFolders.slice();
      if (!Array.isArray(merged.notes)) merged.notes = def.notes;
      if (!Array.isArray(merged.habits)) merged.habits = def.habits;
      if (!Array.isArray(merged.pillars)) merged.pillars = def.pillars;
      if (!Array.isArray(merged.introspections)) merged.introspections = def.introspections;
      if (!Array.isArray(merged.learnings)) merged.learnings = def.learnings;
      if (!Array.isArray(merged.focusSessions)) merged.focusSessions = def.focusSessions;
      if (!Array.isArray(merged.botThreads) || !merged.botThreads.length) merged.botThreads = def.botThreads;
      if (!Array.isArray(merged.vaultItems)) merged.vaultItems = def.vaultItems;
      if (!Array.isArray(merged.expenses)) merged.expenses = def.expenses;
      if (!Array.isArray(merged.sportSessions)) merged.sportSessions = def.sportSessions;

      // Garantir des IDs strictement uniques sur generalTodos (évite tout bug de coche croisée)
      const validSt = ['bonus', 'normal', 'important', 'urgent', 'done'];
      let maxNum = 100;
      const seenTodoIds = new Set();
      merged.generalTodos.forEach(t => {
        if (t && t.code) {
          const m = String(t.code).match(/(\d+)$/);
          if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
        }
      });
      merged.generalTodos.forEach((t, idx) => {
        if (!t || typeof t !== 'object') return;
        let idStr = String(t.id || '');
        if (!idStr || seenTodoIds.has(idStr)) {
          idStr = `td_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
          t.id = idStr;
        }
        seenTodoIds.add(idStr);

        if (!validSt.includes(t.status)) {
          if (t.done) t.status = 'done';
          else if (t.status === 'review' || t.priority === 'critical') t.status = 'urgent';
          else if (t.status === 'in_progress' || t.priority === 'high') t.status = 'important';
          else t.status = 'normal';
        }
        if (t.status === 'done') t.done = true;
        else t.done = !!t.done;
        if (!t.code) { maxNum += 1; t.code = `MR-${maxNum}`; }
        if (!Array.isArray(t.subtasks)) t.subtasks = [];
        if (typeof t.space !== 'string') t.space = 'Direction';
        if (typeof t.tag !== 'string') t.tag = '';
        if (typeof t.dueDate !== 'string') t.dueDate = '';
        if (typeof t.notes !== 'string') t.notes = '';
        t.starred = !!t.starred;
        t.trashed = !!t.trashed;
      });

      // Normaliser les emojis et notes des habitudes
      const fallbackEmojis = ['⏰', '🛏️', '📵', '🧠', '🏋️', '📚', '🌕', '💧', '🎯', '🔥'];
      merged.habits.forEach((h, i) => {
        if (!h || typeof h !== 'object') return;
        if (!h.id) h.id = uid('hb');
        if (!h.emoji) h.emoji = fallbackEmojis[i % fallbackEmojis.length];
        if (typeof h.note !== 'string') h.note = '';
        if (!h.goal) h.goal = 25;
        if (!h.checks || typeof h.checks !== 'object') h.checks = {};
      });

      // Normaliser les couleurs des 10 piliers
      const defaultColors = def.pillars.map(p => p.color);
      merged.pillars.forEach((p, i) => {
        if (!p || typeof p !== 'object') return;
        if (!p.color) p.color = defaultColors[i % defaultColors.length];
      });

      // Normaliser les priorités des blocs Cockpit
      merged.schedule.forEach(s => {
        if (!s || typeof s !== 'object') return;
        if (!s.priority) s.priority = 3;
      });

      return merged;
    }

    function applyPcObject(target, pc, dp) {
      if (pc && typeof pc === 'object') {
        if (Array.isArray(pc.generalTodos) && pc.generalTodos.length) target.generalTodos = pc.generalTodos;
        if (Array.isArray(pc.ruleOfThree) && pc.ruleOfThree.length) {
          target.ruleOfThree = pc.ruleOfThree.map((r, i) => ({ id: `v_${i}`, text: r.text || '', done: !!r.done }));
        }
        if (Array.isArray(pc.tomorrowVictories) && pc.tomorrowVictories.length) {
          target.tomorrowVictories = pc.tomorrowVictories.map((r, i) => ({ id: `tv_${i}`, text: r.text || '', done: !!r.done }));
        }
        if (Array.isArray(pc.schedule) && pc.schedule.length) target.schedule = pc.schedule;
        if (Array.isArray(pc.projects) && pc.projects.length) target.projects = pc.projects;
        if (Array.isArray(pc.notes) && pc.notes.length) target.notes = pc.notes;
        if (Array.isArray(pc.pillars) && pc.pillars.length) {
          target.pillars = pc.pillars.map((p, i) => ({
            id: p.id || `p_${i}`,
            name: p.name || 'Pilier',
            score: Number(p.score) || 7,
            color: p.color || target.pillars[i % target.pillars.length]?.color || '#0066ff'
          }));
        }
      }
      if (dp && typeof dp === 'object') {
        if (Array.isArray(dp.habits) && dp.habits.length) target.habits = dp.habits;
        if (Array.isArray(dp.learnings) && dp.learnings.length) target.learnings = dp.learnings;
        if (typeof dp.affirmation === 'string' && dp.affirmation) target.affirmation = dp.affirmation;
        if (dp.gratitude && typeof dp.gratitude === 'object') target.dailyGratitude = Object.assign(target.dailyGratitude, dp.gratitude);
        if (dp.programAnswers && typeof dp.programAnswers === 'object') target.protocol1DayAnswers = dp.programAnswers;
      }
    }

    function load() {
      try {
        const rawStr = global.localStorage.getItem(STORAGE_KEY);
        if (rawStr) {
          data = migrate(JSON.parse(rawStr));
          return data;
        }
        const pcStr = global.localStorage.getItem(LEGACY_PC_KEY);
        const dpStr = global.localStorage.getItem(LEGACY_DP_KEY);
        if (pcStr || dpStr) {
          const seed = createDefaultData();
          applyPcObject(seed, pcStr ? JSON.parse(pcStr) : null, dpStr ? JSON.parse(dpStr) : null);
          data = migrate(seed);
          save('init_from_pc');
          return data;
        }
      } catch (e) { }
      data = createDefaultData();
      save('init_default');
      return data;
    }

    function save(reason) {
      if (!data) return;
      data.updatedAt = new Date().toISOString();
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) { }
      notify(reason || 'save');
    }

    function getData() {
      if (!data) load();
      return data;
    }

    function subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }

    function getWaveConfig() {
      return Object.assign({}, getData().settings.waveConfig);
    }

    function updateWaveConfig(partial) {
      const d = getData();
      d.settings.waveConfig = Object.assign({}, d.settings.waveConfig, partial || {});
      save('wave_config');
      return d.settings.waveConfig;
    }

    function getCategoryMeta(catName) {
      return AGENDA_CATEGORIES.find(c => c.id === catName) || AGENDA_CATEGORIES[0];
    }

    function getDailyQuote() {
      const d = getData();
      const idx = Math.abs(Number(d.settings.quoteIndex) || 0) % DAILY_QUOTES.length;
      return DAILY_QUOTES[idx];
    }

    function nextDailyQuote() {
      const d = getData();
      d.settings.quoteIndex = ((Number(d.settings.quoteIndex) || 0) + 1) % DAILY_QUOTES.length;
      save('quote_next');
      return getDailyQuote();
    }

    function getQuickStats() {
      const d = getData();
      const t0 = todayIso();
      const mk = monthKeyOf(new Date());
      const dayStr = String(new Date().getDate());

      const todayEvents = d.events.filter(e => e.date === t0).length;
      const victoriesDone = d.ruleOfThree.filter(v => v.done).length;
      const activeTodos = d.generalTodos.filter(t => !t.trashed);
      const openTodos = activeTodos.filter(t => !t.done && t.status !== 'done').length;
      const urgentTodos = activeTodos.filter(t => !t.done && t.status === 'urgent').length;

      let wfTotal = 0;
      let wfDone = 0;
      d.projects.forEach(p => {
        (p.workflows || []).forEach(w => {
          wfTotal += 1;
          if (w.done) wfDone += 1;
        });
      });
      const projectProgress = wfTotal ? Math.round((wfDone / wfTotal) * 100) : 0;

      const habitTotal = d.habits.length;
      const habitTodayDone = d.habits.filter(h => {
        if (!h.checks) return false;
        return !!(h.checks[mk] && h.checks[mk][dayStr]) || !!h.checks[t0];
      }).length;
      const habitTodayPct = habitTotal ? Math.round((habitTodayDone / habitTotal) * 100) : 0;

      const pillarAvg = d.pillars.length
        ? (d.pillars.reduce((acc, p) => acc + (Number(p.score) || 0), 0) / d.pillars.length).toFixed(1)
        : '0.0';

      const focusMinutesToday = d.focusSessions
        .filter(s => s.date === t0)
        .reduce((acc, s) => acc + (Number(s.minutes) || 0), 0);

      const botMessagesCount = (d.botThreads || []).reduce((acc, th) => acc + ((th.messages || []).length), 0);

      const schedDone = d.schedule.filter(s => s.done).length;
      const schedPct = d.schedule.length ? (schedDone / d.schedule.length) * 100 : 0;
      const vicPct = d.ruleOfThree.length ? (victoriesDone / d.ruleOfThree.length) * 100 : 0;
      const globalScore = Math.round((vicPct * 0.4) + (habitTodayPct * 0.35) + (schedPct * 0.25));

      const monthPrefix = t0.slice(0, 7);
      const monthExpenses = Math.round(
        d.expenses
          .filter(e => String(e.date || '').startsWith(monthPrefix))
          .reduce((acc, e) => acc + (Number(e.amount) || 0), 0)
      );
      const budgetRemaining = Math.max(0, Math.round((Number(d.settings.monthlyBudget) || 2000) - monthExpenses));

      return {
        todayEvents,
        victoriesDone,
        openTodos,
        urgentTodos,
        projectCount: d.projects.length,
        projectProgress,
        notesCount: d.notes.length,
        habitTotal,
        habitTodayDone,
        habitTodayPct,
        pillarAvg,
        focusMinutesToday,
        focusSessionsCount: d.focusSessions.length,
        botMessagesCount,
        monthExpenses,
        budgetRemaining,
        sportSessionsCount: d.sportSessions.length,
        globalScore
      };
    }

    function exportBackupJson() {
      const payload = {
        format: 'MY_REALITY_MOBILE_OS_BACKUP_V2',
        exportedAt: new Date().toISOString(),
        data: getData()
      };
      return JSON.stringify(payload, null, 2);
    }

    function importBackupJson(jsonString) {
      const parsed = JSON.parse(String(jsonString || ''));
      if (!parsed || typeof parsed !== 'object') throw new Error('Format JSON invalide');

      if (parsed.data && typeof parsed.data === 'object') {
        data = migrate(parsed.data);
      } else if (parsed.localStorage && (parsed.localStorage[LEGACY_PC_KEY] || parsed.localStorage[LEGACY_DP_KEY])) {
        const next = createDefaultData();
        const pc = parsed.localStorage[LEGACY_PC_KEY] ? JSON.parse(parsed.localStorage[LEGACY_PC_KEY]) : null;
        const dp = parsed.localStorage[LEGACY_DP_KEY] ? JSON.parse(parsed.localStorage[LEGACY_DP_KEY]) : null;
        applyPcObject(next, pc, dp);
        data = migrate(next);
      } else {
        data = migrate(parsed);
      }
      save('import_backup');
      return data;
    }

    function resetAllData() {
      data = createDefaultData();
      save('reset');
      return data;
    }

    function getStorageUsageBytes() {
      try {
        const s = global.localStorage.getItem(STORAGE_KEY) || '';
        return s.length * 2;
      } catch (e) {
        return 0;
      }
    }

    load();

    return {
      STORAGE_KEY,
      AGENDA_CATEGORIES,
      DAILY_QUOTES,
      todayIso,
      addDaysIso,
      monthKeyOf,
      uid,
      getData,
      save,
      subscribe,
      getWaveConfig,
      updateWaveConfig,
      getCategoryMeta,
      getDailyQuote,
      nextDailyQuote,
      getQuickStats,
      exportBackupJson,
      importBackupJson,
      resetAllData,
      getStorageUsageBytes
    };
  }

  global.MrosStore = {
    create: createStore,
    AGENDA_CATEGORIES,
    DAILY_QUOTES,
    todayIso,
    addDaysIso,
    monthKeyOf,
    uid
  };
})(window);
