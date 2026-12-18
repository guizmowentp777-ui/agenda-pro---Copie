/* ==========================================================================
   MY REALITY · GRAVURES & ICÔNES À L'ENCRE NOIRE — MISSION DE VIE
   Esthétique fidèle aux 5 planches originales :
   · Fond papier ivoire chaud (#F6F3EE) · Encre gravée charbon (#1D1A18)
   · Pointillisme (stippling), hachures fines, médaillons anatomiques et orbites
   · Mini-icônes gravées (38×38) pour les schémas verticaux à flèches
   ========================================================================== */
(function () {
    'use strict';

    const INK = '#1D1A18';

    /* Définitions SVG partagées (pointillisme & hachures de gravure) */
    function svgDefs(uid) {
        return `
        <defs>
            <pattern id="stpDense_${uid}" width="4" height="4" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.72" fill="${INK}" fill-opacity="0.55"/>
                <circle cx="3" cy="3" r="0.62" fill="${INK}" fill-opacity="0.45"/>
            </pattern>
            <pattern id="stpMid_${uid}" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.65" fill="${INK}" fill-opacity="0.34"/>
                <circle cx="4.5" cy="4.2" r="0.52" fill="${INK}" fill-opacity="0.26"/>
            </pattern>
            <pattern id="stpSoft_${uid}" width="8" height="8" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.55" fill="${INK}" fill-opacity="0.18"/>
                <circle cx="6" cy="5.5" r="0.48" fill="${INK}" fill-opacity="0.14"/>
            </pattern>
            <pattern id="hatch_${uid}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="${INK}" stroke-width="0.55" stroke-opacity="0.28"/>
            </pattern>
            <radialGradient id="medGlow_${uid}" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.75"/>
                <stop offset="68%" stop-color="#F6F3EE" stop-opacity="0.1"/>
                <stop offset="100%" stop-color="${INK}" stop-opacity="0.13"/>
            </radialGradient>
            <radialGradient id="groundSh_${uid}" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="${INK}" stop-opacity="0.38"/>
                <stop offset="65%" stop-color="${INK}" stop-opacity="0.12"/>
                <stop offset="100%" stop-color="${INK}" stop-opacity="0"/>
            </radialGradient>
        </defs>`;
    }

    function medallionBase(uid, cx, cy, r, withShadow) {
        const sh = withShadow !== false
            ? `<ellipse cx="${cx}" cy="${cy + r + 8}" rx="${Math.round(r * 0.82)}" ry="10" fill="url(#groundSh_${uid})"/>`
            : '';
        return `
            ${sh}
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#medGlow_${uid})"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#stpSoft_${uid})"/>
            <circle cx="${cx}" cy="${cy}" r="${r - 12}" fill="#F6F3EE" fill-opacity="0.72"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${INK}" stroke-width="1.65" fill="none"/>
        `;
    }

    function sunRays(cx, cy, rIn, rOut, count, sw) {
        let out = '';
        for (let i = 0; i < count; i++) {
            const a = (i * Math.PI * 2) / count;
            const r2 = (i % 2 === 0) ? rOut : (rIn + (rOut - rIn) * 0.65);
            const x1 = (cx + Math.cos(a) * rIn).toFixed(1);
            const y1 = (cy + Math.sin(a) * rIn).toFixed(1);
            const x2 = (cx + Math.cos(a) * r2).toFixed(1);
            const y2 = (cy + Math.sin(a) * r2).toFixed(1);
            out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${sw || 0.9}" stroke-linecap="round"/>`;
        }
        return out;
    }

    /* Silhouette de méditation gravée réutilisable */
    function meditatorSilhouette(cx, baseY, scale) {
        const s = scale || 1;
        return `
        <g transform="translate(${cx},${baseY}) scale(${s})">
            <circle cx="0" cy="-76" r="11.5" fill="${INK}"/>
            <path d="M-18,-56 C-14,-62 14,-62 18,-56 L26,-28 L38,-14 C40,-11 37,-7 33,-9 L19,-21 L15,-18 L34,-6 C39,-3 36,4 29,4 L-29,4 C-36,4 -39,-3 -34,-6 L-15,-18 L-19,-21 L-33,-9 C-37,-7 -40,-11 -38,-14 L-26,-28 Z" fill="${INK}"/>
            <circle cx="0" cy="-42" r="3.5" fill="#F6F3EE"/>
            ${sunRays(0, -42, 5, 13, 10, 0.85).replaceAll(INK, '#F6F3EE')}
        </g>`;
    }

    /* Mini-icônes gravées 38×38 pour les schémas à flèches (style Carte 2) */
    function schemaIcon(name) {
        const paths = {
            brain: `<path d="M19 9c-4.5 0-8 3.2-8 7.5 0 1.8.6 3.4 1.7 4.7-.5 1.1-.7 2.2-.7 3.3 0 3 2.4 5.5 5.5 5.5.6 0 1.1-.1 1.5-.3V9z"/><path d="M19 9c4.5 0 8 3.2 8 7.5 0 1.8-.6 3.4-1.7 4.7.5 1.1.7 2.2.7 3.3 0 3-2.4 5.5-5.5 5.5-.6 0-1.1-.1-1.5-.3V9z"/><path d="M14 15c1.5 0 2.5 1 2.5 2.2M24 15c-1.5 0-2.5 1-2.5 2.2M13.5 21.5c1.8-.4 3 .5 3.5 1.8M24.5 21.5c-1.8-.4-3 .5-3.5 1.8"/>`,
            globe: `<circle cx="19" cy="19" r="12"/><ellipse cx="19" cy="19" rx="5.5" ry="12"/><line x1="7" y1="19" x2="31" y2="19"/><path d="M9.5 12.5h19M9.5 25.5h19"/>`,
            meditate: `<circle cx="19" cy="10" r="3.2" fill="${INK}"/><path d="M13 17c2-2 10-2 12 0l3 6 4 2.5-1.5 2-4-2-2.5-4.5v5l6 2.5c1.5.7.8 3-1 3H9c-1.8 0-2.5-2.3-1-3l6-2.5v-5L11.5 25.5l-4 2-1.5-2L10 23z" fill="${INK}" stroke="none"/>`,
            target: `<circle cx="19" cy="19" r="11.5"/><circle cx="19" cy="19" r="7"/><circle cx="19" cy="19" r="2.6" fill="${INK}"/><line x1="25" y1="13" x2="31" y2="7"/><path d="M28 7h3v3"/>`,
            eye: `<path d="M5 19c3.8-6.5 8.8-9.5 14-9.5S29.2 12.5 33 19c-3.8 6.5-8.8 9.5-14 9.5S8.8 25.5 5 19z"/><circle cx="19" cy="19" r="4.8"/><circle cx="19" cy="19" r="2" fill="${INK}"/>`,
            wave: `<path d="M4 19c2.5-7 5-7 7.5 0s5 7 7.5 0 5-7 7.5 0 5 7 7.5 0"/><line x1="4" y1="28" x2="34" y2="28" stroke-dasharray="2 2"/>`,
            shield: `<path d="M19 6l11 4.5v8.5c0 6.8-4.6 11.8-11 14-6.4-2.2-11-7.2-11-14v-8.5L19 6z"/><circle cx="19" cy="18.5" r="3.2"/>`,
            home: `<path d="M7 18L19 8l12 10"/><path d="M10 16v14h18V16"/><rect x="16" y="22" width="6" height="8"/>`,
            clock: `<circle cx="19" cy="19" r="12"/><path d="M19 11v8l5.5 3.2"/><circle cx="19" cy="19" r="1.5" fill="${INK}"/>`,
            compass: `<circle cx="19" cy="19" r="12"/><polygon points="19,10 22,19 19,28 16,19" fill="none"/><circle cx="19" cy="19" r="2" fill="${INK}"/>`,
            flame: `<path d="M19 6c3 5 8 8.5 8 15a8 8 0 0 1-16 0c0-4.5 2.5-8 5-10.5 0 2.5 1.5 4 3 4-1-3 0-6 0-8.5z"/><circle cx="19" cy="23" r="2.5" fill="${INK}"/>`,
            scale: `<line x1="19" y1="7" x2="19" y2="31"/><line x1="9" y1="12" x2="29" y2="12"/><path d="M9 12l-3.5 8h7L9 12zM29 12l-3.5 8h7L29 12z"/><line x1="13" y1="31" x2="25" y2="31"/>`,
            key: `<circle cx="13" cy="19" r="5.5"/><circle cx="13" cy="19" r="2"/><line x1="18.5" y1="19" x2="32" y2="19"/><line x1="27" y1="19" x2="27" y2="24"/><line x1="31" y1="19" x2="31" y2="23"/>`,
            hammer: `<path d="M19 7v24M11 11h16v5H11z"/><circle cx="19" cy="31" r="2" fill="${INK}"/>`,
            cpu: `<rect x="11" y="11" width="16" height="16" rx="2"/><rect x="15" y="15" width="8" height="8"/><path d="M15 7v4M23 7v4M15 27v4M23 27v4M7 15h4M7 23h4M27 15h4M27 23h4"/>`,
            sun: `<circle cx="19" cy="19" r="5.5"/>${sunRays(19, 19, 8, 13, 12, 1.3)}`,
            scroll: `<path d="M11 8h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z"/><line x1="13" y1="14" x2="24" y2="14"/><line x1="13" y1="19" x2="24" y2="19"/><line x1="13" y1="24" x2="20" y2="24"/>`,
            portal: `<path d="M10 31V16a9 9 0 0 1 18 0v15"/><path d="M14 31V17a5 5 0 0 1 10 0v14"/><line x1="6" y1="31" x2="32" y2="31"/>`,
            heart: `<path d="M19 29s-11-6.8-11-14.2A5.8 5.8 0 0 1 19 11a5.8 5.8 0 0 1 11 3.8C30 22.2 19 29 19 29z"/>`,
            spark: `<path d="M19 6l3 9.5L31.5 19 22 22.5 19 32l-3-9.5L6.5 19 16 15.5 19 6z"/>`
        };
        const body = paths[name] || paths.spark;
        return `<svg class="mv-sico-svg" viewBox="0 0 38 38" fill="none" stroke="${INK}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
    }

    /* Flèche verticale fine à l'encre entre deux étapes de schéma */
    function downArrowSvg(h) {
        const height = h || 24;
        return `<svg class="mv-arrow-down" width="14" height="${height}" viewBox="0 0 14 ${height}" fill="none" aria-hidden="true">
            <line x1="7" y1="1" x2="7" y2="${height - 4}" stroke="${INK}" stroke-width="1.3"/>
            <path d="M3.5 ${height - 7} L7 ${height - 1.5} L10.5 ${height - 7}" stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }

    /* ======================================================================
       30 GRAVURES SUR MESURE EN POINTILLISME NOIR & BLANC (c06 → c35)
       ====================================================================== */
    function renderEngraving(id) {
        const uid = String(id || 'g').replace(/[^a-zA-Z0-9]/g, '');

        switch (id) {
            /* Leçon 6 — L'Observateur (ciel calme derrière les nuages + œil témoin) */
            case 'c06':
                return `<svg viewBox="0 0 250 225" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 106, 94, true)}
                    <!-- Rayons du ciel immobile -->
                    ${sunRays(125, 74, 24, 62, 18, 0.85)}
                    <!-- Œil de l'Observateur au zénith -->
                    <path d="M96 74 C108 59 142 59 154 74 C142 89 108 89 96 74 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.5"/>
                    <circle cx="125" cy="74" r="9.5" fill="url(#stpDense_${uid})" stroke="${INK}" stroke-width="1.3"/>
                    <circle cx="125" cy="74" r="4" fill="${INK}"/>
                    <!-- Nuages-pensées qui passent sans toucher le témoin -->
                    <path d="M48 112 C48 104 57 100 64 103 C68 96 81 97 84 105 C91 105 94 115 86 118 L52 118 C46 118 45 114 48 112 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.2"/>
                    <path d="M160 105 C160 98 169 94 176 97 C180 90 192 91 195 99 C202 99 204 109 197 112 L164 112 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.2"/>
                    ${meditatorSilhouette(125, 188, 0.92)}
                </svg>`;

            /* Leçon 7 — La Métacognition (profil anatomique + cortex préfrontal antérieur illuminé) */
            case 'c07':
                return `<svg viewBox="0 0 250 290" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 138, 102, true)}
                    <!-- Profil crânien gravé -->
                    <path d="M95 224 L95 194 C78 186 72 168 72 146 C72 104 98 78 134 78 C164 78 184 98 186 126 L195 142 L185 149 L186 165 C186 177 176 184 162 185 L154 224 Z" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <!-- Cerveau interne -->
                    <path d="M88 142 C86 112 106 92 135 92 C158 92 174 107 174 127 C174 146 157 156 135 156 C122 156 116 164 116 176" fill="#F6F3EE" stroke="${INK}" stroke-width="1.35"/>
                    <path d="M102 122 C114 114 128 122 140 114 M100 138 C116 132 132 140 148 132" stroke="${INK}" stroke-width="1" fill="none"/>
                    <!-- Cortex préfrontal antérieur radiant -->
                    <circle cx="164" cy="116" r="13" fill="#F6F3EE" stroke="${INK}" stroke-width="1.5"/>
                    <circle cx="164" cy="116" r="5" fill="${INK}"/>
                    ${sunRays(164, 116, 15, 31, 14, 1)}
                    <text x="125" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-weight="700" letter-spacing="1.2" fill="${INK}">CORTEX PRÉFRONTAL</text>
                </svg>`;

            /* Leçon 8 — Le Cerveau-Antenne (onde cosmique captée par l'antenne cérébrale) */
            case 'c08':
                return `<svg viewBox="0 0 250 290" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 144, 100, true)}
                    <!-- Ondes concentriques d'émission d'en haut -->
                    <circle cx="125" cy="70" r="5.5" fill="${INK}"/>
                    <path d="M103 82 A26 26 0 0 1 147 82" stroke="${INK}" stroke-width="1.2" fill="none"/>
                    <path d="M91 93 A42 42 0 0 1 159 93" stroke="${INK}" stroke-width="1.15" stroke-dasharray="3 2" fill="none"/>
                    <path d="M79 105 A58 58 0 0 1 171 105" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2.5" fill="none"/>
                    <!-- Silhouette tête réceptrice -->
                    <ellipse cx="125" cy="162" rx="36" ry="44" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <path d="M103 156 C112 142 138 142 147 156 C138 170 112 170 103 156 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                    <circle cx="125" cy="156" r="5" fill="${INK}"/>
                    <line x1="125" y1="76" x2="125" y2="150" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
                    <path d="M88 228 C94 206 156 206 162 228" fill="${INK}"/>
                </svg>`;

            /* Leçon 9 — L'Énigme de l'Anesthésie & les Microtubules Quantiques */
            case 'c09':
                return `<svg viewBox="0 0 250 290" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 142, 100, true)}
                    <!-- Cylindre de microtubule en treillis quantique -->
                    <g transform="translate(125,142) rotate(-24)">
                        <rect x="-26" y="-66" width="52" height="132" rx="12" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.5"/>
                        <line x1="-26" y1="-36" x2="26" y2="-36" stroke="${INK}" stroke-width="1"/>
                        <line x1="-26" y1="-6" x2="26" y2="-6" stroke="${INK}" stroke-width="1"/>
                        <line x1="-26" y1="24" x2="26" y2="24" stroke="${INK}" stroke-width="1"/>
                        <line x1="-26" y1="52" x2="26" y2="52" stroke="${INK}" stroke-width="1"/>
                        <line x1="-9" y1="-66" x2="-9" y2="66" stroke="${INK}" stroke-width="0.9"/>
                        <line x1="9" y1="-66" x2="9" y2="66" stroke="${INK}" stroke-width="0.9"/>
                        <circle cx="0" cy="-21" r="5" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                        <circle cx="0" cy="9" r="5" fill="${INK}"/>
                        <circle cx="0" cy="38" r="5" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                    </g>
                    ${sunRays(125, 142, 56, 82, 16, 0.85)}
                </svg>`;

            /* Leçon 10 — Le Champ Quantique & le Cosmos Neuronal */
            case 'c10':
                return `<svg viewBox="0 0 270 300" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 135, 145, 104, true)}
                    <!-- Réseau de filaments cosmiques / neuronaux -->
                    <g stroke="${INK}" stroke-width="1.15">
                        <line x1="135" y1="145" x2="78" y2="96"/><line x1="135" y1="145" x2="194" y2="98"/>
                        <line x1="135" y1="145" x2="72" y2="178"/><line x1="135" y1="145" x2="198" y2="180"/>
                        <line x1="135" y1="145" x2="135" y2="68"/><line x1="135" y1="145" x2="135" y2="222"/>
                        <line x1="78" y1="96" x2="135" y2="68"/><line x1="194" y1="98" x2="135" y2="68"/>
                        <line x1="78" y1="96" x2="72" y2="178"/><line x1="194" y1="98" x2="198" y2="180"/>
                        <line x1="72" y1="178" x2="135" y2="222"/><line x1="198" y1="180" x2="135" y2="222"/>
                    </g>
                    ${sunRays(135, 145, 12, 32, 16, 0.9)}
                    <circle cx="135" cy="145" r="11" fill="${INK}"/>
                    <circle cx="135" cy="145" r="4.5" fill="#F6F3EE"/>
                    <g fill="#F6F3EE" stroke="${INK}" stroke-width="1.4">
                        <circle cx="78" cy="96" r="6"/><circle cx="194" cy="98" r="6"/>
                        <circle cx="72" cy="178" r="6"/><circle cx="198" cy="180" r="6"/>
                        <circle cx="135" cy="68" r="6"/><circle cx="135" cy="222" r="6"/>
                    </g>
                </svg>`;

            /* Leçon 11 — L'Avatar & le Pilote Intérieur */
            case 'c11':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 142, 100, true)}
                    <!-- Enveloppe extérieure (Avatar en pointillés/hachures) -->
                    <circle cx="125" cy="82" r="17" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 2"/>
                    <path d="M92 114 C96 104 154 104 158 114 L166 178 L148 178 L144 232 L106 232 L102 178 L84 178 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3.5 2"/>
                    <!-- Être lumineux intérieur (Le Pilote) -->
                    <circle cx="125" cy="82" r="8.5" fill="${INK}"/>
                    <path d="M108 122 C112 115 138 115 142 122 L146 172 L135 172 L133 220 L117 220 L115 172 L104 172 Z" fill="${INK}"/>
                    <circle cx="125" cy="140" r="5" fill="#F6F3EE"/>
                    ${sunRays(125, 140, 7, 22, 12, 1)}
                </svg>`;

            /* Leçon 12 — Champ Torique Électromagnétique Cœur-Cerveau */
            case 'c12':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <!-- Champ torique (double tore gravé) -->
                    <ellipse cx="125" cy="146" rx="108" ry="76" fill="url(#stpSoft_${uid})" stroke="${INK}" stroke-width="1.3"/>
                    <ellipse cx="125" cy="146" rx="82" ry="68" fill="none" stroke="${INK}" stroke-width="1.05" stroke-dasharray="3 2"/>
                    <ellipse cx="92" cy="146" rx="44" ry="62" fill="none" stroke="${INK}" stroke-width="1.1"/>
                    <ellipse cx="158" cy="146" rx="44" ry="62" fill="none" stroke="${INK}" stroke-width="1.1"/>
                    <!-- Silhouette centrale -->
                    <circle cx="125" cy="88" r="12" fill="${INK}"/>
                    <path d="M106 108 C112 102 138 102 144 108 L148 196 L102 196 Z" fill="${INK}"/>
                    <circle cx="125" cy="136" r="5.5" fill="#F6F3EE"/>
                    ${sunRays(125, 136, 8, 22, 12, 0.95).replaceAll(INK, '#F6F3EE')}
                    <ellipse cx="125" cy="238" rx="74" ry="9" fill="url(#groundSh_${uid})"/>
                </svg>`;

            /* Leçon 13 — L'Échelle de Conscience (Seuil 200 — Courage) */
            case 'c13':
                return `<svg viewBox="0 0 250 305" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <!-- Pyramide gravée de l'échelle des fréquences -->
                    <polygon points="125,36 226,246 24,246" fill="url(#stpSoft_${uid})" stroke="${INK}" stroke-width="1.65"/>
                    <!-- Zone sous 200 ombrée -->
                    <polygon points="65,162 185,162 226,246 24,246" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.2"/>
                    <!-- Ligne franche du Seuil 200 -->
                    <line x1="16" y1="162" x2="234" y2="162" stroke="#B52222" stroke-width="2"/>
                    <line x1="87" y1="115" x2="163" y2="115" stroke="${INK}" stroke-width="1" stroke-dasharray="3 2"/>
                    <line x1="106" y1="76" x2="144" y2="76" stroke="${INK}" stroke-width="1" stroke-dasharray="3 2"/>
                    ${sunRays(125, 36, 8, 24, 14, 1)}
                    <circle cx="125" cy="36" r="5" fill="${INK}"/>
                    <text x="125" y="102" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="${INK}">AMOUR · JOIE · PAIX</text>
                    <text x="125" y="144" text-anchor="middle" font-family="Georgia,serif" font-size="10.5" font-weight="700" fill="${INK}">EXPANSION (&gt; 200)</text>
                    <text x="125" y="157" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-weight="700" fill="#B52222">▲ SEUIL 200 : COURAGE ▲</text>
                    <text x="125" y="198" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="${INK}">PEUR · DOUTE · COLÈRE</text>
                    <text x="125" y="226" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" fill="${INK}">CONTRACTION (&lt; 200)</text>
                </svg>`;

            /* Leçon 14 — Les 5 Ondes Cérébrales */
            case 'c14':
                return `<svg viewBox="0 0 240 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <!-- Tête de profil gravée émettant 5 bandes d'ondes -->
                    <path d="M58 242 L58 202 C40 190 34 170 34 146 C34 100 62 72 100 72 C132 72 152 94 155 122 L166 140 L155 148 L156 165 C156 178 145 186 130 187 L120 242 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <path d="M135 88 Q165 70 218 82" stroke="${INK}" stroke-width="1.2" fill="none"/>
                    <path d="M148 112 Q178 100 222 112" stroke="${INK}" stroke-width="1.2" fill="none"/>
                    <path d="M158 136 Q186 136 224 136" stroke="${INK}" stroke-width="1.4" fill="none"/>
                    <path d="M154 162 Q182 174 222 164" stroke="${INK}" stroke-width="1.2" fill="none"/>
                    <path d="M142 186 Q175 204 218 194" stroke="${INK}" stroke-width="1.2" fill="none"/>
                    <circle cx="102" cy="126" r="22" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                    <path d="M84 126c4-9 8-9 12 0s8 9 12 0 8-9 12 0" stroke="${INK}" stroke-width="1.35" fill="none"/>
                </svg>`;

            /* Leçon 15 — L'Énergie suit l'Attention (faisceau focalisé sur la graine) */
            case 'c15':
                return `<svg viewBox="0 0 250 300" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 146, 100, true)}
                    <!-- Œil / Conscience au sommet qui focalise un faisceau -->
                    <path d="M94 78 C108 64 142 64 156 78 C142 92 108 92 94 78 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.5"/>
                    <circle cx="125" cy="78" r="6" fill="${INK}"/>
                    <!-- Cône d'attention concentrée -->
                    <polygon points="125,88 86,204 164,204" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.15" stroke-dasharray="3 2"/>
                    <!-- Plante qui croît là où va l'attention -->
                    <line x1="125" y1="212" x2="125" y2="152" stroke="${INK}" stroke-width="2"/>
                    <path d="M125 182 C105 182 98 166 112 162 C120 160 125 170 125 182 Z" fill="${INK}"/>
                    <path d="M125 172 C145 172 152 156 138 152 C130 150 125 160 125 172 Z" fill="${INK}"/>
                    <circle cx="125" cy="146" r="5" fill="${INK}"/>
                    <line x1="74" y1="212" x2="176" y2="212" stroke="${INK}" stroke-width="1.5"/>
                </svg>`;

            /* Leçon 16 — Observer sans absorber (bouclier de souveraineté) */
            case 'c16':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 144, 96, true)}
                    <!-- Bulle intérieure inviolable -->
                    <circle cx="125" cy="148" r="62" fill="#F6F3EE" stroke="${INK}" stroke-width="1.8"/>
                    <!-- Flèches de bruit extérieur déviées -->
                    <g stroke="${INK}" stroke-width="1.3" fill="none">
                        <path d="M26 110 L56 125 L48 134"/><path d="M26 178 L56 165 L48 156"/>
                        <path d="M224 110 L194 125 L202 134"/><path d="M224 178 L194 165 L202 156"/>
                    </g>
                    ${meditatorSilhouette(125, 186, 0.86)}
                </svg>`;

            /* Leçon 17 — Purifier son corps et son espace de vie */
            case 'c17':
                return `<svg viewBox="0 0 250 230" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 108, 92, true)}
                    <!-- Arche / Fenêtre ouverte sur un soleil pur -->
                    <path d="M82 170 V92 A43 43 0 0 1 168 92 V170 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.7"/>
                    <line x1="125" y1="50" x2="125" y2="170" stroke="${INK}" stroke-width="1.1"/>
                    <line x1="82" y1="115" x2="168" y2="115" stroke="${INK}" stroke-width="1.1"/>
                    <circle cx="125" cy="92" r="12" fill="${INK}"/>
                    ${sunRays(125, 92, 16, 34, 14, 0.9)}
                    <line x1="66" y1="170" x2="184" y2="170" stroke="${INK}" stroke-width="1.8"/>
                </svg>`;

            /* Leçon 18 — L'Illusion du Temps & l'Architecte */
            case 'c18':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 144, 100, true)}
                    <!-- Sablier cosmique entouré d'orbites -->
                    <ellipse cx="125" cy="144" rx="82" ry="34" transform="rotate(-28 125 144)" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"/>
                    <ellipse cx="125" cy="144" rx="82" ry="34" transform="rotate(28 125 144)" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"/>
                    <line x1="90" y1="84" x2="160" y2="84" stroke="${INK}" stroke-width="2"/>
                    <line x1="90" y1="204" x2="160" y2="204" stroke="${INK}" stroke-width="2"/>
                    <path d="M96 84 C96 122 125 136 125 144 C125 152 96 166 96 204 H154 C154 166 125 152 125 144 C125 136 154 122 154 84 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <circle cx="125" cy="144" r="5" fill="${INK}"/>
                </svg>`;

            /* Leçon 19 — Dissoudre le Voile */
            case 'c19':
                return `<svg viewBox="0 0 270 305" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 135, 148, 102, true)}
                    <!-- Rideaux du voile écartés à gauche et à droite -->
                    <path d="M68 74 C96 105 90 155 62 216 L46 184 C36 144 44 102 68 74 Z" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <path d="M202 74 C174 105 180 155 208 216 L224 184 C234 144 226 102 202 74 Z" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <!-- Cosmos étoilé révélé au centre -->
                    <circle cx="135" cy="122" r="14" fill="${INK}"/>
                    ${sunRays(135, 122, 18, 44, 16, 1)}
                    <!-- Silhouette debout face à la vérité -->
                    <circle cx="135" cy="176" r="8" fill="${INK}"/>
                    <path d="M120 190 C124 185 146 185 150 190 L154 242 L116 242 Z" fill="${INK}"/>
                </svg>`;

            /* Leçon 20 — Page d'ouverture des 15 Lois de l'Univers (Astrolabe à 15 rayons) */
            case 'c20':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 144, 100, true)}
                    <circle cx="125" cy="144" r="76" fill="none" stroke="${INK}" stroke-width="1.2"/>
                    <circle cx="125" cy="144" r="46" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                    ${sunRays(125, 144, 20, 92, 15, 1.15)}
                    <circle cx="125" cy="144" r="15" fill="${INK}"/>
                    <text x="125" y="149" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#F6F3EE">XV</text>
                </svg>`;

            /* Leçon 21 — Lois 1 à 3 : Unité, Vibration, Correspondance (Miroir Haut / Bas) */
            case 'c21':
                return `<svg viewBox="0 0 220 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 110, 145, 92, true)}
                    <polygon points="110,68 172,174 48,174" fill="none" stroke="${INK}" stroke-width="1.5"/>
                    <polygon points="110,222 172,116 48,116" fill="url(#stpSoft_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <line x1="30" y1="145" x2="190" y2="145" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"/>
                    <circle cx="110" cy="145" r="10" fill="${INK}"/>
                    <circle cx="110" cy="145" r="3.5" fill="#F6F3EE"/>
                </svg>`;

            /* Leçon 22 — Lois 4 à 6 : Attraction, Action Inspirée, Transmutation (Flamme alchimique) */
            case 'c22':
                return `<svg viewBox="0 0 220 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 110, 145, 92, true)}
                    <path d="M110 72 C132 104 156 126 156 164 A46 46 0 0 1 64 164 C64 134 84 114 98 96 C98 112 106 120 114 120 C108 100 108 86 110 72 Z" fill="url(#stpDense_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <path d="M110 124 C122 142 132 154 132 172 A22 22 0 0 1 88 172 C88 154 98 142 110 124 Z" fill="#F6F3EE" stroke="${INK}" stroke-width="1.3"/>
                    <circle cx="110" cy="174" r="6" fill="${INK}"/>
                    ${sunRays(110, 70, 6, 18, 9, 1)}
                </svg>`;

            /* Leçon 23 — Lois 7 à 9 : Cause à Effet, Compensation, Relativité (Balance & Graine) */
            case 'c23':
                return `<svg viewBox="0 0 220 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 110, 145, 92, true)}
                    <line x1="110" y1="78" x2="110" y2="210" stroke="${INK}" stroke-width="1.8"/>
                    <line x1="56" y1="108" x2="164" y2="108" stroke="${INK}" stroke-width="1.6"/>
                    <path d="M56 108 L40 152 H72 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.3"/>
                    <path d="M164 108 L148 152 H180 Z" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.3"/>
                    <line x1="82" y1="210" x2="138" y2="210" stroke="${INK}" stroke-width="2"/>
                    <circle cx="110" cy="78" r="5" fill="${INK}"/>
                </svg>`;

            /* Leçon 24 — Lois 10 à 12 : Polarité, Rythme, Genre (Soleil / Lune & Pendule) */
            case 'c24':
                return `<svg viewBox="0 0 220 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 110, 145, 92, true)}
                    <circle cx="110" cy="145" r="58" stroke="${INK}" stroke-width="1.6" fill="#F6F3EE"/>
                    <path d="M110 87 A58 58 0 0 1 110 203 A29 29 0 0 1 110 145 A29 29 0 0 0 110 87 Z" fill="${INK}"/>
                    <circle cx="110" cy="116" r="8" fill="${INK}"/>
                    <circle cx="110" cy="174" r="8" fill="#F6F3EE"/>
                </svg>`;

            /* Leçon 25 — Lois 13 à 15 : Abondance, Moindre Effort, Évolution (Spirale & Arbre) */
            case 'c25':
                return `<svg viewBox="0 0 220 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 110, 145, 92, true)}
                    <!-- Arbre d'abondance & d'évolution -->
                    <circle cx="110" cy="122" r="42" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <path d="M110 212 V132 M110 154 L88 132 M110 146 L132 126 M110 166 L94 150" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M84 212 C96 202 124 202 136 212" stroke="${INK}" stroke-width="1.8" fill="none"/>
                    ${sunRays(110, 122, 46, 62, 14, 0.85)}
                </svg>`;

            /* Leçon 26 — Les 3 Cohérences & Merkaba */
            case 'c26':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 145, 100, true)}
                    <polygon points="125,58 200,188 50,188" fill="none" stroke="${INK}" stroke-width="1.45"/>
                    <polygon points="125,232 200,102 50,102" fill="url(#stpSoft_${uid})" stroke="${INK}" stroke-width="1.45"/>
                    ${meditatorSilhouette(125, 180, 0.78)}
                    <text x="125" y="51" text-anchor="middle" font-family="Georgia,serif" font-size="8.8" font-weight="700" fill="${INK}">ESPRIT</text>
                    <text x="44" y="203" text-anchor="middle" font-family="Georgia,serif" font-size="8.8" font-weight="700" fill="${INK}">CORPS</text>
                    <text x="206" y="203" text-anchor="middle" font-family="Georgia,serif" font-size="8.8" font-weight="700" fill="${INK}">MENTAL</text>
                </svg>`;

            /* Leçon 27 — Le Vrai Magnétisme (solidité immobile qui attire les orbites) */
            case 'c27':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 145, 98, true)}
                    <!-- Lignes de champ convergentes avec sphères -->
                    <circle cx="125" cy="145" r="74" fill="none" stroke="${INK}" stroke-width="0.95" stroke-dasharray="3 3"/>
                    <circle cx="125" cy="145" r="50" fill="none" stroke="${INK}" stroke-width="1.1"/>
                    <circle cx="62" cy="106" r="5.5" fill="${INK}"/><circle cx="190" cy="112" r="5" fill="url(#stpDense_${uid})" stroke="${INK}" stroke-width="1.2"/>
                    <circle cx="68" cy="186" r="4.5" fill="url(#stpDense_${uid})" stroke="${INK}" stroke-width="1.2"/><circle cx="182" cy="184" r="6" fill="${INK}"/>
                    <!-- Silhouette souveraine au centre -->
                    <circle cx="125" cy="108" r="10" fill="${INK}"/>
                    <path d="M108 124 C113 118 137 118 142 124 L146 206 L104 206 Z" fill="${INK}"/>
                    <circle cx="125" cy="144" r="4.5" fill="#F6F3EE"/>
                </svg>`;

            /* Leçon 28 — Le Saut Quantique : Les 2 Feuilles Sacrées */
            case 'c28':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <!-- Feuille 1 sombre (Ancien Moi) → Feuille 2 lumineuse (Nouveau Moi) -->
                    <rect x="26" y="72" width="84" height="136" rx="6" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.5"/>
                    <text x="68" y="94" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-weight="700" fill="${INK}">ANCIEN MOI</text>
                    <line x1="42" y1="114" x2="94" y2="114" stroke="${INK}" stroke-width="1.1"/>
                    <line x1="42" y1="132" x2="90" y2="132" stroke="${INK}" stroke-width="1.1"/>
                    <line x1="42" y1="150" x2="86" y2="150" stroke="${INK}" stroke-width="1.1"/>
                    <!-- Pont fléché -->
                    <path d="M114 140 H134 M129 135 L135 140 L129 145" stroke="#B52222" stroke-width="1.8" fill="none"/>
                    <!-- Feuille 2 rayonnante -->
                    <rect x="140" y="60" width="90" height="152" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7"/>
                    <text x="185" y="83" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-weight="700" fill="#B52222">NOUVEAU MOI</text>
                    <circle cx="185" cy="126" r="14" fill="${INK}"/>
                    ${sunRays(185, 126, 17, 30, 12, 0.9)}
                    <line x1="156" y1="172" x2="214" y2="172" stroke="${INK}" stroke-width="1.2"/>
                    <line x1="156" y1="188" x2="206" y2="188" stroke="${INK}" stroke-width="1.2"/>
                    <ellipse cx="128" cy="238" rx="92" ry="10" fill="url(#groundSh_${uid})"/>
                </svg>`;

            /* Leçon 29 — Le Portail du Lâcher-Prise */
            case 'c29':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <!-- Grande arche-portail lumineuse -->
                    <path d="M62 232 V120 A63 63 0 0 1 188 120 V232" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="2"/>
                    <path d="M78 232 V124 A47 47 0 0 1 172 124 V232" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3"/>
                    ${sunRays(125, 130, 12, 42, 16, 0.95)}
                    <!-- Marcheur franchissant le seuil -->
                    <circle cx="125" cy="154" r="8.5" fill="${INK}"/>
                    <path d="M113 168 C117 164 133 164 137 168 L142 232 L129 232 L125 198 L121 232 L108 232 Z" fill="${INK}"/>
                    <line x1="38" y1="232" x2="212" y2="232" stroke="${INK}" stroke-width="1.8"/>
                    <ellipse cx="125" cy="242" rx="82" ry="9" fill="url(#groundSh_${uid})"/>
                </svg>`;

            /* Leçon 30 — Les 3 Étapes Sacrées : Rupture · Solitude · Le Grand Bain */
            case 'c30':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 145, 98, true)}
                    <!-- Montagne de la solitude & lever de soleil du Grand Bain -->
                    <circle cx="125" cy="96" r="18" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>
                    ${sunRays(125, 96, 22, 46, 16, 0.9)}
                    <polygon points="48,208 125,114 202,208" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <!-- Silhouette seule au sommet -->
                    <circle cx="125" cy="102" r="4.5" fill="${INK}"/>
                    <line x1="125" y1="106" x2="125" y2="115" stroke="${INK}" stroke-width="2.5"/>
                    <!-- Vagues de l'océan (Grand Bain) -->
                    <path d="M56 218 Q90 210 125 218 T194 218" stroke="${INK}" stroke-width="1.3" fill="none"/>
                </svg>`;

            /* Leçon 31 — Les 4 Zones de Croissance (4 cercles concentriques) */
            case 'c31':
                return `<svg viewBox="0 0 236 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    <circle cx="118" cy="146" r="98" fill="url(#stpSoft_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <circle cx="118" cy="146" r="73" fill="#F6F3EE" stroke="${INK}" stroke-width="1.35"/>
                    <circle cx="118" cy="146" r="49" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.35"/>
                    <circle cx="118" cy="146" r="26" fill="${INK}"/>
                    <text x="118" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="700" fill="#F6F3EE">CONFORT</text>
                    <text x="118" y="111" text-anchor="middle" font-family="Georgia,serif" font-size="8.2" font-weight="700" fill="${INK}">02 · PEUR</text>
                    <text x="118" y="86" text-anchor="middle" font-family="Georgia,serif" font-size="8.2" font-weight="700" fill="${INK}">03 · APPRENTISSAGE</text>
                    <text x="118" y="61" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="700" fill="#B52222">04 · CROISSANCE</text>
                    <line x1="138" y1="126" x2="188" y2="76" stroke="#B52222" stroke-width="1.8"/>
                    <path d="M180 76 H188 V84" stroke="#B52222" stroke-width="1.8" fill="none"/>
                </svg>`;

            /* Leçon 32 — Les 24 Clés de Valeur Humaine (Clé maîtresse gravée) */
            case 'c32':
                return `<svg viewBox="0 0 520 74" class="mv-eng-banner" aria-hidden="true">
                    ${svgDefs(uid)}
                    <line x1="20" y1="37" x2="178" y2="37" stroke="${INK}" stroke-width="1"/>
                    <line x1="342" y1="37" x2="500" y2="37" stroke="${INK}" stroke-width="1"/>
                    <circle cx="226" cy="37" r="20" fill="url(#stpMid_${uid})" stroke="${INK}" stroke-width="1.6"/>
                    <circle cx="226" cy="37" r="7" fill="#F6F3EE" stroke="${INK}" stroke-width="1.4"/>
                    <line x1="246" y1="37" x2="306" y2="37" stroke="${INK}" stroke-width="2.2"/>
                    <line x1="288" y1="37" x2="288" y2="50" stroke="${INK}" stroke-width="2"/>
                    <line x1="300" y1="37" x2="300" y2="47" stroke="${INK}" stroke-width="2"/>
                </svg>`;

            /* Leçon 33 — La Répétition Silencieuse (Goutte d'eau qui sculpte le roc) */
            case 'c33':
                return `<svg viewBox="0 0 250 235" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 112, 92, true)}
                    <!-- Goutte constante -->
                    <path d="M125 48 C133 62 137 70 137 77 A12 12 0 0 1 113 77 C113 70 117 62 125 48 Z" fill="${INK}"/>
                    <line x1="125" y1="95" x2="125" y2="126" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
                    <!-- Ondes concentriques sculptant la pierre -->
                    <ellipse cx="125" cy="142" rx="28" ry="8" fill="none" stroke="${INK}" stroke-width="1.3"/>
                    <ellipse cx="125" cy="142" rx="48" ry="14" fill="none" stroke="${INK}" stroke-width="1"/>
                    <path d="M58 158 L76 138 L98 144 C108 154 142 154 152 144 L174 138 L192 158 L182 186 H68 Z" fill="url(#hatch_${uid})" stroke="${INK}" stroke-width="1.5"/>
                </svg>`;

            /* Leçon 34 — Horizon 2045 (Engrenage technologique vs Conscience Humaine souveraine) */
            case 'c34':
                return `<svg viewBox="0 0 250 295" class="mv-eng-svg" aria-hidden="true">
                    ${svgDefs(uid)}
                    ${medallionBase(uid, 125, 145, 98, true)}
                    <!-- Moitié gauche : circuit & vitesse mécanique ; Moitié droite : arbre & cœur humain -->
                    <line x1="125" y1="47" x2="125" y2="243" stroke="${INK}" stroke-width="1.4"/>
                    <g stroke="${INK}" stroke-width="1.2" fill="none">
                        <circle cx="90" cy="122" r="22"/>
                        <circle cx="90" cy="122" r="9" fill="url(#hatch_${uid})"/>
                        <path d="M56 172 H108 V196 M74 152 V208"/>
                    </g>
                    <circle cx="164" cy="116" r="14" fill="${INK}"/>
                    ${sunRays(164, 116, 18, 32, 12, 0.9)}
                    <path d="M164 208 V154 M164 176 L146 160 M164 168 L184 152" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
                    <text x="82" y="226" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="700" fill="${INK}">2045 · IA</text>
                    <text x="168" y="226" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" font-weight="700" fill="#B52222">CONSCIENCE</text>
                </svg>`;

            /* Leçon 35 — L'Éveil Final & Les 10 Rappels du Maître */
            case 'c35':
            default:
                return `<svg viewBox="0 0 520 84" class="mv-eng-banner" aria-hidden="true">
                    ${svgDefs(uid)}
                    <line x1="24" y1="42" x2="196" y2="42" stroke="${INK}" stroke-width="1"/>
                    <line x1="324" y1="42" x2="496" y2="42" stroke="${INK}" stroke-width="1"/>
                    <circle cx="260" cy="42" r="28" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
                    ${sunRays(260, 42, 13, 25, 16, 0.95)}
                    <circle cx="260" cy="42" r="9" fill="${INK}"/>
                    <circle cx="260" cy="42" r="3" fill="#F6F3EE"/>
                </svg>`;
        }
    }

    /* Conservation de lawIcon(num) pour compatibilité éventuelle */
    function lawIcon(num) {
        return schemaIcon('compass');
    }

    window.DevPersoMissionArt = {
        renderEngraving: renderEngraving,
        schemaIcon: schemaIcon,
        downArrowSvg: downArrowSvg,
        lawIcon: lawIcon,
        renderPlate: renderEngraving
    };
})();
