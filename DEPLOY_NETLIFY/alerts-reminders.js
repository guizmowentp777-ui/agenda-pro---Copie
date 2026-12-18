/* ==========================================================================
   CENTRE D'ALERTES & RAPPELS — MOTEUR COMPLET DE RAPPELS PROGRAMMÉS
   - Rituels quotidiens, hebdomadaires, jours choisis et rappels ponctuels
   - Édition rapide de l'heure en ligne + activation 1 clic + synchronisation ntfy
   - Vue secondaire dédiée aux alertes d'agenda + Bibliothèque de modèles sérieux
   - Persistance fiable dans appData.customReminders (localStorage + IndexedDB + ntfy-server)
   ========================================================================== */
(function (global) {
    'use strict';

    const CATEGORIES = ['Rituels', 'Productivité', 'Appels & Travail', 'Santé', 'Finances', 'Personnel'];

    const ACTION_TARGETS = [
        { id: '', label: 'Aucun raccourci' },
        { id: 'evening-ritual', label: 'Rituel J+1 (Planifier demain)' },
        { id: 'gratitude', label: 'Journal de Gratitude' },
        { id: 'habits', label: 'Habitudes (My Habits)' },
        { id: 'cockpit', label: 'Cockpit du Jour' },
        { id: 'agenda', label: 'Agenda' },
        { id: 'todo', label: 'To-Do Liste' },
        { id: 'projects', label: 'Projets de Vie & Workflows' },
        { id: 'notes', label: 'Notes & Pages Libres' },
        { id: 'programs', label: 'Programmes & Protocoles' },
        { id: 'analytics', label: 'Analytics' }
    ];

    const DAY_LABELS = [
        { dow: 1, short: 'Lun' },
        { dow: 2, short: 'Mar' },
        { dow: 3, short: 'Mer' },
        { dow: 4, short: 'Jeu' },
        { dow: 5, short: 'Ven' },
        { dow: 6, short: 'Sam' },
        { dow: 0, short: 'Dim' }
    ];

    const DEFAULT_REMINDERS = [
        {
            id: 'rem_plan_tomorrow',
            title: 'Planifier la journée de demain (J+1)',
            message: 'Définissez vos 3 victoires capitales, validez vos créneaux et préparez votre note stratégique de demain.',
            time: '20:30',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            dateStr: '',
            category: 'Rituels',
            priority: 'high',
            actionTarget: 'evening-ritual',
            enabled: true
        },
        {
            id: 'rem_gratitude_journal',
            title: 'Remplir le Journal de Gratitude',
            message: 'Prenez 3 minutes pour consigner vos gratitudes du jour, votre leçon clé et votre intention.',
            time: '21:15',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            dateStr: '',
            category: 'Rituels',
            priority: 'normal',
            actionTarget: 'gratitude',
            enabled: true
        },
        {
            id: 'rem_validate_habits',
            title: 'Valider mes Habitudes (My Habits)',
            message: 'Cochez vos habitudes réalisées aujourd’hui et vérifiez votre progression mensuelle.',
            time: '20:00',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            dateStr: '',
            category: 'Rituels',
            priority: 'normal',
            actionTarget: 'habits',
            enabled: true
        },
        {
            id: 'rem_morning_brief',
            title: 'Briefing matinal & Top 3 Victoires',
            message: 'Consultez votre Agenda et vos 3 priorités majeures avant d’ouvrir vos messages.',
            time: '07:45',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            dateStr: '',
            category: 'Productivité',
            priority: 'high',
            actionTarget: 'cockpit',
            enabled: false
        },
        {
            id: 'rem_midday_calls',
            title: 'Point To-Do Liste, Appels & Relances',
            message: 'Passez en revue vos appels à effectuer, suivis clients et tâches prioritaires de l’après-midi.',
            time: '13:30',
            frequency: 'weekdays',
            days: [1, 2, 3, 4, 5],
            dateStr: '',
            category: 'Appels & Travail',
            priority: 'normal',
            actionTarget: 'todo',
            enabled: false
        },
        {
            id: 'rem_weekly_review',
            title: 'Bilan hebdomadaire, Projets & Finances',
            message: 'Analysez votre semaine dans Analytics, mettez à jour vos Projets de Vie et contrôlez votre budget.',
            time: '18:00',
            frequency: 'custom',
            days: [0],
            dateStr: '',
            category: 'Finances',
            priority: 'high',
            actionTarget: 'projects',
            enabled: false
        },
        {
            id: 'rem_hydration_break',
            title: 'Hydratation & Pause Recentrage',
            message: 'Pause de 5 minutes : buvez un grand verre d’eau, relâchez la posture et recentrez votre attention.',
            time: '15:30',
            frequency: 'weekdays',
            days: [1, 2, 3, 4, 5],
            dateStr: '',
            category: 'Santé',
            priority: 'normal',
            actionTarget: '',
            enabled: false
        },
        {
            id: 'rem_evening_reading',
            title: 'Lecture & Protocole du soir',
            message: 'Accordez 20 minutes à votre lecture, formation ou protocole guidé du moment.',
            time: '21:45',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            dateStr: '',
            category: 'Personnel',
            priority: 'normal',
            actionTarget: 'programs',
            enabled: false
        }
    ];

    const QUICK_TEMPLATES = [
        {
            title: 'Appeler / Relancer un contact clé',
            message: 'Passer l’appel prévu et noter immédiatement le compte-rendu dans les Notes.',
            time: '10:30',
            frequency: 'once',
            days: [1, 2, 3, 4, 5],
            category: 'Appels & Travail',
            priority: 'high',
            actionTarget: 'notes'
        },
        {
            title: 'Session Deep Work (zéro distraction)',
            message: 'Mettre le téléphone en mode silencieux et consacrer 90 minutes à la tâche N°1.',
            time: '09:00',
            frequency: 'weekdays',
            days: [1, 2, 3, 4, 5],
            category: 'Productivité',
            priority: 'high',
            actionTarget: 'cockpit'
        },
        {
            title: 'Traitement boîte mail & messages',
            message: 'Traiter les emails importants, réponses urgentes et demandes en attente en 25 minutes.',
            time: '11:30',
            frequency: 'weekdays',
            days: [1, 2, 3, 4, 5],
            category: 'Appels & Travail',
            priority: 'normal',
            actionTarget: 'todo'
        },
        {
            title: 'Contrôle trésorerie & dépenses',
            message: 'Enregistrer les dépenses de la semaine et vérifier les échéances à venir.',
            time: '17:30',
            frequency: 'custom',
            days: [5],
            category: 'Finances',
            priority: 'high',
            actionTarget: 'analytics'
        },
        {
            title: 'Séance de sport / Entraînement',
            message: 'Préparer son équipement et démarrer la séance physique programmée.',
            time: '18:00',
            frequency: 'custom',
            days: [1, 3, 5],
            category: 'Santé',
            priority: 'normal',
            actionTarget: 'habits'
        },
        {
            title: 'Prise de compléments / Routine santé',
            message: 'Prendre ses compléments alimentaires et s’hydrater.',
            time: '08:15',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            category: 'Santé',
            priority: 'normal',
            actionTarget: ''
        },
        {
            title: 'Coupure écrans & préparation sommeil',
            message: 'Fermer les écrans de travail, préparer les affaires de demain et entamer la phase de repos.',
            time: '22:30',
            frequency: 'daily',
            days: [1, 2, 3, 4, 5, 6, 0],
            category: 'Santé',
            priority: 'normal',
            actionTarget: ''
        },
        {
            title: 'Revue mensuelle des objectifs',
            message: 'Évaluer les résultats du mois, ajuster les priorités et réaligner le cap stratégique.',
            time: '10:00',
            frequency: 'custom',
            days: [0],
            category: 'Productivité',
            priority: 'urgent',
            actionTarget: 'projects'
        }
    ];

    const ui = {
        activeTab: 'reminders', // 'reminders' | 'agenda' | 'templates'
        categoryFilter: 'all',
        agendaFilter: 'upcoming', // 'all' | 'upcoming' | 'today' | 'past'
        searchQuery: '',
        editorOpen: false,
        editingId: null,
        draft: null
    };

    const ICONS = {
        bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
        plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
        send: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>',
        sliders: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
        close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
        edit: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
        trash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
        copy: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
        arrowRight: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>'
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function pad2(n) {
        return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
    }

    function todayIso() {
        const d = new Date();
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function getData() {
        if (typeof global.getAppData === 'function') {
            try {
                const d = global.getAppData();
                if (d) return d;
            } catch (e) { }
        }
        return global.appData || null;
    }

    function ensureRemindersData() {
        const data = getData();
        if (!data) return [];
        if (!Array.isArray(data.customReminders)) {
            const preset = DEFAULT_REMINDERS.map((r) => ({ ...r, days: [...r.days] }));
            if (data.settings && data.settings.reminderTime) {
                const planRem = preset.find((r) => r.id === 'rem_plan_tomorrow');
                if (planRem) {
                    planRem.time = data.settings.reminderTime;
                    if (data.settings.reminderEnabled !== undefined) {
                        planRem.enabled = !!data.settings.reminderEnabled;
                    }
                }
            }
            data.customReminders = preset;
            persistAndSync(false);
        }
        return data.customReminders;
    }

    function persistAndSync(triggerImmediateNtfy = true) {
        const data = getData();
        if (data && Array.isArray(data.customReminders) && data.settings) {
            const planRem = data.customReminders.find((r) => r.id === 'rem_plan_tomorrow');
            if (planRem) {
                data.settings.reminderTime = planRem.time || '20:30';
                data.settings.reminderEnabled = !!planRem.enabled;
            }
        }
        if (typeof global.saveToStorage === 'function') {
            try { global.saveToStorage(true); } catch (e) { }
        }
        if (triggerImmediateNtfy && global.NtfyAgendaPush && typeof global.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
            global.NtfyAgendaPush.syncAllAlarmsNow();
        }
    }

    function formatFrequencyLabel(rem) {
        const freq = rem.frequency || 'daily';
        if (freq === 'daily') return 'Tous les jours';
        if (freq === 'weekdays') return 'Lun – Ven';
        if (freq === 'weekends') return 'Sam – Dim';
        if (freq === 'once') {
            if (!rem.dateStr) return 'Date unique';
            return typeof global.formatDateFR === 'function' ? global.formatDateFR(rem.dateStr) : rem.dateStr;
        }
        const days = Array.isArray(rem.days) ? rem.days.map(Number) : [];
        if (days.length === 7) return 'Tous les jours';
        if (!days.length) return 'Aucun jour';
        const ordered = DAY_LABELS.filter((d) => days.includes(d.dow)).map((d) => d.short);
        return ordered.join(', ');
    }

    function formatCountdown(diffMs) {
        if (diffMs < -60000) return 'Échéance passée';
        if (diffMs <= 60000) return 'Imminent (< 1 min)';
        const mins = Math.round(diffMs / 60000);
        if (mins < 60) return `Dans ${mins} min`;
        const hours = Math.floor(mins / 60);
        const remM = mins % 60;
        if (hours < 24) return remM > 0 ? `Dans ${hours}h ${remM}m` : `Dans ${hours}h`;
        const days = Math.floor(hours / 24);
        const remH = hours % 24;
        return remH > 0 ? `Dans ${days}j ${remH}h` : `Dans ${days} jour${days > 1 ? 's' : ''}`;
    }

    function formatNextFireText(tsMs) {
        if (!tsMs) return 'Non planifié';
        const now = new Date();
        const dt = new Date(tsMs);
        const sameDay = dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth() && dt.getDate() === now.getDate();
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const isTmw = dt.getFullYear() === tomorrow.getFullYear() && dt.getMonth() === tomorrow.getMonth() && dt.getDate() === tomorrow.getDate();
        const hhmm = `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
        let dayWord = dt.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
        if (sameDay) dayWord = 'Aujourd’hui';
        else if (isTmw) dayWord = 'Demain';
        return `${dayWord} à ${hhmm} · ${formatCountdown(tsMs - Date.now())}`;
    }

    function getPriorityLabel(prio) {
        if (prio === 'urgent') return 'Urgente';
        if (prio === 'high') return 'Élevée';
        return 'Normale';
    }

    function getActionLabel(targetId) {
        const found = ACTION_TARGETS.find((a) => a.id === targetId);
        return found && found.id ? found.label : '';
    }

    /* ==========================================================================
       ACTIONS UTILISATEUR (CRUD, TOGGLE, HEURE EN LIGNE, NAVIGATION, TEST)
       ========================================================================== */
    function setTab(tab) {
        ui.activeTab = tab || 'reminders';
        render();
    }

    function setCategoryFilter(cat) {
        ui.categoryFilter = cat || 'all';
        render();
    }

    function setAgendaFilter(mode) {
        ui.agendaFilter = mode || 'upcoming';
        render();
    }

    function setSearch(val) {
        ui.searchQuery = String(val || '');
        render();
        const inp = document.getElementById('arSearchInput');
        if (inp) {
            inp.focus();
            try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { }
        }
    }

    function toggleReminder(id, enabled) {
        const list = ensureRemindersData();
        const item = list.find((r) => String(r.id) === String(id));
        if (!item) return;
        item.enabled = !!enabled;
        persistAndSync(true);
        render();
        if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.showToast === 'function') {
            global.NtfyAgendaPush.showToast(
                item.enabled ? `Rappel activé (${item.time}) : ${item.title}` : `Rappel mis en pause : ${item.title}`,
                'ok'
            );
        }
    }

    function updateReminderTimeInline(id, newTime) {
        if (!/^\d{2}:\d{2}$/.test(String(newTime || ''))) return;
        const list = ensureRemindersData();
        const item = list.find((r) => String(r.id) === String(id));
        if (!item) return;
        item.time = newTime;
        persistAndSync(true);
        render();
        if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.showToast === 'function') {
            global.NtfyAgendaPush.showToast(`Horaire mis à jour (${newTime}) et synchronisé : ${item.title}`, 'ok');
        }
    }

    function deleteReminder(id) {
        const data = getData();
        if (!data || !Array.isArray(data.customReminders)) return;
        const idx = data.customReminders.findIndex((r) => String(r.id) === String(id));
        if (idx === -1) return;
        const removed = data.customReminders.splice(idx, 1)[0];
        if (ui.editingId === id) {
            ui.editorOpen = false;
            ui.editingId = null;
            ui.draft = null;
        }
        persistAndSync(true);
        render();
        if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.showToast === 'function') {
            global.NtfyAgendaPush.showToast(`Rappel supprimé : ${removed.title}`, 'ok');
        }
    }

    function testReminderNow(id, btnEl) {
        const list = ensureRemindersData();
        const item = list.find((r) => String(r.id) === String(id));
        if (!item || !global.NtfyAgendaPush || typeof global.NtfyAgendaPush.sendCustomNotificationNow !== 'function') return;
        global.NtfyAgendaPush.sendCustomNotificationNow({
            title: item.title,
            message: item.message || item.title,
            priority: item.priority || 'normal',
            tags: item.priority === 'urgent' ? 'alarm_clock' : 'bell'
        }, btnEl);
    }

    function openCreateEditor(prefill) {
        ui.activeTab = 'reminders';
        ui.editorOpen = true;
        ui.editingId = null;
        ui.draft = {
            title: (prefill && prefill.title) || '',
            message: (prefill && prefill.message) || '',
            time: (prefill && prefill.time) || '20:30',
            frequency: (prefill && prefill.frequency) || 'daily',
            days: (prefill && Array.isArray(prefill.days)) ? [...prefill.days] : [1, 2, 3, 4, 5],
            dateStr: (prefill && prefill.dateStr) || todayIso(),
            category: (prefill && prefill.category) || 'Rituels',
            priority: (prefill && prefill.priority) || 'normal',
            actionTarget: (prefill && prefill.actionTarget) || '',
            enabled: true
        };
        render();
        setTimeout(() => {
            const inp = document.getElementById('arEditTitle');
            if (inp) inp.focus();
        }, 25);
    }

    function openEditEditor(id) {
        const list = ensureRemindersData();
        const item = list.find((r) => String(r.id) === String(id));
        if (!item) return;
        ui.activeTab = 'reminders';
        ui.editorOpen = true;
        ui.editingId = item.id;
        ui.draft = {
            title: item.title || '',
            message: item.message || '',
            time: item.time || '20:30',
            frequency: item.frequency || 'daily',
            days: Array.isArray(item.days) ? [...item.days] : [1, 2, 3, 4, 5],
            dateStr: item.dateStr || todayIso(),
            category: item.category || 'Rituels',
            priority: item.priority || 'normal',
            actionTarget: item.actionTarget || '',
            enabled: item.enabled !== false
        };
        render();
        setTimeout(() => {
            const inp = document.getElementById('arEditTitle');
            if (inp) inp.focus();
        }, 25);
    }

    function closeEditor() {
        ui.editorOpen = false;
        ui.editingId = null;
        ui.draft = null;
        render();
    }

    function captureDraftFromDom() {
        if (!ui.draft) return;
        const g = (id) => document.getElementById(id);
        if (g('arEditTitle')) ui.draft.title = g('arEditTitle').value;
        if (g('arEditMessage')) ui.draft.message = g('arEditMessage').value;
        if (g('arEditTime')) ui.draft.time = g('arEditTime').value;
        if (g('arEditFreq')) ui.draft.frequency = g('arEditFreq').value;
        if (g('arEditDate')) ui.draft.dateStr = g('arEditDate').value;
        if (g('arEditCat')) ui.draft.category = g('arEditCat').value;
        if (g('arEditPrio')) ui.draft.priority = g('arEditPrio').value;
        if (g('arEditTarget')) ui.draft.actionTarget = g('arEditTarget').value;
    }

    function setDraftTime(hhmm) {
        captureDraftFromDom();
        if (!ui.draft) return;
        ui.draft.time = hhmm;
        const el = document.getElementById('arEditTime');
        if (el) el.value = hhmm;
    }

    function setDraftFrequency(freq) {
        captureDraftFromDom();
        if (!ui.draft) return;
        ui.draft.frequency = freq;
        if (freq === 'custom' && (!Array.isArray(ui.draft.days) || !ui.draft.days.length)) {
            ui.draft.days = [1, 2, 3, 4, 5];
        }
        render();
    }

    function toggleDraftDay(dow) {
        captureDraftFromDom();
        if (!ui.draft) return;
        const num = Number(dow);
        const days = Array.isArray(ui.draft.days) ? ui.draft.days.map(Number) : [];
        const idx = days.indexOf(num);
        if (idx >= 0) {
            if (days.length > 1) days.splice(idx, 1);
        } else {
            days.push(num);
        }
        ui.draft.days = days;
        render();
    }

    function saveEditor(ev) {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        captureDraftFromDom();
        if (!ui.draft) return;
        const title = String(ui.draft.title || '').trim();
        if (!title) {
            const inp = document.getElementById('arEditTitle');
            if (inp) inp.focus();
            if (global.NtfyAgendaPush) global.NtfyAgendaPush.showToast('Veuillez saisir un titre pour le rappel.', 'err');
            return;
        }
        const time = /^\d{2}:\d{2}$/.test(String(ui.draft.time || '')) ? ui.draft.time : '20:00';
        const message = String(ui.draft.message || '').trim() || title;
        const freq = ui.draft.frequency || 'daily';
        const dateStr = freq === 'once' ? (ui.draft.dateStr || todayIso()) : '';
        const days = freq === 'daily'
            ? [1, 2, 3, 4, 5, 6, 0]
            : (freq === 'weekdays' ? [1, 2, 3, 4, 5] : (freq === 'weekends' ? [6, 0] : (ui.draft.days && ui.draft.days.length ? [...ui.draft.days] : [1, 2, 3, 4, 5])));

        const list = ensureRemindersData();
        if (ui.editingId) {
            const existing = list.find((r) => String(r.id) === String(ui.editingId));
            if (existing) {
                existing.title = title;
                existing.message = message;
                existing.time = time;
                existing.frequency = freq;
                existing.days = days;
                existing.dateStr = dateStr;
                existing.category = ui.draft.category || 'Rituels';
                existing.priority = ui.draft.priority || 'normal';
                existing.actionTarget = ui.draft.actionTarget || '';
                existing.enabled = ui.draft.enabled !== false;
            }
        } else {
            list.unshift({
                id: 'rem_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                title,
                message,
                time,
                frequency: freq,
                days,
                dateStr,
                category: ui.draft.category || 'Rituels',
                priority: ui.draft.priority || 'normal',
                actionTarget: ui.draft.actionTarget || '',
                enabled: true
            });
        }

        ui.editorOpen = false;
        ui.editingId = null;
        ui.draft = null;
        persistAndSync(true);
        render();
        if (global.NtfyAgendaPush) {
            global.NtfyAgendaPush.showToast(`Rappel enregistré (${time}) et synchronisé avec ntfy.`, 'ok');
        }
    }

    function addFromTemplate(tplIdx) {
        const tpl = QUICK_TEMPLATES[Number(tplIdx)];
        if (!tpl) return;
        openCreateEditor(tpl);
    }

    function navigateToAction(targetId) {
        if (!targetId) return;
        if (typeof global.closeAlertsDrawer === 'function') global.closeAlertsDrawer();

        if (targetId === 'evening-ritual') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-cockpit', true);
            setTimeout(() => {
                if (typeof global.openEveningRitualModal === 'function') global.openEveningRitualModal();
            }, 90);
        } else if (targetId === 'gratitude') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-devperso', true);
            setTimeout(() => {
                const el = document.querySelector('#tab-devperso .gj-section-wrap');
                if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 140);
        } else if (targetId === 'habits') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-devperso', true);
            setTimeout(() => {
                const body = document.querySelector('#tab-devperso .dp-corp-body');
                if (body) body.scrollTop = 0;
            }, 80);
        } else if (targetId === 'cockpit') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-cockpit', true);
        } else if (targetId === 'agenda') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-agenda', true);
        } else if (targetId === 'todo') {
            if (typeof global.openCalendarGeneralTodo === 'function') global.openCalendarGeneralTodo(false);
        } else if (targetId === 'projects') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-projects', true);
        } else if (targetId === 'notes') {
            if (typeof global.switchTab === 'function') global.switchTab('tab-notes', true);
        } else if (targetId === 'programs') {
            if (typeof global.openProgramsDrawer === 'function') global.openProgramsDrawer();
        } else if (targetId === 'analytics') {
            if (typeof global.openAnalyticsDrawer === 'function') global.openAnalyticsDrawer();
        }
    }

    /* ==========================================================================
       RENDU HTML DE L'INTERFACE SÉRIEUSE
       ========================================================================== */
    function renderEditorHtml() {
        if (!ui.editorOpen || !ui.draft) return '';
        const d = ui.draft;
        const isEdit = !!ui.editingId;
        const quickHours = ['07:30', '09:00', '13:00', '18:00', '20:30', '21:15'];
        const freq = d.frequency || 'daily';

        return `
            <form class="ar-editor-panel" onsubmit="window.AlertsRemindersHub.saveEditor(event)">
                <div class="ar-editor-head">
                    <h3>${isEdit ? 'Modifier le rappel programmé' : 'Programmer un nouveau rappel'}</h3>
                    <button type="button" class="ar-btn is-ghost is-sm" onclick="window.AlertsRemindersHub.closeEditor()">${ICONS.close} Annuler</button>
                </div>
                <div class="ar-editor-grid">
                    <div class="ar-editor-col">
                        <div class="ar-field">
                            <label class="ar-label" for="arEditTitle">Intitulé du rappel *</label>
                            <input type="text" id="arEditTitle" class="ar-input" value="${esc(d.title)}"
                                placeholder="Ex : Remplir mes gratitudes, Appeler le comptable, Préparer demain..." required>
                        </div>
                        <div class="ar-field">
                            <label class="ar-label" for="arEditMessage">Texte exact envoyé sur votre téléphone</label>
                            <textarea id="arEditMessage" class="ar-textarea"
                                placeholder="Message précis qui apparaîtra dans la notification ntfy...">${esc(d.message)}</textarea>
                        </div>
                        <div class="ar-two-col">
                            <div class="ar-field">
                                <label class="ar-label" for="arEditCat">Catégorie</label>
                                <select id="arEditCat" class="ar-select">
                                    ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${d.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="ar-field">
                                <label class="ar-label" for="arEditTarget">Module lié (raccourci)</label>
                                <select id="arEditTarget" class="ar-select">
                                    ${ACTION_TARGETS.map((a) => `<option value="${esc(a.id)}" ${d.actionTarget === a.id ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div class="ar-editor-col">
                        <div class="ar-two-col">
                            <div class="ar-field">
                                <label class="ar-label" for="arEditTime">Heure exacte *</label>
                                <input type="time" id="arEditTime" class="ar-input" value="${esc(d.time || '20:30')}" required>
                            </div>
                            <div class="ar-field">
                                <label class="ar-label" for="arEditPrio">Niveau de priorité</label>
                                <select id="arEditPrio" class="ar-select">
                                    <option value="normal" ${d.priority === 'normal' ? 'selected' : ''}>Normale (notification standard)</option>
                                    <option value="high" ${d.priority === 'high' ? 'selected' : ''}>Élevée (mise en avant)</option>
                                    <option value="urgent" ${d.priority === 'urgent' ? 'selected' : ''}>Urgente (sonnerie forte)</option>
                                </select>
                            </div>
                        </div>
                        <div class="ar-quick-times">
                            <span style="font-size:0.69rem;color:#6b7280;margin-right:4px;">Heures rapides :</span>
                            ${quickHours.map((h) => `<button type="button" class="ar-qtime-btn" onclick="window.AlertsRemindersHub.setDraftTime('${h}')">${h}</button>`).join('')}
                        </div>

                        <div class="ar-field">
                            <label class="ar-label" for="arEditFreq">Fréquence de répétition</label>
                            <select id="arEditFreq" class="ar-select" onchange="window.AlertsRemindersHub.setDraftFrequency(this.value)">
                                <option value="daily" ${freq === 'daily' ? 'selected' : ''}>Tous les jours</option>
                                <option value="weekdays" ${freq === 'weekdays' ? 'selected' : ''}>Jours ouvrés (Lun – Ven)</option>
                                <option value="weekends" ${freq === 'weekends' ? 'selected' : ''}>Week-end (Sam – Dim)</option>
                                <option value="custom" ${freq === 'custom' ? 'selected' : ''}>Jours de la semaine personnalisés</option>
                                <option value="once" ${freq === 'once' ? 'selected' : ''}>Date unique (rappel ponctuel)</option>
                            </select>
                        </div>

                        ${freq === 'custom' ? `
                            <div class="ar-field">
                                <span class="ar-label">Sélectionnez les jours</span>
                                <div class="ar-days-row">
                                    ${DAY_LABELS.map((dl) => {
                                        const active = Array.isArray(d.days) && d.days.map(Number).includes(dl.dow);
                                        return `<button type="button" class="ar-day-pill ${active ? 'is-selected' : ''}" onclick="window.AlertsRemindersHub.toggleDraftDay(${dl.dow})">${dl.short}</button>`;
                                    }).join('')}
                                </div>
                            </div>
                        ` : ''}

                        ${freq === 'once' ? `
                            <div class="ar-field">
                                <label class="ar-label" for="arEditDate">Date exacte du rappel</label>
                                <input type="date" id="arEditDate" class="ar-input" value="${esc(d.dateStr || todayIso())}" required>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="ar-editor-foot">
                    <span class="ar-editor-foot-hint">Synchronisé automatiquement avec votre canal ntfy et alertes intégrées.</span>
                    <div class="ar-editor-foot-acts">
                        <button type="button" class="ar-btn is-ghost" onclick="window.AlertsRemindersHub.closeEditor()">Annuler</button>
                        <button type="submit" class="ar-btn is-primary">${isEdit ? 'Enregistrer les modifications' : 'Programmer ce rappel'}</button>
                    </div>
                </div>
            </form>
        `;
    }

    function renderRemindersListHtml(reminders) {
        const ntfy = global.NtfyAgendaPush;
        const q = ui.searchQuery.trim().toLowerCase();
        const filtered = reminders.filter((r) => {
            if (ui.categoryFilter === 'active' && !r.enabled) return false;
            if (ui.categoryFilter !== 'all' && ui.categoryFilter !== 'active' && r.category !== ui.categoryFilter) return false;
            if (q) {
                const hay = `${r.title || ''} ${r.message || ''} ${r.category || ''} ${r.time || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        // Trier : actifs par heure croissante d'abord, puis inactifs par heure
        filtered.sort((a, b) => {
            if (!!a.enabled !== !!b.enabled) return a.enabled ? -1 : 1;
            return String(a.time || '').localeCompare(String(b.time || ''));
        });

        if (!filtered.length) {
            return `
                <div class="ar-empty">
                    <h3>Aucun rappel dans cette catégorie</h3>
                    <p>Programmez un rappel quotidien, hebdomadaire ou ponctuel (ex. gratitudes, planification de demain, appels ou bilans) pour recevoir une notification à l’heure exacte.</p>
                    <button type="button" class="ar-btn is-primary" onclick="window.AlertsRemindersHub.openCreateEditor()">${ICONS.plus} Programmer un rappel</button>
                </div>
            `;
        }

        return `
            <div class="ar-list">
                ${filtered.map((r) => {
                    const nextMs = (r.enabled && ntfy && typeof ntfy.computeNextReminderOccurrenceMs === 'function')
                        ? ntfy.computeNextReminderOccurrenceMs(r)
                        : null;
                    const prioClass = r.priority === 'urgent' ? 'is-prio-urgent' : (r.priority === 'high' ? 'is-prio-high' : '');
                    const actionLbl = getActionLabel(r.actionTarget);
                    const safeId = esc(String(r.id));

                    return `
                        <div class="ar-row ${r.enabled ? '' : 'is-disabled'}">
                            <div class="ar-row-left">
                                <label class="ar-switch" title="${r.enabled ? 'Désactiver ce rappel' : 'Activer ce rappel'}">
                                    <input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="window.AlertsRemindersHub.toggleReminder('${safeId}', this.checked)">
                                    <span class="ar-switch-track"></span>
                                </label>
                                <input type="time" class="ar-inline-time" value="${esc(r.time || '20:00')}"
                                    title="Modifier l’heure exacte de ce rappel"
                                    onchange="window.AlertsRemindersHub.updateReminderTimeInline('${safeId}', this.value)">
                                <div class="ar-row-info">
                                    <div class="ar-row-top">
                                        <span class="ar-row-title">${esc(r.title)}</span>
                                        <span class="ar-badge is-freq">${esc(formatFrequencyLabel(r))}</span>
                                        <span class="ar-badge">${esc(r.category || 'Rituels')}</span>
                                        ${r.priority && r.priority !== 'normal' ? `<span class="ar-badge ${prioClass}">${esc(getPriorityLabel(r.priority))}</span>` : ''}
                                    </div>
                                    <div class="ar-row-msg">${esc(r.message || r.title)}</div>
                                    <div class="ar-row-meta">
                                        <span>${r.enabled ? `Prochain envoi : <strong>${esc(formatNextFireText(nextMs))}</strong>` : 'Rappel en pause — activez le bouton pour programmer l’envoi'}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="ar-row-acts">
                                ${actionLbl ? `<button type="button" class="ar-btn is-ghost is-sm" onclick="window.AlertsRemindersHub.navigateToAction('${esc(r.actionTarget)}')" title="Ouvrir ${esc(actionLbl)}">Ouvrir ${ICONS.arrowRight}</button>` : ''}
                                <button type="button" class="ar-btn is-sm" onclick="window.AlertsRemindersHub.testReminderNow('${safeId}', this)" title="Envoyer ce rappel en test sur votre téléphone">${ICONS.send} Tester</button>
                                <button type="button" class="ar-btn is-ghost is-icon is-sm" onclick="window.AlertsRemindersHub.openEditEditor('${safeId}')" title="Modifier les réglages">${ICONS.edit}</button>
                                <button type="button" class="ar-btn is-danger is-icon is-sm" onclick="window.AlertsRemindersHub.deleteReminder('${safeId}')" title="Supprimer définitivement">${ICONS.trash}</button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function renderAgendaAlarmsHtml(agendaAlarms) {
        const nowMs = Date.now();
        const data = getData();
        const todayStr = (data && data.currentDate) || todayIso();

        const upcoming = agendaAlarms.filter((a) => a.triggerAtMs >= nowMs - 60000).sort((a, b) => a.triggerAtMs - b.triggerAtMs);
        const todayOnly = agendaAlarms.filter((a) => a.dateStr === todayStr).sort((a, b) => a.triggerAtMs - b.triggerAtMs);
        const past = agendaAlarms.filter((a) => a.triggerAtMs < nowMs - 60000).sort((a, b) => b.triggerAtMs - a.triggerAtMs);

        let list = upcoming;
        if (ui.agendaFilter === 'all') list = [...upcoming, ...past];
        else if (ui.agendaFilter === 'today') list = todayOnly;
        else if (ui.agendaFilter === 'past') list = past;

        const q = ui.searchQuery.trim().toLowerCase();
        if (q) {
            list = list.filter((a) => `${a.title || ''} ${a.taskText || ''} ${a.dateStr || ''}`.toLowerCase().includes(q));
        }

        const filterStrip = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="ar-cat-pill ${ui.agendaFilter === 'upcoming' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setAgendaFilter('upcoming')">À venir (${upcoming.length})</button>
                    <button type="button" class="ar-cat-pill ${ui.agendaFilter === 'today' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setAgendaFilter('today')">Aujourd’hui (${todayOnly.length})</button>
                    <button type="button" class="ar-cat-pill ${ui.agendaFilter === 'all' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setAgendaFilter('all')">Toutes (${agendaAlarms.length})</button>
                    <button type="button" class="ar-cat-pill ${ui.agendaFilter === 'past' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setAgendaFilter('past')">Passées (${past.length})</button>
                </div>
                <button type="button" class="ar-btn is-sm" onclick="window.AlertsRemindersHub.navigateToAction('agenda')">Ouvrir l’Agenda ${ICONS.arrowRight}</button>
            </div>
        `;

        if (!list.length) {
            return `
                ${filterStrip}
                <div class="ar-empty">
                    <h3>Aucune alerte d’agenda dans cette vue</h3>
                    <p>Les alertes créées sur vos créneaux horaires dans l’Agenda s’affichent ici automatiquement avec leur compte à rebours.</p>
                    <button type="button" class="ar-btn is-primary" onclick="window.AlertsRemindersHub.navigateToAction('agenda')">Planifier un créneau dans l’Agenda</button>
                </div>
            `;
        }

        return `
            ${filterStrip}
            <div class="ar-list">
                ${list.map((a) => {
                    const isPast = a.triggerAtMs < nowMs - 60000;
                    const dLabel = typeof global.formatDateFR === 'function' ? global.formatDateFR(a.dateStr) : a.dateStr;
                    const descLine = (a.taskText && a.taskText.includes('\n')) ? a.taskText.split('\n').slice(1).join(' · ') : '';
                    const safeDate = esc(a.dateStr);
                    const safeRawId = esc(String(a.rawId || ''));
                    return `
                        <div class="ar-row ${isPast ? 'is-disabled' : ''}">
                            <div class="ar-row-left">
                                <div class="ar-time-static">${esc(a.alarmTime)}</div>
                                <div class="ar-row-info">
                                    <div class="ar-row-top">
                                        <span class="ar-row-title">${esc(a.title)}</span>
                                        <span class="ar-badge ${isPast ? 'is-past' : 'is-active-next'}">${esc(formatCountdown(a.triggerAtMs - nowMs))}</span>
                                    </div>
                                    ${descLine ? `<div class="ar-row-msg">${esc(descLine)}</div>` : ''}
                                    <div class="ar-row-meta">
                                        <span>Date : <strong>${esc(dLabel)}</strong></span>
                                        <span>Source : <strong>Créneau Agenda</strong></span>
                                    </div>
                                </div>
                            </div>
                            <div class="ar-row-acts">
                                <button type="button" class="ar-btn is-sm" onclick="if(typeof closeAlertsDrawer==='function') closeAlertsDrawer(); window.NtfyAgendaPush && NtfyAgendaPush.editAlarmInStudio('${safeDate}', '${safeRawId}')">${ICONS.edit} Modifier</button>
                                <button type="button" class="ar-btn is-danger is-icon is-sm" onclick="event.stopPropagation(); if(typeof deleteAgendaSchedule==='function') deleteAgendaSchedule('${safeDate}', null, '${safeRawId}'); window.AlertsRemindersHub.render();" title="Supprimer cette alerte">${ICONS.trash}</button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function renderTemplatesHtml() {
        return `
            <div style="font-size:0.78rem;color:#8b929e;margin-bottom:4px;">
                Sélectionnez un modèle prêt à l’emploi pour pré-remplir un rappel sérieux, puis ajustez l’heure et la fréquence selon votre organisation.
            </div>
            <div class="ar-tpl-grid">
                ${QUICK_TEMPLATES.map((t, i) => `
                    <div class="ar-tpl-card">
                        <div>
                            <div class="ar-tpl-top">
                                <h4>${esc(t.title)}</h4>
                                <span class="ar-badge is-freq">${esc(t.time)}</span>
                            </div>
                            <p>${esc(t.message)}</p>
                        </div>
                        <div class="ar-tpl-foot">
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                <span class="ar-badge">${esc(t.category)}</span>
                                <span class="ar-badge">${esc(formatFrequencyLabel(t))}</span>
                            </div>
                            <button type="button" class="ar-btn is-sm" onclick="window.AlertsRemindersHub.addFromTemplate(${i})">${ICONS.plus} Programmer</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function render() {
        const drawer = document.getElementById('tab-alerts-drawer');
        if (!drawer) return;

        const reminders = ensureRemindersData();
        const ntfy = global.NtfyAgendaPush;
        const topic = (ntfy && typeof ntfy.getTopic === 'function') ? ntfy.getTopic() : '';
        const serverOnline = (ntfy && typeof ntfy.isServerOnline === 'function') ? ntfy.isServerOnline() : false;
        const agendaAlarms = (ntfy && typeof ntfy.collectAgendaOnlyAlarms === 'function')
            ? ntfy.collectAgendaOnlyAlarms()
            : [];

        const nowMs = Date.now();
        const activeReminders = reminders.filter((r) => r.enabled);
        const upcomingAgenda = agendaAlarms.filter((a) => a.triggerAtMs >= nowMs - 60000);

        // Calcul du tout prochain rappel / alerte à sonner
        let nextItem = null;
        activeReminders.forEach((r) => {
            const ts = (ntfy && typeof ntfy.computeNextReminderOccurrenceMs === 'function')
                ? ntfy.computeNextReminderOccurrenceMs(r, nowMs)
                : null;
            if (ts && ts >= nowMs - 60000 && (!nextItem || ts < nextItem.ts)) {
                nextItem = { ts, title: r.title, time: r.time };
            }
        });
        upcomingAgenda.forEach((a) => {
            if (a.triggerAtMs >= nowMs - 60000 && (!nextItem || a.triggerAtMs < nextItem.ts)) {
                nextItem = { ts: a.triggerAtMs, title: a.title, time: a.alarmTime };
            }
        });

        let mainContentHtml = '';
        if (ui.activeTab === 'reminders') {
            mainContentHtml = `${renderEditorHtml()}${renderRemindersListHtml(reminders)}`;
        } else if (ui.activeTab === 'agenda') {
            mainContentHtml = renderAgendaAlarmsHtml(agendaAlarms);
        } else {
            mainContentHtml = renderTemplatesHtml();
        }

        const catBarHtml = ui.activeTab === 'reminders' ? `
            <div class="ar-cat-bar">
                <button type="button" class="ar-cat-pill ${ui.categoryFilter === 'all' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setCategoryFilter('all')">Tous (${reminders.length})</button>
                <button type="button" class="ar-cat-pill ${ui.categoryFilter === 'active' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setCategoryFilter('active')">Actifs (${activeReminders.length})</button>
                ${CATEGORIES.map((c) => {
                    const count = reminders.filter((r) => r.category === c).length;
                    return `<button type="button" class="ar-cat-pill ${ui.categoryFilter === c ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setCategoryFilter('${esc(c)}')">${esc(c)}${count ? ` (${count})` : ''}</button>`;
                }).join('')}
            </div>
        ` : '';

        drawer.innerHTML = `
            <div class="ar-shell">
                <header class="ar-header">
                    <div class="ar-brand">
                        <span class="ar-brand-ico" aria-hidden="true">${ICONS.bell}</span>
                        <div class="ar-brand-copy">
                            <h2>Alertes &amp; Rappels</h2>
                            <p>Programmation horaire de vos rituels, rappels récurrents et notifications push téléphone</p>
                        </div>
                    </div>
                    <div class="ar-header-acts">
                        ${topic ? `
                            <button type="button" class="ar-topic-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.copyTopicToClipboard()" title="Cliquer pour copier votre canal privé ntfy">
                                <span class="ar-status-dot"></span>
                                <code>${esc(topic)}</code>
                                ${ICONS.copy}
                            </button>
                        ` : ''}
                        <button type="button" class="ar-btn" onclick="window.NtfyAgendaPush && NtfyAgendaPush.sendTestNotification(this)">${ICONS.send} Tester le téléphone</button>
                        <button type="button" class="ar-btn is-ghost" onclick="if(typeof closeAlertsDrawer==='function') closeAlertsDrawer(); if(typeof openProjectSettingsPage==='function') openProjectSettingsPage('ntfy');">${ICONS.sliders} Connexion ntfy</button>
                        <button type="button" class="ar-btn is-primary" onclick="window.AlertsRemindersHub.openCreateEditor()">${ICONS.plus} Nouveau rappel</button>
                        <button type="button" class="ar-btn is-ghost is-icon" onclick="if(typeof closeAlertsDrawer==='function') closeAlertsDrawer()" title="Fermer">${ICONS.close}</button>
                    </div>
                </header>

                <section class="ar-kpi-grid" aria-label="Indicateurs de programmation">
                    <div class="ar-kpi-card">
                        <span class="ar-kpi-label">Rappels actifs</span>
                        <span class="ar-kpi-value">${activeReminders.length} / ${reminders.length}</span>
                        <span class="ar-kpi-sub">Rituels &amp; rappels personnalisés</span>
                    </div>
                    <div class="ar-kpi-card">
                        <span class="ar-kpi-label">Prochaine notification</span>
                        <span class="ar-kpi-value">${nextItem ? esc(nextItem.time + ' · ' + nextItem.title) : 'Aucune en attente'}</span>
                        <span class="ar-kpi-sub">${nextItem ? esc(formatNextFireText(nextItem.ts)) : 'Activez un rappel ci-dessous'}</span>
                    </div>
                    <div class="ar-kpi-card">
                        <span class="ar-kpi-label">Alertes d’Agenda</span>
                        <span class="ar-kpi-value">${upcomingAgenda.length} à venir</span>
                        <span class="ar-kpi-sub">${agendaAlarms.length} créneau${agendaAlarms.length > 1 ? 'x' : ''} avec alarme</span>
                    </div>
                    <div class="ar-kpi-card">
                        <span class="ar-kpi-label">Diffusion téléphone (ntfy)</span>
                        <span class="ar-kpi-value" style="display:flex;align-items:center;gap:7px;"><span class="ar-status-dot"></span>${serverOnline ? 'Serveur local + Cloud' : 'Cloud direct ntfy.sh'}</span>
                        <span class="ar-kpi-sub">Envoi garanti même agenda fermé</span>
                    </div>
                </section>

                <nav class="ar-toolbar" aria-label="Sections Alertes et Rappels">
                    <div class="ar-tabs" role="tablist">
                        <button type="button" class="ar-tab-btn ${ui.activeTab === 'reminders' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setTab('reminders')">
                            <span>Rappels &amp; Rituels</span>
                            <span class="ar-tab-count">${activeReminders.length}</span>
                        </button>
                        <button type="button" class="ar-tab-btn ${ui.activeTab === 'agenda' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setTab('agenda')">
                            <span>Alertes d’Agenda</span>
                            <span class="ar-tab-count">${upcomingAgenda.length}</span>
                        </button>
                        <button type="button" class="ar-tab-btn ${ui.activeTab === 'templates' ? 'is-active' : ''}" onclick="window.AlertsRemindersHub.setTab('templates')">
                            <span>Modèles rapides</span>
                            <span class="ar-tab-count">${QUICK_TEMPLATES.length}</span>
                        </button>
                    </div>
                    <div class="ar-toolbar-right">
                        ${ui.activeTab !== 'templates' ? `
                            <input type="search" id="arSearchInput" class="ar-search-input" value="${esc(ui.searchQuery)}"
                                placeholder="Filtrer par titre ou message..."
                                oninput="window.AlertsRemindersHub.setSearch(this.value)">
                        ` : ''}
                    </div>
                </nav>

                ${catBarHtml}

                <div class="ar-body">
                    ${mainContentHtml}
                </div>
            </div>
        `;
    }

    global.AlertsRemindersHub = {
        ensureRemindersData,
        render,
        setTab,
        setCategoryFilter,
        setAgendaFilter,
        setSearch,
        toggleReminder,
        updateReminderTimeInline,
        deleteReminder,
        testReminderNow,
        openCreateEditor,
        openEditEditor,
        closeEditor,
        setDraftTime,
        setDraftFrequency,
        toggleDraftDay,
        saveEditor,
        addFromTemplate,
        navigateToAction
    };

    // Initialisation silencieuse au chargement pour synchroniser les rappels par défaut avec ntfy
    function boot() {
        ensureRemindersData();
        if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.scheduleSync === 'function') {
            global.NtfyAgendaPush.scheduleSync();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 220));
    } else {
        setTimeout(boot, 220);
    }
})(typeof window !== 'undefined' ? window : this);
