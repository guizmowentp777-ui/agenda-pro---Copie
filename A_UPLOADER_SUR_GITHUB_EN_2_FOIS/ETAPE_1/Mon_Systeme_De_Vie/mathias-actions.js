// ==========================================================================
// MY REALITY · MATHIAS ACTIONS & COMMANDES SECRÈTES (AGENDA + ALERTES & RAPPELS)
// - Compatible 100 % avec le petit modèle local navigateur (Qwen 2.5 · 1.5B) et Ollama
// - Double moteur ultra-rapide :
//     1) Détection instantanée (< 5 ms) des demandes d'ajout / rappel / alerte / agenda
//     2) Balises secrètes [[ACTION: {...}]] injectées au modèle IA pour les formulations libres
// - Questions automatisées systématiques & rapides :
//     • Où enregistrer ? (🔔 Alerte & Rappel | 📅 Agenda + 🔔 Alerte | 📅 Agenda uniquement)
//     • Combien de temps à l'avance prévenir ? (À l'heure, 5 min, 10 min, 15 min, 30 min, 1h, ou libre)
// - Exécution réelle dans AlertsRemindersHub (appData.customReminders + ntfy) et Agenda
// ==========================================================================

(function (global) {
    'use strict';

    const LEAD_PRESETS = [
        { min: 0, label: "À l'heure pile" },
        { min: 5, label: '5 min avant' },
        { min: 10, label: '10 min avant' },
        { min: 15, label: '15 min avant' },
        { min: 30, label: '30 min avant' },
        { min: 60, label: '1h avant' }
    ];

    const QUICK_TIME_CHOICES = ['09:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

    // Instructions secrètes injectées au modèle IA local (Qwen 2.5 1.5B / Ollama)
    const SECRET_COMMAND_PROMPT = [
        '[COMMANDES SECRÈTES AGENDA & RAPPELS — RÈGLE INTERNE]',
        "Lorsque l'utilisateur te demande d'ajouter, planifier ou rappeler quelque chose (tâche, créneau, rappel, alerte), réponds en une phrase courte puis ajoute OBLIGATOIREMENT à la toute fin de ton message une balise cachée sur une seule ligne au format exact :",
        '[[ACTION:{"cmd":"schedule","title":"Titre propre","date":"YYYY-MM-DD","time":"HH:MM","dest":"ask","leadMin":null}]]',
        'Règles des champs :',
        '- "dest" vaut "reminder" si l’utilisateur parle explicitement de rappel/alerte/alarme, "agenda" s’il précise dans l’agenda sans alerte, "both" s’il demande agenda + alerte, sinon "ask".',
        '- "leadMin" vaut le nombre de minutes d’avance uniquement si l’utilisateur l’a déjà précisé (ex: 10 pour "10 min avant", 0 pour "à l’heure pile"), sinon null.',
        '- Si aucune heure n’est précisée, mets "time":null.',
        '- Pour une tâche To-Do sans horaire ni date : [[ACTION:{"cmd":"todo","title":"Titre","priority":"normal"}]]',
        '- Ne mets JAMAIS de balise [[ACTION:...]] lors d’une simple discussion ou question générale.'
    ].join('\n');

    /* ----------------------------------------------------------------------
       1. UTILITAIRES DATES, HEURES & TEXTE FRANÇAIS
       ---------------------------------------------------------------------- */
    function pad2(n) {
        return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function norm(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[\u2018\u2019\u201B`]/g, "'");
    }

    function getLiveAppData() {
        try {
            if (typeof global.getAppData === 'function') {
                const d = global.getAppData();
                if (d) return d;
            }
        } catch (e) {}
        try {
            if (typeof appData !== 'undefined' && appData) return appData;
        } catch (e) {}
        return global.appData || null;
    }

    function dateToIsoLocal(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }

    function parseIsoLocal(iso) {
        const p = String(iso || '').split('-').map(Number);
        if (p.length === 3 && p[0] && p[1] && p[2]) return new Date(p[0], p[1] - 1, p[2]);
        return new Date();
    }

    function getRealTodayIso() {
        return dateToIsoLocal(new Date());
    }

    function getAgendaBaseTodayIso() {
        const d = getLiveAppData();
        return (d && d.currentDate) ? d.currentDate : getRealTodayIso();
    }

    function addDaysIso(iso, delta) {
        const dt = parseIsoLocal(iso);
        dt.setDate(dt.getDate() + delta);
        return dateToIsoLocal(dt);
    }

    function formatDateFr(iso) {
        if (!iso) return "Aujourd'hui";
        const realToday = getRealTodayIso();
        const realTomorrow = addDaysIso(realToday, 1);
        try {
            const d = parseIsoLocal(iso);
            const full = d.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            if (iso === realToday) return `Aujourd'hui (${full})`;
            if (iso === realTomorrow) return `Demain (${full})`;
            return full.charAt(0).toUpperCase() + full.slice(1);
        } catch (e) {
            return iso;
        }
    }

    function normalizeHHMM(str) {
        if (!str) return null;
        const s = String(str).trim().toLowerCase();
        if (s === 'midi') return '12:00';
        if (s === 'minuit') return '00:00';
        const m = s.match(/^(\d{1,2})\s*[h:]\s*(\d{1,2})?$/);
        if (!m) return null;
        const hh = parseInt(m[1], 10);
        const mm = m[2] != null ? parseInt(m[2], 10) : 0;
        if (isNaN(hh) || hh < 0 || hh > 23 || isNaN(mm) || mm < 0 || mm > 59) return null;
        return pad2(hh) + ':' + pad2(mm);
    }

    function formatHHhMM(hhmm) {
        const clean = normalizeHHMM(hhmm);
        if (!clean) return '';
        const [h, m] = clean.split(':');
        return `${h}h${m}`;
    }

    // Calcule l'horaire exact de notification (et le éventuel report à la veille si minuit est franchi)
    function computeTriggerFromLead(dateIso, eventHHMM, leadMinutes) {
        const baseDate = dateIso || getRealTodayIso();
        const cleanTime = normalizeHHMM(eventHHMM) || '09:00';
        const lead = Math.max(0, Math.min(24 * 60, Math.round(Number(leadMinutes) || 0)));
        const [yy, mo, dd] = baseDate.split('-').map(Number);
        const [hh, mm] = cleanTime.split(':').map(Number);
        const eventDt = new Date(yy, mo - 1, dd, hh, mm, 0, 0);
        const trigDt = new Date(eventDt.getTime() - lead * 60000);
        return {
            triggerDateIso: dateToIsoLocal(trigDt),
            triggerHHMM: pad2(trigDt.getHours()) + ':' + pad2(trigDt.getMinutes()),
            sameDay: dateToIsoLocal(trigDt) === baseDate,
            leadMinutes: lead
        };
    }

    function formatLeadLabel(leadMin) {
        const m = Math.max(0, Math.round(Number(leadMin) || 0));
        if (m === 0) return "À l'heure exacte";
        if (m < 60) return `${m} min avant`;
        const h = Math.floor(m / 60);
        const rem = m % 60;
        return rem > 0 ? `${h}h${pad2(rem)} avant` : `${h}h avant`;
    }

    function inferReminderCategory(title) {
        const t = norm(title);
        if (/\b(appel\w*|client\w*|reunion|rdv|rendez[- ]vous|mail\w*|email\w*|comptable|travail|dossier|facture|devis)\b/.test(t)) {
            return 'Appels & Travail';
        }
        if (/\b(sport|entrainement|eau|boire|medicament|medecin|dentiste|sante|dormir|sommeil|marche|course\s+a\s+pied)\b/.test(t)) {
            return 'Santé';
        }
        if (/\b(loyer|banque|impot\w*|tva|budget|depense\w*|virement|payer|paiement)\b/.test(t)) {
            return 'Finances';
        }
        if (/\b(gratitude\w*|habitude\w*|rituel\w*|meditation|lecture|planifier\s+demain)\b/.test(t)) {
            return 'Rituels';
        }
        if (/\b(deep\s*work|focus|viser|objectif\w*|projet\w*|etudier|reviser)\b/.test(t)) {
            return 'Productivité';
        }
        return 'Personnel';
    }

    /* ----------------------------------------------------------------------
       2. EXTRACTION INTELLIGENTE DES PARAMÈTRES (DATE, HEURE, DÉLAI, DESTINATION, TITRE)
       ---------------------------------------------------------------------- */
    function parseLeadMinutesFromText(rawText, eventHHMM) {
        const t = norm(rawText);
        if (!t) return null;

        // Expressions "à l'heure pile / 0 min / sans avance / à l'heure exacte"
        if (/\b(a\s+l'heure(?:\s+pile|\s+exacte)?|heure\s+pile|pile\s+a\s+l'heure|0\s*min\w*|zero\s+minute|sans\s+avance|au\s+moment\s+meme)\b/.test(t)) {
            return 0;
        }
        if (/\b(un\s+quart\s+d'heure|1\/4\s*d'heure)\b/.test(t)) return 15;
        if (/\b(une\s+demi[- ]heure|1\/2\s*heure)\b/.test(t)) return 30;

        // "1h30 avant" / "2 heures avant" / "1h" (quand réponse courte ou suivie de "avant / a l'avance")
        const hmBefore = t.match(/\b(\d{1,2})\s*(?:h|heures?)\s*(\d{1,2})?\s*(?:min\w*)?\s*(?:avant|a\s+l'avance|plus\s+tot)\b/);
        if (hmBefore) {
            return parseInt(hmBefore[1], 10) * 60 + (hmBefore[2] ? parseInt(hmBefore[2], 10) : 0);
        }

        // "5 min avant" / "10 minutes à l'avance" / "préviens-moi 15 min avant"
        const minBefore = t.match(/\b(\d{1,3})\s*(?:min|mn|m|minutes?)\s*(?:avant|a\s+l'avance|plus\s+tot)\b/);
        if (minBefore) {
            return parseInt(minBefore[1], 10);
        }

        // Réponses courtes directes à la question automatisée (ex: "10 min", "5", "1h", "1h15", "13h45")
        const trimmed = t.replace(/^(?:previens[- ]moi|alerte[- ]moi|rappelle[- ]moi|envoyer?|a|vers|de)\s+/i, '').trim();

        const shortHM = trimmed.match(/^(\d{1,2})\s*(?:h|heures?)\s*(\d{1,2})?$/);
        if (shortHM) {
            const hVal = parseInt(shortHM[1], 10);
            const mVal = shortHM[2] ? parseInt(shortHM[2], 10) : 0;
            // Si l'utilisateur donne une heure d'horloge proche de l'événement (ex: "13h45" pour un événement à "14:00")
            if (eventHHMM && mVal > 0 && hVal <= 23) {
                const [eh, em] = normalizeHHMM(eventHHMM).split(':').map(Number);
                const diff = (eh * 60 + em) - (hVal * 60 + mVal);
                if (diff >= 0 && diff <= 360) return diff;
            }
            if (!shortHM[2] && hVal >= 1 && hVal <= 12) {
                return hVal * 60;
            }
        }

        const shortClockColon = trimmed.match(/^(\d{1,2}):(\d{2})$/);
        if (shortClockColon && eventHHMM) {
            const hVal = parseInt(shortClockColon[1], 10);
            const mVal = parseInt(shortClockColon[2], 10);
            const [eh, em] = normalizeHHMM(eventHHMM).split(':').map(Number);
            const diff = (eh * 60 + em) - (hVal * 60 + mVal);
            if (diff >= 0 && diff <= 720) return diff;
        }

        const shortMin = trimmed.match(/^(\d{1,3})\s*(?:min|mn|m|minutes?)?$/);
        if (shortMin) {
            return parseInt(shortMin[1], 10);
        }

        const wordNums = { cinq: 5, dix: 10, quinze: 15, vingt: 20, trente: 30, quarante: 40, 'quarante-cinq': 45, soixante: 60 };
        for (const [w, val] of Object.entries(wordNums)) {
            if (new RegExp(`\\b${w}\\s*(?:min|minutes?)\\b`).test(t)) return val;
        }

        return null;
    }

    function parseDestinationFromReply(rawText) {
        const t = norm(rawText);
        if (!t) return null;
        if (/\b(les\s+deux|agenda\s*\+\s*(?:alerte|rappel)|dans\s+les\s+deux|partout|agenda\s+et\s+(?:alerte|rappel))\b/.test(t)) {
            return 'both';
        }
        const mentionsAgenda = /\b(agenda|calendrier|creneau|emploi\s+du\s+temps)\b/.test(t);
        const mentionsAlert = /\b(alerte\w*|rappel\w*|notif\w*|alarme\w*)\b/.test(t);
        const saysWithoutAlert = /\b(sans\s+(?:alerte|rappel|notif\w*|alarme)|uniquement\s+(?:dans\s+)?l'agenda|seulement\s+(?:dans\s+)?l'agenda|agenda\s+seul\w*)\b/.test(t);
        const saysOnlyAlert = /\b(seulement\s+(?:en\s+)?(?:rappel|alerte)|uniquement\s+(?:en\s+)?(?:rappel|alerte)|juste\s+(?:un\s+)?(?:rappel|alerte))\b/.test(t);

        if (saysWithoutAlert) return 'agenda';
        if (saysOnlyAlert) return 'reminder';
        if (mentionsAgenda && mentionsAlert) return 'both';
        if (mentionsAlert && !mentionsAgenda) return 'reminder';
        if (mentionsAgenda && !mentionsAlert) return 'agenda';
        return null;
    }

    function extractDateAndFrequency(rawText, extractedHHMM) {
        const lower = norm(rawText);
        const realTodayIso = getRealTodayIso();
        const baseDate = parseIsoLocal(realTodayIso);
        let dateIso = realTodayIso;
        let explicitDate = false;
        let frequency = 'once';
        let customDays = [1, 2, 3, 4, 5, 6, 0];

        // Fréquences récurrentes pour Alertes & Rappels
        if (/\b(tou[st]?\s+les\s+jours?|chaque\s+jour|chaque\s+matin|chaque\s+soir|quotidien\w*)\b/.test(lower)) {
            frequency = 'daily';
            explicitDate = true;
        } else if (/\b(jours?\s+ouvres?|du\s+lundi\s+au\s+vendredi|en\s+semaine)\b/.test(lower)) {
            frequency = 'weekdays';
            customDays = [1, 2, 3, 4, 5];
            explicitDate = true;
        } else if (/\b(chaque\s+week[- ]?end|tous\s+les\s+week[- ]?ends?)\b/.test(lower)) {
            frequency = 'weekends';
            customDays = [6, 0];
            explicitDate = true;
        } else {
            const recurDay = lower.match(/\b(?:chaque|tous\s+les)\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s?\b/);
            if (recurDay) {
                const daysMap = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
                frequency = 'custom';
                customDays = [daysMap[recurDay[1]]];
                explicitDate = true;
            }
        }

        if (frequency === 'once') {
            if (/\bapres[- ]demain\b/.test(lower)) {
                dateIso = addDaysIso(realTodayIso, 2);
                explicitDate = true;
            } else if (/\bdemain\b/.test(lower)) {
                dateIso = addDaysIso(realTodayIso, 1);
                explicitDate = true;
            } else if (/\baujourd'?hui\b|\bce\s+(?:matin|midi|soir|apres[- ]midi)\b/.test(lower)) {
                dateIso = realTodayIso;
                explicitDate = true;
            } else {
                const isoMatch = lower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
                const slashMatch = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
                if (isoMatch) {
                    dateIso = isoMatch[1];
                    explicitDate = true;
                } else if (slashMatch) {
                    const dd = parseInt(slashMatch[1], 10);
                    const mm = parseInt(slashMatch[2], 10) - 1;
                    let yy = slashMatch[3] ? parseInt(slashMatch[3], 10) : baseDate.getFullYear();
                    if (yy < 100) yy += 2000;
                    dateIso = dateToIsoLocal(new Date(yy, mm, dd));
                    explicitDate = true;
                } else {
                    const daysMap = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };
                    const dayMatch = lower.match(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+prochain)?\b/);
                    if (dayMatch) {
                        const want = daysMap[dayMatch[1]];
                        let diff = (want - baseDate.getDay() + 7) % 7;
                        if (diff === 0) diff = 7;
                        dateIso = addDaysIso(realTodayIso, diff);
                        explicitDate = true;
                    }
                }
            }

            // Si aucune date n'a été précisée (ex: "Ajoute un rappel de faire la vaisselle à 14h")
            // et que l'heure est déjà passée aujourd'hui, programmer intelligemment pour demain !
            if (!explicitDate && extractedHHMM) {
                const [hh, mm] = extractedHHMM.split(':').map(Number);
                const now = new Date();
                if (hh * 60 + mm < now.getHours() * 60 + now.getMinutes() - 2) {
                    dateIso = addDaysIso(realTodayIso, 1);
                }
            }
        }

        return { dateIso, explicitDate, frequency, customDays };
    }

    function extractEventTimeAndDuration(rawText) {
        const text = String(rawText || '');
        const lower = norm(text);

        // Retirer d'abord une éventuelle mention "X min avant / 1h avant" pour ne pas la confondre avec l'heure de la tâche !
        const cleanedForTime = text
            .replace(/\b\d{1,3}\s*(?:min|mn|minutes?|h|heures?)\s*(\d{1,2})?\s*(?:avant|à\s+l['’]avance|a\s+l['’]avance|plus\s+t[oô]t)\b/gi, ' ');

        // Plage horaire "de 14h à 15h30" ou "14h00 - 15h00"
        const rangeMatch = cleanedForTime.match(/(?:de\s+)?(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:à|a|-|–|jusqu['’]?à)\s*(\d{1,2})\s*[h:]\s*(\d{2})?/i);
        if (rangeMatch) {
            const sh = parseInt(rangeMatch[1], 10);
            const sm = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : 0;
            const eh = parseInt(rangeMatch[3], 10);
            const em = rangeMatch[4] ? parseInt(rangeMatch[4], 10) : 0;
            if (sh <= 23 && eh <= 23) {
                const dur = Math.max(15, (eh * 60 + em) - (sh * 60 + sm));
                return {
                    timeHHMM: pad2(sh) + ':' + pad2(sm),
                    endHHMM: pad2(eh) + ':' + pad2(em),
                    durationMin: dur
                };
            }
        }

        if (/\ba\s+midi\b|\bvers\s+midi\b/.test(lower)) {
            return { timeHHMM: '12:00', endHHMM: '13:00', durationMin: 60 };
        }
        if (/\ba\s+minuit\b|\bvers\s+minuit\b/.test(lower)) {
            return { timeHHMM: '00:00', endHHMM: '01:00', durationMin: 60 };
        }

        // Heure simple : "à 14h", "14h00", "14:30", "14 h"
        const singleMatch = cleanedForTime.match(/(?:à|a|vers|pour)?\s*\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/i);
        if (singleMatch) {
            const sh = parseInt(singleMatch[1], 10);
            const sm = singleMatch[2] ? parseInt(singleMatch[2], 10) : 0;
            let durMin = 60;
            const durH = cleanedForTime.match(/pendant\s+(\d+)\s*h(?:\s*(\d{1,2}))?/i);
            const durM = cleanedForTime.match(/pendant\s+(\d+)\s*(?:min|minutes?)/i);
            if (durH) durMin = parseInt(durH[1], 10) * 60 + (durH[2] ? parseInt(durH[2], 10) : 0);
            else if (durM) durMin = parseInt(durM[1], 10);
            const endTot = Math.min(23 * 60 + 59, sh * 60 + sm + durMin);
            return {
                timeHHMM: pad2(sh) + ':' + pad2(sm),
                endHHMM: pad2(Math.floor(endTot / 60)) + ':' + pad2(endTot % 60),
                durationMin: durMin
            };
        }

        return { timeHHMM: null, endHHMM: null, durationMin: 60 };
    }

    function extractCleanTaskTitle(rawText) {
        let s = String(rawText || '').trim();

        // 1. Retirer les délais d'alerte ("et préviens-moi 10 min avant", "15 minutes à l'avance", etc.)
        s = s.replace(/(?:et\s+)?(?:pr[eé]viens[- ]moi|alerte[- ]moi|notifie[- ]moi|sonne)?\s*\b\d{1,3}\s*(?:min|mn|minutes?|h|heures?)\s*(?:\d{1,2})?\s*(?:avant|à\s+l['’]avance|a\s+l['’]avance|plus\s+t[oô]t)\b/gi, ' ');
        s = s.replace(/(?:et\s+)?(?:pr[eé]viens[- ]moi|alerte[- ]moi)\s+à\s+l['’]heure(?:\s+pile|\s+exacte)?/gi, ' ');

        // 2. Retirer les plages horaires et heures ("de 14h à 15h", "à 14h00", "pendant 30 min", "à midi")
        s = s.replace(/(?:de\s+)?\d{1,2}\s*[h:]\s*(?:\d{2})?\s*(?:à|a|-|–|jusqu['’]?à)\s*\d{1,2}\s*[h:]\s*(?:\d{2})?/gi, ' ');
        s = s.replace(/(?:à|a|vers)\s+(?:midi|minuit)\b/gi, ' ');
        s = s.replace(/(?:à|a|vers)?\s*\b(?:[01]?\d|2[0-3])\s*[h:]\s*(?:[0-5]\d)?\b(?:\s*pendant\s+\d+\s*(?:h(?:\s*\d{1,2})?|min|minutes?))?/gi, ' ');

        // 3. Retirer les expressions de dates et fréquences
        s = s.replace(/(?:^|\s)(?:tou[st]?\s+les\s+jours?|chaque\s+(?:jour|matin|soir|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|tous\s+les\s+(?:lundis?|mardis?|mercredis?|jeudis?|vendredis?|samedis?|dimanches?)|du\s+lundi\s+au\s+vendredi|jours?\s+ouvr[eé]s?)(?=\s|[.,!?;:]|$)/gi, ' ');
        s = s.replace(/(?:^|\s)(?:apr[eè]s[- ]demain|demain(?:\s+matin|\s+midi|\s+apr[eè]s[- ]midi|\s+soir)?|aujourd['’]?hui|ce\s+(?:matin|midi|soir|apr[eè]s[- ]midi)|(?:le\s+)?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\b20\d{2}-\d{2}-\d{2}\b|(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+prochain)?)(?=\s|[.,!?;:]|$)/gi, ' ');

        // 4. Retirer les formules d'introduction ("Ajoute-moi un rappel de", "Ajoute que je dois", "Rappelle-moi de", "exemple", etc.)
        s = s.replace(/\b(s['’]?il\s+te\s+pla[iî]t|stp|merci|mathias|par\s+exemple|exemple)\b/gi, ' ');
        s = s.replace(/^(?:est[- ]ce\s+que\s+tu\s+peux|peux[- ]tu|tu\s+peux|je\s+veux\s+que\s+tu|je\s+voudrais(?:\s+que\s+tu)?)\s+/i, '');
        s = s.replace(/^(?:ajoute(?:-moi)?|rajoute(?:-moi)?|mets?(?:-moi)?|mettre|planifie(?:-moi)?|programme(?:-moi)?|cr[eé]e(?:-moi)?|enregistre(?:-moi)?|note(?:-moi)?|inscris(?:-moi)?|bloque(?:-moi)?|fixe(?:-moi)?|rappelle(?:-moi)?|alerte(?:-moi)?|pr[eé]viens(?:-moi)?)\b\s*/i, '');
        s = s.replace(/^(?:moi\s+)?(?:un\s+rappel|une\s+alerte|une\s+alarme|une\s+notification|un\s+cr[eé]neau|une\s+t[aâ]che|dans\s+(?:mon\s+|l['’])?agenda|dans\s+(?:les\s+)?(?:alertes?|rappels?)(?:\s+et\s+rappels?)?)\b\s*/i, '');
        s = s.replace(/(?:dans\s+(?:mon\s+|l['’])?agenda(?:\s+et\s+(?:en\s+)?(?:alerte|rappel))?|dans\s+la\s+cat[eé]gorie\s+alerte(?:s)?(?:\s+et\s+rappel(?:s)?)?|seulement\s+en\s+(?:rappel|alerte)|uniquement\s+en\s+(?:rappel|alerte)|sans\s+(?:alerte|rappel))\b/gi, ' ');

        // Nettoyer les conjonctions de tête ("que je dois", "qu'il faut que je", "de", "pour", "que")
        for (let pass = 0; pass < 3; pass++) {
            const prev = s;
            s = s
                .replace(/^[\s,.:;\-–]+/, '')
                .replace(/^(?:que\s+|qu['’]\s*)/i, '')
                .replace(/^(?:je\s+dois|je\s+devrai[st]?|j['’]ai\s+[aà]|il\s+faut\s+que\s+je|il\s+faut|faut\s+que\s+je|faut|penser\s+[aà])\s+/i, '')
                .replace(/^(?:de\s+|d['’]\s*|pour\s+|[aà]\s+)(?!l['’]heure)/i, '')
                .trim();
            if (s === prev) break;
        }

        s = s.replace(/^[\s,.:;\-–]+|[\s,.:;\-–]+$/g, '').replace(/\s{2,}/g, ' ').trim();
        if (!s) return 'Nouveau rappel';
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    /* ----------------------------------------------------------------------
       3. DÉTECTEUR RAPIDE DE COMMANDES (< 5 MS) + PARSEUR BALISES [[ACTION:...]]
       ---------------------------------------------------------------------- */
    function parseFastUserCommand(rawText) {
        const text = String(rawText || '').trim();
        const lower = norm(text);
        if (!lower || lower.length < 3) return null;

        // Ne jamais intercepter une question générale, scientifique, philosophique ou de code
        if (/^(?:pourquoi|comment\s+fonctionne|explique|qu'est[- ]ce\s+que|qui\s+est|raconte|ecris\s+un\s+(?:code|programme|texte|poeme)|traduis)\b/.test(lower)) {
            return null;
        }
        // Laisser les routines de résumé IA ("tous les jours à 9h fais-moi un résumé/bilan") à tryExecuteRoutineIntent
        if (/\b(resum\w*|bilan|recap\w*|briefing)\b/.test(lower) && /\b(fais|fait|donne|envoie|routine)\b/.test(lower)) {
            return null;
        }

        // A. Consulter / Lister les alertes et rappels actifs
        if (/\b(list\w*|voir|affich\w*|quels?\s+sont|quelles?\s+sont|montre)\b/.test(lower) &&
            /\b(alerte\w*|rappel\w*|alarme\w*)\b/.test(lower) &&
            !/\b(ajout\w*|cre[ea]\w*|met[st]?|supprim\w*)\b/.test(lower)) {
            return { type: 'list_reminders' };
        }

        // B. Supprimer un rappel ou un créneau
        if (/^(?:supprim\w*|effac\w*|retir\w*|enlev\w*|annul\w*)\b/.test(lower) &&
            /\b(rappel\w*|alerte\w*|alarme\w*|creneau\w*|rendez[- ]vous|tache\w*)\b/.test(lower)) {
            return {
                type: 'delete_item',
                targetHint:/\b(rappel\w*|alerte\w*|alarme\w*)\b/.test(lower) ? 'reminder' : 'any',
                rawQuery: text
            };
        }

        // C. Ajouter une tâche dans la To-Do Liste uniquement (sans heure ni rappel)
        if (/\b(dans\s+ma\s+to-?do|dans\s+la\s+to-?do|liste\s+de\s+taches)\b/.test(lower) &&
            /\b(ajout\w*|met[st]?|cre[ea]\w*|not[ea]\w*)\b/.test(lower)) {
            const prio = /\b(urgent|critique)\b/.test(lower) ? 'urgent' : (/\b(important|haute)\b/.test(lower) ? 'high' : 'normal');
            return {
                type: 'add_todo',
                title: extractCleanTaskTitle(text.replace(/dans\s+(?:ma|la)\s+to-?do(?:\s*liste)?/gi, '')),
                priority: prio
            };
        }

        // D. Détection d'ajout de Rappel / Alerte / Créneau Agenda
        const explicitReminderCue = /\b(rappel\w*|alerte\w*|alarme\w*|previens[- ]moi|rappelle[- ]moi|notifie[- ]moi|sonne\w*)\b/.test(lower);
        const explicitAgendaCue = /\b(dans\s+(?:mon\s+|l')?agenda|un\s+creneau|dans\s+(?:mon\s+)?emploi\s+du\s+temps|dans\s+(?:mon\s+)?calendrier)\b/.test(lower);
        const explicitNoAlert = /\b(sans\s+(?:alerte|rappel|alarme|notif\w*)|agenda\s+uniquement|agenda\s+seulement)\b/.test(lower);
        const explicitBoth = (explicitReminderCue && explicitAgendaCue) || /\b(agenda\s+et\s+(?:alerte|rappel)|dans\s+les\s+deux)\b/.test(lower);

        const addActionVerb = /\b(ajout\w*|rajout\w*|met[st]?|mettre|planifi\w*|programm\w*|cre[ea]\w*|enregistr\w*|not[ea]\w*|inscrit?\w*|bloque\w*|fixe\w*|rappelle[- ]moi|previens[- ]moi|alerte[- ]moi)\b/.test(lower);
        const obligationCue = /\b(je\s+dois|il\s+faut\s+que\s+je|j'ai\s+a)\b/.test(lower);

        const timeInfo = extractEventTimeAndDuration(text);
        const hasDateWord = /\b(aujourd'?hui|demain|apres[- ]demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|\d{1,2}\/\d{1,2}|20\d{2}-\d{2}-\d{2}|tou[st]?\s+les\s+jours?|chaque\s+jour)\b/.test(lower);

        // Déclenchement :
        // - Soit demande explicite de rappel/alerte ("Ajoute-moi un rappel de faire la vaisselle à 14h" ou même sans heure)
        // - Soit verbe d'ajout + heure ou date ("Ajoute que demain à 14h00 je dois faire la vaisselle")
        // - Soit obligation datée/horodatée ("Demain à 14h je dois faire la vaisselle")
        if (!explicitReminderCue && !(addActionVerb && (timeInfo.timeHHMM || hasDateWord)) && !(obligationCue && timeInfo.timeHHMM && hasDateWord)) {
            return null;
        }
        // Ne pas intercepter "Ajoute une victoire..." (géré par addAgendaVictoryDirect)
        if (/\bvictoire\b/.test(lower)) return null;

        const dateInfo = extractDateAndFrequency(text, timeInfo.timeHHMM);
        const leadMin = parseLeadMinutesFromText(text, timeInfo.timeHHMM);
        const cleanTitle = extractCleanTaskTitle(text);

        let dest = null; // null => Question automatisée "Alerte & Rappel ou Agenda ?"
        if (explicitBoth) {
            dest = 'both';
        } else if (explicitNoAlert) {
            dest = 'agenda';
        } else if (explicitReminderCue && !explicitAgendaCue) {
            dest = 'reminder';
        }
        // Note : même si l'utilisateur dit "Ajoute dans l'agenda demain à 14h..." ou "Ajoute que demain à 14h je dois...",
        // s'il n'a pas dit "sans alerte", dest reste null pour poser la question automatisée (Agenda seul / Agenda + Alerte / Alerte seule) !

        return {
            type: 'schedule_flow',
            draft: {
                id: 'flow_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                title: cleanTitle,
                dateIso: dateInfo.dateIso,
                frequency: dateInfo.frequency,
                customDays: dateInfo.customDays,
                timeHHMM: timeInfo.timeHHMM, // peut être null si non précisé -> question heure incluse
                durationMin: timeInfo.durationMin || 60,
                dest: dest, // null | 'reminder' | 'both' | 'agenda'
                leadMin: leadMin, // null | number (minutes à l'avance)
                resolved: false
            }
        };
    }

    function stripSecretActionTags(rawContent) {
        if (!rawContent) return '';
        // Masque les balises complètes [[ACTION:...]] ainsi qu'une balise [[ACTION:... en cours d'écriture en fin de stream
        return String(rawContent)
            .replace(/\[\[\s*ACTION\s*:[\s\S]*?\]\]/gi, '')
            .replace(/\[\[\s*ACTION[\s\S]*$/i, '')
            .trim();
    }

    function parseLooseActionJson(rawJson) {
        if (!rawJson) return null;
        const trimmed = String(rawJson).trim();
        try {
            return JSON.parse(trimmed);
        } catch (e) {
            try {
                const repaired = trimmed
                    .replace(/,\s*}/g, '}')
                    .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
                    .replace(/:\s*'([^']*)'/g, ':"$1"');
                return JSON.parse(repaired);
            } catch (e2) {
                return null;
            }
        }
    }

    function extractSecretActionsFromModelOutput(rawContent) {
        const actions = [];
        if (!rawContent) return actions;
        const re = /\[\[\s*ACTION\s*:\s*(\{[\s\S]*?\})\s*\]\]/gi;
        let m;
        while ((m = re.exec(String(rawContent))) !== null) {
            const parsed = parseLooseActionJson(m[1]);
            if (parsed && typeof parsed === 'object') actions.push(parsed);
        }
        return actions;
    }

    function buildFlowFromModelSecretAction(act, originalUserText) {
        if (!act || typeof act !== 'object') return null;
        const cmd = String(act.cmd || act.type || 'schedule').toLowerCase();

        if (cmd === 'todo' || cmd === 'add_todo') {
            return {
                type: 'add_todo',
                title: String(act.title || extractCleanTaskTitle(originalUserText || '') || 'Nouvelle tâche').trim(),
                priority: ['urgent', 'high', 'normal'].includes(act.priority) ? act.priority : 'normal'
            };
        }

        if (cmd === 'schedule' || cmd === 'reminder' || cmd === 'add_reminder' || cmd === 'add_slot') {
            const timeNorm = normalizeHHMM(act.time) || extractEventTimeAndDuration(originalUserText || '').timeHHMM;
            const dateFallback = extractDateAndFrequency(originalUserText || '', timeNorm);
            const dateIso = /^\d{4}-\d{2}-\d{2}$/.test(String(act.date || '')) ? act.date : dateFallback.dateIso;

            let dest = null;
            if (cmd === 'reminder' || cmd === 'add_reminder' || act.dest === 'reminder') dest = 'reminder';
            else if (act.dest === 'both') dest = 'both';
            else if (act.dest === 'agenda') dest = 'agenda';

            const leadFromText = parseLeadMinutesFromText(originalUserText || '', timeNorm);
            const leadMin = (typeof act.leadMin === 'number' && Number.isFinite(act.leadMin))
                ? Math.max(0, Math.round(act.leadMin))
                : leadFromText;

            const rawTitle = String(act.title || '').trim();
            const title = (rawTitle && rawTitle.toLowerCase() !== 'titre propre')
                ? (rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1))
                : extractCleanTaskTitle(originalUserText || '');

            return {
                type: 'schedule_flow',
                draft: {
                    id: 'flow_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                    title,
                    dateIso,
                    frequency: dateFallback.frequency,
                    customDays: dateFallback.customDays,
                    timeHHMM: timeNorm,
                    durationMin: Number(act.durationMin) || 60,
                    dest,
                    leadMin,
                    resolved: false
                }
            };
        }
        return null;
    }

    /* ----------------------------------------------------------------------
       4. EXÉCUTION RÉELLE DANS "ALERTES & RAPPELS" ET DANS "L'AGENDA"
       ---------------------------------------------------------------------- */
    function isFlowComplete(draft) {
        if (!draft || !draft.timeHHMM || !draft.dest) return false;
        if (draft.dest === 'agenda') return true; // Pas d'alerte demandée -> prêt !
        return typeof draft.leadMin === 'number' && Number.isFinite(draft.leadMin) && draft.leadMin >= 0;
    }

    function createRealCustomReminder(draft) {
        const data = getLiveAppData();
        if (!data) return null;

        const list = (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.ensureRemindersData === 'function')
            ? global.AlertsRemindersHub.ensureRemindersData()
            : (Array.isArray(data.customReminders) ? data.customReminders : (data.customReminders = []));

        const trig = computeTriggerFromLead(draft.dateIso, draft.timeHHMM, draft.leadMin || 0);
        const freq = draft.frequency || 'once';
        const days = freq === 'daily'
            ? [1, 2, 3, 4, 5, 6, 0]
            : (freq === 'weekdays' ? [1, 2, 3, 4, 5] : (freq === 'weekends' ? [6, 0] : (draft.customDays || [1, 2, 3, 4, 5, 6, 0])));

        const eventLabelHH = formatHHhMM(draft.timeHHMM);
        const hasLead = (draft.leadMin || 0) > 0;
        const displayTitle = hasLead
            ? `${draft.title} (prévu à ${eventLabelHH})`
            : draft.title;
        const notifMessage = hasLead
            ? `⏰ Rappel ${formatLeadLabel(draft.leadMin)} : ${draft.title} à ${eventLabelHH}`
            : `🔔 Rappel : ${draft.title} (${eventLabelHH})`;

        const newRem = {
            id: 'rem_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            title: displayTitle,
            message: notifMessage,
            time: trig.triggerHHMM,
            frequency: freq,
            days: days,
            dateStr: freq === 'once' ? trig.triggerDateIso : '',
            category: inferReminderCategory(draft.title),
            priority: 'high',
            actionTarget: draft.dest === 'both' ? 'agenda' : '',
            enabled: true,
            createdByMathias: true,
            eventOriginalTime: draft.timeHHMM,
            eventOriginalDate: draft.dateIso,
            leadMinutes: draft.leadMin || 0
        };

        list.unshift(newRem);

        try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) {}
        try {
            if (global.NtfyAgendaPush && typeof global.NtfyAgendaPush.syncAllAlarmsNow === 'function') {
                global.NtfyAgendaPush.syncAllAlarmsNow();
            }
        } catch (e) {}
        try {
            if (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.render === 'function') {
                global.AlertsRemindersHub.render();
            }
        } catch (e) {}

        return { reminder: newRem, trigger: trig };
    }

    function createRealAgendaSlot(draft) {
        const data = getLiveAppData();
        if (!data) return null;

        const [sh, sm] = normalizeHHMM(draft.timeHHMM).split(':').map(Number);
        const dur = Math.max(15, Number(draft.durationMin) || 60);
        const endTot = Math.min(23 * 60 + 59, sh * 60 + sm + dur);
        const eh = Math.floor(endTot / 60);
        const em = endTot % 60;
        const timeRangeStr = `${pad2(sh)}h${pad2(sm)} - ${pad2(eh)}h${pad2(em)}`;

        const newSlot = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            time: timeRangeStr,
            title: draft.title,
            desc: draft.dest === 'both'
                ? `Planifié par Mathias · Alerte programmée (${formatLeadLabel(draft.leadMin)})`
                : 'Planifié par Mathias (IA)',
            done: false
        };

        const dateStr = draft.dateIso || getAgendaBaseTodayIso();
        const dayData = (typeof global.getDayData === 'function')
            ? global.getDayData(dateStr)
            : ((data.days = data.days || {}), (data.days[dateStr] = data.days[dateStr] || { schedule: [], victories: [] }));

        if (!Array.isArray(dayData.schedule)) dayData.schedule = [];
        dayData.schedule.push(newSlot);

        const baseToday = getAgendaBaseTodayIso();
        const tomorrowStr = (typeof global.getNextDateString === 'function')
            ? global.getNextDateString(baseToday)
            : addDaysIso(baseToday, 1);

        if (dateStr === baseToday && data.schedule !== dayData.schedule) {
            if (!Array.isArray(data.schedule)) data.schedule = [];
            data.schedule.push(newSlot);
        }
        if (dateStr === tomorrowStr && data.tomorrowSchedule !== dayData.schedule) {
            if (!Array.isArray(data.tomorrowSchedule)) data.tomorrowSchedule = [];
            data.tomorrowSchedule.push(newSlot);
            data.tomorrowPrepared = true;
        }

        try { if (typeof global.logActivity === 'function') global.logActivity('Mathias IA', `Créneau ajouté (${dateStr}) : ${timeRangeStr} - ${draft.title}`); } catch (e) {}
        try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) {}
        try { if (typeof global.renderExecutionSchedule === 'function') global.renderExecutionSchedule(); } catch (e) {}
        try { if (typeof global.renderCockpit === 'function') global.renderCockpit(); } catch (e) {}
        try { if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda(); } catch (e) {}

        return { dateStr, slot: newSlot, timeRangeStr };
    }

    function executeCompletedFlow(draft) {
        draft.resolved = true;
        const lines = [];
        let createdRem = null;
        let createdSlot = null;

        if (draft.dest === 'agenda' || draft.dest === 'both') {
            createdSlot = createRealAgendaSlot(draft);
        }
        if (draft.dest === 'reminder' || draft.dest === 'both') {
            createdRem = createRealCustomReminder(draft);
        }

        if (draft.dest === 'both') {
            lines.push(`✅ **Ajouté dans l'Agenda ET dans Alertes & Rappels !**`);
        } else if (draft.dest === 'reminder') {
            lines.push(`🔔 **Rappel programmé dans la catégorie Alerte & Rappel !**`);
        } else {
            lines.push(`📅 **Créneau ajouté dans ton Agenda !**`);
        }

        lines.push('');
        lines.push(`- **Tâche :** ${draft.title}`);
        if (draft.frequency && draft.frequency !== 'once') {
            const freqMap = { daily: 'Tous les jours', weekdays: 'Lun – Ven', weekends: 'Week-end', custom: 'Récurrent' };
            lines.push(`- **Fréquence :** ${freqMap[draft.frequency] || 'Récurrent'}`);
        } else {
            lines.push(`- **Date :** ${formatDateFr(draft.dateIso)}`);
        }
        lines.push(`- **Heure prévue :** ${formatHHhMM(draft.timeHHMM)}`);

        if (createdRem) {
            const trig = createdRem.trigger;
            const trigNote = trig.leadMinutes > 0
                ? `**${formatHHhMM(trig.triggerHHMM)}** *(${formatLeadLabel(trig.leadMinutes)}${!trig.sameDay ? ' · la veille' : ''})*`
                : `**${formatHHhMM(trig.triggerHHMM)}** *(à l'heure pile)*`;
            lines.push(`- **Notification d'alerte :** ${trigNote}`);
            lines.push(`- **Catégorie Alerte :** ${createdRem.reminder.category}`);
        } else {
            lines.push(`- **Notification :** Sans alerte`);
        }

        draft.resultLinks = {
            showAlertsBtn: Boolean(createdRem),
            showAgendaBtn: Boolean(createdSlot),
            dateIso: draft.dateIso
        };

        if (typeof global.showToast === 'function') {
            global.showToast(
                createdRem
                    ? `🔔 Rappel programmé à ${createdRem.trigger.triggerHHMM} : ${draft.title}`
                    : `📅 Ajouté à l'Agenda (${formatHHhMM(draft.timeHHMM)}) : ${draft.title}`,
                'success'
            );
        }

        return lines.join('\n');
    }

    function executeTodoDirect(title, priority) {
        const data = getLiveAppData();
        if (!data) return '⚠️ Données indisponibles.';
        if (!Array.isArray(data.generalTodos)) data.generalTodos = [];
        const prioMap = { urgent: 'critical', high: 'high', normal: 'normal' };
        const item = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            code: 'MR-' + (101 + data.generalTodos.length),
            text: title,
            done: false,
            priority: prioMap[priority] || 'normal',
            status: priority || 'normal',
            space: 'Siège',
            dueDate: '',
            notes: '',
            subtasks: [],
            starred: priority === 'urgent',
            trashed: false,
            createdAt: new Date().toISOString()
        };
        data.generalTodos.unshift(item);
        try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) {}
        try { if (typeof global.updateGeneralTodoBadge === 'function') global.updateGeneralTodoBadge(); } catch (e) {}
        try { if (typeof global.renderCalendarGeneralTodo === 'function') global.renderCalendarGeneralTodo(false); } catch (e) {}
        return `✅ **Tâche ajoutée dans ta To-Do Liste !**\n\n- **Tâche :** ${item.text} (\`${item.code}\`)\n- **Priorité :** ${item.status.toUpperCase()}`;
    }

    function buildRemindersListReply() {
        const data = getLiveAppData();
        const list = (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.ensureRemindersData === 'function')
            ? global.AlertsRemindersHub.ensureRemindersData()
            : ((data && data.customReminders) || []);
        const active = list.filter((r) => r && r.enabled);
        if (!active.length) {
            return {
                content: "📭 **Aucun rappel actif** dans ta catégorie **Alerte & Rappel** pour le moment.\n\nDis-moi par exemple : *« Ajoute-moi un rappel de faire la vaisselle à 14h »*.",
                resultLinks: { showAlertsBtn: true }
            };
        }
        const rows = active.slice(0, 10).map((r) => {
            const when = r.frequency === 'once' && r.dateStr ? formatDateFr(r.dateStr) : (r.frequency === 'daily' ? 'Tous les jours' : r.frequency);
            return `- 🔔 **${r.time}** — **${r.title}** *(${when} · ${r.category || 'Rappel'})*`;
        });
        return {
            content: `🔔 **Tes alertes & rappels actifs (${active.length}) :**\n\n${rows.join('\n')}`,
            resultLinks: { showAlertsBtn: true }
        };
    }

    function findAndProposeDelete(rawQuery, targetHint) {
        const data = getLiveAppData();
        if (!data) return { content: "⚠️ Données indisponibles." };
        const qNorm = norm(rawQuery)
            .replace(/\b(supprim\w*|effac\w*|retir\w*|enlev\w*|annul\w*|le|la|les|mon|ma|mes|un|une|rappel\w*|alerte\w*|alarme\w*|creneau\w*|tache\w*|de|du|des)\b/g, ' ')
            .replace(/\s{2,}/g, ' ')
            .trim();

        const words = qNorm.split(/\s+/).filter((w) => w.length >= 3);
        const timeM = rawQuery.match(/\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/i);
        const wantedHH = timeM ? pad2(parseInt(timeM[1], 10)) : '';

        // 1. Chercher dans Alertes & Rappels (customReminders)
        if (targetHint !== 'slot') {
            const rems = (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.ensureRemindersData === 'function')
                ? global.AlertsRemindersHub.ensureRemindersData()
                : (data.customReminders || []);
            let bestRem = null;
            let bestScore = 0;
            rems.forEach((r) => {
                if (!r) return;
                const rNorm = norm(r.title + ' ' + (r.message || ''));
                let sc = 0;
                if (qNorm.length >= 3 && rNorm.includes(qNorm)) sc += 15;
                words.forEach((w) => { if (rNorm.includes(w)) sc += 5; });
                if (wantedHH && (String(r.time || '').startsWith(wantedHH + ':') || String(r.eventOriginalTime || '').startsWith(wantedHH + ':'))) sc += 8;
                if (sc > bestScore) { bestScore = sc; bestRem = r; }
            });
            if (bestRem && bestScore >= 5) {
                return {
                    content: `🗑️ **Confirmer la suppression de ce rappel ?**\n\n- **Rappel :** ${bestRem.title}\n- **Horaire d'alerte :** ${bestRem.time}`,
                    deleteConfirm: {
                        id: 'del_' + Date.now(),
                        kind: 'reminder',
                        targetId: bestRem.id,
                        title: bestRem.title,
                        resolved: false
                    }
                };
            }
        }

        // 2. Chercher dans les créneaux Agenda
        const today = getAgendaBaseTodayIso();
        const dates = new Set([today, addDaysIso(today, 1)]);
        if (data.days) Object.keys(data.days).forEach((k) => dates.add(k));
        let bestSlot = null;
        let bestDate = today;
        let bestSlotScore = 0;

        dates.forEach((iso) => {
            const list = (data.days && data.days[iso] && data.days[iso].schedule) || (iso === today ? data.schedule : []);
            (list || []).forEach((s) => {
                if (!s || !s.title) return;
                const sNorm = norm(s.title);
                let sc = 0;
                if (qNorm.length >= 3 && sNorm.includes(qNorm)) sc += 15;
                words.forEach((w) => { if (sNorm.includes(w)) sc += 5; });
                if (wantedHH && String(s.time || '').startsWith(wantedHH + 'h')) sc += 8;
                if (sc > bestSlotScore) { bestSlotScore = sc; bestSlot = s; bestDate = iso; }
            });
        });

        if (bestSlot && bestSlotScore >= 5) {
            return {
                content: `🗑️ **Confirmer la suppression de ce créneau d'agenda ?**\n\n- **Créneau :** ${bestSlot.title}\n- **Date :** ${formatDateFr(bestDate)} (${bestSlot.time || ''})`,
                deleteConfirm: {
                    id: 'del_' + Date.now(),
                    kind: 'slot',
                    targetId: bestSlot.id,
                    dateIso: bestDate,
                    title: bestSlot.title,
                    resolved: false
                }
            };
        }

        return { content: "ℹ️ Je n'ai pas trouvé de rappel ou de créneau correspondant à ce nom. Précise son titre ou son heure exacte." };
    }

    function executeConfirmedDelete(delObj) {
        if (!delObj || delObj.resolved) return null;
        delObj.resolved = true;
        const data = getLiveAppData();
        if (!data) return '⚠️ Données indisponibles.';

        if (delObj.kind === 'reminder') {
            if (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.deleteReminder === 'function') {
                global.AlertsRemindersHub.deleteReminder(delObj.targetId);
            } else if (Array.isArray(data.customReminders)) {
                data.customReminders = data.customReminders.filter((r) => String(r.id) !== String(delObj.targetId));
                try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) {}
            }
            return `✅ **Rappel supprimé :** « ${delObj.title} » a bien été retiré de **Alertes & Rappels**.`;
        }

        if (delObj.kind === 'slot') {
            const iso = delObj.dateIso;
            if (data.days && data.days[iso] && Array.isArray(data.days[iso].schedule)) {
                data.days[iso].schedule = data.days[iso].schedule.filter((s) => String(s.id) !== String(delObj.targetId));
            }
            if (Array.isArray(data.schedule)) {
                data.schedule = data.schedule.filter((s) => String(s.id) !== String(delObj.targetId));
            }
            if (Array.isArray(data.tomorrowSchedule)) {
                data.tomorrowSchedule = data.tomorrowSchedule.filter((s) => String(s.id) !== String(delObj.targetId));
            }
            try { if (typeof global.saveToStorage === 'function') global.saveToStorage(true); } catch (e) {}
            try { if (typeof global.renderExecutionSchedule === 'function') global.renderExecutionSchedule(); } catch (e) {}
            try { if (typeof global.renderCockpit === 'function') global.renderCockpit(); } catch (e) {}
            try { if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda(); } catch (e) {}
            return `✅ **Créneau supprimé :** « ${delObj.title} » (${formatDateFr(iso)}) a été retiré de l'Agenda.`;
        }
        return null;
    }

    /* ----------------------------------------------------------------------
       5. GÉNÉRATION DU MESSAGE & DE LA CARTE DE QUESTIONS AUTOMATISÉES
       ---------------------------------------------------------------------- */
    function buildPromptTextForFlow(draft) {
        const whenPart = draft.timeHHMM
            ? `pour **${formatDateFr(draft.dateIso)} à ${formatHHhMM(draft.timeHHMM)}**`
            : `pour **${formatDateFr(draft.dateIso)}**`;

        if (!draft.timeHHMM) {
            return `⚡ **Configuration rapide — « ${draft.title} »** (${whenPart})\n\nChoisis l'heure, l'emplacement (**Alerte & Rappel** ou **Agenda**) et le délai d'alerte à l'avance, puis clique sur **Envoyer & Programmer** :`;
        }
        if (!draft.dest) {
            return `⚡ **Configuration rapide — « ${draft.title} »** (${whenPart})\n\n1. **Où veux-tu l'ajouter ?** *(Alerte & Rappel, Agenda + Alerte, ou Agenda seul)*\n2. **À quelle heure à l'avance dois-je te prévenir ?**`;
        }
        if ((draft.dest === 'reminder' || draft.dest === 'both') && (draft.leadMin === null || draft.leadMin === undefined)) {
            const destLabel = draft.dest === 'both' ? 'Agenda + Alerte & Rappel' : 'Catégorie Alerte & Rappel';
            return `🔔 **${destLabel} — « ${draft.title} »** (${whenPart})\n\n**Combien de temps à l'avance veux-tu être prévenu ?** *(Choisis ci-dessous ou écris par ex. « 10 min avant », « 25 min » ou « à l'heure » puis envoie)*`;
        }
        return `⚡ **Prêt à programmer — « ${draft.title} »** (${whenPart})`;
    }

    // Traite une réponse écrite librement par l'utilisateur dans la barre de chat lorsqu'une question automatisée est ouverte
    function tryConsumeTextReplyForPendingFlow(rawUserText, thread) {
        if (!thread || !Array.isArray(thread.messages)) return null;
        const lastBot = [...thread.messages].reverse().find((m) => m && m.role === 'assistant');
        if (!lastBot) return null;

        // Cas 1 : Confirmation de suppression en attente
        if (lastBot.deleteConfirm && !lastBot.deleteConfirm.resolved) {
            const clean = norm(rawUserText).trim();
            if (/^(oui|ok|confirme\w*|supprime\w*|valide\w*|vas[- ]y)$/.test(clean)) {
                const msg = executeConfirmedDelete(lastBot.deleteConfirm);
                return { handled: true, reply: msg };
            }
            if (/^(non|annul\w*|stop|garde|laisse)$/.test(clean)) {
                lastBot.deleteConfirm.resolved = true;
                return { handled: true, reply: '❎ **Suppression annulée.** Rien n’a été modifié.' };
            }
        }

        // Cas 2 : Flux de questions automatisées (Agenda vs Alerte + Délai à l'avance)
        const draft = lastBot.actionFlow;
        if (!draft || draft.resolved) return null;

        const clean = norm(rawUserText).trim();
        if (/^(annul\w*|stop|abandonne\w*|laisse\s+tomber)$/.test(clean)) {
            draft.resolved = true;
            draft.cancelled = true;
            return { handled: true, reply: '❎ **Programmation annulée.**' };
        }

        // Si l'utilisateur tape une toute nouvelle commande complète ("Ajoute un rappel de..."), ne pas la bloquer dans l'ancien flux
        if (/^(?:ajoute|rajoute|planifie|programme|cree|supprime|liste)\b/.test(clean) && clean.split(/\s+/).length >= 5) {
            return null;
        }

        let touched = false;

        // 1) Heure fournie si elle manquait (ou modifiée)
        if (!draft.timeHHMM) {
            const tInfo = extractEventTimeAndDuration(rawUserText);
            const directHH = normalizeHHMM(rawUserText.replace(/^(?:a|à|vers)\s+/i, '').trim());
            if (tInfo.timeHHMM || directHH) {
                draft.timeHHMM = tInfo.timeHHMM || directHH;
                touched = true;
            }
        }

        // 2) Destination choisie par écrit ("en alerte", "dans l'agenda", "les deux", "agenda sans alerte")
        const parsedDest = parseDestinationFromReply(rawUserText);
        if (parsedDest) {
            draft.dest = parsedDest;
            touched = true;
        }

        // 3) Délai à l'avance fourni par écrit ("10 min avant", "5 min", "à l'heure", "13h45", "1h avant")
        const parsedLead = parseLeadMinutesFromText(rawUserText, draft.timeHHMM);
        if (parsedLead !== null) {
            draft.leadMin = parsedLead;
            // Si l'utilisateur donne directement un délai d'alerte ("10 min avant") alors que dest était encore ouvert,
            // s'il n'avait pas choisi, "Agenda + Alerte" ou "Alerte" : s'il n'a pas mentionné l'agenda, mettons 'both' seulement s'il a dit agenda, sinon posons ou gardons 'reminder' ?
            // Vérifions : si dest est encore null et qu'il répond juste "10 min avant", il reste juste à cliquer/dire Alerte seule ou Agenda + Alerte !
            touched = true;
        }

        // Validation directe par "ok / envoyer / valide / go" si tous les champs ont une sélection
        if (/^(ok|oui|valide\w*|envoi\w*|programme\w*|go|c'est\s+bon)$/.test(clean) && isFlowComplete(draft)) {
            touched = true;
        }

        if (!touched) return null;

        if (isFlowComplete(draft)) {
            const finalMsg = executeCompletedFlow(draft);
            return {
                handled: true,
                reply: finalMsg,
                resultLinks: draft.resultLinks
            };
        }

        // Il manque encore 1 réponse (ex: il a répondu "en rappel", on lui demande maintenant combien de minutes avant !)
        return {
            handled: true,
            followUpFlow: draft,
            reply: buildPromptTextForFlow(draft)
        };
    }

    function renderInteractiveFlowCardHtml(msg) {
        if (!msg) return '';

        // 1. Boutons de raccourcis après exécution réussie ("Voir dans Alerte & Rappel" / "Ouvrir l'Agenda")
        let linksHtml = '';
        if (msg.resultLinks) {
            const btns = [];
            if (msg.resultLinks.showAlertsBtn) {
                btns.push(`<button type="button" class="mth-qa-link-btn is-alert" onclick="MathiasActions.openAlertsCategory()">🔔 Voir dans Alerte &amp; Rappel</button>`);
            }
            if (msg.resultLinks.showAgendaBtn) {
                btns.push(`<button type="button" class="mth-qa-link-btn is-agenda" onclick="MathiasActions.openAgendaDate('${esc(msg.resultLinks.dateIso || '')}')">📅 Voir dans l'Agenda</button>`);
            }
            if (btns.length) {
                linksHtml = `<div class="mth-qa-links-row">${btns.join('')}</div>`;
            }
        }

        // 2. Carte de confirmation de suppression
        if (msg.deleteConfirm && !msg.deleteConfirm.resolved) {
            const did = esc(msg.deleteConfirm.id);
            return `
                <div class="mth-qa-card">
                    <div class="mth-qa-foot">
                        <button type="button" class="mth-qa-submit is-danger" onclick="MathiasActions.confirmDelete('${did}', true)">🗑️ Confirmer la suppression</button>
                        <button type="button" class="mth-qa-cancel" onclick="MathiasActions.confirmDelete('${did}', false)">Annuler</button>
                    </div>
                </div>
            `;
        }

        // 3. Carte interactive des Questions Automatisées (Destination + Heure à l'avance + Envoyer)
        const d = msg.actionFlow;
        if (!d || d.resolved) return linksHtml;

        const fid = esc(d.id);
        const needsLead = d.dest !== 'agenda'; // Affiché dès le départ ou quand Alerte / Agenda+Alerte est actif
        const isPresetLead = typeof d.leadMin === 'number' && LEAD_PRESETS.some((p) => p.min === d.leadMin);
        const customLeadVal = (typeof d.leadMin === 'number' && !isPresetLead) ? `${d.leadMin} min` : (d.customLeadInput || '');
        const readyToSubmit = isFlowComplete(d);

        // Aperçu en direct de l'heure exacte de notification
        let livePreview = '';
        if (d.timeHHMM && d.dest === 'agenda') {
            livePreview = `📅 Sera ajouté le <b>${esc(formatDateFr(d.dateIso))}</b> à <b>${esc(formatHHhMM(d.timeHHMM))}</b> (sans notification).`;
        } else if (d.timeHHMM && d.dest && typeof d.leadMin === 'number') {
            const trig = computeTriggerFromLead(d.dateIso, d.timeHHMM, d.leadMin);
            const whereTxt = d.dest === 'both' ? 'Agenda + Alerte &amp; Rappel' : 'Catégorie Alerte &amp; Rappel';
            livePreview = `🔔 <b>${whereTxt}</b> · Notification envoyée à <b>${esc(formatHHhMM(trig.triggerHHMM))}</b> (${esc(formatLeadLabel(d.leadMin))}).`;
        }

        return `
            <div class="mth-qa-card" data-flow-id="${fid}">
                ${!d.timeHHMM ? `
                    <div class="mth-qa-section">
                        <div class="mth-qa-label">⏰ À quelle heure ?</div>
                        <div class="mth-qa-pills">
                            ${QUICK_TIME_CHOICES.map((hm) => `
                                <button type="button" class="mth-qa-pill ${d.timeHHMM === hm ? 'is-active' : ''}"
                                    onclick="MathiasActions.setFlowTime('${fid}', '${hm}')">${hm.replace(':', 'h')}</button>
                            `).join('')}
                            <input type="time" class="mth-qa-time-in" value="${esc(d.timeHHMM || '14:00')}"
                                onchange="MathiasActions.setFlowTime('${fid}', this.value)">
                        </div>
                    </div>
                ` : ''}

                <div class="mth-qa-section">
                    <div class="mth-qa-label">1. Où veux-tu l'enregistrer ?</div>
                    <div class="mth-qa-dest-grid">
                        <button type="button" class="mth-qa-dest-btn ${d.dest === 'reminder' ? 'is-active' : ''}"
                            onclick="MathiasActions.setFlowDest('${fid}', 'reminder')">
                            <span class="mth-qa-dest-ico">🔔</span>
                            <span>
                                <strong>Alerte &amp; Rappel</strong>
                                <small>Catégorie Alerte uniquement</small>
                            </span>
                        </button>
                        <button type="button" class="mth-qa-dest-btn ${d.dest === 'both' ? 'is-active' : ''}"
                            onclick="MathiasActions.setFlowDest('${fid}', 'both')">
                            <span class="mth-qa-dest-ico">📅+🔔</span>
                            <span>
                                <strong>Agenda + Alerte</strong>
                                <small>Case agenda + notification</small>
                            </span>
                        </button>
                        <button type="button" class="mth-qa-dest-btn ${d.dest === 'agenda' ? 'is-active' : ''}"
                            onclick="MathiasActions.setFlowDest('${fid}', 'agenda')">
                            <span class="mth-qa-dest-ico">📅</span>
                            <span>
                                <strong>Agenda seul</strong>
                                <small>Sans notification</small>
                            </span>
                        </button>
                    </div>
                </div>

                ${needsLead ? `
                    <div class="mth-qa-section">
                        <div class="mth-qa-label">2. Prévenir combien de temps à l'avance ?</div>
                        <div class="mth-qa-pills">
                            ${LEAD_PRESETS.map((p) => {
                                const trigHint = d.timeHHMM
                                    ? ` (${formatHHhMM(computeTriggerFromLead(d.dateIso, d.timeHHMM, p.min).triggerHHMM)})`
                                    : '';
                                return `
                                    <button type="button" class="mth-qa-pill ${d.leadMin === p.min ? 'is-active' : ''}"
                                        onclick="MathiasActions.setFlowLead('${fid}', ${p.min})">
                                        ${esc(p.label)}${esc(trigHint)}
                                    </button>
                                `;
                            }).join('')}
                        </div>
                        <div class="mth-qa-custom-row">
                            <input type="text" class="mth-qa-custom-in"
                                placeholder="Ou libre : ex. 20 min, 45 min, 2h, 13h45…"
                                value="${esc(customLeadVal)}"
                                oninput="MathiasActions.onCustomLeadInput('${fid}', this.value)"
                                onkeydown="if(event.key==='Enter'){event.preventDefault();MathiasActions.submitFlow('${fid}');}">
                        </div>
                    </div>
                ` : ''}

                ${livePreview ? `<div class="mth-qa-preview">${livePreview}</div>` : ''}

                <div class="mth-qa-foot">
                    <button type="button" class="mth-qa-submit ${readyToSubmit ? 'is-ready' : ''}"
                        onclick="MathiasActions.submitFlow('${fid}')">
                        ➤ Envoyer &amp; Programmer
                    </button>
                    <button type="button" class="mth-qa-cancel" onclick="MathiasActions.cancelFlow('${fid}')">
                        Annuler
                    </button>
                </div>
            </div>
        `;
    }

    /* ----------------------------------------------------------------------
       6. CONTRÔLEURS D'INTERACTION UI (CLICS SUR LA CARTE AUTOMATISÉE)
       ---------------------------------------------------------------------- */
    function findFlowOwnerInActiveThread(flowId) {
        if (!global.MathiasAI || typeof global.MathiasAI._getActiveThreadInternal !== 'function') return null;
        const thread = global.MathiasAI._getActiveThreadInternal();
        if (!thread || !Array.isArray(thread.messages)) return null;
        for (let i = thread.messages.length - 1; i >= 0; i--) {
            const m = thread.messages[i];
            if (m && m.actionFlow && m.actionFlow.id === flowId) {
                return { thread, message: m, draft: m.actionFlow };
            }
        }
        return null;
    }

    function syncMathiasUi() {
        if (global.MathiasAI && typeof global.MathiasAI._saveAndRefreshInternal === 'function') {
            global.MathiasAI._saveAndRefreshInternal();
        }
    }

    function setFlowTime(flowId, val) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        const hhmm = normalizeHHMM(val);
        if (hhmm) {
            found.draft.timeHHMM = hhmm;
            syncMathiasUi();
        }
    }

    function setFlowDest(flowId, dest) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        if (['reminder', 'both', 'agenda'].includes(dest)) {
            found.draft.dest = dest;
            syncMathiasUi();
        }
    }

    function setFlowLead(flowId, minutes) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        const m = Math.max(0, Math.round(Number(minutes) || 0));
        found.draft.leadMin = m;
        found.draft.customLeadInput = '';
        // Si l'utilisateur clique directement sur un délai d'alerte avant d'avoir cliqué sur le bouton 1,
        // pré-sélectionner "Alerte & Rappel" uniquement s'il n'avait encore rien choisi ? Non, laissons-le choisir ou s'il clique sur Envoyer on lui indique !
        syncMathiasUi();
    }

    function onCustomLeadInput(flowId, rawVal) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        found.draft.customLeadInput = String(rawVal || '');
        const parsed = parseLeadMinutesFromText(rawVal, found.draft.timeHHMM);
        if (parsed !== null) {
            found.draft.leadMin = parsed;
        }
        // Mise à jour légère de l'état prêt du bouton sans perdre le focus du champ texte !
        const card = typeof document !== 'undefined' ? document.querySelector(`.mth-qa-card[data-flow-id="${flowId}"]`) : null;
        if (card) {
            card.querySelectorAll('.mth-qa-pill').forEach((btn) => btn.classList.remove('is-active'));
            const subBtn = card.querySelector('.mth-qa-submit');
            if (subBtn) subBtn.classList.toggle('is-ready', isFlowComplete(found.draft));
        }
    }

    function submitFlow(flowId) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        const d = found.draft;

        // Relire le champ libre s'il contient une valeur
        if (d.customLeadInput && String(d.customLeadInput).trim()) {
            const parsed = parseLeadMinutesFromText(d.customLeadInput, d.timeHHMM);
            if (parsed !== null) d.leadMin = parsed;
        }

        if (!d.timeHHMM) {
            if (typeof global.showToast === 'function') global.showToast("Choisis d'abord l'heure prévue.", 'info');
            return;
        }
        if (!d.dest) {
            if (typeof global.showToast === 'function') global.showToast("Choisis où l'ajouter : Alerte & Rappel, Agenda + Alerte, ou Agenda seul.", 'info');
            return;
        }
        if (d.dest !== 'agenda' && (d.leadMin === null || d.leadMin === undefined)) {
            if (typeof global.showToast === 'function') global.showToast("Choisis combien de temps à l'avance prévenir (ex: 5 min, 10 min ou À l'heure pile).", 'info');
            return;
        }

        const confirmText = executeCompletedFlow(d);
        // Si ce message portait la carte, pousser la confirmation claire juste en dessous (ou mettre à jour)
        found.thread.messages.push({
            role: 'assistant',
            content: confirmText,
            resultLinks: d.resultLinks,
            at: new Date().toISOString()
        });
        found.thread.updatedAt = new Date().toISOString();
        syncMathiasUi();
    }

    function cancelFlow(flowId) {
        const found = findFlowOwnerInActiveThread(flowId);
        if (!found || found.draft.resolved) return;
        found.draft.resolved = true;
        found.draft.cancelled = true;
        found.thread.messages.push({
            role: 'assistant',
            content: '❎ **Programmation annulée.** Aucune modification effectuée.',
            at: new Date().toISOString()
        });
        found.thread.updatedAt = new Date().toISOString();
        syncMathiasUi();
    }

    function confirmDelete(delId, approved) {
        if (!global.MathiasAI || typeof global.MathiasAI._getActiveThreadInternal !== 'function') return;
        const thread = global.MathiasAI._getActiveThreadInternal();
        if (!thread || !Array.isArray(thread.messages)) return;
        const msg = thread.messages.find((m) => m && m.deleteConfirm && m.deleteConfirm.id === delId && !m.deleteConfirm.resolved);
        if (!msg) return;

        let replyTxt = '❎ **Suppression annulée.**';
        if (approved) {
            replyTxt = executeConfirmedDelete(msg.deleteConfirm) || replyTxt;
        } else {
            msg.deleteConfirm.resolved = true;
        }
        thread.messages.push({
            role: 'assistant',
            content: replyTxt,
            at: new Date().toISOString()
        });
        thread.updatedAt = new Date().toISOString();
        syncMathiasUi();
    }

    function openAlertsCategory() {
        if (typeof global.openAlertsDrawer === 'function') {
            global.openAlertsDrawer();
        }
        if (global.AlertsRemindersHub && typeof global.AlertsRemindersHub.setTab === 'function') {
            global.AlertsRemindersHub.setTab('reminders');
        }
    }

    function openAgendaDate(dateIso) {
        if (typeof global.closeAlertsDrawer === 'function') {
            try { global.closeAlertsDrawer(); } catch (e) {}
        }
        const d = getLiveAppData();
        if (d && dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
            d.currentDate = dateIso;
        }
        if (typeof global.switchTab === 'function') {
            global.switchTab('tab-agenda', true);
        }
        try { if (typeof global.renderRealityAgenda === 'function') global.renderRealityAgenda(); } catch (e) {}
    }

    /* ----------------------------------------------------------------------
       7. POINT D'ENTRÉE PRINCIPAL APPELÉ PAR MATHIAS.JS
       ---------------------------------------------------------------------- */
    function handleOutgoingUserMessage(rawText, thread) {
        // 1. Vérifier d'abord si l'utilisateur répond à une question automatisée en attente
        const pendingReply = tryConsumeTextReplyForPendingFlow(rawText, thread);
        if (pendingReply && pendingReply.handled) {
            if (pendingReply.followUpFlow) {
                // Déplacer la carte interactive sur le nouveau message de suivi pour qu'elle reste juste en bas du chat
                thread.messages.forEach((m) => {
                    if (m && m.actionFlow && m.actionFlow.id === pendingReply.followUpFlow.id) {
                        delete m.actionFlow;
                    }
                });
                return {
                    handled: true,
                    botMessage: {
                        role: 'assistant',
                        content: pendingReply.reply,
                        actionFlow: pendingReply.followUpFlow,
                        at: new Date().toISOString()
                    }
                };
            }
            return {
                handled: true,
                botMessage: {
                    role: 'assistant',
                    content: pendingReply.reply,
                    resultLinks: pendingReply.resultLinks || null,
                    at: new Date().toISOString()
                }
            };
        }

        // 2. Détection rapide d'une nouvelle commande (Rappel / Alerte / Agenda / To-Do / Liste / Suppression)
        const cmd = parseFastUserCommand(rawText);
        if (!cmd) return { handled: false };

        if (cmd.type === 'list_reminders') {
            const res = buildRemindersListReply();
            return {
                handled: true,
                botMessage: {
                    role: 'assistant',
                    content: res.content,
                    resultLinks: res.resultLinks,
                    at: new Date().toISOString()
                }
            };
        }

        if (cmd.type === 'add_todo') {
            return {
                handled: true,
                botMessage: {
                    role: 'assistant',
                    content: executeTodoDirect(cmd.title, cmd.priority),
                    at: new Date().toISOString()
                }
            };
        }

        if (cmd.type === 'delete_item') {
            const delRes = findAndProposeDelete(cmd.rawQuery, cmd.targetHint);
            return {
                handled: true,
                botMessage: {
                    role: 'assistant',
                    content: delRes.content,
                    deleteConfirm: delRes.deleteConfirm || null,
                    at: new Date().toISOString()
                }
            };
        }

        if (cmd.type === 'schedule_flow') {
            const draft = cmd.draft;
            // Si TOUT est déjà précisé dans la même phrase (ex: "Ajoute un rappel de faire la vaisselle à 14h et préviens-moi 10 min avant"),
            // exécuter immédiatement sans faire perdre 1 seconde !
            if (isFlowComplete(draft)) {
                const doneText = executeCompletedFlow(draft);
                return {
                    handled: true,
                    botMessage: {
                        role: 'assistant',
                        content: doneText,
                        resultLinks: draft.resultLinks,
                        at: new Date().toISOString()
                    }
                };
            }
            // Sinon, afficher instantanément les questions automatisées (Agenda vs Alerte + Heure à l'avance) !
            return {
                handled: true,
                botMessage: {
                    role: 'assistant',
                    content: buildPromptTextForFlow(draft),
                    actionFlow: draft,
                    at: new Date().toISOString()
                }
            };
        }

        return { handled: false };
    }

    // Appelé à la fin d'une génération du modèle IA local si l'utilisateur avait formulé sa demande de façon inhabituelle
    function processModelGeneratedSecretCommands(rawModelOutput, originalUserText, botMsg) {
        const actions = extractSecretActionsFromModelOutput(rawModelOutput);
        const cleanVisible = stripSecretActionTags(rawModelOutput);
        if (!actions.length) {
            botMsg.content = cleanVisible || rawModelOutput;
            return false;
        }

        const flowCmd = buildFlowFromModelSecretAction(actions[0], originalUserText);
        botMsg.content = cleanVisible;

        if (!flowCmd) return false;

        if (flowCmd.type === 'add_todo') {
            const todoMsg = executeTodoDirect(flowCmd.title, flowCmd.priority);
            botMsg.content = (cleanVisible ? cleanVisible + '\n\n' : '') + todoMsg;
            return true;
        }

        if (flowCmd.type === 'schedule_flow') {
            const draft = flowCmd.draft;
            if (isFlowComplete(draft)) {
                const execTxt = executeCompletedFlow(draft);
                botMsg.content = (cleanVisible ? cleanVisible + '\n\n' : '') + execTxt;
                botMsg.resultLinks = draft.resultLinks;
            } else {
                botMsg.content = (cleanVisible ? cleanVisible + '\n\n' : '') + buildPromptTextForFlow(draft);
                botMsg.actionFlow = draft;
            }
            return true;
        }

        return false;
    }

    global.MathiasActions = {
        SECRET_COMMAND_PROMPT,
        LEAD_PRESETS,
        parseFastUserCommand,
        parseLeadMinutesFromText,
        parseDestinationFromReply,
        computeTriggerFromLead,
        stripSecretActionTags,
        extractSecretActionsFromModelOutput,
        handleOutgoingUserMessage,
        processModelGeneratedSecretCommands,
        renderInteractiveFlowCardHtml,
        setFlowTime,
        setFlowDest,
        setFlowLead,
        onCustomLeadInput,
        submitFlow,
        cancelFlow,
        confirmDelete,
        openAlertsCategory,
        openAgendaDate
    };
})(typeof window !== 'undefined' ? window : globalThis);
