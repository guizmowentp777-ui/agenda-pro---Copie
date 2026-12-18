// ==========================================================================
// MY REALITY MOBILE OS v3 — BIBLIOTHÈQUE D'EMBLÈMES INSTITUTIONNELS PC
// Reproduction fidèle des 5 icônes exactes de la barre supérieure PC
// (Agenda, Cockpit, Projets & Workflows, Notes, Développement Pro)
// + 5 emblèmes assortis dans le même langage graphique précis (To-Do Liste,
// Analytics, Outils, Logiciels, Paramètres)
// ==========================================================================
(function (global) {
  'use strict';

  const ICONS = {
    // 01 · AGENDA (SVG exact de la barre supérieure PC)
    agenda: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="16.5" rx="2"/>
      <line x1="3" y1="9.5" x2="21" y2="9.5"/>
      <line x1="8" y1="2.5" x2="8" y2="6"/>
      <line x1="16" y1="2.5" x2="16" y2="6"/>
      <rect x="7" y="12.5" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none"/>
      <rect x="10.8" y="12.5" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none"/>
      <rect x="14.6" y="12.5" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none"/>
      <rect x="7" y="16.2" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none"/>
      <rect x="10.8" y="16.2" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none"/>
    </svg>`,

    // 02 · COCKPIT (SVG exact de la barre supérieure PC)
    cockpit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 7v5l3.2 2"/>
      <line x1="12" y1="3" x2="12" y2="4.6"/>
      <line x1="12" y1="19.4" x2="12" y2="21"/>
      <line x1="3" y1="12" x2="4.6" y2="12"/>
      <line x1="19.4" y1="12" x2="21" y2="12"/>
    </svg>`,

    // 03 · PROJETS & WORKFLOWS (SVG exact de la barre supérieure PC)
    projects: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="6.5" height="4.8" rx="1"/>
      <rect x="14.5" y="9.6" width="6.5" height="4.8" rx="1"/>
      <rect x="14.5" y="16" width="6.5" height="4.8" rx="1"/>
      <path d="M6.25 8.8v8.4a1.2 1.2 0 0 0 1.2 1.2h7.05"/>
      <path d="M6.25 12h8.25"/>
    </svg>`,

    // 04 · NOTES (SVG exact de la barre supérieure PC)
    notes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 3.5h10.5L19.5 7.5v13a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5z"/>
      <polyline points="15 3.5 15 8 19.5 8"/>
      <line x1="7.5" y1="12" x2="16" y2="12"/>
      <line x1="7.5" y1="15.5" x2="16" y2="15.5"/>
      <line x1="7.5" y1="19" x2="12.5" y2="19"/>
    </svg>`,

    // 05 · DÉVELOPPEMENT PRO (SVG exact de la barre supérieure PC)
    devperso: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l7.5 3.2v5.3c0 4.7-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.8-7.5-9.5V6.2L12 3z"/>
      <polyline points="8.8 12.2 11 14.4 15.5 9.8"/>
    </svg>`,

    // 06 · TO-DO LISTE (Emblème corporate assorti)
    todo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="2"/>
      <polyline points="7.2 9 9.1 10.9 12.3 7.6"/>
      <line x1="14.5" y1="9.3" x2="17.2" y2="9.3"/>
      <polyline points="7.2 15 9.1 16.9 12.3 13.6"/>
      <line x1="14.5" y1="15.3" x2="17.2" y2="15.3"/>
    </svg>`,

    // 07 · ANALYTICS (Emblème corporate assorti)
    analytics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="3.5" y1="20" x2="20.5" y2="20"/>
      <rect x="4.8" y="13" width="3.4" height="7" rx="0.6"/>
      <rect x="10.3" y="8.8" width="3.4" height="11.2" rx="0.6"/>
      <rect x="15.8" y="4.5" width="3.4" height="15.5" rx="0.6"/>
    </svg>`,

    // 08 · OUTILS (Emblème corporate assorti — grille 4 modules)
    outils: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/>
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/>
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/>
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/>
      <circle cx="17" cy="17" r="1.2" fill="currentColor" stroke="none"/>
    </svg>`,

    // 09 · LOGICIELS (Emblème corporate assorti — cœur IA / applications)
    logiciels: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="2.2"/>
      <rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1"/>
      <line x1="9" y1="2.5" x2="9" y2="5"/>
      <line x1="15" y1="2.5" x2="15" y2="5"/>
      <line x1="9" y1="19" x2="9" y2="21.5"/>
      <line x1="15" y1="19" x2="15" y2="21.5"/>
      <line x1="2.5" y1="9" x2="5" y2="9"/>
      <line x1="2.5" y1="15" x2="5" y2="15"/>
      <line x1="19" y1="9" x2="21.5" y2="9"/>
      <line x1="19" y1="15" x2="21.5" y2="15"/>
    </svg>`,

    // 10 · PARAMÈTRES (Emblème corporate assorti)
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>`,

    // ICÔNES SECONDAIRES (SOUS-PAGES & OUTILS)
    habits: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 18.5h17"/><path d="M4.5 14.5c2.2 0 3.2-6 5.2-6s2.8 4 5 4 3.5-8 5-8"/><circle cx="9.7" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="19.7" cy="4.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,
    focus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><line x1="12" y1="13" x2="12" y2="8.8"/><line x1="12" y1="13" x2="15.2" y2="14.8"/><line x1="9.5" y1="2.5" x2="14.5" y2="2.5"/><line x1="12" y1="2.5" x2="12" y2="5"/></svg>`,
    expenses: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="5" width="18.4" height="14" rx="2.2"/><line x1="2.8" y1="9.8" x2="21.2" y2="9.8"/><line x1="6.5" y1="14.8" x2="10.5" y2="14.8"/><circle cx="16.8" cy="14.8" r="1.4" fill="currentColor" stroke="none"/></svg>`,
    sessions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12h4l2.4-6.2 4.2 12.4 2.4-6.2h6"/></svg>`,
    bot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6.5" width="16" height="12.5" rx="3.5"/><line x1="12" y1="3" x2="12" y2="6.5"/><circle cx="12" cy="2.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="9.2" cy="12.2" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.8" cy="12.2" r="1.4" fill="currentColor" stroke="none"/><path d="M9 15.8h6"/></svg>`,

    // ICÔNES D'INTERFACE COMMUNES
    send: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2L7.2 8.8"/><path d="M14 2L9.6 14 7.2 8.8 2 6.4 14 2z"/></svg>`,
    scissors: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4.2" cy="4.2" r="1.8"/><circle cx="4.2" cy="11.8" r="1.8"/><line x1="5.7" y1="5.4" x2="13.5" y2="11.5"/><line x1="5.7" y1="10.6" x2="13.5" y2="4.5"/></svg>`,
    book: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.2h4.2a2 2 0 0 1 2 2v8a1.5 1.5 0 0 0-1.5-1.5H2.5z"/><path d="M13.5 3.2H9.3a2 2 0 0 0-2 2v8a1.5 1.5 0 0 1 1.5-1.5h4.7z"/></svg>`,
    folder: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.2A1.2 1.2 0 0 1 3.2 3h3l1.4 1.6h5.2A1.2 1.2 0 0 1 14 5.8v6A1.2 1.2 0 0 1 12.8 13H3.2A1.2 1.2 0 0 1 2 11.8z"/></svg>`,
    sparkles: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2l1.2 3.8L13 7l-3.8 1.2L8 12l-1.2-3.8L3 7l3.8-1.2z"/></svg>`,
    plus: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/></svg>`,
    check: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8.5 6.4 12 13 4.5"/></svg>`,
    close: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="3.5" y1="3.5" x2="12.5" y2="12.5"/><line x1="12.5" y1="3.5" x2="3.5" y2="12.5"/></svg>`,
    chevL: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="10.2 3.2 5.4 8 10.2 12.8"/></svg>`,
    chevR: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="5.8 3.2 10.6 8 5.8 12.8"/></svg>`,
    trash: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h11"/><path d="M6 4.5V3h4v1.5"/><path d="M4.2 4.5l.6 9h6.4l.6-9"/></svg>`,
    edit: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.8 2.6l2.6 2.6L6 12.6H3.4V10z"/></svg>`,
    search: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><line x1="10.4" y1="10.4" x2="13.8" y2="13.8"/></svg>`,
    star: `<svg viewBox="0 0 16 16" fill="currentColor"><polygon points="8 1.6 9.9 5.6 14.3 6.2 11.1 9.3 11.9 13.7 8 11.6 4.1 13.7 4.9 9.3 1.7 6.2 6.1 5.6 8 1.6"/></svg>`,
    starO: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><polygon points="8 1.6 9.9 5.6 14.3 6.2 11.1 9.3 11.9 13.7 8 11.6 4.1 13.7 4.9 9.3 1.7 6.2 6.1 5.6 8 1.6"/></svg>`,
    download: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.8"/><polyline points="4.8 7.5 8 10.7 11.2 7.5"/><path d="M2.5 13h11"/></svg>`,
    upload: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.7V2.9"/><polyline points="4.8 5.7 8 2.5 11.2 5.7"/><path d="M2.5 13h11"/></svg>`,
    play: `<svg viewBox="0 0 16 16" fill="currentColor"><polygon points="4.5 2.5 13.2 8 4.5 13.5"/></svg>`,
    pause: `<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.8" width="3.2" height="10.4" rx="0.8"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx="0.8"/></svg>`,
    reset: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a5 5 0 1 0 1.4-3.5L3 6"/><polyline points="3 2.8 3 6 6.2 6"/></svg>`,
    arrowR: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></svg>`,
    lock: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="9" height="6.8" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>`,
    sliders: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2.5" y1="4.8" x2="13.5" y2="4.8"/><circle cx="6" cy="4.8" r="1.5" fill="#080808"/><line x1="2.5" y1="11.2" x2="13.5" y2="11.2"/><circle cx="10.2" cy="11.2" r="1.5" fill="#080808"/></svg>`,
    trophy: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5h6v4a3 3 0 0 1-6 0v-4z"/><path d="M5 4H2.8a1.5 1.5 0 0 0 0 3H5"/><path d="M11 4h2.2a1.5 1.5 0 0 1 0 3H11"/><line x1="8" y1="9.5" x2="8" y2="13"/><line x1="5.2" y1="13.5" x2="10.8" y2="13.5"/></svg>`
  };

  function getIcon(name) {
    return ICONS[name] || ICONS.todo;
  }

  global.MrosIcons = { ICONS, get: getIcon };
})(window);
