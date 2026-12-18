// DONNÉES PAR DÉFAUT DU SYSTÈME (AVEC LES 10 PILIERS ET GESTION PERMANENTE DE L'ACTIVITÉ)
const defaultData = {
    settings: {
        reminderTime: "20:30",
        reminderEnabled: true,
        initialConfigDone: true,
        lastReminderDismissedDate: null,
        agendaCellTheme: {
            hex: "#00010A",
            useGradient: true,
            useWeekend: true
        },
        agendaLeftBlockTheme: {
            hex: "#00020F",
            useGradient: false
        },
        sidebarBgTheme: {
            hex: "#000000"
        },
        topNavBgTheme: {
            hex: "#020508",
            useGradient: true
        },
        agendaFrameTheme: {
            hex: "#000000",
            useRgb: true
        },
        agendaBgTheme: {
            hex: "#3D3762",
            useRgb: false
        },
        agendaCanvasTheme: {
            hex: "#0431C3"
        },
        notesCanvasTheme: {
            hex: "#0C1018"
        },
        cockpitCanvasTheme: {
            hex: "#0431C3"
        },
        linkCanvasBackgrounds: false,
        weekdayMotifTheme: {
            hex: "#000000"
        },
        defaultThemeV20261216v9Applied: true
    },
    currentDate: new Date().toISOString().slice(0, 10),
    tomorrowPrepared: false,
    tomorrowPreparationTimestamp: null,
    pillars: [
        { id: "conscience", name: "Niveau de Conscience & Éveil", score: 7, color: "#a855f7" },
        { id: "manifestation", name: "Pouvoir de Manifestation", score: 6, color: "#f59e0b" },
        { id: "abondance", name: "Abondance & Prospérité", score: 7, color: "#10b981" },
        { id: "intuition", name: "Intuition & Guidance Intérieure", score: 8, color: "#38bdf8" },
        { id: "energie", name: "Énergie Vibratoire & Aura", score: 7, color: "#f43f5e" },
        { id: "meditation", name: "Méditation & Présence", score: 8, color: "#6366f1" },
        { id: "gratitude", name: "Gratitude & Alignement", score: 9, color: "#14b8a6" },
        { id: "detachement", name: "Détachement & Lâcher-Prise", score: 6, color: "#a5b4fc" },
        { id: "connexion", name: "Connexion Universelle & Foi", score: 7, color: "#fb923c" },
        { id: "creation", name: "Création Consciente & Vision", score: 8, color: "#c084fc" }
    ],
    ruleOfThree: [
        { text: "Finaliser la proposition stratégique client", done: true },
        { text: "Séance de renforcement musculaire 45 min", done: false },
        { text: "Rédiger le plan d'action du Q1 dans My Reality", done: false }
    ],
    tomorrowVictories: [
        { text: "Avancer sur le prototype de mon nouveau projet", done: false },
        { text: "Course à pied 5 km allure soutenue", done: false },
        { text: "Bilan financier hebdomadaire & clôture", done: false }
    ],
    schedule: [
        { id: 1, time: "07h30 - 08h30", title: "☀️ Mise en route & Hydratation", desc: "Eau, lumière du jour, revue des objectifs du jour", done: true },
        { id: 2, time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans téléphone ni distractions sur la tâche N°1", done: true },
        { id: 3, time: "11h15 - 12h15", title: "📩 Messages, appels & administratif", desc: "Traiter les emails, suivis clients et tâches rapides", done: true },
        { id: 4, time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Développement, contenu, offre ou amélioration produit", done: false },
        { id: 5, time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance de sport, musculation ou course à pied", done: false },
        { id: 6, time: "20h30 - 21h15", title: "📖 Lecture & Préparation de demain", desc: "20 pages de lecture, bilan rapide et plan du lendemain", done: false }
    ],
    tomorrowSchedule: [
        { id: 101, time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans distractions sur la priorité du matin", done: false },
        { id: 102, time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Avancer sur le livrable principal de la semaine", done: false },
        { id: 103, time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance physique et récupération active", done: false }
    ],
    habits: [
        {
            id: 1,
            name: "Sommeil Réparateur",
            description: "7h30+ de sommeil profond et extinction des écrans",
            target: "Quotidien",
            pillar: "Santé, Énergie & Corps",
            done: false,
            streak: 12,
            history: {}
        },
        {
            id: 2,
            name: "Sport & Vitalité",
            description: "30 min de sport, renforcement ou marche rapide",
            target: "Quotidien",
            pillar: "Santé, Énergie & Corps",
            done: false,
            streak: 8,
            history: {}
        },
        {
            id: 3,
            name: "Focus Deep Work",
            description: "2h de Deep Work sans téléphone ni notification",
            target: "Lun - Ven",
            pillar: "Maintien des habitudes",
            done: false,
            streak: 15,
            history: {}
        },
        {
            id: 4,
            name: "Lecture Enrichissante",
            description: "20 min de lecture philosophique, technique ou financière",
            target: "Quotidien",
            pillar: "Compétences & Intellect",
            done: false,
            streak: 6,
            history: {}
        },
        {
            id: 5,
            name: "Détachement & Sérénité",
            description: "10 min de méditation, journaling stoïcien ou lâcher-prise",
            target: "Quotidien",
            pillar: "Détachement de l'ego",
            done: false,
            streak: 9,
            history: {}
        },
        {
            id: 6,
            name: "Rituel de Préparation J+1",
            description: "Préparer mes 3 victoires du lendemain et mon emploi du temps",
            target: "Chaque soir",
            pillar: "Maintien des habitudes",
            done: false,
            streak: 5,
            history: {}
        }
    ],
    projects: [
        {
            id: 1,
            title: "Devenir financièrement indépendant",
            description: "Construction d'un portefeuille de revenus décorrélés et d'un patrimoine solide.",
            objective: "Générer 5 000 €/mois de revenus passifs et sécuriser 12 mois de trésorerie.",
            vision: "Liberté d'action totale, sérénité d'esprit, temps disponible pour mes priorités de vie.",
            pillar: "finance",
            pillarLabel: "Finances & Patrimoine",
            deadline: "2027-12-31",
            priority: 1,
            workflows: [
                { id: 101, title: "Développer une activité", done: true },
                { id: 102, title: "Créer une source de revenus récurrents", done: true },
                { id: 103, title: "Développer mes compétences clés", done: false },
                { id: 104, title: "Construire une épargne de sécurité", done: true },
                { id: 105, title: "Développer mon réseau stratégique", done: false }
            ]
        },
        {
            id: 2,
            title: "Transformation Physique & Énergie Athlétique",
            description: "Corps sec, endurant, puissant et niveau d'énergie constant toute la journée.",
            objective: "Atteindre 12% de masse grasse, courir 10km sous les 45 min et 100 pompes.",
            vision: "Une santé inaltérable, clarté mentale d'acier et énergie vitale au zénith.",
            pillar: "sante",
            pillarLabel: "Santé, Énergie & Corps",
            deadline: "2027-06-30",
            priority: 2,
            workflows: [
                { id: 201, title: "Plan nutritionnel strict & zéro sucre raffiné", done: true },
                { id: 202, title: "Programme 4 séances hebdomadaires en salle", done: true },
                { id: 203, title: "Sanctuarisation de 8h de sommeil chaque nuit", done: false },
                { id: 204, title: "Bilan sanguin trimestriel complet", done: false }
            ]
        },
        {
            id: 3,
            title: "Maîtrise Mentale & Détachement de l'Ego",
            description: "Développer l'impassibilité stoïcienne, la sérénité et la lucidité décisionnelle.",
            objective: "Éliminer les réactions émotionnelles impulsives et pratiquer le recul quotidien.",
            vision: "Calme olympien face aux tempêtes, alignement intérieur et action pure sans ego.",
            pillar: "ego",
            pillarLabel: "Détachement de l'ego",
            deadline: "2027-12-31",
            priority: 3,
            workflows: [
                { id: 301, title: "Journaling matinal : analyse de mes réactions", done: true },
                { id: 302, title: "Pratique du silence et de l'écoute active", done: false },
                { id: 303, title: "Méditation 15 min de pleine conscience", done: false }
            ]
        }
    ],
    okrs: [],
    notes: {
        pages: [],
        folders: ['📋 Projets', '💡 Idées', '📌 Important', '📝 Notes'],
        activePageId: null
    },
    gratitudeJournal: [],
    affirmations: [],
    generalTodos: [],
    activityLogs: [
        {
            id: 1,
            timestamp: new Date().toISOString(),
            dateStr: new Date().toISOString().slice(0, 10),
            timeStr: new Date().toTimeString().slice(0, 5),
            category: "Système",
            title: "Initialisation de Life OS sur votre ordinateur",
            details: "Système de persistance locale activé avec succès."
        }
    ],
    history: {}
};

// GESTION ET MIGRATION DES DONNÉES
let appData = loadAndMigrateData();
if (typeof window !== 'undefined') {
    window.getAppData = function () { return appData; };
    try {
        Object.defineProperty(window, 'appData', {
            get: function () { return appData; },
            set: function (val) { appData = val; },
            configurable: true
        });
    } catch (e) {
        window.appData = appData;
    }
}

function loadAndMigrateData() {
    const raw = localStorage.getItem('my_life_os_data');
    if (!raw) return JSON.parse(JSON.stringify(defaultData));

    try {
        let data = JSON.parse(raw);

        // Migration vers les nouveaux piliers spirituels
        const newPillarIds = ["conscience", "manifestation", "abondance", "intuition", "energie", "meditation", "gratitude", "detachement", "connexion", "creation"];
        const hasNewPillars = data.pillars.some(p => newPillarIds.includes(p.id));
        if (!hasNewPillars) {
            // Migrer les anciens piliers vers les nouveaux
            data.pillars = JSON.parse(JSON.stringify(defaultData.pillars));
        }

        // Palette de couleurs pour les 10 piliers
        const colorMap = {
            "Niveau de Conscience & Éveil": "#a855f7",
            "Pouvoir de Manifestation": "#f59e0b",
            "Abondance & Prospérité": "#10b981",
            "Intuition & Guidance Intérieure": "#38bdf8",
            "Énergie Vibratoire & Aura": "#f43f5e",
            "Méditation & Présence": "#6366f1",
            "Gratitude & Alignement": "#14b8a6",
            "Détachement & Lâcher-Prise": "#a5b4fc",
            "Connexion Universelle & Foi": "#fb923c",
            "Création Consciente & Vision": "#c084fc",
            // Legacy compat
            "Santé, Énergie & Corps": "#10b981",
            "Finances & Patrimoine": "#f59e0b",
            "Carrière & Entreprise": "#0066ff",
            "Carrière, Business & Ambition": "#0066ff",
            "Relations & Famille": "#f43f5e",
            "Compétences & Intellect": "#8b5cf6",
            "Environnement de Vie": "#06b6d4",
            "Créativité & Passions": "#f97316",
            "Sérénité & Paix Intérieure": "#14b8a6",
            "Maintien des habitudes": "#10e7a8",
            "Détachement de l'ego": "#a5b4fc"
        };

        data.pillars.forEach(p => {
            if (colorMap[p.name]) p.color = colorMap[p.name];
        });

        if (!data.settings) {
            data.settings = {
                reminderTime: "20:30",
                reminderEnabled: true,
                initialConfigDone: true,
                agendaCellTheme: {
                    hex: "#00010A",
                    useGradient: true,
                    useWeekend: true
                },
                agendaLeftBlockTheme: {
                    hex: "#00020F",
                    useGradient: false
                },
                sidebarBgTheme: { hex: "#000000" },
                topNavBgTheme: { hex: "#020508", useGradient: true },
                agendaFrameTheme: { hex: "#000000", useRgb: true },
                agendaBgTheme: { hex: "#3D3762", useRgb: false },
                agendaCanvasTheme: { hex: "#0431C3" },
                notesCanvasTheme: { hex: "#0C1018" },
                cockpitCanvasTheme: { hex: "#0431C3" },
                linkCanvasBackgrounds: false,
                weekdayMotifTheme: { hex: "#000000" },
                defaultThemeV20261217v10Applied: true,
                defaultNotesBgRedV11Applied: true,
                defaultBg0431C3V12Applied: true,
                defaultNotesBgCyanV13Applied: true,
                defaultNotesBgVioletV14Applied: true,
                defaultNotesProPaletteV15Applied: true
            };
        } else {
            if (!data.settings.defaultThemeV20261217v10Applied) {
                data.settings.agendaCellTheme = { hex: "#00010A", useGradient: true, useWeekend: true };
                data.settings.agendaLeftBlockTheme = { hex: "#00020F", useGradient: false };
                data.settings.sidebarBgTheme = { hex: "#000000" };
                data.settings.topNavBgTheme = { hex: "#020508", useGradient: true };
                data.settings.agendaFrameTheme = { hex: "#000000", useRgb: true };
                data.settings.agendaBgTheme = { hex: "#3D3762", useRgb: false };
                data.settings.agendaCanvasTheme = { hex: "#0431C3" };
                data.settings.notesCanvasTheme = { hex: "#0C1018" };
                data.settings.cockpitCanvasTheme = { hex: "#0431C3" };
                data.settings.linkCanvasBackgrounds = false;
                data.settings.weekdayMotifTheme = { hex: "#000000" };
                data.settings.defaultThemeV20261217v10Applied = true;
                data.settings.defaultNotesBgRedV11Applied = true;
                data.settings.defaultBg0431C3V12Applied = true;
                data.settings.defaultNotesBgCyanV13Applied = true;
                data.settings.defaultNotesBgVioletV14Applied = true;
                data.settings.defaultNotesProPaletteV15Applied = true;
            }
            if (!data.settings.defaultBg0431C3V12Applied) {
                data.settings.agendaCanvasTheme = { hex: "#0431C3" };
                data.settings.notesCanvasTheme = { hex: "#0C1018" };
                data.settings.cockpitCanvasTheme = { hex: "#0431C3" };
                data.settings.defaultNotesBgRedV11Applied = true;
                data.settings.defaultBg0431C3V12Applied = true;
                data.settings.defaultNotesBgCyanV13Applied = true;
                data.settings.defaultNotesBgVioletV14Applied = true;
                data.settings.defaultNotesProPaletteV15Applied = true;
            }
            if (!data.settings.defaultNotesProPaletteV15Applied) {
                data.settings.notesCanvasTheme = { hex: "#0C1018" };
                data.settings.linkCanvasBackgrounds = false;
                data.settings.defaultNotesBgCyanV13Applied = true;
                data.settings.defaultNotesBgVioletV14Applied = true;
                data.settings.defaultNotesProPaletteV15Applied = true;
            }
            if (!data.settings.agendaCellTheme || !data.settings.agendaCellTheme.hex) {
                data.settings.agendaCellTheme = {
                    hex: "#00010A",
                    useGradient: true,
                    useWeekend: true
                };
            }
            if (!data.settings.agendaLeftBlockTheme || !data.settings.agendaLeftBlockTheme.hex) {
                data.settings.agendaLeftBlockTheme = {
                    hex: "#00020F",
                    useGradient: false
                };
            }
            if (!data.settings.sidebarBgTheme || !data.settings.sidebarBgTheme.hex) {
                data.settings.sidebarBgTheme = { hex: "#000000" };
            }
            if (!data.settings.topNavBgTheme || !data.settings.topNavBgTheme.hex) {
                data.settings.topNavBgTheme = { hex: "#020508", useGradient: true };
            }
            if (!data.settings.agendaFrameTheme || !data.settings.agendaFrameTheme.hex) {
                data.settings.agendaFrameTheme = { hex: "#000000", useRgb: true };
            }
            if (!data.settings.agendaBgTheme || !data.settings.agendaBgTheme.hex) {
                data.settings.agendaBgTheme = { hex: "#3D3762", useRgb: false };
            }
            if (!data.settings.agendaCanvasTheme || !data.settings.agendaCanvasTheme.hex) {
                data.settings.agendaCanvasTheme = { hex: "#0431C3" };
            }
            if (!data.settings.notesCanvasTheme || !data.settings.notesCanvasTheme.hex) {
                data.settings.notesCanvasTheme = { hex: "#0C1018" };
            }
            if (!data.settings.cockpitCanvasTheme || !data.settings.cockpitCanvasTheme.hex) {
                data.settings.cockpitCanvasTheme = { hex: "#0431C3" };
            }
            if (data.settings.linkCanvasBackgrounds === undefined) {
                data.settings.linkCanvasBackgrounds = false;
            }
            if (!data.settings.weekdayMotifTheme || !data.settings.weekdayMotifTheme.hex) {
                data.settings.weekdayMotifTheme = { hex: "#000000" };
            }
        }
        if (!data.settings.scheduleExamplesV2Migrated) {
            const legacyMap = {
                "🌅 Routine Matinale & Vitalité": { time: "07h30 - 08h30", title: "☀️ Mise en route & Hydratation", desc: "Eau, lumière du jour, revue des objectifs du jour" },
                "🔥 DEEP WORK 1 : Victoire N°1": { time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans téléphone ni distractions sur la tâche N°1" },
                "DEEP WORK 1 · Victoire N°1": { time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans téléphone ni distractions sur la tâche N°1" },
                "⚡ Shallow Work & Coordination": { time: "11h15 - 12h15", title: "📩 Messages, appels & administratif", desc: "Traiter les emails, suivis clients et tâches rapides" },
                "🔥 DEEP WORK 2 : Victoire N°2": { time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Développement, contenu, offre ou amélioration produit" },
                "DEEP WORK 2 · Victoire N°2": { time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Développement, contenu, offre ou amélioration produit" },
                "🏋️ Sport & Santé Physique": { time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance de sport, musculation ou course à pied" },
                "🏋️ Sport & Vitalité": { time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance de sport, musculation ou course à pied" },
                "Sport & Vitalité": { time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance de sport, musculation ou course à pied" },
                "🌙 Clôture & Préparation J+1": { time: "20h30 - 21h15", title: "📖 Lecture & Préparation de demain", desc: "20 pages de lecture, bilan rapide et plan du lendemain" },
                "🔥 DEEP WORK 1 : Lancement Sprint": { time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans distractions sur la priorité du matin" },
                "🔥 DEEP WORK 2 : Stratégie": { time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Avancer sur le livrable principal de la semaine" },
                "🏋️ Entraînement physique": { time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance physique et récupération active" }
            };
            const migrateList = (arr) => {
                if (!Array.isArray(arr)) return;
                arr.forEach(item => {
                    if (item && item.title && legacyMap[item.title]) {
                        const next = legacyMap[item.title];
                        item.time = next.time;
                        item.title = next.title;
                        item.desc = next.desc;
                    }
                });
            };
            migrateList(data.schedule);
            migrateList(data.tomorrowSchedule);
            data.settings.scheduleExamplesV2Migrated = true;
        }
        if (!data.tomorrowVictories) {
            data.tomorrowVictories = JSON.parse(JSON.stringify(defaultData.tomorrowVictories));
        }
        if (!data.tomorrowSchedule) {
            data.tomorrowSchedule = JSON.parse(JSON.stringify(defaultData.tomorrowSchedule));
        }
        if (!data.schedule) {
            data.schedule = JSON.parse(JSON.stringify(defaultData.schedule));
        }
        if (!data.currentDate) {
            data.currentDate = new Date().toISOString().slice(0, 10);
        }
        if (!data.history) {
            data.history = {};
        }
        if (!data.days) {
            data.days = {};
        }
        if (!data.notes) {
            data.notes = { pages: [], folders: ['📋 Projets', '💡 Idées', '📌 Important', '📝 Notes'], activePageId: null };
        } else {
            data.notes.folders = ['📋 Projets', '💡 Idées', '📌 Important', '📝 Notes'];
            if (Array.isArray(data.notes.pages)) {
                data.notes.pages.forEach(p => {
                    if (!data.notes.folders.includes(p.folder)) {
                        p.folder = '📝 Notes';
                    }
                });
            }
        }
        if (!data.gratitudeJournal) data.gratitudeJournal = [];
        if (!data.affirmations) data.affirmations = [];
        if (!Array.isArray(data.generalTodos)) {
            data.generalTodos = [];
            try {
                const legacyRaw = localStorage.getItem('todo_temporaire_v1');
                if (legacyRaw) {
                    const legacyArr = JSON.parse(legacyRaw);
                    if (Array.isArray(legacyArr)) {
                        data.generalTodos = legacyArr
                            .filter(item => item && typeof item.text === 'string' && item.text.trim())
                            .map((item, idx) => ({
                                id: Date.now() + idx,
                                text: item.text.trim(),
                                done: !!item.done,
                                priority: 'normal',
                                createdAt: new Date().toISOString()
                            }));
                    }
                }
            } catch (e) { }
        }
        if (!data.activityLogs) {
            data.activityLogs = JSON.parse(JSON.stringify(defaultData.activityLogs));
        }

        data.projects = data.projects.map((proj, idx) => {
            if (!proj.workflows) {
                proj.workflows = [
                    { id: Date.now() + idx, title: "Phase de cadrage et plan d'action", done: true },
                    { id: Date.now() + idx + 1, title: "Exécution des étapes clés", done: false }
                ];
            }
            if (!proj.objective) proj.objective = proj.description || "Objectif précis à définir.";
            if (!proj.vision) proj.vision = "Vision claire du succès et accomplissement.";
            if (!proj.priority) proj.priority = idx + 1;
            return proj;
        });

        data.habits = data.habits.map(h => {
            if (!h.history) h.history = {};
            if (!h.target) h.target = "Quotidien";
            if (!h.description) h.description = h.name;
            return h;
        });

        data.okrs = data.okrs.map(o => {
            if (!o.duration) o.duration = "Sprint de 2 Semaines";
            if (o.timeSpentSeconds === undefined) o.timeSpentSeconds = 0;
            o.timerRunning = false;
            return o;
        });

        // Nettoyage des jours vides créés lors de la navigation calendrier précédente
        if (data.days && typeof data.days === 'object') {
            const keepToday = data.currentDate || '';
            Object.keys(data.days).forEach(k => {
                if (k === keepToday) return;
                const d = data.days[k];
                if (d && (!d.victories || d.victories.length === 0) && (!d.schedule || d.schedule.length === 0) && !d.note) {
                    delete data.days[k];
                }
            });
        }

        return data;
    } catch (e) {
        console.error("Erreur de chargement des données locales, réinitialisation aux données par défaut.", e);
        return JSON.parse(JSON.stringify(defaultData));
    }
}

// DOUBLE PERSISTANCE LOCALE ULTRA-ROBUSTE & NON-BLOQUANTE (localStorage + IndexedDB)
let dbInstance = null;
let appDataVersion = 1;
let activeTabId = 'tab-agenda';
const tabRenderedVersion = {};
let _storageSaveTimer = null;
let _idbSaveTimer = null;
let _statsRafId = null;

function initIndexedDB() {
    if (!window.indexedDB) return;
    const request = indexedDB.open('LifeOS_Chiron_Database', 1);
    request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('app_state')) {
            db.createObjectStore('app_state', { keyPath: 'id' });
        }
    };
    request.onsuccess = (e) => {
        dbInstance = e.target.result;
        // Différer la sauvegarde initiale IndexedDB pour ne pas ralentir l'ouverture
        setTimeout(saveToIndexedDB, 1500);
    };
}

function saveToIndexedDB() {
    if (!dbInstance) return;
    try {
        const tx = dbInstance.transaction('app_state', 'readwrite');
        const store = tx.objectStore('app_state');
        store.put({ id: 'current_life_os_data', data: appData, updatedAt: new Date().toISOString() });
    } catch (err) {
        console.warn("IndexedDB save note:", err);
    }
}

function flushStorageNow() {
    if (_storageSaveTimer) {
        clearTimeout(_storageSaveTimer);
        _storageSaveTimer = null;
    }
    try {
        localStorage.setItem('my_life_os_data', JSON.stringify(appData));
    } catch (err) {
        console.warn("localStorage save warning:", err);
    }
    if (_idbSaveTimer) {
        clearTimeout(_idbSaveTimer);
        _idbSaveTimer = null;
    }
    saveToIndexedDB();
}

function saveToStorage(immediate = false) {
    appDataVersion++;
    if (typeof window !== 'undefined' && window.NtfyAgendaPush && typeof window.NtfyAgendaPush.scheduleSync === 'function') {
        window.NtfyAgendaPush.scheduleSync();
    }

    // Regrouper updateStats sur une seule frame
    if (!_statsRafId) {
        const sched = (typeof requestAnimationFrame === 'function') ? requestAnimationFrame : (fn => setTimeout(fn, 0));
        _statsRafId = sched(() => {
            _statsRafId = null;
            updateStats();
        });
    }

    if (immediate) {
        flushStorageNow();
        return;
    }

    // Coalescer les sauvegardes multiples (ex: logActivity + saveToStorage) pour éviter tout freeze UI
    if (!_storageSaveTimer) {
        _storageSaveTimer = setTimeout(() => {
            _storageSaveTimer = null;
            try {
                localStorage.setItem('my_life_os_data', JSON.stringify(appData));
            } catch (err) {
                console.warn("localStorage save warning:", err);
            }
        }, 120);
    }

    if (_idbSaveTimer) clearTimeout(_idbSaveTimer);
    _idbSaveTimer = setTimeout(() => {
        _idbSaveTimer = null;
        saveToIndexedDB();
    }, 450);
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('beforeunload', () => {
        if (_storageSaveTimer || _idbSaveTimer) flushStorageNow();
    });
    window.addEventListener('pagehide', () => {
        if (_storageSaveTimer || _idbSaveTimer) flushStorageNow();
    });
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && (_storageSaveTimer || _idbSaveTimer)) flushStorageNow();
    });
}

// MOTEUR UNIVERSEL D'ENREGISTREMENT DE TOUTE L'ACTIVITÉ
function logActivity(category, title, details = "") {
    const now = new Date();
    const entry = {
        id: Date.now() + Math.random(),
        timestamp: now.toISOString(),
        dateStr: now.toISOString().slice(0, 10),
        timeStr: now.toTimeString().slice(0, 5),
        category,
        title,
        details
    };

    if (!appData.activityLogs) appData.activityLogs = [];
    appData.activityLogs.unshift(entry);

    // Conserver jusqu'à 10 000 actions locales sans perte
    if (appData.activityLogs.length > 10000) {
        appData.activityLogs.pop();
    }

    saveToStorage();

    // Mettre à jour la vue d'activité UNIQUEMENT si l'onglet activité est réellement visible
    if (activeTabId === 'tab-activity') {
        const feedList = document.getElementById('activityFeedList');
        if (feedList) {
            renderActivityLogs();
        }
    }
}

// VÉRIFICATION DU CYCLE DE JOUR & BASCULEMENT DU LENDEMAIN
function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function executeDayTransition(nextDateStr, isSimulation) {
    const prevDateStr = appData.currentDate || getTodayDateString();

    // 1. Archivage complet de la journée terminée
    if (!appData.history) appData.history = {};
    appData.history[prevDateStr] = {
        date: prevDateStr,
        victories: JSON.parse(JSON.stringify(appData.ruleOfThree || [])),
        schedule: JSON.parse(JSON.stringify(appData.schedule || [])),
        habits: (appData.habits || []).map(h => ({
            name: h.name,
            done: h.history && h.history[prevDateStr] ? true : false,
            streak: h.streak || 0
        }))
    };

    // 2. Basculement des victoires et créneaux pour le nouveau jour
    const ritualHasVictories = appData.tomorrowVictories && appData.tomorrowVictories.some(v => v && v.text && v.text.trim());
    const ritualHasSchedule = appData.tomorrowPrepared && appData.tomorrowSchedule && appData.tomorrowSchedule.length > 0;

    const dayData = appData.days && appData.days[nextDateStr];
    const dayHasVictories = dayData && dayData.victories && dayData.victories.length > 0;
    const dayHasSchedule = dayData && dayData.schedule && dayData.schedule.length > 0;

    let transitionDetails = "";

    // VICTOIRES DU NOUVEAU JOUR :
    if (ritualHasVictories) {
        appData.ruleOfThree = JSON.parse(JSON.stringify(appData.tomorrowVictories));
        transitionDetails += "✓ 3 victoires programmées la veille chargées. ";
    } else if (dayHasVictories) {
        appData.ruleOfThree = JSON.parse(JSON.stringify(dayData.victories));
        transitionDetails += "✓ Victoires de l'agenda chargées. ";
    } else {
        // SI RIEN N'A ÉTÉ PROGRAMMÉ : AUCUNE VICTOIRE (0 VICTOIRE) !
        appData.ruleOfThree = [];
        transitionDetails += "Aucune victoire n'avait été programmée la veille. ";
    }

    // CRÉNEAUX DU NOUVEAU JOUR :
    if (ritualHasSchedule) {
        appData.schedule = JSON.parse(JSON.stringify(appData.tomorrowSchedule));
        transitionDetails += "✓ Créneaux programmés la veille chargés. ";
    } else if (dayHasSchedule) {
        appData.schedule = JSON.parse(JSON.stringify(dayData.schedule));
        transitionDetails += "✓ Créneaux de l'agenda chargés. ";
    } else {
        // SI RIEN N'A ÉTÉ PROGRAMMÉ : AUCUN CRÉNEAU (0 CRÉNEAU) !
        appData.schedule = [];
        transitionDetails += "Aucun créneau n'avait été programmé la veille. ";
    }

    // NOTE STRATÉGIQUE DU NOUVEAU JOUR :
    const ritualHasNote = appData.tomorrowPrepared && typeof appData.tomorrowNote === 'string' && appData.tomorrowNote.trim().length > 0;
    const dayHasNote = dayData && typeof dayData.note === 'string' && dayData.note.trim().length > 0;

    if (ritualHasNote) {
        appData.dailyNote = appData.tomorrowNote;
        transitionDetails += "✓ Note stratégique du jour chargée. ";
    } else if (dayHasNote) {
        appData.dailyNote = dayData.note;
        transitionDetails += "✓ Note programmée chargée. ";
    } else {
        appData.dailyNote = "";
        transitionDetails += "Aucune note n'avait été programmée la veille. ";
    }

    // Réinitialisation des drapeaux de préparation temporaires
    appData.tomorrowPrepared = false;
    appData.tomorrowVictories = [];
    appData.tomorrowSchedule = [];
    appData.tomorrowNote = "";

    // Synchronisation de appData.days pour la nouvelle date
    if (!appData.days) appData.days = {};
    appData.days[nextDateStr] = {
        victories: appData.ruleOfThree,
        schedule: appData.schedule,
        note: appData.dailyNote
    };

    // 3. HABITUDES :
    // Les cases se décochent, les flammes (séries) restent intactes !
    (appData.habits || []).forEach(h => {
        h.done = false;
    });

    // 4. Avancement réel de la date active
    appData.currentDate = nextDateStr;
    realitySelectedDate = nextDateStr;
    appData.isSimulated = Boolean(isSimulation);

    // Réinitialisation du rappel du soir pour le nouveau jour
    if (appData.settings) {
        appData.settings.lastReminderDismissedDate = null;
    }

    logActivity(
        isSimulation ? "Simulation" : "Système",
        `Passage ${isSimulation ? "simulé" : "automatique"} au ${nextDateStr}`,
        `Clôture du ${prevDateStr}. ${transitionDetails}`
    );

    saveToStorage();

    // 5. Rafraîchissement complet de toutes les interfaces
    if (typeof renderCockpit === 'function') renderCockpit();
    if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule();
    if (typeof renderRealityAgenda === 'function') renderRealityAgenda();
    if (typeof renderHabits === 'function') renderHabits();
    if (typeof updateStats === 'function') updateStats();
    if (typeof checkReminderSchedule === 'function') checkReminderSchedule();
    if (document.getElementById('tab-activity') && document.getElementById('tab-activity').classList.contains('active')) {
        renderActivityLogs();
        populateArchiveDates();
    }
    if (typeof renderHeaderSpiritualQuote === 'function') renderHeaderSpiritualQuote();

    if (isSimulation) {
        alert(`⏩ SIMULATION RÉUSSIE DU PASSAGE AU LENDEMAIN !

Vous êtes maintenant sur la journée du : ${nextDateStr}

• ${transitionDetails}
• Les cases d'habitudes sont décochées, les flammes (séries) sont conservées intactes.
• La journée précédente (${prevDateStr}) a été archivée dans l'historique permanent sur votre PC.`);
    }
}

function checkAndHandleDayTransition() {
    const realTodayStr = getTodayDateString();
    if (!appData.lastRealDate) {
        appData.lastRealDate = realTodayStr;
    }
    // Transition automatique uniquement si minuit réel est passé sur l'ordinateur
    if (appData.lastRealDate !== realTodayStr) {
        appData.lastRealDate = realTodayStr;
        if (!appData.isSimulated) {
            executeDayTransition(realTodayStr, false);
        }
    }
}

function parseDateParts(dateStr) {
    const parts = (dateStr || '').split('-');
    return {
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10) - 1,
        day: parseInt(parts[2], 10)
    };
}

function formatDateISO(year, month, day) {
    const y = year;
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getPreviousDateString(dateStr) {
    const p = parseDateParts(dateStr);
    const d = new Date(p.year, p.month, p.day - 1);
    return formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
}

function getNextDateString(dateStr) {
    const p = parseDateParts(dateStr);
    const d = new Date(p.year, p.month, p.day + 1);
    return formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
}

// ==========================================
// SIMULATION DU PASSAGE AU JOUR SUIVANT (BOUTON DE TEST)
// ==========================================
function simulateNextDay() {
    const currentStr = appData.currentDate || getTodayDateString();
    const nextDateStr = getNextDateString(currentStr);
    executeDayTransition(nextDateStr, true);
}

function resetSimulationDateToReal() {
    const realToday = getTodayDateString();
    if (confirm(`Rétablir la date réelle d'aujourd'hui (${realToday}) ?`)) {
        appData.isSimulated = false;
        appData.lastRealDate = realToday;
        appData.currentDate = realToday;
        realitySelectedDate = realToday;
        const dayData = appData.days && appData.days[realToday];
        appData.ruleOfThree = (dayData && dayData.victories) || [];
        appData.schedule = (dayData && dayData.schedule) || [];
        logActivity("Simulation", `Rétablissement de la date réelle : ${realToday}`);
        saveToStorage();
        if (typeof renderCockpit === 'function') renderCockpit();
        if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule();
        if (typeof renderRealityAgenda === 'function') renderRealityAgenda();
        if (typeof renderHabits === 'function') renderHabits();
        if (typeof updateStats === 'function') updateStats();
        if (typeof renderHeaderSpiritualQuote === 'function') renderHeaderSpiritualQuote();
        alert(`✓ Date active rétablie au jour réel : ${realToday}`);
    }
}

function toggleCockpitHeroMode(forceMode) {
    if (forceMode === 'agenda') {
        switchTab('tab-agenda');
    } else {
        switchTab('tab-cockpit');
    }
}

function switchTab(tabId, forceRender = false) {
    if (tabId !== 'tab-ai-services' && typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen) {
        closeAiServicesDrawer();
    }
    if (tabId !== 'tab-gallery' && typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen) {
        closeGalleryDrawer();
    }
    if (tabId !== 'tab-alerts-drawer' && typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen) {
        closeAlertsDrawer();
    }
    if (tabId !== 'tab-analytics' && typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen) {
        closeAnalyticsDrawer();
    }
    if (tabId !== 'tab-programs' && typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen) {
        closeProgramsDrawer();
    }
    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen) {
        closeCalendarGeneralTodo();
    }
    const prevTabId = activeTabId;
    activeTabId = tabId;

    if (prevTabId !== tabId) {
        if (tabId !== 'tab-notes' && typeof setNotesFullscreen === 'function' && document.body.classList.contains('notes-fullscreen')) {
            setNotesFullscreen(false);
        }
        document.querySelectorAll('.tab-btn.active').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content.active').forEach(c => c.classList.remove('active'));
        document.querySelectorAll('.fb-nav-item.active').forEach(el => el.classList.remove('active'));
        const forestNavEl = document.getElementById('fbNavForest');
        if (forestNavEl && forestNavEl.classList) forestNavEl.classList.remove('active');

        const btn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.getAttribute('onclick') && b.getAttribute('onclick').includes(tabId));
        if (btn) btn.classList.add('active');

        const content = document.getElementById(tabId);
        if (content) content.classList.add('active');

        const navMap = {
            'tab-agenda': 'fbNavCockpit',
            'tab-settings': 'fbNavSettings',
            'tab-forest': 'fbNavForest',
            'tab-gallery': 'fbNavGallery',
            'tab-ai-services': 'fbNavAiServices'
        };
        const targetNavId = navMap[tabId];
        if (targetNavId) {
            const navEl = document.getElementById(targetNavId);
            if (navEl && navEl.classList) navEl.classList.add('active');
        }
        if (typeof syncGeneralTodoSidebarNavState === 'function') {
            syncGeneralTodoSidebarNavState();
        }

        // Gestion de l'affichage plein écran pour Analytics, Stockage principal, Paramètres, Assistant IA et Jeu Forest
        if (typeof document.querySelector === 'function') {
            const hideTopChrome = (tabId === 'tab-analytics' || tabId === 'tab-gallery' || tabId === 'tab-forest' || tabId === 'tab-settings' || tabId === 'tab-chatbot');
            const tabsNav = document.querySelector('.tabs-nav');
            if (tabsNav && tabsNav.style) {
                tabsNav.style.display = hideTopChrome ? 'none' : 'flex';
            }
            const topBand = document.getElementById('topReservedBand');
            if (topBand && topBand.style) {
                topBand.style.display = hideTopChrome ? 'none' : 'block';
            }
        }
        if (typeof positionMainBlockFsBtn === 'function') {
            requestAnimationFrame(positionMainBlockFsBtn);
        }
    }

    // Rendu intelligent : ne reconstruire le DOM de l'onglet que si les données ont changé ou premier affichage
    const needsRender = forceRender || (tabRenderedVersion[tabId] !== appDataVersion);

    if (tabId === 'tab-cockpit') {
        if (needsRender) {
            renderCockpit();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-agenda') {
        if (needsRender) {
            renderRealityAgenda();
            tabRenderedVersion[tabId] = appDataVersion;
        }
        if (typeof renderForestAgendaLiveBar === 'function' && (forestLiveSession || forestCelebrationEvent)) renderForestAgendaLiveBar();
        if (typeof updateForestAgendaLiveTick === 'function' && forestLiveSession) updateForestAgendaLiveTick();
    } else if (tabId === 'tab-projects') {
        if (needsRender) {
            renderProjects();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-habits') {
        if (needsRender) {
            renderHabits();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-notes') {
        if (needsRender) {
            renderNotesSidebar();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-analytics') {
        if (needsRender) {
            renderAnalyticsPage();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-gallery') {
        if (needsRender) {
            renderGalleryPage();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-settings') {
        if (needsRender && typeof renderProjectSettingsPage === 'function') {
            renderProjectSettingsPage();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-devperso') {
        if (window.DevPerso && typeof window.DevPerso.render === 'function') {
            window.DevPerso.render();
        }
    } else if (tabId === 'tab-programs') {
        if (window.DevPerso && typeof window.DevPerso.renderPrograms === 'function') {
            window.DevPerso.renderPrograms();
        }
    } else if (tabId === 'tab-crm') {
        if (typeof renderCrmPage === 'function') {
            renderCrmPage();
        }
    } else if (tabId === 'tab-expenses') {
        if (window.MyRealityExpenses && typeof window.MyRealityExpenses.render === 'function') {
            window.MyRealityExpenses.render();
        }
    } else if (tabId === 'tab-sessions') {
        if (window.MyRealitySessions && typeof window.MyRealitySessions.render === 'function') {
            window.MyRealitySessions.render();
        }
    } else if (tabId === 'tab-ai-services') {
        if (needsRender && typeof renderAiServicesPage === 'function') {
            renderAiServicesPage();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-chatbot') {
        if (typeof renderChatbotMainPage === 'function') {
            renderChatbotMainPage();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    } else if (tabId === 'tab-forest') {
        if (typeof ensureForestIframeLoaded === 'function') ensureForestIframeLoaded();
    } else if (tabId === 'tab-activity') {
        if (needsRender) {
            renderActivityLogs();
            populateArchiveDates();
            tabRenderedVersion[tabId] = appDataVersion;
        }
    }
}

// ==========================================
// GESTION DE LA GALERIE MÉDIAS (ALBUMS, IMAGES & VIDÉOS)
// ==========================================
let currentGalleryAlbumFilter = 'all'; // 'all' ou albumId
let currentGalleryTypeFilter = 'all';  // 'all', 'image', 'video'
let currentGallerySearchQuery = '';
let currentLightboxIndex = -1;
let lightboxItemsList = [];

function getGalleryData() {
    if (!appData.gallery) {
        appData.gallery = {
            albums: [
                { id: 'alb-vision', name: 'Vision & Objectifs', category: 'Vision', desc: 'Tableaux de vision, projections et cibles d\'élévation 2027', cover: 'logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg' },
                { id: 'alb-cockpit', name: 'Bugatti Chiron & Luxe', category: 'Luxe', desc: 'Esthétique supercar, cockpit haute précision et excellence', cover: 'logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg' },
                { id: 'alb-mindset', name: 'Mindset & Discipline', category: 'Mental', desc: 'Rappels visuels, citations maîtresses et vidéos clés', cover: '' }
            ],
            items: [
                {
                    id: 'med-1',
                    title: 'Cockpit Stratégique Chiron Pur Sang',
                    type: 'image',
                    url: 'logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg',
                    albumId: 'alb-cockpit',
                    tags: 'luxe, cockpit, bugatti',
                    desc: 'Symbole d\'ingénierie absolue, de puissance domptée et de précision millimétrée.',
                    date: '2026-11-23'
                },
                {
                    id: 'med-2',
                    title: 'Rigueur Quotidienne & Victoires Indispensables',
                    type: 'image',
                    url: 'logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg',
                    albumId: 'alb-vision',
                    tags: 'vision, focus, rigueur',
                    desc: 'Exécution quotidienne des 3 victoires indispensables pour bâtir la réalité voulue.',
                    date: '2026-11-23'
                },
                {
                    id: 'med-3',
                    title: 'Performance & Dépassement Mental',
                    type: 'video',
                    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
                    albumId: 'alb-mindset',
                    tags: 'motivation, vidéo, focus',
                    desc: 'Rappel vidéo d\'entraînement et d\'état de flow dans le pilotage de la journée.',
                    date: '2026-11-23'
                }
            ]
        };
    }
    if (!Array.isArray(appData.gallery.albums)) appData.gallery.albums = [];
    if (!Array.isArray(appData.gallery.items)) appData.gallery.items = [];
    return appData.gallery;
}

function renderGalleryPage() {
    const container = document.getElementById('tab-gallery');
    if (!container) return;
    if (window.MRVault && typeof window.MRVault.render === 'function') {
        window.MRVault.render();
        return;
    }

    const gallery = getGalleryData();
    const albums = gallery.albums;
    const items = gallery.items;

    // Filtrer les médias
    let filteredItems = items.slice();

    if (currentGalleryAlbumFilter !== 'all') {
        filteredItems = filteredItems.filter(it => it.albumId === currentGalleryAlbumFilter);
    }

    if (currentGalleryTypeFilter !== 'all') {
        filteredItems = filteredItems.filter(it => it.type === currentGalleryTypeFilter);
    }

    if (currentGallerySearchQuery.trim() !== '') {
        const q = currentGallerySearchQuery.toLowerCase();
        filteredItems = filteredItems.filter(it =>
            (it.title && it.title.toLowerCase().includes(q)) ||
            (it.desc && it.desc.toLowerCase().includes(q)) ||
            (it.tags && it.tags.toLowerCase().includes(q))
        );
    }

    lightboxItemsList = filteredItems;

    // Construction de la grille d'albums
    let albumsGridHtml = `
                <div class="gallery-album-card ${currentGalleryAlbumFilter === 'all' ? 'active' : ''}" onclick="filterGalleryByAlbum('all')">
                    <div class="gallery-album-cover" style="background: linear-gradient(135deg, #0b1220 0%, #172338 100%);">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                    </div>
                    <div class="gallery-album-meta">
                        <div class="gallery-album-name">Tous les Albums</div>
                        <div class="gallery-album-details">
                            <span>Global</span>
                            <span style="color:#8ab4f8; font-weight:600;">${items.length} médias</span>
                        </div>
                    </div>
                </div>
            `;

    albums.forEach(alb => {
        const count = items.filter(it => it.albumId === alb.id).length;
        const coverStyle = alb.cover ? `<img src="${escapeHtml(alb.cover)}" alt="${escapeHtml(alb.name)}" loading="lazy" decoding="async">` : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
        const isActive = (currentGalleryAlbumFilter === alb.id);

        albumsGridHtml += `
                    <div class="gallery-album-card ${isActive ? 'active' : ''}" onclick="filterGalleryByAlbum('${alb.id}')">
                        <div class="gallery-album-cover">
                            ${coverStyle}
                        </div>
                        <div class="gallery-album-meta">
                            <div class="gallery-album-name" title="${escapeHtml(alb.name)}">${escapeHtml(alb.name)}</div>
                            <div class="gallery-album-details">
                                <span>${escapeHtml(alb.category || 'Collection')}</span>
                                <span style="color:#8ab4f8; font-weight:600;">${count} média(s)</span>
                            </div>
                        </div>
                    </div>
                `;
    });

    // Construction de la grille de médias
    let mediaGridHtml = '';
    if (filteredItems.length === 0) {
        mediaGridHtml = `
                    <div style="grid-column: 1 / -1; background:#191d29; border:1px dashed rgba(255,255,255,0.15); border-radius:12px; padding:48px 24px; text-align:center;">
                        <div style="font-size:2.4rem; margin-bottom:12px;">📁</div>
                        <div style="font-size:1.15rem; color:#e8eaed; font-weight:600; margin-bottom:8px;">Aucun média trouvé</div>
                        <p style="color:#9aa0a6; font-size:0.88rem; max-width:440px; margin:0 auto 20px auto;">
                            Cet album ou ce filtre ne contient aucun média pour le moment. Ajoutez une première image ou vidéo pour commencer !
                        </p>
                        <button class="gallery-btn-primary" onclick="openAddMediaModal()">+ Ajouter une image ou vidéo</button>
                    </div>
                `;
    } else {
        filteredItems.forEach((it, idx) => {
            const alb = albums.find(a => a.id === it.albumId) || { name: 'Général' };
            const isVideo = (it.type === 'video');

            let thumbHtml = '';
            if (isVideo) {
                thumbHtml = `
                            <div class="gallery-type-badge">🎥 Vidéo</div>
                            <div class="gallery-album-pill-badge" title="${escapeHtml(alb.name)}">${escapeHtml(alb.name)}</div>
                            <div class="gallery-play-overlay">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                            </div>
                            <video src="${escapeHtml(it.url)}" style="width:100%; height:100%; object-fit:cover; opacity:0.85;" preload="metadata"></video>
                        `;
            } else {
                thumbHtml = `
                            <div class="gallery-type-badge">📷 Image</div>
                            <div class="gallery-album-pill-badge" title="${escapeHtml(alb.name)}">${escapeHtml(alb.name)}</div>
                            <img src="${escapeHtml(it.url)}" alt="${escapeHtml(it.title)}" class="gallery-thumb-img" loading="lazy" decoding="async" onerror="this.src='logo/Gemini_Generated_Image_rr4ih6rr4ih6rr4i.jpg'">
                        `;
            }

            const tagList = (it.tags || '').split(',').map(t => t.trim()).filter(Boolean);
            const tagsHtml = tagList.map(t => `<span class="gallery-tag-chip">#${escapeHtml(t)}</span>`).join('');

            mediaGridHtml += `
                        <div class="gallery-media-card">
                            <div class="gallery-thumb-container" onclick="openGalleryLightbox(${idx})">
                                ${thumbHtml}
                            </div>
                            <div class="gallery-media-info">
                                <div class="gallery-media-title" title="${escapeHtml(it.title)}">${escapeHtml(it.title)}</div>
                                <div class="gallery-media-desc">${escapeHtml(it.desc || '')}</div>
                                <div class="gallery-media-tags">${tagsHtml}</div>
                            </div>
                            <div class="gallery-media-footer">
                                <span>${escapeHtml(it.date || '')}</span>
                                <div class="gallery-media-actions">
                                    <button class="gallery-action-btn" onclick="openGalleryLightbox(${idx})" title="Aperçu plein écran">🔍 Voir</button>
                                    <button class="gallery-action-btn btn-delete" onclick="deleteMediaItem('${it.id}')" title="Supprimer ce média">🗑️</button>
                                </div>
                            </div>
                        </div>
                    `;
        });
    }

    const imageCount = items.filter(it => it.type === 'image').length;
    const videoCount = items.filter(it => it.type === 'video').length;

    const html = `
                <!-- TOPBAR GALERIE MÉDIAS -->
                <div class="gallery-header-bar">
                    <div class="gallery-header-left">
                        <div class="gallery-header-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2"/>
                                <circle cx="8.5" cy="8.5" r="1.5"/>
                                <polyline points="21 15 16 10 5 21"/>
                            </svg>
                        </div>
                        <div>
                            <div class="gallery-header-title">
                                Stockage principal <span class="gallery-header-sub">| Vision, Albums & Inspirations</span>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
                                <span class="gallery-badge" id="galleryAlbumCount">${albums.length} Albums</span>
                                <span class="gallery-badge" id="galleryMediaCount">${items.length} Médias (${imageCount} images, ${videoCount} vidéos)</span>
                            </div>
                        </div>
                    </div>

                    <div class="gallery-header-actions">
                        <button class="gallery-btn-secondary" onclick="openAddAlbumModal()">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
                            + Nouvel Album
                        </button>
                        <button class="gallery-btn-primary" onclick="openAddMediaModal()">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                            + Ajouter un Média
                        </button>
                        <button class="ga-btn-back" onclick="switchTab('tab-agenda')" style="margin-left:8px;">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                            Retour à l'Agenda
                        </button>
                    </div>
                </div>

                <!-- SECTION ALBUMS -->
                <div class="gallery-albums-section">
                    <div class="gallery-section-title-row">
                        <div class="gallery-section-title">
                            <span>📁 Collections & Albums Thématiques</span>
                            <span style="font-size:0.8rem; color:#9aa0a6; font-weight:normal;">(Cliquez pour filtrer les médias par album)</span>
                        </div>
                        <button class="ga-btn-back" style="padding:4px 10px; font-size:0.75rem;" onclick="openAddAlbumModal()">+ Créer un album</button>
                    </div>
                    <div class="gallery-albums-grid">
                        ${albumsGridHtml}
                    </div>
                </div>

                <!-- TOOLBAR RECHERCHE & FILTRES -->
                <div class="gallery-toolbar">
                    <div class="gallery-search-box">
                        <svg class="gallery-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        <input type="text" class="gallery-search-input" placeholder="Rechercher un média par titre, description ou #tag..." value="${escapeHtml(currentGallerySearchQuery)}" oninput="searchGalleryMedia(this.value)">
                    </div>

                    <div class="gallery-type-filters">
                        <button class="gallery-filter-pill ${currentGalleryTypeFilter === 'all' ? 'active' : ''}" onclick="filterGalleryByType('all')">
                            Tous (${items.length})
                        </button>
                        <button class="gallery-filter-pill ${currentGalleryTypeFilter === 'image' ? 'active' : ''}" onclick="filterGalleryByType('image')">
                            📷 Images (${imageCount})
                        </button>
                        <button class="gallery-filter-pill ${currentGalleryTypeFilter === 'video' ? 'active' : ''}" onclick="filterGalleryByType('video')">
                            🎥 Vidéos (${videoCount})
                        </button>
                    </div>
                </div>

                <!-- SECTION GRILLE DES MÉDIAS -->
                <div class="gallery-media-grid">
                    ${mediaGridHtml}
                </div>
            `;

    container.innerHTML = html;
}

function filterGalleryByAlbum(albumId) {
    currentGalleryAlbumFilter = albumId;
    renderGalleryPage();
}

function filterGalleryByType(type) {
    currentGalleryTypeFilter = type;
    renderGalleryPage();
}

function searchGalleryMedia(query) {
    currentGallerySearchQuery = query;
    renderGalleryPage();
}

// ==========================================
// GESTION DES MODALS & AJOUTS DE MÉDIAS
// ==========================================
let uploadedLocalMediaDataUrl = null;

function openAddMediaModal() {
    const gallery = getGalleryData();
    const select = document.getElementById('newMediaAlbum');
    if (select) {
        select.innerHTML = gallery.albums.map(a => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('');
        if (currentGalleryAlbumFilter !== 'all') {
            select.value = currentGalleryAlbumFilter;
        }
    }

    document.getElementById('newMediaTitle').value = '';
    document.getElementById('newMediaUrl').value = '';
    document.getElementById('newMediaTags').value = '';
    document.getElementById('newMediaDesc').value = '';
    document.getElementById('newMediaLocalFile').value = '';
    uploadedLocalMediaDataUrl = null;

    document.getElementById('addMediaModal').style.display = 'flex';
}

function handleMediaTypeChange() {
    const type = document.getElementById('newMediaType').value;
    const input = document.getElementById('newMediaUrl');
    if (type === 'video') {
        input.placeholder = "https://... (Lien vidéo MP4, WebM ou lien YouTube)";
    } else {
        input.placeholder = "https://... (Lien direct vers l'image)";
    }
}

function handleMediaFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (evt) {
        uploadedLocalMediaDataUrl = evt.target.result;
        if (!document.getElementById('newMediaTitle').value) {
            const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
            document.getElementById('newMediaTitle').value = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
        }
        showToast(`✓ Fichier "${file.name}" chargé localement`, 'success');
    };
    reader.readAsDataURL(file);
}

function saveNewMedia() {
    const title = document.getElementById('newMediaTitle').value.trim();
    if (!title) {
        alert("Veuillez saisir un titre pour le média.");
        return;
    }

    const type = document.getElementById('newMediaType').value;
    let url = uploadedLocalMediaDataUrl || document.getElementById('newMediaUrl').value.trim();
    if (!url) {
        alert("Veuillez fournir une URL de média ou choisir un fichier local sur votre ordinateur.");
        return;
    }

    const albumId = document.getElementById('newMediaAlbum').value;
    const tags = document.getElementById('newMediaTags').value.trim();
    const desc = document.getElementById('newMediaDesc').value.trim();

    const gallery = getGalleryData();
    const newItem = {
        id: 'med-' + Date.now(),
        title: title,
        type: type,
        url: url,
        albumId: albumId,
        tags: tags,
        desc: desc,
        date: new Date().toISOString().slice(0, 10)
    };

    gallery.items.unshift(newItem);
    saveToStorage();
    closeModal('addMediaModal');
    renderGalleryPage();
    showToast(`✓ Média "${title}" ajouté avec succès !`, 'success');
}

function openAddAlbumModal() {
    document.getElementById('newAlbumName').value = '';
    document.getElementById('newAlbumCategory').value = 'Vision';
    document.getElementById('newAlbumCover').value = '';
    document.getElementById('newAlbumDesc').value = '';
    document.getElementById('addAlbumModal').style.display = 'flex';
}

function saveNewAlbum() {
    const name = document.getElementById('newAlbumName').value.trim();
    if (!name) {
        alert("Veuillez saisir un nom pour l'album.");
        return;
    }

    const category = document.getElementById('newAlbumCategory').value.trim() || 'Général';
    const cover = document.getElementById('newAlbumCover').value.trim();
    const desc = document.getElementById('newAlbumDesc').value.trim();

    const gallery = getGalleryData();
    const newAlb = {
        id: 'alb-' + Date.now(),
        name: name,
        category: category,
        cover: cover,
        desc: desc
    };

    gallery.albums.push(newAlb);
    saveToStorage();
    closeModal('addAlbumModal');
    currentGalleryAlbumFilter = newAlb.id;
    renderGalleryPage();
    showToast(`✓ Album "${name}" créé avec succès !`, 'success');
}

function deleteMediaItem(itemId) {
    if (!confirm("Voulez-vous vraiment supprimer ce média du Stockage principal ?")) return;

    const gallery = getGalleryData();
    gallery.items = gallery.items.filter(it => it.id !== itemId);
    saveToStorage();
    renderGalleryPage();
    showToast("Média supprimé du Stockage principal.", "info");
}

// ==========================================
// GESTION DU LIGHTBOX (PLEIN ÉCRAN)
// ==========================================
function openGalleryLightbox(index) {
    if (index < 0 || index >= lightboxItemsList.length) return;
    currentLightboxIndex = index;

    const it = lightboxItemsList[index];
    const contentBox = document.getElementById('galleryLightboxContent');
    const metaBox = document.getElementById('galleryLightboxMeta');

    if (it.type === 'video') {
        const isYt = (it.url && (it.url.includes('youtube.com') || it.url.includes('youtu.be')));
        if (isYt) {
            let embedUrl = it.url;
            if (it.url.includes('watch?v=')) {
                embedUrl = it.url.replace('watch?v=', 'embed/');
            } else if (it.url.includes('youtu.be/')) {
                embedUrl = it.url.replace('youtu.be/', 'www.youtube.com/embed/');
            }
            contentBox.innerHTML = `
                        <iframe class="gallery-lightbox-video" width="850" height="480" src="${escapeHtml(embedUrl)}?autoplay=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    `;
        } else {
            contentBox.innerHTML = `
                        <video class="gallery-lightbox-video" src="${escapeHtml(it.url)}" controls autoplay style="max-width:85vw; max-height:75vh;"></video>
                    `;
        }
    } else {
        contentBox.innerHTML = `
                    <img src="${escapeHtml(it.url)}" alt="${escapeHtml(it.title)}" class="gallery-lightbox-img">
                `;
    }

    const gallery = getGalleryData();
    const alb = gallery.albums.find(a => a.id === it.albumId) || { name: 'Général' };

    metaBox.innerHTML = `
                <div class="gallery-lightbox-meta-title">${escapeHtml(it.title)} <span style="font-size:0.8rem; font-weight:normal; color:#8ab4f8;">(${index + 1} / ${lightboxItemsList.length})</span></div>
                <div class="gallery-lightbox-meta-sub">
                    <span style="color:#00e5ff; font-weight:600;">📁 ${escapeHtml(alb.name)}</span> • ${escapeHtml(it.desc || '')}
                </div>
            `;

    document.getElementById('galleryLightboxModal').classList.add('active');
}

function navigateGalleryLightbox(direction) {
    if (lightboxItemsList.length <= 1) return;
    let newIndex = currentLightboxIndex + direction;
    if (newIndex < 0) newIndex = lightboxItemsList.length - 1;
    if (newIndex >= lightboxItemsList.length) newIndex = 0;
    openGalleryLightbox(newIndex);
}

function closeGalleryLightbox() {
    const modal = document.getElementById('galleryLightboxModal');
    if (modal) {
        modal.classList.remove('active');
        const contentBox = document.getElementById('galleryLightboxContent');
        if (contentBox) contentBox.innerHTML = '';
    }
}

function handleLightboxBackdropClick(e) {
    if (e.target.id === 'galleryLightboxModal') {
        closeGalleryLightbox();
    }
}

// Raccourcis clavier pour le lightbox (Échap, Flèches)
window.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('galleryLightboxModal');
    if (!lightbox || !lightbox.classList.contains('active')) return;

    if (e.key === 'Escape') {
        closeGalleryLightbox();
    } else if (e.key === 'ArrowLeft') {
        navigateGalleryLightbox(-1);
    } else if (e.key === 'ArrowRight') {
        navigateGalleryLightbox(1);
    }
});

// ==========================================
// GESTION DU DASHBOARD GOOGLE ANALYTICS (DARK THEME)
// ==========================================
let currentAnalyticsView = null; // 'empty' ou 'live'

function toggleAnalyticsView(mode) {
    currentAnalyticsView = mode;
    renderAnalyticsPage();
}

function renderAnalyticsPage() {
    const container = document.getElementById('tab-analytics');
    if (!container) return;

    // Collecte et agrégation des données réelles de l'agenda
    const days = appData.days || {};
    const schedule = appData.schedule || [];
    const ruleOfThree = appData.ruleOfThree || [];
    const history = appData.history || {};

    let totalSlots = 0;
    let totalVictories = 0;
    let completedVictories = 0;
    let totalHours = 0;
    const activeDatesSet = new Set();
    const dailyData = {};

    // Rassembler toutes les dates enregistrées
    const allDateKeys = new Set([...Object.keys(days), ...Object.keys(history)]);
    if (appData.currentDate) allDateKeys.add(appData.currentDate);

    // Analyser chaque date enregistrée (en lecture seule sans polluer appData.days)
    allDateKeys.forEach(dateStr => {
        const dData = peekDayData(dateStr);
        const sList = dData.schedule || [];
        const vList = dData.victories || [];

        if (sList.length > 0 || vList.length > 0) {
            activeDatesSet.add(dateStr);
        }

        totalSlots += sList.length;
        totalVictories += vList.length;
        completedVictories += vList.filter(v => v.done).length;

        let dayHours = 0;
        sList.forEach(s => {
            try {
                const times = s.time.replace('h', ':').replace('H', ':').split('-');
                if (times.length === 2) {
                    const sParts = times[0].trim().split(':');
                    const eParts = times[1].trim().split(':');
                    const sMin = parseInt(sParts[0], 10) * 60 + (parseInt(sParts[1], 10) || 0);
                    const eMin = parseInt(eParts[0], 10) * 60 + (parseInt(eParts[1], 10) || 0);
                    if (eMin > sMin) dayHours += (eMin - sMin) / 60;
                }
            } catch (e) { }
        });
        totalHours += dayHours;

        dailyData[dateStr] = {
            date: dateStr,
            slots: sList.length,
            victories: vList.length,
            completedVictories: vList.filter(v => v.done).length,
            hours: dayHours,
            items: [
                ...sList.map(s => ({ type: 'Créneau', time: s.time, title: s.title, done: s.done })),
                ...vList.map(v => ({ type: 'Victoire', time: 'Journée', title: v.title, done: v.done }))
            ]
        };
    });

    const hasData = (totalSlots > 0 || totalVictories > 0 || activeDatesSet.size > 0);

    // Déterminer la vue active si non forcée : 'live' si données présentes, 'empty' si vide
    let viewToRender = currentAnalyticsView;
    if (!viewToRender) {
        viewToRender = hasData ? 'live' : 'empty';
    }

    const victoryRate = totalVictories > 0 ? Math.round((completedVictories / totalVictories) * 100) : 0;

    // Découpage par périodes de la journée
    let morningCount = 0;
    let afternoonCount = 0;
    let eveningCount = 0;

    Object.values(dailyData).forEach(d => {
        d.items.forEach(it => {
            if (it.type === 'Créneau') {
                try {
                    const hour = parseInt(it.time.replace('h', ':').split(':')[0], 10);
                    if (hour < 12) morningCount++;
                    else if (hour < 18) afternoonCount++;
                    else eveningCount++;
                } catch (e) { }
            }
        });
    });

    // Graphique des 30 jours du mois courant (Novembre 2026)
    let chartBarsHtml = '';
    const maxActivity = Math.max(1, ...Object.values(dailyData).map(d => d.slots + d.victories));
    for (let dayNum = 1; dayNum <= 30; dayNum++) {
        const dayStr = `2026-11-${String(dayNum).padStart(2, '0')}`;
        const dataForDay = dailyData[dayStr] || { slots: 0, victories: 0, hours: 0 };
        const count = dataForDay.slots + dataForDay.victories;
        const heightPct = count > 0 ? Math.max(15, Math.round((count / maxActivity) * 90)) : 4;
        const isToday = (dayStr === (appData.currentDate || '2026-11-29'));
        const barColor = isToday ? 'linear-gradient(180deg, #00e5ff 0%, #0077ff 100%)' : (count > 0 ? 'linear-gradient(180deg, #8ab4f8 0%, #1a73e8 100%)' : 'rgba(255,255,255,0.08)');

        chartBarsHtml += `
                    <div class="ga-bar-col" title="${dayStr} : ${dataForDay.slots} créneau(x), ${dataForDay.victories} victoire(s)">
                        <div class="ga-bar-fill" style="height:${heightPct}%; background:${barColor};"></div>
                        <div class="ga-bar-label" style="${isToday ? 'color:#00e5ff; font-weight:700;' : ''}">${dayNum}</div>
                    </div>
                `;
    }

    // Liste des derniers événements récents
    let recentEventsHtml = '';
    const sortedDates = Object.keys(dailyData).sort().reverse();
    let recentCount = 0;
    sortedDates.forEach(dStr => {
        const dObj = dailyData[dStr];
        dObj.items.forEach(it => {
            if (recentCount < 8) {
                recentEventsHtml += `
                            <div class="ga-table-row">
                                <div class="ga-col-date">${escapeHtml(dStr)}</div>
                                <div class="ga-col-time">${escapeHtml(it.time)}</div>
                                <div class="ga-col-title">${escapeHtml(it.title)}</div>
                                <div class="ga-col-type"><span class="ga-type-pill ${it.type === 'Victoire' ? 'type-victory' : 'type-slot'}">${escapeHtml(it.type)}</span></div>
                                <div class="ga-col-status">${it.done ? '<span class="ga-status-done">✓ Validé</span>' : '<span class="ga-status-pending">○ Prévu</span>'}</div>
                            </div>
                        `;
                recentCount++;
            }
        });
    });

    if (recentCount === 0) {
        recentEventsHtml = `<div style="padding:16px; text-align:center; color:#9aa0a6;">Aucun événement récent dans l'agenda.</div>`;
    }

    // Construction du HTML principal
    let contentHtml = `
                <!-- TOPBAR GOOGLE ANALYTICS -->
                <div class="ga-header-bar">
                    <div class="ga-header-left">
                        <div class="ga-logo-icon">
                            <div class="ga-logo-bar-1"></div>
                            <div class="ga-logo-bar-2"></div>
                            <div class="ga-logo-bar-3"></div>
                        </div>
                        <span class="ga-header-title">Analytics <span class="ga-header-separator">|</span> <span class="ga-header-sub">Dashboard</span></span>
                    </div>

                    <div class="ga-view-toggle">
                        <button class="ga-toggle-btn ${viewToRender === 'live' ? 'active' : ''}" onclick="toggleAnalyticsView('live')">
                            📊 Données de l'Agenda en Direct (${totalSlots} créneaux)
                        </button>
                        <button class="ga-toggle-btn ${viewToRender === 'empty' ? 'active' : ''}" onclick="toggleAnalyticsView('empty')">
                            🏷️ État Vide (Capture G-X4V4T35HY7)
                        </button>
                    </div>

                    <div class="ga-header-right">
                        <button class="ga-btn-back" onclick="switchTab('tab-agenda')">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
                            Retour à l'Agenda
                        </button>
                        <button class="ga-btn-external" onclick="showToast('Affichage Analytics : ID de mesure G-X4V4T35HY7 actif', 'info')">
                            Afficher plus de données dans Google Analytics
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                        </button>
                    </div>
                </div>

                <!-- MAIN CARD ACCUEIL -->
                <div class="ga-main-card">
                    <div class="ga-card-header">
                        <div class="ga-card-title">Accueil</div>
                        <div class="ga-card-actions">
                            <button class="ga-icon-btn" title="Fenêtre miniature" onclick="showToast('Mode Picture-in-picture disponible sur grand écran', 'info')">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><rect x="12" y="12" width="7" height="7" rx="1"></rect></svg>
                            </button>
                            <button class="ga-icon-btn" title="Statistiques avancées" onclick="toggleAnalyticsView(currentAnalyticsView === 'live' ? 'empty' : 'live')">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                            </button>
                        </div>
                    </div>
            `;

    if (viewToRender === 'empty') {
        // REPRODUCTION EXACTE DE LA CAPTURE 3 DU CLIENT
        contentHtml += `
                    <div class="ga-empty-state-row">
                        <div class="ga-empty-left">
                            <div class="ga-empty-heading">
                                Aucune donnée reçue de votre site Web pour l'instant.
                            </div>
                            <div class="ga-empty-desc">
                                Pour commencer à collecter des données, assurez-vous que le site Web est tagué à l'aide de l'ID de mesure :<strong>G-X4V4T35HY7</strong>
                            </div>
                            <button class="ga-btn-blue-primary" onclick="showToast('ID G-X4V4T35HY7 : Tag Google Analytics prêt et configuré.', 'success')">
                                Obtenir des instructions concernant l'ajout de tags
                            </button>
                        </div>

                        <div class="ga-empty-right">
                            <svg width="340" height="190" viewBox="0 0 340 190" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <!-- Doorway frame -->
                                <rect x="235" y="20" width="75" height="165" rx="3" fill="#1b212f" stroke="#3c4558" stroke-width="1.5" />
                                <path d="M272 20 L310 20 L310 185 L272 185 Z" fill="#151b27" opacity="0.6" />
                                
                                <!-- Plant near doorway -->
                                <path d="M312 165 Q322 150 318 135 Q314 150 312 165" fill="none" stroke="#5f6368" stroke-width="1.5" />
                                <path d="M314 160 Q328 155 326 143 Q318 153 314 160" fill="none" stroke="#5f6368" stroke-width="1.5" />
                                <path d="M311 163 Q304 153 306 143 Q310 153 311 163" fill="none" stroke="#5f6368" stroke-width="1.5" />
                                <path d="M307 185 L317 185 L319 168 L305 168 Z" fill="#202124" stroke="#5f6368" stroke-width="1.5" />

                                <!-- Browser Window Card -->
                                <rect x="20" y="40" width="180" height="125" rx="6" fill="#1e222d" stroke="#5f6368" stroke-width="1.5" />
                                <line x1="20" y1="68" x2="200" y2="68" stroke="#3c4558" stroke-width="1.5" />
                                <circle cx="36" cy="54" r="3" fill="#5f6368" />
                                <circle cx="46" cy="54" r="3" fill="#5f6368" />
                                <circle cx="56" cy="54" r="3" fill="#5f6368" />
                                <circle cx="66" cy="54" r="3" fill="#5f6368" />

                                <!-- Sparkle Badge -->
                                <circle cx="75" cy="40" r="16" fill="#171b26" stroke="#5f6368" stroke-width="1.5" />
                                <path d="M75 30 Q75 40 85 40 Q75 40 75 50 Q75 40 65 40 Q75 40 75 30 Z" fill="#8ab4f8" />
                                <circle cx="66" cy="34" r="1.5" fill="#8ab4f8" />
                                <circle cx="84" cy="46" r="1" fill="#8ab4f8" />

                                <!-- Search Input bar in browser -->
                                <rect x="32" y="82" width="130" height="22" rx="11" fill="#151b27" stroke="#3c4558" stroke-width="1.5" />
                                <circle cx="140" cy="93" r="5" fill="none" stroke="#8ab4f8" stroke-width="1.5" />
                                <line x1="144" y1="97" x2="149" y2="102" stroke="#8ab4f8" stroke-width="1.5" stroke-linecap="round" />

                                <!-- Decorative lines inside browser -->
                                <rect x="35" y="115" width="80" height="5" rx="2.5" fill="#3c4558" />
                                <rect x="35" y="125" width="50" height="5" rx="2.5" fill="#2d3342" />

                                <!-- Small vase under browser -->
                                <path d="M70 185 L80 185 L83 172 L67 172 Z" fill="#202124" stroke="#5f6368" stroke-width="1.5" />
                                <path d="M75 172 Q75 162 72 156 Q78 162 75 172" fill="none" stroke="#5f6368" stroke-width="1.5" />
                                <circle cx="72" cy="154" r="2" fill="#8ab4f8" />

                                <!-- Walking Character -->
                                <circle cx="245" cy="50" r="7" fill="#dadce0" />
                                <path d="M240 58 L252 58 L250 102 L238 102 Z" fill="#202124" stroke="#3c4558" stroke-width="1.2" />
                                <path d="M239 102 L234 155 L229 155 L235 102 Z" fill="#3c4558" />
                                <path d="M246 102 L256 150 L251 150 L243 102 Z" fill="#2d3342" />
                                <path d="M228 155 L234 155 L232 159 L225 159 Z" fill="#1a73e8" />
                                <path d="M250 150 L257 150 L258 154 L252 154 Z" fill="#1a73e8" />
                                <rect x="226" y="74" width="26" height="32" rx="2" fill="#171b26" stroke="#8ab4f8" stroke-width="1.2" />
                                <line x1="230" y1="81" x2="246" y2="81" stroke="#8ab4f8" stroke-width="1" />
                                <line x1="230" y1="87" x2="244" y2="87" stroke="#8ab4f8" stroke-width="1" />
                                <line x1="230" y1="93" x2="240" y2="93" stroke="#8ab4f8" stroke-width="1" />
                                <path d="M246 62 L232 86 L239 91 L250 67" fill="none" stroke="#dadce0" stroke-width="2.2" stroke-linecap="round" />

                                <!-- Ground line -->
                                <line x1="10" y1="185" x2="330" y2="185" stroke="#3c4558" stroke-width="1" />
                            </svg>
                        </div>
                    </div>
                `;
    } else {
        // SUIVANT LES DONNÉES DE L'AGENDA (KPIs, HISTOGRAMME, DISTRIBUTION)
        contentHtml += `
                    <div style="margin-bottom: 20px;">
                        <div style="font-size:0.95rem; color:#8ab4f8; margin-bottom:14px;">
                            Synthèse consolidée des activités, créneaux et victoires de votre Agenda de Réalité.
                        </div>

                        <!-- GRILLE DES MÉTRIQUES GOOGLE ANALYTICS -->
                        <div class="ga-stats-grid">
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Créneaux Totaux</div>
                                <div class="ga-stat-tile-value">${totalSlots}</div>
                                <div class="ga-stat-tile-sub">Planifiés dans l'agenda</div>
                            </div>
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Taux de Réalisation</div>
                                <div class="ga-stat-tile-value">${victoryRate}%</div>
                                <div class="ga-stat-tile-sub">${completedVictories} / ${totalVictories} victoires validées</div>
                            </div>
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Volume de Focus</div>
                                <div class="ga-stat-tile-value">${totalHours.toFixed(1)}h</div>
                                <div class="ga-stat-tile-sub">Temps d'exécution estimé</div>
                            </div>
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Jours Actifs</div>
                                <div class="ga-stat-tile-value">${activeDatesSet.size}</div>
                                <div class="ga-stat-tile-sub">Jours avec activités enregistrées</div>
                            </div>
                        </div>

                        <!-- HISTOGRAMME D'ACTIVITÉ MENSUEL -->
                        <div class="ga-chart-card">
                            <div class="ga-chart-title">
                                <span>Activité Quotidienne - Novembre 2026</span>
                                <span style="font-size:0.8rem; color:#9aa0a6;">Volume combiné : créneaux + victoires</span>
                            </div>
                            <div class="ga-bar-chart">
                                ${chartBarsHtml}
                            </div>
                        </div>

                        <!-- RÉPARTITION PAR PLAGE HORAIRE -->
                        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:16px; margin-bottom:24px;">
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Matin (06h - 12h)</div>
                                <div class="ga-stat-tile-value">${morningCount} <span style="font-size:0.9rem; font-weight:normal; color:#9aa0a6;">créneaux</span></div>
                                <div class="ga-progress-bar"><div class="ga-progress-fill" style="width:${totalSlots > 0 ? (morningCount / totalSlots) * 100 : 0}%;"></div></div>
                            </div>
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Après-Midi (12h - 18h)</div>
                                <div class="ga-stat-tile-value">${afternoonCount} <span style="font-size:0.9rem; font-weight:normal; color:#9aa0a6;">créneaux</span></div>
                                <div class="ga-progress-bar"><div class="ga-progress-fill" style="width:${totalSlots > 0 ? (afternoonCount / totalSlots) * 100 : 0}%;"></div></div>
                            </div>
                            <div class="ga-stat-tile">
                                <div class="ga-stat-tile-title">Soirée (18h - 23h)</div>
                                <div class="ga-stat-tile-value">${eveningCount} <span style="font-size:0.9rem; font-weight:normal; color:#9aa0a6;">créneaux</span></div>
                                <div class="ga-progress-bar"><div class="ga-progress-fill" style="width:${totalSlots > 0 ? (eveningCount / totalSlots) * 100 : 0}%;"></div></div>
                            </div>
                        </div>

                        <!-- DERNIÈRES ENTRÉES DE L'AGENDA -->
                        <div class="ga-chart-card">
                            <div class="ga-chart-title">
                                <span>Derniers Événements & Victoires de l'Agenda</span>
                                <button class="ga-btn-back" style="padding:4px 10px; font-size:0.75rem;" onclick="switchTab('tab-agenda')">Ouvrir l'Agenda complet</button>
                            </div>
                            <div class="ga-table-container">
                                <div class="ga-table-header">
                                    <div class="ga-col-date">Date</div>
                                    <div class="ga-col-time">Heure</div>
                                    <div class="ga-col-title">Titre / Activité</div>
                                    <div class="ga-col-type">Type</div>
                                    <div class="ga-col-status">Statut</div>
                                </div>
                                ${recentEventsHtml}
                            </div>
                        </div>
                    </div>
                `;
    }

    contentHtml += `
                </div>

                <!-- FOOTER GOOGLE ANALYTICS -->
                <div class="ga-footer">
                    <span>©2026 Google</span>
                    <span>|</span>
                    <a href="#" onclick="switchTab('tab-analytics'); return false;">Accueil Analytics</a>
                    <span>|</span>
                    <a href="#" onclick="showToast('Conditions d\\'utilisation Google Analytics 2026', 'info'); return false;">Conditions d'utilisation</a>
                    <span>|</span>
                    <a href="#" onclick="showToast('Règles de confidentialité des données', 'info'); return false;">Règles de confidentialité</a>
                    <span>|</span>
                    <a href="#" onclick="showToast('Merci ! Votre commentaire a été enregistré.', 'success'); return false;">💬 Envoyer des commentaires</a>
                </div>
            `;

    container.innerHTML = contentHtml;
}

// ==========================================
// 0. MY REALITY : GOOGLE DARK AGENDA COMPLET & MULTI-VUES
// ==========================================
let realitySelectedDate = null;
let agendaViewMode = 'month'; // 'month' (par défaut comme dans l'image) | 'week' | 'day'
let gcalFilters = {
    victories: true,
    schedule: true,
    tomorrow: true
};
let gcalViewYear = null;
let gcalViewMonth = null; // 0-11
let gcalMiniYear = null;
let gcalMiniMonth = null; // 0-11

function getActiveRealityDate() {
    if (!realitySelectedDate) {
        realitySelectedDate = appData.currentDate || new Date().toISOString().slice(0, 10);
    }
    return realitySelectedDate;
}

function setAgendaViewMode(mode) {
    agendaViewMode = mode;
    ['btnGcalMonth', 'btnGcalWeek', 'btnGcalDay'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.classList.remove('active');
    });
    const activeBtn = document.getElementById('btnGcal' + mode.charAt(0).toUpperCase() + mode.slice(1));
    if (activeBtn) activeBtn.classList.add('active');
    renderRealityAgenda();
}

function setRealityDateToday() {
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    realitySelectedDate = todayStr;
    const p = parseDateParts(todayStr);
    gcalViewYear = p.year;
    gcalViewMonth = p.month;
    gcalMiniYear = p.year;
    gcalMiniMonth = p.month;
    renderRealityAgenda();
}

function selectRealitySpecificDate(dateStr) {
    realitySelectedDate = dateStr;
    const p = parseDateParts(dateStr);
    gcalViewYear = p.year;
    gcalViewMonth = p.month;
    gcalMiniYear = p.year;
    gcalMiniMonth = p.month;
    renderRealityAgenda();
}

function openGcalDayDetail(dateStr) {
    realitySelectedDate = dateStr;
    const p = parseDateParts(dateStr);
    gcalViewYear = p.year;
    gcalViewMonth = p.month;
    gcalMiniYear = p.year;
    gcalMiniMonth = p.month;
    agendaViewMode = 'day';
    renderRealityAgenda();
}

function openProjectOverviewToday() {
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    const todayStr = appData.currentDate || (typeof getTodayDateString === 'function' ? getTodayDateString() : new Date().toISOString().slice(0, 10));
    const p = parseDateParts(todayStr);
    realitySelectedDate = todayStr;
    gcalViewYear = p.year;
    gcalViewMonth = p.month;
    gcalMiniYear = p.year;
    gcalMiniMonth = p.month;
    agendaViewMode = 'month';
    switchTab('tab-agenda', true);
    document.querySelectorAll('.fb-nav-item').forEach(el => el.classList.remove('active'));
    const overviewEl = document.getElementById('fbNavCockpit');
    if (overviewEl && overviewEl.classList) overviewEl.classList.add('active');
}

function closeGcalDayDetail() {
    agendaViewMode = 'month';
    renderRealityAgenda();
}

function navigateGcal(delta) {
    const activeDate = getActiveRealityDate();
    if (agendaViewMode === 'month') {
        if (gcalViewMonth === null) {
            const p = parseDateParts(activeDate);
            gcalViewYear = p.year;
            gcalViewMonth = p.month;
        }
        gcalViewMonth += delta;
        if (gcalViewMonth < 0) {
            gcalViewMonth = 11;
            gcalViewYear--;
        } else if (gcalViewMonth > 11) {
            gcalViewMonth = 0;
            gcalViewYear++;
        }
        gcalMiniYear = gcalViewYear;
        gcalMiniMonth = gcalViewMonth;
    } else if (agendaViewMode === 'week') {
        const p = parseDateParts(activeDate);
        const d = new Date(p.year, p.month, p.day + (delta * 7));
        realitySelectedDate = formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
        gcalViewYear = d.getFullYear();
        gcalViewMonth = d.getMonth();
        gcalMiniYear = gcalViewYear;
        gcalMiniMonth = gcalViewMonth;
    } else if (agendaViewMode === 'day') {
        const p = parseDateParts(activeDate);
        const d = new Date(p.year, p.month, p.day + delta);
        realitySelectedDate = formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
        gcalViewYear = d.getFullYear();
        gcalViewMonth = d.getMonth();
        gcalMiniYear = gcalViewYear;
        gcalMiniMonth = gcalViewMonth;
    }
    renderRealityAgenda();
}

function navigateMiniGcal(delta) {
    if (gcalMiniMonth === null) {
        const p = parseDateParts(getActiveRealityDate());
        gcalMiniYear = p.year;
        gcalMiniMonth = p.month;
    }
    gcalMiniMonth += delta;
    if (gcalMiniMonth < 0) {
        gcalMiniMonth = 11;
        gcalMiniYear--;
    } else if (gcalMiniMonth > 11) {
        gcalMiniMonth = 0;
        gcalMiniYear++;
    }
    renderGcalMiniCalendar();
}

let gcalSearchQuery = '';
let gcalQuickComposerHour = '09h00';
let gcalDayLastAutoScrollKey = '';

function setGcalSearchQuery(q) {
    gcalSearchQuery = String(q || '').trim();
    const inp = document.getElementById('gcalQuickSearchInput');
    if (inp && inp.value !== gcalSearchQuery && q === '') inp.value = '';
    const clr = document.getElementById('gcalSearchClearBtn');
    if (clr) clr.style.display = gcalSearchQuery ? 'inline-flex' : 'none';
    renderRealityAgenda();
}

function gcalMatchesSearch(textA, textB, timeStr) {
    if (!gcalSearchQuery) return true;
    const needle = gcalSearchQuery.toLowerCase();
    return (
        String(textA || '').toLowerCase().includes(needle) ||
        String(textB || '').toLowerCase().includes(needle) ||
        String(timeStr || '').toLowerCase().includes(needle)
    );
}

function getIsoWeekNumber(year, month0, day) {
    const d = new Date(Date.UTC(year, month0, day));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function parseBlockDurationMinutes(timeStr) {
    const raw = String(timeStr || '').trim();
    if (!raw) return 60;
    const parts = raw.split('-').map(s => s.trim());
    const toMin = (tok) => {
        const m = String(tok || '').match(/^(\d{1,2})(?:[h:](\d{1,2})?)?/i);
        if (!m) return null;
        return (parseInt(m[1], 10) || 0) * 60 + (parseInt(m[2] || '0', 10) || 0);
    };
    const a = toMin(parts[0]);
    if (a === null) return 60;
    if (parts.length < 2) return 60;
    const b = toMin(parts[1]);
    if (b === null) return 60;
    const diff = b >= a ? (b - a) : ((24 * 60 - a) + b);
    return diff > 0 ? diff : 60;
}

function formatDurationShort(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (m === 0) return '0h';
    const h = Math.floor(m / 60);
    const r = m % 60;
    if (h === 0) return `${r}m`;
    if (r === 0) return `${h}h`;
    return `${h}h${r < 10 ? '0' + r : r}`;
}

function setGcalQuickHour(val) {
    gcalQuickComposerHour = val || '09h00';
}

function submitSidebarQuickSchedule(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    const inp = document.getElementById('gcalSidebarQuickInput');
    const sel = document.getElementById('gcalSidebarQuickHour');
    if (!inp) return;
    let raw = inp.value.trim();
    if (!raw) return;
    let timeStr = (sel && sel.value) || gcalQuickComposerHour || '09h00';
    // Détection intelligente d'une heure saisie au début ex: "14h30 Point client" ou "09:00 Sport"
    const leadMatch = raw.match(/^(\d{1,2})\s*[h:]\s*(\d{2})?\s+(.+)$/i);
    if (leadMatch) {
        const hh = String(Math.min(23, Math.max(0, parseInt(leadMatch[1], 10) || 0))).padStart(2, '0');
        const mm = leadMatch[2] ? String(Math.min(59, parseInt(leadMatch[2], 10) || 0)).padStart(2, '0') : '00';
        timeStr = `${hh}h${mm}`;
        raw = leadMatch[3].trim();
    }
    if (!raw) return;
    const dateStr = getActiveRealityDate();
    const newEvent = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        time: timeStr,
        title: raw,
        desc: '',
        attachment: null,
        notificationEve: null,
        done: false
    };
    const dayData = getDayData(dateStr);
    if (!dayData.schedule) dayData.schedule = [];
    dayData.schedule.push(newEvent);

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    if (dateStr === realTodayStr) {
        if (!appData.schedule) appData.schedule = [];
        if (dayData.schedule !== appData.schedule) appData.schedule.push(newEvent);
    }
    if (dateStr === tomorrowStr) {
        if (!appData.tomorrowSchedule) appData.tomorrowSchedule = [];
        if (dayData.schedule !== appData.tomorrowSchedule) appData.tomorrowSchedule.push(newEvent);
        appData.tomorrowPrepared = true;
    }
    inp.value = '';
    logActivity("Exécution", `Créneau express ajouté (${dateStr} à ${timeStr}) : ${raw}`);
    saveToStorage();
    if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule();
    if (typeof renderCockpit === 'function') renderCockpit();
    renderRealityAgenda();
}

function scrollGcalDayToHour(hour) {
    const scroller = document.getElementById('gcalDayTimelineScroll');
    const row = document.getElementById('gcal-hour-' + Math.max(0, Math.min(23, Number(hour) || 0)));
    if (scroller && row) {
        scroller.scrollTo({ top: Math.max(0, row.offsetTop - 16), behavior: 'smooth' });
    }
}

function toggleGcalFilter(type) {
    if (type in gcalFilters) {
        const idSuffix = type.charAt(0).toUpperCase() + type.slice(1);
        const chk = document.getElementById('gcalFilter' + idSuffix);
        const chip = document.getElementById('chipFilter' + idSuffix);
        if (chk) gcalFilters[type] = chk.checked;
        else gcalFilters[type] = !gcalFilters[type];
        if (chip) {
            chip.classList.toggle('chip-active', !!gcalFilters[type]);
            chip.classList.toggle('is-on', !!gcalFilters[type]);
        }
        renderRealityAgenda();
    }
}

// LECTURE SEULE D'UNE DATE (NE POLLUE PAS appData.days LORS DE LA NAVIGATION)
function ensureScheduleIds(arr) {
    if (!Array.isArray(arr) || Object.isFrozen(arr)) return arr;
    for (let i = 0; i < arr.length; i++) {
        const s = arr[i];
        if (s && typeof s === 'object' && (s.id == null || s.id === '' || s.id === 'undefined')) {
            s.id = Date.now() + i * 11 + Math.floor(Math.random() * 10000);
        }
    }
    return arr;
}

const EMPTY_DAY_DATA = Object.freeze({ victories: Object.freeze([]), schedule: Object.freeze([]) });
function peekDayData(dateStr) {
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    if (dateStr === realTodayStr) {
        return { victories: appData.ruleOfThree || [], schedule: ensureScheduleIds(appData.schedule || []) };
    }
    const tomorrowStr = getNextDateString(realTodayStr);
    if (dateStr === tomorrowStr) {
        return { victories: appData.tomorrowVictories || [], schedule: ensureScheduleIds(appData.tomorrowSchedule || []) };
    }
    if (appData.days && appData.days[dateStr]) {
        ensureScheduleIds(appData.days[dateStr].schedule);
        return appData.days[dateStr];
    }
    if (appData.history && appData.history[dateStr]) {
        return {
            victories: appData.history[dateStr].victories || [],
            schedule: ensureScheduleIds(appData.history[dateStr].schedule || [])
        };
    }
    return EMPTY_DAY_DATA;
}

// GESTIONNAIRE UNIFIÉ PAR DATE POUR VICTOIRES ET CRÉNEAUX
function getDayData(dateStr) {
    if (!appData.days) appData.days = {};
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    // 1. Aujourd'hui : synchronisé avec ruleOfThree et schedule
    if (dateStr === realTodayStr) {
        if (!Array.isArray(appData.schedule)) appData.schedule = [];
        ensureScheduleIds(appData.schedule);
        if (!appData.days[dateStr]) {
            appData.days[dateStr] = {
                victories: appData.ruleOfThree || [],
                schedule: appData.schedule
            };
        } else {
            appData.days[dateStr].victories = appData.ruleOfThree || [];
            appData.days[dateStr].schedule = appData.schedule;
        }
        return appData.days[dateStr];
    }

    // 2. Demain (J+1) : synchronisé avec tomorrowVictories et tomorrowSchedule
    if (dateStr === tomorrowStr) {
        if (!Array.isArray(appData.tomorrowSchedule)) appData.tomorrowSchedule = [];
        ensureScheduleIds(appData.tomorrowSchedule);
        if (!appData.days[dateStr]) {
            appData.days[dateStr] = {
                victories: appData.tomorrowVictories || [],
                schedule: appData.tomorrowSchedule
            };
        } else {
            appData.days[dateStr].victories = appData.tomorrowVictories || [];
            appData.days[dateStr].schedule = appData.tomorrowSchedule;
        }
        return appData.days[dateStr];
    }

    // 3. Jour archivé dans l'historique
    if (appData.history && appData.history[dateStr]) {
        if (!appData.days[dateStr]) {
            appData.days[dateStr] = {
                victories: appData.history[dateStr].victories || [],
                schedule: ensureScheduleIds(appData.history[dateStr].schedule || [])
            };
        } else {
            ensureScheduleIds(appData.days[dateStr].schedule);
        }
        return appData.days[dateStr];
    }

    // 4. Jour personnalisé quelconque
    if (!appData.days[dateStr]) {
        appData.days[dateStr] = {
            victories: [],
            schedule: []
        };
    } else {
        ensureScheduleIds(appData.days[dateStr].schedule);
    }
    return appData.days[dateStr];
}

function addAgendaScheduleItem(dateStr, newEvent) {
    if (!dateStr || !newEvent) return null;
    if (!appData.days) appData.days = {};
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    if (dateStr === realTodayStr) {
        if (!Array.isArray(appData.schedule)) appData.schedule = [];
        appData.schedule.push(newEvent);
        appData.days[dateStr] = {
            victories: appData.ruleOfThree || [],
            schedule: appData.schedule
        };
    } else if (dateStr === tomorrowStr) {
        if (!Array.isArray(appData.tomorrowSchedule)) appData.tomorrowSchedule = [];
        appData.tomorrowSchedule.push(newEvent);
        appData.tomorrowPrepared = true;
        appData.days[dateStr] = {
            victories: appData.tomorrowVictories || [],
            schedule: appData.tomorrowSchedule
        };
    } else {
        const dayData = getDayData(dateStr);
        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(newEvent);
    }

    if (typeof gcalFilters === 'object' && gcalFilters) {
        gcalFilters.schedule = true;
    }
    if (typeof gcalSearchQuery === 'string' && gcalSearchQuery && !gcalMatchesSearch(newEvent.title, newEvent.desc, newEvent.time)) {
        gcalSearchQuery = '';
        const sInp = document.getElementById('gcalSearchInput');
        if (sInp) sInp.value = '';
    }

    try { logActivity("Exécution", `Tâche To-Do placée (${dateStr} · ${newEvent.time}) : ${newEvent.title}`); } catch (e) { }
    try { saveToStorage(true); } catch (e) { }
    try { renderRealityAgenda(); } catch (e) { }
    try { if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule(); } catch (e) { }
    try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) { }
    return newEvent;
}

function updateAgendaScheduleItem(dateStr, eventId, patch) {
    if (!dateStr || !patch) return null;
    const dayData = getDayData(dateStr);
    if (!dayData || !Array.isArray(dayData.schedule)) return null;
    dayData.schedule.forEach((item, i) => {
        if (item && item.id == null) item.id = Date.now() + i + Math.floor(Math.random() * 1000);
    });
    const idKey = String(eventId == null ? '' : eventId);
    let target = null;
    if (idKey.startsWith('idx_')) {
        const idx = parseInt(idKey.slice(4), 10);
        const sorted = sortScheduleBlocks(dayData.schedule);
        target = (idx >= 0 && idx < sorted.length) ? sorted[idx] : null;
    } else if (idKey) {
        target = dayData.schedule.find(s => String(s.id) === idKey) || null;
    }
    if (!target) return null;
    Object.assign(target, patch);

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    if (dateStr === realTodayStr && Array.isArray(appData.schedule)) {
        const c = appData.schedule.find(s => String(s.id) === String(target.id));
        if (c && c !== target) Object.assign(c, patch);
    }
    if (dateStr === tomorrowStr && Array.isArray(appData.tomorrowSchedule)) {
        const c = appData.tomorrowSchedule.find(s => String(s.id) === String(target.id));
        if (c && c !== target) Object.assign(c, patch);
    }

    try { saveToStorage(true); } catch (e) { }
    try { renderRealityAgenda(); } catch (e) { }
    try { if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule(); } catch (e) { }
    try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) { }
    return target;
}

function sortScheduleBlocks(blocks) {
    return (blocks || []).slice().sort((a, b) => {
        const parseT = (t) => {
            if (!t) return 0;
            const cleaned = t.replace('h', ':').replace('H', ':');
            const parts = cleaned.split('-')[0].trim().split(':');
            return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
        };
        return parseT(a.time) - parseT(b.time);
    });
}

function formatDateFR(dateStr) {
    if (window.MR_I18N && typeof window.MR_I18N.formatDateLocalized === 'function') {
        return window.MR_I18N.formatDateLocalized(dateStr);
    }
    try {
        const p = parseDateParts(dateStr);
        const d = new Date(p.year, p.month, p.day);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const str = d.toLocaleDateString('fr-FR', options);
        return str.charAt(0).toUpperCase() + str.slice(1);
    } catch (e) {
        return dateStr;
    }
}

// ==========================================
// RENDU PRINCIPAL DE L'AGENDA SAAS WORKSTATION
// ==========================================
function renderRealityAgenda() {
    if (typeof restoreDayEventModalToBody === 'function') restoreDayEventModalToBody();
    const activeDateStr = getActiveRealityDate();
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    const p = parseDateParts(activeDateStr);

    if (gcalViewYear === null || gcalViewMonth === null) {
        gcalViewYear = p.year;
        gcalViewMonth = p.month;
    }
    if (gcalMiniYear === null || gcalMiniMonth === null) {
        gcalMiniYear = p.year;
        gcalMiniMonth = p.month;
    }

    const monthNames = (window.MR_I18N && window.MR_I18N.getMonthNames) ? window.MR_I18N.getMonthNames() : ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const monthShort = (window.MR_I18N && window.MR_I18N.getMonthShortNames) ? window.MR_I18N.getMonthShortNames() : ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
    const isoWk = getIsoWeekNumber(p.year, p.month, p.day);

    const heading = document.getElementById('gcalMonthHeading');
    if (heading) {
        if (agendaViewMode === 'month') {
            heading.innerText = `${monthNames[gcalViewMonth]} ${gcalViewYear}`;
        } else if (agendaViewMode === 'week') {
            heading.innerText = `${monthNames[p.month]} ${p.year}`;
        } else {
            heading.innerText = formatDateFR(activeDateStr);
        }
    }

    // Calcul des métriques temps-réel pour le badge SaaS de la topbar
    const metaEl = document.getElementById('gcalTopbarMeta');
    if (metaEl) {
        let totalBlocks = 0, doneBlocks = 0, totalMins = 0;
        if (agendaViewMode === 'month') {
            const mDays = new Date(gcalViewYear, gcalViewMonth + 1, 0).getDate();
            for (let d = 1; d <= mDays; d++) {
                const dd = peekDayData(formatDateISO(gcalViewYear, gcalViewMonth, d));
                const sc = dd.schedule || [];
                totalBlocks += sc.length;
                sc.forEach(s => { if (s.done) doneBlocks++; totalMins += parseBlockDurationMinutes(s.time); });
            }
            metaEl.innerHTML = `<span class="gcal-meta-pill">S${String(isoWk).padStart(2, '0')}</span>` +
                (totalBlocks > 0
                    ? `<span class="gcal-meta-sep">·</span><span>${totalBlocks} créneau${totalBlocks > 1 ? 'x' : ''}</span><span class="gcal-meta-sep">·</span><span>${formatDurationShort(totalMins)}</span>`
                    : `<span class="gcal-meta-sep">·</span><span>Mois vierge</span>`);
        } else if (agendaViewMode === 'week') {
            const baseD = new Date(p.year, p.month, p.day);
            const dow = (baseD.getDay() + 6) % 7;
            const mon = new Date(p.year, p.month, p.day - dow);
            const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
            for (let i = 0; i < 7; i++) {
                const cur = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
                const dd = peekDayData(formatDateISO(cur.getFullYear(), cur.getMonth(), cur.getDate()));
                const sc = dd.schedule || [];
                totalBlocks += sc.length;
                sc.forEach(s => { if (s.done) doneBlocks++; totalMins += parseBlockDurationMinutes(s.time); });
            }
            metaEl.innerHTML = `<span class="gcal-meta-pill">S${String(isoWk).padStart(2, '0')}</span>` +
                `<span class="gcal-meta-sep">·</span><span>${mon.getDate()} ${monthShort[mon.getMonth()]} – ${sun.getDate()} ${monthShort[sun.getMonth()]}</span>` +
                `<span class="gcal-meta-sep">·</span><span>${totalBlocks} crén. (${formatDurationShort(totalMins)})</span>`;
        } else {
            const dd = peekDayData(activeDateStr);
            const sc = dd.schedule || [];
            totalBlocks = sc.length;
            sc.forEach(s => { if (s.done) doneBlocks++; totalMins += parseBlockDurationMinutes(s.time); });
            metaEl.innerHTML = `<span class="gcal-meta-pill">S${String(isoWk).padStart(2, '0')}</span>` +
                `<span class="gcal-meta-sep">·</span><span>${totalBlocks} créneau${totalBlocks > 1 ? 'x' : ''}</span>` +
                `<span class="gcal-meta-sep">·</span><span>${formatDurationShort(totalMins)} planifié${totalMins > 60 ? 's' : ''}</span>`;
        }
    }

    // État bouton Aujourd'hui & calques
    const todayBtn = document.getElementById('btnGcalToday');
    if (todayBtn) {
        const realP = parseDateParts(realTodayStr);
        const onToday = (agendaViewMode === 'month')
            ? (gcalViewYear === realP.year && gcalViewMonth === realP.month && activeDateStr === realTodayStr)
            : (activeDateStr === realTodayStr);
        todayBtn.classList.toggle('is-current', onToday);
    }
    const chipSch = document.getElementById('chipFilterSchedule');
    if (chipSch) chipSch.classList.toggle('is-on', !!gcalFilters.schedule);
    const chipVic = document.getElementById('chipFilterVictories');
    if (chipVic) chipVic.classList.toggle('is-on', !!gcalFilters.victories);

    // Boutons de vue actifs
    ['btnGcalMonth', 'btnGcalWeek', 'btnGcalDay'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.classList.remove('active');
    });
    const activeBtn = document.getElementById('btnGcal' + agendaViewMode.charAt(0).toUpperCase() + agendaViewMode.slice(1));
    if (activeBtn) activeBtn.classList.add('active');

    // Rendu de la sidebar SaaS à gauche (mini-calendrier + ajout express + focus du jour)
    renderGcalMiniCalendar();

    // Rendu de la vue centrale
    const container = document.getElementById('gcalViewContainer');
    if (!container) return;

    if (agendaViewMode === 'month') {
        renderGcalMonthView(container, activeDateStr, realTodayStr, tomorrowStr);
    } else if (agendaViewMode === 'week') {
        renderGcalWeekView(container, activeDateStr, realTodayStr, tomorrowStr);
    } else if (agendaViewMode === 'day') {
        renderGcalDayView(container, activeDateStr, realTodayStr, tomorrowStr);
    }
    tabRenderedVersion['tab-agenda'] = appDataVersion;
}

// ==========================================
// SIDEBAR GAUCHE SAAS : MINI-CALENDRIER CARRÉ + COMPOSER EXPRESS + FOCUS JOUR
// ==========================================
function renderGcalMiniCalendar() {
    const miniBox = document.getElementById('gcalMiniCalendar');
    if (!miniBox) return;

    const activeDateStr = getActiveRealityDate();
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const monthNames = (window.MR_I18N && window.MR_I18N.getMonthNames) ? window.MR_I18N.getMonthNames() : ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const dayShortList = (window.MR_I18N && window.MR_I18N.getWeekdayShortSun) ? window.MR_I18N.getWeekdayShortSun() : ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
    const monthShortList = (window.MR_I18N && window.MR_I18N.getMonthShortNames) ? window.MR_I18N.getMonthShortNames() : ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

    const firstDay = new Date(gcalMiniYear, gcalMiniMonth, 1);
    const lastDay = new Date(gcalMiniYear, gcalMiniMonth + 1, 0);
    const totalDays = lastDay.getDate();
    const startCol = (firstDay.getDay() + 6) % 7;
    const prevLastDay = new Date(gcalMiniYear, gcalMiniMonth, 0).getDate();
    const dayHeaders = (window.MR_I18N && window.MR_I18N.getWeekdayShortMon) ? window.MR_I18N.getWeekdayShortMon() : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    let calCellsHtml = '';

    // Mois précédent
    for (let i = startCol - 1; i >= 0; i--) {
        const dayNum = prevLastDay - i;
        const prevM = gcalMiniMonth === 0 ? 11 : gcalMiniMonth - 1;
        const prevY = gcalMiniMonth === 0 ? gcalMiniYear - 1 : gcalMiniYear;
        const dateStr = formatDateISO(prevY, prevM, dayNum);
        const isSel = (dateStr === activeDateStr);
        calCellsHtml += `<button type="button" class="gcal-mini-cell other-month ${isSel ? 'is-selected' : ''}" onclick="selectRealitySpecificDate('${dateStr}')"><span>${dayNum}</span></button>`;
    }

    // Mois courant
    for (let d = 1; d <= totalDays; d++) {
        const dateStr = formatDateISO(gcalMiniYear, gcalMiniMonth, d);
        const isSel = (dateStr === activeDateStr);
        const isToday = (dateStr === realTodayStr);
        calCellsHtml += `<button type="button" class="gcal-mini-cell ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}" onclick="selectRealitySpecificDate('${dateStr}')"><span>${d}</span></button>`;
    }

    // Mois suivant
    const totalRendered = startCol + totalDays;
    const targetTotal = totalRendered <= 35 ? 35 : 42;
    let nextD = 1;
    for (let i = totalRendered; i < targetTotal; i++) {
        const nextM = gcalMiniMonth === 11 ? 0 : gcalMiniMonth + 1;
        const nextY = gcalMiniMonth === 11 ? gcalMiniYear + 1 : gcalMiniYear;
        const dateStr = formatDateISO(nextY, nextM, nextD);
        const isSel = (dateStr === activeDateStr);
        calCellsHtml += `<button type="button" class="gcal-mini-cell other-month ${isSel ? 'is-selected' : ''}" onclick="selectRealitySpecificDate('${dateStr}')"><span>${nextD}</span></button>`;
        nextD++;
    }

    const weekRows = targetTotal / 7;
    const selP = parseDateParts(activeDateStr);
    const selObj = new Date(selP.year, selP.month, selP.day);
    const selLabel = `${dayShortList[selObj.getDay()]} ${selP.day} ${monthShortList[selP.month]}`;
    const selDayData = peekDayData(activeDateStr);
    const dayTodos = Array.isArray(selDayData.dayTodos) ? selDayData.dayTodos : [];
    const doneDayTodos = dayTodos.filter(t => t.done).length;
    const todoPct = dayTodos.length > 0 ? Math.round((doneDayTodos / dayTodos.length) * 100) : 0;

    let dayTodosHtml = '';
    if (dayTodos.length === 0) {
        dayTodosHtml = `<div class="gcal-daytodo-empty">Aucune tâche pour ce jour.</div>`;
    } else {
        dayTodosHtml = dayTodos.map((t, tIdx) => `
            <div class="gcal-daytodo-item ${t.done ? 'is-done' : ''}">
                <button type="button" class="gcal-daytodo-chk ${t.done ? 'is-on' : ''}" onclick="toggleGcalDayTodo('${activeDateStr}', ${tIdx})" title="${t.done ? 'Remettre à faire' : 'Terminer la tâche'}">${t.done ? '✓' : ''}</button>
                <span class="gcal-daytodo-txt">${escapeHtml(t.text)}</span>
                <button type="button" class="gcal-daytodo-del" onclick="deleteGcalDayTodo('${activeDateStr}', ${tIdx})" title="Supprimer">✕</button>
            </div>
        `).join('');
    }

    miniBox.innerHTML = `
                <div class="gcal-mini-header">
                    <span class="gcal-mini-month-title">${monthNames[gcalMiniMonth]} ${gcalMiniYear}</span>
                    <div class="gcal-mini-nav">
                        <button type="button" class="gcal-mini-nav-btn" onclick="navigateGcal(-1)" title="Période précédente">◀</button>
                        <button type="button" class="gcal-mini-nav-btn" onclick="navigateGcal(1)" title="Période suivante">▶</button>
                    </div>
                </div>
                <div class="gcal-sb-section gcal-sb-cal-card">
                    <div class="gcal-mini-grid" style="--mini-weeks: ${weekRows};">
                        ${dayHeaders.map(h => `<div class="gcal-mini-dayhead">${h}</div>`).join('')}
                        ${calCellsHtml}
                    </div>
                    <div class="gcal-daytodo-wrap">
                        <div class="gcal-daytodo-head">
                            <div class="gcal-daytodo-title-grp">
                                <span class="gcal-daytodo-kicker">TO-DO DU JOUR</span>
                                <span class="gcal-daytodo-date">${escapeHtml(selLabel)}</span>
                            </div>
                            <span class="gcal-daytodo-badge">${doneDayTodos}/${dayTodos.length}</span>
                        </div>
                        <div class="gcal-daytodo-bar" aria-hidden="true">
                            <div class="gcal-daytodo-bar-fill" style="width:${todoPct}%"></div>
                        </div>
                        <form class="gcal-daytodo-form" onsubmit="event.preventDefault(); addGcalDayTodo('${activeDateStr}');">
                            <input type="text" id="gcalDayTodoInput" class="gcal-daytodo-input" placeholder="Ajouter une tâche…" maxlength="140" autocomplete="off">
                            <button type="submit" class="gcal-daytodo-add" title="Ajouter">+</button>
                        </form>
                        <div class="gcal-daytodo-list" id="gcalDayTodoList">
                            ${dayTodosHtml}
                        </div>
                    </div>
                </div>
            `;
}

function addGcalDayTodo(dateStr) {
    const inp = document.getElementById('gcalDayTodoInput');
    const text = inp ? inp.value.trim() : '';
    if (!text) {
        if (inp) inp.focus();
        return;
    }
    const targetDate = dateStr || getActiveRealityDate();
    const dayData = getDayData(targetDate);
    if (!Array.isArray(dayData.dayTodos)) dayData.dayTodos = [];
    dayData.dayTodos.push({ id: Date.now(), text: text, done: false });
    saveToStorage();
    renderGcalMiniCalendar();
    setTimeout(() => {
        const nextInp = document.getElementById('gcalDayTodoInput');
        if (nextInp) nextInp.focus();
    }, 20);
}

function toggleGcalDayTodo(dateStr, idx) {
    const targetDate = dateStr || getActiveRealityDate();
    const dayData = getDayData(targetDate);
    if (!Array.isArray(dayData.dayTodos) || !dayData.dayTodos[idx]) return;
    dayData.dayTodos[idx].done = !dayData.dayTodos[idx].done;
    saveToStorage();
    renderGcalMiniCalendar();
}

function deleteGcalDayTodo(dateStr, idx) {
    const targetDate = dateStr || getActiveRealityDate();
    const dayData = getDayData(targetDate);
    if (!Array.isArray(dayData.dayTodos) || !dayData.dayTodos[idx]) return;
    dayData.dayTodos.splice(idx, 1);
    saveToStorage();
    renderGcalMiniCalendar();
}

// ==========================================
// MODULE SIDEBAR : SESSION FOCUS (DEEP WORK TIMER)
// ==========================================
var gcalFocusTimer = {
    presetMins: 25,
    totalSecs: 25 * 60,
    remainingSecs: 25 * 60,
    running: false,
    intervalId: null
};

function formatGcalFocusMMSS(secs) {
    const s = Math.max(0, Math.floor(secs || 0));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function updateGcalFocusTimerUI() {
    const clockEl = document.getElementById('gcalFocusTimerClock');
    const fillEl = document.getElementById('gcalFocusTimerFill');
    const cardEl = document.getElementById('gcalFocusTimerCard');
    const toggleEl = document.getElementById('gcalFocusTimerToggle');
    if (clockEl) clockEl.innerText = formatGcalFocusMMSS(gcalFocusTimer.remainingSecs);
    if (fillEl) {
        const pct = Math.min(100, Math.max(0, Math.round(((gcalFocusTimer.totalSecs - gcalFocusTimer.remainingSecs) / Math.max(1, gcalFocusTimer.totalSecs)) * 100)));
        fillEl.style.width = `${pct}%`;
    }
    if (cardEl) cardEl.classList.toggle('is-running', gcalFocusTimer.running);
    if (toggleEl) {
        toggleEl.title = gcalFocusTimer.running ? 'Mettre en pause' : 'Démarrer la session Focus';
        toggleEl.innerHTML = gcalFocusTimer.running
            ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg><span>Pause</span>'
            : '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Lancer</span>';
    }
}

function setGcalFocusPreset(mins) {
    if (gcalFocusTimer.intervalId) {
        clearInterval(gcalFocusTimer.intervalId);
        gcalFocusTimer.intervalId = null;
    }
    gcalFocusTimer.running = false;
    gcalFocusTimer.presetMins = mins;
    gcalFocusTimer.totalSecs = mins * 60;
    gcalFocusTimer.remainingSecs = mins * 60;
    renderGcalMiniCalendar();
}

function toggleGcalFocusTimer() {
    if (gcalFocusTimer.running) {
        gcalFocusTimer.running = false;
        if (gcalFocusTimer.intervalId) {
            clearInterval(gcalFocusTimer.intervalId);
            gcalFocusTimer.intervalId = null;
        }
        updateGcalFocusTimerUI();
        return;
    }
    if (gcalFocusTimer.remainingSecs <= 0) {
        gcalFocusTimer.remainingSecs = gcalFocusTimer.totalSecs;
    }
    gcalFocusTimer.running = true;
    updateGcalFocusTimerUI();
    gcalFocusTimer.intervalId = setInterval(() => {
        if (!gcalFocusTimer.running) return;
        gcalFocusTimer.remainingSecs = Math.max(0, gcalFocusTimer.remainingSecs - 1);
        mrSilentEmpireRecordSecond();
        updateGcalFocusTimerUI();
        if (gcalFocusTimer.remainingSecs <= 0) {
            mrSilentEmpireFlushSeconds();
            gcalFocusTimer.running = false;
            clearInterval(gcalFocusTimer.intervalId);
            gcalFocusTimer.intervalId = null;
            updateGcalFocusTimerUI();
            if (typeof logActivity === 'function') {
                logActivity("Focus", `Session Focus terminée (${gcalFocusTimer.presetMins} min)`);
            }
            if (typeof saveToStorage === 'function') saveToStorage();
        }
    }, 1000);
}

function resetGcalFocusTimer() {
    if (gcalFocusTimer.intervalId) {
        clearInterval(gcalFocusTimer.intervalId);
        gcalFocusTimer.intervalId = null;
    }
    gcalFocusTimer.running = false;
    gcalFocusTimer.remainingSecs = gcalFocusTimer.totalSecs;
    updateGcalFocusTimerUI();
}

// ==========================================
// TO-DO LISTE GÉNÉRALE (COLONNE GAUCHE CALENDRIER)
// ==========================================
let gcalGeneralTodoOpen = false;
let gcalGeneralTodoFilter = 'all';
let gcalGeneralTodoEditingId = null;

function ensureGeneralTodosArray() {
    if (!Array.isArray(appData.generalTodos)) {
        appData.generalTodos = [];
    }
    return appData.generalTodos;
}

function updateGeneralTodoBadge() {
    const badge = document.getElementById('fbGeneralTodoBadge');
    if (!badge) return;
    const list = ensureGeneralTodosArray();
    const remaining = list.filter(t => t && !t.done && !t.trashed).length;
    if (remaining > 0) {
        badge.textContent = String(remaining);
        badge.style.display = 'inline-flex';
    } else {
        badge.style.display = 'none';
    }
}

function syncGeneralTodoSidebarNavState() {
    const navEl = document.getElementById('fbNavGeneralTodo');
    if (!navEl) return;
    navEl.classList.toggle('is-todo-open', !!gcalGeneralTodoOpen);
    navEl.setAttribute('aria-expanded', gcalGeneralTodoOpen ? 'true' : 'false');
}

function openCalendarGeneralTodo(focusInput = true) {
    const drawer = document.getElementById('fbGeneralTodoDrawer');
    const panel = document.getElementById('gcalGeneralTodoPanel');
    if (!drawer || !panel) return;
    if (typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen && typeof closeAiServicesDrawer === 'function') {
        closeAiServicesDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen && typeof closeGalleryDrawer === 'function') {
        closeGalleryDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen && typeof closeAnalyticsDrawer === 'function') {
        closeAnalyticsDrawer();
    }
    if (typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen && typeof closeProgramsDrawer === 'function') {
        closeProgramsDrawer();
    }
    const sidebarLeft = document.getElementById('sidebarLeft');
    if (sidebarLeft && sidebarLeft.classList.contains('mathias-sidebar-open') && window.MathiasAI && typeof window.MathiasAI.closeSidebar === 'function') {
        window.MathiasAI.closeSidebar();
    }
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }
    if (activeTabId !== 'tab-agenda') {
        switchTab('tab-agenda');
    }
    gcalGeneralTodoOpen = true;
    renderCalendarGeneralTodo(false);
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!gcalGeneralTodoOpen) return;
        document.body.classList.add('general-todo-open');
        drawer.classList.add('is-open');
        if (typeof positionMainBlockFsBtn === 'function') {
            positionMainBlockFsBtn();
            setTimeout(positionMainBlockFsBtn, 260);
        }
    });
    syncGeneralTodoSidebarNavState();
    if (focusInput) {
        setTimeout(() => {
            if (!gcalGeneralTodoOpen) return;
            const inp = document.getElementById('tdxQuickInput') || document.getElementById('gcalTodoInput');
            if (inp) {
                try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (_) { } }
            }
        }, 220);
    }
}

function closeCalendarGeneralTodo() {
    const drawer = document.getElementById('fbGeneralTodoDrawer');
    gcalGeneralTodoOpen = false;
    gcalGeneralTodoEditingId = null;
    document.body.classList.remove('general-todo-open', 'mr-todo-fullscreen');
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncGeneralTodoSidebarNavState();
    if (typeof syncMainBlockFsBtnState === 'function') syncMainBlockFsBtnState();
    if (typeof positionMainBlockFsBtn === 'function') {
        requestAnimationFrame(positionMainBlockFsBtn);
        setTimeout(positionMainBlockFsBtn, 260);
    }
}

function toggleCalendarGeneralTodo() {
    if (gcalGeneralTodoOpen) {
        closeCalendarGeneralTodo();
    } else {
        openCalendarGeneralTodo(true);
    }
}

function setGeneralTodoFilter(filterKey) {
    gcalGeneralTodoFilter = (filterKey === 'active' || filterKey === 'done') ? filterKey : 'all';
    renderCalendarGeneralTodo(false);
}

function addGeneralTodo() {
    const inp = document.getElementById('gcalTodoInput');
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) {
        inp.focus();
        return;
    }
    const list = ensureGeneralTodosArray();
    list.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: text,
        done: false,
        priority: 'normal',
        createdAt: new Date().toISOString()
    });
    saveToStorage();
    if (gcalGeneralTodoFilter === 'done') {
        gcalGeneralTodoFilter = 'all';
    }
    renderCalendarGeneralTodo(true);
}

function toggleGeneralTodo(todoId) {
    const list = ensureGeneralTodosArray();
    const item = list.find(t => String(t.id) === String(todoId));
    if (!item) return;
    item.done = !item.done;
    saveToStorage();
    renderCalendarGeneralTodo(false);
}

function cycleGeneralTodoPriority(todoId) {
    const list = ensureGeneralTodosArray();
    const item = list.find(t => String(t.id) === String(todoId));
    if (!item) return;
    const order = ['normal', 'high', 'critical'];
    const idx = order.indexOf(item.priority || 'normal');
    item.priority = order[(idx + 1) % order.length];
    saveToStorage();
    renderCalendarGeneralTodo(false);
}

function startEditGeneralTodo(todoId) {
    gcalGeneralTodoEditingId = String(todoId);
    renderCalendarGeneralTodo(false);
    setTimeout(() => {
        const editInp = document.getElementById('gcalTodoEditInput');
        if (editInp) {
            editInp.focus();
            editInp.setSelectionRange(editInp.value.length, editInp.value.length);
        }
    }, 10);
}

function commitEditGeneralTodo(todoId, newVal) {
    if (gcalGeneralTodoEditingId !== String(todoId)) return;
    gcalGeneralTodoEditingId = null;
    const trimmed = (newVal || '').trim();
    if (trimmed) {
        const list = ensureGeneralTodosArray();
        const item = list.find(t => String(t.id) === String(todoId));
        if (item && item.text !== trimmed) {
            item.text = trimmed;
            saveToStorage();
        }
    }
    renderCalendarGeneralTodo(false);
}

function cancelEditGeneralTodo() {
    gcalGeneralTodoEditingId = null;
    renderCalendarGeneralTodo(false);
}

function deleteGeneralTodo(todoId) {
    const list = ensureGeneralTodosArray();
    const idx = list.findIndex(t => String(t.id) === String(todoId));
    if (idx === -1) return;
    list.splice(idx, 1);
    if (gcalGeneralTodoEditingId === String(todoId)) {
        gcalGeneralTodoEditingId = null;
    }
    saveToStorage();
    renderCalendarGeneralTodo(false);
}

function clearCompletedGeneralTodos() {
    const list = ensureGeneralTodosArray();
    const remaining = list.filter(t => !t.done);
    if (remaining.length === list.length) return;
    appData.generalTodos = remaining;
    saveToStorage();
    renderCalendarGeneralTodo(false);
}

function renderCalendarGeneralTodo(focusInput = false) {
    const panel = document.getElementById('gcalGeneralTodoPanel');
    updateGeneralTodoBadge();
    if (!panel) return;

    if (window.TodoKanbanPro && typeof window.TodoKanbanPro.render === 'function') {
        window.TodoKanbanPro.render({
            getList: ensureGeneralTodosArray,
            save: () => saveToStorage(),
            updateBadge: updateGeneralTodoBadge,
            container: panel
        });
        return;
    }

    const prevListEl = document.getElementById('gcalTodoList');
    const prevScrollTop = prevListEl ? prevListEl.scrollTop : 0;

    const allTodos = ensureGeneralTodosArray();
    const totalCount = allTodos.length;
    const doneCount = allTodos.filter(t => t.done).length;
    const activeCount = totalCount - doneCount;

    const filtered = allTodos.filter(t => {
        if (gcalGeneralTodoFilter === 'active') return !t.done;
        if (gcalGeneralTodoFilter === 'done') return !!t.done;
        return true;
    });

    const prioLabels = {
        normal: 'Priorité normale (cliquer pour changer)',
        high: 'Priorité haute (cliquer pour changer)',
        critical: 'Priorité critique (cliquer pour changer)'
    };

    let itemsHtml = '';
    if (filtered.length === 0) {
        const emptyText = gcalGeneralTodoFilter === 'done'
            ? 'Aucune tâche terminée.'
            : (gcalGeneralTodoFilter === 'active' && totalCount > 0
                ? 'Toutes vos tâches sont terminées !'
                : 'Votre To-Do Liste générale est vide. Ajoutez une tâche ci-dessus.');
        itemsHtml = `
                    <div class="gcal-todo-empty">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path>
                            <rect x="9" y="3" width="6" height="4" rx="1"></rect>
                            <path d="M9 14l2 2 4-4"></path>
                        </svg>
                        <span>${emptyText}</span>
                    </div>
                `;
    } else {
        itemsHtml = filtered.map(t => {
            const idStr = String(t.id);
            const prio = (t.priority === 'high' || t.priority === 'critical') ? t.priority : 'normal';
            const isEditing = (gcalGeneralTodoEditingId === idStr);
            const safeText = escapeHtml(t.text || '');
            return `
                        <div class="gcal-todo-item ${t.done ? 'is-done' : ''}" data-todo-id="${idStr}">
                            <button type="button" class="gcal-todo-check" onclick="toggleGeneralTodo('${idStr}')"
                                title="${t.done ? 'Marquer à faire' : 'Marquer terminée'}" aria-label="Basculer la tâche">
                                ${t.done ? '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 6.2 4.8 9 10 3"/></svg>' : ''}
                            </button>
                            ${isEditing
                    ? `<input type="text" id="gcalTodoEditInput" class="gcal-todo-edit-input" value="${safeText}"
                                    onkeydown="if(event.key==='Enter'){event.preventDefault();commitEditGeneralTodo('${idStr}', this.value);}else if(event.key==='Escape'){cancelEditGeneralTodo();}"
                                    onblur="commitEditGeneralTodo('${idStr}', this.value)">`
                    : `<span class="gcal-todo-text" ondblclick="startEditGeneralTodo('${idStr}')" title="Double-clic pour modifier">${safeText}</span>`}
                            <div class="gcal-todo-item-actions">
                                <button type="button" class="gcal-todo-prio prio-${prio}" onclick="cycleGeneralTodoPriority('${idStr}')"
                                    title="${prioLabels[prio]}" aria-label="${prioLabels[prio]}"></button>
                                <button type="button" class="gcal-todo-del" onclick="deleteGeneralTodo('${idStr}')"
                                    title="Supprimer" aria-label="Supprimer">✕</button>
                            </div>
                        </div>
                    `;
        }).join('');
    }

    panel.innerHTML = `
                <div class="gcal-todo-head">
                    <div class="gcal-todo-title-wrap">
                        <svg class="gcal-todo-title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path>
                            <rect x="9" y="3" width="6" height="4" rx="1"></rect>
                            <path d="M9 12l2 2 4-4"></path>
                        </svg>
                        <span class="gcal-todo-title">To-Do Générale</span>
                        <span class="gcal-todo-count-pill">${activeCount}</span>
                    </div>
                    <button type="button" class="gcal-todo-back-btn" onclick="closeCalendarGeneralTodo()"
                        title="Refermer la To-Do Liste" aria-label="Refermer la To-Do Liste">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                </div>
                <div class="gcal-todo-add">
                    <input type="text" id="gcalTodoInput" class="gcal-todo-input" placeholder="Nouvelle tâche..."
                        onkeydown="if(event.key==='Enter'){event.preventDefault();addGeneralTodo();}">
                    <button type="button" class="gcal-todo-add-btn" onclick="addGeneralTodo()"
                        title="Ajouter la tâche" aria-label="Ajouter">+</button>
                </div>
                <div class="gcal-todo-filters">
                    <button type="button" class="gcal-todo-filter-btn ${gcalGeneralTodoFilter === 'all' ? 'active' : ''}"
                        onclick="setGeneralTodoFilter('all')">Toutes (${totalCount})</button>
                    <button type="button" class="gcal-todo-filter-btn ${gcalGeneralTodoFilter === 'active' ? 'active' : ''}"
                        onclick="setGeneralTodoFilter('active')">À faire (${activeCount})</button>
                    <button type="button" class="gcal-todo-filter-btn ${gcalGeneralTodoFilter === 'done' ? 'active' : ''}"
                        onclick="setGeneralTodoFilter('done')">Faites (${doneCount})</button>
                </div>
                <div class="gcal-todo-list" id="gcalTodoList">${itemsHtml}</div>
                <div class="gcal-todo-footer">
                    <span class="gcal-todo-progress-text">${doneCount} / ${totalCount} faite${doneCount > 1 ? 's' : ''}</span>
                    ${doneCount > 0 ? `<button type="button" class="gcal-todo-clear-btn" onclick="clearCompletedGeneralTodos()">Effacer faites</button>` : ''}
                </div>
            `;

    const listEl = document.getElementById('gcalTodoList');
    if (listEl) {
        listEl.scrollTop = prevScrollTop;
    }

    if (focusInput) {
        const inp = document.getElementById('gcalTodoInput');
        if (inp) {
            try { inp.focus(); } catch (e) { }
        }
    }
}

// ==========================================
// VUE MENSUELLE SAAS CARRÉE (AVEC DÉPASSEMENT INTELLIGENT SUR LA 2e CASE VIDE)
// ==========================================
function renderGcalMonthView(container, activeDateStr, realTodayStr, tomorrowStr) {
    const year = gcalViewYear;
    const month = gcalViewMonth;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    const startCol = (firstDay.getDay() + 6) % 7; // 0: Lun .. 6: Dim

    const prevLastDay = new Date(year, month, 0).getDate();
    const dayHeaders = (window.MR_I18N && window.MR_I18N.getWeekdayShortMon) ? window.MR_I18N.getWeekdayShortMon() : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    const activeParts = parseDateParts(activeDateStr);
    const activeDateObj = new Date(activeParts.year, activeParts.month, activeParts.day);
    const activeDayOfWeek = (activeDateObj.getDay() + 6) % 7;

    let html = `
                <div class="gcal-month-container">
                    <div class="gcal-weekday-header-row">
            `;

    for (let i = 0; i < 7; i++) {
        const isActiveCol = (i === activeDayOfWeek);
        const isWeekend = (i >= 5);
        const colLabel = isActiveCol ? `${dayHeaders[i]} ${activeParts.day}` : dayHeaders[i];
        html += `
                    <div class="gcal-weekday-header-col ${isActiveCol ? 'active-day-header' : ''} ${isWeekend ? 'is-weekend-col' : ''}">
                        <span>${colLabel}</span>
                    </div>
                `;
    }

    html += `
                    </div>
                    <div class="gcal-month-days-grid">
            `;

    const cells = [];

    // 1. Jours du mois précédent
    for (let i = startCol - 1; i >= 0; i--) {
        const d = prevLastDay - i;
        const pM = month === 0 ? 11 : month - 1;
        const pY = month === 0 ? year - 1 : year;
        const dateStr = formatDateISO(pY, pM, d);
        cells.push({
            dateStr, year: pY, month: pM, dayNum: d,
            label: (i === startCol - 1) ? `${pM + 1}/${d}` : `${d}`,
            isCurrentMonth: false
        });
    }

    // 2. Jours du mois courant
    for (let d = 1; d <= totalDays; d++) {
        const dateStr = formatDateISO(year, month, d);
        cells.push({
            dateStr, year, month, dayNum: d,
            label: (d === 1) ? `${month + 1}/1` : `${d}`,
            isCurrentMonth: true
        });
    }

    // 3. Jours du mois suivant
    const targetTotal = cells.length <= 35 ? 35 : 42;
    let nextD = 1;
    while (cells.length < targetTotal) {
        const nM = month === 11 ? 0 : month + 1;
        const nY = month === 11 ? year + 1 : year;
        const dateStr = formatDateISO(nY, nM, nextD);
        cells.push({
            dateStr, year: nY, month: nM, dayNum: nextD,
            label: (nextD === 1) ? `${nM + 1}/1` : `${nextD}`,
            isCurrentMonth: false
        });
        nextD++;
    }

    // Pré-calcul des éléments de chaque cellule (filtre recherche inclus + détection case vide à droite)
    const cellEntries = cells.map(cell => {
        const dStr = cell.dateStr;
        const dayData = peekDayData(dStr);
        const victories = dayData.victories || [];
        const schedule = sortScheduleBlocks(dayData.schedule || []);
        const cellItems = [];
        if (gcalFilters.victories && victories.length > 0) {
            victories.forEach((v, vIdx) => {
                if (gcalMatchesSearch(v.text, 'victoire', '')) {
                    cellItems.push({ type: 'victory', data: v, idx: vIdx });
                }
            });
        }
        if (gcalFilters.schedule && schedule.length > 0) {
            schedule.forEach((s, sIdx) => {
                if (gcalMatchesSearch(s.title, s.desc, s.time)) {
                    cellItems.push({ type: 'schedule', data: s, idx: sIdx });
                }
            });
        }
        return { cell, cellItems };
    });

    cellEntries.forEach((entry, cellIdx) => {
        const cell = entry.cell;
        const cellItems = entry.cellItems;
        const dStr = cell.dateStr;
        const isSelected = (dStr === activeDateStr);
        const isToday = (dStr === realTodayStr);
        const isTomorrow = (dStr === tomorrowStr);
        const colIdx = cellIdx % 7;

        const maxVisible = 3;
        const visibleItems = cellItems.slice(0, maxVisible);
        const hiddenCount = cellItems.length - maxVisible;

        let chipsHtml = '';
        visibleItems.forEach(itemObj => {
            if (itemObj.type === 'victory') {
                const v = itemObj.data;
                chipsHtml += `
                            <div class="gcal-event-chip chip-victory ${v.done ? 'done' : ''}" onclick="event.stopPropagation(); openGcalDayDetail('${dStr}')" title="Victoire : ${escapeHtml(v.text)}">
                                <span class="gcal-chip-vic-ico">🏆</span>
                                <span class="chip-text">${escapeHtml(v.text)}</span>
                            </div>
                        `;
            } else {
                const s = itemObj.data;
                const timeOnly = escapeHtml((s.time || '').split('-')[0].trim());
                const hasAttach = !!s.attachment;
                const hasNotify = !!(s.notificationEve && s.notificationEve.enabled);
                const hasAlarm = !!(s.alarm && s.alarm.enabled);
                const hasNtfy = !!(s.ntfyAlarm && s.ntfyAlarm.enabled);
                const alarmTip = hasNtfy
                    ? `Alarme téléphone à ${s.ntfyAlarm.time || timeOnly}`
                    : (hasAlarm ? (Number(s.alarm.beforeMin) > 0 ? `Réveil -${Number(s.alarm.beforeMin)} min` : 'Réveil à l\'heure') : 'Rappel veille');
                const evIdAttr = s.id != null ? String(s.id) : '';
                chipsHtml += `
                            <div class="gcal-event-chip ${isTomorrow ? 'chip-tomorrow' : 'chip-schedule'} ${s.done ? 'done' : ''}" data-event-id="${escapeHtml(evIdAttr)}" onclick="event.stopPropagation(); openGcalDayDetail('${dStr}')" title="${escapeHtml(s.time)} — ${escapeHtml(s.title)}">
                                <span class="gcal-chip-time">${timeOnly}</span>
                                <span class="chip-text">${escapeHtml(s.title)}</span>
                                ${hasAttach ? '<span class="gcal-chip-flag" title="Pièce jointe">📎</span>' : ''}
                                ${(hasNotify || hasAlarm || hasNtfy) ? `<span class="gcal-chip-flag is-bell" title="${escapeHtml(alarmTip)}">🔔</span>` : ''}
                            </div>
                        `;
            }
        });

        if (hiddenCount > 0) {
            chipsHtml += `
                        <div class="gcal-more-chip" onclick="event.stopPropagation(); openGcalDayDetail('${dStr}')" title="Voir les ${cellItems.length} éléments du jour">
                            +${hiddenCount} de plus...
                        </div>
                    `;
        }

        html += `
                    <div class="gcal-month-cell ${cell.isCurrentMonth ? '' : 'other-month'} ${isToday ? 'is-today-cell' : ''} ${isSelected ? 'is-selected' : ''}" data-date="${dStr}" onclick="openGcalDayDetail('${dStr}')">
                        <div class="gcal-cell-header">
                            <span class="gcal-cell-day-num">${cell.label}</span>
                            <div class="gcal-cell-hright">
                                ${isToday ? '<span class="gcal-cell-tag is-today">TODAY</span>' : ''}
                                ${isTomorrow ? '<span class="gcal-cell-tag is-tmw">DEMAIN</span>' : ''}
                            </div>
                        </div>
                        <div class="gcal-cell-events-list">
                            ${chipsHtml}
                        </div>
                    </div>
                `;
    });

    html += `
                    </div>
                </div>
            `;

    container.innerHTML = html;
}

// ==========================================
// VUE SEMAINE SAAS PRO (MATRICE 7 COLONNES CARRÉES & TIME-BLOCKING)
// ==========================================
function renderGcalWeekView(container, activeDateStr, realTodayStr, tomorrowStr) {
    const p = parseDateParts(activeDateStr);
    const baseDate = new Date(p.year, p.month, p.day);
    const dayOfWeek = (baseDate.getDay() + 6) % 7; // 0 = Lundi
    const monday = new Date(p.year, p.month, p.day - dayOfWeek);

    const dayCodes = (window.MR_I18N && window.MR_I18N.getWeekdayShortMon) ? window.MR_I18N.getWeekdayShortMon().map(s => s.toUpperCase()) : ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];
    const dayNames = (window.MR_I18N && window.MR_I18N.getWeekdayFullMon) ? window.MR_I18N.getWeekdayFullMon() : ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

    let colsHtml = '';
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const dStr = formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
        const isSelected = (dStr === activeDateStr);
        const isToday = (dStr === realTodayStr);
        const isTomorrow = (dStr === tomorrowStr);

        const dayData = peekDayData(dStr);
        const rawVictories = dayData.victories || [];
        const rawSchedule = sortScheduleBlocks(dayData.schedule || []);

        const victories = gcalFilters.victories
            ? rawVictories.map((v, idx) => ({ v, idx })).filter(x => gcalMatchesSearch(x.v.text, 'victoire', ''))
            : [];
        const schedule = gcalFilters.schedule
            ? rawSchedule.map((s, idx) => ({ s, idx })).filter(x => gcalMatchesSearch(x.s.title, x.s.desc, x.s.time))
            : [];

        const dayMins = schedule.reduce((sum, x) => sum + parseBlockDurationMinutes(x.s.time), 0);
        const totalDayItems = victories.length + schedule.length;
        const doneDayItems = victories.filter(x => x.v.done).length + schedule.filter(x => x.s.done).length;

        let vicHtml = '';
        if (gcalFilters.victories) {
            const rows = victories.map(({ v, idx }) => `
                        <div class="gcal-wk-vic ${v.done ? 'is-done' : ''}">
                            <button type="button" class="gcal-wk-chk ${v.done ? 'is-on' : ''}" onclick="toggleAgendaVictory('${dStr}', ${idx})" title="Cocher victoire">${v.done ? '✓' : ''}</button>
                            <span class="gcal-wk-vic-txt" onclick="openGcalDayDetail('${dStr}')">${escapeHtml(v.text)}</span>
                            <button type="button" class="gcal-wk-del" onclick="event.stopPropagation(); deleteAgendaVictory('${dStr}', ${idx})" title="Supprimer">✕</button>
                        </div>
                    `).join('');
            vicHtml = `
                        <div class="gcal-wk-sec is-vic-sec">
                            <div class="gcal-wk-sec-head">
                                <span>TOP 3 VICTOIRES <em>${victories.filter(x => x.v.done).length}/${victories.length}</em></span>
                                <button type="button" class="gcal-wk-miniadd" onclick="openAddVictoryModal('${dStr}')" title="Ajouter une victoire">+</button>
                            </div>
                            ${rows || `<button type="button" class="gcal-wk-ghost" onclick="openAddVictoryModal('${dStr}')">+ Définir victoire</button>`}
                        </div>
                    `;
        }

        let schedHtml = '';
        if (schedule.length === 0) {
            schedHtml = `
                        <div class="gcal-wk-empty" onclick="openAddDayEventModal('${dStr}', '09h00')">
                            <span>Aucun créneau</span>
                            <em>+ Planifier</em>
                        </div>`;
        } else {
            schedHtml = schedule.map(({ s, idx }) => {
                const dur = formatDurationShort(parseBlockDurationMinutes(s.time));
                const hasAttach = !!s.attachment;
                const hasNotify = !!(s.notificationEve && s.notificationEve.enabled);
                const hasAlarm = !!(s.alarm && s.alarm.enabled);
                const hasNtfy = !!(s.ntfyAlarm && s.ntfyAlarm.enabled);
                const alarmLbl = hasNtfy
                    ? `ntfy ${s.ntfyAlarm.time || ''}`
                    : (hasAlarm ? (Number(s.alarm.beforeMin) > 0 ? `-${Number(s.alarm.beforeMin)}m` : 'À l’heure') : '');
                return `
                            <div class="gcal-wk-block ${s.done ? 'is-done' : ''}" onclick="openEditDayEventModal('${dStr}', '${escapeHtml(String(s.id != null ? s.id : ('idx_' + idx)))}')">
                                <div class="gcal-wk-block-top">
                                    <span class="gcal-wk-time">${escapeHtml(s.time || 'Horaire')}</span>
                                    <span class="gcal-wk-dur">${dur}</span>
                                    <div class="gcal-wk-bacts" onclick="event.stopPropagation();">
                                        <button type="button" class="gcal-wk-chk ${s.done ? 'is-on' : ''}" onclick="toggleAgendaSchedule('${dStr}', ${idx})" title="Valider">${s.done ? '✓' : ''}</button>
                                        <button type="button" class="gcal-wk-del" onclick="event.stopPropagation(); deleteAgendaSchedule('${dStr}', ${idx}, '${escapeHtml(String(s.id != null ? s.id : ''))}')" title="Supprimer">✕</button>
                                    </div>
                                </div>
                                <div class="gcal-wk-title">${escapeHtml(s.title)}</div>
                                ${s.desc ? `<div class="gcal-wk-desc">${escapeHtml(s.desc)}</div>` : ''}
                                ${(hasAttach || hasNotify || hasAlarm || hasNtfy) ? `
                                    <div class="gcal-wk-flags">
                                        ${hasAttach ? `<span>📎 ${escapeHtml(s.attachment)}</span>` : ''}
                                        ${hasNotify ? `<span>🔔 ${escapeHtml(s.notificationEve.time)}</span>` : ''}
                                        ${(hasAlarm || hasNtfy) ? `<span class="is-alarm-flag">🔔 ${escapeHtml(alarmLbl)}</span>` : ''}
                                    </div>
                                ` : ''}
                            </div>
                        `;
            }).join('');
        }

        colsHtml += `
                    <div class="gcal-wk-col ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${i >= 5 ? 'is-weekend' : ''}" data-date="${dStr}">
                        <header class="gcal-wk-col-head" onclick="selectRealitySpecificDate('${dStr}')" title="${dayNames[i]} ${d.getDate()}">
                            <div class="gcal-wk-date">
                                <span class="gcal-wk-dow">${dayCodes[i]}</span>
                                <strong class="gcal-wk-dom">${d.getDate()}</strong>
                                ${isToday ? '<i class="gcal-wk-badge is-today">AUJ.</i>' : (isTomorrow ? '<i class="gcal-wk-badge is-tmw">J+1</i>' : '')}
                            </div>
                            <div class="gcal-wk-hmeta">
                                ${dayMins > 0 ? `<span class="gcal-wk-hours">${formatDurationShort(dayMins)}</span>` : ''}
                                ${totalDayItems > 0 ? `<span class="gcal-wk-ratio">${doneDayItems}/${totalDayItems}</span>` : ''}
                                <button type="button" class="gcal-wk-addbtn" onclick="event.stopPropagation(); openAddDayEventModal('${dStr}', '09h00')" title="Nouveau créneau">+</button>
                            </div>
                        </header>

                        ${vicHtml}

                        <div class="gcal-wk-stream">
                            ${schedHtml}
                        </div>

                        <footer class="gcal-wk-foot">
                            <button type="button" class="gcal-wk-fbtn" onclick="openAddDayEventModal('${dStr}', '09h00')">+ Créneau</button>
                            <button type="button" class="gcal-wk-fbtn is-24" onclick="openGcalDayDetail('${dStr}')">24h →</button>
                        </footer>
                    </div>
                `;
    }

    container.innerHTML = `<div class="gcal-wk-board">${colsHtml}</div>`;
}

// ==========================================
// VUE JOURNÉE SAAS 24H (STUDIO TIME-BLOCKING DE PRÉCISION)
// ==========================================
function renderGcalDayView(container, activeDateStr, realTodayStr, tomorrowStr) {
    const prevScrollEl = document.getElementById('gcalDayTimelineScroll');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : null;
    const dayData = peekDayData(activeDateStr);
    const rawVictories = dayData.victories || [];
    const rawSchedule = sortScheduleBlocks(dayData.schedule || []);
    const victories = gcalFilters.victories
        ? rawVictories.map((v, idx) => ({ v, idx })).filter(x => gcalMatchesSearch(x.v.text, 'victoire', ''))
        : [];
    const schedule = gcalFilters.schedule
        ? rawSchedule.map((s, idx) => ({ ...s, sortIndex: idx })).filter(s => gcalMatchesSearch(s.title, s.desc, s.time))
        : [];

    const p = parseDateParts(activeDateStr);
    const d = new Date(p.year, p.month, p.day);
    const dayNamesShort = (window.MR_I18N && window.MR_I18N.getWeekdayShortSun) ? window.MR_I18N.getWeekdayShortSun().map(s => s.toUpperCase()) : ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
    const dayNamesFull = (window.MR_I18N && window.MR_I18N.getWeekdayFullSun) ? window.MR_I18N.getWeekdayFullSun() : ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const monthNames = (window.MR_I18N && window.MR_I18N.getMonthNames) ? window.MR_I18N.getMonthNames() : ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const dayShort = dayNamesShort[d.getDay()];
    const dayNum = d.getDate();
    const isToday = (activeDateStr === realTodayStr);
    const isTomorrow = (activeDateStr === tomorrowStr);

    const plannedMins = schedule.reduce((sum, s) => sum + parseBlockDurationMinutes(s.time), 0);
    const totalItems = victories.length + schedule.length;
    const doneItems = victories.filter(x => x.v.done).length + schedule.filter(s => s.done).length;
    const execPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

    const eventsByHour = {};
    for (let h = 0; h < 24; h++) eventsByHour[h] = [];
    const unassignedEvents = [];

    schedule.forEach(s => {
        const m = (s.time || '').match(/^(\d{1,2})[h:]/i);
        if (m) {
            const hour = parseInt(m[1], 10);
            if (hour >= 0 && hour < 24) {
                eventsByHour[hour].push(s);
                return;
            }
        }
        unassignedEvents.push(s);
    });

    // Bandeau horizontal SaaS "Top 3 Victoires du Jour" (3 emplacements carrés côte à côte)
    let victoriesStripHtml = '';
    if (gcalFilters.victories) {
        let slotsHtml = '';
        const slotCount = Math.max(3, victories.length);
        for (let i = 0; i < slotCount; i++) {
            const item = victories[i];
            if (item) {
                const v = item.v;
                slotsHtml += `
                            <div class="gcal-day-vslot is-filled ${v.done ? 'is-done' : ''}">
                                <button type="button" class="gcal-wk-chk ${v.done ? 'is-on' : ''}" onclick="toggleAgendaVictory('${activeDateStr}', ${item.idx})" title="Valider">${v.done ? '✓' : ''}</button>
                                <div class="gcal-day-vcopy">
                                    <span class="gcal-day-vnum">VICTOIRE 0${i + 1}</span>
                                    <span class="gcal-day-vtxt">${escapeHtml(v.text)}</span>
                                </div>
                                <button type="button" class="gcal-wk-del" onclick="event.stopPropagation(); deleteAgendaVictory('${activeDateStr}', ${item.idx})" title="Supprimer">✕</button>
                            </div>`;
            } else {
                slotsHtml += `
                            <button type="button" class="gcal-day-vslot is-empty" onclick="openAddVictoryModal('${activeDateStr}')">
                                <span class="gcal-day-vnum">VICTOIRE 0${i + 1}</span>
                                <span class="gcal-day-vempty">+ Définir un objectif prioritaire</span>
                            </button>`;
            }
        }
        victoriesStripHtml = `
                    <section class="gcal-day-vbar">
                        <div class="gcal-day-vbar-head">
                            <span>TOP 3 VICTOIRES DU JOUR <em>${victories.filter(x => x.v.done).length}/${Math.max(3, victories.length)}</em></span>
                            <button type="button" class="gcal-day-vadd" onclick="openAddVictoryModal('${activeDateStr}')">+ Ajouter victoire</button>
                        </div>
                        <div class="gcal-day-vgrid">${slotsHtml}</div>
                    </section>`;
    }

    let timelineHtml = '';
    if (unassignedEvents.length > 0) {
        timelineHtml += `
                    <div class="gcal-day-allday">
                        <div class="gcal-day-allday-lbl">JOURNÉE</div>
                        <div class="gcal-day-allday-list">
                            ${unassignedEvents.map(s => renderTimelineEventCardHtml(s, activeDateStr)).join('')}
                        </div>
                    </div>`;
    }

    const now = new Date();
    const nowHour = now.getHours();
    const nowMin = now.getMinutes();
    const nowStr = `${String(nowHour).padStart(2, '0')}:${String(nowMin).padStart(2, '0')}`;

    for (let h = 0; h < 24; h++) {
        const hourLabel = `${String(h).padStart(2, '0')}:00`;
        const modalHour = `${String(h).padStart(2, '0')}h00`;
        const events = eventsByHour[h];
        const isCurrentHour = isToday && (h === nowHour);
        const laserTopPct = Math.min(96, Math.max(4, Math.round((nowMin / 60) * 100)));
        const laserHtml = isCurrentHour
            ? `<div class="gcal-now-laser" style="top:${laserTopPct}%" aria-hidden="true"><span class="gcal-now-pill">${nowStr}</span></div>`
            : '';

        timelineHtml += `
                    <div class="gcal-hour-row ${isCurrentHour ? 'is-current-hour' : ''} ${events.length ? 'has-events' : ''}" id="gcal-hour-${h}" data-hour="${h}" data-date="${activeDateStr}">
                        <div class="gcal-hour-time-col">
                            <span>${hourLabel}</span>
                            <i class="gcal-half-tick"></i>
                        </div>
                        <div class="gcal-hour-events-col" onclick="openAddDayEventModal('${activeDateStr}', '${modalHour}')">
                            ${laserHtml}
                            ${events.map(s => renderTimelineEventCardHtml(s, activeDateStr)).join('')}
                            <div class="gcal-hour-add-hint">+ Planifier un créneau à ${modalHour}</div>
                        </div>
                    </div>
                `;
    }

    container.innerHTML = `
                <div class="gcal-day-detail-pane">
                    <div class="gcal-day-top-bar">
                        <div class="gcal-day-top-left">
                            <button type="button" class="gcal-day-back-btn" onclick="closeGcalDayDetail()" title="Revenir à la grille mensuelle">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                                <span>Mois</span>
                            </button>

                            <div class="gcal-day-badge-stacked">
                                <span class="gcal-day-badge-shortname">${dayShort}</span>
                                <span class="gcal-day-badge-bignum">${dayNum}</span>
                            </div>

                            <div class="gcal-day-meta-info">
                                <span class="gcal-day-meta-fullmonth">${dayNamesFull[d.getDay()]} ${dayNum} ${monthNames[p.month]} ${p.year}</span>
                                <div class="gcal-day-meta-sub">
                                    ${isToday ? '<span class="gcal-day-livepill is-today">AUJOURD\'HUI</span>' : ''}
                                    ${isTomorrow ? '<span class="gcal-day-livepill is-tmw">DEMAIN (J+1)</span>' : ''}
                                    <span>${schedule.length} créneau${schedule.length > 1 ? 'x' : ''} · ${formatDurationShort(plannedMins)} planifié · ${execPct}% exécuté</span>
                                </div>
                            </div>
                        </div>

                        <div class="gcal-day-top-right">
                            <div class="gcal-day-jumps" role="group" aria-label="Accès rapide horaire">
                                <button type="button" class="gcal-jump-btn" onclick="scrollGcalDayToHour(7)">07:00</button>
                                <button type="button" class="gcal-jump-btn" onclick="scrollGcalDayToHour(12)">12:00</button>
                                <button type="button" class="gcal-jump-btn" onclick="scrollGcalDayToHour(18)">18:00</button>
                                ${isToday ? `<button type="button" class="gcal-jump-btn is-now" onclick="scrollGcalDayToHour(${nowHour})">Maintenant</button>` : ''}
                            </div>
                            <button type="button" class="gcal-cta-btn is-primary" onclick="openAddDayEventModal('${activeDateStr}')">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                <span>Événement</span>
                            </button>
                        </div>
                    </div>

                    ${victoriesStripHtml}

                    <div class="gcal-day-timeline-stage" id="gcalDayTimelineStage">
                        <div class="gcal-day-timeline-scroll" id="gcalDayTimelineScroll">
                            ${timelineHtml}
                        </div>
                    </div>
                </div>
            `;

    // Défilement initial intelligent vers l'heure active (ou 07h00) à la première ouverture de cette date,
    // ou préservation exacte de la position de scroll lors des re-rendus sur la même journée
    const scrollKey = activeDateStr + '|' + agendaViewMode;
    if (gcalDayLastAutoScrollKey !== scrollKey) {
        gcalDayLastAutoScrollKey = scrollKey;
        const targetHour = isToday ? Math.max(0, nowHour - 1) : (schedule.length > 0 ? Math.max(0, (parseInt((schedule[0].time || '7').match(/\d+/), 10) || 7) - 1) : 7);
        requestAnimationFrame(() => {
            const sc = document.getElementById('gcalDayTimelineScroll');
            const rw = document.getElementById('gcal-hour-' + targetHour);
            if (sc && rw) sc.scrollTop = Math.max(0, rw.offsetTop - 12);
        });
    } else if (prevScrollTop !== null) {
        const scNow = document.getElementById('gcalDayTimelineScroll');
        if (scNow) scNow.scrollTop = prevScrollTop;
    }
}

// Carte de créneau SaaS dans la timeline 24h
function renderTimelineEventCardHtml(s, activeDateStr) {
    const hasDesc = !!s.desc;
    const hasAttachment = !!s.attachment;
    const hasNotifyEve = !!(s.notificationEve && s.notificationEve.enabled);
    const eveTime = hasNotifyEve ? s.notificationEve.time : '';
    const hasAlarm = !!(s.alarm && s.alarm.enabled);
    const hasNtfy = !!(s.ntfyAlarm && s.ntfyAlarm.enabled);
    const alarmBefore = hasAlarm ? Math.max(0, Number(s.alarm.beforeMin) || 0) : 0;
    const alarmLabel = hasNtfy
        ? `Téléphone ${s.ntfyAlarm.time || ''}`
        : (hasAlarm ? (alarmBefore > 0 ? `-${alarmBefore} min` : `À l'heure`) : '');
    const dur = formatDurationShort(parseBlockDurationMinutes(s.time));
    const evRef = escapeHtml(s.id != null ? String(s.id) : ('idx_' + s.sortIndex));

    return `
                <div class="gcal-timeline-event-card ${s.done ? 'done' : ''}" data-event-id="${evRef}" onclick="event.stopPropagation();" title="${escapeHtml(s.title)}">
                    <div class="gcal-timeline-event-left">
                        <button type="button" class="gcal-wk-chk ${s.done ? 'is-on' : ''}" onclick="toggleAgendaSchedule('${activeDateStr}', ${s.sortIndex})" title="Valider / Dévalider">${s.done ? '✓' : ''}</button>
                        <div class="gcal-tl-timebox" onclick="openEditDayEventModal('${activeDateStr}', '${evRef}')" style="cursor:pointer;" title="Cliquer pour modifier le créneau ou l'alarme">
                            <span class="gcal-timeline-event-time">${escapeHtml(s.time)}</span>
                            <span class="gcal-tl-dur">${dur}</span>
                        </div>
                        <div class="gcal-timeline-event-info" onclick="openEditDayEventModal('${activeDateStr}', '${evRef}')" style="cursor:pointer;" title="Cliquer pour modifier le créneau ou l'alarme">
                            <div class="gcal-timeline-event-title">${escapeHtml(s.title)}</div>
                            ${hasDesc ? `<div class="gcal-timeline-event-desc">${escapeHtml(s.desc)}</div>` : ''}
                            ${(hasAttachment || hasNotifyEve || hasAlarm || hasNtfy) ? `
                                <div class="gcal-timeline-event-meta-tags">
                                    ${hasAttachment ? `<span class="gcal-tag-pill tag-attachment" title="Pièce jointe : ${escapeHtml(s.attachment)}">📎 ${escapeHtml(s.attachment)}</span>` : ''}
                                    ${hasNotifyEve ? `<span class="gcal-tag-pill tag-notify" title="Rappel la veille à ${eveTime}">🔔 Veille à ${eveTime}</span>` : ''}
                                    ${(hasAlarm || hasNtfy) ? `<button type="button" class="gcal-tag-pill tag-alarm" onclick="event.stopPropagation(); openEditDayEventModal('${activeDateStr}', '${evRef}')" title="Modifier l'alarme (${escapeHtml(alarmLabel)})">🔔 ${escapeHtml(alarmLabel)}</button>` : ''}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="gcal-timeline-event-actions">
                        <button type="button" class="gcal-wk-alarm-btn ${(hasAlarm || hasNtfy) ? 'is-on' : ''}" onclick="openEditDayEventModal('${activeDateStr}', '${evRef}')" title="${(hasAlarm || hasNtfy) ? 'Alarme active (' + escapeHtml(alarmLabel) + ') — Cliquer pour modifier' : 'Configurer une alarme téléphone NTFY'}">🔔</button>
                        <button type="button" class="gcal-wk-del" onclick="event.stopPropagation(); deleteAgendaSchedule('${activeDateStr}', ${s.sortIndex}, '${evRef}')" title="Supprimer">✕</button>
                    </div>
                </div>
            `;
}

// ==========================================
// GESTION DU STUDIO DE PLANIFICATION DE CRÉNEAU (INTÉGRÉ DANS LA TIMELINE 24H EN VUE JOUR)
// ==========================================
var selectedDayEvtFileName = '';
var editingDayEvtId = null;
var pendingDayEvtTodoMeta = null;

function ensureDayEvtSelectOption(selectEl, hVal) {
    if (!selectEl || !hVal) return;
    if (!Array.from(selectEl.options).some(o => o.value === hVal)) {
        const opt = document.createElement('option');
        opt.value = hVal;
        opt.innerText = hVal;
        selectEl.appendChild(opt);
    }
}

function normalizeDayEvtHourToken(raw, fallback) {
    if (!raw) return fallback || '09h00';
    const part = String(raw).split('-')[0].trim();
    const m = part.match(/^(\d{1,2})\s*[h:]\s*(\d{2})?$/i);
    if (!m) return fallback || '09h00';
    const hh = Math.max(0, Math.min(23, parseInt(m[1], 10) || 0));
    const mm = Math.max(0, Math.min(59, m[2] != null ? parseInt(m[2], 10) : 0));
    return `${String(hh).padStart(2, '0')}h${String(mm).padStart(2, '0')}`;
}

function restoreDayEventModalToBody() {
    const modal = document.getElementById('addDayEventModal');
    if (!modal) return;
    modal.classList.remove('is-embedded-in-timeline');
    if (document.body && modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }
}

function parseDayEvtTimeToMinutes(val) {
    if (!val) return null;
    const m = String(val).match(/^(\d{1,2})[h:](\d{2})$/i);
    if (!m) return null;
    return (parseInt(m[1], 10) * 60) + parseInt(m[2], 10);
}

function formatMinutesToDayEvtVal(totalMins) {
    const clamped = Math.max(0, Math.min(23 * 60 + 30, totalMins));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
}

function syncDayEvtTimeSummary() {
    const hourSelect = document.getElementById('dayEvtHour');
    const endHourSelect = document.getElementById('dayEvtEndHour');
    const previewEl = document.getElementById('addDayEvtTimePreview');
    const durBadge = document.getElementById('addDayEvtDurBadge');
    const pills = document.querySelectorAll('#dayEvtDurPills .gcal-evt-dur-pill');

    const startVal = (hourSelect && hourSelect.value) || '09h00';
    const endVal = (endHourSelect && endHourSelect.value) || '';
    const startMins = parseDayEvtTimeToMinutes(startVal);
    const endMins = parseDayEvtTimeToMinutes(endVal);
    const startDisplay = startVal.replace('h', ':');
    const ntfyTimeEl = document.getElementById('dayEvtNtfyTime');
    if (ntfyTimeEl && !ntfyTimeEl.dataset.manual) {
        ntfyTimeEl.value = startDisplay;
    }

    let diffMins = 60;
    if (endVal && startMins !== null && endMins !== null && endMins > startMins) {
        diffMins = endMins - startMins;
        if (previewEl) previewEl.innerText = `${startDisplay} → ${endVal.replace('h', ':')}`;
    } else {
        if (previewEl) previewEl.innerText = startDisplay;
    }

    if (durBadge) {
        if (typeof formatDurationShort === 'function') {
            durBadge.innerText = formatDurationShort(diffMins);
        } else {
            durBadge.innerText = `${diffMins} min`;
        }
    }

    pills.forEach(btn => {
        const m = parseInt(btn.getAttribute('data-mins'), 10);
        const isActive = Boolean(endVal) && (endMins !== null && startMins !== null && (endMins - startMins) === m);
        btn.classList.toggle('is-active', isActive);
    });
}

function applyDayEvtDuration(mins) {
    const hourSelect = document.getElementById('dayEvtHour');
    const endHourSelect = document.getElementById('dayEvtEndHour');
    if (!hourSelect || !endHourSelect) return;
    const startMins = parseDayEvtTimeToMinutes(hourSelect.value);
    if (startMins === null) return;
    const targetMins = Math.min(23 * 60 + 30, startMins + mins);
    const targetVal = formatMinutesToDayEvtVal(targetMins);
    if (!Array.from(endHourSelect.options).some(o => o.value === targetVal)) {
        const opt = document.createElement('option');
        opt.value = targetVal;
        opt.innerText = targetVal;
        endHourSelect.appendChild(opt);
    }
    endHourSelect.value = targetVal;
    syncDayEvtTimeSummary();
}

function openAddDayEventModal(dateStr, defaultHour, prefillOpts) {
    editingDayEvtId = null;
    pendingDayEvtTodoMeta = (prefillOpts && prefillOpts.todoId != null)
        ? { todoId: prefillOpts.todoId, todoCode: prefillOpts.todoCode || '' }
        : null;

    const headingEl = document.getElementById('addDayEvtHeading');
    if (headingEl) headingEl.innerText = 'Planifier un créneau';
    const saveLblEl = document.getElementById('lblConfirmSaveDayEvent');
    if (saveLblEl) saveLblEl.innerText = 'Enregistrer le créneau';

    const targetDate = dateStr || getActiveRealityDate();
    const dateInput = document.getElementById('dayEvtDate');
    if (dateInput) dateInput.value = targetDate;

    const badge = document.getElementById('addDayEvtDateBadge');
    if (badge) badge.innerText = formatDateFR(targetDate);

    const titleInput = document.getElementById('dayEvtTitle');
    if (titleInput) titleInput.value = (prefillOpts && prefillOpts.title) ? String(prefillOpts.title) : '';
    const descInput = document.getElementById('dayEvtDesc');
    if (descInput) descInput.value = (prefillOpts && prefillOpts.desc) ? String(prefillOpts.desc) : '';

    // Heures de 00h00 à 23h30 par pas de 30 minutes
    const hourSelect = document.getElementById('dayEvtHour');
    const endHourSelect = document.getElementById('dayEvtEndHour');
    const normalizedDefault = normalizeDayEvtHourToken(defaultHour, '09h00');
    if (hourSelect) {
        hourSelect.innerHTML = '';
        if (endHourSelect) endHourSelect.innerHTML = '<option value="">-- Même heure --</option>';
        for (let h = 0; h < 24; h++) {
            for (let m = 0; m < 60; m += 30) {
                const hStr = `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
                const opt1 = document.createElement('option');
                opt1.value = hStr;
                opt1.innerText = hStr;
                if (hStr === normalizedDefault) {
                    opt1.selected = true;
                }
                hourSelect.appendChild(opt1);

                if (endHourSelect) {
                    const opt2 = document.createElement('option');
                    opt2.value = hStr;
                    opt2.innerText = hStr;
                    endHourSelect.appendChild(opt2);
                }
            }
        }
        ensureDayEvtSelectOption(hourSelect, normalizedDefault);
        hourSelect.value = normalizedDefault;
    }

    // Reset pièce jointe
    selectedDayEvtFileName = '';
    const fileInput = document.getElementById('dayEvtFileInput');
    if (fileInput) fileInput.value = '';
    const fileDisplay = document.getElementById('dayEvtFileDisplay');
    if (fileDisplay) {
        fileDisplay.innerText = "Aucun fichier sélectionné";
        fileDisplay.style.color = '#71717a';
    }
    const clearBtn = document.getElementById('dayEvtFileClearBtn');
    if (clearBtn) clearBtn.style.display = 'none';

    // Reset notification veille
    const notifyCheck = document.getElementById('dayEvtNotifyEveCheck');
    if (notifyCheck) notifyCheck.checked = false;
    const notifyBox = document.getElementById('dayEvtNotifyEveTimeBox');
    if (notifyBox) notifyBox.style.display = 'none';
    const notifyTime = document.getElementById('dayEvtNotifyEveTime');
    if (notifyTime) notifyTime.value = "20:00";

    // Reset alarme téléphone ntfy à l'heure de début sélectionnée
    const ntfyDefaultOn = (prefillOpts && typeof prefillOpts.ntfyEnabled === 'boolean') ? prefillOpts.ntfyEnabled : true;
    const ntfyCheck = document.getElementById('dayEvtNtfyCheck');
    if (ntfyCheck) ntfyCheck.checked = ntfyDefaultOn;
    const ntfyBox = document.getElementById('dayEvtNtfyTimeBox');
    if (ntfyBox) ntfyBox.style.display = ntfyDefaultOn ? 'flex' : 'none';
    const ntfyTime = document.getElementById('dayEvtNtfyTime');
    if (ntfyTime) {
        delete ntfyTime.dataset.manual;
        ntfyTime.value = normalizedDefault.replace('h', ':');
    }

    if (prefillOpts && Number(prefillOpts.durationMins) > 0) {
        applyDayEvtDuration(Number(prefillOpts.durationMins));
    } else {
        syncDayEvtTimeSummary();
    }

    const modal = document.getElementById('addDayEventModal');
    if (modal) {
        // Toujours ouvrir en modale centrée plein-écran pour que le bouton "Enregistrer le créneau" reste 100% visible et cliquable
        restoreDayEventModalToBody();
        modal.style.display = 'flex';
    }
    setTimeout(() => {
        if (titleInput) {
            titleInput.focus();
            try { titleInput.setSelectionRange(titleInput.value.length, titleInput.value.length); } catch (e) { }
        }
    }, 60);
}

function openEditDayEventModal(dateStr, eventRef) {
    const targetDate = dateStr || getActiveRealityDate();
    const dayData = getDayData(targetDate);
    if (!dayData || !Array.isArray(dayData.schedule)) return;
    ensureScheduleIds(dayData.schedule);

    const refStr = String(eventRef == null ? '' : eventRef);
    let ev = null;
    if (refStr.startsWith('idx_')) {
        const idx = parseInt(refStr.slice(4), 10);
        const sorted = sortScheduleBlocks(dayData.schedule);
        ev = (idx >= 0 && idx < sorted.length) ? sorted[idx] : null;
    } else if (refStr) {
        ev = dayData.schedule.find(s => String(s.id) === refStr) || null;
    }
    if (!ev) return;

    const rawTime = String(ev.time || '09h00');
    const parts = rawTime.split('-').map(p => p.trim()).filter(Boolean);
    const startVal = normalizeDayEvtHourToken(parts[0], '09h00');
    const endVal = parts[1] ? normalizeDayEvtHourToken(parts[1], '') : '';

    openAddDayEventModal(targetDate, startVal);
    editingDayEvtId = String(ev.id);
    pendingDayEvtTodoMeta = null;

    const headingEl = document.getElementById('addDayEvtHeading');
    if (headingEl) headingEl.innerText = 'Modifier le créneau';
    const saveLblEl = document.getElementById('lblConfirmSaveDayEvent');
    if (saveLblEl) saveLblEl.innerText = 'Enregistrer le créneau';

    const titleInput = document.getElementById('dayEvtTitle');
    if (titleInput) titleInput.value = ev.title || '';
    const descInput = document.getElementById('dayEvtDesc');
    if (descInput) descInput.value = ev.desc || '';

    const hourSelect = document.getElementById('dayEvtHour');
    const endHourSelect = document.getElementById('dayEvtEndHour');
    if (hourSelect) {
        ensureDayEvtSelectOption(hourSelect, startVal);
        hourSelect.value = startVal;
    }
    if (endHourSelect) {
        if (endVal && endVal !== startVal) {
            ensureDayEvtSelectOption(endHourSelect, endVal);
            endHourSelect.value = endVal;
        } else {
            endHourSelect.value = '';
        }
    }

    if (ev.attachment) {
        selectedDayEvtFileName = ev.attachment;
        const fileDisplay = document.getElementById('dayEvtFileDisplay');
        if (fileDisplay) {
            fileDisplay.innerText = ev.attachment;
            fileDisplay.style.color = '#7dd3fc';
        }
        const clearBtn = document.getElementById('dayEvtFileClearBtn');
        if (clearBtn) clearBtn.style.display = 'inline-flex';
    }

    const hasEve = Boolean(ev.notificationEve && ev.notificationEve.enabled);
    const notifyCheck = document.getElementById('dayEvtNotifyEveCheck');
    if (notifyCheck) notifyCheck.checked = hasEve;
    const notifyBox = document.getElementById('dayEvtNotifyEveTimeBox');
    if (notifyBox) notifyBox.style.display = hasEve ? 'flex' : 'none';
    const notifyTime = document.getElementById('dayEvtNotifyEveTime');
    if (notifyTime) notifyTime.value = (hasEve && ev.notificationEve.time) ? ev.notificationEve.time : '20:00';

    const hasNtfy = Boolean((ev.ntfyAlarm && ev.ntfyAlarm.enabled) || (ev.alarm && ev.alarm.enabled));
    const startHHMM = startVal.replace('h', ':');
    let alarmHHMM = startHHMM;
    if (ev.ntfyAlarm && ev.ntfyAlarm.time) {
        alarmHHMM = String(ev.ntfyAlarm.time).replace('h', ':');
    } else if (ev.alarm && ev.alarm.enabled) {
        const baseMins = parseDayEvtTimeToMinutes(startVal) || 0;
        const trigMins = Math.max(0, baseMins - (Number(ev.alarm.beforeMin) || 0));
        alarmHHMM = `${String(Math.floor(trigMins / 60)).padStart(2, '0')}:${String(trigMins % 60).padStart(2, '0')}`;
    }

    const ntfyCheck = document.getElementById('dayEvtNtfyCheck');
    if (ntfyCheck) ntfyCheck.checked = hasNtfy;
    const ntfyBox = document.getElementById('dayEvtNtfyTimeBox');
    if (ntfyBox) ntfyBox.style.display = hasNtfy ? 'flex' : 'none';
    const ntfyTime = document.getElementById('dayEvtNtfyTime');
    if (ntfyTime) {
        ntfyTime.value = alarmHHMM;
        if (alarmHHMM !== startHHMM) {
            ntfyTime.dataset.manual = '1';
        } else {
            delete ntfyTime.dataset.manual;
        }
    }

    syncDayEvtTimeSummary();
}

function handleDayEvtFileSelect(event) {
    const file = event.target.files && event.target.files[0];
    if (file) {
        selectedDayEvtFileName = file.name;
        const display = document.getElementById('dayEvtFileDisplay');
        if (display) {
            display.innerText = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            display.style.color = '#7dd3fc';
        }
        const clearBtn = document.getElementById('dayEvtFileClearBtn');
        if (clearBtn) clearBtn.style.display = 'inline-flex';
    }
}

function clearDayEvtFile() {
    selectedDayEvtFileName = '';
    const fileInput = document.getElementById('dayEvtFileInput');
    if (fileInput) fileInput.value = '';
    const display = document.getElementById('dayEvtFileDisplay');
    if (display) {
        display.innerText = "Aucun fichier sélectionné";
        display.style.color = '#71717a';
    }
    const clearBtn = document.getElementById('dayEvtFileClearBtn');
    if (clearBtn) clearBtn.style.display = 'none';
}

function toggleDayEvtNotifyEveTime(checked) {
    const box = document.getElementById('dayEvtNotifyEveTimeBox');
    if (box) {
        box.style.display = checked ? 'flex' : 'none';
    }
}

function confirmSaveDayEvent() {
    const dateInput = document.getElementById('dayEvtDate');
    const dateStr = (dateInput && dateInput.value) || getActiveRealityDate();
    const titleInput = document.getElementById('dayEvtTitle');
    const title = titleInput ? titleInput.value.trim() : '';
    const hourSelect = document.getElementById('dayEvtHour');
    const startHour = (hourSelect && hourSelect.value) || '09h00';
    const endHourSelect = document.getElementById('dayEvtEndHour');
    const endHour = endHourSelect ? endHourSelect.value : '';
    const descInput = document.getElementById('dayEvtDesc');
    const desc = descInput ? descInput.value.trim() : '';
    const fileName = selectedDayEvtFileName || '';
    const notifyCheck = document.getElementById('dayEvtNotifyEveCheck');
    const hasEveNotify = notifyCheck ? notifyCheck.checked : false;
    const notifyTimeInput = document.getElementById('dayEvtNotifyEveTime');
    const eveNotifyTime = (notifyTimeInput && notifyTimeInput.value) || '20:00';

    if (!title) {
        if (titleInput) titleInput.focus();
        alert("Veuillez renseigner le titre du créneau.");
        return;
    }

    let timeStr = startHour;
    if (endHour && endHour !== startHour) {
        timeStr = `${startHour} - ${endHour}`;
    }

    const ntfyCheck = document.getElementById('dayEvtNtfyCheck');
    const hasNtfyAlarm = ntfyCheck ? ntfyCheck.checked : false;
    const ntfyTimeInput = document.getElementById('dayEvtNtfyTime');
    const rawNtfyVal = (ntfyTimeInput && ntfyTimeInput.value) ? ntfyTimeInput.value.trim() : '';
    const ntfyMatch = rawNtfyVal.match(/^(\d{1,2})\s*[h:]\s*(\d{2})$/);
    const ntfyAlarmTime = ntfyMatch
        ? `${String(parseInt(ntfyMatch[1], 10)).padStart(2, '0')}:${ntfyMatch[2]}`
        : startHour.replace('h', ':');

    let savedId = null;

    if (editingDayEvtId) {
        const patch = {
            time: timeStr,
            title: title,
            desc: desc,
            attachment: fileName || null,
            notificationEve: hasEveNotify ? { enabled: true, time: eveNotifyTime } : null,
            alarm: hasNtfyAlarm ? { enabled: true, beforeMin: 0, firedKey: '' } : { enabled: false, beforeMin: 0, firedKey: '' },
            ntfyAlarm: hasNtfyAlarm ? { enabled: true, time: ntfyAlarmTime } : { enabled: false, time: ntfyAlarmTime }
        };
        const updated = updateAgendaScheduleItem(dateStr, editingDayEvtId, patch);
        savedId = updated ? updated.id : editingDayEvtId;
        editingDayEvtId = null;
        pendingDayEvtTodoMeta = null;
        logActivity("Exécution", `Créneau modifié (${dateStr} à ${timeStr}) : ${title}`);
    } else {
        const newEvent = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            time: timeStr,
            title: title,
            desc: desc,
            attachment: fileName || null,
            notificationEve: hasEveNotify ? { enabled: true, time: eveNotifyTime } : null,
            alarm: hasNtfyAlarm ? { enabled: true, beforeMin: 0, firedKey: '' } : null,
            ntfyAlarm: hasNtfyAlarm ? { enabled: true, time: ntfyAlarmTime } : null,
            done: false
        };
        if (pendingDayEvtTodoMeta && pendingDayEvtTodoMeta.todoId != null) {
            newEvent.todoId = pendingDayEvtTodoMeta.todoId;
            newEvent.todoCode = pendingDayEvtTodoMeta.todoCode || '';
            try {
                if (typeof ensureGeneralTodosArray === 'function') {
                    const list = ensureGeneralTodosArray();
                    const src = list.find(t => String(t.id) === String(pendingDayEvtTodoMeta.todoId));
                    if (src) src.dueDate = dateStr;
                }
            } catch (e) { }
        }
        pendingDayEvtTodoMeta = null;
        addAgendaScheduleItem(dateStr, newEvent);
        savedId = newEvent.id;
        if (hasEveNotify) {
            logActivity("Notification", `Rappel la veille programmé à ${eveNotifyTime} pour "${title}" (${formatDateFR(dateStr)})`);
        }
    }

    saveToStorage(true);
    closeModal('addDayEventModal');
    if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule();
    if (typeof renderCockpit === 'function') renderCockpit();
    if (typeof renderRealityAgenda === 'function') renderRealityAgenda();

    // Mettre en valeur la carte enregistrée sur la timeline 24h
    try {
        const hNum = parseInt(startHour, 10);
        if (!isNaN(hNum) && window.TodoAgendaDrop && typeof window.TodoAgendaDrop.flashPlacedCard === 'function') {
            window.TodoAgendaDrop.flashPlacedCard(savedId, hNum);
        }
    } catch (e) { }

    if (typeof window !== 'undefined' && window.NtfyAgendaPush) {
        if (typeof window.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
            window.NtfyAgendaPush.syncAllAlarmsNow();
        }
        if (typeof window.NtfyAgendaPush.showToast === 'function') {
            if (hasNtfyAlarm) {
                const dp = String(dateStr).split('-').map(Number);
                const tp = String(ntfyAlarmTime).split(':').map(Number);
                const trigMs = (dp.length === 3 && tp.length >= 2)
                    ? new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0, 0).getTime()
                    : 0;
                if (trigMs && trigMs < Date.now() - 60000) {
                    window.NtfyAgendaPush.showToast(
                        `⚠️ Créneau enregistré, mais le ${formatDateFR(dateStr)} à ${ntfyAlarmTime} est déjà passé. Choisissez une date/heure future pour faire sonner votre téléphone.`,
                        'err'
                    );
                } else {
                    window.NtfyAgendaPush.showToast(
                        `🔔 Créneau & alarme NTFY programmés le ${formatDateFR(dateStr)} à ${ntfyAlarmTime} (« ${title} »)`,
                        'ok'
                    );
                }
            } else {
                window.NtfyAgendaPush.showToast(`✓ Créneau enregistré (« ${title} »)`, 'ok');
            }
        }
    }
}

// Raccourcis clavier du Studio de Planification (Ctrl+Entrée / Échap)
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', function (e) {
        const modal = document.getElementById('addDayEventModal');
        if (!modal || modal.style.display === 'none' || !modal.style.display) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeModal('addDayEventModal');
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            confirmSaveDayEvent();
        }
    });
}

// ==========================================
// SYNCHRONISATION EN DIRECT COCKPIT <-> AGENDA
// ==========================================
function toggleAgendaVictory(dateStr, idx) {
    const dayData = getDayData(dateStr);
    if (!dayData.victories || !dayData.victories[idx]) return;

    dayData.victories[idx].done = !dayData.victories[idx].done;
    const status = dayData.victories[idx].done ? "Accomplie" : "Remise en cours";

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    if (dateStr === realTodayStr && appData.ruleOfThree && appData.ruleOfThree[idx]) {
        appData.ruleOfThree[idx].done = dayData.victories[idx].done;
    }
    if (dateStr === tomorrowStr && appData.tomorrowVictories && appData.tomorrowVictories[idx]) {
        appData.tomorrowVictories[idx].done = dayData.victories[idx].done;
    }

    logActivity("Victoire", `Victoire ${status} (${dateStr}) : ${dayData.victories[idx].text}`);
    saveToStorage();
    renderCockpit();
    renderRealityAgenda();
}

function toggleAgendaSchedule(dateStr, idx) {
    const dayData = getDayData(dateStr);
    const sorted = sortScheduleBlocks(dayData.schedule || []);
    const target = sorted[idx];
    if (!target) return;

    const realIdx = dayData.schedule.findIndex(s => s.id === target.id);
    if (realIdx === -1) return;

    dayData.schedule[realIdx].done = !dayData.schedule[realIdx].done;
    const status = dayData.schedule[realIdx].done ? "Validé" : "Remis à faire";

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    if (dateStr === realTodayStr && appData.schedule) {
        const appSched = appData.schedule.find(s => s.id === target.id);
        if (appSched) appSched.done = dayData.schedule[realIdx].done;
    }
    if (dateStr === tomorrowStr && appData.tomorrowSchedule) {
        const tomSched = appData.tomorrowSchedule.find(s => s.id === target.id);
        if (tomSched) tomSched.done = dayData.schedule[realIdx].done;
    }

    logActivity("Exécution", `Créneau ${status} (${dateStr}) : ${dayData.schedule[realIdx].time} - ${dayData.schedule[realIdx].title}`);
    saveToStorage();
    renderExecutionSchedule();
    renderCockpit();
    renderRealityAgenda();
}

function deleteAgendaVictory(dateStr, idx) {
    const dayData = getDayData(dateStr);
    if (!dayData || !Array.isArray(dayData.victories) || !dayData.victories[idx]) return;
    const removed = dayData.victories.splice(idx, 1)[0];

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    if (dateStr === realTodayStr && Array.isArray(appData.ruleOfThree) && appData.ruleOfThree !== dayData.victories) {
        appData.ruleOfThree.splice(idx, 1);
    }
    if (dateStr === tomorrowStr && Array.isArray(appData.tomorrowVictories) && appData.tomorrowVictories !== dayData.victories) {
        appData.tomorrowVictories.splice(idx, 1);
    }
    if (appData.history && appData.history[dateStr] && Array.isArray(appData.history[dateStr].victories) && appData.history[dateStr].victories !== dayData.victories) {
        appData.history[dateStr].victories.splice(idx, 1);
    }

    try { logActivity("Victoire", `Victoire supprimée (${dateStr}) : ${removed.text}`); } catch (e) { }
    try { saveToStorage(true); } catch (e) { }
    try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) { }
    renderRealityAgenda();
}

function deleteAgendaSchedule(dateStr, idx, eventId) {
    if (!dateStr) return;
    const dayData = getDayData(dateStr);
    if (!dayData || !Array.isArray(dayData.schedule)) return;
    ensureScheduleIds(dayData.schedule);

    const idArg = (eventId != null && String(eventId) !== '' && !String(eventId).startsWith('idx_'))
        ? String(eventId)
        : '';

    let target = null;
    if (idArg) {
        target = dayData.schedule.find(s => s && String(s.id) === idArg) || null;
    }
    if (!target && typeof idx === 'number' && !isNaN(idx)) {
        const sorted = sortScheduleBlocks(dayData.schedule);
        target = sorted[idx] || null;
    }
    if (!target && !idArg) return;

    const targetIdStr = target && target.id != null ? String(target.id) : idArg;
    const isMatch = (s) => Boolean(s && (s === target || (targetIdStr && String(s.id) === targetIdStr)));

    dayData.schedule = dayData.schedule.filter(s => !isMatch(s));
    if (appData.days && appData.days[dateStr]) {
        appData.days[dateStr].schedule = dayData.schedule;
    }

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    if (Array.isArray(appData.schedule) && (dateStr === realTodayStr || appData.schedule.some(isMatch))) {
        appData.schedule = appData.schedule.filter(s => !isMatch(s));
        if (appData.days && appData.days[realTodayStr]) {
            appData.days[realTodayStr].schedule = appData.schedule;
        }
    }
    if (Array.isArray(appData.tomorrowSchedule) && (dateStr === tomorrowStr || appData.tomorrowSchedule.some(isMatch))) {
        appData.tomorrowSchedule = appData.tomorrowSchedule.filter(s => !isMatch(s));
        if (appData.days && appData.days[tomorrowStr]) {
            appData.days[tomorrowStr].schedule = appData.tomorrowSchedule;
        }
    }
    if (appData.history && appData.history[dateStr] && Array.isArray(appData.history[dateStr].schedule)) {
        appData.history[dateStr].schedule = appData.history[dateStr].schedule.filter(s => !isMatch(s));
    }

    try { logActivity("Exécution", `Créneau supprimé (${dateStr}) : ${target ? target.title : targetIdStr}`); } catch (e) { }
    try { saveToStorage(true); } catch (e) { }
    try { if (typeof renderExecutionSchedule === 'function') renderExecutionSchedule(); } catch (e) { }
    try { if (typeof renderCockpit === 'function') renderCockpit(); } catch (e) { }
    renderRealityAgenda();

    try {
        if (window.NtfyAgendaPush && typeof window.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
            window.NtfyAgendaPush.syncAllAlarmsNow();
        }
    } catch (e) { }
    try {
        if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof renderAlertsDrawerPage === 'function') {
            renderAlertsDrawerPage();
        }
    } catch (e) { }
}

function openAddScheduleModal(dateStr) {
    const targetDate = dateStr || getActiveRealityDate();
    document.getElementById('schedDate').value = targetDate;
    document.getElementById('schedTime').value = "10h00 - 11h30";
    document.getElementById('schedTitle').value = "";
    document.getElementById('schedDesc').value = "";
    document.getElementById('scheduleModal').style.display = 'flex';
}

function saveNewScheduleItem() {
    const dateStr = document.getElementById('schedDate').value || getActiveRealityDate();
    const time = document.getElementById('schedTime').value.trim();
    const title = document.getElementById('schedTitle').value.trim();
    const desc = document.getElementById('schedDesc').value.trim();

    if (!time || !title) {
        alert("Veuillez renseigner au moins l'horaire et le titre du créneau.");
        return;
    }

    const newBlock = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        time,
        title,
        desc,
        done: false
    };

    addAgendaScheduleItem(dateStr, newBlock);
    closeModal('scheduleModal');
}

function openAddVictoryModal(dateStr) {
    const targetDate = dateStr || getActiveRealityDate();
    document.getElementById('vicDate').value = targetDate;
    document.getElementById('vicText').value = "";
    document.getElementById('victoryModal').style.display = 'flex';
}

function saveNewVictoryItem() {
    const dateStr = document.getElementById('vicDate').value || getActiveRealityDate();
    const text = document.getElementById('vicText').value.trim();

    if (!text) {
        alert("Veuillez renseigner l'intitulé de la victoire.");
        return;
    }

    const newVic = { text, done: false };
    const dayData = getDayData(dateStr);
    if (!dayData.victories) dayData.victories = [];
    dayData.victories.push(newVic);

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    if (dateStr === realTodayStr) {
        if (!appData.ruleOfThree) appData.ruleOfThree = [];
        appData.ruleOfThree.push(newVic);
    }
    if (dateStr === tomorrowStr) {
        if (!appData.tomorrowVictories) appData.tomorrowVictories = [];
        appData.tomorrowVictories.push(newVic);
    }

    logActivity("Victoire", `Nouvelle victoire ajoutée (${dateStr}) : ${text}`);
    saveToStorage();
    renderCockpit();
    renderRealityAgenda();
    closeModal('victoryModal');
}

// ==========================================
// 1. VICTOIRES DU JOUR & COCKPIT OPÉRATIONNEL
// ==========================================
function saveDailyNoteFromCockpit(val) {
    appData.dailyNote = val;
    const todayStr = appData.currentDate || getTodayDateString();
    if (!appData.days) appData.days = {};
    if (!appData.days[todayStr]) appData.days[todayStr] = {};
    appData.days[todayStr].note = val;
    saveToStorage();
    const st = document.getElementById('dailyNoteSaveStatus');
    if (st) {
        st.innerText = "✓ Note enregistrée";
        setTimeout(() => { if (st) st.innerText = "Enregistrement automatique"; }, 2000);
    }
}

// ==========================================================================
// COCKPIT PRO & MOTEUR DEEP WORK (1 OU PLUSIEURS VICTOIRES / TÂCHES)
// ==========================================================================
const ckDeepWorkState = {
    selectedVicIndices: [],
    activeQueuePos: 0,
    customTaskLabel: '',
    customTaskIdx: -1,
    presetMinutes: 45,
    remainingSeconds: 45 * 60,
    totalSeconds: 45 * 60,
    running: false,
    timerId: null,
    immersion: false
};

function ckFormatDwClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function ckEnsureCockpitProDom() {
    const tab = document.getElementById('tab-cockpit');
    if (!tab) return;

    const banner = tab.querySelector('.ritual-badge-banner');
    if (banner && banner.dataset.ckProUpgraded !== '1') {
        banner.dataset.ckProUpgraded = '1';
        banner.removeAttribute('style');
        banner.innerHTML = `
            <span id="dateStatusIndicator" style="display:none;"></span>
            <span id="preparationStatusText" style="display:none;"></span>
            <div class="ck-banner-left">
                <div class="ck-flow-strip">
                    <div class="ck-flow-step">
                        <span class="ck-step-num">1</span>
                        <span>Planifier demain (J+1)</span>
                    </div>
                    <span class="ck-flow-arrow" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </span>
                    <div class="ck-flow-step" id="ckFlowStepVic">
                        <span class="ck-step-num">2</span>
                        <span id="ckFlowVicLabel">Victoires du Jour</span>
                    </div>
                    <span class="ck-flow-arrow" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </span>
                    <div class="ck-flow-step" id="ckFlowStepDw">
                        <span class="ck-step-num">3</span>
                        <span id="ckFlowDwLabel">Deep Work</span>
                    </div>
                </div>
                <span class="ck-banner-sub">Programmez vos victoires la veille (J+1) : elles s’afficheront ici dès le lendemain, prêtes pour vos sessions Deep Work.</span>
            </div>
            <div class="ck-top-actions">
                <button type="button" class="ck-btn-subtle" id="ckBtnSimTomorrow" style="display:none;" onclick="simulateNextDay()" title="Passer immédiatement à demain pour exécuter les victoires programmées">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 4 15 12 5 20 5 4"></polygon><line x1="19" y1="5" x2="19" y2="19"></line></svg>
                    <span id="ckBtnSimTomorrowLbl">Basculer à J+1</span>
                </button>
                <button type="button" class="ck-btn-plan" onclick="openEveningRitualModal()" title="Programmer les victoires et créneaux de demain">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><line x1="12" y1="13" x2="12" y2="19"></line><line x1="9" y1="16" x2="15" y2="16"></line></svg>
                    <span>Planifier demain</span>
                </button>
                <button type="button" class="ck-btn-subtle" onclick="resetSimulationDateToReal()" title="Revenir à la date réelle d'aujourd'hui">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                    <span>Date réelle</span>
                </button>
            </div>
        `;
    }

    const paneLeft = tab.querySelector('.cockpit-pane-left');
    if (paneLeft && paneLeft.dataset.ckProUpgraded !== '1') {
        paneLeft.dataset.ckProUpgraded = '1';
        paneLeft.innerHTML = `
            <div>
                <div class="ck-sec-head">
                    <h2 class="ck-sec-title">
                        <span class="ck-sec-icon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="8" r="6"></circle><polyline points="8.5 13.5 7 22 12 19 17 22 15.5 13.5"></polyline></svg>
                        </span>
                        <span>Top 3 Victoires du Jour</span>
                    </h2>
                    <div class="ck-sec-actions">
                        <button type="button" class="ck-dw-trigger-btn" id="ckLaunchMultiDwBtn" style="display:none;" onclick="ckStartSelectedDeepWork()"></button>
                        <button type="button" class="ck-btn-subtle" style="height:25px; padding:0 9px; font-size:0.68rem;" onclick="ckAddTodayVictory()">+ Victoire</button>
                    </div>
                </div>
                <p class="ck-sec-caption">Sélectionnez une ou plusieurs victoires (V1–V3) puis lancez un Deep Work directement dessus.</p>
                <div id="ruleOfThreeList" class="ck-vic-list" style="margin-top:9px;"></div>
                <div id="ckTomorrowVictoriesPreview"></div>
            </div>

            <div style="margin-top:4px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.06); flex:1; display:flex; flex-direction:column; min-height:0;">
                <div class="ck-sec-head" style="margin-bottom:4px;">
                    <h2 class="ck-sec-title">
                        <span class="ck-sec-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                        </span>
                        <span>To-Do Liste du Jour</span>
                    </h2>
                    <div class="ck-sec-actions">
                        <button type="button" class="ck-btn-subtle" style="height:25px; padding:0 8px; font-size:0.68rem;" onclick="sortTodayScheduleByPriority()" title="Trier par priorité">Priorité</button>
                        <button type="button" class="ck-btn-plan" style="height:25px; padding:0 10px; font-size:0.68rem;" onclick="openAddScheduleModal()">+ Tâche</button>
                    </div>
                </div>
                <p class="ck-sec-caption" style="margin-bottom:8px;">Tâches planifiées aujourd’hui : cochez-les ou lancez un Deep Work sur une tâche exigeante.</p>
                <div class="execution-cockpit" style="flex:1; min-height:0; overflow-y:auto;">
                    <div class="schedule-grid" id="executionScheduleList"></div>
                </div>
                <div id="ckYesterdayGratitudeBar" class="ck-yesterday-wrap"></div>
            </div>
        `;
    }

    const paneRight = tab.querySelector('.cockpit-pane-right');
    if (paneRight && paneRight.dataset.ckProUpgraded !== '1') {
        paneRight.dataset.ckProUpgraded = '1';
        const existingVal = document.getElementById('dailyNoteTextarea') ? document.getElementById('dailyNoteTextarea').value : (appData.dailyNote || '');
        paneRight.innerHTML = `
            <div id="ckDeepWorkMount"></div>
            <div id="ckStrategicNoteWrap" style="flex:1; display:flex; flex-direction:column; min-height:0;">
                <div class="ck-sec-head" style="margin-bottom:4px;">
                    <h2 class="ck-sec-title">
                        <span class="ck-sec-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                        </span>
                        <span>Note Stratégique & Directives</span>
                    </h2>
                    <span class="ck-dw-badge">J / J+1</span>
                </div>
                <p class="ck-sec-caption" style="margin-bottom:8px;">Note et consignes majeures définies lors de votre préparation de la veille.</p>
                <div id="dailyNoteDisplay" style="flex:1; display:flex; flex-direction:column; min-height:0;">
                    <textarea id="dailyNoteTextarea" class="form-control" style="flex:1; width:100%; resize:vertical;" placeholder="Directives clés, consignes ou focus de la journée..." oninput="saveDailyNoteFromCockpit(this.value)"></textarea>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                        <span id="dailyNoteSaveStatus" style="font-size:0.7rem; color:#64748b;">Sauvegarde automatique</span>
                        <button type="button" class="ck-btn-subtle" style="height:26px; padding:0 10px; font-size:0.7rem;" onclick="openEveningRitualModal()">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            <span>Programmer J+1</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        const ta = document.getElementById('dailyNoteTextarea');
        if (ta) ta.value = existingVal;
    }
}

function ckSyncDwSelectionValidity() {
    const vics = Array.isArray(appData.ruleOfThree) ? appData.ruleOfThree : [];
    ckDeepWorkState.selectedVicIndices = ckDeepWorkState.selectedVicIndices.filter(i => i >= 0 && i < vics.length);
    if (ckDeepWorkState.selectedVicIndices.length === 0 && ckDeepWorkState.customTaskIdx < 0 && vics.length > 0) {
        const firstUndone = vics.findIndex(v => !v.done);
        ckDeepWorkState.selectedVicIndices = [firstUndone >= 0 ? firstUndone : 0];
        ckDeepWorkState.activeQueuePos = 0;
    }
    if (ckDeepWorkState.activeQueuePos >= ckDeepWorkState.selectedVicIndices.length) {
        ckDeepWorkState.activeQueuePos = 0;
    }
}

function ckToggleVictoryDwSelect(idx) {
    ckDeepWorkState.customTaskIdx = -1;
    ckDeepWorkState.customTaskLabel = '';
    const pos = ckDeepWorkState.selectedVicIndices.indexOf(idx);
    if (pos >= 0) {
        if (ckDeepWorkState.selectedVicIndices.length > 1) {
            ckDeepWorkState.selectedVicIndices.splice(pos, 1);
        }
    } else {
        ckDeepWorkState.selectedVicIndices.push(idx);
        ckDeepWorkState.selectedVicIndices.sort((a, b) => a - b);
    }
    ckDeepWorkState.activeQueuePos = 0;
    renderCockpit();
}

function ckLaunchDeepWorkOnVictory(idx) {
    ckDeepWorkState.customTaskIdx = -1;
    ckDeepWorkState.customTaskLabel = '';
    if (!ckDeepWorkState.selectedVicIndices.includes(idx)) {
        ckDeepWorkState.selectedVicIndices = [idx];
    }
    ckDeepWorkState.activeQueuePos = Math.max(0, ckDeepWorkState.selectedVicIndices.indexOf(idx));
    if (!ckDeepWorkState.running) {
        ckToggleDwTimer(true);
    } else {
        renderCockpit();
    }
}

function ckStartSelectedDeepWork() {
    ckDeepWorkState.customTaskIdx = -1;
    ckDeepWorkState.customTaskLabel = '';
    ckDeepWorkState.activeQueuePos = 0;
    if (!ckDeepWorkState.running) {
        ckToggleDwTimer(true);
    } else {
        renderCockpit();
    }
}

function ckLaunchDeepWorkOnTask(schedIdx) {
    const item = appData.schedule && appData.schedule[schedIdx];
    if (!item) return;
    ckDeepWorkState.selectedVicIndices = [];
    ckDeepWorkState.customTaskIdx = schedIdx;
    ckDeepWorkState.customTaskLabel = item.title || 'Tâche du jour';
    if (!ckDeepWorkState.running) {
        ckToggleDwTimer(true);
    } else {
        renderCockpit();
    }
}

function ckSetDwPreset(mins) {
    ckStopDwTimer();
    ckDeepWorkState.presetMinutes = mins;
    ckDeepWorkState.totalSeconds = mins * 60;
    ckDeepWorkState.remainingSeconds = mins * 60;
    ckRenderDeepWorkCard();
}

function ckStopDwTimer() {
    ckDeepWorkState.running = false;
    mrSilentEmpireFlushSeconds();
    if (ckDeepWorkState.timerId) {
        clearInterval(ckDeepWorkState.timerId);
        ckDeepWorkState.timerId = null;
    }
}

function mrSilentEmpireRecordSecond() {
    try {
        window._mrEmpireSecAcc = (window._mrEmpireSecAcc || 0) + 1;
        if (window._mrEmpireSecAcc >= 10) {
            mrSilentEmpireFlushSeconds();
        }
    } catch (e) { }
}

function mrSilentEmpireFlushSeconds() {
    try {
        const flush = Number(window._mrEmpireSecAcc) || 0;
        if (flush <= 0) return;
        window._mrEmpireSecAcc = 0;
        const raw = localStorage.getItem('my_reality_empire_ledger_v1');
        const obj = raw ? JSON.parse(raw) : { totalSeconds: 0 };
        obj.totalSeconds = (Number(obj.totalSeconds) || 0) + flush;
        obj.updatedAt = Date.now();
        localStorage.setItem('my_reality_empire_ledger_v1', JSON.stringify(obj));
    } catch (e) { }
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('beforeunload', mrSilentEmpireFlushSeconds);
}

function ckResetDwTimer() {
    ckStopDwTimer();
    ckDeepWorkState.remainingSeconds = ckDeepWorkState.presetMinutes * 60;
    ckDeepWorkState.totalSeconds = ckDeepWorkState.remainingSeconds;
    renderCockpit();
}

function ckToggleDwTimer(forceStart) {
    if (ckDeepWorkState.running && !forceStart) {
        ckStopDwTimer();
        renderCockpit();
        return;
    }
    if (ckDeepWorkState.running && forceStart) {
        renderCockpit();
        return;
    }
    if (ckDeepWorkState.remainingSeconds <= 0) {
        ckDeepWorkState.remainingSeconds = ckDeepWorkState.presetMinutes * 60;
        ckDeepWorkState.totalSeconds = ckDeepWorkState.remainingSeconds;
    }
    ckDeepWorkState.running = true;
    let secTick = 0;
    if (ckDeepWorkState.timerId) clearInterval(ckDeepWorkState.timerId);
    ckDeepWorkState.timerId = setInterval(() => {
        ckDeepWorkState.remainingSeconds = Math.max(0, ckDeepWorkState.remainingSeconds - 1);
        mrSilentEmpireRecordSecond();
        secTick++;
        if (secTick % 60 === 0) {
            const curVicIdx = ckDeepWorkState.selectedVicIndices[ckDeepWorkState.activeQueuePos];
            if (typeof curVicIdx === 'number' && appData.ruleOfThree && appData.ruleOfThree[curVicIdx]) {
                appData.ruleOfThree[curVicIdx].dwMinutes = (Number(appData.ruleOfThree[curVicIdx].dwMinutes) || 0) + 1;
                saveToStorage(true);
            }
        }
        const clockEl = document.getElementById('ckDwClock');
        const fillEl = document.getElementById('ckDwFill');
        if (clockEl) clockEl.textContent = ckFormatDwClock(ckDeepWorkState.remainingSeconds);
        if (fillEl) {
            const pct = ckDeepWorkState.totalSeconds > 0
                ? ((ckDeepWorkState.totalSeconds - ckDeepWorkState.remainingSeconds) / ckDeepWorkState.totalSeconds) * 100
                : 0;
            fillEl.style.width = Math.min(100, Math.max(0, pct)).toFixed(1) + '%';
        }
        if (ckDeepWorkState.remainingSeconds <= 0) {
            ckStopDwTimer();
            if (typeof showToast === 'function') showToast('Session Deep Work terminée.', 'success');
            renderCockpit();
        }
    }, 1000);
    renderCockpit();
}

function ckNextDwVictory() {
    if (ckDeepWorkState.selectedVicIndices.length > 1) {
        ckDeepWorkState.activeQueuePos = (ckDeepWorkState.activeQueuePos + 1) % ckDeepWorkState.selectedVicIndices.length;
        ckRenderDeepWorkCard();
    }
}

function ckCompleteActiveDwTarget() {
    if (ckDeepWorkState.customTaskIdx >= 0 && appData.schedule && appData.schedule[ckDeepWorkState.customTaskIdx]) {
        if (!appData.schedule[ckDeepWorkState.customTaskIdx].done) {
            toggleScheduleBlock(ckDeepWorkState.customTaskIdx);
        }
        ckStopDwTimer();
        renderCockpit();
        return;
    }
    const curVicIdx = ckDeepWorkState.selectedVicIndices[ckDeepWorkState.activeQueuePos];
    if (typeof curVicIdx === 'number' && appData.ruleOfThree && appData.ruleOfThree[curVicIdx]) {
        if (!appData.ruleOfThree[curVicIdx].done) {
            toggleRuleThree(curVicIdx);
        }
        if (ckDeepWorkState.selectedVicIndices.length > 1 && ckDeepWorkState.activeQueuePos < ckDeepWorkState.selectedVicIndices.length - 1) {
            ckDeepWorkState.activeQueuePos++;
        } else {
            ckStopDwTimer();
        }
        renderCockpit();
    }
}

function ckToggleDwImmersion() {
    ckDeepWorkState.immersion = !ckDeepWorkState.immersion;
    document.body.classList.toggle('ck-dw-immersion', ckDeepWorkState.immersion);
    ckRenderDeepWorkCard();
}

function ckAddTodayVictory() {
    if (!Array.isArray(appData.ruleOfThree)) appData.ruleOfThree = [];
    if (appData.ruleOfThree.length >= 3) {
        if (typeof showToast === 'function') showToast('Maximum 3 victoires prioritaires par jour.', 'info');
        return;
    }
    appData.ruleOfThree.push({ text: '', done: false, dwMinutes: 0 });
    const newIdx = appData.ruleOfThree.length - 1;
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData) dayData.victories = JSON.parse(JSON.stringify(appData.ruleOfThree));
    saveToStorage(true);
    renderCockpit();
    renderRealityAgenda();
    setTimeout(() => {
        const inp = document.getElementById('ckVicInput_' + newIdx);
        if (inp) inp.focus();
    }, 30);
}

function ckDeleteTodayVictory(idx) {
    if (!Array.isArray(appData.ruleOfThree) || !appData.ruleOfThree[idx]) return;
    appData.ruleOfThree.splice(idx, 1);
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData) dayData.victories = JSON.parse(JSON.stringify(appData.ruleOfThree));
    saveToStorage(true);
    renderCockpit();
    renderRealityAgenda();
}

function ckRenderDeepWorkCard() {
    const mount = document.getElementById('ckDeepWorkMount');
    if (!mount) return;

    const vics = Array.isArray(appData.ruleOfThree) ? appData.ruleOfThree : [];
    ckSyncDwSelectionValidity();

    const curVicIdx = ckDeepWorkState.selectedVicIndices[ckDeepWorkState.activeQueuePos];
    let activeTitle = 'Sélectionnez une victoire à gauche pour lancer un Deep Work';
    let queueLabel = 'Zéro distraction';

    if (ckDeepWorkState.customTaskIdx >= 0 && ckDeepWorkState.customTaskLabel) {
        activeTitle = ckDeepWorkState.customTaskLabel;
        queueLabel = 'Tâche ciblée';
    } else if (typeof curVicIdx === 'number' && vics[curVicIdx]) {
        activeTitle = vics[curVicIdx].text && vics[curVicIdx].text.trim()
            ? `V${curVicIdx + 1} · ${vics[curVicIdx].text}`
            : `Victoire #${curVicIdx + 1}`;
        queueLabel = ckDeepWorkState.selectedVicIndices.length > 1
            ? `Victoire ${ckDeepWorkState.activeQueuePos + 1} / ${ckDeepWorkState.selectedVicIndices.length}`
            : `Victoire #${curVicIdx + 1}`;
    }

    const pct = ckDeepWorkState.totalSeconds > 0
        ? Math.min(100, Math.max(0, ((ckDeepWorkState.totalSeconds - ckDeepWorkState.remainingSeconds) / ckDeepWorkState.totalSeconds) * 100))
        : 0;

    const targetChipsHtml = vics.length > 0
        ? `<div class="ck-dw-targets">
            ${vics.map((v, i) => {
            const isSel = ckDeepWorkState.selectedVicIndices.includes(i);
            const isCur = isSel && ckDeepWorkState.selectedVicIndices[ckDeepWorkState.activeQueuePos] === i;
            const lbl = (v.text && v.text.trim()) ? v.text : `Victoire #${i + 1}`;
            return `
                    <button type="button" class="ck-dw-target-chip ${isSel ? 'is-selected' : ''} ${isCur ? 'is-current' : ''}" onclick="ckToggleVictoryDwSelect(${i})" title="Cliquer pour inclure / retirer cette victoire du Deep Work">
                        <strong>V${i + 1}</strong>
                        <span>${escapeHtml(lbl)}</span>
                    </button>
                `;
        }).join('')}
        </div>`
        : '';

    mount.innerHTML = `
        <div class="ck-dw-card ${ckDeepWorkState.running ? 'is-running' : ''}">
            <div class="ck-dw-head">
                <div class="ck-dw-brand">
                    <span class="ck-sec-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1.5" fill="currentColor"></circle></svg>
                    </span>
                    <div>
                        <div class="ck-sec-title" style="font-size:0.8rem;">Deep Work</div>
                        <div style="font-size:0.68rem; color:#8e918f;">Concentration intense sans distraction sur la ou les victoires choisies.</div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                    <span class="ck-dw-badge ${ckDeepWorkState.running ? 'is-live' : ''}">${ckDeepWorkState.running ? 'EN COURS' : 'PRÊT'}</span>
                    <button type="button" class="ck-btn-subtle" style="height:24px; padding:0 8px; font-size:0.66rem;" onclick="ckToggleDwImmersion()" title="Basculer le mode immersion sans distraction">
                        ${ckDeepWorkState.immersion ? 'Quitter immersion' : 'Immersion'}
                    </button>
                </div>
            </div>

            ${targetChipsHtml}

            <div class="ck-dw-active-banner">
                <span class="ck-dw-active-title" title="${escapeHtml(activeTitle)}">${escapeHtml(activeTitle)}</span>
                <span class="ck-dw-queue-tag">${escapeHtml(queueLabel)}</span>
            </div>

            <div class="ck-dw-timer-row">
                <div class="ck-dw-clock" id="ckDwClock">${ckFormatDwClock(ckDeepWorkState.remainingSeconds)}</div>
                <div class="ck-dw-presets">
                    ${[25, 45, 60, 90, 120].map(m => `
                        <button type="button" class="ck-dw-preset ${ckDeepWorkState.presetMinutes === m ? 'is-active' : ''}" onclick="ckSetDwPreset(${m})">${m}m</button>
                    `).join('')}
                </div>
            </div>

            <div class="ck-dw-progress">
                <div class="ck-dw-progress-fill" id="ckDwFill" style="width:${pct.toFixed(1)}%"></div>
            </div>

            <div class="ck-dw-controls">
                <button type="button" class="ck-btn-plan" onclick="ckToggleDwTimer(false)">
                    ${ckDeepWorkState.running
            ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg><span>Pause Deep Work</span>'
            : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Lancer Deep Work</span>'}
                </button>
                ${ckDeepWorkState.selectedVicIndices.length > 1 ? `
                    <button type="button" class="ck-btn-subtle" style="height:32px;" onclick="ckNextDwVictory()" title="Passer à la victoire suivante de la sélection">Suivante →</button>
                ` : ''}
                ${(vics.length > 0 || ckDeepWorkState.customTaskIdx >= 0) ? `
                    <button type="button" class="ck-btn-subtle is-ready" style="height:32px;" onclick="ckCompleteActiveDwTarget()" title="Marquer la cible en cours comme accomplie">✓ Valider</button>
                ` : ''}
                <button type="button" class="ck-btn-subtle" style="height:32px; padding:0 9px;" onclick="ckResetDwTimer()" title="Réinitialiser le minuteur">↺</button>
            </div>
        </div>
    `;
}

function renderCockpit() {
    ckEnsureCockpitProDom();

    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const elDate = document.getElementById('dateStatusIndicator');
    if (elDate) elDate.innerText = `Date active : ${todayStr}`;

    const noteArea = document.getElementById('dailyNoteTextarea');
    if (noteArea && document.activeElement !== noteArea) {
        noteArea.value = appData.dailyNote || '';
    }

    const prepStatus = document.getElementById('preparationStatusText');
    if (prepStatus) {
        prepStatus.innerHTML = `<span style="color:#60a5fa; font-weight:700;">Cockpit Opérationnel</span>`;
    }

    const elRem = document.getElementById('btnReminderLabel');
    if (elRem) elRem.innerText = appData.settings.reminderTime || '20:30';

    const vics = Array.isArray(appData.ruleOfThree) ? appData.ruleOfThree : [];
    ckSyncDwSelectionValidity();

    const doneCount = vics.filter(v => v && v.done).length;
    const flowVicLbl = document.getElementById('ckFlowVicLabel');
    if (flowVicLbl) flowVicLbl.textContent = vics.length > 0 ? `Victoires du Jour (${doneCount}/${vics.length})` : 'Victoires du Jour';
    const flowStepDw = document.getElementById('ckFlowStepDw');
    const flowDwLbl = document.getElementById('ckFlowDwLabel');
    if (flowStepDw) flowStepDw.classList.toggle('is-live', !!ckDeepWorkState.running);
    if (flowDwLbl) flowDwLbl.textContent = ckDeepWorkState.running ? 'Deep Work actif' : 'Deep Work';

    const tomVics = (appData.tomorrowVictories || []).filter(v => v && v.text && v.text.trim());
    const btnSimTom = document.getElementById('ckBtnSimTomorrow');
    const btnSimTomLbl = document.getElementById('ckBtnSimTomorrowLbl');
    if (btnSimTom) {
        if (tomVics.length > 0) {
            btnSimTom.style.display = 'inline-flex';
            btnSimTom.classList.add('is-ready');
            if (btnSimTomLbl) btnSimTomLbl.textContent = `J+1 prêt (${tomVics.length}) · Ouvrir demain`;
        } else {
            btnSimTom.style.display = 'none';
        }
    }

    const multiBtn = document.getElementById('ckLaunchMultiDwBtn');
    if (multiBtn) {
        if (ckDeepWorkState.selectedVicIndices.length >= 2) {
            multiBtn.style.display = 'inline-flex';
            multiBtn.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Deep Work (${ckDeepWorkState.selectedVicIndices.length} victoires)</span>`;
        } else {
            multiBtn.style.display = 'none';
        }
    }

    const list = document.getElementById('ruleOfThreeList');
    if (list) {
        list.innerHTML = '';
        if (vics.length === 0) {
            list.innerHTML = `
                <div class="ck-vic-empty">
                    <span class="ck-vic-empty-txt">Aucune victoire active aujourd'hui.</span>
                    <div style="display:flex; gap:6px;">
                        <button type="button" class="ck-btn-subtle" style="height:26px; font-size:0.7rem;" onclick="ckAddTodayVictory()">+ Ajouter aujourd'hui</button>
                        <button type="button" class="ck-btn-plan" style="height:26px; font-size:0.7rem;" onclick="openEveningRitualModal()">Planifier demain</button>
                    </div>
                </div>
            `;
        } else {
            vics.forEach((item, index) => {
                const isSel = ckDeepWorkState.selectedVicIndices.includes(index);
                const mins = Number(item.dwMinutes) || 0;
                const row = document.createElement('div');
                row.className = `ck-vic-row ${item.done ? 'is-done' : ''} ${isSel ? 'is-dw-selected' : ''}`;
                row.innerHTML = `
                    <button type="button" class="ck-vic-select-btn ${isSel ? 'is-on' : ''}" onclick="ckToggleVictoryDwSelect(${index})" title="Sélectionner une ou plusieurs victoires pour le Deep Work">
                        <span>V${index + 1}</span>
                    </button>
                    <input type="text" id="ckVicInput_${index}" class="ck-vic-input" value="${escapeHtml(item.text || '')}" placeholder="Définir la Victoire #${index + 1}..." onchange="editRuleThree(${index}, this.value); ckRenderDeepWorkCard();">
                    ${mins > 0 ? `<span class="ck-vic-mins">${mins}m</span>` : ''}
                    <button type="button" class="ck-dw-trigger-btn" onclick="ckLaunchDeepWorkOnVictory(${index})" title="Lancer immédiatement un Deep Work sur cette victoire">
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                        <span>Deep Work</span>
                    </button>
                    <button type="button" class="ck-chk-btn ${item.done ? 'is-done' : ''}" onclick="toggleRuleThree(${index})" title="Marquer la victoire comme accomplie">✓</button>
                    <button type="button" class="ck-del-btn" onclick="ckDeleteTodayVictory(${index})" title="Retirer">✕</button>
                `;
                list.appendChild(row);
            });
        }
    }

    const tomPrev = document.getElementById('ckTomorrowVictoriesPreview');
    if (tomPrev) {
        if (tomVics.length > 0) {
            tomPrev.innerHTML = `
                <div class="ck-tomorrow-preview">
                    <div class="ck-tom-chips">
                        <span class="ck-tom-kicker">Demain (J+1) :</span>
                        ${tomVics.map((tv, idx) => `<span class="ck-tom-pill">V${idx + 1} · ${escapeHtml(tv.text)}</span>`).join('')}
                    </div>
                    <button type="button" class="ck-btn-subtle" style="height:22px; padding:0 8px; font-size:0.65rem;" onclick="openEveningRitualModal()">Modifier</button>
                </div>
            `;
        } else {
            tomPrev.innerHTML = '';
        }
    }

    renderExecutionSchedule();
    ckRenderDeepWorkCard();
    ckRenderYesterdayGratitudeBar();
}

let ckYesterdayPanelOpen = false;

function ckToggleYesterdayReveal() {
    ckYesterdayPanelOpen = !ckYesterdayPanelOpen;
    ckRenderYesterdayGratitudeBar();
}

function ckReadYesterdayDevProEntry(yesterdayIso) {
    try {
        const raw = localStorage.getItem('my_reality_gratitude_journal_v1');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.entries && parsed.entries[yesterdayIso]) {
                const e = parsed.entries[yesterdayIso];
                const hasContent = (e.doBetter && e.doBetter.trim()) ||
                    (e.g1 && e.g1.trim()) || (e.g2 && e.g2.trim()) || (e.g3 && e.g3.trim()) ||
                    (e.hardDecisionAvoided && e.hardDecisionAvoided.trim()) ||
                    (e.solutionGrowth && e.solutionGrowth.trim()) ||
                    (e.problemsChallenges && e.problemsChallenges.trim()) ||
                    (e.currentFeeling && e.currentFeeling.trim());
                if (hasContent) return { date: yesterdayIso, entry: e };
            }
        }
    } catch (err) { }
    try {
        const dpRaw = localStorage.getItem('my_reality_devperso_v1');
        if (dpRaw) {
            const dp = JSON.parse(dpRaw);
            const g = dp && dp.gratitude;
            if (g && g.date === yesterdayIso && ((g.lesson && g.lesson.trim()) || (g.g1 && g.g1.trim()) || (g.g2 && g.g2.trim()) || (g.g3 && g.g3.trim()))) {
                return {
                    date: yesterdayIso,
                    entry: { g1: g.g1 || '', g2: g.g2 || '', g3: g.g3 || '', doBetter: g.lesson || '' }
                };
            }
        }
    } catch (err) { }
    return null;
}

function ckRenderYesterdayGratitudeBar() {
    const host = document.getElementById('ckYesterdayGratitudeBar');
    if (!host) return;

    const todayStr = appData.currentDate || getTodayDateString();
    const yesterdayStr = getPrevDateString(todayStr);
    const found = ckReadYesterdayDevProEntry(yesterdayStr);

    host.classList.toggle('is-open', !!ckYesterdayPanelOpen);

    if (!found) {
        host.innerHTML = `
            <button type="button" class="ck-yesterday-bar" onclick="switchTab('tab-devperso')" title="Ouvrir Développement Pro pour remplir la gratitude et les améliorations du jour">
                <span class="ck-yesterday-left">
                    <span class="ck-yesterday-tag">Veille · Dév. Pro</span>
                    <span class="ck-yesterday-preview">Aucune note enregistrée hier (${yesterdayStr}) — notez aujourd’hui dans Développement Pro pour la retrouver ici demain.</span>
                </span>
                <span class="ck-yesterday-chevron" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </span>
            </button>
        `;
        return;
    }

    const e = found.entry;
    const grats = [e.g1, e.g2, e.g3].map(s => String(s || '').trim()).filter(Boolean);
    const doBetter = String(e.doBetter || '').trim();
    const hardDec = String(e.hardDecisionAvoided || '').trim();
    const solution = String(e.solutionGrowth || '').trim();
    const problems = String(e.problemsChallenges || '').trim();
    const teaser = doBetter
        ? `À améliorer : ${doBetter}`
        : (grats[0] ? `Gratitude : ${grats[0]}` : (hardDec || solution || problems));

    let detailsHtml = '';
    if (ckYesterdayPanelOpen) {
        detailsHtml = `
            <div class="ck-yesterday-panel">
                ${doBetter ? `
                    <div class="ck-yest-block">
                        <span class="ck-yest-lbl">Ce que j’aurais pu faire de mieux (+1 %)</span>
                        <div class="ck-yest-txt">${escapeHtml(doBetter)}</div>
                    </div>
                ` : ''}
                ${grats.length > 0 ? `
                    <div class="ck-yest-block">
                        <span class="ck-yest-lbl">Gratitudes de la veille</span>
                        <ul class="ck-yest-list">
                            ${grats.map(g => `<li>${escapeHtml(g)}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                ${solution ? `
                    <div class="ck-yest-block">
                        <span class="ck-yest-lbl">Piste d’élévation & solution</span>
                        <div class="ck-yest-txt">${escapeHtml(solution)}</div>
                    </div>
                ` : ''}
                ${hardDec ? `
                    <div class="ck-yest-block">
                        <span class="ck-yest-lbl">Décision difficile identifiée hier</span>
                        <div class="ck-yest-txt">${escapeHtml(hardDec)}</div>
                    </div>
                ` : ''}
                ${(!doBetter && !solution && problems) ? `
                    <div class="ck-yest-block">
                        <span class="ck-yest-lbl">Défis & contraintes notés hier</span>
                        <div class="ck-yest-txt">${escapeHtml(problems)}</div>
                    </div>
                ` : ''}
                <div class="ck-yest-foot">
                    <span>Source : Développement Pro (${found.date})</span>
                    <button type="button" class="ck-btn-subtle" style="height:22px; padding:0 8px; font-size:0.65rem;" onclick="switchTab('tab-devperso')">Ouvrir Dév. Pro ↗</button>
                </div>
            </div>
        `;
    }

    host.innerHTML = `
        <button type="button" class="ck-yesterday-bar" onclick="ckToggleYesterdayReveal()" title="Cliquer pour révéler vos notes de gratitude et d'amélioration de la veille">
            <span class="ck-yesterday-left">
                <span class="ck-yesterday-tag">Veille · Dév. Pro</span>
                <span class="ck-yesterday-preview">${escapeHtml(teaser)}</span>
            </span>
            <span class="ck-yesterday-chevron" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </span>
        </button>
        ${detailsHtml}
    `;
}

function toggleRuleThree(idx) {
    appData.ruleOfThree[idx].done = !appData.ruleOfThree[idx].done;
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData.victories && dayData.victories[idx]) {
        dayData.victories[idx].done = appData.ruleOfThree[idx].done;
    }
    const status = appData.ruleOfThree[idx].done ? "Accomplie" : "Remise en cours";
    logActivity("Victoire", `Victoire #${idx + 1} ${status} : ${appData.ruleOfThree[idx].text}`);
    saveToStorage();
    renderCockpit();
    renderRealityAgenda();
}

function editRuleThree(idx, val) {
    appData.ruleOfThree[idx].text = val;
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData.victories && dayData.victories[idx]) {
        dayData.victories[idx].text = val;
    }
    logActivity("Victoire", `Libellé Victoire #${idx + 1} modifié : ${val}`);
    saveToStorage();
    renderRealityAgenda();
}

// RITUEL DU SOIR INTERACTIF — STUDIO AGENDA & TO-DO LISTE J+1 (5 PASTILLES PRIORITÉ)
const RITUAL_PRIORITIES = [
    { level: 1, label: 'Critique', color: '#ef4444', soft: 'rgba(239, 68, 68, 0.14)' },
    { level: 2, label: 'Haute', color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.14)' },
    { level: 3, label: 'Normale', color: '#3b82f6', soft: 'rgba(59, 130, 246, 0.14)' },
    { level: 4, label: 'Routine', color: '#10b981', soft: 'rgba(16, 185, 129, 0.14)' },
    { level: 5, label: 'Bonus', color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.14)' }
];

function getPriorityMeta(level) {
    const n = Number(level);
    return RITUAL_PRIORITIES.find(p => p.level === n) || RITUAL_PRIORITIES[2];
}

function parseSlotStartMinutes(timeStr) {
    try {
        const first = String(timeStr || '').replace(/h/gi, ':').split('-')[0].trim();
        const parts = first.split(':');
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) || 0;
        if (!isNaN(h)) return h * 60 + m;
    } catch (e) { }
    return 24 * 60;
}

function suggestNextRitualTime(list) {
    if (!list || list.length === 0) return '09h00 - 10h00';
    const last = list[list.length - 1];
    try {
        const segs = String(last.time || '').replace(/h/gi, ':').split('-');
        const endRaw = (segs[1] || segs[0] || '').trim();
        const parts = endRaw.split(':');
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) || 0;
        if (!isNaN(h)) {
            const startTotal = Math.min(22 * 60 + 30, h * 60 + m + 30);
            const endTotal = Math.min(23 * 60 + 30, startTotal + 60);
            const fmt = t => String(Math.floor(t / 60)).padStart(2, '0') + 'h' + String(t % 60).padStart(2, '0');
            return `${fmt(startTotal)} - ${fmt(endTotal)}`;
        }
    } catch (e) { }
    return '10h00 - 11h00';
}

let tempRitualSchedule = [];
let ritualPriorityFilter = 0; // 0 = Tous, 1..5 = filtre pastille

function openEveningRitualModal() {
    const vic1 = appData.tomorrowVictories && appData.tomorrowVictories[0] ? appData.tomorrowVictories[0].text : "";
    const vic2 = appData.tomorrowVictories && appData.tomorrowVictories[1] ? appData.tomorrowVictories[1].text : "";
    const vic3 = appData.tomorrowVictories && appData.tomorrowVictories[2] ? appData.tomorrowVictories[2].text : "";

    document.getElementById('ritVic1').value = vic1;
    document.getElementById('ritVic2').value = vic2;
    document.getElementById('ritVic3').value = vic3;

    document.getElementById('ritReminderTime').value = appData.settings.reminderTime || "20:30";
    const noteInput = document.getElementById('ritTomorrowNote');
    if (noteInput) noteInput.value = appData.tomorrowNote || '';

    // Date formatée de demain (tuile calendrier + sous-titre)
    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);
    try {
        const d = new Date(tomorrowStr + 'T12:00:00');
        const monthsShort = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
        const mEl = document.getElementById('erCalMonth');
        const dEl = document.getElementById('erCalDay');
        const subEl = document.getElementById('erDateSubtitle');
        if (mEl) mEl.textContent = monthsShort[d.getMonth()] || 'J+1';
        if (dEl) dEl.textContent = String(d.getDate()).padStart(2, '0');
        if (subEl) {
            const fmt = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            subEl.textContent = fmt.charAt(0).toUpperCase() + fmt.slice(1) + ' · Planification J+1';
        }
    } catch (e) { }

    // Initialiser tempRitualSchedule UNE SEULE FOIS à l'ouverture (corrige le bug d'ajout !)
    const src = appData.tomorrowSchedule && appData.tomorrowSchedule.length > 0
        ? JSON.parse(JSON.stringify(appData.tomorrowSchedule))
        : [
            { id: 1, time: "09h00 - 11h00", title: "🎯 Bloc Focus : Avancer sur mon projet clé", desc: "2h sans téléphone ni distractions", priority: 1 },
            { id: 2, time: "14h00 - 16h00", title: "🚀 Création & Production stratégique", desc: "Développement & livrable prioritaire", priority: 2 },
            { id: 3, time: "17h30 - 18h45", title: "💪 Entraînement & Énergie", desc: "Séance de sport & vitalité", priority: 4 }
        ];
    tempRitualSchedule = src.map((item, i) => ({
        id: item.id || (Date.now() + i),
        time: item.time || '',
        title: item.title || '',
        desc: item.desc || '',
        priority: Number(item.priority) >= 1 && Number(item.priority) <= 5 ? Number(item.priority) : 3,
        done: !!item.done
    }));

    ritualPriorityFilter = 0;
    renderRitualScheduleList();
    updateRitualStats();
    document.getElementById('eveningRitualModal').style.display = 'flex';
}

function updateRitualStats() {
    const v1 = (document.getElementById('ritVic1')?.value || '').trim();
    const v2 = (document.getElementById('ritVic2')?.value || '').trim();
    const v3 = (document.getElementById('ritVic3')?.value || '').trim();
    const vCount = [v1, v2, v3].filter(Boolean).length;

    const vicBadge = document.getElementById('erVicBadge');
    if (vicBadge) {
        vicBadge.textContent = `${vCount} / 3`;
        vicBadge.classList.toggle('is-complete', vCount === 3);
    }
    const vicStat = document.getElementById('erVictoryStat');
    if (vicStat) {
        vicStat.textContent = `${vCount}/3 Victoires`;
        vicStat.classList.toggle('is-complete', vCount === 3);
    }

    const totalTasks = tempRitualSchedule.length;
    const critCount = tempRitualSchedule.filter(s => (s.priority || 3) === 1).length;
    const taskStat = document.getElementById('erTaskStat');
    if (taskStat) {
        taskStat.textContent = `${totalTasks} tâche${totalTasks > 1 ? 's' : ''}` + (critCount ? ` · ${critCount} critique${critCount > 1 ? 's' : ''}` : '');
    }

    const noteText = (document.getElementById('ritTomorrowNote')?.value || '').trim();
    const words = noteText ? noteText.split(/\s+/).length : 0;
    const noteCounter = document.getElementById('erNoteCounter');
    if (noteCounter) noteCounter.textContent = `${words} mot${words > 1 ? 's' : ''}`;
}

function renderRitualPriorityFilterBar() {
    const bar = document.getElementById('erPriorityFilterBar');
    if (!bar) return;
    const total = tempRitualSchedule.length;
    let html = `<button type="button" class="er-prio-pill ${ritualPriorityFilter === 0 ? 'is-active' : ''}" onclick="setRitualPriorityFilter(0)"><span>Tous</span><span class="er-prio-count">${total}</span></button>`;
    RITUAL_PRIORITIES.forEach(p => {
        const cnt = tempRitualSchedule.filter(s => (s.priority || 3) === p.level).length;
        const active = ritualPriorityFilter === p.level;
        html += `
                    <button type="button" class="er-prio-pill ${active ? 'is-active' : ''}" style="--p-color:${p.color}; --p-soft:${p.soft};" onclick="setRitualPriorityFilter(${p.level})" title="Filtrer : P${p.level} · ${p.label}">
                        <span class="er-prio-dot-mini" style="background:${p.color};"></span>
                        <span>${p.label}</span>
                        <span class="er-prio-count">${cnt}</span>
                    </button>
                `;
    });
    bar.innerHTML = html;
}

function setRitualPriorityFilter(level) {
    ritualPriorityFilter = (ritualPriorityFilter === level) ? 0 : level;
    renderRitualScheduleList();
    const c = document.getElementById('ritualScheduleContainer');
    if (c) c.scrollTop = 0;
}

function renderRitualScheduleList(focusIdx) {
    const container = document.getElementById('ritualScheduleContainer');
    if (!container) return;
    container.innerHTML = '';
    renderRitualPriorityFilterBar();

    const visibleEntries = tempRitualSchedule
        .map((item, idx) => ({ item, idx }))
        .filter(entry => ritualPriorityFilter === 0 || (entry.item.priority || 3) === ritualPriorityFilter);

    if (visibleEntries.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'er-todo-empty';
        empty.innerHTML = `
                    <span>${ritualPriorityFilter ? 'Aucune tâche dans cette priorité.' : 'Votre To-Do Liste de demain est vide.'}</span>
                    <button type="button" class="er-btn-new is-sm" onclick="addRitualScheduleRow()">+ New</button>
                `;
        container.appendChild(empty);
        updateRitualStats();
        return;
    }

    visibleEntries.forEach(({ item, idx }) => {
        const meta = getPriorityMeta(item.priority);
        const row = document.createElement('div');
        row.className = 'er-todo-row';
        row.style.setProperty('--prio-color', meta.color);
        row.style.setProperty('--prio-soft', meta.soft);
        row.setAttribute('data-idx', String(idx));

        const dotsHtml = RITUAL_PRIORITIES.map(p => `
                    <button type="button"
                        class="er-dot-btn ${(item.priority || 3) === p.level ? 'is-selected' : ''}"
                        style="--dot-color:${p.color};"
                        title="P${p.level} · ${p.label}"
                        aria-label="Priorité ${p.level} : ${p.label}"
                        onclick="setRitualRowPriority(${idx}, ${p.level})"></button>
                `).join('');

        row.innerHTML = `
                    <span class="er-row-rail" style="background:${meta.color};"></span>
                    <span class="er-row-check" style="border-color:${meta.color}; color:${meta.color};" title="P${meta.level} · ${meta.label}">P${meta.level}</span>
                    <input type="text" class="er-time-input" value="${escapeHtml(item.time)}"
                        oninput="tempRitualSchedule[${idx}].time = this.value"
                        placeholder="Horaire">
                    <input type="text" class="er-title-input" value="${escapeHtml(item.title)}"
                        oninput="tempRitualSchedule[${idx}].title = this.value; updateRitualStats();"
                        onkeydown="if(event.key==='Enter'){ event.preventDefault(); addRitualScheduleRow(); }"
                        placeholder="Nom de la tâche ou du créneau...">
                    <div class="er-prio-dots" role="group" aria-label="Choisir la priorité (5 couleurs)">
                        ${dotsHtml}
                    </div>
                    <button type="button" class="er-del-btn" onclick="removeRitualScheduleRow(${idx})" title="Supprimer cette tâche" aria-label="Supprimer">✕</button>
                `;
        container.appendChild(row);
    });

    updateRitualStats();

    if (typeof focusIdx === 'number') {
        const targetRow = container.querySelector(`.er-todo-row[data-idx="${focusIdx}"]`);
        if (targetRow) {
            targetRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            const titleInp = targetRow.querySelector('.er-title-input');
            if (titleInp) {
                titleInp.focus();
                titleInp.select();
            }
        }
    }
}

function addRitualScheduleRow() {
    const prio = ritualPriorityFilter || 3;
    const nextTime = suggestNextRitualTime(tempRitualSchedule);
    tempRitualSchedule.push({
        id: Date.now() + Math.floor(Math.random() * 999),
        time: nextTime,
        title: '',
        desc: '',
        priority: prio,
        done: false
    });
    const newIdx = tempRitualSchedule.length - 1;
    renderRitualScheduleList(newIdx);
}

function removeRitualScheduleRow(idx) {
    tempRitualSchedule.splice(idx, 1);
    renderRitualScheduleList();
}

function setRitualRowPriority(idx, level) {
    if (!tempRitualSchedule[idx]) return;
    tempRitualSchedule[idx].priority = level;
    renderRitualScheduleList();
}

function sortRitualScheduleByPriority() {
    tempRitualSchedule.sort((a, b) => {
        const pa = Number(a.priority) || 3;
        const pb = Number(b.priority) || 3;
        if (pa !== pb) return pa - pb;
        return parseSlotStartMinutes(a.time) - parseSlotStartMinutes(b.time);
    });
    renderRitualScheduleList();
    const c = document.getElementById('ritualScheduleContainer');
    if (c) c.scrollTop = 0;
    if (typeof showToast === 'function') showToast('⇅ To-Do Liste triée par priorité (Critique → Bonus)', 'info');
}

function insertRitualNotePrompt(snippet) {
    const ta = document.getElementById('ritTomorrowNote');
    if (!ta) return;
    const val = ta.value;
    const prefix = val && !val.endsWith('\n') ? '\n\n' : '';
    ta.value = val + prefix + snippet;
    ta.focus();
    ta.selectionStart = ta.selectionEnd = ta.value.length;
    updateRitualStats();
}

function submitEveningRitual() {
    const v1 = document.getElementById('ritVic1').value.trim();
    const v2 = document.getElementById('ritVic2').value.trim();
    const v3 = document.getElementById('ritVic3').value.trim();
    const filledVictories = [v1, v2, v3].filter(Boolean);

    if (filledVictories.length === 0) {
        if (typeof showToast === 'function') showToast('Renseignez au moins 1 victoire pour programmer demain.', 'error');
        else alert("Renseignez au moins 1 victoire pour demain.");
        return;
    }

    const reminderTime = document.getElementById('ritReminderTime').value || '20:30';

    const realTodayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const tomorrowStr = getNextDateString(realTodayStr);

    appData.tomorrowVictories = filledVictories.map(txt => ({ text: txt, done: false, dwMinutes: 0 }));

    const cleanedSlots = tempRitualSchedule.filter(s => (s.title || '').trim() || (s.time || '').trim());
    appData.tomorrowSchedule = cleanedSlots.map((s, i) => {
        const prio = Number(s.priority) >= 1 && Number(s.priority) <= 5 ? Number(s.priority) : 3;
        const meta = getPriorityMeta(prio);
        return {
            id: s.id || (Date.now() + i),
            time: (s.time || '').trim() || 'À faire',
            title: (s.title || '').trim() || 'Tâche planifiée',
            desc: s.desc || `Priorité ${meta.label}`,
            priority: prio,
            color: meta.color,
            done: false
        };
    });

    const tomNote = document.getElementById('ritTomorrowNote') ? document.getElementById('ritTomorrowNote').value.trim() : '';
    appData.tomorrowNote = tomNote;

    // Synchronisation directe dans la structure par jour pour Demain
    if (!appData.days) appData.days = {};
    appData.days[tomorrowStr] = {
        victories: appData.tomorrowVictories,
        schedule: appData.tomorrowSchedule,
        note: tomNote
    };

    appData.settings.reminderTime = reminderTime;
    appData.tomorrowPrepared = true;
    appData.tomorrowPreparationTimestamp = new Date().toISOString();

    logActivity("Rituel", "Rituel du soir J+1 validé avec succès", `3 victoires & ${appData.tomorrowSchedule.length} tâche(s) planifiées pour le ${tomorrowStr}. Rappel à ${reminderTime}.`);

    saveToStorage();
    closeModal('eveningRitualModal');
    dismissReminder();
    renderCockpit();
    renderRealityAgenda();

    if (typeof showToast === 'function') {
        showToast(`✓ Journée du ${tomorrowStr} programmée (${appData.tomorrowSchedule.length} tâches) !`, 'success');
    }
}

// ==========================================
// 2. ESPACE DE PILOTAGE ET D'EXÉCUTION (TO-DO LISTE DU JOUR + 5 PRIORITÉS)
// ==========================================
function cycleTodaySchedulePriority(idx) {
    if (!appData.schedule || !appData.schedule[idx]) return;
    const cur = Number(appData.schedule[idx].priority) || 3;
    const next = cur >= 5 ? 1 : cur + 1;
    const meta = getPriorityMeta(next);
    appData.schedule[idx].priority = next;
    appData.schedule[idx].color = meta.color;
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData.schedule && dayData.schedule[idx]) {
        dayData.schedule[idx].priority = next;
        dayData.schedule[idx].color = meta.color;
    }
    saveToStorage();
    renderExecutionSchedule();
    renderRealityAgenda();
}

function sortTodayScheduleByPriority() {
    if (!appData.schedule || appData.schedule.length < 2) return;
    appData.schedule.sort((a, b) => {
        const pa = Number(a.priority) || 3;
        const pb = Number(b.priority) || 3;
        if (pa !== pb) return pa - pb;
        return parseSlotStartMinutes(a.time) - parseSlotStartMinutes(b.time);
    });
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData) dayData.schedule = JSON.parse(JSON.stringify(appData.schedule));
    saveToStorage();
    renderExecutionSchedule();
    renderRealityAgenda();
    if (typeof showToast === 'function') showToast('⇅ To-Do Liste du Jour triée par priorité', 'info');
}

function renderExecutionSchedule() {
    const container = document.getElementById('executionScheduleList');
    if (!container) return;
    container.innerHTML = '';

    if (!appData.schedule || appData.schedule.length === 0) {
        container.innerHTML = `
                    <div style="text-align:center; padding:18px; color:var(--text-secondary); font-size:0.8rem;">
                        Aucune tâche dans votre To-Do Liste du Jour. Cliquez sur « + New » pour en ajouter.
                    </div>
                `;
        return;
    }

    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const currentTotalMin = currentHour * 60 + currentMin;

    appData.schedule.forEach((block, idx) => {
        const row = document.createElement('div');
        let isActiveNow = false;
        try {
            const times = block.time.replace('h', ':').replace('H', ':').split('-');
            if (times.length === 2) {
                const startParts = times[0].trim().split(':');
                const endParts = times[1].trim().split(':');
                const startMin = parseInt(startParts[0], 10) * 60 + (parseInt(startParts[1], 10) || 0);
                const endMin = parseInt(endParts[0], 10) * 60 + (parseInt(endParts[1], 10) || 0);
                if (currentTotalMin >= startMin && currentTotalMin < endMin) {
                    isActiveNow = true;
                }
            }
        } catch (e) { }

        const meta = getPriorityMeta(block.priority);
        row.className = `schedule-row ${block.done ? 'done-block' : ''} ${isActiveNow ? 'active-now' : ''}`;
        row.style.borderLeft = `3px solid ${meta.color}`;
        row.innerHTML = `
                    <button type="button" class="er-live-prio-dot" style="background:${meta.color};" onclick="cycleTodaySchedulePriority(${idx})" title="Priorité P${meta.level} · ${meta.label} (cliquer pour changer)"></button>
                    <div class="schedule-time-badge">${escapeHtml(block.time)}</div>
                    <div class="schedule-info">
                        <div class="schedule-title">
                            ${escapeHtml(block.title)}
                            ${isActiveNow ? '<span class="live-tag">EN COURS</span>' : ''}
                        </div>
                        <div class="schedule-desc">${escapeHtml(block.desc || '')}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button type="button" class="ck-dw-trigger-btn" onclick="ckLaunchDeepWorkOnTask(${idx})" title="Lancer un Deep Work sur cette tâche">
                            <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                            <span>Deep Work</span>
                        </button>
                        <button type="button" class="ck-chk-btn ${block.done ? 'is-done' : ''}" onclick="toggleScheduleBlock(${idx})" title="Terminer">✓</button>
                        <button type="button" class="ck-del-btn" onclick="deleteScheduleBlock(${idx})" title="Supprimer cette tâche">✕</button>
                    </div>
                `;
        container.appendChild(row);
    });
}

function toggleScheduleBlock(idx) {
    appData.schedule[idx].done = !appData.schedule[idx].done;
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData.schedule && dayData.schedule[idx]) {
        dayData.schedule[idx].done = appData.schedule[idx].done;
    }

    const status = appData.schedule[idx].done ? "Validé" : "Remis à faire";
    logActivity("Exécution", `Créneau ${status} : ${appData.schedule[idx].time} - ${appData.schedule[idx].title}`);
    saveToStorage();
    renderExecutionSchedule();
    renderRealityAgenda();
}

function deleteScheduleBlock(idx) {
    if (!Array.isArray(appData.schedule) || !appData.schedule[idx]) return;
    const removed = appData.schedule.splice(idx, 1)[0];
    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const dayData = getDayData(todayStr);
    if (dayData && Array.isArray(dayData.schedule)) {
        dayData.schedule = dayData.schedule.filter(s => s !== removed && String(s.id) !== String(removed.id));
        if (appData.days && appData.days[todayStr]) {
            appData.days[todayStr].schedule = appData.schedule;
        }
    }
    try { logActivity("Exécution", `Créneau supprimé : ${removed.title}`); } catch (e) { }
    try { saveToStorage(true); } catch (e) { }
    try { renderExecutionSchedule(); } catch (e) { }
    try { renderRealityAgenda(); } catch (e) { }
    try {
        if (window.NtfyAgendaPush && typeof window.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
            window.NtfyAgendaPush.syncAllAlarmsNow();
        }
    } catch (e) { }
    try {
        if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof renderAlertsDrawerPage === 'function') {
            renderAlertsDrawerPage();
        }
    } catch (e) { }
}

// ==========================================
// 3. ROUE DE LA VIE (10 PILIERS DISTINCTS)
// ==========================================
function renderWheelControls() {
    const container = document.getElementById('wheelSliders');
    if (!container) return;
    container.innerHTML = '';

    appData.pillars.forEach((p, idx) => {
        const group = document.createElement('div');
        group.className = 'slider-group';
        group.innerHTML = `
                    <div class="slider-header">
                        <span style="display:flex; align-items:center; gap:8px;">
                            <span style="width:10px; height:10px; border-radius:50%; background:${p.color};"></span>
                            ${escapeHtml(p.name)}
                        </span>
                        <span class="score-badge" style="color:${p.color}; border-color:${p.color}">${p.score} / 10</span>
                    </div>
                    <input type="range" min="1" max="10" value="${p.score}" oninput="updateWheelScore(${idx}, this.value)">
                `;
        container.appendChild(group);
    });
    renderWheelChart();
}

function updateWheelScore(idx, val) {
    appData.pillars[idx].score = parseInt(val, 10);
    renderWheelControls();
    saveToStorage();
}

function saveWheel() {
    logActivity("Audit", "Roue des 10 piliers de vie enregistrée");
    saveToStorage();
    alert("✓ Roue des 10 piliers enregistrée avec succès !");
}

function renderWheelChart() {
    const canvas = document.getElementById('wheelChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(centerX, centerY) - 34;

    ctx.clearRect(0, 0, w, h);

    const count = appData.pillars.length;
    const angleStep = (Math.PI * 2) / count;

    for (let r = 2; r <= 10; r += 2) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, (radius / 10) * r, 0, Math.PI * 2);
        ctx.strokeStyle = r === 10 ? 'rgba(0, 102, 255, 0.35)' : 'rgba(28, 43, 72, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.font = '9px monospace';
        ctx.fillText(r.toString(), centerX + 4, centerY - (radius / 10) * r + 10);
    }

    for (let i = 0; i < count; i++) {
        const angle = i * angleStep - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
        ctx.strokeStyle = 'rgba(28, 43, 72, 0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    ctx.beginPath();
    appData.pillars.forEach((p, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = (radius / 10) * p.score;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();

    const polyGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, radius);
    polyGrad.addColorStop(0, 'rgba(0, 102, 255, 0.5)');
    polyGrad.addColorStop(1, 'rgba(0, 81, 213, 0.15)');
    ctx.fillStyle = polyGrad;
    ctx.fill();

    ctx.strokeStyle = '#0066ff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    appData.pillars.forEach((p, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = (radius / 10) * p.score;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
}

// ==========================================
// 4. PROJETS DE VIE, WORKFLOWS & PRIORISATION
// ==========================================
function renderProjects() {
    const container = document.getElementById('projectsContainer');
    if (!container) return;
    container.innerHTML = '';

    appData.projects.sort((a, b) => (a.priority || 99) - (b.priority || 99));

    if (appData.projects.length === 0) {
        container.innerHTML = `<p style="color:var(--text-secondary);">Aucun projet défini. Cliquez sur "+ Nouveau Projet de Vie".</p>`;
        return;
    }

    appData.projects.forEach((proj, idx) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.draggable = true;
        card.setAttribute('data-id', proj.id);

        card.ondragstart = (e) => onProjectDragStart(e, idx);
        card.ondragover = (e) => onProjectDragOver(e);
        card.ondragleave = (e) => onProjectDragLeave(e);
        card.ondrop = (e) => onProjectDrop(e, idx);
        card.ondragend = (e) => onProjectDragEnd(e);

        const totalWf = proj.workflows ? proj.workflows.length : 0;
        const doneWf = proj.workflows ? proj.workflows.filter(w => w.done).length : 0;
        const progressPct = totalWf > 0 ? Math.round((doneWf / totalWf) * 100) : 0;
        const priorityClass = `priority-${Math.min(4, Math.max(1, proj.priority || 2))}`;

        let workflowsHtml = '';
        if (proj.workflows && proj.workflows.length > 0) {
            workflowsHtml = proj.workflows.map((wf, wIdx) => `
                        <div class="workflow-item ${wf.done ? 'done' : ''}">
                            <input type="checkbox" ${wf.done ? 'checked' : ''} onchange="toggleWorkflow(${proj.id}, ${wIdx})">
                            <span onclick="editWorkflowTitle(${proj.id}, ${wIdx})">${escapeHtml(wf.title)}</span>
                            <button class="btn-icon" style="width:20px; height:20px; font-size:0.65rem;" onclick="deleteWorkflow(${proj.id}, ${wIdx})">✕</button>
                        </div>
                        ${wf.note && wf.note.trim() ? `
                        <div class="workflow-card-note-paragraph">
                            <div style="font-weight: 600; color: var(--bugatti-cyan); margin-bottom: 2px; display: flex; align-items: center; gap: 4px; font-size: 0.74rem;">
                                <span>↳</span><span>Note :</span>
                            </div>
                            <div style="color: #cbd5e1; word-break: break-word; overflow-wrap: anywhere; white-space: pre-wrap;">${escapeHtml(wf.note)}</div>
                        </div>` : ''}
                    `).join('');
        } else {
            workflowsHtml = `<p style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun workflow défini pour ce projet.</p>`;
        }

        card.innerHTML = `
                    <div class="project-top">
                        <span class="priority-badge ${priorityClass}">
                            ★ Priorité ${proj.priority || idx + 1}
                        </span>
                        <div class="reorder-btns">
                            <button class="btn-icon" onclick="moveProjectUp(${idx})" title="Monter d'un rang">▲</button>
                            <button class="btn-icon" onclick="moveProjectDown(${idx})" title="Descendre d'un rang">▼</button>
                            <button class="btn-icon" onclick="editProject(${proj.id})" title="Modifier ce projet">✏️</button>
                            <button class="btn-icon" onclick="deleteProject(${proj.id})" title="Supprimer ce projet" style="color:var(--status-danger);">✕</button>
                        </div>
                    </div>

                    <h3 style="font-size: 1.15rem; font-weight: 800; color: #ffffff; margin: 0; line-height: 1.25;">${escapeHtml(proj.title)}</h3>

                    ${proj.description ? `
                    <div class="project-details">
                        <div class="project-details-item"><strong>📝 Description :</strong> <span style="white-space: pre-wrap;">${escapeHtml(proj.description)}</span></div>
                    </div>` : ''}

                    ${proj.objective ? `
                    <div class="project-details">
                        <div class="project-details-item"><strong>🎯 Objectif :</strong> <span style="white-space: pre-wrap;">${escapeHtml(proj.objective)}</span></div>
                    </div>` : ''}

                    ${proj.vision ? `
                    <div class="project-details">
                        <div class="project-details-item"><strong>🔮 Vision :</strong> <span style="white-space: pre-wrap;">${escapeHtml(proj.vision)}</span></div>
                    </div>` : ''}

                    <div class="workflows-section">
                        <div class="workflows-header">
                            <span>Workflows d'Exécution (${doneWf}/${totalWf})</span>
                            <button class="btn btn-sm" style="padding:2px 6px; font-size:0.68rem; flex-shrink:0;" onclick="addQuickWorkflow(${proj.id})">+ Étape</button>
                        </div>
                        ${workflowsHtml}
                    </div>

                    <div class="project-card-footer">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.75rem;">
                            <span style="color:var(--text-secondary);">Avancement des workflows</span>
                            <span style="font-weight:700; color:var(--bugatti-cyan);">${progressPct}%</span>
                        </div>
                        <div class="progress-bar" style="height: 5px; margin-top: 2px;">
                            <div class="progress-fill" style="width: ${progressPct}%;"></div>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:4px; font-size:0.73rem; color:var(--text-secondary);">
                            <span>📅 Échéance : ${proj.deadline || 'Non fixée'}</span>
                            <span style="color:var(--bugatti-cyan); font-weight:600;">${proj.pillarLabel || 'Pilier'}</span>
                        </div>
                    </div>
                `;
        container.appendChild(card);
    });
}

// DRAG AND DROP DES PROJETS
let draggedProjectIndex = null;

function onProjectDragStart(e, idx) {
    draggedProjectIndex = idx;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function onProjectDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function onProjectDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function onProjectDrop(e, targetIdx) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    if (draggedProjectIndex === null || draggedProjectIndex === targetIdx) return;

    const moved = appData.projects.splice(draggedProjectIndex, 1)[0];
    appData.projects.splice(targetIdx, 0, moved);

    appData.projects.forEach((p, i) => p.priority = i + 1);

    logActivity("Projet", `Projet réorganisé par priorité : ${moved.title}`, `Positionnée au rang ${targetIdx + 1}`);

    saveToStorage();
    renderProjects();
}

function onProjectDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    document.querySelectorAll('.project-card').forEach(c => c.classList.remove('drag-over'));
    draggedProjectIndex = null;
}

function moveProjectUp(idx) {
    if (idx <= 0) return;
    const temp = appData.projects[idx];
    appData.projects[idx] = appData.projects[idx - 1];
    appData.projects[idx - 1] = temp;

    appData.projects.forEach((p, i) => p.priority = i + 1);
    logActivity("Projet", `Projet monté au rang ${idx} : ${temp.title}`);
    saveToStorage();
    renderProjects();
}

function moveProjectDown(idx) {
    if (idx >= appData.projects.length - 1) return;
    const temp = appData.projects[idx];
    appData.projects[idx] = appData.projects[idx + 1];
    appData.projects[idx + 1] = temp;

    appData.projects.forEach((p, i) => p.priority = i + 1);
    logActivity("Projet", `Projet descendu au rang ${idx + 2} : ${temp.title}`);
    saveToStorage();
    renderProjects();
}

function toggleWorkflow(projectId, wfIdx) {
    const proj = appData.projects.find(p => p.id === projectId);
    if (proj && proj.workflows[wfIdx]) {
        proj.workflows[wfIdx].done = !proj.workflows[wfIdx].done;
        const status = proj.workflows[wfIdx].done ? "Validé" : "Remis en cours";
        logActivity("Projet", `Workflow ${status} : ${proj.workflows[wfIdx].title} (${proj.title})`);
        saveToStorage();
        renderProjects();
    }
}

function editWorkflowTitle(projectId, wfIdx) {
    const proj = appData.projects.find(p => p.id === projectId);
    if (!proj || !proj.workflows[wfIdx]) return;
    const newTitle = prompt("Modifier le libellé du workflow :", proj.workflows[wfIdx].title);
    if (newTitle && newTitle.trim()) {
        proj.workflows[wfIdx].title = newTitle.trim();
        logActivity("Projet", `Workflow renommé : ${newTitle.trim()} (${proj.title})`);
        saveToStorage();
        renderProjects();
    }
}

function deleteWorkflow(projectId, wfIdx) {
    const proj = appData.projects.find(p => p.id === projectId);
    if (!proj) return;
    if (confirm("Supprimer ce workflow ?")) {
        const removed = proj.workflows.splice(wfIdx, 1)[0];
        logActivity("Projet", `Workflow supprimé : ${removed.title} (${proj.title})`);
        saveToStorage();
        renderProjects();
    }
}

function addQuickWorkflow(projectId) {
    const proj = appData.projects.find(p => p.id === projectId);
    if (!proj) return;
    const title = prompt("Nom de la nouvelle étape / workflow :");
    if (title && title.trim()) {
        if (!proj.workflows) proj.workflows = [];
        proj.workflows.push({ id: Date.now(), title: title.trim(), done: false });
        logActivity("Projet", `Workflow ajouté : ${title.trim()} (${proj.title})`);
        saveToStorage();
        renderProjects();
    }
}

function deleteProject(projectId) {
    if (confirm("Voulez-vous supprimer ce projet et l'ensemble de ses workflows ?")) {
        const proj = appData.projects.find(p => p.id === projectId);
        const title = proj ? proj.title : "Projet";
        appData.projects = appData.projects.filter(p => p.id !== projectId);
        appData.projects.forEach((p, i) => p.priority = i + 1);
        logActivity("Projet", `Projet supprimé : ${title}`);
        saveToStorage();
        renderProjects();
    }
}

// CRÉATION ET MODIFICATION DE PROJET
let tempModalWorkflows = [];

function populatePillarSelect(selectId) {
    const sel = document.getElementById(selectId);
    sel.innerHTML = '';
    appData.pillars.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.innerText = p.name;
        sel.appendChild(opt);
    });
}

function openNewProjectModal() {
    populatePillarSelect('projPillar');
    document.getElementById('projectModalTitle').innerText = "🚀 Définir un Nouveau Projet de Vie";
    document.getElementById('projEditId').value = "";
    document.getElementById('projTitle').value = "";
    document.getElementById('projDescription').value = "";
    document.getElementById('projObjective').value = "";
    document.getElementById('projVision').value = "";
    document.getElementById('projDeadline').value = "2027-12-31";
    document.getElementById('projPriority').value = "2";

    tempModalWorkflows = [
        { title: "Développer une activité clé", note: "", showNote: false },
        { title: "Construire une source de revenus", note: "", showNote: false },
        { title: "Développer mes compétences", note: "", showNote: false },
        { title: "Construire une épargne solide", note: "", showNote: false }
    ];
    renderModalWorkflowInputs();
    document.getElementById('projectModal').style.display = 'flex';
}

function editProject(projectId) {
    const proj = appData.projects.find(p => p.id === projectId);
    if (!proj) return;
    populatePillarSelect('projPillar');

    document.getElementById('projectModalTitle').innerText = "✏️ Modifier le Projet de Vie";
    document.getElementById('projEditId').value = proj.id;
    document.getElementById('projTitle').value = proj.title;
    document.getElementById('projDescription').value = proj.description || "";
    document.getElementById('projObjective').value = proj.objective || "";
    document.getElementById('projVision').value = proj.vision || "";
    document.getElementById('projDeadline').value = proj.deadline || "";
    document.getElementById('projPriority').value = proj.priority || 2;
    document.getElementById('projPillar').value = proj.pillar || "business";

    tempModalWorkflows = proj.workflows ? proj.workflows.map(w => ({
        title: typeof w === 'string' ? w : (w.title || ''),
        note: typeof w === 'object' && w.note ? w.note : '',
        showNote: !!(typeof w === 'object' && w.note && w.note.trim())
    })) : [];
    renderModalWorkflowInputs();
    document.getElementById('projectModal').style.display = 'flex';
}

function renderModalWorkflowInputs() {
    const container = document.getElementById('projectWorkflowsInputList');
    if (!container) return;
    container.innerHTML = '';
    tempModalWorkflows.forEach((wf, i) => {
        const title = typeof wf === 'string' ? wf : (wf.title || '');
        const note = (typeof wf === 'object' && wf.note) ? wf.note : '';
        const showNote = typeof wf === 'object' ? (wf.showNote || (note && note.trim().length > 0)) : false;

        const itemBox = document.createElement('div');
        itemBox.className = 'workflow-modal-item';
        itemBox.style.display = 'flex';
        itemBox.style.flexDirection = 'column';
        itemBox.style.gap = '6px';
        itemBox.style.background = 'rgba(255, 255, 255, 0.03)';
        itemBox.style.border = '1px solid rgba(255, 255, 255, 0.07)';
        itemBox.style.borderRadius = '6px';
        itemBox.style.padding = '6px 8px';

        // Ligne principale de l'étape
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '8px';
        row.innerHTML = `
                    <input type="text" class="form-control" style="flex:1; font-size:0.85rem; padding:6px 10px;" 
                        value="${escapeHtml(title)}" placeholder="Nom de l'étape / workflow" 
                        oninput="updateModalWorkflowTitle(${i}, this.value)" onchange="updateModalWorkflowTitle(${i}, this.value)">
                    <button type="button" class="btn btn-sm btn-workflow-add-note" onclick="toggleModalWorkflowNote(${i})" 
                        title="Ajouter ou modifier une note pour cette étape" 
                        style="padding:4px 8px; font-size:0.75rem; background:rgba(0, 229, 255, 0.12); border:1px solid rgba(0, 229, 255, 0.35); color:var(--bugatti-cyan); font-weight:600; display:flex; align-items:center; gap:3px; white-space:nowrap; border-radius:4px; cursor:pointer;">
                        <span style="font-size:0.85rem; line-height:1;">+</span><span>Note</span>
                    </button>
                    <button type="button" class="btn btn-sm btn-danger" onclick="tempModalWorkflows.splice(${i}, 1); renderModalWorkflowInputs();" 
                        title="Supprimer cette étape" style="padding:4px 8px; font-size:0.75rem; border-radius:4px;">✕</button>
                `;
        itemBox.appendChild(row);

        // Paragraphe relié à son étape si showNote est vrai
        if (showNote) {
            const noteParagraph = document.createElement('div');
            noteParagraph.className = 'workflow-modal-note-paragraph';
            noteParagraph.style.display = 'flex';
            noteParagraph.style.alignItems = 'flex-start';
            noteParagraph.style.gap = '8px';
            noteParagraph.style.marginLeft = '12px';
            noteParagraph.style.paddingLeft = '8px';
            noteParagraph.style.borderLeft = '2px solid var(--bugatti-cyan)';
            noteParagraph.style.marginTop = '2px';
            noteParagraph.style.boxSizing = 'border-box';
            noteParagraph.style.maxWidth = 'calc(100% - 12px)';
            noteParagraph.innerHTML = `
                        <span style="font-size:0.75rem; color:var(--bugatti-cyan); line-height:1.4; padding-top:4px;">↳</span>
                        <textarea class="form-control" style="flex:1; font-size:0.78rem; padding:5px 8px; min-height:44px; resize:vertical; background:rgba(0,0,0,0.4); border:1px solid rgba(0,229,255,0.25); border-radius:4px; color:#e2e8f0; line-height:1.4; word-break:break-word; overflow-wrap:anywhere;" 
                            placeholder="Écrivez une note pour cette étape (détails, directives, consignes)..." 
                            oninput="updateModalWorkflowNote(${i}, this.value)" onchange="updateModalWorkflowNote(${i}, this.value)">${escapeHtml(note)}</textarea>
                        <button type="button" class="btn-icon" onclick="removeModalWorkflowNote(${i})" 
                            title="Supprimer la note" style="color:var(--text-muted); font-size:0.75rem; padding:3px 6px;">✕</button>
                    `;
            itemBox.appendChild(noteParagraph);
        }

        container.appendChild(itemBox);
    });
}

function updateModalWorkflowTitle(idx, val) {
    if (!tempModalWorkflows[idx]) return;
    if (typeof tempModalWorkflows[idx] === 'string') {
        tempModalWorkflows[idx] = { title: val, note: '', showNote: false };
    } else {
        tempModalWorkflows[idx].title = val;
    }
}

function toggleModalWorkflowNote(idx) {
    if (!tempModalWorkflows[idx]) return;
    if (typeof tempModalWorkflows[idx] === 'string') {
        tempModalWorkflows[idx] = { title: tempModalWorkflows[idx], note: '', showNote: true };
    } else {
        tempModalWorkflows[idx].showNote = !tempModalWorkflows[idx].showNote;
    }
    renderModalWorkflowInputs();
}

function updateModalWorkflowNote(idx, val) {
    if (!tempModalWorkflows[idx]) return;
    if (typeof tempModalWorkflows[idx] === 'string') {
        tempModalWorkflows[idx] = { title: tempModalWorkflows[idx], note: val, showNote: true };
    } else {
        tempModalWorkflows[idx].note = val;
        tempModalWorkflows[idx].showNote = true;
    }
}

function removeModalWorkflowNote(idx) {
    if (!tempModalWorkflows[idx]) return;
    if (typeof tempModalWorkflows[idx] === 'object') {
        tempModalWorkflows[idx].note = '';
        tempModalWorkflows[idx].showNote = false;
    }
    renderModalWorkflowInputs();
}

function addWorkflowInputRow() {
    tempModalWorkflows.push({ title: "Nouvelle étape", note: "", showNote: false });
    renderModalWorkflowInputs();
}

function saveProjectData() {
    const editId = document.getElementById('projEditId').value;
    const title = document.getElementById('projTitle').value.trim();
    const description = document.getElementById('projDescription').value.trim();
    const objective = document.getElementById('projObjective').value.trim();
    const vision = document.getElementById('projVision').value.trim();
    const pillar = document.getElementById('projPillar').value;
    const priority = parseInt(document.getElementById('projPriority').value, 10) || 2;
    const deadline = document.getElementById('projDeadline').value;

    if (!title) {
        alert("Veuillez renseigner le titre du projet.");
        return;
    }

    const pillarObj = appData.pillars.find(p => p.id === pillar);
    const pillarLabel = pillarObj ? pillarObj.name : "Projet";

    const cleanedWorkflows = tempModalWorkflows
        .filter(w => {
            const title = typeof w === 'string' ? w : (w && w.title);
            return title && title.trim();
        })
        .map((w, idx) => {
            const title = typeof w === 'string' ? w.trim() : (w.title || '').trim();
            const note = (typeof w === 'object' && w.note) ? w.note.trim() : '';
            return { id: (w && w.id) || (Date.now() + idx), title, note, done: !!(w && w.done) };
        });

    if (editId) {
        const proj = appData.projects.find(p => p.id === parseInt(editId, 10));
        if (proj) {
            proj.title = title;
            proj.description = description;
            proj.objective = objective;
            proj.vision = vision;
            proj.pillar = pillar;
            proj.pillarLabel = pillarLabel;
            proj.priority = priority;
            proj.deadline = deadline;

            proj.workflows = cleanedWorkflows.map(nw => {
                const existing = proj.workflows ? proj.workflows.find(ow => ow.title === nw.title) : null;
                if (existing) {
                    nw.done = existing.done;
                    if (!nw.note && existing.note) nw.note = existing.note;
                }
                return nw;
            });
            logActivity("Projet", `Projet modifié : ${title}`);
        }
    } else {
        appData.projects.push({
            id: Date.now(),
            title,
            description,
            objective,
            vision,
            pillar,
            pillarLabel,
            deadline: deadline || "2027-12-31",
            priority,
            workflows: cleanedWorkflows
        });
        logActivity("Projet", `Nouveau projet créé : ${title}`, `Objectif : ${objective}`);
    }

    saveToStorage();
    renderProjects();
    closeModal('projectModal');
}

// ==========================================
// 5. TRAQUEUR D'HABITUDES & SÉRIES RÉELLES
// ==========================================
function renderHabits() {
    const tbody = document.getElementById('habitsBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const todayStr = appData.currentDate || getTodayDateString();

    appData.habits.forEach((h, idx) => {
        // Fait aujourd'hui : vérifie si coché pour la journée en cours
        const doneToday = Boolean(h.history && h.history[todayStr]);
        h.done = doneToday;

        // Les flammes (streak) : restent intactes. Par défaut 0 si non défini.
        const currentStreak = typeof h.streak === 'number' ? h.streak : (doneToday ? 1 : 0);
        h.streak = currentStreak;

        const tr = document.createElement('tr');
        tr.innerHTML = `
                    <td style="font-weight: 700; color:#ffffff;">${escapeHtml(h.name)}</td>
                    <td style="color: var(--silver-metal);">${escapeHtml(h.description || h.name)}</td>
                    <td style="color: var(--text-secondary);">${escapeHtml(h.target || 'Quotidien')}</td>
                    <td>
                        <span class="project-badge" style="background:rgba(0,102,255,0.12); color:var(--bugatti-cyan); border:1px solid rgba(0,102,255,0.3); padding:3px 8px; border-radius:4px; font-size:0.75rem;">
                            ${escapeHtml(h.pillar || 'Général')}
                        </span>
                    </td>
                    <td>
                        <input type="checkbox" class="habit-check" ${doneToday ? 'checked' : ''} onchange="toggleHabitStreak(${idx})">
                    </td>
                    <td>
                        <span class="streak-pill ${currentStreak > 0 ? 'active-streak' : ''}">
                            🔥 ${currentStreak} j
                        </span>
                    </td>
                    <td>
                        <div style="display:flex; gap:6px;">
                            <button class="btn-icon" onclick="editHabit(${idx})" title="Modifier">✏️</button>
                            <button class="btn-icon" onclick="deleteHabit(${idx})" title="Supprimer" style="color:var(--status-danger);">✕</button>
                        </div>
                    </td>
                `;
        tbody.appendChild(tr);
    });
}

function calculateStreak(history, referenceDateStr) {
    // Fonction de compatibilité si appelée ailleurs
    if (!history) return 0;
    let streak = 0;
    let checkDate = new Date(referenceDateStr);
    if (history[referenceDateStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }
    while (true) {
        const dateKey = checkDate.toISOString().slice(0, 10);
        if (history[dateKey]) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
}

function toggleHabitStreak(idx) {
    const h = appData.habits[idx];
    if (!h) return;
    const todayStr = appData.currentDate || getTodayDateString();

    if (!h.history) h.history = {};
    if (typeof h.streak !== 'number') h.streak = 0;

    if (h.history[todayStr]) {
        // Décocher aujourd'hui : on retire la coche et on décrémente la flamme
        delete h.history[todayStr];
        h.done = false;
        h.streak = Math.max(0, h.streak - 1);
        logActivity("Habitude", `Habitude décochée : ${h.name}`, `Flammes : ${h.streak} j`);
    } else {
        // Cocher aujourd'hui : on marque accompli et on ajoute +1 flamme !
        h.history[todayStr] = true;
        h.done = true;
        h.streak = h.streak + 1;
        logActivity("Habitude", `Habitude accomplie : ${h.name}`, `Flammes : 🔥 ${h.streak} jours consécutifs`);
    }

    saveToStorage();
    renderHabits();
}

function resetTodayHabits() {
    if (confirm("Décocher les cases pour aujourd'hui tout en conservant vos flammes ?")) {
        const todayStr = appData.currentDate || getTodayDateString();
        appData.habits.forEach(h => {
            if (h.history && h.history[todayStr]) {
                delete h.history[todayStr];
                h.streak = Math.max(0, (h.streak || 1) - 1);
            }
            h.done = false;
        });
        logActivity("Habitude", "Habitudes du jour décochées");
        saveToStorage();
        renderHabits();
    }
}

function openNewHabitModal() {
    populatePillarSelect('habitPillar');
    document.getElementById('habitModalTitle').innerText = "🔁 Ajouter une Habitude Maîtresse";
    document.getElementById('habitEditId').value = "";
    document.getElementById('habitName').value = "";
    document.getElementById('habitDescription').value = "";
    document.getElementById('habitTarget').value = "Quotidien";
    document.getElementById('habitModal').style.display = 'flex';
}

function editHabit(idx) {
    const h = appData.habits[idx];
    if (!h) return;
    populatePillarSelect('habitPillar');

    document.getElementById('habitModalTitle').innerText = "✏️ Modifier l'Habitude Maîtresse";
    document.getElementById('habitEditId').value = idx;
    document.getElementById('habitName').value = h.name;
    document.getElementById('habitDescription').value = h.description || h.name;
    document.getElementById('habitTarget').value = h.target || "Quotidien";

    const foundPillar = appData.pillars.find(p => p.name === h.pillar);
    if (foundPillar) {
        document.getElementById('habitPillar').value = foundPillar.id;
    }

    document.getElementById('habitModal').style.display = 'flex';
}

function saveHabitData() {
    const editId = document.getElementById('habitEditId').value;
    const name = document.getElementById('habitName').value.trim();
    const description = document.getElementById('habitDescription').value.trim();
    const target = document.getElementById('habitTarget').value.trim();
    const pillarId = document.getElementById('habitPillar').value;

    if (!name) {
        alert("Veuillez renseigner le nom de l'habitude.");
        return;
    }

    const pillarObj = appData.pillars.find(p => p.id === pillarId);
    const pillarName = pillarObj ? pillarObj.name : "Général";

    if (editId !== "") {
        const idx = parseInt(editId, 10);
        appData.habits[idx].name = name;
        appData.habits[idx].description = description || name;
        appData.habits[idx].target = target || "Quotidien";
        appData.habits[idx].pillar = pillarName;
        logActivity("Habitude", `Habitude modifiée : ${name}`);
    } else {
        appData.habits.push({
            id: Date.now(),
            name,
            description: description || name,
            target: target || "Quotidien",
            pillar: pillarName,
            done: false,
            streak: 0,
            history: {}
        });
        logActivity("Habitude", `Nouvelle habitude créée : ${name}`, `Cible : ${target}`);
    }

    saveToStorage();
    renderHabits();
    closeModal('habitModal');
}

function deleteHabit(idx) {
    if (confirm("Supprimer définitivement cette habitude et son historique ?")) {
        const removed = appData.habits.splice(idx, 1)[0];
        logActivity("Habitude", `Habitude supprimée : ${removed.name}`);
        saveToStorage();
        renderHabits();
    }
}

// ==========================================
// 6. NOTES & PAGES LIBRES (REMPLACE SPRINTS OKR + ACTIVITÉ PC)
// ==========================================
let noteAutoSaveTimer = null;
let currentNoteId = null;
if (typeof window !== 'undefined') {
    window.getCurrentNoteId = function () { return currentNoteId; };
    window.setCurrentNoteId = function (val) { currentNoteId = val; };
}
const FIXED_NOTE_FOLDERS = ['📋 Projets', '💡 Idées', '📌 Important', '📝 Notes'];

function getNotesData() {
    if (!appData.notes) {
        appData.notes = { pages: [], folders: [...FIXED_NOTE_FOLDERS], subFolders: [], customCategories: [], activePageId: null };
    }
    if (!Array.isArray(appData.notes.customCategories)) appData.notes.customCategories = [];
    const customIds = appData.notes.customCategories.map(c => c && c.id).filter(Boolean);
    appData.notes.folders = [...FIXED_NOTE_FOLDERS, ...customIds];
    if (!Array.isArray(appData.notes.subFolders)) appData.notes.subFolders = [];
    return appData.notes;
}

let notesRequestedNativeFullscreen = false;

function syncNotesFullscreenButton(isFs) {
    const btn = document.getElementById('notesFullscreenBtn');
    if (!btn) return;
    const label = btn.querySelector('.notes-fs-label');
    btn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
    btn.setAttribute('aria-label', isFs ? 'Quitter le plein écran des notes' : 'Passer les notes en plein écran');
    btn.title = isFs ? 'Quitter le plein écran (Échap)' : 'Passer les notes en plein écran (Échap pour quitter)';
    if (label) label.textContent = isFs ? 'Quitter plein écran' : 'Plein écran';
}

function setNotesFullscreen(enable) {
    const isActive = !!enable;
    document.body.classList.toggle('notes-fullscreen', isActive);
    syncNotesFullscreenButton(isActive);

    if (isActive) {
        if (document.documentElement && typeof document.documentElement.requestFullscreen === 'function' && !document.fullscreenElement) {
            try {
                const p = document.documentElement.requestFullscreen();
                notesRequestedNativeFullscreen = true;
                if (p && typeof p.catch === 'function') {
                    p.catch(() => { notesRequestedNativeFullscreen = false; });
                }
            } catch (_) {
                notesRequestedNativeFullscreen = false;
            }
        }
    } else {
        if (notesRequestedNativeFullscreen && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
            notesRequestedNativeFullscreen = false;
            try {
                const p = document.exitFullscreen();
                if (p && typeof p.catch === 'function') p.catch(() => { });
            } catch (_) { }
        } else {
            notesRequestedNativeFullscreen = false;
        }
    }
}

function toggleNotesFullscreen() {
    const willEnable = !document.body.classList.contains('notes-fullscreen');
    setNotesFullscreen(willEnable);
}

document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && notesRequestedNativeFullscreen) {
        notesRequestedNativeFullscreen = false;
        if (document.body.classList.contains('notes-fullscreen')) {
            document.body.classList.remove('notes-fullscreen');
            syncNotesFullscreenButton(false);
        }
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!document.body.classList.contains('notes-fullscreen')) return;
    const openModal = Array.from(document.querySelectorAll('.modal-overlay')).some(m => m.style.display === 'flex' || m.classList.contains('active'));
    if (openModal) return;
    setNotesFullscreen(false);
});

function selectNewNoteModalPaper(style) {
    const valid = (window.NotesStationery && window.NotesStationery.PAPER_MAP && window.NotesStationery.PAPER_MAP[style]) ? style : (style === 'seyes' ? 'seyes' : 'blank');
    const inp = document.getElementById('newNotePaperInput');
    if (inp) inp.value = valid;
    const grid = document.getElementById('newNotePaperGrid');
    if (grid) {
        grid.querySelectorAll('.notes-modal-paper-opt').forEach(btn => {
            btn.classList.toggle('is-selected', btn.getAttribute('data-mp') === valid);
        });
    }
    const confirmBtn = document.getElementById('newNoteConfirmBtn');
    if (confirmBtn) {
        const isNb = !!(window.NotesStationery && typeof window.NotesStationery.isNotebookPaper === 'function' && window.NotesStationery.isNotebookPaper(valid));
        confirmBtn.textContent = isNb ? '+ Ouvrir ce carnet' : '+ Ouvrir cette feuille A4';
    }
}

function applyNotePaperAndHandwritingUi(page) {
    if (window.NotesStationery && typeof window.NotesStationery.applyPageVisuals === 'function') {
        window.NotesStationery.applyPageVisuals(page);
        return;
    }
    const paper = (page && page.paperStyle) ? page.paperStyle : 'blank';
    const hw = !!(page && page.handwriting);
    const ink = (page && page.inkColor) ? page.inkColor : '#22305a';

    const stage = document.getElementById('notePaperStage');
    if (stage) {
        stage.classList.toggle('paper-seyes', paper === 'seyes');
        stage.classList.toggle('paper-blank', paper === 'blank');
        stage.classList.toggle('is-physical-sheet', paper !== 'blank');
        stage.classList.toggle('is-handwriting', hw);
        stage.style.setProperty('--note-ink-color', ink);
    }
}

function setNotePaperStyle(style) {
    const mode = (window.NotesStationery && window.NotesStationery.PAPER_MAP && window.NotesStationery.PAPER_MAP[style])
        ? style
        : (style === 'seyes' ? 'seyes' : 'blank');
    if (!currentNoteId) {
        openCreateNoteModal(null, mode);
        return;
    }
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (!page) return;
    page.paperStyle = mode;
    page.updatedAt = new Date().toISOString();
    applyNotePaperAndHandwritingUi(page);
    saveToStorage(true);
    renderNotesSidebar();
    const ed = document.getElementById('noteEditor');
    if (ed) ed.focus();
}

function toggleNoteHandwriting() {
    if (!currentNoteId) {
        openCreateNoteModal(null, 'seyes', true);
        return;
    }
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (!page) return;
    page.handwriting = !page.handwriting;
    if (!page.inkColor) page.inkColor = '#22305a';
    if (!page.penStyle) page.penStyle = 'gel';
    if (!page.penNib) page.penNib = 'medium';
    page.updatedAt = new Date().toISOString();
    applyNotePaperAndHandwritingUi(page);
    saveToStorage(true);
    renderNotesSidebar();
    const ed = document.getElementById('noteEditor');
    if (ed) ed.focus();
}

function setNoteInkColor(hex) {
    if (!currentNoteId || !hex) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (!page) return;
    page.inkColor = hex;
    page.updatedAt = new Date().toISOString();
    applyNotePaperAndHandwritingUi(page);
    saveToStorage(true);
    const ed = document.getElementById('noteEditor');
    if (ed) ed.focus();
}

function openCreateNoteModal(targetFolder, defaultPaperStyle, defaultHandwriting, defaultCatFilter) {
    const modal = document.getElementById('newNotePageModal');
    const titleInput = document.getElementById('newNoteTitleInput');
    const folderSelect = document.getElementById('newNoteFolderSelect');
    const hwCheck = document.getElementById('newNoteHandwritingCheck');
    const paperChoice = (window.NotesStationery && window.NotesStationery.PAPER_MAP && window.NotesStationery.PAPER_MAP[defaultPaperStyle])
        ? defaultPaperStyle
        : (defaultPaperStyle === 'seyes' ? 'seyes' : 'blank');
    if (!modal) {
        const title = prompt("Nom de la page :", "Mon plan");
        if (!title) return;
        createNotePageWith(title, targetFolder || '📋 Projets', { paperStyle: paperChoice, handwriting: !!defaultHandwriting });
        return;
    }
    if (titleInput) {
        titleInput.value = 'Mon plan';
    }
    if (folderSelect) {
        const nd = getNotesData();
        const customCats = Array.isArray(nd.customCategories) ? nd.customCategories.map(c => c && (c.id || c.key)).filter(Boolean) : [];
        const baseCats = Array.isArray(nd.folders) && nd.folders.length ? nd.folders : FIXED_NOTE_FOLDERS;
        const allNoteFolders = Array.from(new Set(baseCats.concat(customCats)));
        folderSelect.innerHTML = allNoteFolders.map(f => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('');
        if (targetFolder && allNoteFolders.includes(targetFolder)) {
            folderSelect.value = targetFolder;
        } else {
            folderSelect.value = allNoteFolders[0] || '📋 Projets';
        }
    }
    if (window.NotesStationery && typeof window.NotesStationery.prepareNewPageModal === 'function') {
        window.NotesStationery.prepareNewPageModal(paperChoice, defaultCatFilter || 'all');
    } else {
        selectNewNoteModalPaper(paperChoice);
    }
    if (hwCheck) hwCheck.checked = !!defaultHandwriting;
    modal.style.display = 'flex';
    setTimeout(() => {
        if (titleInput) {
            titleInput.focus();
            titleInput.select();
        }
    }, 50);
}

function createNewNotePage(folder) {
    openCreateNoteModal(folder || '📋 Projets');
}

function confirmCreateNewNotePage() {
    const titleInput = document.getElementById('newNoteTitleInput');
    const folderSelect = document.getElementById('newNoteFolderSelect');
    const paperInput = document.getElementById('newNotePaperInput');
    const colorInput = document.getElementById('newNoteSheetColorVal');
    const hwCheck = document.getElementById('newNoteHandwritingCheck');
    const title = (titleInput ? titleInput.value.trim() : '') || 'Mon plan';
    const folder = (folderSelect ? folderSelect.value : '') || '📋 Projets';
    const rawPaper = paperInput ? paperInput.value : 'blank';
    const paperStyle = (window.NotesStationery && window.NotesStationery.PAPER_MAP && window.NotesStationery.PAPER_MAP[rawPaper])
        ? rawPaper
        : (rawPaper === 'seyes' ? 'seyes' : 'blank');
    const sheetColor = (colorInput && colorInput.value) ? colorInput.value.trim() : null;
    const handwriting = !!(hwCheck && hwCheck.checked);
    createNotePageWith(title, folder, { paperStyle, handwriting, sheetColor });
    closeModal('newNotePageModal');
}

function createNotePageWith(title, folder, opts) {
    const notes = getNotesData();
    const o = opts || {};
    const validPaper = (window.NotesStationery && window.NotesStationery.PAPER_MAP && window.NotesStationery.PAPER_MAP[o.paperStyle])
        ? o.paperStyle
        : (o.paperStyle === 'seyes' ? 'seyes' : 'blank');
    const page = {
        id: Date.now(),
        title: title,
        content: o.content || '',
        folder: folder,
        tags: '',
        paperStyle: validPaper,
        sheetColor: o.sheetColor || null,
        handwriting: !!o.handwriting,
        penStyle: o.penStyle || 'gel',
        penNib: o.penNib || 'medium',
        inkColor: o.inkColor || '#22305a',
        elements: Array.isArray(o.elements) ? o.elements : [],
        drawStrokes: Array.isArray(o.drawStrokes) ? o.drawStrokes : [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    if (window.NotesStationery && typeof window.NotesStationery.isNotebookPaper === 'function' && window.NotesStationery.isNotebookPaper(validPaper)) {
        if (typeof window.NotesStationery.initFreshNotebook === 'function') {
            window.NotesStationery.initFreshNotebook(page, o.initialPages || 6);
        }
    }
    notes.pages.unshift(page);
    currentNoteId = page.id;
    notes.activePageId = page.id;
    logActivity("Notes", `Nouvelle page créée dans ${folder} : ${page.title}`);
    saveToStorage();
    renderNotesSidebar();
    openNotePage(page.id);
}

function createNoteFolder() {
    renderNotesSidebar();
}

function renderNotesSidebar() {
    const notes = getNotesData();
    const tree = document.getElementById('notesPagesTree');
    const countEl = document.getElementById('notesCount');
    if (!tree) return;

    const searchTerm = (document.getElementById('notesSearchInput')?.value || '').toLowerCase();
    let pages = notes.pages || [];

    if (searchTerm) {
        pages = pages.filter(p =>
            (p.title && p.title.toLowerCase().includes(searchTerm)) ||
            (p.tags && p.tags.toLowerCase().includes(searchTerm))
        );
    }

    if (countEl) countEl.innerText = `${(notes.pages || []).length} pages`;

    tree.innerHTML = '';

    // Les 4 dossiers fixes sont TOUJOURS présents
    const folders = FIXED_NOTE_FOLDERS;
    folders.forEach(folder => {
        const folderPages = pages.filter(p => p.folder === folder);
        if (searchTerm && folderPages.length === 0) return;

        const folderDiv = document.createElement('div');
        folderDiv.style.cssText = 'margin-bottom:8px;';

        const header = document.createElement('div');
        header.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:6px 10px; cursor:pointer; border-radius:6px; background:#121212; border:1px solid #2a2a2a; transition:background 0.15s;';
        header.innerHTML = `
                    <span style="font-size:0.8rem; font-weight:700; color:var(--bugatti-cyan);">${escapeHtml(folder)}</span>
                    <span style="font-size:0.7rem; color:var(--text-muted); background:rgba(255,255,255,0.06); padding:1px 6px; border-radius:10px;">${folderPages.length}</span>
                `;
        folderDiv.appendChild(header);

        const pagesContainer = document.createElement('div');
        pagesContainer.style.cssText = 'display:flex; flex-direction:column; gap:3px; margin-top:4px; padding-left:6px;';

        header.onclick = () => {
            pagesContainer.style.display = pagesContainer.style.display === 'none' ? 'flex' : 'none';
        };

        if (folderPages.length === 0) {
            // Si rien dans ce dossier : afficher le bouton "+ Nouvelle page"
            const emptyBtn = document.createElement('button');
            emptyBtn.className = 'btn btn-sm';
            emptyBtn.style.cssText = 'width:100%; font-size:0.74rem; padding:6px 8px; margin-top:2px; background:rgba(0,102,255,0.08); border:1px dashed rgba(0,102,255,0.4); color:var(--bugatti-cyan); border-radius:4px; cursor:pointer; text-align:left; display:flex; align-items:center; gap:6px; transition:all 0.15s;';
            emptyBtn.innerHTML = '<span>+ Nouvelle page</span>';
            emptyBtn.onmouseenter = () => { emptyBtn.style.background = 'rgba(0,102,255,0.18)'; };
            emptyBtn.onmouseleave = () => { emptyBtn.style.background = 'rgba(0,102,255,0.08)'; };
            emptyBtn.onclick = (e) => {
                e.stopPropagation();
                openCreateNoteModal(folder);
            };
            pagesContainer.appendChild(emptyBtn);
        } else {
            folderPages.forEach(p => {
                pagesContainer.appendChild(createPageItem(p));
            });
            const addMoreBtn = document.createElement('button');
            addMoreBtn.style.cssText = 'font-size:0.72rem; color:var(--text-muted); padding:4px 8px; text-align:left; width:100%; border-radius:4px; margin-top:2px; background:transparent; border:none; cursor:pointer; display:flex; align-items:center; gap:4px; transition:color 0.15s;';
            addMoreBtn.innerHTML = '<span>+ Nouvelle page</span>';
            addMoreBtn.onmouseenter = () => { addMoreBtn.style.color = 'var(--bugatti-cyan)'; };
            addMoreBtn.onmouseleave = () => { addMoreBtn.style.color = 'var(--text-muted)'; };
            addMoreBtn.onclick = (e) => {
                e.stopPropagation();
                openCreateNoteModal(folder);
            };
            pagesContainer.appendChild(addMoreBtn);
        }

        folderDiv.appendChild(pagesContainer);
        tree.appendChild(folderDiv);
    });

    // Si des pages orphelines sans dossier existaient auparavant, les rattacher à Notes
    const unfoldered = pages.filter(p => !p.folder || !folders.includes(p.folder));
    if (unfoldered.length > 0) {
        unfoldered.forEach(p => {
            p.folder = '📝 Notes';
        });
        renderNotesSidebar();
        return;
    }
}

function createPageItem(page) {
    const item = document.createElement('div');
    const isActive = currentNoteId === page.id;
    item.style.cssText = `padding:6px 10px; border-radius:4px; cursor:pointer; font-size:0.8rem; color:${isActive ? '#fff' : 'var(--silver-metal)'}; background:${isActive ? 'rgba(0,102,255,0.25)' : 'transparent'}; border:1px solid ${isActive ? 'var(--bugatti-blue)' : 'transparent'}; transition:all 0.15s; display:flex; justify-content:space-between; align-items:center;`;
    item.onmouseenter = () => { if (!isActive) item.style.background = 'rgba(255,255,255,0.03)'; };
    item.onmouseleave = () => { if (!isActive) item.style.background = 'transparent'; };
    const pInfo = (page.paperStyle && page.paperStyle !== 'blank' && window.NotesStationery && typeof window.NotesStationery.getPaperInfo === 'function')
        ? window.NotesStationery.getPaperInfo(page.paperStyle)
        : null;
    const paperIco = pInfo ? `<span title="${escapeHtml(pInfo.name)}">${pInfo.icon}</span>` : (page.paperStyle === 'seyes' ? '<span title="Feuille à carreaux">▦</span>' : '');
    const metaBadges = `${paperIco}${page.handwriting ? '<span title="Écriture manuscrite">✒️</span>' : ''}`;
    item.innerHTML = `
                <span onclick="openNotePage(${page.id})" style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(page.title || 'Sans titre')}</span>
                ${metaBadges ? `<span class="note-page-meta-icons">${metaBadges}</span>` : ''}
                <span style="font-size:0.65rem; color:var(--text-muted);">${page.updatedAt ? page.updatedAt.slice(5, 10) : ''}</span>
                <button type="button" class="note-page-dl-btn" onclick="event.stopPropagation(); window.NotesExport && window.NotesExport.openModal(${page.id})" title="Télécharger « ${escapeHtml(page.title || 'Sans titre')} » (PDF, PNG, Word, HTML, Markdown, Texte…)">⬇</button>
            `;
    return item;
}

function openNotePage(pageId) {
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === pageId);
    if (!page) return;

    currentNoteId = pageId;
    notes.activePageId = pageId;

    const paperStage = document.getElementById('notePaperStage');
    if (paperStage) paperStage.style.display = 'flex';
    document.getElementById('noteEditor').style.display = 'block';
    document.getElementById('noteEditorPlaceholder').style.display = 'none';
    const noteHdr = document.getElementById('notePageHeader');
    if (noteHdr) noteHdr.style.display = 'flex';
    const noteRib = document.getElementById('notesUnifiedRibbon');
    if (noteRib) noteRib.classList.add('has-open-page');

    document.getElementById('notePageTitle').value = page.title || '';
    document.getElementById('noteEditor').innerHTML = page.content || '';
    document.getElementById('notePageTags').value = page.tags || '';
    document.getElementById('notePageDate').innerText = `Créé: ${page.createdAt ? page.createdAt.slice(0, 10) : '---'} | Modifié: ${page.updatedAt ? page.updatedAt.slice(0, 16).replace('T', ' ') : '---'}`;

    updateFolderSelect();
    const noteFolderSel = document.getElementById('notePageFolder');
    if (noteFolderSel && (!noteFolderSel.value || (!noteFolderSel.value.startsWith('cat::') && !noteFolderSel.value.startsWith('sf::')))) {
        noteFolderSel.value = page.folder || '📋 Projets';
    }
    if (window.NotesStationery && typeof window.NotesStationery.onOpenPage === 'function') {
        window.NotesStationery.onOpenPage(page);
    } else {
        applyNotePaperAndHandwritingUi(page);
    }

    renderNotesSidebar();
}

function updateFolderSelect() {
    const sel = document.getElementById('notePageFolder');
    if (!sel) return;
    sel.innerHTML = '';
    FIXED_NOTE_FOLDERS.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f;
        opt.innerText = f;
        sel.appendChild(opt);
    });
}

function updateNoteTitle() {
    if (!currentNoteId) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (page) {
        page.title = document.getElementById('notePageTitle').value;
        page.updatedAt = new Date().toISOString();
        scheduleAutoSave();
        renderNotesSidebar();
        if (window.NotesStationery && typeof window.NotesStationery.refreshNotebookCoverTitle === 'function') {
            window.NotesStationery.refreshNotebookCoverTitle(page);
        }
    }
}

function updateNoteFolder() {
    if (!currentNoteId) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (page) {
        page.folder = document.getElementById('notePageFolder').value;
        page.updatedAt = new Date().toISOString();
        saveToStorage();
        renderNotesSidebar();
    }
}

function updateNoteTags() {
    if (!currentNoteId) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (page) {
        page.tags = document.getElementById('notePageTags').value;
        scheduleAutoSave();
    }
}

function autoSaveNote() {
    if (!currentNoteId) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    if (page) {
        page.content = document.getElementById('noteEditor').innerHTML;
        if (window.NotesStationery && typeof window.NotesStationery.syncActiveNotebookSubpage === 'function') {
            window.NotesStationery.syncActiveNotebookSubpage(page);
        }
        page.updatedAt = new Date().toISOString();
        scheduleAutoSave();
        if (window.NotesStationery && typeof window.NotesStationery.updateDocStatusBar === 'function') {
            window.NotesStationery.updateDocStatusBar();
        }
    }
}

function scheduleAutoSave() {
    if (noteAutoSaveTimer) clearTimeout(noteAutoSaveTimer);
    noteAutoSaveTimer = setTimeout(() => {
        saveToStorage();
    }, 800);
}

function deleteCurrentNote() {
    if (!currentNoteId) return;
    if (!confirm("Supprimer cette page définitivement ?")) return;
    const notes = getNotesData();
    const page = notes.pages.find(p => p.id === currentNoteId);
    const title = page ? page.title : 'Page';
    notes.pages = notes.pages.filter(p => p.id !== currentNoteId);
    currentNoteId = null;
    notes.activePageId = null;

    const paperStage = document.getElementById('notePaperStage');
    if (paperStage) paperStage.style.display = 'none';
    document.getElementById('noteEditor').style.display = 'none';
    const noteHdr = document.getElementById('notePageHeader');
    if (noteHdr) noteHdr.style.display = 'none';
    const noteRib = document.getElementById('notesUnifiedRibbon');
    if (noteRib) noteRib.classList.remove('has-open-page');
    document.getElementById('noteEditorPlaceholder').style.display = 'flex';
    if (window.NotesStationery && typeof window.NotesStationery.onClosePage === 'function') {
        window.NotesStationery.onClosePage();
    } else {
        applyNotePaperAndHandwritingUi(null);
    }

    logActivity("Notes", `Page supprimée : ${title}`);
    saveToStorage();
    renderNotesSidebar();
}

function noteExecCmd(cmd, val) {
    document.execCommand(cmd, false, val || null);
    document.getElementById('noteEditor').focus();
}

function noteInsertHeading(tag) {
    document.execCommand('formatBlock', false, tag);
    document.getElementById('noteEditor').focus();
}

function noteInsertHR() {
    document.execCommand('insertHTML', false, '<hr style="border:none; border-top:1px solid var(--border-subtle); margin:16px 0;">');
}

function noteInsertTable() {
    const html = `<table style="width:100%; border-collapse:collapse; margin:12px 0; border:1px solid var(--border-subtle);">
                <tr><th style="border:1px solid var(--border-subtle); padding:8px; background:rgba(0,102,255,0.1); color:var(--bugatti-cyan);">Col 1</th><th style="border:1px solid var(--border-subtle); padding:8px; background:rgba(0,102,255,0.1); color:var(--bugatti-cyan);">Col 2</th><th style="border:1px solid var(--border-subtle); padding:8px; background:rgba(0,102,255,0.1); color:var(--bugatti-cyan);">Col 3</th></tr>
                <tr><td style="border:1px solid var(--border-subtle); padding:8px;">...</td><td style="border:1px solid var(--border-subtle); padding:8px;">...</td><td style="border:1px solid var(--border-subtle); padding:8px;">...</td></tr>
                <tr><td style="border:1px solid var(--border-subtle); padding:8px;">...</td><td style="border:1px solid var(--border-subtle); padding:8px;">...</td><td style="border:1px solid var(--border-subtle); padding:8px;">...</td></tr>
            </table><p></p>`;
    document.execCommand('insertHTML', false, html);
}

function noteInsertChecklist() {
    const html = `<div style="margin:10px 0; display:flex; flex-direction:column; gap:6px;">
                <label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" style="accent-color:var(--status-success); width:18px; height:18px;"> <span>Tâche 1</span></label>
                <label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" style="accent-color:var(--status-success); width:18px; height:18px;"> <span>Tâche 2</span></label>
                <label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" style="accent-color:var(--status-success); width:18px; height:18px;"> <span>Tâche 3</span></label>
            </div><p></p>`;
    document.execCommand('insertHTML', false, html);
}

function noteInsertCodeBlock() {
    const html = `<pre style="background:#0a0e17; border:1px solid var(--border-subtle); border-radius:8px; padding:14px; font-family:monospace; font-size:0.85rem; color:#38bdf8; overflow-x:auto; margin:12px 0;">// Votre code ici...</pre><p></p>`;
    document.execCommand('insertHTML', false, html);
}

function noteInsertCallout() {
    const html = `<div style="background:rgba(0,102,255,0.08); border-left:4px solid var(--bugatti-blue); border-radius:0 8px 8px 0; padding:14px 18px; margin:12px 0; color:var(--silver-metal); font-size:0.9rem;">
                💡 <strong>Note :</strong> Votre texte ici...
            </div><p></p>`;
    document.execCommand('insertHTML', false, html);
}

function exportAllNotes() {
    const notes = getNotesData();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `my_reality_notes_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchor.click();
    logActivity("Notes", "Export de toutes les notes");
}

// ==========================================
// 6b. JOURNAL DE GRATITUDE & AFFIRMATIONS (SPIRITUALITÉ)
// ==========================================
function addGratitudeEntry() {
    if (!appData.gratitudeJournal) appData.gratitudeJournal = [];
    const entry = {
        id: Date.now(),
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toTimeString().slice(0, 5),
        gratitudes: ['', '', ''],
        intention: ''
    };
    appData.gratitudeJournal.unshift(entry);
    logActivity("Spiritualité", "Nouvelle entrée de gratitude créée");
    saveToStorage();
    renderGratitudeJournal();
}

function renderGratitudeJournal() {
    const container = document.getElementById('gratitudeJournal');
    if (!container) return;
    const entries = appData.gratitudeJournal || [];
    container.innerHTML = '';

    if (entries.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); font-size:0.88rem; text-align:center; padding:20px;">Aucune entrée de gratitude. Ajoutez-en une pour commencer votre pratique.</p>';
        return;
    }

    entries.slice(0, 10).forEach((entry, idx) => {
        const div = document.createElement('div');
        div.style.cssText = 'background: rgba(10, 15, 25, 0.7); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 16px; transition: all 0.2s;';
        div.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <span style="font-size:0.82rem; font-weight:700; color:var(--bugatti-cyan);">🙏 ${entry.date} à ${entry.time}</span>
                        <button class="btn-icon" onclick="deleteGratitudeEntry(${idx})" title="Supprimer" style="color:var(--status-danger);">✕</button>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="color:var(--status-success); font-weight:700;">1.</span>
                            <input type="text" class="form-control" style="flex:1; font-size:0.85rem; padding:6px 10px;" value="${escapeHtml(entry.gratitudes[0] || '')}" onchange="updateGratitude(${idx}, 0, this.value)" placeholder="Je suis reconnaissant(e) pour...">
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="color:var(--status-success); font-weight:700;">2.</span>
                            <input type="text" class="form-control" style="flex:1; font-size:0.85rem; padding:6px 10px;" value="${escapeHtml(entry.gratitudes[1] || '')}" onchange="updateGratitude(${idx}, 1, this.value)" placeholder="Je suis reconnaissant(e) pour...">
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="color:var(--status-success); font-weight:700;">3.</span>
                            <input type="text" class="form-control" style="flex:1; font-size:0.85rem; padding:6px 10px;" value="${escapeHtml(entry.gratitudes[2] || '')}" onchange="updateGratitude(${idx}, 2, this.value)" placeholder="Je suis reconnaissant(e) pour...">
                        </div>
                        <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
                            <span style="color:#f59e0b; font-weight:700;">✨</span>
                            <input type="text" class="form-control" style="flex:1; font-size:0.85rem; padding:6px 10px; border-color:rgba(245,158,11,0.3);" value="${escapeHtml(entry.intention || '')}" onchange="updateGratitudeIntention(${idx}, this.value)" placeholder="Mon intention de manifestation du jour...">
                        </div>
                    </div>
                `;
        container.appendChild(div);
    });
}

function updateGratitude(entryIdx, gratIdx, val) {
    if (appData.gratitudeJournal && appData.gratitudeJournal[entryIdx]) {
        appData.gratitudeJournal[entryIdx].gratitudes[gratIdx] = val;
        saveToStorage();
    }
}

function updateGratitudeIntention(entryIdx, val) {
    if (appData.gratitudeJournal && appData.gratitudeJournal[entryIdx]) {
        appData.gratitudeJournal[entryIdx].intention = val;
        saveToStorage();
    }
}

function deleteGratitudeEntry(idx) {
    if (confirm("Supprimer cette entrée de gratitude ?")) {
        appData.gratitudeJournal.splice(idx, 1);
        logActivity("Spiritualité", "Entrée de gratitude supprimée");
        saveToStorage();
        renderGratitudeJournal();
    }
}

function addAffirmation() {
    const text = prompt("Entrez votre affirmation ou déclaration d'abondance :");
    if (!text || !text.trim()) return;
    if (!appData.affirmations) appData.affirmations = [];
    appData.affirmations.push({
        id: Date.now(),
        text: text.trim(),
        active: true,
        createdAt: new Date().toISOString().slice(0, 10)
    });
    logActivity("Spiritualité", `Nouvelle affirmation : ${text.trim()}`);
    saveToStorage();
    renderAffirmations();
}

function renderAffirmations() {
    const container = document.getElementById('affirmationsList');
    if (!container) return;
    const affs = appData.affirmations || [];
    container.innerHTML = '';

    if (affs.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); font-size:0.88rem; text-align:center; padding:20px;">Aucune affirmation. Ajoutez vos déclarations d\'abondance et de manifestation.</p>';
        return;
    }

    affs.forEach((aff, idx) => {
        const div = document.createElement('div');
        div.style.cssText = `background: ${aff.active ? 'linear-gradient(90deg, rgba(245,158,11,0.08) 0%, rgba(10,15,25,0.7) 100%)' : 'rgba(10,15,25,0.5)'}; border: 1px solid ${aff.active ? 'rgba(245,158,11,0.3)' : 'var(--border-subtle)'}; border-radius: var(--radius-md); padding: 14px 18px; display:flex; align-items:center; gap:14px; transition:all 0.2s; ${!aff.active ? 'opacity:0.5;' : ''}`;
        div.innerHTML = `
                    <span style="font-size:1.3rem;">${aff.active ? '⚡' : '○'}</span>
                    <div style="flex:1;">
                        <div style="font-size:0.95rem; font-weight:600; color:${aff.active ? '#fff' : 'var(--text-muted)'}; ${!aff.active ? 'text-decoration:line-through;' : ''}">"${escapeHtml(aff.text)}"</div>
                        <div style="font-size:0.72rem; color:var(--text-muted); margin-top:3px;">Ajoutée le ${aff.createdAt}</div>
                    </div>
                    <button class="btn-icon" onclick="toggleAffirmation(${idx})" title="${aff.active ? 'Désactiver' : 'Activer'}" style="font-size:0.8rem;">${aff.active ? '✓' : '↺'}</button>
                    <button class="btn-icon" onclick="deleteAffirmation(${idx})" title="Supprimer" style="color:var(--status-danger);">✕</button>
                `;
        container.appendChild(div);
    });
}

function toggleAffirmation(idx) {
    if (appData.affirmations && appData.affirmations[idx]) {
        appData.affirmations[idx].active = !appData.affirmations[idx].active;
        saveToStorage();
        renderAffirmations();
    }
}

function deleteAffirmation(idx) {
    if (confirm("Supprimer cette affirmation ?")) {
        appData.affirmations.splice(idx, 1);
        saveToStorage();
        renderAffirmations();
    }
}

// Legacy OKR stubs (pour compatibilité)
let sprintIntervals = {};
function renderOKRs() { }
function openNewOKRModal() { }
function saveNewOKR() { }
function deleteOKR() { }

// ==========================================
// 7. CHRONOMÈTRE POMODORO / DEEP WORK
// ==========================================
let timerInterval = null;
let timeRemaining = 25 * 60;
let isRunning = false;

function updateTimerDisplay() {
    const mins = Math.floor(timeRemaining / 60);
    const secs = timeRemaining % 60;
    document.getElementById('timeDisplay').innerText =
        `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function toggleTimer() {
    const btn = document.getElementById('btnTimerToggle');
    const status = document.getElementById('timerStatus');
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        btn.innerText = "▶ Démarrer";
        status.innerText = "En pause";
        logActivity("Focus", "Session Deep Work mise en pause");
    } else {
        isRunning = true;
        btn.innerText = "⏸ Pauser";
        status.innerText = "Focus intense en cours...";
        logActivity("Focus", "Session Deep Work démarrée");
        timerInterval = setInterval(() => {
            if (timeRemaining > 0) {
                timeRemaining--;
                mrSilentEmpireRecordSecond();
                updateTimerDisplay();
            } else {
                mrSilentEmpireFlushSeconds();
                clearInterval(timerInterval);
                isRunning = false;
                btn.innerText = "▶ Démarrer";
                status.innerText = "Session terminée !";
                logActivity("Focus", "Session Deep Work terminée avec succès !");
                alert("Session terminée ! Bravo pour ce bloc de Deep Work.");
            }
        }, 1000);
    }
}

function resetTimer(mins) {
    clearInterval(timerInterval);
    isRunning = false;
    timeRemaining = mins * 60;
    updateTimerDisplay();
    document.getElementById('btnTimerToggle').innerText = "▶ Démarrer";
    document.getElementById('timerStatus').innerText = "Session prête";
}

// ==========================================
// 8. ACTIVITÉ & HISTORIQUE PERMANENT SUR PC
// ==========================================
function renderActivityLogs() {
    const container = document.getElementById('activityFeedList');
    if (!container) return;

    const categoryFilter = document.getElementById('activityCategoryFilter').value;
    const searchKeyword = (document.getElementById('activitySearchInput').value || "").toLowerCase().trim();

    let logs = appData.activityLogs || [];

    if (categoryFilter !== 'all') {
        logs = logs.filter(l => l.category === categoryFilter);
    }

    if (searchKeyword) {
        logs = logs.filter(l =>
            (l.title && l.title.toLowerCase().includes(searchKeyword)) ||
            (l.details && l.details.toLowerCase().includes(searchKeyword))
        );
    }

    container.innerHTML = '';

    if (logs.length === 0) {
        container.innerHTML = `
                    <div style="text-align:center; padding:30px; color:var(--text-secondary); font-style:italic;">
                        Aucune activité enregistrée correspondant à ces filtres.
                    </div>
                `;
        return;
    }

    const catBadgeClass = {
        "Victoire": "badge-cat-victoire",
        "Habitude": "badge-cat-habitude",
        "Sprint": "badge-cat-sprint",
        "Projet": "badge-cat-projet",
        "Rituel": "badge-cat-rituel",
        "Audit": "badge-cat-audit",
        "Exécution": "badge-cat-victoire",
        "Focus": "badge-cat-sprint",
        "Système": "badge-cat-systeme"
    };

    // Limiter le rendu initial aux 200 entrées les plus récentes et construire le HTML en un seul bloc
    const maxLogs = 200;
    const visibleLogs = logs.slice(0, maxLogs);
    let logsHtml = visibleLogs.map(log => {
        const badgeCls = catBadgeClass[log.category] || "badge-cat-systeme";
        return `
                    <div class="activity-item">
                        <div style="display:flex; align-items:center; gap:12px; flex:1;">
                            <span class="activity-badge ${badgeCls}">${escapeHtml(log.category)}</span>
                            <div style="display:flex; flex-direction:column; gap:2px;">
                                <strong style="color:#ffffff; font-size:0.92rem;">${escapeHtml(log.title)}</strong>
                                ${log.details ? `<span style="color:var(--text-secondary); font-size:0.8rem;">${escapeHtml(log.details)}</span>` : ''}
                            </div>
                        </div>
                        <div style="text-align:right; font-size:0.75rem; color:var(--bugatti-cyan); font-variant-numeric:tabular-nums; white-space:nowrap;">
                            <div>${log.dateStr || ''}</div>
                            <div style="color:var(--text-muted);">${log.timeStr || ''}</div>
                        </div>
                    </div>
                `;
    }).join('');
    if (logs.length > maxLogs) {
        logsHtml += `<div style="text-align:center; padding:12px; color:var(--text-secondary); font-size:0.8rem;">Affichage des ${maxLogs} actions les plus récentes sur ${logs.length}.</div>`;
    }
    container.innerHTML = logsHtml;
}

function clearActivitySearch() {
    document.getElementById('activityCategoryFilter').value = 'all';
    document.getElementById('activitySearchInput').value = '';
    renderActivityLogs();
}

function populateArchiveDates() {
    const sel = document.getElementById('archiveDateSelect');
    if (!sel) return;
    sel.innerHTML = '';

    const dates = Object.keys(appData.history || {}).sort().reverse();

    if (dates.length === 0) {
        const opt = document.createElement('option');
        opt.value = "";
        opt.innerText = "Aucun jour archivé";
        sel.appendChild(opt);
        document.getElementById('archiveDayContent').innerHTML = "<p>Aucun historique de jour passé archivé pour le moment. Votre activité quotidienne sera archivée automatiquement chaque soir.</p>";
        return;
    }

    dates.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d;
        opt.innerText = `Journée du ${d}`;
        sel.appendChild(opt);
    });

    renderArchiveDayDetails();
}

function renderArchiveDayDetails() {
    const date = document.getElementById('archiveDateSelect').value;
    const container = document.getElementById('archiveDayContent');
    if (!date || !appData.history || !appData.history[date]) {
        container.innerHTML = "<p>Sélectionnez un jour pour voir les détails.</p>";
        return;
    }

    const dayData = appData.history[date];
    let vicHtml = '';
    if (dayData.victories && dayData.victories.length > 0) {
        vicHtml = dayData.victories.map((v, i) => `
                    <li style="margin-bottom:4px; color:${v.done ? '#34d399' : '#94a3b8'};">
                        ${v.done ? '✓' : '✗'} Victoire #${i + 1} : ${escapeHtml(v.text)}
                    </li>
                `).join('');
    } else {
        vicHtml = '<li>Aucune victoire archivée</li>';
    }

    let schedHtml = '';
    if (dayData.schedule && dayData.schedule.length > 0) {
        schedHtml = dayData.schedule.map(s => `
                    <li style="margin-bottom:4px;">
                        <strong>${escapeHtml(s.time)}</strong> — ${escapeHtml(s.title)} ${s.done ? '<span style="color:#34d399;">(Réalisé)</span>' : ''}
                    </li>
                `).join('');
    } else {
        schedHtml = '<li>Aucun créneau archivé</li>';
    }

    container.innerHTML = `
                <div style="background:rgba(8,13,23,0.6); padding:16px; border-radius:8px; border:1px solid var(--border-subtle); display:flex; flex-direction:column; gap:16px;">
                    <div>
                        <h4 style="color:var(--bugatti-cyan); margin-bottom:8px;">🏆 Les 3 Victoires du ${date}</h4>
                        <ul style="padding-left:20px;">${vicHtml}</ul>
                    </div>
                    <div>
                        <h4 style="color:var(--silver-metal); margin-bottom:8px;">⏰ Emploi du Temps Exécuté</h4>
                        <ul style="padding-left:20px;">${schedHtml}</ul>
                    </div>
                </div>
            `;
}

// ==========================================
// 9. GESTION PWA & INSTALLATION SUR PC
// ==========================================
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    window.deferredInstallPrompt = e;
    const installBtn = document.getElementById('btnInstallApp');
    if (installBtn) {
        installBtn.style.display = 'inline-flex';
        installBtn.innerText = "📲 Installer sur mon PC";
    }
});

function triggerAppInstall() {
    if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                logActivity("Système", "Application Life OS installée sur le PC via le navigateur");
            }
            deferredInstallPrompt = null;
            window.deferredInstallPrompt = null;
        });
    } else {
        // Si ouvert via file:// ou prompt non disponible, afficher la modale guidée
        document.getElementById('installModal').style.display = 'flex';
    }
}

// ==========================================
// 10. SYSTÈME DE RAPPEL & NOTIFICATIONS
// ==========================================
function checkReminderSchedule() {
    const bar = document.getElementById('reminderNotificationBar');
    if (!bar) return;
    if (!appData.settings.reminderEnabled) return;

    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const todayStr = now.toISOString().slice(0, 10);

    if (appData.tomorrowPrepared || appData.settings.lastReminderDismissedDate === todayStr) {
        bar.style.display = 'none';
        return;
    }

    const reminderParts = (appData.settings.reminderTime || "20:30").split(':');
    const remHour = parseInt(reminderParts[0], 10);
    const remMin = parseInt(reminderParts[1], 10);

    const isPastReminderTime = (currentHour > remHour) || (currentHour === remHour && currentMin >= remMin);

    if (isPastReminderTime) {
        bar.style.display = 'flex';
    } else {
        bar.style.display = 'none';
    }
}

function dismissReminder() {
    const todayStr = new Date().toISOString().slice(0, 10);
    appData.settings.lastReminderDismissedDate = todayStr;
    saveToStorage();
    const bar = document.getElementById('reminderNotificationBar');
    if (bar) bar.style.display = 'none';
}

function openSettingsModal() {
    document.getElementById('cfgReminderTime').value = appData.settings.reminderTime || "20:30";
    document.getElementById('cfgNotificationCheck').checked = ("Notification" in window && Notification.permission === "granted");
    document.getElementById('settingsModal').style.display = 'flex';
}

function saveSettings() {
    const time = document.getElementById('cfgReminderTime').value;
    if (!time) {
        alert("Veuillez choisir une heure valide.");
        return;
    }
    const parts = time.split(':');
    const hour = parseInt(parts[0], 10);
    if (hour < 16) {
        alert("L'heure de préparation du soir doit être choisie entre 16 h 00 et 00 h 00.");
        return;
    }

    appData.settings.reminderTime = time;

    if (document.getElementById('cfgNotificationCheck').checked) {
        if ("Notification" in window && Notification.permission !== "granted") {
            Notification.requestPermission();
        }
    }

    logActivity("Système", `Heure de rappel programmée à ${time}`);
    saveToStorage();
    closeModal('settingsModal');
    renderCockpit();
    alert(`✓ Heure de rappel programmée à ${time}.`);
}

// ==========================================
// GESTION DES MENUS SURVOL SIDEBAR (PARAMÈTRES & LOGICIEL)
// ==========================================
function bindSidebarFlyout(navId, flyoutId) {
    const navEl = document.getElementById(navId);
    const flyout = document.getElementById(flyoutId);
    if (!navEl || !flyout) return;

    navEl.addEventListener('mouseenter', () => {
        const rect = navEl.getBoundingClientRect();
        flyout.style.top = `${rect.top - 4}px`;
        flyout.style.left = `${rect.right + 2}px`;
        flyout.classList.add('visible');
    });

    navEl.addEventListener('mouseleave', (e) => {
        if (!e.relatedTarget || !flyout.contains(e.relatedTarget)) {
            flyout.classList.remove('visible');
        }
    });

    flyout.addEventListener('mouseleave', (e) => {
        if (!e.relatedTarget || !navEl.contains(e.relatedTarget)) {
            flyout.classList.remove('visible');
        }
    });
}

function initSettingsFlyout() {
    bindSidebarFlyout('fbNavSettings', 'fbSettingsFlyout');
    bindSidebarFlyout('fbNavLogiciel', 'fbLogicielFlyout');
}

// ==========================================
// LOGICIEL : CRM INTÉGRÉ (CONTACTS & PIPELINE)
// ==========================================
const CRM_STORAGE_KEY = 'my_reality_crm_v1';
let crmFilterStage = 'Tous';
let crmSearchQuery = '';

function loadCrmContacts() {
    try {
        const raw = localStorage.getItem(CRM_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) { }
    return [];
}

function saveCrmContacts(list) {
    try { localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(list || [])); } catch (e) { }
}

let mrSplashTimerA = null;
let mrSplashTimerB = null;
let mrSplashTimerC = null;

function enterModuleFullscreen(moduleLabel) {
    document.body.classList.add('mr-app-fullscreen');
    const nameEl = document.getElementById('mrFullscreenModuleName');
    if (nameEl) nameEl.textContent = moduleLabel || 'Espace My Reality';
    const bar = document.getElementById('mrFullscreenBar');
    if (bar) bar.setAttribute('aria-hidden', 'false');
}

function exitModuleFullscreen() {
    document.body.classList.remove('mr-app-fullscreen');
    const bar = document.getElementById('mrFullscreenBar');
    if (bar) bar.setAttribute('aria-hidden', 'true');
    switchTab('tab-agenda', true);
}

function syncMainBlockFsBtnState() {
    const btn = document.getElementById('mrMainBlockFsBtn');
    if (!btn) return;
    const todoOpen = (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen) || document.body.classList.contains('general-todo-open');
    const isFs = todoOpen
        ? document.body.classList.contains('mr-todo-fullscreen')
        : document.body.classList.contains('mr-block-fullscreen');
    btn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
    const label = isFs
        ? (todoOpen ? 'Réduire la To-Do Liste (Échap)' : 'Quitter le mode plein écran (Échap)')
        : (todoOpen ? 'Étirer la To-Do Liste en plein écran' : 'Étirer ce bloc en plein écran');
    btn.title = label;
    btn.setAttribute('aria-label', label);
}

function positionMainBlockFsBtn() {
    const btn = document.getElementById('mrMainBlockFsBtn');
    if (!btn) return;
    const todoOpen = (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen) || document.body.classList.contains('general-todo-open');
    if (todoOpen && document.body.classList.contains('mr-todo-fullscreen')) {
        btn.style.left = '0px';
        btn.style.top = '0px';
        syncMainBlockFsBtnState();
        return;
    }
    if (!todoOpen && document.body.classList.contains('mr-block-fullscreen')) {
        btn.style.left = '0px';
        btn.style.top = '0px';
        syncMainBlockFsBtnState();
        return;
    }
    const targetEl = todoOpen
        ? document.getElementById('fbGeneralTodoDrawer')
        : document.querySelector('main');
    if (!targetEl) return;
    const r = targetEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
        const cs = (!todoOpen && typeof window.getComputedStyle === 'function') ? window.getComputedStyle(targetEl) : null;
        const pLeft = cs ? (parseFloat(cs.paddingLeft) || 0) : 0;
        const pTop = cs ? (parseFloat(cs.paddingTop) || 0) : 0;
        btn.style.left = Math.round(r.left + pLeft) + 'px';
        btn.style.top = Math.round(r.top + pTop) + 'px';
    }
    syncMainBlockFsBtnState();
}

function setTodoDrawerFullscreen(enable) {
    const on = !!enable;
    document.body.classList.toggle('mr-todo-fullscreen', on);
    syncMainBlockFsBtnState();
    try { window.dispatchEvent(new Event('resize')); } catch (e) { }
    requestAnimationFrame(positionMainBlockFsBtn);
}

function setMainBlockFullscreen(enable) {
    const on = !!enable;
    document.body.classList.toggle('mr-block-fullscreen', on);
    syncMainBlockFsBtnState();
    try { window.dispatchEvent(new Event('resize')); } catch (e) { }
    requestAnimationFrame(positionMainBlockFsBtn);
}

function toggleMainBlockFullscreen() {
    const todoOpen = (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen) || document.body.classList.contains('general-todo-open');
    if (todoOpen) {
        setTodoDrawerFullscreen(!document.body.classList.contains('mr-todo-fullscreen'));
        return;
    }
    const isFs = document.body.classList.contains('mr-block-fullscreen');
    setMainBlockFullscreen(!isFs);
}

function toggleLeftSidebar(forceCollapsed) {
    const next = (typeof forceCollapsed === 'boolean')
        ? forceCollapsed
        : !document.body.classList.contains('sidebar-left-collapsed');
    document.body.classList.toggle('sidebar-left-collapsed', next);
    try { localStorage.setItem('mr_sidebar_left_collapsed', next ? '1' : '0'); } catch (e) { }

    if (next) {
        try {
            if (typeof closeSettingsFlyout === 'function') closeSettingsFlyout();
            if (typeof closeLogicielFlyout === 'function') closeLogicielFlyout();
        } catch (e) { }
    }

    const collapseBtn = document.getElementById('fbSidebarCollapseBtn');
    if (collapseBtn) {
        collapseBtn.setAttribute('aria-expanded', next ? 'false' : 'true');
    }

    const syncLayout = () => {
        try { positionMainBlockFsBtn(); } catch (e) { }
        try { window.dispatchEvent(new Event('resize')); } catch (e) { }
    };
    requestAnimationFrame(syncLayout);
    setTimeout(syncLayout, 140);
    setTimeout(syncLayout, 290);
}

(function initLeftSidebarCollapseState() {
    const restore = () => {
        try {
            if (localStorage.getItem('mr_sidebar_left_collapsed') === '1') {
                document.body.classList.add('sidebar-left-collapsed');
                const collapseBtn = document.getElementById('fbSidebarCollapseBtn');
                if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'false');
                requestAnimationFrame(() => {
                    try { positionMainBlockFsBtn(); } catch (e) { }
                });
            }
        } catch (e) { }
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', restore, { once: true });
    } else {
        restore();
    }
})();

document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && document.body.classList.contains('mr-todo-fullscreen')) {
        setTodoDrawerFullscreen(false);
        ev.stopImmediatePropagation();
        return;
    }
    if (ev.key === 'Escape' && document.body.classList.contains('mr-block-fullscreen')) {
        setMainBlockFullscreen(false);
    }
});

window.addEventListener('resize', positionMainBlockFsBtn);
window.addEventListener('DOMContentLoaded', function () {
    positionMainBlockFsBtn();
    setTimeout(positionMainBlockFsBtn, 250);
    const mainEl = document.querySelector('main');
    if (mainEl && typeof ResizeObserver === 'function') {
        new ResizeObserver(positionMainBlockFsBtn).observe(mainEl);
    }
    const todoDrawerEl = document.getElementById('fbGeneralTodoDrawer');
    if (todoDrawerEl && typeof ResizeObserver === 'function') {
        new ResizeObserver(positionMainBlockFsBtn).observe(todoDrawerEl);
    }
});
setTimeout(positionMainBlockFsBtn, 80);

function launchSidebarProduct(moduleLabel, openActionFn) {
    const flyout = document.getElementById('fbLogicielFlyout');
    if (flyout) flyout.classList.remove('visible');

    if (mrSplashTimerA) { clearTimeout(mrSplashTimerA); mrSplashTimerA = null; }
    if (mrSplashTimerB) { clearTimeout(mrSplashTimerB); mrSplashTimerB = null; }
    if (mrSplashTimerC) { clearTimeout(mrSplashTimerC); mrSplashTimerC = null; }

    const splash = document.getElementById('mrLaunchSplash');
    const labelEl = document.getElementById('mrSplashTargetLabel');
    const fillEl = document.getElementById('mrSplashBarFill');

    if (!splash) {
        enterModuleFullscreen(moduleLabel);
        if (typeof openActionFn === 'function') openActionFn();
        return;
    }

    if (labelEl) labelEl.textContent = `Ouverture de ${moduleLabel || 'votre espace'}…`;
    splash.classList.add('is-mounted');
    splash.setAttribute('aria-hidden', 'false');

    if (fillEl) {
        fillEl.classList.remove('is-running');
        void fillEl.offsetWidth;
        fillEl.classList.add('is-running');
    }

    // Force paint then fade splash in
    requestAnimationFrame(() => {
        splash.classList.add('is-visible');
    });

    // Silently switch view & activate full-screen behind the opaque splash
    mrSplashTimerA = setTimeout(() => {
        enterModuleFullscreen(moduleLabel);
        try {
            if (typeof openActionFn === 'function') openActionFn();
        } catch (e) { }
    }, 180);

    // End 1-second My Reality logo loader and reveal full-screen target
    mrSplashTimerB = setTimeout(() => {
        splash.classList.remove('is-visible');
        splash.setAttribute('aria-hidden', 'true');
        mrSplashTimerC = setTimeout(() => {
            splash.classList.remove('is-mounted');
            if (fillEl) fillEl.classList.remove('is-running');
        }, 280);
    }, 1000);
}

document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && !gcalGeneralTodoEditingId) {
        if (window.TodoKanbanPro && typeof window.TodoKanbanPro.isEditingDetail === 'function' && window.TodoKanbanPro.isEditingDetail()) {
            window.TodoKanbanPro.closeDetail();
            window.TodoKanbanPro.cancelCreate();
            return;
        }
        const anyModal = document.querySelector('.modal-overlay.active, .modal-overlay[style*="flex"]');
        if (!anyModal) {
            closeCalendarGeneralTodo();
            return;
        }
    }
    if (ev.key === 'Escape' && typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen) {
        const anyModal = document.querySelector('.modal-overlay.active, .modal-overlay[style*="flex"]');
        if (!anyModal) {
            closeAiServicesDrawer();
            return;
        }
    }
    if (ev.key === 'Escape' && document.body.classList.contains('mr-app-fullscreen')) {
        const crmOverlay = document.querySelector('#gcrmOverlayLayer .gcrm-overlay');
        if (crmOverlay && window.MyRealityCRM && typeof window.MyRealityCRM.closeOverlays === 'function') {
            window.MyRealityCRM.closeOverlays();
            return;
        }
        const anyModal = document.querySelector('.modal-overlay.active, .modal-overlay[style*="flex"]');
        if (!anyModal) {
            exitModuleFullscreen();
        }
    }
});

function openCrmPage() {
    const flyout = document.getElementById('fbLogicielFlyout');
    if (flyout) flyout.classList.remove('visible');
    switchTab('tab-crm', true);
}

function openExpensesPage() {
    switchTab('tab-expenses', true);
}

function openSessionsPage() {
    switchTab('tab-sessions', true);
}

function crmEscape(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function crmAddContact() {
    const name = (document.getElementById('crmNewName')?.value || '').trim();
    if (!name) {
        if (typeof showToast === 'function') showToast('Indique au moins le nom du contact.', 'info');
        return;
    }
    const company = (document.getElementById('crmNewCompany')?.value || '').trim();
    const stage = document.getElementById('crmNewStage')?.value || 'Prospect';
    const value = parseFloat(document.getElementById('crmNewValue')?.value || '0') || 0;
    const contact = (document.getElementById('crmNewContact')?.value || '').trim();
    const nextStep = (document.getElementById('crmNewNext')?.value || '').trim();
    const list = loadCrmContacts();
    list.unshift({
        id: 'crm_' + Date.now(),
        name, company, stage, value, contact, nextStep,
        createdAt: new Date().toISOString()
    });
    saveCrmContacts(list);
    renderCrmPage();
    if (typeof showToast === 'function') showToast(`✓ Contact « ${name} » ajouté au CRM.`, 'success');
}

function crmUpdateStage(id, nextStage) {
    const list = loadCrmContacts();
    const item = list.find(x => x.id === id);
    if (!item) return;
    item.stage = nextStage;
    saveCrmContacts(list);
    renderCrmPage();
}

function crmDeleteContact(id) {
    const list = loadCrmContacts().filter(x => x.id !== id);
    saveCrmContacts(list);
    renderCrmPage();
}

function crmScheduleFollowup(id) {
    const list = loadCrmContacts();
    const item = list.find(x => x.id === id);
    if (!item) return;
    const today = (appData && appData.currentDate) || new Date().toISOString().slice(0, 10);
    const block = {
        id: Date.now() + 7,
        time: '14h00 - 14h30',
        title: `💼 CRM Relance : ${item.name}${item.company ? ' (' + item.company + ')' : ''}`,
        desc: item.nextStep || item.contact || 'Suivi contact CRM',
        done: false
    };
    const dayData = typeof getDayData === 'function' ? getDayData(today) : null;
    if (dayData) {
        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(block);
    }
    if (appData) {
        if (!Array.isArray(appData.schedule)) appData.schedule = [];
        appData.schedule.push(block);
    }
    if (typeof saveToStorage === 'function') saveToStorage();
    if (typeof renderRealityAgenda === 'function') renderRealityAgenda();
    if (typeof renderCockpit === 'function') renderCockpit();
    if (typeof showToast === 'function') showToast(`📅 Relance planifiée aujourd'hui dans l'Agenda pour ${item.name}.`, 'success');
}

function crmSetFilter(stage) {
    crmFilterStage = stage;
    renderCrmPage();
}

function crmSetSearch(val) {
    crmSearchQuery = String(val || '');
    renderCrmPage();
}

function renderCrmPage() {
    if (window.MyRealityCRM && typeof window.MyRealityCRM.render === 'function') {
        window.MyRealityCRM.render();
        return;
    }
    const host = document.getElementById('crmMount');
    if (!host) return;
    const all = loadCrmContacts();
    const stages = ['Tous', 'Prospect', 'Contacté', 'Proposition', 'Client', 'Perdu'];
    const stageClass = {
        'Prospect': 'st-prospect',
        'Contacté': 'st-contacte',
        'Proposition': 'st-proposition',
        'Client': 'st-client',
        'Perdu': 'st-perdu'
    };

    const q = crmSearchQuery.trim().toLowerCase();
    const filtered = all.filter(c => {
        if (crmFilterStage !== 'Tous' && c.stage !== crmFilterStage) return false;
        if (!q) return true;
        return (c.name + ' ' + c.company + ' ' + c.contact + ' ' + c.nextStep).toLowerCase().includes(q);
    });

    const activePipe = all.filter(c => c.stage !== 'Perdu' && c.stage !== 'Client').reduce((s, c) => s + (Number(c.value) || 0), 0);
    const wonTotal = all.filter(c => c.stage === 'Client').reduce((s, c) => s + (Number(c.value) || 0), 0);
    const clientsCount = all.filter(c => c.stage === 'Client').length;

    const rowsHtml = filtered.length
        ? filtered.map(c => `
                    <div class="crm-row">
                        <div>
                            <strong style="color:#f8fafc;">${crmEscape(c.name)}</strong>
                            ${c.company ? `<div style="font-size:0.72rem;color:#94a3b8;">${crmEscape(c.company)}</div>` : ''}
                        </div>
                        <div style="color:#cbd5e1;font-size:0.76rem;">${crmEscape(c.contact || '—')}</div>
                        <div>
                            <select class="dp-input" style="padding:4px 6px;font-size:0.74rem;" onchange="crmUpdateStage('${crmEscape(c.id)}', this.value)">
                                ${stages.slice(1).map(st => `<option value="${st}" ${c.stage === st ? 'selected' : ''}>${st}</option>`).join('')}
                            </select>
                        </div>
                        <div style="font-weight:700;color:#6ee7b7;">${(Number(c.value) || 0).toLocaleString('fr-FR')} €</div>
                        <div style="font-size:0.76rem;color:#cbd5e1;">${crmEscape(c.nextStep || '—')}</div>
                        <div style="display:flex;gap:6px;">
                            <button type="button" class="dp-back-btn" style="padding:4px 8px;font-size:0.72rem;" onclick="crmScheduleFollowup('${crmEscape(c.id)}')" title="Planifier une relance dans l'Agenda">📅</button>
                            <button type="button" class="dp-del-btn" onclick="crmDeleteContact('${crmEscape(c.id)}')" title="Supprimer">✕</button>
                        </div>
                    </div>
                `).join('')
        : `<div class="dp-empty" style="padding:24px;text-align:center;">Aucun contact pour l’instant. Ajoute ton premier prospect ou client ci-dessus.</div>`;

    host.innerHTML = `
                <div class="crm-shell">
                    <div class="crm-topbar">
                        <div>
                            <h2 class="dp-title">💼 CRM · Gestion Contacts & Pipeline</h2>
                            <p class="dp-sub">Centralise tes prospects, clients, montants et relances directement reliés à ton Agenda.</p>
                        </div>
                    </div>

                    <div class="crm-kpis">
                        <div class="crm-kpi-card"><span>Total contacts</span><strong>${all.length}</strong></div>
                        <div class="crm-kpi-card"><span>Pipeline en cours</span><strong style="color:#93c5fd;">${activePipe.toLocaleString('fr-FR')} €</strong></div>
                        <div class="crm-kpi-card"><span>Clients signés</span><strong style="color:#6ee7b7;">${clientsCount}</strong></div>
                        <div class="crm-kpi-card"><span>Chiffre signé</span><strong style="color:#fcd34d;">${wonTotal.toLocaleString('fr-FR')} €</strong></div>
                    </div>

                    <div class="crm-form-card">
                        <input id="crmNewName" class="dp-input" placeholder="Nom & Prénom *">
                        <input id="crmNewCompany" class="dp-input" placeholder="Entreprise / Projet">
                        <input id="crmNewContact" class="dp-input" placeholder="Email ou Téléphone">
                        <input id="crmNewValue" type="number" min="0" step="50" class="dp-input" placeholder="Montant estimé (€)">
                        <select id="crmNewStage" class="dp-input">
                            <option value="Prospect">Prospect</option>
                            <option value="Contacté">Contacté</option>
                            <option value="Proposition">Proposition</option>
                            <option value="Client">Client</option>
                            <option value="Perdu">Perdu</option>
                        </select>
                        <input id="crmNewNext" class="dp-input" style="grid-column: span 2;" placeholder="Prochaine action / note de suivi…">
                        <button type="button" class="dp-btn" onclick="crmAddContact()">+ Ajouter au CRM</button>
                    </div>

                    <div class="crm-toolbar">
                        <div class="crm-pills">
                            ${stages.map(st => `<button type="button" class="crm-pill ${crmFilterStage === st ? 'is-active' : ''}" onclick="crmSetFilter('${st}')">${st}</button>`).join('')}
                        </div>
                        <input type="text" class="dp-input" style="max-width:260px;" value="${crmEscape(crmSearchQuery)}"
                            oninput="crmSetSearch(this.value)" placeholder="Rechercher un contact…">
                    </div>

                    <div class="crm-table-wrap">
                        <div class="crm-row is-head">
                            <span>Contact / Entreprise</span>
                            <span>Coordonnées</span>
                            <span>Statut</span>
                            <span>Montant</span>
                            <span>Prochaine action</span>
                            <span>Actions</span>
                        </div>
                        ${rowsHtml}
                    </div>
                </div>
            `;
}

// ==========================================================================
// GESTION DU CURSEUR PRO SUR MESURE (BUGATTI CHIRON LUXURY HUD)
// ==========================================================================
function initProCursor() {
    // Curseur de souris normal standard restauré
    const dot = document.getElementById('proCursorDot');
    const ring = document.getElementById('proCursorRing');
    if (dot) dot.style.display = 'none';
    if (ring) ring.style.display = 'none';
    document.documentElement.classList.remove('pro-cursor-active');
}

function showToast(message, type = 'info') {
    if (typeof document === 'undefined' || !document.body) return;
    let host = document.getElementById('chironToastHost');
    if (!host) {
        host = document.createElement('div');
        host.id = 'chironToastHost';
        host.style.cssText = 'position:fixed;bottom:22px;right:24px;z-index:99999;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:360px;';
        document.body.appendChild(host);
    }
    const toast = document.createElement('div');
    const borderCol = type === 'success' ? 'rgba(129,201,149,0.55)' : type === 'error' ? 'rgba(248,113,113,0.6)' : 'rgba(138,180,248,0.5)';
    toast.style.cssText = `background:#1e1f22;color:#f1f3f4;border:1px solid ${borderCol};border-radius:10px;padding:10px 16px;font-size:0.84rem;font-weight:500;box-shadow:0 8px 24px rgba(0,0,0,0.55);pointer-events:auto;transition:opacity 0.25s ease,transform 0.25s ease;`;
    toast.innerText = String(message || '');
    host.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(6px)';
        setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 260);
    }, 3000);
}

// ==========================================
// PARAMÈTRES DU PROJET (PAGE COMPLÈTE STYLE CONSOLE DARK)
// ==========================================
let activeProjectSettingsTab = 'general';
let activeProjectSettingsAppIdx = 0;
let editingProjectSettingsField = null; // 'projectName' | 'envType' | 'appNickname' | 'addApp'

const PROJECT_SETTINGS_TABS = [
    { id: 'general', label: 'Général' },
    { id: 'ntfy', label: '📱 Notifications (ntfy)' },
    { id: 'ai', label: 'Mathias (IA)' },
    { id: 'account', label: 'Compte My Reality' },
    { id: 'privacy', label: 'Confidentialité des données' }
];

let activeAiServicesTab = 'software';

const AI_SERVICES_TABS = [
    { id: 'software', label: 'Outils' },
    { id: 'integrations', label: "Intégration d'IA" },
    { id: 'alerts', label: 'Alertes' }
];

function getProjectSettingsData() {
    if (!appData.projectSettings) {
        appData.projectSettings = {
            projectName: 'My Reality',
            projectId: 'my-reality-5344d',
            projectNumber: '958678660527',
            environmentType: 'Non spécifié',
            apps: [
                {
                    nickname: 'My Reality',
                    platform: 'Application Web',
                    appId: '1:958678660527:web:1eaaf192797ad4f3b9eb5a'
                }
            ],
            integrations: {
                forestChronoSync: true,
                soulAndMind: true,
                mediaStorage: true,
                netlifyReady: true
            },
            privacy: {
                localOnlyStorage: true,
                confirmDeletes: true,
                telemetryDisabled: true
            },
            alerts: {
                eveAgendaAlerts: true,
                forestBloomAlert: true,
                eveningRitualAlert: true
            }
        };
    }
    if (!Array.isArray(appData.projectSettings.apps) || appData.projectSettings.apps.length === 0) {
        appData.projectSettings.apps = [{
            nickname: 'My Reality',
            platform: 'Application Web',
            appId: '1:958678660527:web:1eaaf192797ad4f3b9eb5a'
        }];
    }
    if (!appData.projectSettings.integrations) {
        appData.projectSettings.integrations = { forestChronoSync: true, soulAndMind: true, mediaStorage: true, netlifyReady: true };
    } else if (typeof appData.projectSettings.integrations.soulAndMind === 'undefined') {
        appData.projectSettings.integrations.soulAndMind = true;
    }
    if (!appData.projectSettings.privacy) {
        appData.projectSettings.privacy = { localOnlyStorage: true, confirmDeletes: true, telemetryDisabled: true };
    }
    if (!appData.projectSettings.alerts) {
        appData.projectSettings.alerts = { eveAgendaAlerts: true, forestBloomAlert: true, eveningRitualAlert: true };
    }
    return appData.projectSettings;
}

function openProjectSettingsPage(sectionId) {
    const validIds = PROJECT_SETTINGS_TABS.map(t => t.id);
    activeProjectSettingsTab = validIds.includes(sectionId) ? sectionId : 'general';
    editingProjectSettingsField = null;
    const flyout = document.getElementById('fbSettingsFlyout');
    if (flyout && flyout.classList) flyout.classList.remove('visible');
    switchTab('tab-settings', true);
}

function switchProjectSettingsTab(sectionId) {
    activeProjectSettingsTab = sectionId;
    editingProjectSettingsField = null;
    renderProjectSettingsPage();
}

let aiServicesDrawerOpen = false;

function syncAiServicesNavState() {
    const navEl = document.getElementById('fbNavAiServices');
    if (!navEl) return;
    navEl.classList.toggle('is-outils-open', !!aiServicesDrawerOpen);
    navEl.setAttribute('aria-expanded', aiServicesDrawerOpen ? 'true' : 'false');
}

function openAiServicesPage(sectionId) {
    const validIds = AI_SERVICES_TABS.map(t => t.id);
    activeAiServicesTab = validIds.includes(sectionId) ? sectionId : 'software';
    openPsAlertMenuKey = null;

    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && typeof closeCalendarGeneralTodo === 'function') {
        closeCalendarGeneralTodo();
    }
    if (typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen && typeof closeGalleryDrawer === 'function') {
        closeGalleryDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen && typeof closeAnalyticsDrawer === 'function') {
        closeAnalyticsDrawer();
    }
    if (typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen && typeof closeProgramsDrawer === 'function') {
        closeProgramsDrawer();
    }

    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }

    const drawer = document.getElementById('tab-ai-services');
    if (!drawer) return;

    drawer.classList.add('is-outils-drawer');
    renderAiServicesPage();
    aiServicesDrawerOpen = true;
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!aiServicesDrawerOpen) return;
        drawer.classList.add('is-open');
    });
    syncAiServicesNavState();
}

function closeAiServicesDrawer() {
    const drawer = document.getElementById('tab-ai-services');
    aiServicesDrawerOpen = false;
    openPsAlertMenuKey = null;
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncAiServicesNavState();
}

function toggleAiServicesDrawer(sectionId) {
    if (aiServicesDrawerOpen) {
        closeAiServicesDrawer();
    } else {
        openAiServicesPage(sectionId || 'software');
    }
}

let galleryDrawerOpen = false;

function syncGalleryNavState() {
    const navEl = document.getElementById('fbNavGallery');
    if (!navEl) return;
    navEl.classList.toggle('is-gallery-open', !!galleryDrawerOpen);
    navEl.classList.toggle('active', !!galleryDrawerOpen);
    navEl.setAttribute('aria-expanded', galleryDrawerOpen ? 'true' : 'false');
}

function openGalleryDrawer() {
    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && typeof closeCalendarGeneralTodo === 'function') {
        closeCalendarGeneralTodo();
    }
    if (typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen && typeof closeAiServicesDrawer === 'function') {
        closeAiServicesDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen && typeof closeAnalyticsDrawer === 'function') {
        closeAnalyticsDrawer();
    }
    if (typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen && typeof closeProgramsDrawer === 'function') {
        closeProgramsDrawer();
    }
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }

    const drawer = document.getElementById('tab-gallery');
    if (!drawer) return;

    drawer.classList.add('is-gallery-drawer');
    if (typeof renderGalleryPage === 'function') {
        renderGalleryPage();
    }
    galleryDrawerOpen = true;
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!galleryDrawerOpen) return;
        drawer.classList.add('is-open');
    });
    syncGalleryNavState();
}

function closeGalleryDrawer() {
    const drawer = document.getElementById('tab-gallery');
    galleryDrawerOpen = false;
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncGalleryNavState();
}

function toggleGalleryDrawer() {
    if (galleryDrawerOpen) {
        closeGalleryDrawer();
    } else {
        openGalleryDrawer();
    }
}

let alertsDrawerOpen = false;
let alertsDrawerFilter = 'all';

function syncAlertsNavState() {
    const navEl = document.getElementById('fbNavAlerts');
    if (!navEl) return;
    navEl.classList.toggle('is-alerts-open', !!alertsDrawerOpen);
    navEl.classList.toggle('active', !!alertsDrawerOpen);
    navEl.setAttribute('aria-expanded', alertsDrawerOpen ? 'true' : 'false');
}

function setAlertsDrawerFilter(mode) {
    alertsDrawerFilter = mode || 'all';
    renderAlertsDrawerPage();
}

function formatAlertCountdownFr(diffMs) {
    if (diffMs < -60000) return 'Date/heure déjà passée';
    if (diffMs <= 60000) return 'Imminente (< 1 min)';
    const mins = Math.round(diffMs / 60000);
    if (mins < 60) return `Dans ${mins} min`;
    const hours = Math.floor(mins / 60);
    const remM = mins % 60;
    if (hours < 24) return remM > 0 ? `Dans ${hours}h ${remM}m` : `Dans ${hours}h`;
    const days = Math.floor(hours / 24);
    const remH = hours % 24;
    return remH > 0 ? `Dans ${days}j ${remH}h` : `Dans ${days} jour${days > 1 ? 's' : ''}`;
}

function renderAlertsDrawerPage() {
    if (window.AlertsRemindersHub && typeof window.AlertsRemindersHub.render === 'function') {
        window.AlertsRemindersHub.render();
        return;
    }
    const drawer = document.getElementById('tab-alerts-drawer');
    if (!drawer) return;

    const ntfy = window.NtfyAgendaPush;
    const topic = (ntfy && typeof ntfy.getTopic === 'function') ? ntfy.getTopic() : '';
    const allAlarms = (ntfy && typeof ntfy.collectAllActiveAlarms === 'function')
        ? ntfy.collectAllActiveAlarms()
        : [];
    const nowMs = Date.now();
    const todayStr = (appData && appData.currentDate) || new Date().toISOString().slice(0, 10);

    const upcoming = allAlarms.filter(a => a.triggerAtMs >= nowMs - 60000).sort((a, b) => a.triggerAtMs - b.triggerAtMs);
    const todayAlarms = allAlarms.filter(a => a.dateStr === todayStr).sort((a, b) => a.triggerAtMs - b.triggerAtMs);
    const past = allAlarms.filter(a => a.triggerAtMs < nowMs - 60000).sort((a, b) => b.triggerAtMs - a.triggerAtMs);

    let list = [...upcoming, ...past];
    if (alertsDrawerFilter === 'upcoming') list = upcoming;
    else if (alertsDrawerFilter === 'today') list = todayAlarms;
    else if (alertsDrawerFilter === 'past') list = past;

    const cardsHtml = list.length === 0
        ? `
            <div class="mr-alerts-empty">
                <div style="font-size:2rem;" aria-hidden="true">🔔</div>
                <h3>Aucune alerte dans cette vue</h3>
                <p>Ouvrez une case de votre <strong>Agenda</strong>, cliquez sur une heure (ou déposez une tâche) puis activez <strong>📱 Alarme Téléphone (ntfy)</strong> pour voir toutes vos alertes programmées ici.</p>
                <button type="button" class="ntfy-btn is-primary" onclick="closeAlertsDrawer(); switchTab('tab-agenda', true);">📅 Ouvrir l'Agenda</button>
            </div>
        `
        : list.map(a => {
            const isPast = a.triggerAtMs < nowMs - 60000;
            const dLabel = typeof formatDateFR === 'function' ? formatDateFR(a.dateStr) : a.dateStr;
            const countdown = formatAlertCountdownFr(a.triggerAtMs - nowMs);
            const descLine = (a.taskText && a.taskText.includes('\n')) ? a.taskText.split('\n').slice(1).join(' · ') : '';
            const statusPill = isPast
                ? `<span class="ntfy-cell-alarm-tag" style="background:rgba(245,158,11,0.16);border-color:rgba(251,191,36,0.38);color:#fde68a;">⚠️ ${escapeHtml(countdown)}</span>`
                : `<span class="ntfy-cell-alarm-tag">● ${escapeHtml(countdown)}</span>`;
            const safeDate = escapeHtml(a.dateStr);
            const safeRawId = escapeHtml(String(a.rawId || ''));
            return `
                <div class="mr-alerts-card ${isPast ? 'is-past' : ''}">
                    <div class="mr-alerts-card-left">
                        <div class="mr-alerts-time-box">🔔 ${escapeHtml(a.alarmTime)}</div>
                        <div class="mr-alerts-card-info">
                            <div class="mr-alerts-card-title-row">
                                <strong>${escapeHtml(a.title)}</strong>
                                ${statusPill}
                            </div>
                            ${descLine ? `<div class="mr-alerts-card-desc">${escapeHtml(descLine)}</div>` : ''}
                            <div class="mr-alerts-card-meta">📅 ${escapeHtml(dLabel)}</div>
                        </div>
                    </div>
                    <div class="mr-alerts-card-acts">
                        <button type="button" class="ntfy-mini-btn" onclick="closeAlertsDrawer(); window.NtfyAgendaPush && NtfyAgendaPush.editAlarmInStudio('${safeDate}', '${safeRawId}')">✎ Modifier</button>
                        <button type="button" class="gcal-wk-del" onclick="event.stopPropagation(); deleteAgendaSchedule('${safeDate}', null, '${safeRawId}'); renderAlertsDrawerPage();" title="Supprimer cette alerte">✕</button>
                    </div>
                </div>
            `;
        }).join('');

    drawer.innerHTML = `
        <div class="mr-alerts-shell">
            <div class="mr-alerts-head">
                <div class="mr-alerts-title-wrap">
                    <span class="mr-alerts-bell-ico" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                        </svg>
                    </span>
                    <div>
                        <h2>Alertes Programmées</h2>
                        <p>Toutes vos notifications téléphone (ntfy) et rappels de l'agenda en temps réel</p>
                    </div>
                </div>
                <div class="mr-alerts-head-acts">
                    <button type="button" class="ntfy-btn is-test" onclick="window.NtfyAgendaPush && NtfyAgendaPush.sendTestNotification(this)">🔔 Tester mon téléphone</button>
                    <button type="button" class="ntfy-btn" onclick="closeAlertsDrawer(); openProjectSettingsPage('ntfy');">⚙️ Connexion ntfy</button>
                    <button type="button" class="ntfy-btn" onclick="closeAlertsDrawer()">✕ Fermer</button>
                </div>
            </div>

            <div class="mr-alerts-kpi-bar">
                <div class="mr-alerts-filters">
                    <button type="button" class="mr-alerts-filter-btn ${alertsDrawerFilter === 'all' ? 'is-active' : ''}" onclick="setAlertsDrawerFilter('all')">Toutes (${allAlarms.length})</button>
                    <button type="button" class="mr-alerts-filter-btn ${alertsDrawerFilter === 'upcoming' ? 'is-active' : ''}" onclick="setAlertsDrawerFilter('upcoming')">À venir (${upcoming.length})</button>
                    <button type="button" class="mr-alerts-filter-btn ${alertsDrawerFilter === 'today' ? 'is-active' : ''}" onclick="setAlertsDrawerFilter('today')">Aujourd'hui (${todayAlarms.length})</button>
                    <button type="button" class="mr-alerts-filter-btn ${alertsDrawerFilter === 'past' ? 'is-active' : ''}" onclick="setAlertsDrawerFilter('past')">Passées (${past.length})</button>
                </div>
                ${topic ? `<div class="mr-alerts-topic-pill" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()" title="Cliquer pour copier votre canal privé ntfy"><span>Canal :</span><strong>${escapeHtml(topic)}</strong><span>📋</span></div>` : ''}
            </div>

            <div class="mr-alerts-body">
                ${cardsHtml}
            </div>
        </div>
    `;
}

function openAlertsDrawer() {
    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && typeof closeCalendarGeneralTodo === 'function') {
        closeCalendarGeneralTodo();
    }
    if (typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen && typeof closeAiServicesDrawer === 'function') {
        closeAiServicesDrawer();
    }
    if (typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen && typeof closeGalleryDrawer === 'function') {
        closeGalleryDrawer();
    }
    if (typeof closeKnowledgeGraphDrawer === 'function' && typeof kgDrawerOpen !== 'undefined' && kgDrawerOpen) {
        closeKnowledgeGraphDrawer();
    }
    if (typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen && typeof closeAnalyticsDrawer === 'function') {
        closeAnalyticsDrawer();
    }
    if (typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen && typeof closeProgramsDrawer === 'function') {
        closeProgramsDrawer();
    }
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }

    const drawer = document.getElementById('tab-alerts-drawer');
    if (!drawer) return;

    drawer.classList.add('is-alerts-drawer');
    renderAlertsDrawerPage();
    alertsDrawerOpen = true;
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!alertsDrawerOpen) return;
        drawer.classList.add('is-open');
    });
    syncAlertsNavState();
}

function closeAlertsDrawer() {
    const drawer = document.getElementById('tab-alerts-drawer');
    alertsDrawerOpen = false;
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncAlertsNavState();
}

function toggleAlertsDrawer() {
    if (alertsDrawerOpen) {
        closeAlertsDrawer();
    } else {
        openAlertsDrawer();
    }
}

let analyticsDrawerOpen = false;

function syncAnalyticsNavState() {
    const navEl = document.getElementById('fbNavAnalytics');
    if (!navEl) return;
    navEl.classList.toggle('is-analytics-open', !!analyticsDrawerOpen);
    navEl.classList.toggle('active', !!analyticsDrawerOpen);
    navEl.setAttribute('aria-expanded', analyticsDrawerOpen ? 'true' : 'false');
}

function openAnalyticsDrawer() {
    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && typeof closeCalendarGeneralTodo === 'function') {
        closeCalendarGeneralTodo();
    }
    if (typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen && typeof closeAiServicesDrawer === 'function') {
        closeAiServicesDrawer();
    }
    if (typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen && typeof closeGalleryDrawer === 'function') {
        closeGalleryDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof programsDrawerOpen !== 'undefined' && programsDrawerOpen && typeof closeProgramsDrawer === 'function') {
        closeProgramsDrawer();
    }
    if (typeof closeKnowledgeGraphDrawer === 'function' && typeof kgDrawerOpen !== 'undefined' && kgDrawerOpen) {
        closeKnowledgeGraphDrawer();
    }
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }

    const drawer = document.getElementById('tab-analytics');
    if (!drawer) return;

    drawer.classList.add('is-analytics-drawer');
    if (typeof renderAnalyticsPage === 'function') {
        renderAnalyticsPage();
    }
    analyticsDrawerOpen = true;
    window.analyticsDrawerOpen = true;
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!analyticsDrawerOpen) return;
        drawer.classList.add('is-open');
    });
    syncAnalyticsNavState();
}

function closeAnalyticsDrawer() {
    const drawer = document.getElementById('tab-analytics');
    analyticsDrawerOpen = false;
    window.analyticsDrawerOpen = false;
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncAnalyticsNavState();
}

function toggleAnalyticsDrawer() {
    if (analyticsDrawerOpen) {
        closeAnalyticsDrawer();
    } else {
        openAnalyticsDrawer();
    }
}

let programsDrawerOpen = false;

function syncProgramsNavState() {
    const navEl = document.getElementById('fbNavPrograms');
    if (!navEl) return;
    navEl.classList.toggle('is-programs-open', !!programsDrawerOpen);
    navEl.classList.toggle('active', !!programsDrawerOpen);
    navEl.setAttribute('aria-expanded', programsDrawerOpen ? 'true' : 'false');
}

function openProgramsDrawer() {
    if (typeof gcalGeneralTodoOpen !== 'undefined' && gcalGeneralTodoOpen && typeof closeCalendarGeneralTodo === 'function') {
        closeCalendarGeneralTodo();
    }
    if (typeof aiServicesDrawerOpen !== 'undefined' && aiServicesDrawerOpen && typeof closeAiServicesDrawer === 'function') {
        closeAiServicesDrawer();
    }
    if (typeof galleryDrawerOpen !== 'undefined' && galleryDrawerOpen && typeof closeGalleryDrawer === 'function') {
        closeGalleryDrawer();
    }
    if (typeof alertsDrawerOpen !== 'undefined' && alertsDrawerOpen && typeof closeAlertsDrawer === 'function') {
        closeAlertsDrawer();
    }
    if (typeof analyticsDrawerOpen !== 'undefined' && analyticsDrawerOpen && typeof closeAnalyticsDrawer === 'function') {
        closeAnalyticsDrawer();
    }
    if (typeof closeKnowledgeGraphDrawer === 'function' && typeof kgDrawerOpen !== 'undefined' && kgDrawerOpen) {
        closeKnowledgeGraphDrawer();
    }
    if (document.body.classList.contains('mr-app-fullscreen')) {
        document.body.classList.remove('mr-app-fullscreen');
        const bar = document.getElementById('mrFullscreenBar');
        if (bar) bar.setAttribute('aria-hidden', 'true');
    }
    if (document.body.classList.contains('notes-fullscreen') && typeof setNotesFullscreen === 'function') {
        setNotesFullscreen(false);
    }

    const drawer = document.getElementById('tab-programs');
    if (!drawer) return;

    drawer.classList.add('is-programs-drawer');
    programsDrawerOpen = true;
    window.programsDrawerOpen = true;
    if (window.DevPerso && typeof window.DevPerso.openProgramsHub === 'function') {
        window.DevPerso.openProgramsHub({ asDrawer: true });
    } else if (window.DevPerso && typeof window.DevPerso.renderPrograms === 'function') {
        window.DevPerso.renderPrograms();
    }
    drawer.setAttribute('aria-hidden', 'false');
    void drawer.offsetWidth;
    requestAnimationFrame(() => {
        if (!programsDrawerOpen) return;
        drawer.classList.add('is-open');
    });
    syncProgramsNavState();
}

function closeProgramsDrawer() {
    const drawer = document.getElementById('tab-programs');
    programsDrawerOpen = false;
    window.programsDrawerOpen = false;
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    syncProgramsNavState();
}

function toggleProgramsDrawer() {
    if (programsDrawerOpen) {
        closeProgramsDrawer();
    } else {
        openProgramsDrawer();
    }
}

function switchAiServicesTab(sectionId) {
    activeAiServicesTab = sectionId;
    openPsAlertMenuKey = null;
    renderAiServicesPage();
}

function renderActiveConsolePages() {
    if ((aiServicesDrawerOpen || activeTabId === 'tab-ai-services') && typeof renderAiServicesPage === 'function') {
        renderAiServicesPage();
    } else if (activeTabId === 'tab-settings' && typeof renderProjectSettingsPage === 'function') {
        renderProjectSettingsPage();
    } else {
        if (typeof renderAiServicesPage === 'function') renderAiServicesPage();
        if (typeof renderProjectSettingsPage === 'function') renderProjectSettingsPage();
    }
}

function selectProjectSettingsApp(idx) {
    activeProjectSettingsAppIdx = idx;
    editingProjectSettingsField = null;
    renderProjectSettingsPage();
}

function startEditProjectSettingsField(field) {
    editingProjectSettingsField = field;
    renderProjectSettingsPage();
    setTimeout(() => {
        const inp = document.getElementById('psInlineEditor');
        if (inp && typeof inp.focus === 'function') inp.focus();
    }, 30);
}

function cancelEditProjectSettingsField() {
    editingProjectSettingsField = null;
    renderProjectSettingsPage();
}

function saveProjectSettingsField(field) {
    const settings = getProjectSettingsData();
    const inp = document.getElementById('psInlineEditor');
    if (!inp) return;
    const val = (inp.value || '').trim();
    if (field === 'projectName' && val) {
        settings.projectName = val;
    } else if (field === 'envType' && val) {
        settings.environmentType = val;
    } else if (field === 'appNickname' && val) {
        const app = settings.apps[activeProjectSettingsAppIdx] || settings.apps[0];
        if (app) app.nickname = val;
    } else if (field === 'addApp' && val) {
        const randHex = Math.random().toString(16).slice(2, 12) + Math.random().toString(16).slice(2, 14);
        settings.apps.push({
            nickname: val,
            platform: 'Application Web',
            appId: `1:${settings.projectNumber}:web:${randHex.slice(0, 22)}`
        });
        activeProjectSettingsAppIdx = settings.apps.length - 1;
    }
    editingProjectSettingsField = null;
    saveToStorage();
    renderProjectSettingsPage();
    showToast('✓ Paramètre enregistré.', 'success');
}

function copyProjectSettingsValue(val, label) {
    if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(val).catch(() => { });
    }
    showToast(`📋 ${label} copié : ${val}`, 'success');
}

function toggleProjectSettingsBool(group, key) {
    const settings = getProjectSettingsData();
    if (!settings[group]) settings[group] = {};
    settings[group][key] = !settings[group][key];
    saveToStorage();
    renderActiveConsolePages();
}

// ==========================================
// PARAMÈTRES DU PROJET → ONGLET ALERTES (RÉPLIQUE IDENTIQUE DES CAPTURES)
// ==========================================
const PS_ALERT_FREQ_OPTIONS = [
    { id: 'each', label: 'Pour chaque événement' },
    { id: 'daily', label: 'Résumé quotidien' },
    { id: 'weekly', label: 'Résumé hebdomadaire' }
];

const PS_CRASH_CHANNEL_OPTIONS = [
    'Aucune option sélectionnée',
    'E-mail',
    'Dans la console Firebase',
    'E-mail et console Firebase'
];

const PS_ALERT_ICONS = {
    appDistribution: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="9" y="6" width="12" height="12" rx="1.6" fill="currentColor" fill-opacity="0.18"></rect><rect x="12" y="9" width="6" height="6" rx="0.6"></rect><line x1="3" y1="9" x2="7" y2="9"></line><line x1="4.5" y1="12" x2="7" y2="12"></line><line x1="3" y1="15" x2="7" y2="15"></line><circle cx="2.6" cy="18.4" r="0.9" fill="currentColor" stroke="none"></circle></svg>`,
    authentication: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
    firestore: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 3 7v3.2l9-4.5 9 4.5V7z"/><path d="M12 8.6 3 13.1v3.2l9-4.5 9 4.5v-3.2z" opacity="0.85"/><path d="M12 14.7 5.5 18v3.5l6.5-3.3z" opacity="0.7"/></svg>`,
    crashlytics: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="5" r="2.6"/><circle cx="15.5" cy="7.5" r="2.2"/><circle cx="5" cy="11" r="2.2"/><circle cx="12" cy="12" r="2.8"/><circle cx="18.5" cy="13.5" r="2"/><circle cx="8.5" cy="18" r="2.4"/><circle cx="15" cy="19" r="2"/></svg>`,
    extensions: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/></svg>`,
    hosting: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
    testLab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3.5h3a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V5A1.5 1.5 0 0 1 6 3.5h3"></path><rect x="9" y="2" width="6" height="3.2" rx="1"></rect><polyline points="8.5 13 11 15.5 16 10"></polyline></svg>`
};

const PS_ALERT_PRODUCTS = [
    {
        id: 'appDistribution',
        name: 'App Distribution',
        withMenus: true,
        rows: [
            { key: 'adNewAppleDevice', label: 'Un testeur a ajouté un nouvel appareil Apple', console: null, email: true },
            { key: 'adFeedback', label: 'Un testeur envoie des commentaires sur une version', console: true, email: true }
        ]
    },
    {
        id: 'authentication',
        name: 'Authentication',
        rows: [
            { key: 'authCodesLimit', label: "Votre projet est sur le point d'atteindre la limite de la formule pour l'envoi de codes d'authentification", console: true, email: true }
        ]
    },
    {
        id: 'firestore',
        name: 'Cloud Firestore',
        rows: [
            { key: 'fsInsecureRules', label: 'Votre base de données Cloud Firestore présente des règles non sécurisées', console: true, email: true },
            { key: 'fsExpiringRules', label: "Votre base de données Cloud Firestore présente des règles arrivant à expiration ou arrivées à expiration, ce qui bloque l'accès client.", console: true, email: true }
        ]
    },
    {
        id: 'crashlytics',
        name: 'Crashlytics',
        type: 'crashlytics'
    },
    {
        id: 'extensions',
        name: 'Extensions',
        rows: [
            { key: 'extUnderReview', label: "Une extension que vous avez publiée est en cours d'examen", console: false, email: true },
            { key: 'extReviewed', label: 'Une extension que vous avez publiée a été examinée', console: false, email: true }
        ]
    },
    {
        id: 'hosting',
        name: 'Hosting',
        rows: [
            { key: 'hostingQuota', label: "Votre projet est sur le point d'atteindre la limite de quota de stockage ou de transfert en Go", console: true, email: true }
        ]
    },
    {
        id: 'testLab',
        name: 'Test Lab',
        rows: [
            { key: 'testLabConsoleRun', label: 'Un test de console a été effectué', console: true, email: true }
        ]
    }
];

let openPsAlertMenuKey = null;
let psAlertMenuOutsideBound = false;

function getPsAlertsConfig(settings) {
    const s = settings || getProjectSettingsData();
    if (!s.alertsConfig || typeof s.alertsConfig !== 'object') s.alertsConfig = {};
    const cfg = s.alertsConfig;
    if (typeof cfg.enabled !== 'boolean') cfg.enabled = true;
    if (!cfg.collapsed || typeof cfg.collapsed !== 'object') cfg.collapsed = {};
    if (!cfg.values || typeof cfg.values !== 'object') cfg.values = {};
    if (!cfg.freq || typeof cfg.freq !== 'object') cfg.freq = {};
    PS_ALERT_PRODUCTS.forEach(p => {
        (p.rows || []).forEach(r => {
            if (!cfg.values[r.key] || typeof cfg.values[r.key] !== 'object') {
                cfg.values[r.key] = { console: r.console, email: r.email };
            }
            if (r.console === null) cfg.values[r.key].console = null;
        });
    });
    if (typeof cfg.crashlyticsApp !== 'number' || cfg.crashlyticsApp < 0) cfg.crashlyticsApp = 0;
    if (!PS_CRASH_CHANNEL_OPTIONS.includes(cfg.crashNewIssues)) cfg.crashNewIssues = PS_CRASH_CHANNEL_OPTIONS[0];
    if (!PS_CRASH_CHANNEL_OPTIONS.includes(cfg.crashRegressions)) cfg.crashRegressions = PS_CRASH_CHANNEL_OPTIONS[0];
    return cfg;
}

function persistAndRenderPsAlerts() {
    saveToStorage();
    renderActiveConsolePages();
}

function toggleAlertsMaster() {
    const cfg = getPsAlertsConfig();
    cfg.enabled = !cfg.enabled;
    openPsAlertMenuKey = null;
    persistAndRenderPsAlerts();
}

function togglePsAlertSection(productId) {
    const cfg = getPsAlertsConfig();
    cfg.collapsed[productId] = !cfg.collapsed[productId];
    openPsAlertMenuKey = null;
    persistAndRenderPsAlerts();
}

function togglePsAlertCheck(rowKey, channel) {
    const cfg = getPsAlertsConfig();
    const v = cfg.values[rowKey];
    if (!v || v[channel] === null || typeof v[channel] === 'undefined') return;
    v[channel] = !v[channel];
    persistAndRenderPsAlerts();
}

function togglePsAlertMenu(menuKey) {
    openPsAlertMenuKey = (openPsAlertMenuKey === menuKey) ? null : menuKey;
    renderActiveConsolePages();
}

function setPsAlertFreq(menuKey, freqId) {
    const cfg = getPsAlertsConfig();
    cfg.freq[menuKey] = freqId;
    openPsAlertMenuKey = null;
    persistAndRenderPsAlerts();
    const opt = PS_ALERT_FREQ_OPTIONS.find(o => o.id === freqId);
    if (opt) showToast(`🔔 Fréquence : ${opt.label}`, 'success');
}

function setPsCrashlyticsApp(idx) {
    const cfg = getPsAlertsConfig();
    cfg.crashlyticsApp = parseInt(idx, 10) || 0;
    persistAndRenderPsAlerts();
}

function setPsCrashlyticsChannel(field, value) {
    const cfg = getPsAlertsConfig();
    if (!PS_CRASH_CHANNEL_OPTIONS.includes(value)) return;
    if (field === 'newIssues') cfg.crashNewIssues = value;
    if (field === 'regressions') cfg.crashRegressions = value;
    persistAndRenderPsAlerts();
}

// ==========================================
// PARAMÈTRES DU PROJET → ONGLET LOGICIEL (GRILLE D'INTÉGRATIONS)
// ==========================================
const PS_SOFTWARE_ICONS = {
    expenses: `<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="#34a853"/><path d="M2.5 9.5h19v2.8h-19z" fill="#1e8e3e"/><circle cx="16.8" cy="15" r="2.2" fill="#fbbc04"/><rect x="5.2" y="14" width="6.5" height="2" rx="1" fill="#e6f4ea"/></svg>`,
    sessions: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a9 9 0 1 0 9 9" stroke="#ea4335" stroke-width="3.2" stroke-linecap="round"/><path d="M21 12a9 9 0 0 0-9-9" stroke="#fbbc04" stroke-width="3.2" stroke-linecap="round"/><polyline points="7.5 13 10.2 13 11.6 9.5 13.4 15 14.8 12 16.8 12" stroke="#4285f4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    analytics: `<svg viewBox="0 0 24 24"><rect x="16" y="2.5" width="5" height="19" rx="2.5" fill="#f9ab00"/><rect x="9.5" y="9" width="5" height="12.5" rx="2.5" fill="#e37400"/><circle cx="5.5" cy="19" r="2.5" fill="#e37400"/></svg>`,
    admob: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a9 9 0 1 0 9 9" stroke="#ea4335" stroke-width="3.6" stroke-linecap="round"/><path d="M21 12a9 9 0 0 0-9-9" stroke="#fbbc04" stroke-width="3.6" stroke-linecap="round"/><circle cx="12" cy="12" r="3.2" fill="#4285f4"/></svg>`,
    ads: `<svg viewBox="0 0 24 24"><path d="M9.2 3.6 2.6 15a3.3 3.3 0 1 0 5.7 3.3l6.6-11.4z" fill="#fbbc04"/><path d="M14.8 3.6a3.3 3.3 0 0 0-5.7 3.3l6.6 11.4a3.3 3.3 0 1 0 5.7-3.3z" fill="#4285f4"/><circle cx="5.5" cy="16.7" r="3.3" fill="#34a853"/></svg>`,
    bigquery: `<svg viewBox="0 0 24 24"><path d="M6.7 2.8h10.6l5.3 9.2-5.3 9.2H6.7L1.4 12z" fill="#4285f4"/><circle cx="11.3" cy="11.3" r="3.6" fill="none" stroke="#fff" stroke-width="1.8"/><line x1="13.9" y1="13.9" x2="16.6" y2="16.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
    dv360: `<svg viewBox="0 0 24 24"><path d="M5 3.2v17.6c0 .9 1 1.5 1.8 1l14-8.8c.7-.4.7-1.5 0-2L6.8 2.2C6 1.7 5 2.3 5 3.2z" fill="#34a853"/><path d="M5 3.2v17.6c0 .9 1 1.5 1.8 1L13 17.9 5 12z" fill="#1e8e3e"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><path d="M3 2.5h11.5l2 3.2 4.5.3v15.5H3z" fill="#5f6368"/><polyline points="6 16 9.5 12 12.5 14 17.5 8.5" fill="none" stroke="#8ab4f8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    slack: `<svg viewBox="0 0 24 24"><rect x="9.5" y="1.5" width="4" height="10" rx="2" fill="#36c5f0"/><rect x="1.5" y="10.5" width="10" height="4" rx="2" fill="#e01e5a"/><rect x="10.5" y="12.5" width="4" height="10" rx="2" fill="#ecb22e"/><rect x="12.5" y="9.5" width="10" height="4" rx="2" fill="#2eb67d"/></svg>`,
    jira: `<svg viewBox="0 0 24 24"><path d="M12 2 4.5 21.5h3.4L12 10.4l4.1 11.1h3.4z" fill="#2684ff"/><path d="M12 10.4 7.9 21.5h4.1z" fill="#0052cc"/></svg>`,
    pagerduty: `<svg viewBox="0 0 24 24"><path d="M6 2.5h6.8c3.9 0 6.2 2.2 6.2 5.6s-2.3 5.6-6.2 5.6H9.6v-3.3h3c1.8 0 2.8-.9 2.8-2.3s-1-2.3-2.8-2.3H9.6v8H6z" fill="#06ac38"/><rect x="6" y="16.5" width="3.6" height="5" fill="#06ac38"/></svg>`,
    logging: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ab4f8" stroke-width="1.8"><rect x="2.5" y="2.5" width="19" height="19" rx="1.5"/><line x1="7.5" y1="16.5" x2="7.5" y2="11" stroke-width="2.2"/><line x1="12" y1="16.5" x2="12" y2="7" stroke-width="2.2"/><line x1="16.5" y1="16.5" x2="16.5" y2="13" stroke-width="2.2"/></svg>`
};

const PS_SOFTWARE_CARDS = [
    { id: 'expenses', name: 'Dépenses', desc: 'Suivi mensuel des dépenses, budget, charges fixes et priorités en 5 couleurs', action: 'Ouvrir', defaultActive: true, redirect: 'expenses' },
    { id: 'sessions', name: 'Séances', desc: 'Suivi des séances sportives, carnet d’exercices, intensités et chrono repos', action: 'Ouvrir', defaultActive: true, redirect: 'sessions' },
    { id: 'ads', name: 'Google Ads', desc: "Permet d'augmenter le nombre d'installations, d'obtenir des statistiques et de diffuser des campagnes ciblées", learnMore: true, action: 'Associer' },
    { id: 'bigquery', name: 'BigQuery', badge: 'Sandbox', desc: 'Testez des requêtes puissantes sans sortir votre carte de crédit', learnMore: true, action: 'Associer' },
    { id: 'dv360', name: 'Display & Video 360', desc: "Permet de comprendre l'impact du marketing sur le Réseau de Recherche et sur le Réseau Display", action: 'En savoir plus', infoOnly: true },
    { id: 'play', name: 'Google Play', desc: 'Activer les intégrations qui déverrouillent des fonctionnalités dans Firebase, Google Analytics et Google Play', learnMore: true, note: 'Aucune application Play correspondante trouvée' },
    { id: 'slack', name: 'Slack', desc: 'Envoyez aux membres de votre espace de travail les alertes concernant des problèmes importants détectés par Firebase', action: 'Installer' },
    { id: 'jira', name: 'Jira', desc: 'Créez automatiquement des problèmes dans Jira', action: 'Installer' },
    { id: 'pagerduty', name: 'PagerDuty', desc: 'Envoyez à votre équipe des alertes concernant des problèmes importants détectés par Firebase', action: 'Installer' },
    { id: 'logging', name: 'Cloud Logging', desc: 'Afficher, filtrer et rechercher les journaux de vos projets en temps réel', action: 'Associer' }
];

function openPsSoftwareRedirect(target) {
    if (typeof closeAiServicesDrawer === 'function') closeAiServicesDrawer();
    if (target === 'expenses') {
        if (typeof enterModuleFullscreen === 'function') enterModuleFullscreen('Dépenses');
        if (typeof openExpensesPage === 'function') openExpensesPage();
        else switchTab('tab-expenses', true);
    } else if (target === 'sessions') {
        if (typeof enterModuleFullscreen === 'function') enterModuleFullscreen('Séances');
        if (typeof openSessionsPage === 'function') openSessionsPage();
        else switchTab('tab-sessions', true);
    }
}

function getPsSoftwareLinks(settings) {
    const s = settings || getProjectSettingsData();
    if (!s.softwareLinks || typeof s.softwareLinks !== 'object') s.softwareLinks = {};
    PS_SOFTWARE_CARDS.forEach(c => {
        if (typeof s.softwareLinks[c.id] !== 'boolean') s.softwareLinks[c.id] = !!c.defaultActive;
    });
    return s.softwareLinks;
}

function togglePsSoftwareLink(cardId) {
    const card = PS_SOFTWARE_CARDS.find(c => c.id === cardId);
    if (!card) return;
    if (card.redirect) {
        openPsSoftwareRedirect(card.redirect);
        return;
    }
    const links = getPsSoftwareLinks();
    if (links[cardId]) {
        if (!confirm(`Dissocier ${card.name} de ce projet ?`)) return;
        links[cardId] = false;
        showToast(`${card.name} dissocié.`, 'info');
    } else {
        links[cardId] = true;
        showToast(`✓ ${card.name} ${card.action === 'Installer' ? 'installé' : 'associé'} avec succès.`, 'success');
    }
    saveToStorage();
    renderActiveConsolePages();
}

function openPsSoftwareInfo(cardId, extra) {
    const card = PS_SOFTWARE_CARDS.find(c => c.id === cardId);
    if (!card) return;
    showToast(`ℹ️ ${card.name}${extra ? ' · ' + extra : ''} : ${card.desc}`, 'info');
}

function renderProjectSettingsSoftwareHtml(settings) {
    const links = getPsSoftwareLinks(settings);
    const extSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
    const arrowSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
    const checkSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>`;

    const cardsHtml = PS_SOFTWARE_CARDS.map(c => {
        const active = c.redirect ? true : !!links[c.id];
        let footer = '';
        if (c.redirect) {
            footer = `<a class="pss-action" onclick="event.stopPropagation(); openPsSoftwareRedirect('${c.redirect}')">${escapeHtml(c.action || 'Ouvrir')}${arrowSvg}</a>`;
        } else if (c.platforms) {
            footer = `<div class="pss-platforms">${c.platforms.map(p => `<a class="pss-platform" onclick="openPsSoftwareInfo('${c.id}', '${p}')">${p}${extSvg}</a>`).join('')}</div>`;
        } else if (c.note) {
            footer = `<div class="pss-note"><span>${escapeHtml(c.note)}</span><span class="ps-help-dot" title="Associez une application Google Play à ce projet pour activer l'intégration">?</span></div>`;
        } else if (c.infoOnly) {
            footer = `<a class="pss-action" onclick="openPsSoftwareInfo('${c.id}')">${escapeHtml(c.action)}${arrowSvg}</a>`;
        } else if (c.action) {
            footer = `<a class="pss-action" onclick="togglePsSoftwareLink('${c.id}')">${active ? 'Gérer' : escapeHtml(c.action)}${arrowSvg}</a>`;
        }
        const cardClickAttr = c.redirect ? ` onclick="openPsSoftwareRedirect('${c.redirect}')" style="cursor:pointer;"` : '';
        return `
                    <div class="pss-card ${active ? 'is-active' : ''}" data-software="${c.id}"${cardClickAttr}>
                        <div class="pss-head">
                            <span class="pss-icon">${PS_SOFTWARE_ICONS[c.id] || ''}</span>
                            <span class="pss-name">${escapeHtml(c.name)}</span>
                            ${c.badge ? `<span class="pss-badge">${escapeHtml(c.badge)}</span>` : ''}
                        </div>
                        <div class="pss-desc">${escapeHtml(c.desc)}</div>
                        ${c.learnMore ? `<a class="pss-learn" onclick="openPsSoftwareInfo('${c.id}')">En savoir plus${extSvg}</a>` : ''}
                        ${active && c.action && !c.infoOnly ? `<div class="pss-active">${checkSvg}<span>Activé</span></div>` : ''}
                        <div class="pss-footer">${footer}</div>
                    </div>
                `;
    }).join('');

    return `<div class="pss-grid">${cardsHtml}</div>`;
}

function bindPsAlertMenuOutsideClick() {
    if (psAlertMenuOutsideBound || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
    psAlertMenuOutsideBound = true;
    document.addEventListener('click', (e) => {
        if (!openPsAlertMenuKey) return;
        const t = e && e.target;
        if (t && typeof t.closest === 'function' && t.closest('.psa-menu-anchor')) return;
        openPsAlertMenuKey = null;
        renderActiveConsolePages();
    });
}

function renderPsAlertCheckCell(rowKey, channel, value, withMenu, cfg) {
    if (value === null || typeof value === 'undefined') {
        return `<div class="psa-cell"></div>`;
    }
    const checkSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="#1f1f1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12.5 10 17.5 19 7"></polyline></svg>`;
    const caretSvg = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>`;
    const menuKey = `${rowKey}__${channel}`;
    const currentFreq = cfg.freq[menuKey] || 'each';
    const menuHtml = (withMenu && openPsAlertMenuKey === menuKey) ? `
                <div class="psa-menu" role="menu">
                    ${PS_ALERT_FREQ_OPTIONS.map(o => `
                        <button type="button" class="psa-menu-item ${currentFreq === o.id ? 'selected' : ''}" onclick="event.stopPropagation(); setPsAlertFreq('${menuKey}', '${o.id}')">
                            <span class="psa-menu-check">${currentFreq === o.id ? '✓' : ''}</span>${o.label}
                        </button>
                    `).join('')}
                </div>
            ` : '';
    return `
                <div class="psa-cell psa-menu-anchor">
                    <button type="button" class="psa-check ${value ? 'on' : ''}" role="checkbox" aria-checked="${value ? 'true' : 'false'}" onclick="togglePsAlertCheck('${rowKey}', '${channel}')">${checkSvg}</button>
                    ${withMenu ? `<button type="button" class="psa-caret-btn" title="Fréquence des alertes" onclick="event.stopPropagation(); togglePsAlertMenu('${menuKey}')">${caretSvg}</button>` : ''}
                    ${menuHtml}
                </div>
            `;
}

function renderProjectSettingsAlertsHtml(settings) {
    const cfg = getPsAlertsConfig(settings);
    bindPsAlertMenuOutsideClick();
    const chevronSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 15 12 9 18 15"></polyline></svg>`;
    const switchCheckSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#062e6f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12.5 10 17.5 19 7"></polyline></svg>`;
    const selectCaretSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>`;
    const externalSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;

    const apps = settings.apps || [];
    if (cfg.crashlyticsApp >= apps.length) cfg.crashlyticsApp = 0;
    const crashApp = apps[cfg.crashlyticsApp] || { nickname: settings.projectName };

    const renderChannelSelect = (field, value) => `
                <div class="psa-select-box">
                    <span>${escapeHtml(value === PS_CRASH_CHANNEL_OPTIONS[0] ? 'Aucune option sélectionnée' : value)}</span>
                    ${selectCaretSvg}
                    <select aria-label="Sélectionner des chaînes" onchange="setPsCrashlyticsChannel('${field}', this.value)">
                        ${PS_CRASH_CHANNEL_OPTIONS.map(opt => `<option value="${escapeHtml(opt)}" ${opt === value ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
                    </select>
                </div>
            `;

    const productsHtml = PS_ALERT_PRODUCTS.map(p => {
        const collapsed = !!cfg.collapsed[p.id];
        let bodyHtml = '';

        if (!collapsed && p.type === 'crashlytics') {
            bodyHtml = `
                        <div class="psa-crash-top">
                            <div class="psa-label">Sélectionner une application</div>
                            <div class="psa-app-pill">
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 7 3 12 8 17"></polyline><polyline points="16 7 21 12 16 17"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>
                                <span>${escapeHtml(crashApp.nickname)}</span>
                                ${selectCaretSvg}
                                <select aria-label="Sélectionner une application" onchange="setPsCrashlyticsApp(this.value)">
                                    ${apps.map((a, i) => `<option value="${i}" ${i === cfg.crashlyticsApp ? 'selected' : ''}>${escapeHtml(a.nickname)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="psa-info-box">
                                <div class="psa-info-icon">i</div>
                                <div>
                                    <div class="psa-info-title">Les alertes pour les applications Web utilisent l'infrastructure Cloud Monitoring</div>
                                    <div class="psa-info-sub">Nous n'acceptons actuellement que les alertes par e-mail, mais les intégrations tierces seront bientôt disponibles</div>
                                </div>
                                <a class="psa-info-link" onclick="showToast('📘 Les alertes Web passent par Cloud Monitoring (e-mail uniquement pour le moment).', 'info')">En savoir plus${externalSvg}</a>
                            </div>
                        </div>
                        <div class="psa-chan-row">
                            <div class="psa-chan-label">Nouveaux problèmes <span class="ps-help-dot" title="Alerte lorsqu'un nouveau problème est détecté">?</span></div>
                            <div>
                                <div class="psa-chan-sub">Sélectionner des chaînes <span class="ps-help-dot" title="Canaux de réception de l'alerte">?</span></div>
                                ${renderChannelSelect('newIssues', cfg.crashNewIssues)}
                            </div>
                        </div>
                        <div class="psa-chan-row">
                            <div class="psa-chan-label">Régressions <span class="ps-help-dot" title="Alerte lorsqu'un problème résolu réapparaît">?</span></div>
                            <div>
                                <div class="psa-chan-sub">Sélectionner des chaînes <span class="ps-help-dot" title="Canaux de réception de l'alerte">?</span></div>
                                ${renderChannelSelect('regressions', cfg.crashRegressions)}
                            </div>
                        </div>
                    `;
        } else if (!collapsed) {
            bodyHtml = `
                        <div class="psa-grid-row psa-grid-head">
                            <span>Alerte</span>
                            <span>Dans la console<br>Firebase</span>
                            <span>E-mail</span>
                        </div>
                        ${(p.rows || []).map(r => {
                const v = cfg.values[r.key] || { console: r.console, email: r.email };
                return `
                                <div class="psa-grid-row psa-grid-item">
                                    <span class="psa-alert-label">${escapeHtml(r.label)}</span>
                                    ${renderPsAlertCheckCell(r.key, 'console', v.console, !!p.withMenus, cfg)}
                                    ${renderPsAlertCheckCell(r.key, 'email', v.email, !!p.withMenus, cfg)}
                                </div>
                            `;
            }).join('')}
                    `;
        }

        return `
                    <div class="psa-card ${collapsed ? 'collapsed' : ''} ${p.type === 'crashlytics' ? 'psa-card-crash' : ''}" data-product="${p.id}">
                        <div class="psa-card-head" onclick="togglePsAlertSection('${p.id}')" role="button" aria-expanded="${collapsed ? 'false' : 'true'}">
                            <span class="psa-card-title">${PS_ALERT_ICONS[p.id] || ''}<span>${escapeHtml(p.name)}</span></span>
                            <span class="psa-chevron">${chevronSvg}</span>
                        </div>
                        ${bodyHtml}
                    </div>
                `;
    }).join('');

    return `
                <div class="psa-master-card">
                    <span class="psa-master-text">
                        Recevoir des alertes par e-mail et dans la console pour ce projet
                        <span class="ps-help-dot" title="Active ou désactive toutes les alertes de ce projet">?</span>
                    </span>
                    <button type="button" class="psa-switch ${cfg.enabled ? 'on' : ''}" role="switch" aria-checked="${cfg.enabled ? 'true' : 'false'}" onclick="toggleAlertsMaster()" title="${cfg.enabled ? 'Désactiver' : 'Activer'} les alertes">
                        <span class="psa-switch-thumb">${switchCheckSvg}</span>
                    </button>
                </div>

                <div class="psa-products ${cfg.enabled ? '' : 'psa-disabled'}">
                    <div class="psa-subtitle">Alertes spécifiques aux produits</div>
                    ${productsHtml}
                </div>

                <div class="psa-footer">
                    <strong>Vous recherchez les paramètres des actualités et promotions Firebase ?</strong><br>
                    Vous consultez actuellement les paramètres des alertes au niveau du projet pour ${escapeHtml(settings.projectName)}. Les paramètres au niveau du compte (comme les actualités et promotions) se trouvent dans <a onclick="openProjectSettingsPage('account')">Abonnements aux alertes</a>.
                </div>
            `;
}

function renderProjectSettingsIntegrationsHtml(settings) {
    const integ = settings.integrations || {};
    return `
                <div class="ps-card">
                    <div class="ps-feature-row">
                        <div class="ps-feature-info">
                            <span class="ps-feature-title">🌲 Synchronisation Chrono Forest</span>
                            <span class="ps-feature-sub">Relie en direct les sessions de focus au bandeau de votre Agenda.</span>
                        </div>
                        <button type="button" class="ps-toggle-pill ${integ.forestChronoSync !== false ? 'on' : ''}"
                            onclick="toggleProjectSettingsBool('integrations', 'forestChronoSync')">
                            ${integ.forestChronoSync !== false ? 'Connecté' : 'Désactivé'}
                        </button>
                    </div>
                    <div class="ps-feature-row">
                        <div class="ps-feature-info">
                            <span class="ps-feature-title">✨ Module Âme & Esprit</span>
                            <span class="ps-feature-sub">Synchronisation des réflexions intérieures avec votre espace.</span>
                        </div>
                        <button type="button" class="ps-toggle-pill ${integ.soulAndMind !== false ? 'on' : ''}"
                            onclick="toggleProjectSettingsBool('integrations', 'soulAndMind')">
                            ${integ.soulAndMind !== false ? 'Connecté' : 'Désactivé'}
                        </button>
                    </div>
                    <div class="ps-feature-row">
                        <div class="ps-feature-info">
                            <span class="ps-feature-title">🗂️ Stockage principal (Médias & Albums)</span>
                            <span class="ps-feature-sub">Gestion intégrée des images, vidéos et albums hors-ligne.</span>
                        </div>
                        <button type="button" class="ps-toggle-pill ${integ.mediaStorage ? 'on' : ''}"
                            onclick="toggleProjectSettingsBool('integrations', 'mediaStorage')">
                            ${integ.mediaStorage ? 'Connecté' : 'Désactivé'}
                        </button>
                    </div>
                    <div class="ps-feature-row">
                        <div class="ps-feature-info">
                            <span class="ps-feature-title">🚀 Hébergement Web Netlify</span>
                            <span class="ps-feature-sub">Pack DEPLOY_NETLIFY prêt pour déploiement instantané multi-appareils.</span>
                        </div>
                        <button type="button" class="ps-toggle-pill ${integ.netlifyReady ? 'on' : ''}"
                            onclick="toggleProjectSettingsBool('integrations', 'netlifyReady')">
                            ${integ.netlifyReady ? 'Prêt' : 'Désactivé'}
                        </button>
                    </div>
                </div>
            `;
}

function renderConsoleRightRailHtml() {
    return `
                <div class="ps-right-rail" aria-label="Outils rapides">
                    <div class="ps-rail-group">
                        <button type="button" class="ps-rail-btn" onclick="openAiServicesPage('alerts')" title="Alertes">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                        </button>
                        <button type="button" class="ps-rail-btn spark" onclick="openAiServicesPage('software')" title="Services d'IA">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" /></svg>
                        </button>
                        <button type="button" class="ps-rail-btn" onclick="showToast('💡 Gérez vos outils, intégrations, alertes et paramètres depuis cette console.', 'info')" title="Aide">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        </button>
                        <div class="ps-rail-divider"></div>
                        <button type="button" class="ps-rail-btn" onclick="exportData()" title="Exporter sauvegarde JSON">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"></rect><polyline points="7 10 10 12 7 14"></polyline><line x1="12" y1="14" x2="16" y2="14"></line></svg>
                        </button>
                        <button type="button" class="ps-rail-btn" onclick="openProfileModal()" title="Profil & Métriques">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                        </button>
                    </div>
                    <div class="ps-rail-group">
                        <button type="button" class="ps-rail-btn" onclick="showToast('🌙 Mode sombre Console actif.', 'info')" title="Apparence">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
                        </button>
                    </div>
                </div>
            `;
}

function renderAiServicesPage() {
    const container = document.getElementById('tab-ai-services');
    if (!container) return;

    const settings = getProjectSettingsData();

    const tabsHtml = AI_SERVICES_TABS.map(t => `
                <button type="button" class="ps-tab-item ${activeAiServicesTab === t.id ? 'active' : ''}"
                    onclick="switchAiServicesTab('${t.id}')">
                    ${t.label}
                </button>
            `).join('');

    let bodyHtml = '';
    const isMathiasChat = activeAiServicesTab === 'integrations' && window.MathiasAI && typeof window.MathiasAI.renderChatHtml === 'function';
    if (isMathiasChat) {
        bodyHtml = window.MathiasAI.renderChatHtml();
    } else if (activeAiServicesTab === 'integrations') {
        bodyHtml = renderProjectSettingsIntegrationsHtml(settings);
    } else if (activeAiServicesTab === 'alerts') {
        bodyHtml = renderProjectSettingsAlertsHtml(settings);
    } else {
        bodyHtml = renderProjectSettingsSoftwareHtml(settings);
    }

    container.innerHTML = `
                <div class="ps-main-scroll ${isMathiasChat ? 'is-mathias-host' : ''}">
                    <div class="ps-header">
                        <h1 class="ps-page-title">Services d'IA</h1>
                        <div class="ps-tabs-bar" role="tablist">
                            ${tabsHtml}
                        </div>
                    </div>
                    <div class="ps-body ${activeAiServicesTab === 'alerts' ? 'psa-wide' : ''} ${isMathiasChat ? 'is-mathias-chat' : ''}">
                        ${bodyHtml}
                    </div>
                </div>
                <button type="button" class="outils-close-arrow-rail" onclick="closeAiServicesDrawer()"
                    title="Refermer Outils vers la gauche" aria-label="Refermer la page Outils">
                    <svg class="outils-close-arrow-svg" viewBox="0 0 28 220" preserveAspectRatio="none" fill="none"
                        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M 19 82 L 9 110 L 19 138" stroke-width="2.2" vector-effect="non-scaling-stroke"></path>
                    </svg>
                </button>
                ${renderConsoleRightRailHtml()}
            `;
    if (isMathiasChat && typeof window.MathiasAI.mountChat === 'function') {
        window.MathiasAI.mountChat();
    }
    tabRenderedVersion['tab-ai-services'] = appDataVersion;
}

function renderProjectSettingsPage() {
    const container = document.getElementById('tab-settings');
    if (!container) return;

    const settings = getProjectSettingsData();

    const tabsHtml = PROJECT_SETTINGS_TABS.map(t => `
                <button type="button" class="ps-tab-item ${activeProjectSettingsTab === t.id ? 'active' : ''}"
                    onclick="switchProjectSettingsTab('${t.id}')">
                    ${t.label}
                </button>
            `).join('');

    let bodyHtml = '';

    if (activeProjectSettingsTab === 'ntfy' && window.NtfyAgendaPush && typeof window.NtfyAgendaPush.renderSettingsHtml === 'function') {
        bodyHtml = window.NtfyAgendaPush.renderSettingsHtml();
    } else if (activeProjectSettingsTab === 'ai' && window.MathiasAI && typeof window.MathiasAI.renderSettingsHtml === 'function') {
        bodyHtml = window.MathiasAI.renderSettingsHtml();
    } else if (activeProjectSettingsTab === 'account') {
        const instProf = (window.MRInstaller && typeof window.MRInstaller.getProfile === 'function')
            ? window.MRInstaller.getProfile()
            : null;
        const profileName = (instProf && instProf.displayName)
            ? instProf.displayName
            : ((appData.profile && appData.profile.name) ? appData.profile.name : 'Utilisateur');
        const profilePseudo = (instProf && instProf.pseudo) ? instProf.pseudo : '@utilisateur';
        const profileRole = (instProf && instProf.roleTitle)
            ? instProf.roleTitle
            : ((appData.profile && appData.profile.mission) ? appData.profile.mission : 'Espace Personnel & Professionnel');
        const isCloud = !!(instProf && instProf.mode === 'firebase');
        bodyHtml = `
                    <div class="ps-section-top">
                        <span class="ps-section-label">Compte & Profil Utilisateur</span>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="ps-add-app-btn" onclick="window.MRInstaller ? window.MRInstaller.openProfileModal() : openProfileModal()">Modifier mon Profil</button>
                            <button type="button" class="ps-gcloud-btn" onclick="openProfileModal()">Stats & Pilotage</button>
                        </div>
                    </div>
                    <div class="ps-card">
                        <div class="ps-card-block">
                            <div class="ps-kv-list">
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Nom du profil</span>
                                    <div class="ps-kv-value"><strong>${escapeHtml(profileName)}</strong></div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Pseudo</span>
                                    <div class="ps-kv-value">${escapeHtml(profilePseudo)}</div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Titre / Activité</span>
                                    <div class="ps-kv-value">${escapeHtml(profileRole)}</div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Statut de connexion</span>
                                    <div class="ps-kv-value" style="color:${isCloud ? '#81c995' : '#fcd34d'};">
                                        ${isCloud
                ? `● Connecté à Firebase (${escapeHtml(instProf.email || 'agenda-pro-ba8d2')})`
                : '● Mode Invité — Données stockées uniquement en local sur cet appareil'}
                                    </div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Base Firebase liée</span>
                                    <div class="ps-kv-value">
                                        <span class="ps-copy-val" onclick="copyProjectSettingsValue('agenda-pro-ba8d2', 'Project ID Firebase')">agenda-pro-ba8d2</span>
                                    </div>
                                </div>
                            </div>
                            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);">
                                <button type="button" class="ps-add-app-btn" onclick="window.MRInstaller && window.MRInstaller.openAccountSetup()">${isCloud ? 'Changer de compte / Reconfigurer' : 'Créer ou lier un compte E-mail / Mot de passe'}</button>
                                <button type="button" class="ps-gcloud-btn" onclick="window.MRInstaller && window.MRInstaller.simulateFullExeInstall()">Simuler l'installation & lancement (.exe)</button>
                                <button type="button" class="ps-gcloud-btn" onclick="window.MRInstaller && window.MRInstaller.simulateSplashLaunch()">Simuler le Splash Screen</button>
                            </div>
                        </div>
                    </div>
                `;
    } else if (activeProjectSettingsTab === 'privacy') {
        const priv = settings.privacy || {};
        const localStats = getLocalBackupStats();
        const lastBackupLabel = priv.lastBackupAt
            ? formatBackupDateFr(priv.lastBackupAt)
            : 'Aucune encore';
        bodyHtml = `
                    <div class="ps-priv-hero">
                        <div class="ps-priv-hero-top">
                            <div class="ps-priv-shield" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 2.5l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6l8-3z"></path>
                                    <path d="M9 12l2.2 2.2L15.5 10"></path>
                                </svg>
                            </div>
                            <div class="ps-priv-hero-heading">
                                <div class="ps-priv-title-row">
                                    <h2>Vos données sont enregistrées 100 % en local sur cet ordinateur</h2>
                                    <span class="ps-priv-local-pill">
                                        <span class="ps-priv-local-dot"></span>
                                        100 % Local • Zéro Cloud
                                    </span>
                                </div>
                                <p class="ps-priv-hero-desc">
                                    <strong>Aucune information ne quitte votre appareil.</strong> Votre agenda, vos notes, votre To-Do Liste, vos projets, vos habitudes, votre CRM, vos dépenses, vos séances, vos programmes, votre coffre-fort et vos réglages sont stockés <strong>uniquement dans la mémoire locale de votre navigateur</strong>, sans aucun serveur externe ni compte en ligne.
                                </p>
                            </div>
                        </div>
                        <div class="ps-priv-warn-note">
                            <span aria-hidden="true">💡</span>
                            <span>
                                <strong>Pourquoi faire une sauvegarde sur clé USB ?</strong> Comme tout reste uniquement sur cet ordinateur, si vous changez de PC, perdez votre navigateur ou effacez son historique, votre nouvel agenda démarrera vide. En téléchargeant votre fichier de sauvegarde sur une <strong>clé USB</strong>, vous pourrez tout recoller et tout retrouver à l'identique sur n'importe quel autre ordinateur.
                            </span>
                        </div>
                        <div class="ps-priv-stats-row">
                            <div class="ps-priv-stat">
                                <span class="ps-priv-stat-label">Stockage local actif</span>
                                <span class="ps-priv-stat-val" id="psPrivLocalSize">${escapeHtml(localStats.formattedSize)} (${localStats.keyCount} module${localStats.keyCount > 1 ? 's' : ''})</span>
                            </div>
                            <div class="ps-priv-stat">
                                <span class="ps-priv-stat-label">Médias & Coffre-fort</span>
                                <span class="ps-priv-stat-val" id="psPrivVaultSize">Analyse en cours…</span>
                            </div>
                            <div class="ps-priv-stat">
                                <span class="ps-priv-stat-label">Dernière sauvegarde USB</span>
                                <span class="ps-priv-stat-val" id="psPrivLastBackup">${escapeHtml(lastBackupLabel)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="ps-section-top">
                        <span class="ps-section-label">Sauvegarde complète & transfert par clé USB</span>
                    </div>
                    <div class="ps-card">
                        <div class="ps-card-block">
                            <div class="ps-backup-grid">
                                <div class="ps-backup-panel is-export">
                                    <div class="ps-backup-panel-head">
                                        <span class="ps-backup-step-badge">1</span>
                                        <h3>Télécharger mes données (pour clé USB)</h3>
                                    </div>
                                    <p class="ps-backup-panel-desc">
                                        Télécharge un <strong>fichier unique (.json)</strong> contenant l'intégralité de votre projet. Copiez simplement ce fichier sur votre clé USB pour le mettre en sécurité.
                                    </p>
                                    <div class="ps-backup-scope-tags">
                                        <span class="ps-backup-scope-tag">Agenda & Créneaux</span>
                                        <span class="ps-backup-scope-tag">To-Do & Notes</span>
                                        <span class="ps-backup-scope-tag">Projets & Habitudes</span>
                                        <span class="ps-backup-scope-tag">CRM & Dépenses</span>
                                        <span class="ps-backup-scope-tag">Séances & Programmes</span>
                                        <span class="ps-backup-scope-tag">Forest & Mathias IA</span>
                                        <span class="ps-backup-scope-tag">Coffre-fort & Thème</span>
                                    </div>
                                    <label class="ps-backup-opt">
                                        <input type="checkbox" id="psBackupIncludeMedia" checked>
                                        <span>Inclure aussi les photos et fichiers du Coffre-fort (Stockage principal)</span>
                                    </label>
                                    <div class="ps-backup-actions">
                                        <button type="button" class="ps-backup-btn-primary" id="psBtnDownloadFullBackup" onclick="exportFullLocalBackup()">
                                            <span>💾</span>
                                            <span>Télécharger ma sauvegarde complète (.json)</span>
                                        </button>
                                        <button type="button" class="ps-backup-btn-secondary" onclick="copyFullLocalBackupText()">
                                            <span>📋</span>
                                            <span>Copier la sauvegarde en texte (presse-papiers)</span>
                                        </button>
                                    </div>
                                </div>

                                <div class="ps-backup-panel is-import">
                                    <div class="ps-backup-panel-head">
                                        <span class="ps-backup-step-badge">2</span>
                                        <h3>Restaurer / Recoller mes données ici</h3>
                                    </div>
                                    <p class="ps-backup-panel-desc">
                                        Sur un nouvel ordinateur ou après une perte de données, importez votre fichier depuis votre clé USB (ou collez votre sauvegarde) pour <strong>tout récupérer immédiatement</strong>.
                                    </p>
                                    <input type="file" id="psBackupFileInput" accept=".json,application/json,text/plain" style="display:none;" onchange="importData(event)">
                                    <div class="ps-backup-dropzone" id="psBackupDropzone" onclick="document.getElementById('psBackupFileInput').click()" role="button" tabindex="0" title="Cliquer ou glisser-déposer votre fichier de sauvegarde .json">
                                        <span class="ps-backup-dropzone-icon" aria-hidden="true">🔌</span>
                                        <span class="ps-backup-dropzone-main">Glissez votre fichier .json depuis votre clé USB ici</span>
                                        <span class="ps-backup-dropzone-sub">ou cliquez pour parcourir votre clé USB / ordinateur</span>
                                    </div>
                                    <div class="ps-backup-actions">
                                        <button type="button" class="ps-backup-btn-restore" onclick="document.getElementById('psBackupFileInput').click()">
                                            <span>📂</span>
                                            <span>Choisir le fichier sur ma clé USB (.json)</span>
                                        </button>
                                        <button type="button" class="ps-backup-btn-secondary" onclick="togglePrivacyBackupPasteBox()">
                                            <span>📝</span>
                                            <span>Ou coller directement le texte d'une sauvegarde</span>
                                        </button>
                                    </div>
                                    <div class="ps-paste-box" id="psBackupPasteBox">
                                        <textarea id="psBackupPasteInput" class="ps-paste-textarea" placeholder="Collez ici le contenu de votre fichier de sauvegarde (.json) puis cliquez sur Restaurer..."></textarea>
                                        <button type="button" class="ps-backup-btn-restore" onclick="restoreBackupFromPastedText()">
                                            <span>✓</span>
                                            <span>Restaurer tout depuis le texte collé</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div class="ps-backup-status" id="psBackupStatusBanner" role="status" aria-live="polite"></div>

                            <div class="ps-usb-guide">
                                <h4 class="ps-usb-guide-title">
                                    <span aria-hidden="true">🔑</span>
                                    <span>Mode d'emploi : transférer tout votre agenda avec une clé USB</span>
                                </h4>
                                <div class="ps-usb-steps">
                                    <div class="ps-usb-step">
                                        <span class="ps-usb-step-num">ÉTAPE 01</span>
                                        <span class="ps-usb-step-title">Téléchargez la sauvegarde</span>
                                        <span class="ps-usb-step-text">Cliquez sur <strong>« Télécharger ma sauvegarde complète (.json) »</strong>. Le fichier est créé dans vos Téléchargements avec 100 % de vos données locales.</span>
                                    </div>
                                    <div class="ps-usb-step">
                                        <span class="ps-usb-step-num">ÉTAPE 02</span>
                                        <span class="ps-usb-step-title">Copiez-la sur votre clé USB</span>
                                        <span class="ps-usb-step-text">Branchez votre clé USB et copiez-y ce fichier <code>.json</code>. Vous avez désormais une copie physique et privée de toute votre vie numérique.</span>
                                    </div>
                                    <div class="ps-usb-step">
                                        <span class="ps-usb-step-num">ÉTAPE 03</span>
                                        <span class="ps-usb-step-title">Recollez sur un autre PC</span>
                                        <span class="ps-usb-step-text">Ouvrez cet agenda sur un autre ordinateur, venez ici dans <strong>Confidentialité des données</strong> et importez le fichier de la clé USB : tout se remet en place.</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="ps-section-top">
                        <span class="ps-section-label">Protection & préférences locales</span>
                    </div>
                    <div class="ps-card">
                        <div class="ps-feature-row">
                            <div class="ps-feature-info">
                                <span class="ps-feature-title">Stockage 100 % local (Navigateur)</span>
                                <span class="ps-feature-sub">Architecture hors-ligne : vos notes, projets, habitudes, médias et événements restent exclusivement sur votre machine.</span>
                            </div>
                            <button type="button" class="ps-toggle-pill on" onclick="showPrivacyBackupStatus('Toutes vos données sont enregistrées uniquement en local sur votre ordinateur (aucun serveur distant).', 'ok')">
                                Toujours actif (Local)
                            </button>
                        </div>
                        <div class="ps-feature-row">
                            <div class="ps-feature-info">
                                <span class="ps-feature-title">Confirmation avant suppression</span>
                                <span class="ps-feature-sub">Demande une validation avant d'effacer un projet, un média ou un événement.</span>
                            </div>
                            <button type="button" class="ps-toggle-pill ${priv.confirmDeletes ? 'on' : ''}" onclick="toggleProjectSettingsBool('privacy', 'confirmDeletes')">
                                ${priv.confirmDeletes ? 'Activé' : 'Désactivé'}
                            </button>
                        </div>
                        <div class="ps-feature-row">
                            <div class="ps-feature-info">
                                <span class="ps-feature-title">Blocage des traqueurs tiers</span>
                                <span class="ps-feature-sub">Aucune donnée personnelle n'est envoyée vers un serveur externe.</span>
                            </div>
                            <button type="button" class="ps-toggle-pill ${priv.telemetryDisabled ? 'on' : ''}" onclick="toggleProjectSettingsBool('privacy', 'telemetryDisabled')">
                                ${priv.telemetryDisabled ? 'Protégé' : 'Standard'}
                            </button>
                        </div>
                    </div>
                `;
    } else {
        const apps = settings.apps || [];
        const activeApp = apps[activeProjectSettingsAppIdx] || apps[0] || { nickname: 'My Reality', platform: 'Application Web', appId: '' };
        const installerSettingsCardHtml = (window.MRInstaller && typeof window.MRInstaller.renderSettingsInstallerCardHtml === 'function')
            ? window.MRInstaller.renderSettingsInstallerCardHtml()
            : '';
        const ntfyCompactCardHtml = (window.NtfyAgendaPush && typeof window.NtfyAgendaPush.renderCompactSettingsCardHtml === 'function')
            ? window.NtfyAgendaPush.renderCompactSettingsCardHtml()
            : '';
        const langSettingsCardHtml = (window.MR_I18N && typeof window.MR_I18N.renderSettingsLanguageCardHtml === 'function')
            ? window.MR_I18N.renderSettingsLanguageCardHtml()
            : '';
        bodyHtml = `
                    ${langSettingsCardHtml}
                    ${ntfyCompactCardHtml}
                    ${installerSettingsCardHtml}
                    <div class="ps-section-top">
                        <span class="ps-section-label">Apparence globale & couleurs de l'interface</span>
                    </div>
                    <div class="ps-card">
                        <div class="ps-card-block">
                            ${renderSettingsGlobalThemeStudioHtml()}
                        </div>
                    </div>
                    <div class="ps-section-top">
                        <span class="ps-section-label">Votre projet</span>
                        <button type="button" class="ps-gcloud-btn" onclick="exportData()">💾 Exporter sauvegarde JSON</button>
                    </div>
                    <div class="ps-card">
                        <div class="ps-card-block">
                            <div class="ps-kv-list">
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Nom du projet</span>
                                    <div class="ps-kv-value">
                                        ${editingProjectSettingsField === 'projectName'
                ? `<input id="psInlineEditor" class="ps-inline-input" value="${escapeHtml(settings.projectName)}"><button class="ps-inline-save" onclick="saveProjectSettingsField('projectName')">OK</button><button class="ps-inline-cancel" onclick="cancelEditProjectSettingsField()">Annuler</button>`
                : `<span>${escapeHtml(settings.projectName)}</span><button type="button" class="ps-edit-btn" onclick="startEditProjectSettingsField('projectName')" title="Modifier">✎</button>`}
                                    </div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">ID du projet</span>
                                    <div class="ps-kv-value">
                                        <span class="ps-copy-val" onclick="copyProjectSettingsValue('${escapeHtml(settings.projectId)}', 'ID du projet')">${escapeHtml(settings.projectId)}</span>
                                    </div>
                                </div>
                                <div class="ps-kv-row">
                                    <span class="ps-kv-label">Numéro du projet</span>
                                    <div class="ps-kv-value">
                                        <span class="ps-copy-val" onclick="copyProjectSettingsValue('${escapeHtml(settings.projectNumber)}', 'Numéro du projet')">${escapeHtml(settings.projectNumber)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="ps-section-top">
                        <span class="ps-section-label">Vos applications</span>
                    </div>
                    <div class="ps-card">
                        <div class="ps-apps-toolbar">
                            ${editingProjectSettingsField === 'addApp'
                ? `<input id="psInlineEditor" class="ps-inline-input" placeholder="Nom de l'application..."><button class="ps-inline-save" style="margin-left:8px;" onclick="saveProjectSettingsField('addApp')">Ajouter</button><button class="ps-inline-cancel" style="margin-left:6px;" onclick="cancelEditProjectSettingsField()">Annuler</button>`
                : `<button type="button" class="ps-add-app-btn" onclick="startEditProjectSettingsField('addApp')">Ajouter une application</button>`}
                        </div>
                        <div class="ps-apps-split">
                            <div class="ps-apps-list">
                                <div class="ps-apps-list-heading">Applications (${apps.length})</div>
                                ${apps.map((a, i) => `
                                    <div class="ps-app-item ${i === activeProjectSettingsAppIdx ? 'active' : ''}" onclick="selectProjectSettingsApp(${i})">
                                        <div class="ps-app-badge">&lt;/&gt;</div>
                                        <div class="ps-app-meta">
                                            <span class="ps-app-name">${escapeHtml(a.nickname)}</span>
                                            <span class="ps-app-kind">${escapeHtml(a.platform)}</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="ps-app-detail">
                                <div>
                                    <div class="ps-app-field-label">Pseudo de l'application</div>
                                    <div class="ps-app-field-value">
                                        ${editingProjectSettingsField === 'appNickname'
                ? `<input id="psInlineEditor" class="ps-inline-input" value="${escapeHtml(activeApp.nickname)}"><button class="ps-inline-save" onclick="saveProjectSettingsField('appNickname')">OK</button><button class="ps-inline-cancel" onclick="cancelEditProjectSettingsField()">Annuler</button>`
                : `<span>${escapeHtml(activeApp.nickname)}</span><button type="button" class="ps-edit-btn" onclick="startEditProjectSettingsField('appNickname')" title="Modifier">✎</button>`}
                                    </div>
                                </div>
                                <div>
                                    <div class="ps-app-field-label">ID de l'application</div>
                                    <div class="ps-app-field-value">
                                        <span class="ps-copy-val" onclick="copyProjectSettingsValue('${escapeHtml(activeApp.appId)}', 'ID de l\\'application')">${escapeHtml(activeApp.appId)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
    }

    container.innerHTML = `
                <div class="ps-main-scroll">
                    <div class="ps-header">
                        <h1 class="ps-page-title">Paramètres du projet</h1>
                        <div class="ps-tabs-bar" role="tablist">
                            ${tabsHtml}
                        </div>
                    </div>
                    <div class="ps-body">
                        ${bodyHtml}
                    </div>
                </div>
                ${renderConsoleRightRailHtml()}
            `;
    if (activeProjectSettingsTab === 'ai' && window.MathiasAI && typeof window.MathiasAI.mountSettings === 'function') {
        window.MathiasAI.mountSettings();
    } else if (activeProjectSettingsTab === 'general') {
        mountSettingsGlobalThemeStudio();
    } else if (activeProjectSettingsTab === 'privacy') {
        mountPrivacyBackupCenter();
    }
    tabRenderedVersion['tab-settings'] = appDataVersion;
}

function openSettingsSubOption(optionName) {
    if (optionName === 'Alertes') {
        openAiServicesPage('alerts');
    } else if (optionName === "Intégration d'IA" || optionName === "Intégration d'outils") {
        openAiServicesPage('integrations');
    } else if (optionName === 'Outils' || optionName === 'Logiciel') {
        openAiServicesPage('software');
    } else if (optionName === 'Général') {
        openProjectSettingsPage('general');
    } else if (optionName === 'Compte My Reality') {
        openProjectSettingsPage('account');
    } else if (optionName === 'Confidentialité des données') {
        openProjectSettingsPage('privacy');
    } else {
        openProjectSettingsPage('general');
    }
}

function openProfileModal() {
    updateStats();
    if (window.QuantumLeapStudio && typeof window.QuantumLeapStudio.render === 'function') {
        window.QuantumLeapStudio.render();
    }
    document.getElementById('profileModal').style.display = 'flex';
}

// ==========================================
// 11. STATISTIQUES GLOBALES & PROFIL
// ==========================================
function updateStats() {
    const totalScore = appData.pillars.reduce((acc, p) => acc + p.score, 0);
    const avg = (totalScore / appData.pillars.length).toFixed(1);
    const elBal = document.getElementById('statBalance');
    if (elBal) elBal.innerText = `${avg} / 10`;

    const todayStr = appData.currentDate || new Date().toISOString().slice(0, 10);
    const habitsDone = appData.habits.filter(h => h.history && h.history[todayStr]).length;
    const elHab = document.getElementById('statHabits');
    if (elHab) elHab.innerText = `${habitsDone} / ${appData.habits.length}`;

    const elProj = document.getElementById('statProjects');
    if (elProj) elProj.innerText = `${appData.projects.length} Projets`;

    // Mise à jour de la colonne latérale gauche
    const elSideBal = document.getElementById('sidebarBalance');
    if (elSideBal) elSideBal.innerText = `${avg} / 10`;

    const elSideHab = document.getElementById('sidebarHabits');
    if (elSideHab) elSideHab.innerText = `${habitsDone} / ${appData.habits.length}`;

    const elSideProj = document.getElementById('sidebarProjects');
    if (elSideProj) elSideProj.innerText = `${appData.projects.length} Actif${appData.projects.length > 1 ? 's' : ''}`;

    const notesCount = (appData.notes && appData.notes.pages) ? appData.notes.pages.length : 0;
    const elSprint = document.getElementById('statSprintTime');
    if (elSprint) elSprint.innerText = `${notesCount} Page${notesCount > 1 ? 's' : ''}`;
}

// ==========================================
// 12. SAUVEGARDE COMPLÈTE LOCALE (CLÉ USB), EXPORT, IMPORT & UTILITAIRES
// ==========================================
const VAULT_BLOBS_DB_NAME = 'my_reality_vault_blobs';
const VAULT_BLOBS_STORE = 'blobs';

function formatBytesCompact(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} o`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} Ko`;
    return `${(n / (1024 * 1024)).toFixed(2)} Mo`;
}

function formatBackupDateFr(isoStr) {
    if (!isoStr) return 'Aucune encore';
    try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return String(isoStr);
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
            ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
        return String(isoStr);
    }
}

function getLocalBackupStats() {
    let keyCount = 0;
    let totalBytes = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (!k) continue;
            const v = localStorage.getItem(k) || '';
            keyCount++;
            totalBytes += (k.length + v.length) * 2;
        }
    } catch (e) { }
    return {
        keyCount,
        totalBytes,
        formattedSize: formatBytesCompact(totalBytes)
    };
}

function showPrivacyBackupStatus(message, tone = 'info') {
    const el = document.getElementById('psBackupStatusBanner');
    if (!el) return;
    el.textContent = message;
    el.className = `ps-backup-status is-visible is-${tone}`;
}

function togglePrivacyBackupPasteBox() {
    const box = document.getElementById('psBackupPasteBox');
    if (!box) return;
    const willOpen = !box.classList.contains('is-open');
    box.classList.toggle('is-open', willOpen);
    if (willOpen) {
        const ta = document.getElementById('psBackupPasteInput');
        if (ta) setTimeout(() => ta.focus(), 40);
    }
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(reader.error || new Error('Erreur lecture média'));
        reader.readAsDataURL(blob);
    });
}

function dataUrlToBlob(dataUrl, fallbackMime) {
    const parts = String(dataUrl || '').split(',');
    const header = parts[0] || '';
    const b64 = parts[1] || '';
    const mimeMatch = header.match(/data:([^;]+);base64/i);
    const mime = (mimeMatch && mimeMatch[1]) || fallbackMime || 'application/octet-stream';
    const binStr = atob(b64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
}

function openVaultBlobsDb() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            resolve(null);
            return;
        }
        const req = indexedDB.open(VAULT_BLOBS_DB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(VAULT_BLOBS_STORE)) {
                db.createObjectStore(VAULT_BLOBS_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function inspectVaultBlobsSummary() {
    try {
        const db = await openVaultBlobsDb();
        if (!db || !db.objectStoreNames.contains(VAULT_BLOBS_STORE)) {
            if (db) db.close();
            return { count: 0, totalBytes: 0 };
        }
        return await new Promise((resolve, reject) => {
            let count = 0;
            let totalBytes = 0;
            const tx = db.transaction(VAULT_BLOBS_STORE, 'readonly');
            const req = tx.objectStore(VAULT_BLOBS_STORE).openCursor();
            req.onsuccess = (e) => {
                const cursor = e.target.result;
                if (cursor) {
                    count++;
                    const val = cursor.value;
                    if (val && typeof val.size === 'number') totalBytes += val.size;
                    cursor.continue();
                }
            };
            tx.oncomplete = () => { db.close(); resolve({ count, totalBytes }); };
            tx.onerror = () => { db.close(); reject(tx.error); };
        });
    } catch (e) {
        return { count: 0, totalBytes: 0 };
    }
}

async function readAllVaultBlobsForBackup() {
    const entries = {};
    let count = 0;
    let totalBytes = 0;
    try {
        const db = await openVaultBlobsDb();
        if (!db || !db.objectStoreNames.contains(VAULT_BLOBS_STORE)) {
            if (db) db.close();
            return { count: 0, totalBytes: 0, entries };
        }
        const rawItems = await new Promise((resolve, reject) => {
            const items = [];
            const tx = db.transaction(VAULT_BLOBS_STORE, 'readonly');
            const req = tx.objectStore(VAULT_BLOBS_STORE).openCursor();
            req.onsuccess = (e) => {
                const cursor = e.target.result;
                if (cursor) {
                    items.push({ key: String(cursor.key), value: cursor.value });
                    cursor.continue();
                }
            };
            tx.oncomplete = () => { db.close(); resolve(items); };
            tx.onerror = () => { db.close(); reject(tx.error); };
        });

        for (const item of rawItems) {
            if (item.value instanceof Blob) {
                const dataUrl = await blobToDataUrl(item.value);
                entries[item.key] = {
                    kind: 'blob',
                    mime: item.value.type || 'application/octet-stream',
                    size: item.value.size || 0,
                    dataUrl
                };
                count++;
                totalBytes += item.value.size || 0;
            } else if (item.value !== undefined) {
                entries[item.key] = { kind: 'raw', value: item.value };
                count++;
            }
        }
    } catch (err) {
        console.warn('Lecture médias coffre-fort pour sauvegarde:', err);
    }
    return { count, totalBytes, entries };
}

async function restoreAllVaultBlobsFromBackup(vaultBlobsObj) {
    if (!vaultBlobsObj || !vaultBlobsObj.entries || typeof vaultBlobsObj.entries !== 'object') {
        return 0;
    }
    const keys = Object.keys(vaultBlobsObj.entries);
    if (keys.length === 0) return 0;

    const prepared = [];
    for (const key of keys) {
        const item = vaultBlobsObj.entries[key];
        if (!item) continue;
        if (item.kind === 'blob' && item.dataUrl) {
            prepared.push({ key, value: dataUrlToBlob(item.dataUrl, item.mime) });
        } else if (item.kind === 'raw') {
            prepared.push({ key, value: item.value });
        }
    }

    const db = await openVaultBlobsDb();
    if (!db) return 0;
    return await new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_BLOBS_STORE, 'readwrite');
        const store = tx.objectStore(VAULT_BLOBS_STORE);
        store.clear();
        for (const entry of prepared) {
            store.put(entry.value, entry.key);
        }
        tx.oncomplete = () => { db.close(); resolve(prepared.length); };
        tx.onerror = () => { db.close(); reject(tx.error); };
        tx.onabort = () => { db.close(); reject(tx.error); };
    });
}

function saveAppDataToIndexedDBPromise(dataObj) {
    return new Promise((resolve) => {
        if (!window.indexedDB) { resolve(); return; }
        try {
            const req = indexedDB.open('LifeOS_Chiron_Database', 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('app_state')) {
                    db.createObjectStore('app_state', { keyPath: 'id' });
                }
            };
            req.onsuccess = (e) => {
                const db = e.target.result;
                try {
                    const tx = db.transaction('app_state', 'readwrite');
                    tx.objectStore('app_state').put({
                        id: 'current_life_os_data',
                        data: dataObj,
                        updatedAt: new Date().toISOString()
                    });
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => { db.close(); resolve(); };
                } catch (err) {
                    db.close();
                    resolve();
                }
            };
            req.onerror = () => resolve();
        } catch (err) {
            resolve();
        }
    });
}

async function buildFullLocalBackupPayload(options = {}) {
    const includeMedia = options.includeMedia !== false;
    const nowIso = new Date().toISOString();

    // Enregistrer la date de dernière sauvegarde dans les réglages avant export
    ensureProjectSettings();
    if (!appData.projectSettings.privacy) {
        appData.projectSettings.privacy = { localOnlyStorage: true, confirmDeletes: true, telemetryDisabled: true };
    }
    appData.projectSettings.privacy.localOnlyStorage = true;
    appData.projectSettings.privacy.lastBackupAt = nowIso;
    flushStorageNow();

    const localStorageDump = {};
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (!k) continue;
            localStorageDump[k] = localStorage.getItem(k);
        }
    } catch (e) { }
    // Garantir que my_life_os_data reflète toujours l'état mémoire courant
    localStorageDump['my_life_os_data'] = JSON.stringify(appData);

    const vaultBlobs = includeMedia
        ? await readAllVaultBlobsForBackup()
        : { count: 0, totalBytes: 0, entries: {} };

    const projectName = (appData.projectSettings && appData.projectSettings.projectName) || 'My Reality';
    return {
        __myRealityBackup: true,
        formatVersion: 2,
        appName: 'My Reality — Agenda Pro',
        projectName,
        exportedAt: nowIso,
        stats: {
            localStorageKeys: Object.keys(localStorageDump).length,
            vaultBlobsCount: vaultBlobs.count,
            vaultBlobsBytes: vaultBlobs.totalBytes,
            includesMedia: includeMedia
        },
        localStorage: localStorageDump,
        vaultBlobs
    };
}

async function exportFullLocalBackup() {
    const cb = document.getElementById('psBackupIncludeMedia');
    const includeMedia = cb ? !!cb.checked : true;
    const btn = document.getElementById('psBtnDownloadFullBackup');
    if (btn) btn.disabled = true;
    showPrivacyBackupStatus('Préparation de votre sauvegarde complète (tous les modules locaux)...', 'info');

    try {
        const payload = await buildFullLocalBackupPayload({ includeMedia });
        const jsonStr = JSON.stringify(payload, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const now = new Date();
        const datePart = now.toISOString().slice(0, 10);
        const timePart = `${String(now.getHours()).padStart(2, '0')}h${String(now.getMinutes()).padStart(2, '0')}`;
        const fileName = `My_Reality_Sauvegarde_Complete_${datePart}_${timePart}.json`;

        const dlAnchor = document.createElement('a');
        dlAnchor.href = url;
        dlAnchor.download = fileName;
        document.body.appendChild(dlAnchor);
        dlAnchor.click();
        dlAnchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);

        const lastEl = document.getElementById('psPrivLastBackup');
        if (lastEl) lastEl.textContent = formatBackupDateFr(payload.exportedAt);

        const mediaTxt = payload.stats.vaultBlobsCount > 0
            ? ` + ${payload.stats.vaultBlobsCount} média(s)/fichier(s)`
            : '';
        showPrivacyBackupStatus(
            `✓ Sauvegarde téléchargée (${fileName} · ${formatBytesCompact(blob.size)} · ${payload.stats.localStorageKeys} module(s)${mediaTxt}). Copiez maintenant ce fichier sur votre clé USB !`,
            'ok'
        );
        logActivity("Système", `Sauvegarde complète exportée (${fileName})`);
    } catch (err) {
        console.error('Erreur export sauvegarde complète:', err);
        showPrivacyBackupStatus(`Erreur lors de l'export : ${err && err.message ? err.message : 'inconnue'}.`, 'err');
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function copyFullLocalBackupText() {
    showPrivacyBackupStatus('Préparation du texte de sauvegarde...', 'info');
    try {
        const payload = await buildFullLocalBackupPayload({ includeMedia: false });
        const jsonStr = JSON.stringify(payload);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(jsonStr);
        } else {
            const ta = document.createElement('textarea');
            ta.value = jsonStr;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        }
        const lastEl = document.getElementById('psPrivLastBackup');
        if (lastEl) lastEl.textContent = formatBackupDateFr(payload.exportedAt);
        showPrivacyBackupStatus(
            `✓ Sauvegarde complète copiée dans le presse-papiers (${formatBytesCompact(jsonStr.length)} · ${payload.stats.localStorageKeys} module(s)). Vous pouvez la coller dans un fichier sur votre clé USB ou directement dans la zone de restauration d'un autre PC.`,
            'ok'
        );
        logActivity("Système", "Sauvegarde complète copiée dans le presse-papiers");
    } catch (err) {
        showPrivacyBackupStatus('Impossible de copier automatiquement. Utilisez le bouton « Télécharger ma sauvegarde complète (.json) ».', 'err');
    }
}

async function restoreFullLocalBackupFromString(rawText, sourceLabel = 'fichier') {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
        showPrivacyBackupStatus('Aucune donnée détectée. Sélectionnez un fichier .json ou collez le contenu de votre sauvegarde.', 'err');
        return;
    }

    let parsed;
    try {
        parsed = JSON.parse(trimmed);
    } catch (err) {
        showPrivacyBackupStatus('Fichier ou texte JSON invalide. Vérifiez qu’il s’agit bien d’une sauvegarde My Reality (.json).', 'err');
        alert('Fichier ou texte de sauvegarde JSON invalide.');
        return;
    }

    // Cas 1 : Sauvegarde complète v2 (__myRealityBackup)
    if (parsed && parsed.__myRealityBackup === true && parsed.localStorage && typeof parsed.localStorage === 'object') {
        const keys = Object.keys(parsed.localStorage);
        const blobCount = (parsed.vaultBlobs && parsed.vaultBlobs.entries) ? Object.keys(parsed.vaultBlobs.entries).length : 0;
        const dateInfo = parsed.exportedAt ? formatBackupDateFr(parsed.exportedAt) : 'date inconnue';
        const confirmMsg =
            `Restaurer votre sauvegarde complète My Reality ?\n\n` +
            `• Source : ${sourceLabel}\n` +
            `• Date de sauvegarde : ${dateInfo}\n` +
            `• Modules inclus : ${keys.length} clé(s) locale(s)` +
            (blobCount > 0 ? `\n• Médias / fichiers Coffre-fort : ${blobCount}` : '') +
            `\n\nToutes les données actuelles de cet ordinateur seront remplacées par celles de votre sauvegarde.`;

        if (!confirm(confirmMsg)) {
            showPrivacyBackupStatus('Restauration annulée. Aucune donnée n’a été modifiée.', 'info');
            return;
        }

        showPrivacyBackupStatus('Restauration complète en cours (modules locaux + coffre-fort)...', 'info');

        try {
            if (_storageSaveTimer) { clearTimeout(_storageSaveTimer); _storageSaveTimer = null; }
            if (_idbSaveTimer) { clearTimeout(_idbSaveTimer); _idbSaveTimer = null; }

            // Nettoyer les anciennes clés My Reality avant de réinjecter celles de la sauvegarde
            const existingKeys = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k) existingKeys.push(k);
            }
            existingKeys.forEach(k => {
                if (k === 'my_life_os_data' || k === 'todo_temporaire_v1' || k.startsWith('my_reality_')) {
                    try { localStorage.removeItem(k); } catch (e) { }
                }
            });

            // Restaurer chaque clé locale
            let quotaWarnings = 0;
            for (const k of keys) {
                const val = parsed.localStorage[k];
                if (val === undefined || val === null) continue;
                try {
                    localStorage.setItem(k, typeof val === 'string' ? val : JSON.stringify(val));
                } catch (e) {
                    quotaWarnings++;
                    console.warn(`Impossible d'écrire la clé ${k}:`, e);
                }
            }

            // Mettre à jour appData en mémoire + IndexedDB principal pour éviter tout écrasement au reload
            if (parsed.localStorage['my_life_os_data']) {
                try {
                    appData = JSON.parse(parsed.localStorage['my_life_os_data']);
                    await saveAppDataToIndexedDBPromise(appData);
                } catch (e) { }
            }

            // Restaurer les médias binaires du Coffre-fort si inclus
            let restoredBlobs = 0;
            if (blobCount > 0) {
                restoredBlobs = await restoreAllVaultBlobsFromBackup(parsed.vaultBlobs);
            }

            showPrivacyBackupStatus(
                `✓ Restauration réussie (${keys.length} module(s)${restoredBlobs > 0 ? ` + ${restoredBlobs} média(s)` : ''}${quotaWarnings > 0 ? `, ${quotaWarnings} avertissement(s) quota` : ''}). Rechargement de votre agenda…`,
                'ok'
            );
            setTimeout(() => {
                window.location.reload();
            }, 700);
        } catch (err) {
            console.error('Erreur restauration complète:', err);
            showPrivacyBackupStatus(`Erreur pendant la restauration : ${err && err.message ? err.message : 'inconnue'}.`, 'err');
        }
        return;
    }

    // Cas 2 : Ancienne sauvegarde appData seule (rétrocompatibilité)
    if (parsed && typeof parsed === 'object' && (Array.isArray(parsed.pillars) || Array.isArray(parsed.projects) || parsed.dailyPlans || parsed.notes)) {
        if (!confirm(`Restaurer cette sauvegarde (format agenda classique) depuis ${sourceLabel} ? Les données principales actuelles seront remplacées.`)) {
            showPrivacyBackupStatus('Restauration annulée.', 'info');
            return;
        }
        appData = parsed;
        flushStorageNow();
        await saveAppDataToIndexedDBPromise(appData);
        showPrivacyBackupStatus('✓ Sauvegarde classique restaurée avec succès ! Rechargement…', 'ok');
        setTimeout(() => window.location.reload(), 650);
        return;
    }

    // Cas 3 : Sauvegarde spécifique du Coffre-fort seul
    if (parsed && parsed.app === 'my-reality-vault' && parsed.data) {
        if (!confirm('Ce fichier est une sauvegarde du module Stockage principal (Coffre-fort). Voulez-vous la restaurer ?')) {
            return;
        }
        localStorage.setItem('my_reality_vault_v1', JSON.stringify(parsed.data));
        showPrivacyBackupStatus('✓ Sauvegarde du Coffre-fort restaurée ! Rechargement…', 'ok');
        setTimeout(() => window.location.reload(), 650);
        return;
    }

    showPrivacyBackupStatus('Ce fichier JSON ne correspond pas à une sauvegarde My Reality reconnue.', 'err');
    alert('Ce fichier JSON ne correspond pas à une sauvegarde My Reality reconnue.');
}

function restoreBackupFromFile(file) {
    if (!file) return;
    showPrivacyBackupStatus(`Lecture du fichier « ${file.name} »…`, 'info');
    const reader = new FileReader();
    reader.onload = function (e) {
        restoreFullLocalBackupFromString(e.target.result, file.name);
    };
    reader.onerror = function () {
        showPrivacyBackupStatus(`Impossible de lire le fichier « ${file.name} ».`, 'err');
    };
    reader.readAsText(file);
}

function restoreBackupFromPastedText() {
    const ta = document.getElementById('psBackupPasteInput');
    if (!ta) return;
    restoreFullLocalBackupFromString(ta.value, 'texte collé');
}

function mountPrivacyBackupCenter() {
    // Mettre à jour la taille exacte des médias IndexedDB de façon asynchrone
    inspectVaultBlobsSummary().then(info => {
        const el = document.getElementById('psPrivVaultSize');
        if (!el) return;
        if (info.count > 0) {
            el.textContent = `${info.count} fichier${info.count > 1 ? 's' : ''} (${formatBytesCompact(info.totalBytes)})`;
        } else {
            el.textContent = '0 fichier binaire';
        }
    });

    const dropzone = document.getElementById('psBackupDropzone');
    if (!dropzone || dropzone.dataset.bound === '1') return;
    dropzone.dataset.bound = '1';

    ['dragenter', 'dragover'].forEach(evtName => {
        dropzone.addEventListener(evtName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.add('is-dragover');
        });
    });
    ['dragleave', 'drop'].forEach(evtName => {
        dropzone.addEventListener(evtName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.remove('is-dragover');
        });
    });
    dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length > 0) {
            restoreBackupFromFile(files[0]);
        }
    });
    dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const inp = document.getElementById('psBackupFileInput');
            if (inp) inp.click();
        }
    });
}

function exportData() {
    return exportFullLocalBackup();
}

function importData(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;
    restoreBackupFromFile(file);
    try { event.target.value = ''; } catch (e) { }
}

function resetToSample() {
    if (confirm("Réinitialiser avec les données d'exemple Bugatti Chiron ? Toutes les modifications locales non exportées seront écrasées.")) {
        appData = JSON.parse(JSON.stringify(defaultData));
        saveToStorage(true);
        init();
        logActivity("Système", "Réinitialisation aux données d'exemple effectuée");
    }
}

function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.style.display = 'none';
    if (modalId === 'addDayEventModal' && typeof restoreDayEventModalToBody === 'function') {
        restoreDayEventModalToBody();
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// INITIALISATION AU CHARGEMENT DE LA PAGE
// ==========================================
// VAGUE CONTINUE DE POUDRE & PARTICULES BLANCHES (IDENTIQUE À L'IMAGE)
// ==========================================
let spiritualCanvas = null;
let spiritualCtx = null;
let spiritualWaveParticles = [];
let spiritualMistPuffs = [];
let spiritualAnimationId = null;
let spiritualMouse = { x: -1000, y: -1000, active: false };
let spiritualWaveTime = 0;

// Fonction d'onde continue harmonique simulant la courbure de la vague de farine
function getWaveY(x, time, w, h) {
    const baseY = h * 0.48;
    const wave1 = Math.sin((x * 0.0016) + (time * 0.75)) * (h * 0.13);
    const wave2 = Math.cos((x * 0.0032) - (time * 0.45)) * (h * 0.065);
    const wave3 = Math.sin((x * 0.0007) + (time * 0.3)) * (h * 0.08);
    return baseY + wave1 + wave2 + wave3;
}

function initSpiritualParticles() {
    // Animation de particules retirée à la demande de l'utilisateur
    if (spiritualAnimationId) {
        cancelAnimationFrame(spiritualAnimationId);
        spiritualAnimationId = null;
    }
    return;
    spiritualCanvas = document.getElementById('spiritualParticlesCanvas');
    if (!spiritualCanvas) return;
    spiritualCtx = spiritualCanvas.getContext('2d');
    if (!spiritualCtx) return;

    function resizeCanvas() {
        if (!spiritualCanvas) return;
        spiritualCanvas.width = window.innerWidth;
        spiritualCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    window.addEventListener('mousemove', (e) => {
        spiritualMouse.x = e.clientX;
        spiritualMouse.y = e.clientY;
        spiritualMouse.active = true;
    });
    window.addEventListener('mouseleave', () => {
        spiritualMouse.active = false;
    });

    const w = window.innerWidth || 1920;
    const h = window.innerHeight || 1080;

    // 1. Particules de farine / poussière blanche (1350 grains pour reproduire la texture de la photo)
    const count = Math.min(1500, Math.max(850, Math.floor((w * h) / 1300)));
    spiritualWaveParticles = [];
    for (let i = 0; i < count; i++) {
        spiritualWaveParticles.push(createWaveGrain(w, h, true));
    }

    // 2. Bouffées de brume blanche cotonneuse pour la crête dense de la vague
    const mistCount = 50;
    spiritualMistPuffs = [];
    for (let i = 0; i < mistCount; i++) {
        spiritualMistPuffs.push({
            x: Math.random() * w,
            offsetY: (Math.random() - 0.28) * 75,
            radius: Math.random() * 65 + 30,
            vx: -(Math.random() * 0.9 + 0.65),
            alpha: Math.random() * 0.045 + 0.02,
            pulse: Math.random() * Math.PI * 2,
            pulseSpeed: Math.random() * 0.02 + 0.008
        });
    }

    if (spiritualAnimationId) cancelAnimationFrame(spiritualAnimationId);
    animateSpiritualWave();
}

function createWaveGrain(w, h, randomInit = false) {
    const x = randomInit ? Math.random() * (w + 120) : (w + Math.random() * 60);
    const time = spiritualWaveTime;
    const waveCenterY = getWaveY(x, time, w, h);

    // Dispersion asymétrique : crête dense avec fanning out vers le haut et l'extérieur
    const spreadFactor = Math.pow(Math.random(), 2.1);
    const dir = Math.random() < 0.68 ? -1 : 1;
    const offsetY = dir * spreadFactor * (h * 0.28);

    const randType = Math.random();
    let size = Math.random() * 1.0 + 0.4;
    let baseAlpha = Math.random() * 0.7 + 0.25;
    let type = 'fine';

    if (randType > 0.84 && randType <= 0.96) {
        type = 'spark';
        size = Math.random() * 1.6 + 1.2;
        baseAlpha = Math.random() * 0.4 + 0.6;
    } else if (randType > 0.96) {
        type = 'glow';
        size = Math.random() * 2.3 + 1.8;
        baseAlpha = Math.random() * 0.3 + 0.7;
    }

    return {
        x,
        y: waveCenterY + offsetY,
        offsetY,
        vx: -(Math.random() * 1.35 + 0.75), // balayage continu vers la gauche
        vy: (Math.random() - 0.5) * 0.3,
        size,
        baseAlpha,
        alpha: baseAlpha,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        type
    };
}

function animateSpiritualWave() {
    if (!spiritualCtx || !spiritualCanvas) return;
    const w = spiritualCanvas.width;
    const h = spiritualCanvas.height;
    spiritualWaveTime += 0.015;

    spiritualCtx.clearRect(0, 0, w, h);

    // Halo atmosphérique accompagnant la trajectoire de la vague
    const waveYMid = getWaveY(w * 0.55, spiritualWaveTime, w, h);
    const waveGlow = spiritualCtx.createRadialGradient(w * 0.65, waveYMid, 30, w * 0.65, waveYMid, w * 0.55);
    waveGlow.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
    waveGlow.addColorStop(0.5, 'rgba(10, 10, 10, 0.03)');
    waveGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    spiritualCtx.fillStyle = waveGlow;
    spiritualCtx.fillRect(0, 0, w, h);

    // 1. Rendu des bouffées de brume blanche (texture de crête cotonneuse)
    for (let i = 0; i < spiritualMistPuffs.length; i++) {
        const m = spiritualMistPuffs[i];
        m.x += m.vx;
        m.pulse += m.pulseSpeed;
        if (m.x < -m.radius * 2) {
            m.x = w + m.radius * 2;
        }
        const waveY = getWaveY(m.x, spiritualWaveTime, w, h) + m.offsetY;
        const curAlpha = m.alpha * (0.8 + 0.2 * Math.sin(m.pulse));

        const grad = spiritualCtx.createRadialGradient(m.x, waveY, 0, m.x, waveY, m.radius);
        grad.addColorStop(0, 'rgba(0, 0, 0, ' + curAlpha + ')');
        grad.addColorStop(0.45, 'rgba(10, 14, 20, ' + (curAlpha * 0.5) + ')');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        spiritualCtx.fillStyle = grad;
        spiritualCtx.beginPath();
        spiritualCtx.arc(m.x, waveY, m.radius, 0, Math.PI * 2);
        spiritualCtx.fill();
    }

    // 2. Traitement et déplacement des particules de farine
    const fineParticles = [];
    const sparkParticles = [];
    const glowParticles = [];

    for (let i = 0; i < spiritualWaveParticles.length; i++) {
        const p = spiritualWaveParticles[i];

        p.x += p.vx;
        p.y += p.vy;

        // Suivi organique du relief de la vague
        const targetWaveY = getWaveY(p.x, spiritualWaveTime, w, h) + p.offsetY;
        p.y += (targetWaveY - p.y) * 0.045;

        // Pulsation lumineuse
        p.pulse += p.pulseSpeed;
        p.alpha = p.baseAlpha * (0.7 + 0.3 * Math.sin(p.pulse));

        // Interaction avec la souris (onde d'aura spirituelle)
        if (spiritualMouse.active) {
            const dx = p.x - spiritualMouse.x;
            const dy = p.y - spiritualMouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180 && dist > 0) {
                const force = (180 - dist) / 180;
                const angle = Math.atan2(dy, dx);
                p.x += Math.cos(angle) * force * 2.2;
                p.y += Math.sin(angle) * force * 2.2;
                p.alpha = Math.min(1, p.alpha + force * 0.35);
            }
        }

        // Recyclage continu à droite quand la particule sort à gauche
        if (p.x < -20) {
            Object.assign(p, createWaveGrain(w, h, false));
        }

        if (p.type === 'fine') fineParticles.push(p);
        else if (p.type === 'spark') sparkParticles.push(p);
        else glowParticles.push(p);
    }

    // A. Tracé optimisé des grains fins de particules noires (carbone Bugatti Chiron)
    spiritualCtx.fillStyle = '#000000';
    for (let i = 0; i < fineParticles.length; i++) {
        const p = fineParticles[i];
        spiritualCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        spiritualCtx.fillRect(p.x, p.y, p.size, p.size);
    }

    // B. Tracé des étincelles de carbone noir
    spiritualCtx.fillStyle = '#000000';
    for (let i = 0; i < sparkParticles.length; i++) {
        const p = sparkParticles[i];
        spiritualCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        spiritualCtx.beginPath();
        spiritualCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        spiritualCtx.fill();
    }

    // C. Tracé des pépites de carbone noir avec halo
    for (let i = 0; i < glowParticles.length; i++) {
        const p = glowParticles[i];
        spiritualCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        const radG = spiritualCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.8);
        radG.addColorStop(0, 'rgba(0, 0, 0, 1)');
        radG.addColorStop(0.35, 'rgba(10, 14, 20, 0.7)');
        radG.addColorStop(1, 'rgba(0, 0, 0, 0)');
        spiritualCtx.fillStyle = radG;
        spiritualCtx.beginPath();
        spiritualCtx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
        spiritualCtx.fill();
    }

    spiritualCtx.globalAlpha = 1.0;
    spiritualAnimationId = requestAnimationFrame(animateSpiritualWave);
}

// ==========================================
// PONT TEMPS RÉEL : JEU MY REALITY · FOREST <-> CHRONO AGENDA
// ==========================================
let forestLiveSession = null;
let forestLiveTickInterval = null;
let forestCelebrationEvent = null;
let forestCelebrationTimeout = null;
let forestConfirmAbandon = false;
let forestBridgeInitialized = false;

function formatForestCountdown(remainingSec) {
    const safe = Math.max(0, Math.ceil(remainingSec));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    if (h > 0) {
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function ensureForestIframeLoaded() {
    const iframe = document.getElementById('forestGameIframe');
    if (!iframe) return;
    const currentSrc = iframe.getAttribute('src');
    if (!currentSrc) {
        const targetSrc = iframe.getAttribute('data-src') || './forest_game.html';
        iframe.setAttribute('src', targetSrc);
    }
}

function postToForestGame(message) {
    const iframe = document.getElementById('forestGameIframe');
    if (iframe && iframe.contentWindow && typeof iframe.contentWindow.postMessage === 'function') {
        try {
            iframe.contentWindow.postMessage(message, '*');
        } catch (err) {
            // Ignore cross-origin posting error
        }
    }
}

function openForestGame() {
    switchTab('tab-forest');
}

function openForestGameAndFocus() {
    switchTab('tab-forest');
    postToForestGame({ type: 'MY_REALITY_HOST_FOCUS_ACTIVE' });
}

function updateSidebarForestBadge(remainingSec) {
    const badge = document.getElementById('fbForestLiveBadge');
    const sub = document.getElementById('fbForestPlanSub');
    if (!badge) return;
    if (forestLiveSession) {
        badge.classList.add('forest-live');
        badge.textContent = `🌱 ${formatForestCountdown(remainingSec)}`;
        if (sub) sub.textContent = forestLiveSession.displayName || 'Croissance en cours';
    } else {
        badge.classList.remove('forest-live');
        badge.textContent = 'NOUVEAU';
        if (sub) sub.textContent = 'Sans frais (0 $/...';
    }
}

function renderForestAgendaLiveBar() {
    const bar = document.getElementById('forestAgendaLiveBar');
    if (!bar) return;

    // Mode Célébration (juste après la fin du chrono)
    if (!forestLiveSession && forestCelebrationEvent) {
        const ev = forestCelebrationEvent;
        const isStruct = ev.targetKind === 'structure';
        bar.style.display = 'flex';
        bar.classList.add('celebrating');
        bar.innerHTML = `
                    <div class="forest-evo-strip">
                        <div class="forest-evo-stage-box">
                            <div class="forest-evo-thumb">
                                ${ev.fromPreview ? `<img src="${ev.fromPreview}" alt="Avant">` : '<span>🌱</span>'}
                            </div>
                            <span class="forest-evo-lvl-label">Niv. ${ev.fromLevel}</span>
                        </div>
                        <span class="forest-evo-arrow">➜</span>
                        <div class="forest-evo-stage-box">
                            <div class="forest-evo-thumb target" style="border-color:#34d399; box-shadow:0 0 18px rgba(52,211,153,0.55);">
                                ${ev.toPreview ? `<img src="${ev.toPreview}" alt="Évolué">` : '<span>🌸</span>'}
                            </div>
                            <span class="forest-evo-lvl-label gold">Niv. ${ev.toLevel}/${ev.maxLevel || 5}</span>
                        </div>
                    </div>
                    <div class="forest-evo-center">
                        <div class="forest-evo-title-row">
                            <span class="forest-live-dot" style="background:#ffe082; box-shadow:0 0 10px #ffe082;"></span>
                            <span class="forest-live-badge" style="color:#ffe082; border-color:rgba(255,224,130,0.55); background:rgba(255,224,130,0.16);">
                                ✨ ${isStruct ? 'Construction accomplie' : 'Floraison accomplie !'}
                            </span>
                            <span class="forest-live-species">${escapeHtml(ev.displayName)}</span>
                            <span class="forest-live-level-pill">
                                ${ev.levelsGained > 0 ? `+${ev.levelsGained} niv. (Niv. ${ev.toLevel}/${ev.maxLevel || 5})` : `${ev.progressPercent || 100}% accompli`}
                            </span>
                        </div>
                        <div style="font-size:0.75rem; color:#d1fae5;">
                            ${escapeHtml(ev.stageTitleTo || 'Évolution réussie')} — Session enregistrée automatiquement dans votre Agenda du jour.
                        </div>
                    </div>
                    <div class="forest-evo-right">
                        <div class="forest-agenda-actions">
                            <button class="forest-btn-open" onclick="dismissForestCelebration(); openForestGame();">🌳 Voir dans le Jeu</button>
                            <button class="forest-btn-abandon" style="color:#e2e8f0; border-color:rgba(255,255,255,0.22); background:rgba(255,255,255,0.08);" onclick="dismissForestCelebration()" title="Fermer">✕</button>
                        </div>
                    </div>
                `;
        return;
    }

    // Aucune session active : masquer totalement la barre pour garder l'Agenda 100% épuré
    if (!forestLiveSession) {
        bar.style.display = 'none';
        bar.classList.remove('celebrating');
        bar.innerHTML = '';
        return;
    }

    const s = forestLiveSession;
    const isStruct = s.targetKind === 'structure';
    const maxLvl = s.maxLevel || 5;
    const previewTargetLvl = s.levelsGained > 0
        ? Math.max(s.fromLevel, Math.min(maxLvl, s.targetLevel))
        : Math.min(maxLvl, s.fromLevel + 1);
    const remaining = Math.max(0, (s.endsAt - Date.now()) / 1000);
    const progress = s.durationSeconds > 0
        ? Math.max(0, Math.min(1, 1 - remaining / s.durationSeconds))
        : 1;
    const ringRadius = 24;
    const ringCirc = 2 * Math.PI * ringRadius;
    const dashOffset = ringCirc * (1 - progress);

    let pipsHtml = '';
    for (let lvl = 1; lvl <= maxLvl; lvl++) {
        let cls = 'forest-evo-pip';
        if (lvl <= s.fromLevel) cls += ' done';
        else if (lvl <= previewTargetLvl) cls += ' active-growing';
        pipsHtml += `<div class="${cls}"></div>`;
    }

    const abandonHtml = forestConfirmAbandon
        ? `
                    <button class="forest-btn-abandon" style="background:rgba(255,255,255,0.1); color:#e2e8f0; border-color:rgba(255,255,255,0.25);" onclick="cancelAbandonForestSession()">Continuer</button>
                    <button class="forest-btn-abandon" style="background:#dc2626; color:#ffffff; border-color:#ef4444;" onclick="confirmAbandonForestSession()">Confirmer</button>
                `
        : `<button class="forest-btn-abandon" onclick="requestAbandonForestSession()" title="Abandonner le chrono">✕</button>`;

    bar.style.display = 'flex';
    bar.classList.remove('celebrating');
    bar.innerHTML = `
                <div class="forest-evo-strip">
                    <div class="forest-evo-stage-box">
                        <div class="forest-evo-thumb">
                            ${s.fromPreview ? `<img src="${s.fromPreview}" alt="Départ">` : '<span>🌱</span>'}
                        </div>
                        <span class="forest-evo-lvl-label">${s.fromLevel === 0 ? 'Graine' : `Niv. ${s.fromLevel}`}</span>
                    </div>
                    <span class="forest-evo-arrow">➜</span>
                    <div class="forest-evo-live-medallion" title="Évolution en direct">
                        <svg class="forest-ring-svg" viewBox="0 0 56 56">
                            <circle cx="28" cy="28" r="${ringRadius}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.5"></circle>
                            <circle id="forestLiveRingArc" cx="28" cy="28" r="${ringRadius}" fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${ringCirc.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}"></circle>
                        </svg>
                        <div class="forest-evo-live-img-wrap">
                            <img id="forestLiveEvoImg" src="${s.fromPreview || s.toPreview || ''}" alt="Évolution en direct">
                        </div>
                    </div>
                    <span class="forest-evo-arrow">➜</span>
                    <div class="forest-evo-stage-box">
                        <div class="forest-evo-thumb target">
                            ${s.toPreview ? `<img src="${s.toPreview}" alt="Objectif">` : '<span>🌸</span>'}
                        </div>
                        <span class="forest-evo-lvl-label gold">${previewTargetLvl >= maxLvl ? `★ ${maxLvl}/${maxLvl}` : `Niv. ${previewTargetLvl}/${maxLvl}`}</span>
                    </div>
                </div>

                <div class="forest-evo-center">
                    <div class="forest-evo-title-row">
                        <span class="forest-live-dot"></span>
                        <span class="forest-live-badge">${isStruct ? 'Construction en cours' : 'Croissance en cours'}</span>
                        <span class="forest-live-species">${escapeHtml(s.displayName)}</span>
                        <span class="forest-live-level-pill">
                            ${s.levelsGained > 0 ? `+${s.levelsGained} niv. (${s.fromLevel}→${previewTargetLvl}/${maxLvl})` : `Vers Niv. ${previewTargetLvl}/${maxLvl}`}
                        </span>
                        ${s.task ? `<span class="forest-live-task" title="${escapeHtml(s.task)}">• ${escapeHtml(s.task)}</span>` : ''}
                    </div>
                    <div class="forest-evo-progress-row">
                        <div class="forest-evo-bar-track">
                            <div id="forestLiveBarFill" class="forest-evo-bar-fill" style="width:${(progress * 100).toFixed(1)}%;"></div>
                        </div>
                        <span id="forestLivePct" class="forest-evo-pct">${Math.round(progress * 100)} % accompli</span>
                    </div>
                    <div class="forest-evo-pips-row">
                        <div class="forest-evo-pips">${pipsHtml}</div>
                        <span id="forestLiveStageText">${escapeHtml(s.stageTitleFrom || `Niv. ${s.fromLevel}`)} → ${escapeHtml(s.stageTitleTo || `Niv. ${previewTargetLvl}`)}</span>
                    </div>
                </div>

                <div class="forest-evo-right">
                    <div class="forest-chrono-readout">
                        <span id="forestLiveClock" class="forest-chrono-time">${formatForestCountdown(remaining)}</span>
                        <span class="forest-chrono-sub">${s.isDemo ? 'Test 5s (+1 niv.)' : 'Chrono Agenda'}</span>
                    </div>
                    <div class="forest-agenda-actions">
                        <button class="forest-btn-open" onclick="openForestGameAndFocus()" title="Retourner dans My Reality · Forest">🌳 Jeu</button>
                        ${abandonHtml}
                    </div>
                </div>
            `;
}

function updateForestAgendaLiveTick() {
    if (!forestLiveSession) {
        if (forestLiveTickInterval) {
            clearInterval(forestLiveTickInterval);
            forestLiveTickInterval = null;
        }
        updateSidebarForestBadge(0);
        return;
    }

    const s = forestLiveSession;
    const remaining = Math.max(0, (s.endsAt - Date.now()) / 1000);
    const progress = s.durationSeconds > 0
        ? Math.max(0, Math.min(1, 1 - remaining / s.durationSeconds))
        : 1;

    updateSidebarForestBadge(remaining);

    // Ne pas recalculer le DOM du bandeau Agenda si l'onglet Agenda n'est pas affiché
    if (activeTabId !== 'tab-agenda') {
        if (remaining <= 0.05) {
            postToForestGame({ type: 'MY_REALITY_HOST_COMPLETE_CHECK' });
        }
        return;
    }

    const clockEl = document.getElementById('forestLiveClock');
    if (clockEl) clockEl.textContent = formatForestCountdown(remaining);

    const fillEl = document.getElementById('forestLiveBarFill');
    if (fillEl) fillEl.style.width = `${(progress * 100).toFixed(2)}%`;

    const pctEl = document.getElementById('forestLivePct');
    if (pctEl) pctEl.textContent = `${Math.round(progress * 100)} % accompli`;

    const ringArc = document.getElementById('forestLiveRingArc');
    if (ringArc) {
        const ringCirc = 2 * Math.PI * 24;
        ringArc.setAttribute('stroke-dashoffset', (ringCirc * (1 - progress)).toFixed(2));
    }

    // Animation visuelle d'évolution progressive de la plante dans le médaillon central
    const evoImg = document.getElementById('forestLiveEvoImg');
    const stageTextEl = document.getElementById('forestLiveStageText');
    if (evoImg) {
        const maxLvl = s.maxLevel || 5;
        const targetLvl = s.levelsGained > 0
            ? Math.max(s.fromLevel, Math.min(maxLvl, s.targetLevel))
            : Math.min(maxLvl, s.fromLevel + 1);
        const levelSpan = Math.max(1, targetLvl - s.fromLevel);
        let liveLvl = s.fromLevel;
        if (levelSpan > 1) {
            liveLvl = Math.min(targetLvl, s.fromLevel + Math.floor(progress * (levelSpan + 0.01)));
        } else {
            liveLvl = progress >= 0.55 ? targetLvl : s.fromLevel;
        }
        const stageUrl = (s.stagePreviews && s.stagePreviews[liveLvl]) || (progress >= 0.55 ? s.toPreview : s.fromPreview);
        if (stageUrl && evoImg.getAttribute('src') !== stageUrl) {
            evoImg.setAttribute('src', stageUrl);
        }
        const scaleVal = (0.86 + progress * 0.22).toFixed(2);
        evoImg.style.transform = `scale(${scaleVal})`;

        if (stageTextEl && s.stageTitles) {
            const curTitle = s.stageTitles[liveLvl] || s.stageTitleFrom || `Niv. ${liveLvl}`;
            const destTitle = s.stageTitleTo || `Niv. ${targetLvl}`;
            stageTextEl.textContent = liveLvl >= targetLvl
                ? `✨ ${destTitle} (prêt à éclore !)`
                : `${curTitle} → ${destTitle}`;
        }
    }

    // Réveiller l'iframe si le chrono atteint 00:00 pendant qu'on travaille sur l'Agenda
    if (remaining <= 0.05) {
        postToForestGame({ type: 'MY_REALITY_HOST_COMPLETE_CHECK' });
    }
}

function handleForestSessionStart(session) {
    if (!session) return;
    if (forestCelebrationTimeout) {
        clearTimeout(forestCelebrationTimeout);
        forestCelebrationTimeout = null;
    }
    forestCelebrationEvent = null;
    forestConfirmAbandon = false;
    forestLiveSession = session;

    renderForestAgendaLiveBar();
    updateForestAgendaLiveTick();

    if (forestLiveTickInterval) clearInterval(forestLiveTickInterval);
    forestLiveTickInterval = setInterval(updateForestAgendaLiveTick, 1000);
}

function handleForestSessionComplete(ev) {
    if (!ev) return;
    if (forestLiveTickInterval) {
        clearInterval(forestLiveTickInterval);
        forestLiveTickInterval = null;
    }
    forestLiveSession = null;
    forestConfirmAbandon = false;
    forestCelebrationEvent = ev;
    updateSidebarForestBadge(0);

    // Enregistrer la session de focus accomplie dans l'Agenda du jour
    try {
        const todayStr = appData.currentDate || getTodayDateString();
        const endD = new Date();
        const startD = new Date(endD.getTime() - (ev.durationSeconds || 60) * 1000);
        const fmtHM = (d) => `${String(d.getHours()).padStart(2, '0')}h${String(d.getMinutes()).padStart(2, '0')}`;
        const timeRange = `${fmtHM(startD)} - ${fmtHM(endD)}`;
        const levelText = ev.levelsGained > 0 ? `Niv. ${ev.fromLevel}→${ev.toLevel}/${ev.maxLevel || 5}` : `${ev.progressPercent || 100}%`;
        const entry = {
            id: Date.now(),
            time: timeRange,
            title: `🌱 ${ev.displayName} (${levelText})`,
            desc: ev.task || 'Session Focus My Reality · Forest',
            done: true,
            source: 'forest'
        };
        const dayData = getDayData(todayStr);
        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(entry);
        if (todayStr === (appData.currentDate || getTodayDateString()) && Array.isArray(appData.schedule) && appData.schedule !== dayData.schedule) {
            appData.schedule.push(entry);
        }
        if (typeof logActivity === 'function') {
            logActivity('Focus Forest', `${ev.displayName} (${levelText})`, `${ev.task || 'Session accomplie'} · ${Math.max(1, Math.round((ev.durationSeconds || 60) / 60))} min`);
        }
        if (typeof saveToStorage === 'function') saveToStorage();
        if (typeof renderRealityAgenda === 'function') renderRealityAgenda();
    } catch (err) {
        // Keep UI resilient
    }

    renderForestAgendaLiveBar();

    if (typeof showToast === 'function') {
        showToast(`🌸 ${ev.displayName} a évolué au Niveau ${ev.toLevel}/${ev.maxLevel || 5} !`, 'success');
    }

    if (forestCelebrationTimeout) clearTimeout(forestCelebrationTimeout);
    forestCelebrationTimeout = setTimeout(() => {
        dismissForestCelebration();
    }, 20000);
}

function handleForestSessionAbandon(msg) {
    if (forestLiveTickInterval) {
        clearInterval(forestLiveTickInterval);
        forestLiveTickInterval = null;
    }
    forestLiveSession = null;
    forestCelebrationEvent = null;
    forestConfirmAbandon = false;
    updateSidebarForestBadge(0);
    renderForestAgendaLiveBar();

    if (typeof showToast === 'function' && msg && msg.displayName) {
        showToast(`Session abandonnée : ${msg.displayName}`, 'info');
    }
}

function requestAbandonForestSession() {
    forestConfirmAbandon = true;
    renderForestAgendaLiveBar();
}

function cancelAbandonForestSession() {
    forestConfirmAbandon = false;
    renderForestAgendaLiveBar();
}

function confirmAbandonForestSession() {
    forestConfirmAbandon = false;
    postToForestGame({ type: 'MY_REALITY_HOST_ABANDON_SESSION' });
    handleForestSessionAbandon({ displayName: forestLiveSession ? forestLiveSession.displayName : '' });
}

function dismissForestCelebration() {
    if (forestCelebrationTimeout) {
        clearTimeout(forestCelebrationTimeout);
        forestCelebrationTimeout = null;
    }
    forestCelebrationEvent = null;
    renderForestAgendaLiveBar();
}

function initForestGameBridge() {
    if (forestBridgeInitialized) return;
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    forestBridgeInitialized = true;

    window.addEventListener('message', (e) => {
        const msg = e && e.data;
        if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

        if (msg.type === 'MY_REALITY_FOREST_READY') {
            postToForestGame({
                type: 'MY_REALITY_HOST_INIT',
                savedForestState: appData.forestState || null
            });
        } else if (msg.type === 'MY_REALITY_FOREST_STATE_SYNC' && msg.state) {
            appData.forestState = msg.state;
            if (typeof saveToStorage === 'function') saveToStorage();
        } else if (msg.type === 'MY_REALITY_FOREST_SESSION_START' && msg.session) {
            handleForestSessionStart(msg.session);
        } else if (msg.type === 'MY_REALITY_FOREST_SESSION_COMPLETE' && msg.event) {
            handleForestSessionComplete(msg.event);
        } else if (msg.type === 'MY_REALITY_FOREST_SESSION_ABANDON') {
            handleForestSessionAbandon(msg);
        } else if (msg.type === 'MY_REALITY_FOREST_NAVIGATE_AGENDA') {
            switchTab('tab-agenda');
        }
    });
}

// ==========================================
// CITATION SPIRITUELLE QUOTIDIENNE (HEADER)
// ==========================================
// Citations chargées depuis ./quotes.js

function getDailySpiritualQuote(dateStr) {
    const activeDate = dateStr || (appData && appData.currentDate) || (typeof getTodayDateString === 'function' ? getTodayDateString() : new Date().toISOString().slice(0, 10));
    const total = SPIRITUAL_DAILY_QUOTES.length;
    if (total === 0) return '';

    if (!appData.dailySpiritualQuote || typeof appData.dailySpiritualQuote !== 'object') {
        appData.dailySpiritualQuote = { date: null, index: -1 };
    }

    if (
        appData.dailySpiritualQuote.date !== activeDate ||
        typeof appData.dailySpiritualQuote.index !== 'number' ||
        appData.dailySpiritualQuote.index < 0 ||
        appData.dailySpiritualQuote.index >= total
    ) {
        const prevIndex = appData.dailySpiritualQuote.index;
        let nextIndex = Math.floor(Math.random() * total);
        if (total > 1 && nextIndex === prevIndex) {
            nextIndex = (prevIndex + 1 + Math.floor(Math.random() * (total - 1))) % total;
        }
        appData.dailySpiritualQuote = { date: activeDate, index: nextIndex };
        if (typeof saveToStorage === 'function') saveToStorage();
    }

    return SPIRITUAL_DAILY_QUOTES[appData.dailySpiritualQuote.index];
}

function renderHeaderSpiritualQuote() {
    const el = document.getElementById('headerSpiritualQuoteText');
    if (!el) return;
    const quote = getDailySpiritualQuote();
    el.innerText = `« ${quote} »`;
}

function init() {
    initProCursor();
    initForestGameBridge();
    initSpiritualParticles();
    initIndexedDB();

    // Demande de persistance du stockage sur le PC
    if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().then(granted => {
            console.log("Stockage local permanent Windows :", granted ? "Actif" : "Standard");
        });
    }

    // Enregistrement du Service Worker pour le fonctionnement hors ligne
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => { });
    }

    checkAndHandleDayTransition();
    renderHeaderSpiritualQuote();
    renderRealityAgenda();
    initSettingsFlyout();
    updateGeneralTodoBadge();
    applyAllUiThemes();
    updateStats();
    checkReminderSchedule();

    if (window._lifeOsMinuteInterval) clearInterval(window._lifeOsMinuteInterval);
    window._lifeOsMinuteInterval = setInterval(() => {
        checkAndHandleDayTransition();
        renderHeaderSpiritualQuote();
        checkReminderSchedule();
        if (activeTabId === 'tab-cockpit') {
            renderExecutionSchedule();
        } else if (activeTabId === 'tab-agenda') {
            renderRealityAgenda();
        }
    }, 60000);
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', initProCursor);
}
window.onload = init;
