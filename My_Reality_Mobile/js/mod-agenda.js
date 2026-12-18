// ==========================================================================
// MODULE 01 — AGENDA PC COMPACTISÉ EN FORMAT PAYSAGE (ÉCHELLE 0.5x FLUIDE)
// Reproduction fidèle de l'Agenda PC (app.js + styles.css) en paysage mobile :
//  - Topbar PC exacte : ← OS · Aujourd'hui · ◀ ▶ · Mois/Date · [Jour|Semaine|Mois] · + Créneau · + 🏆
//  - Colonne gauche Mini-Calendrier mensuel indépendant avec sélection bleue lumineuse
//  - Vue Mois 7 colonnes : badges TODAY / DEMAIN, puces Victoires 🏆 & Créneaux 08h30 + "+N de plus..."
//  - Clic sur N'IMPORTE QUELLE case -> Vue Jour 24h (00h00 → 23h00) identique au PC :
//    ← Retour, badge empilé SAM / 5, planning 24h, heure courante cyan, cartes créneau
//    avec case à cocher, horaire, description, 📎 pièce jointe, 🔔 rappel veille, ✕ supprimer,
//    et "+ Planifier à XXh00" sur chaque tranche horaire
//  - Vue Semaine 7 colonnes interactives + Modals PC (+ Créneau complet & + 🏆 Victoire)
// ==========================================================================
(function (global) {
  'use strict';

  const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const DAYS_FULL_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const DAYS_SHORT_FR = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
  const WDAYS_MON_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const WDAYS_FULL_MON_FR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseIso(iso) {
    const p = String(iso || '').split('-').map(Number);
    return new Date(p[0] || 2026, (p[1] || 1) - 1, p[2] || 1);
  }

  function isoOf(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatHourDot(hhmm) {
    return String(hhmm || '09:00').replace(':', 'h');
  }

  function hourNumberOf(hhmm) {
    const m = String(hhmm || '').match(/^(\d{1,2})/);
    return m ? Math.max(0, Math.min(23, parseInt(m[1], 10))) : 9;
  }

  function createAgendaModule(app) {
    const nowInit = new Date();
    const state = {
      viewMode: 'month', // 'month' | 'week' | 'day'
      prevViewMode: 'month',
      activeDate: app.store.todayIso(),
      viewYear: nowInit.getFullYear(),
      viewMonth: nowInit.getMonth(),
      miniYear: nowInit.getFullYear(),
      miniMonth: nowInit.getMonth(),
      scrolledOnceForDate: ''
    };

    function getRealToday() {
      return app.store.todayIso();
    }

    function getTomorrowStr() {
      return app.store.addDaysIso(getRealToday(), 1);
    }

    // Parité PC peekDayData(dateStr) : relie ruleOfThree (Auj.), tomorrowVictories (J+1) & dailyVictories
    function getVictoriesArrayForDate(dateStr, createIfMissing) {
      const data = app.store.getData();
      const t0 = getRealToday();
      const t1 = getTomorrowStr();
      if (dateStr === t0) return data.ruleOfThree || [];
      if (dateStr === t1) return data.tomorrowVictories || [];
      if (!data.dailyVictories || typeof data.dailyVictories !== 'object') {
        if (!createIfMissing) return [];
        data.dailyVictories = {};
      }
      if (!Array.isArray(data.dailyVictories[dateStr])) {
        if (!createIfMissing) return [];
        data.dailyVictories[dateStr] = [];
      }
      return data.dailyVictories[dateStr];
    }

    function getEventsForDate(dateStr) {
      return (app.store.getData().events || [])
        .filter(e => e.date === dateStr)
        .sort((a, b) => String(a.start || '00:00').localeCompare(String(b.start || '00:00')));
    }

    function selectDate(dateStr, openDayView) {
      state.activeDate = dateStr;
      const d = parseIso(dateStr);
      state.viewYear = d.getFullYear();
      state.viewMonth = d.getMonth();
      state.miniYear = d.getFullYear();
      state.miniMonth = d.getMonth();
      if (openDayView) {
        if (state.viewMode !== 'day') state.prevViewMode = state.viewMode;
        state.viewMode = 'day';
        state.scrolledOnceForDate = '';
      }
      app.rerenderActiveModule();
    }

    function navigateMain(delta) {
      if (state.viewMode === 'month') {
        const dt = new Date(state.viewYear, state.viewMonth + delta, 1);
        state.viewYear = dt.getFullYear();
        state.viewMonth = dt.getMonth();
        state.miniYear = state.viewYear;
        state.miniMonth = state.viewMonth;
      } else if (state.viewMode === 'week') {
        selectDate(app.store.addDaysIso(state.activeDate, delta * 7), false);
        return;
      } else {
        selectDate(app.store.addDaysIso(state.activeDate, delta), true);
        return;
      }
      app.rerenderActiveModule();
    }

    function navigateMini(delta) {
      const dt = new Date(state.miniYear, state.miniMonth + delta, 1);
      state.miniYear = dt.getFullYear();
      state.miniMonth = dt.getMonth();
      app.rerenderActiveModule();
    }

    // ----------------------------------------------------------------------
    // MODAL PC EXACT : AJOUT / ÉDITION CRÉNEAU (HORAIRE 24H, 📎 PIÈCE JOINTE, 🔔 VEILLE)
    // ----------------------------------------------------------------------
    function openEventModal(dateStr, defaultHour, editId) {
      const data = app.store.getData();
      const targetDate = dateStr || state.activeDate;
      const existing = editId ? data.events.find(e => String(e.id) === String(editId)) : null;

      const startDef = defaultHour != null ? `${String(defaultHour).padStart(2, '0')}:00` : '09:00';
      const endDef = defaultHour != null ? `${String(Math.min(23, defaultHour + 1)).padStart(2, '0')}:00` : '10:30';
      const ev = existing || {
        date: targetDate,
        start: startDef,
        end: endDef,
        title: '',
        notes: '',
        category: 'Focus',
        attachment: '',
        notificationEve: { enabled: false, time: '20:00' }
      };
      const notifyOn = !!(ev.notificationEve && ev.notificationEve.enabled);
      const notifyTime = (ev.notificationEve && ev.notificationEve.time) || '20:00';

      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="gcalEvTitle">Titre du créneau / événement</label>
          <input id="gcalEvTitle" class="mros-input" type="text" value="${esc(ev.title)}" placeholder="Ex : 🔥 DEEP WORK 1 : Victoire N°1">
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="gcalEvDate">Date</label>
            <input id="gcalEvDate" class="mros-input" type="date" value="${esc(ev.date)}">
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="gcalEvAttach">📎 Pièce jointe (nom / réf.)</label>
            <input id="gcalEvAttach" class="mros-input" type="text" value="${esc(ev.attachment || '')}" placeholder="Ex : Dossier_Q1.pdf">
          </div>
        </div>
        <div class="mros-field-row">
          <div class="mros-field">
            <label class="mros-field-label" for="gcalEvStart">Début (00h–23h)</label>
            <input id="gcalEvStart" class="mros-input" type="time" value="${esc(ev.start)}">
          </div>
          <div class="mros-field">
            <label class="mros-field-label" for="gcalEvEnd">Fin</label>
            <input id="gcalEvEnd" class="mros-input" type="time" value="${esc(ev.end)}">
          </div>
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="gcalEvDesc">Description / Priorité</label>
          <input id="gcalEvDesc" class="mros-input" type="text" value="${esc(ev.notes || '')}" placeholder="Ex : Priorité absolue, mode avion…">
        </div>
        <div class="mros-field-row">
          <label class="mros-toggle-line" style="align-self:center;">
            <input id="gcalEvNotify" type="checkbox" ${notifyOn ? 'checked' : ''}>
            <span>🔔 Rappel la veille</span>
          </label>
          <div class="mros-field">
            <label class="mros-field-label" for="gcalEvNotifyTime">Heure du rappel</label>
            <input id="gcalEvNotifyTime" class="mros-input" type="time" value="${esc(notifyTime)}">
          </div>
        </div>
      `;

      const footHtml = `
        ${existing ? `<button type="button" id="gcalEvDel" class="mros-btn mros-btn-danger">Supprimer</button>` : ''}
        <button type="button" id="gcalEvSave" class="mros-btn mros-btn-primary">${existing ? 'Enregistrer' : 'Planifier'}</button>
      `;

      app.openSheet(existing ? 'Modifier le créneau' : `Planifier · ${targetDate}`, bodyHtml, footHtml, () => {
        const titleEl = document.getElementById('gcalEvTitle');
        if (!existing && titleEl) setTimeout(() => titleEl.focus(), 60);

        document.getElementById('gcalEvSave').addEventListener('click', () => {
          const title = (document.getElementById('gcalEvTitle').value || '').trim();
          if (!title) { app.toast('Indiquez un titre'); return; }
          const payload = {
            date: document.getElementById('gcalEvDate').value || targetDate,
            start: document.getElementById('gcalEvStart').value || '09:00',
            end: document.getElementById('gcalEvEnd').value || '10:00',
            title,
            notes: (document.getElementById('gcalEvDesc').value || '').trim(),
            attachment: (document.getElementById('gcalEvAttach').value || '').trim(),
            notificationEve: {
              enabled: !!document.getElementById('gcalEvNotify').checked,
              time: document.getElementById('gcalEvNotifyTime').value || '20:00'
            }
          };
          if (existing) {
            Object.assign(existing, payload);
          } else {
            data.events.push(Object.assign({ id: app.store.uid('ev'), category: 'Focus', done: false }, payload));
          }
          state.activeDate = payload.date;
          const dt = parseIso(payload.date);
          state.viewYear = dt.getFullYear();
          state.viewMonth = dt.getMonth();
          state.miniYear = dt.getFullYear();
          state.miniMonth = dt.getMonth();
          app.store.save('agenda_event');
          app.closeSheet();
          app.toast(existing ? 'Créneau mis à jour' : 'Créneau planifié');
          app.rerenderActiveModule();
        });

        const delBtn = document.getElementById('gcalEvDel');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            data.events = data.events.filter(e => String(e.id) !== String(existing.id));
            app.store.save('agenda_delete');
            app.closeSheet();
            app.toast('Créneau supprimé');
            app.rerenderActiveModule();
          });
        }
      });
    }

    // ----------------------------------------------------------------------
    // MODAL PC EXACT : + 🏆 AJOUTER UNE VICTOIRE SUR UNE DATE
    // ----------------------------------------------------------------------
    function openVictoryModal(dateStr) {
      const targetDate = dateStr || state.activeDate;
      const bodyHtml = `
        <div class="mros-field">
          <label class="mros-field-label" for="gcalVicDate">Date</label>
          <input id="gcalVicDate" class="mros-input" type="date" value="${esc(targetDate)}">
        </div>
        <div class="mros-field">
          <label class="mros-field-label" for="gcalVicTxt">🏆 Victoire décisive du jour</label>
          <input id="gcalVicTxt" class="mros-input" type="text" placeholder="Ex : Finaliser le livrable prioritaire">
        </div>
      `;
      app.openSheet('Ajouter une Victoire 🏆', bodyHtml, `
        <button type="button" id="gcalVicSave" class="mros-btn mros-btn-primary">Ajouter</button>
      `, () => {
        const inp = document.getElementById('gcalVicTxt');
        if (inp) setTimeout(() => inp.focus(), 60);
        document.getElementById('gcalVicSave').addEventListener('click', () => {
          const text = (document.getElementById('gcalVicTxt').value || '').trim();
          const dStr = document.getElementById('gcalVicDate').value || targetDate;
          if (!text) { app.toast('Saisissez une victoire'); return; }
          const arr = getVictoriesArrayForDate(dStr, true);
          arr.push({ id: app.store.uid('vic'), text, done: false });
          app.store.save('agenda_victory_add');
          app.closeSheet();
          app.toast('Victoire ajoutée à l’agenda');
          app.rerenderActiveModule();
        });
      });
    }

    // ----------------------------------------------------------------------
    // MINI-CALENDRIER GAUCHE (EXACT PC renderGcalMiniCalendar)
    // ----------------------------------------------------------------------
    function renderMiniCalendarHtml() {
      const realToday = getRealToday();
      const firstDay = new Date(state.miniYear, state.miniMonth, 1);
      const totalDays = new Date(state.miniYear, state.miniMonth + 1, 0).getDate();
      const startCol = (firstDay.getDay() + 6) % 7;
      const prevLastDay = new Date(state.miniYear, state.miniMonth, 0).getDate();

      let cells = '';
      for (let i = startCol - 1; i >= 0; i--) {
        const dayNum = prevLastDay - i;
        const d = new Date(state.miniYear, state.miniMonth - 1, dayNum);
        const dStr = isoOf(d);
        cells += `<button type="button" class="gcal-mini-cell other-month ${dStr === state.activeDate ? 'is-selected' : ''}" data-mini-date="${dStr}">${dayNum}</button>`;
      }
      for (let d = 1; d <= totalDays; d++) {
        const dStr = isoOf(new Date(state.miniYear, state.miniMonth, d));
        const cls = ['gcal-mini-cell', dStr === realToday ? 'is-today' : '', dStr === state.activeDate ? 'is-selected' : ''].filter(Boolean).join(' ');
        cells += `<button type="button" class="${cls}" data-mini-date="${dStr}">${d}</button>`;
      }
      const rendered = startCol + totalDays;
      const targetTotal = rendered <= 35 ? 35 : 42;
      let nextD = 1;
      for (let i = rendered; i < targetTotal; i++) {
        const dStr = isoOf(new Date(state.miniYear, state.miniMonth + 1, nextD));
        cells += `<button type="button" class="gcal-mini-cell other-month ${dStr === state.activeDate ? 'is-selected' : ''}" data-mini-date="${dStr}">${nextD}</button>`;
        nextD++;
      }

      return `
        <aside class="gcal-sidebar">
          <div class="gcal-mini-box">
            <div class="gcal-mini-header">
              <span class="gcal-mini-month-title">${MONTHS_FR[state.miniMonth]} ${state.miniYear}</span>
              <div class="gcal-mini-nav">
                <button type="button" class="gcal-mini-nav-btn" data-mini-nav="-1" aria-label="Mois précédent">◀</button>
                <button type="button" class="gcal-mini-nav-btn" data-mini-nav="1" aria-label="Mois suivant">▶</button>
              </div>
            </div>
            <div class="gcal-mini-grid">
              ${WDAYS_MON_FR.map(h => `<div class="gcal-mini-dayhead">${h}</div>`).join('')}
              ${cells}
            </div>
          </div>
        </aside>
      `;
    }

    // ----------------------------------------------------------------------
    // VUE MOIS PC EXACTE (IMAGE 1)
    // ----------------------------------------------------------------------
    function renderMonthViewHtml() {
      const realToday = getRealToday();
      const tomorrowStr = getTomorrowStr();
      const firstDay = new Date(state.viewYear, state.viewMonth, 1);
      const totalDays = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
      const startCol = (firstDay.getDay() + 6) % 7;
      const prevLastDay = new Date(state.viewYear, state.viewMonth, 0).getDate();

      const cellsData = [];
      for (let i = startCol - 1; i >= 0; i--) {
        const dayNum = prevLastDay - i;
        const d = new Date(state.viewYear, state.viewMonth - 1, dayNum);
        const label = (i === startCol - 1) ? `${d.getMonth() + 1}/${dayNum}` : String(dayNum);
        cellsData.push({ dateStr: isoOf(d), label, isCurrentMonth: false });
      }
      for (let d = 1; d <= totalDays; d++) {
        const dt = new Date(state.viewYear, state.viewMonth, d);
        const label = d === 1 ? `${dt.getMonth() + 1}/1` : String(d);
        cellsData.push({ dateStr: isoOf(dt), label, isCurrentMonth: true });
      }
      const targetTotal = cellsData.length <= 35 ? 35 : 42;
      let nextD = 1;
      while (cellsData.length < targetTotal) {
        const dt = new Date(state.viewYear, state.viewMonth + 1, nextD);
        const label = nextD === 1 ? `${dt.getMonth() + 1}/1` : String(nextD);
        cellsData.push({ dateStr: isoOf(dt), label, isCurrentMonth: false });
        nextD++;
      }

      const rowCount = targetTotal / 7;
      const activeDt = parseIso(state.activeDate);
      const activeColIdx = (activeDt.getDay() + 6) % 7;
      const isActiveInViewMonth = activeDt.getFullYear() === state.viewYear && activeDt.getMonth() === state.viewMonth;

      const headerHtml = WDAYS_MON_FR.map((w, idx) => {
        const isColActive = isActiveInViewMonth && idx === activeColIdx;
        return `<div class="gcal-month-dayhead ${isColActive ? 'is-col-active' : ''}">${isColActive ? `${w} ${activeDt.getDate()}` : w}</div>`;
      }).join('');

      const cellsHtml = cellsData.map(cell => {
        const dStr = cell.dateStr;
        const isToday = dStr === realToday;
        const isTomorrow = dStr === tomorrowStr;
        const isSelected = dStr === state.activeDate;

        const victories = getVictoriesArrayForDate(dStr, false);
        const events = getEventsForDate(dStr);

        const items = [];
        events.forEach(ev => items.push({ type: 'schedule', data: ev }));
        victories.forEach(v => items.push({ type: 'victory', data: v }));

        const maxVisible = 3;
        const visible = items.slice(0, maxVisible);
        const hiddenCount = items.length - maxVisible;

        const chips = visible.map(it => {
          if (it.type === 'victory') {
            const v = it.data;
            return `
              <div class="gcal-event-chip chip-victory ${v.done ? 'done' : ''}">
                <span class="gcal-chip-time">🏆</span>
                <span class="chip-text">${esc(v.text)}</span>
              </div>
            `;
          }
          const ev = it.data;
          const timeOnly = formatHourDot(ev.start);
          return `
            <div class="gcal-event-chip ${isTomorrow ? 'chip-tomorrow' : 'chip-schedule'} ${ev.done ? 'done' : ''}">
              <span class="gcal-chip-time">${esc(timeOnly)}</span>
              <span class="chip-text">${esc(ev.title)}</span>
              ${ev.attachment ? '<span class="gcal-chip-ico">📎</span>' : ''}
              ${ev.notificationEve && ev.notificationEve.enabled ? '<span class="gcal-chip-ico is-bell">🔔</span>' : ''}
            </div>
          `;
        }).join('');

        const moreHtml = hiddenCount > 0
          ? `<div class="gcal-more-chip">+${hiddenCount} de plus...</div>`
          : '';

        return `
          <div class="gcal-month-cell ${cell.isCurrentMonth ? '' : 'other-month'} ${isToday ? 'is-today-cell' : ''} ${isSelected ? 'is-selected' : ''}" data-open-day="${dStr}" title="Ouvrir la journée du ${cell.label}">
            <div class="gcal-cell-header">
              <span class="gcal-cell-day-num">${esc(cell.label)}</span>
              <div class="gcal-cell-badges">
                ${isToday ? '<span class="gcal-badge-today">TODAY</span>' : ''}
                ${isTomorrow ? '<span class="gcal-badge-tomorrow">DEMAIN</span>' : ''}
              </div>
            </div>
            <div class="gcal-cell-events-list">
              ${chips}
              ${moreHtml}
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="gcal-month-wrap">
          <div class="gcal-month-head-row">${headerHtml}</div>
          <div class="gcal-month-grid" style="grid-template-rows:repeat(${rowCount}, minmax(0, 1fr));">
            ${cellsHtml}
          </div>
        </div>
      `;
    }

    // ----------------------------------------------------------------------
    // VUE JOUR 24H PC EXACTE (00h00 → 23h00 · IMAGE 2)
    // ----------------------------------------------------------------------
    function renderDayViewHtml() {
      const dStr = state.activeDate;
      const realToday = getRealToday();
      const tomorrowStr = getTomorrowStr();
      const isToday = dStr === realToday;
      const isTomorrow = dStr === tomorrowStr;
      const d = parseIso(dStr);
      const dayShort = DAYS_SHORT_FR[d.getDay()];
      const dayNum = d.getDate();
      const fullDateLabel = `${DAYS_FULL_FR[d.getDay()]} ${dayNum} ${MONTHS_FR[d.getMonth()]} ${d.getFullYear()}`;
      const currentHour = new Date().getHours();

      const events = getEventsForDate(dStr);
      const victories = getVictoriesArrayForDate(dStr, false);

      // Grouper les événements par tranche horaire 00h..23h
      const byHour = {};
      for (let h = 0; h < 24; h++) byHour[h] = [];
      events.forEach(ev => {
        byHour[hourNumberOf(ev.start)].push(ev);
      });

      let timelineHtml = '';
      for (let h = 0; h < 24; h++) {
        const hStr = `${String(h).padStart(2, '0')}h00`;
        const isCurrentHr = isToday && h === currentHour;
        const slotEvents = byHour[h];

        const cardsHtml = slotEvents.map(ev => {
          const hasAttach = !!(ev.attachment && ev.attachment.trim());
          const hasNotify = !!(ev.notificationEve && ev.notificationEve.enabled);
          const timeRange = `${formatHourDot(ev.start)} - ${formatHourDot(ev.end)}`;
          return `
            <div class="gcal-timeline-event-card ${ev.done ? 'done' : ''}" data-day-ev-edit="${esc(ev.id)}">
              <div class="gcal-timeline-event-left">
                <input type="checkbox" class="gcal-chip-check" ${ev.done ? 'checked' : ''} data-day-ev-toggle="${esc(ev.id)}" aria-label="Valider">
                <span class="gcal-timeline-event-time">${esc(timeRange)}</span>
                <div class="gcal-timeline-event-info">
                  <div class="gcal-timeline-event-title">${esc(ev.title)}</div>
                  ${ev.notes ? `<div class="gcal-timeline-event-desc">${esc(ev.notes)}</div>` : ''}
                  ${(hasAttach || hasNotify) ? `
                    <div class="gcal-timeline-event-meta-tags">
                      ${hasAttach ? `<span class="gcal-tag-pill tag-attachment">📎 ${esc(ev.attachment)}</span>` : ''}
                      ${hasNotify ? `<span class="gcal-tag-pill tag-notify">🔔 Veille à ${esc(ev.notificationEve.time)}</span>` : ''}
                    </div>
                  ` : ''}
                </div>
              </div>
              <button type="button" class="gcal-timeline-del-btn" data-day-ev-del="${esc(ev.id)}" title="Supprimer">✕</button>
            </div>
          `;
        }).join('');

        timelineHtml += `
          <div class="gcal-hour-row ${isCurrentHr ? 'is-current-hour' : ''}" data-hour-slot="${h}">
            <div class="gcal-hour-label">${hStr}</div>
            <div class="gcal-hour-events-col" data-plan-hour="${h}">
              ${cardsHtml}
              <button type="button" class="gcal-hour-add-hint" data-plan-hour="${h}">+ Planifier à ${hStr}</button>
            </div>
          </div>
        `;
      }

      const victoriesBarHtml = victories.length ? `
        <div class="gcal-day-vic-strip">
          ${victories.map((v, idx) => `
            <div class="gcal-day-vic-chip ${v.done ? 'done' : ''}">
              <input type="checkbox" class="gcal-chip-check" ${v.done ? 'checked' : ''} data-day-vic-tog="${idx}">
              <span>🏆 ${esc(v.text)}</span>
              <button type="button" class="gcal-day-vic-del" data-day-vic-del="${idx}" title="Supprimer">✕</button>
            </div>
          `).join('')}
        </div>
      ` : '';

      return `
        <div class="gcal-day-detail-pane">
          <div class="gcal-day-top-bar">
            <div class="gcal-day-top-left">
              <button type="button" class="gcal-day-back-btn" id="gcalDayBackBtn" title="Retour aux cases de l'agenda">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                <span>Retour</span>
              </button>

              <div class="gcal-day-badge-stacked">
                <span class="gcal-day-badge-shortname">${dayShort}</span>
                <span class="gcal-day-badge-bignum">${dayNum}</span>
              </div>

              <div class="gcal-day-meta-info">
                <span class="gcal-day-meta-fullmonth">${esc(fullDateLabel)}</span>
                <div class="gcal-day-meta-sub">
                  ${isToday ? '<span class="gcal-live-today">AUJOURD\'HUI</span>' : ''}
                  ${isTomorrow ? '<span class="gcal-live-tomorrow">DEMAIN (J+1)</span>' : ''}
                  <span class="gcal-day-meta-range">Planning 24h (00h00 - 23h00)</span>
                </div>
              </div>
            </div>

            <div class="gcal-day-top-right">
              <span class="gcal-stat-pill">⏰ ${events.length} créneau${events.length > 1 ? 'x' : ''}</span>
              ${victories.length ? `<span class="gcal-stat-pill is-gold">🏆 ${victories.filter(v => v.done).length}/${victories.length}</span>` : ''}
              <button type="button" class="gcal-btn-blue" id="gcalDayAddEventBtn">+ Événement</button>
            </div>
          </div>

          ${victoriesBarHtml}

          <div class="gcal-day-timeline-scroll" id="gcalDayTimelineScroll">
            ${timelineHtml}
          </div>
        </div>
      `;
    }

    // ----------------------------------------------------------------------
    // VUE SEMAINE PC EXACTE (7 COLONNES INTERACTIVES)
    // ----------------------------------------------------------------------
    function renderWeekViewHtml() {
      const realToday = getRealToday();
      const tomorrowStr = getTomorrowStr();
      const base = parseIso(state.activeDate);
      const offset = (base.getDay() + 6) % 7;
      const monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() - offset);

      let cols = '';
      for (let i = 0; i < 7; i++) {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const dStr = isoOf(d);
        const isToday = dStr === realToday;
        const isTomorrow = dStr === tomorrowStr;
        const isSelected = dStr === state.activeDate;
        const events = getEventsForDate(dStr);
        const victories = getVictoriesArrayForDate(dStr, false);

        cols += `
          <div class="gcal-week-col ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}">
            <div class="gcal-week-col-head" data-open-day="${dStr}">
              <div>
                <div class="gcal-week-dname">${WDAYS_FULL_MON_FR[i].slice(0, 3)}</div>
                <div class="gcal-week-dnum">${d.getDate()}</div>
              </div>
              <div class="gcal-week-head-right">
                ${isToday ? '<span class="gcal-badge-today">TODAY</span>' : ''}
                ${isTomorrow ? '<span class="gcal-badge-tomorrow">J+1</span>' : ''}
                <button type="button" class="gcal-week-add-btn" data-wk-add="${dStr}" title="Planifier">+</button>
              </div>
            </div>
            <div class="gcal-week-col-body">
              ${victories.map((v, idx) => `
                <div class="gcal-week-vic ${v.done ? 'done' : ''}">
                  <input type="checkbox" class="gcal-chip-check" ${v.done ? 'checked' : ''} data-wk-vic-tog="${dStr}|${idx}">
                  <span>🏆 ${esc(v.text)}</span>
                </div>
              `).join('')}
              ${events.length ? events.map(ev => `
                <div class="gcal-week-ev ${ev.done ? 'done' : ''}" data-day-ev-edit="${esc(ev.id)}">
                  <div class="gcal-week-ev-top">
                    <span class="gcal-week-ev-time">${esc(formatHourDot(ev.start))}</span>
                    <input type="checkbox" class="gcal-chip-check" ${ev.done ? 'checked' : ''} data-day-ev-toggle="${esc(ev.id)}">
                  </div>
                  <div class="gcal-week-ev-title">${esc(ev.title)}</div>
                </div>
              `).join('') : (!victories.length ? '<div class="gcal-week-empty">Libre</div>' : '')}
            </div>
          </div>
        `;
      }

      return `<div class="gcal-week-grid">${cols}</div>`;
    }

    function getTopHeadingLabel() {
      if (state.viewMode === 'day') {
        const d = parseIso(state.activeDate);
        return `${DAYS_FULL_FR[d.getDay()]} ${d.getDate()} ${MONTHS_FR[d.getMonth()].toLowerCase()} ${d.getFullYear()}`;
      }
      return `${MONTHS_FR[state.viewMonth]} ${state.viewYear}`;
    }

    return {
      landscapeMode: true,
      topActionsHtml: () => '',
      render: () => `
        <div class="gcal-window">
          <header class="gcal-topbar">
            <div class="gcal-topbar-left">
              <button type="button" class="gcal-btn-today" id="gcalBtnToday">Aujourd'hui</button>
              <div class="gcal-nav-arrows">
                <button type="button" class="gcal-nav-btn" data-gcal-nav="-1" title="Précédent">◀</button>
                <button type="button" class="gcal-nav-btn" data-gcal-nav="1" title="Suivant">▶</button>
              </div>
              <h2 class="gcal-month-heading">${esc(getTopHeadingLabel())}</h2>
            </div>

            <div class="gcal-topbar-right">
              <div class="gcal-view-selector">
                <button type="button" class="gcal-view-btn ${state.viewMode === 'day' ? 'active' : ''}" data-gcal-view="day">Jour</button>
                <button type="button" class="gcal-view-btn ${state.viewMode === 'week' ? 'active' : ''}" data-gcal-view="week">Semaine</button>
                <button type="button" class="gcal-view-btn ${state.viewMode === 'month' ? 'active' : ''}" data-gcal-view="month">Mois</button>
              </div>
              <button type="button" class="gcal-btn-blue" id="gcalAddSlotBtn">+ Créneau</button>
              <button type="button" class="gcal-btn-trophy" id="gcalAddVicBtn" title="Ajouter une victoire">+ 🏆</button>
            </div>
          </header>

          <div class="gcal-body">
            ${renderMiniCalendarHtml()}
            <main class="gcal-main">
              ${state.viewMode === 'month' ? renderMonthViewHtml() : ''}
              ${state.viewMode === 'week' ? renderWeekViewHtml() : ''}
              ${state.viewMode === 'day' ? renderDayViewHtml() : ''}
            </main>
          </div>
        </div>
      `,
      bind: bodyEl => {
        const exitBtn = bodyEl.querySelector('#gcalExitToHome');
        if (exitBtn) exitBtn.addEventListener('click', () => app.closeModule(false));

        const todayBtn = bodyEl.querySelector('#gcalBtnToday');
        if (todayBtn) {
          todayBtn.addEventListener('click', () => {
            selectDate(getRealToday(), state.viewMode === 'day');
          });
        }

        bodyEl.querySelectorAll('[data-gcal-nav]').forEach(btn => {
          btn.addEventListener('click', () => navigateMain(parseInt(btn.getAttribute('data-gcal-nav'), 10)));
        });

        bodyEl.querySelectorAll('[data-gcal-view]').forEach(btn => {
          btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-gcal-view') || 'month';
            if (mode !== 'day') state.prevViewMode = mode;
            state.viewMode = mode;
            if (mode === 'day') state.scrolledOnceForDate = '';
            app.rerenderActiveModule();
          });
        });

        const addSlotBtn = bodyEl.querySelector('#gcalAddSlotBtn');
        if (addSlotBtn) addSlotBtn.addEventListener('click', () => openEventModal(state.activeDate, null, null));

        const addVicBtn = bodyEl.querySelector('#gcalAddVicBtn');
        if (addVicBtn) addVicBtn.addEventListener('click', () => openVictoryModal(state.activeDate));

        const fsBtn = bodyEl.querySelector('#gcalToggleFsBtn');
        if (fsBtn) {
          fsBtn.addEventListener('click', () => {
            if (typeof app.toggleFullscreen === 'function') app.toggleFullscreen();
          });
        }

        bodyEl.querySelectorAll('[data-mini-nav]').forEach(btn => {
          btn.addEventListener('click', () => navigateMini(parseInt(btn.getAttribute('data-mini-nav'), 10)));
        });

        bodyEl.querySelectorAll('[data-mini-date]').forEach(btn => {
          btn.addEventListener('click', () => selectDate(btn.getAttribute('data-mini-date'), state.viewMode === 'day'));
        });

        bodyEl.querySelectorAll('[data-open-day]').forEach(el => {
          el.addEventListener('click', () => selectDate(el.getAttribute('data-open-day'), true));
        });

        const backToMonth = bodyEl.querySelector('#gcalDayBackBtn');
        if (backToMonth) {
          backToMonth.addEventListener('click', () => {
            state.viewMode = state.prevViewMode === 'week' ? 'week' : 'month';
            app.rerenderActiveModule();
          });
        }

        const dayAddBtn = bodyEl.querySelector('#gcalDayAddEventBtn');
        if (dayAddBtn) dayAddBtn.addEventListener('click', () => openEventModal(state.activeDate, null, null));

        bodyEl.querySelectorAll('[data-plan-hour]').forEach(el => {
          el.addEventListener('click', ev => {
            if (ev.target && ev.target.closest && ev.target.closest('[data-day-ev-edit], [data-day-ev-toggle], [data-day-ev-del]')) return;
            ev.stopPropagation();
            const h = parseInt(el.getAttribute('data-plan-hour'), 10);
            openEventModal(state.activeDate, isNaN(h) ? 9 : h, null);
          });
        });

        bodyEl.querySelectorAll('[data-day-ev-toggle]').forEach(chk => {
          chk.addEventListener('click', e => e.stopPropagation());
          chk.addEventListener('change', e => {
            e.stopPropagation();
            const id = chk.getAttribute('data-day-ev-toggle');
            const evObj = app.store.getData().events.find(x => String(x.id) === String(id));
            if (evObj) {
              evObj.done = !evObj.done;
              app.store.save('agenda_toggle');
              app.rerenderActiveModule();
            }
          });
        });

        bodyEl.querySelectorAll('[data-day-ev-edit]').forEach(card => {
          card.addEventListener('click', e => {
            if (e.target && e.target.closest && e.target.closest('input, [data-day-ev-del]')) return;
            e.stopPropagation();
            openEventModal(state.activeDate, null, card.getAttribute('data-day-ev-edit'));
          });
        });

        bodyEl.querySelectorAll('[data-day-ev-del]').forEach(btn => {
          btn.addEventListener('click', e => {
            e.stopPropagation();
            const id = btn.getAttribute('data-day-ev-del');
            const d = app.store.getData();
            d.events = d.events.filter(x => String(x.id) !== String(id));
            app.store.save('agenda_delete');
            app.toast('Créneau supprimé');
            app.rerenderActiveModule();
          });
        });

        bodyEl.querySelectorAll('[data-day-vic-tog]').forEach(chk => {
          chk.addEventListener('change', () => {
            const idx = parseInt(chk.getAttribute('data-day-vic-tog'), 10);
            const arr = getVictoriesArrayForDate(state.activeDate, false);
            if (arr[idx]) {
              arr[idx].done = !arr[idx].done;
              app.store.save('agenda_vic_toggle');
              app.rerenderActiveModule();
            }
          });
        });

        bodyEl.querySelectorAll('[data-day-vic-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-day-vic-del'), 10);
            const arr = getVictoriesArrayForDate(state.activeDate, false);
            if (arr[idx]) {
              arr.splice(idx, 1);
              app.store.save('agenda_vic_del');
              app.rerenderActiveModule();
            }
          });
        });

        bodyEl.querySelectorAll('[data-wk-add]').forEach(btn => {
          btn.addEventListener('click', e => {
            e.stopPropagation();
            openEventModal(btn.getAttribute('data-wk-add'), 9, null);
          });
        });

        bodyEl.querySelectorAll('[data-wk-vic-tog]').forEach(chk => {
          chk.addEventListener('change', e => {
            e.stopPropagation();
            const parts = (chk.getAttribute('data-wk-vic-tog') || '').split('|');
            const arr = getVictoriesArrayForDate(parts[0], false);
            const idx = parseInt(parts[1], 10);
            if (arr[idx]) {
              arr[idx].done = !arr[idx].done;
              app.store.save('agenda_vic_toggle');
              app.rerenderActiveModule();
            }
          });
        });

        // En vue Jour 24h, positionner automatiquement autour de 07h00 ou du premier événement
        if (state.viewMode === 'day' && state.scrolledOnceForDate !== state.activeDate) {
          state.scrolledOnceForDate = state.activeDate;
          const scroller = bodyEl.querySelector('#gcalDayTimelineScroll');
          if (scroller) {
            const firstEv = getEventsForDate(state.activeDate)[0];
            const targetH = firstEv ? Math.max(0, hourNumberOf(firstEv.start) - 1) : 7;
            scroller.scrollTop = targetH * 36;
          }
        }
      },
      // Exposé pour vérification automatisée
      setViewMode: m => { state.viewMode = m; },
      openDay: dStr => selectDate(dStr, true)
    };
  }

  global.MrosModAgenda = { create: createAgendaModule };
})(window);
