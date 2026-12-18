// ==========================================
// STUDIO COULEUR DES CASES DE L'AGENDA (PARAMÈTRES + THÈME PERSISTANT)
// ==========================================
const DEFAULT_AGENDA_CELL_THEME = {
    hex: '#00010A',
    useGradient: true,
    useWeekend: true
};

function acpClamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function acpHslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = acpClamp(s, 0, 100) / 100;
    l = acpClamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function acpRgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => acpClamp(v, 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function acpHexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
    ];
}

function acpRgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function acpHslToHsv(h, s, l) {
    s /= 100; l /= 100;
    const v = l + s * Math.min(l, 1 - l);
    const sv = v === 0 ? 0 : 2 * (1 - l / v);
    return { h, s: sv * 100, v: v * 100 };
}

function acpHsvToHsl(h, sv, v) {
    sv /= 100; v /= 100;
    const l = v * (1 - sv / 2);
    const sl = (l === 0 || l === 1) ? 0 : (v - l) / Math.min(l, 1 - l);
    return { h: Math.round(h), s: Math.round(sl * 100), l: Math.round(l * 100) };
}

function acpHslHex(h, s, l) {
    const [r, g, b] = acpHslToRgb(h, s, l);
    return acpRgbToHex(r, g, b);
}

function getSavedAgendaCellTheme() {
    const t = (appData && appData.settings && appData.settings.agendaCellTheme) || {};
    const hex = acpHexToRgb(t.hex) ? String(t.hex).toUpperCase() : DEFAULT_AGENDA_CELL_THEME.hex;
    return {
        hex: hex,
        useGradient: t.useGradient !== undefined ? !!t.useGradient : DEFAULT_AGENDA_CELL_THEME.useGradient,
        useWeekend: t.useWeekend !== undefined ? !!t.useWeekend : DEFAULT_AGENDA_CELL_THEME.useWeekend
    };
}

function computeAgendaCellPalette(hex, useGrad = true, useWe = true) {
    const rgb = acpHexToRgb(hex) || acpHexToRgb(DEFAULT_AGENDA_CELL_THEME.hex);
    const { h, s, l } = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);

    const base = acpRgbToHex(rgb[0], rgb[1], rgb[2]);
    const baseTop = acpHslHex(h, s, acpClamp(l + 2, 0, 100));
    const baseBot = acpHslHex(h, s, acpClamp(l - 2, 0, 100));

    const weBase = useWe ? acpHslHex(h, s, acpClamp(l - 3, 0, 100)) : base;
    const weTop = useWe ? acpHslHex(h, s, acpClamp(l - 1, 0, 100)) : baseTop;
    const weBot = useWe ? acpHslHex(h, s, acpClamp(l - 5, 0, 100)) : baseBot;

    const hoverBase = acpHslHex(h, acpClamp(s + 3, 0, 100), acpClamp(l + 5, 0, 100));
    const hoverTop = acpHslHex(h, acpClamp(s + 3, 0, 100), acpClamp(l + 7, 0, 100));
    const hoverBot = acpHslHex(h, acpClamp(s + 3, 0, 100), acpClamp(l + 3, 0, 100));

    const selBase = acpHslHex(h, acpClamp(s + 5, 0, 100), acpClamp(l + 6, 0, 100));
    const selTop = acpHslHex(h, acpClamp(s + 5, 0, 100), acpClamp(l + 8, 0, 100));
    const selBot = acpHslHex(h, acpClamp(s + 5, 0, 100), acpClamp(l + 4, 0, 100));

    const otherBase = acpHslHex(h, acpClamp(s - 5, 0, 100), acpClamp(l > 50 ? l - 12 : l - 4, 0, 100));
    const gridLine = acpHslHex(h, acpClamp(s, 0, 100), l > 50 ? acpClamp(l - 14, 0, 100) : acpClamp(l + 10, 0, 100));
    const gridBorder = acpHslHex(h, acpClamp(s, 0, 100), l > 50 ? acpClamp(l - 18, 0, 100) : acpClamp(l + 12, 0, 100));
    const numColor = l > 58 ? '#0f172a' : '#e2e8f0';

    return {
        base,
        baseImg: useGrad ? `linear-gradient(180deg, ${baseTop} 0%, ${baseBot} 100%)` : 'none',
        weBase,
        weImg: useGrad ? `linear-gradient(180deg, ${weTop} 0%, ${weBot} 100%)` : 'none',
        hoverBase,
        hoverImg: useGrad ? `linear-gradient(180deg, ${hoverTop} 0%, ${hoverBot} 100%)` : 'none',
        selBase,
        selImg: useGrad ? `linear-gradient(180deg, ${selTop} 0%, ${selBot} 100%)` : 'none',
        otherBase,
        gridLine,
        gridBorder,
        numColor
    };
}

function applyAgendaCellTheme(theme) {
    const safe = theme && acpHexToRgb(theme.hex) ? theme : DEFAULT_AGENDA_CELL_THEME;
    const p = computeAgendaCellPalette(safe.hex, safe.useGradient !== false, safe.useWeekend !== false);
    let styleEl = document.getElementById('agendaCellThemeOverride');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'agendaCellThemeOverride';
        document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
                .gcal-month-days-grid {
                    background: ${p.gridLine} !important;
                    border-color: ${p.gridBorder} !important;
                }
                .gcal-month-cell {
                    background-color: ${p.base} !important;
                    background-image: ${p.baseImg} !important;
                }
                .gcal-month-cell:nth-child(7n),
                .gcal-month-cell:nth-child(7n-1) {
                    background-color: ${p.weBase} !important;
                    background-image: ${p.weImg} !important;
                }
                .gcal-month-cell:hover {
                    background-color: ${p.hoverBase} !important;
                    background-image: ${p.hoverImg} !important;
                }
                .gcal-month-cell.other-month {
                    background-color: ${p.otherBase} !important;
                    background-image: none !important;
                }
                .gcal-month-cell .gcal-cell-day-num {
                    color: ${p.numColor} !important;
                }
            `;
}

const DEFAULT_AGENDA_LEFT_BLOCK_THEME = {
    hex: '#00020F',
    useGradient: false
};

function getSavedAgendaLeftBlockTheme() {
    const t = (appData && appData.settings && appData.settings.agendaLeftBlockTheme) || {};
    const hex = acpHexToRgb(t.hex) ? String(t.hex).toUpperCase() : DEFAULT_AGENDA_LEFT_BLOCK_THEME.hex;
    return {
        hex: hex,
        useGradient: t.useGradient !== undefined ? !!t.useGradient : DEFAULT_AGENDA_LEFT_BLOCK_THEME.useGradient
    };
}

function applyAgendaLeftBlockTheme(theme) {
    const safe = theme && acpHexToRgb(theme.hex) ? theme : DEFAULT_AGENDA_LEFT_BLOCK_THEME;
    const p = computeAgendaCellPalette(safe.hex, safe.useGradient !== false, false);
    let styleEl = document.getElementById('agendaLeftBlockThemeOverride');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'agendaLeftBlockThemeOverride';
        document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
                #tab-agenda .gcal-sb-cal-card {
                    background-color: ${p.base} !important;
                    background-image: ${p.baseImg} !important;
                }
                #tab-agenda .gcal-sb-cal-card .gcal-mini-month-title,
                #tab-agenda .gcal-sb-cal-card .gcal-mini-cell:not(.is-selected):not(.is-today) {
                    color: ${p.numColor} !important;
                }
            `;
}

function renderSettingsAgendaColorStudioHtml() {
    const saved = getSavedAgendaCellTheme();
    const rgb = acpHexToRgb(saved.hex) || [22, 0, 46];
    const hsl = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);

    const sampleCells = [
        { num: '30', cls: 'is-other', chips: [] },
        { num: '1', cls: '', chips: [{ t: 'Deep Work', c: '' }] },
        { num: '2', cls: '', chips: [] },
        { num: '3', cls: '', chips: [{ t: '🏆 Victoire', c: 'is-gold' }] },
        { num: '4', cls: '', chips: [] },
        { num: '5', cls: 'is-today', chips: [{ t: 'Sprint 9h', c: 'is-purple' }] },
        { num: '6', cls: 'is-we', chips: [] },
        { num: '7', cls: '', chips: [] },
        { num: '8', cls: '', chips: [{ t: 'Séance', c: '' }] },
        { num: '9', cls: '', chips: [] },
        { num: '10', cls: '', chips: [{ t: 'Revue', c: 'is-purple' }] },
        { num: '11', cls: '', chips: [] },
        { num: '12', cls: 'is-we', chips: [{ t: 'Sport', c: 'is-gold' }] },
        { num: '13', cls: 'is-we', chips: [] },
        { num: '14', cls: '', chips: [{ t: 'Focus 2h', c: '' }] },
        { num: '15', cls: '', chips: [] },
        { num: '16', cls: '', chips: [] },
        { num: '17', cls: '', chips: [{ t: 'Objectif', c: 'is-gold' }] },
        { num: '18', cls: '', chips: [] },
        { num: '19', cls: 'is-we', chips: [] },
        { num: '20', cls: 'is-we', chips: [] }
    ];

    return `
                <div class="ps-acp-layout" id="psAgendaColorStudio">
                    <div class="ps-acp-box">
                        <div class="ps-acp-sv-wrap" id="psAcpSvWrap">
                            <canvas id="psAcpSvCanvas" width="244" height="136"></canvas>
                            <div class="ps-acp-sv-cursor" id="psAcpSvCursor"></div>
                        </div>
                        <div class="ps-acp-sliders">
                            <label class="ps-acp-row">
                                <span>Teinte</span>
                                <input type="range" id="psAcpHue" class="ps-acp-hue" min="0" max="360" value="${hsl.h}">
                                <em id="psAcpHueVal">${hsl.h}°</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Satur.</span>
                                <input type="range" id="psAcpSat" class="ps-acp-range" min="0" max="100" value="${hsl.s}">
                                <em id="psAcpSatVal">${hsl.s}%</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Lumin.</span>
                                <input type="range" id="psAcpLight" class="ps-acp-range" min="0" max="100" value="${hsl.l}">
                                <em id="psAcpLightVal">${hsl.l}%</em>
                            </label>
                        </div>
                        <div class="ps-acp-hex-row">
                            <input type="color" id="psAcpNative" class="ps-acp-native" value="${saved.hex}" title="Sélecteur système">
                            <input type="text" id="psAcpHex" class="ps-acp-hex" value="${saved.hex}" maxlength="7" spellcheck="false">
                            <button type="button" id="psAcpCopy" class="ps-acp-copy">Copier</button>
                        </div>
                        <div class="ps-acp-opts">
                            <label><input type="checkbox" id="psAcpGrad" ${saved.useGradient ? 'checked' : ''}> Dégradé</label>
                            <label><input type="checkbox" id="psAcpWe" ${saved.useWeekend ? 'checked' : ''}> Week-end</label>
                        </div>
                        <div class="ps-acp-actions">
                            <button type="button" id="psAcpReset" class="ps-acp-btn-reset" title="Revenir à #16002E">↺ Reset</button>
                            <button type="button" id="psAcpValidate" class="ps-acp-btn-validate">✓ Valider</button>
                        </div>
                    </div>

                    <div class="ps-acp-preview-panel">
                        <div class="ps-acp-preview-head">
                            <span class="ps-acp-preview-title">Aperçu des cases de l'agenda</span>
                            <span class="ps-acp-preview-badge" id="psAcpPreviewBadge">${saved.hex}</span>
                        </div>
                        <div class="ps-acp-preview-weekdays">
                            <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span class="is-active-day">Sam</span><span>Dim</span>
                        </div>
                        <div class="ps-acp-preview-grid" id="psAcpPreviewGrid">
                            ${sampleCells.map(cell => `
                                <div class="ps-acp-cell ${cell.cls}">
                                    <span class="ps-acp-daynum">${cell.num}</span>
                                    ${cell.chips.map(ch => `<div class="ps-acp-chip ${ch.c}">${ch.t}</div>`).join('')}
                                </div>
                            `).join('')}
                        </div>
                        <div class="ps-acp-preview-legend">
                            <span>Couleur principale par défaut : <strong>#16002E</strong></span>
                            <span>Survolez une case pour tester l'effet au survol</span>
                        </div>
                    </div>
                </div>
            `;
}

function mountSettingsAgendaColorStudio() {
    const studio = document.getElementById('psAgendaColorStudio');
    const canvas = document.getElementById('psAcpSvCanvas');
    const svWrap = document.getElementById('psAcpSvWrap');
    const cursor = document.getElementById('psAcpSvCursor');
    const hueInp = document.getElementById('psAcpHue');
    const satInp = document.getElementById('psAcpSat');
    const lightInp = document.getElementById('psAcpLight');
    const hueVal = document.getElementById('psAcpHueVal');
    const satVal = document.getElementById('psAcpSatVal');
    const lightVal = document.getElementById('psAcpLightVal');
    const nativeInp = document.getElementById('psAcpNative');
    const hexInp = document.getElementById('psAcpHex');
    const copyBtn = document.getElementById('psAcpCopy');
    const resetBtn = document.getElementById('psAcpReset');
    const validateBtn = document.getElementById('psAcpValidate');
    const gradChk = document.getElementById('psAcpGrad');
    const weChk = document.getElementById('psAcpWe');
    const previewGrid = document.getElementById('psAcpPreviewGrid');
    const previewBadge = document.getElementById('psAcpPreviewBadge');
    if (!studio || !canvas || !hueInp || !satInp || !lightInp || !hexInp || !previewGrid) return;

    const ctx = canvas.getContext('2d');
    const saved = getSavedAgendaCellTheme();
    const initRgb = acpHexToRgb(saved.hex) || [22, 0, 46];
    let state = acpRgbToHsl(initRgb[0], initRgb[1], initRgb[2]);

    function drawSvCanvas() {
        const w = canvas.width, h = canvas.height;
        ctx.fillStyle = `hsl(${state.h}, 100%, 50%)`;
        ctx.fillRect(0, 0, w, h);

        const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
        whiteGrad.addColorStop(0, '#ffffff');
        whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = whiteGrad;
        ctx.fillRect(0, 0, w, h);

        const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
        blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
        blackGrad.addColorStop(1, '#000000');
        ctx.fillStyle = blackGrad;
        ctx.fillRect(0, 0, w, h);
    }

    function updatePreviewOnly() {
        const hex = acpHslHex(state.h, state.s, state.l);
        const useGrad = gradChk ? gradChk.checked : true;
        const useWe = weChk ? weChk.checked : true;
        const p = computeAgendaCellPalette(hex, useGrad, useWe);

        previewGrid.style.setProperty('--acp-grid-border', p.gridBorder);
        previewGrid.style.setProperty('--acp-grid-line', p.gridLine);
        previewGrid.style.setProperty('--acp-base', p.base);
        previewGrid.style.setProperty('--acp-base-img', p.baseImg);
        previewGrid.style.setProperty('--acp-we', p.weBase);
        previewGrid.style.setProperty('--acp-we-img', p.weImg);
        previewGrid.style.setProperty('--acp-hover', p.hoverBase);
        previewGrid.style.setProperty('--acp-hover-img', p.hoverImg);
        previewGrid.style.setProperty('--acp-other', p.otherBase);
        previewGrid.style.setProperty('--acp-sel', p.selBase);
        previewGrid.style.setProperty('--acp-sel-img', p.selImg);
        previewGrid.style.setProperty('--acp-num', p.numColor);
        if (previewBadge) previewBadge.textContent = hex;
    }

    function syncUi(fromHexInput = false) {
        const hex = acpHslHex(state.h, state.s, state.l);
        hueInp.value = state.h;
        satInp.value = state.s;
        lightInp.value = state.l;
        if (hueVal) hueVal.textContent = state.h + '°';
        if (satVal) satVal.textContent = state.s + '%';
        if (lightVal) lightVal.textContent = state.l + '%';
        if (nativeInp) nativeInp.value = hex;
        if (!fromHexInput) hexInp.value = hex;

        satInp.style.background = `linear-gradient(90deg, ${acpHslHex(state.h, 0, state.l)}, ${acpHslHex(state.h, 100, state.l)})`;
        lightInp.style.background = `linear-gradient(90deg, #000000, ${acpHslHex(state.h, state.s, 50)}, #ffffff)`;

        drawSvCanvas();
        const hsv = acpHslToHsv(state.h, state.s, state.l);
        if (cursor) {
            cursor.style.left = acpClamp(hsv.s, 0, 100) + '%';
            cursor.style.top = acpClamp(100 - hsv.v, 0, 100) + '%';
        }
        updatePreviewOnly();
    }

    function setFromHex(hex, fromHexInput = false) {
        const rgb = acpHexToRgb(hex);
        if (!rgb) return;
        state = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);
        syncUi(fromHexInput);
    }

    function handleSvPointer(clientX, clientY) {
        const rect = svWrap.getBoundingClientRect();
        const sx = acpClamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1) * 100;
        const vy = (1 - acpClamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1)) * 100;
        state = acpHsvToHsl(state.h, sx, vy);
        syncUi(false);
    }

    svWrap.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handleSvPointer(e.clientX, e.clientY);
        const onMove = (ev) => handleSvPointer(ev.clientX, ev.clientY);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    });

    hueInp.addEventListener('input', () => { state.h = Number(hueInp.value); syncUi(false); });
    satInp.addEventListener('input', () => { state.s = Number(satInp.value); syncUi(false); });
    lightInp.addEventListener('input', () => { state.l = Number(lightInp.value); syncUi(false); });
    if (nativeInp) nativeInp.addEventListener('input', () => setFromHex(nativeInp.value, false));
    hexInp.addEventListener('input', () => {
        let v = hexInp.value.trim();
        if (v && !v.startsWith('#')) v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) setFromHex(v, true);
    });
    if (gradChk) gradChk.addEventListener('change', updatePreviewOnly);
    if (weChk) weChk.addEventListener('change', updatePreviewOnly);

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const hex = acpHslHex(state.h, state.s, state.l);
            const done = () => {
                copyBtn.textContent = 'Copié ✓';
                copyBtn.classList.add('is-copied');
                setTimeout(() => {
                    copyBtn.textContent = 'Copier';
                    copyBtn.classList.remove('is-copied');
                }, 1400);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(hex).then(done).catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = hex;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (e) { }
                    ta.remove();
                    done();
                });
            } else {
                const ta = document.createElement('textarea');
                ta.value = hex;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) { }
                ta.remove();
                done();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (gradChk) gradChk.checked = DEFAULT_AGENDA_CELL_THEME.useGradient;
            if (weChk) weChk.checked = DEFAULT_AGENDA_CELL_THEME.useWeekend;
            setFromHex(DEFAULT_AGENDA_CELL_THEME.hex, false);
            if (!appData.settings) appData.settings = {};
            appData.settings.agendaCellTheme = { ...DEFAULT_AGENDA_CELL_THEME };
            applyAgendaCellTheme(appData.settings.agendaCellTheme);
            saveToStorage(true);
            if (typeof showToast === 'function') {
                showToast(`↺ Couleur réinitialisée (${DEFAULT_AGENDA_CELL_THEME.hex})`, 'info');
            }
        });
    }

    if (validateBtn) {
        validateBtn.addEventListener('click', () => {
            const hex = acpHslHex(state.h, state.s, state.l);
            const nextTheme = {
                hex: hex,
                useGradient: gradChk ? !!gradChk.checked : true,
                useWeekend: weChk ? !!weChk.checked : true
            };
            if (!appData.settings) appData.settings = {};
            appData.settings.agendaCellTheme = nextTheme;
            applyAgendaCellTheme(nextTheme);
            saveToStorage(true);
            if (typeof showToast === 'function') {
                showToast(`✓ Couleur de l'agenda validée (${hex})`, 'success');
            }
        });
    }

    syncUi(false);
}

function renderSettingsAgendaLeftBlockStudioHtml() {
    const saved = getSavedAgendaLeftBlockTheme();
    const rgb = acpHexToRgb(saved.hex) || [22, 0, 46];
    const hsl = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);

    const miniDays = [
        { n: '30', c: 'is-other' }, { n: '1', c: '' }, { n: '2', c: '' }, { n: '3', c: '' }, { n: '4', c: '' }, { n: '5', c: '' }, { n: '6', c: '' },
        { n: '7', c: '' }, { n: '8', c: '' }, { n: '9', c: 'is-sel' }, { n: '10', c: '' }, { n: '11', c: '' }, { n: '12', c: '' }, { n: '13', c: '' },
        { n: '14', c: '' }, { n: '15', c: '' }, { n: '16', c: '' }, { n: '17', c: '' }, { n: '18', c: '' }, { n: '19', c: '' }, { n: '20', c: '' },
        { n: '21', c: '' }, { n: '22', c: '' }, { n: '23', c: '' }, { n: '24', c: '' }, { n: '25', c: '' }, { n: '26', c: '' }, { n: '27', c: '' },
        { n: '28', c: '' }, { n: '29', c: '' }, { n: '30', c: '' }, { n: '31', c: '' }, { n: '1', c: 'is-other' }, { n: '2', c: 'is-other' }, { n: '3', c: 'is-other' }
    ];

    return `
                <div class="ps-acp-layout" id="psAgendaLeftBlockStudio">
                    <div class="ps-acp-box">
                        <div class="ps-acp-sv-wrap" id="psLbpSvWrap">
                            <canvas id="psLbpSvCanvas" width="244" height="136"></canvas>
                            <div class="ps-acp-sv-cursor" id="psLbpSvCursor"></div>
                        </div>
                        <div class="ps-acp-sliders">
                            <label class="ps-acp-row">
                                <span>Teinte</span>
                                <input type="range" id="psLbpHue" class="ps-acp-hue" min="0" max="360" value="${hsl.h}">
                                <em id="psLbpHueVal">${hsl.h}°</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Satur.</span>
                                <input type="range" id="psLbpSat" class="ps-acp-range" min="0" max="100" value="${hsl.s}">
                                <em id="psLbpSatVal">${hsl.s}%</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Lumin.</span>
                                <input type="range" id="psLbpLight" class="ps-acp-range" min="0" max="100" value="${hsl.l}">
                                <em id="psLbpLightVal">${hsl.l}%</em>
                            </label>
                        </div>
                        <div class="ps-acp-hex-row">
                            <input type="color" id="psLbpNative" class="ps-acp-native" value="${saved.hex}" title="Sélecteur système">
                            <input type="text" id="psLbpHex" class="ps-acp-hex" value="${saved.hex}" maxlength="7" spellcheck="false">
                            <button type="button" id="psLbpCopy" class="ps-acp-copy">Copier</button>
                        </div>
                        <div class="ps-acp-opts">
                            <label><input type="checkbox" id="psLbpGrad" ${saved.useGradient ? 'checked' : ''}> Dégradé</label>
                        </div>
                        <div class="ps-acp-actions">
                            <button type="button" id="psLbpReset" class="ps-acp-btn-reset" title="Revenir à #16002E">↺ Reset</button>
                            <button type="button" id="psLbpValidate" class="ps-acp-btn-validate">✓ Valider</button>
                        </div>
                    </div>

                    <div class="ps-acp-preview-panel">
                        <div class="ps-acp-preview-head">
                            <span class="ps-acp-preview-title">Aperçu du bloc de gauche de l'agenda</span>
                            <span class="ps-acp-preview-badge" id="psLbpPreviewBadge">${saved.hex}</span>
                        </div>
                        <div class="ps-lbp-stage">
                            <div class="ps-lbp-card" id="psLbpPreviewCard">
                                <div class="ps-lbp-header">
                                    <span class="ps-lbp-month">Décembre 2026</span>
                                    <div class="ps-lbp-arrows"><span>◀</span><span>▶</span></div>
                                </div>
                                <div class="ps-lbp-grid">
                                    <span class="ps-lbp-dh">Lun</span><span class="ps-lbp-dh">Mar</span><span class="ps-lbp-dh">Mer</span><span class="ps-lbp-dh">Jeu</span><span class="ps-lbp-dh">Ven</span><span class="ps-lbp-dh">Sam</span><span class="ps-lbp-dh">Dim</span>
                                    ${miniDays.map(d => `<span class="ps-lbp-day ${d.c}">${d.n}</span>`).join('')}
                                </div>
                                <div class="ps-lbp-bottom">
                                    <span class="ps-lbp-pill">+ Créneau</span>
                                    <span class="ps-lbp-pill is-gold">+ 🏆</span>
                                </div>
                            </div>
                        </div>
                        <div class="ps-acp-preview-legend">
                            <span>Couleur par défaut : <strong>#16002E</strong></span>
                            <span>Indépendant de la couleur des cases</span>
                        </div>
                    </div>
                </div>
            `;
}

function mountSettingsAgendaLeftBlockStudio() {
    const studio = document.getElementById('psAgendaLeftBlockStudio');
    const canvas = document.getElementById('psLbpSvCanvas');
    const svWrap = document.getElementById('psLbpSvWrap');
    const cursor = document.getElementById('psLbpSvCursor');
    const hueInp = document.getElementById('psLbpHue');
    const satInp = document.getElementById('psLbpSat');
    const lightInp = document.getElementById('psLbpLight');
    const hueVal = document.getElementById('psLbpHueVal');
    const satVal = document.getElementById('psLbpSatVal');
    const lightVal = document.getElementById('psLbpLightVal');
    const nativeInp = document.getElementById('psLbpNative');
    const hexInp = document.getElementById('psLbpHex');
    const copyBtn = document.getElementById('psLbpCopy');
    const resetBtn = document.getElementById('psLbpReset');
    const validateBtn = document.getElementById('psLbpValidate');
    const gradChk = document.getElementById('psLbpGrad');
    const previewCard = document.getElementById('psLbpPreviewCard');
    const previewBadge = document.getElementById('psLbpPreviewBadge');
    if (!studio || !canvas || !hueInp || !satInp || !lightInp || !hexInp || !previewCard) return;

    const ctx = canvas.getContext('2d');
    const saved = getSavedAgendaLeftBlockTheme();
    const initRgb = acpHexToRgb(saved.hex) || [22, 0, 46];
    let state = acpRgbToHsl(initRgb[0], initRgb[1], initRgb[2]);

    function drawSvCanvas() {
        const w = canvas.width, h = canvas.height;
        ctx.fillStyle = `hsl(${state.h}, 100%, 50%)`;
        ctx.fillRect(0, 0, w, h);

        const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
        whiteGrad.addColorStop(0, '#ffffff');
        whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = whiteGrad;
        ctx.fillRect(0, 0, w, h);

        const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
        blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
        blackGrad.addColorStop(1, '#000000');
        ctx.fillStyle = blackGrad;
        ctx.fillRect(0, 0, w, h);
    }

    function updatePreviewOnly() {
        const hex = acpHslHex(state.h, state.s, state.l);
        const useGrad = gradChk ? gradChk.checked : true;
        const p = computeAgendaCellPalette(hex, useGrad, false);
        previewCard.style.setProperty('--lbp-base', p.base);
        previewCard.style.setProperty('--lbp-base-img', p.baseImg);
        previewCard.style.setProperty('--lbp-border', p.gridBorder);
        previewCard.style.setProperty('--lbp-num', p.numColor);
        if (previewBadge) previewBadge.textContent = hex;
    }

    function syncUi(fromHexInput = false) {
        const hex = acpHslHex(state.h, state.s, state.l);
        hueInp.value = state.h;
        satInp.value = state.s;
        lightInp.value = state.l;
        if (hueVal) hueVal.textContent = state.h + '°';
        if (satVal) satVal.textContent = state.s + '%';
        if (lightVal) lightVal.textContent = state.l + '%';
        if (nativeInp) nativeInp.value = hex;
        if (!fromHexInput) hexInp.value = hex;

        satInp.style.background = `linear-gradient(90deg, ${acpHslHex(state.h, 0, state.l)}, ${acpHslHex(state.h, 100, state.l)})`;
        lightInp.style.background = `linear-gradient(90deg, #000000, ${acpHslHex(state.h, state.s, 50)}, #ffffff)`;

        drawSvCanvas();
        const hsv = acpHslToHsv(state.h, state.s, state.l);
        if (cursor) {
            cursor.style.left = acpClamp(hsv.s, 0, 100) + '%';
            cursor.style.top = acpClamp(100 - hsv.v, 0, 100) + '%';
        }
        updatePreviewOnly();
    }

    function setFromHex(hex, fromHexInput = false) {
        const rgb = acpHexToRgb(hex);
        if (!rgb) return;
        state = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);
        syncUi(fromHexInput);
    }

    function handleSvPointer(clientX, clientY) {
        const rect = svWrap.getBoundingClientRect();
        const sx = acpClamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1) * 100;
        const vy = (1 - acpClamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1)) * 100;
        state = acpHsvToHsl(state.h, sx, vy);
        syncUi(false);
    }

    svWrap.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handleSvPointer(e.clientX, e.clientY);
        const onMove = (ev) => handleSvPointer(ev.clientX, ev.clientY);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    });

    hueInp.addEventListener('input', () => { state.h = Number(hueInp.value); syncUi(false); });
    satInp.addEventListener('input', () => { state.s = Number(satInp.value); syncUi(false); });
    lightInp.addEventListener('input', () => { state.l = Number(lightInp.value); syncUi(false); });
    if (nativeInp) nativeInp.addEventListener('input', () => setFromHex(nativeInp.value, false));
    hexInp.addEventListener('input', () => {
        let v = hexInp.value.trim();
        if (v && !v.startsWith('#')) v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) setFromHex(v, true);
    });
    if (gradChk) gradChk.addEventListener('change', updatePreviewOnly);

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const hex = acpHslHex(state.h, state.s, state.l);
            const done = () => {
                copyBtn.textContent = 'Copié ✓';
                copyBtn.classList.add('is-copied');
                setTimeout(() => {
                    copyBtn.textContent = 'Copier';
                    copyBtn.classList.remove('is-copied');
                }, 1400);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(hex).then(done).catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = hex;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (e) { }
                    ta.remove();
                    done();
                });
            } else {
                const ta = document.createElement('textarea');
                ta.value = hex;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) { }
                ta.remove();
                done();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (gradChk) gradChk.checked = DEFAULT_AGENDA_LEFT_BLOCK_THEME.useGradient;
            setFromHex(DEFAULT_AGENDA_LEFT_BLOCK_THEME.hex, false);
            if (!appData.settings) appData.settings = {};
            appData.settings.agendaLeftBlockTheme = { ...DEFAULT_AGENDA_LEFT_BLOCK_THEME };
            applyAgendaLeftBlockTheme(appData.settings.agendaLeftBlockTheme);
            saveToStorage(true);
            if (typeof showToast === 'function') {
                showToast(`↺ Couleur du bloc gauche réinitialisée (${DEFAULT_AGENDA_LEFT_BLOCK_THEME.hex})`, 'info');
            }
        });
    }

    if (validateBtn) {
        validateBtn.addEventListener('click', () => {
            const hex = acpHslHex(state.h, state.s, state.l);
            const nextTheme = {
                hex: hex,
                useGradient: gradChk ? !!gradChk.checked : true
            };
            if (!appData.settings) appData.settings = {};
            appData.settings.agendaLeftBlockTheme = nextTheme;
            applyAgendaLeftBlockTheme(nextTheme);
            saveToStorage(true);
            if (typeof showToast === 'function') {
                showToast(`✓ Couleur du bloc gauche validée (${hex})`, 'success');
            }
        });
    }

    syncUi(false);
}

const DEFAULT_UI_EXTRA_THEMES = {
    sidebar: { hex: '#000000' },
    topNav: { hex: '#020508', useGradient: true },
    frame: { hex: '#000000', useRgb: true },
    agendaBg: { hex: '#3D3762', useRgb: false },
    agendaCanvas: { hex: '#0431C3' },
    notesCanvas: { hex: '#0C1018' },
    cockpitCanvas: { hex: '#0431C3' },
    weekdayMotif: { hex: '#000000' }
};

function getSavedGlobalUiTheme() {
    const s = (appData && appData.settings) || {};
    const cells = getSavedAgendaCellTheme();
    const leftBlock = getSavedAgendaLeftBlockTheme();
    const sbHex = (s.sidebarBgTheme && acpHexToRgb(s.sidebarBgTheme.hex)) ? String(s.sidebarBgTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.sidebar.hex;
    const tnHex = (s.topNavBgTheme && acpHexToRgb(s.topNavBgTheme.hex)) ? String(s.topNavBgTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.topNav.hex;
    const tnGrad = (s.topNavBgTheme && s.topNavBgTheme.useGradient !== undefined) ? !!s.topNavBgTheme.useGradient : DEFAULT_UI_EXTRA_THEMES.topNav.useGradient;
    const frHex = (s.agendaFrameTheme && acpHexToRgb(s.agendaFrameTheme.hex)) ? String(s.agendaFrameTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.frame.hex;
    const frRgb = (s.agendaFrameTheme && s.agendaFrameTheme.useRgb !== undefined) ? !!s.agendaFrameTheme.useRgb : DEFAULT_UI_EXTRA_THEMES.frame.useRgb;
    const abgHex = (s.agendaBgTheme && acpHexToRgb(s.agendaBgTheme.hex)) ? String(s.agendaBgTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.agendaBg.hex;
    const abgRgb = (s.agendaBgTheme && s.agendaBgTheme.useRgb !== undefined) ? !!s.agendaBgTheme.useRgb : DEFAULT_UI_EXTRA_THEMES.agendaBg.useRgb;
    const acvHex = (s.agendaCanvasTheme && acpHexToRgb(s.agendaCanvasTheme.hex)) ? String(s.agendaCanvasTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.agendaCanvas.hex;
    const ncvHex = (s.notesCanvasTheme && acpHexToRgb(s.notesCanvasTheme.hex)) ? String(s.notesCanvasTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.notesCanvas.hex;
    const ccvHex = (s.cockpitCanvasTheme && acpHexToRgb(s.cockpitCanvasTheme.hex)) ? String(s.cockpitCanvasTheme.hex).toUpperCase() : acvHex;
    const wmHex = (s.weekdayMotifTheme && acpHexToRgb(s.weekdayMotifTheme.hex)) ? String(s.weekdayMotifTheme.hex).toUpperCase() : DEFAULT_UI_EXTRA_THEMES.weekdayMotif.hex;
    return {
        cells: { hex: cells.hex, useGradient: cells.useGradient, useWeekend: cells.useWeekend },
        leftBlock: { hex: leftBlock.hex, useGradient: leftBlock.useGradient },
        sidebar: { hex: sbHex },
        topNav: { hex: tnHex, useGradient: tnGrad },
        frame: { hex: frHex, useRgb: frRgb },
        agendaBg: { hex: abgHex, useRgb: abgRgb },
        agendaCanvas: { hex: acvHex },
        notesCanvas: { hex: ncvHex },
        cockpitCanvas: { hex: ccvHex },
        weekdayMotif: { hex: wmHex }
    };
}

function getSavedLinkCanvasBackgrounds() {
    const s = (appData && appData.settings) || {};
    return s.linkCanvasBackgrounds !== undefined ? !!s.linkCanvasBackgrounds : false;
}

function applyExtraUiThemes(theme) {
    const safe = theme || getSavedGlobalUiTheme();
    const sbHex = acpHexToRgb(safe.sidebar && safe.sidebar.hex) ? safe.sidebar.hex : DEFAULT_UI_EXTRA_THEMES.sidebar.hex;
    const tnHex = acpHexToRgb(safe.topNav && safe.topNav.hex) ? safe.topNav.hex : DEFAULT_UI_EXTRA_THEMES.topNav.hex;
    const tnGrad = safe.topNav && safe.topNav.useGradient !== undefined ? !!safe.topNav.useGradient : true;
    const frHex = acpHexToRgb(safe.frame && safe.frame.hex) ? safe.frame.hex : DEFAULT_UI_EXTRA_THEMES.frame.hex;
    const frRgb = !!(safe.frame && safe.frame.useRgb);
    const abgHex = acpHexToRgb(safe.agendaBg && safe.agendaBg.hex) ? safe.agendaBg.hex : DEFAULT_UI_EXTRA_THEMES.agendaBg.hex;
    const abgRgb = (safe.agendaBg && safe.agendaBg.useRgb !== undefined) ? !!safe.agendaBg.useRgb : DEFAULT_UI_EXTRA_THEMES.agendaBg.useRgb;
    const acvHex = acpHexToRgb(safe.agendaCanvas && safe.agendaCanvas.hex) ? safe.agendaCanvas.hex : DEFAULT_UI_EXTRA_THEMES.agendaCanvas.hex;
    const ncvHex = acpHexToRgb(safe.notesCanvas && safe.notesCanvas.hex) ? safe.notesCanvas.hex : DEFAULT_UI_EXTRA_THEMES.notesCanvas.hex;
    const ccvHex = acpHexToRgb(safe.cockpitCanvas && safe.cockpitCanvas.hex) ? safe.cockpitCanvas.hex : acvHex;
    const wmHex = acpHexToRgb(safe.weekdayMotif && safe.weekdayMotif.hex) ? safe.weekdayMotif.hex : DEFAULT_UI_EXTRA_THEMES.weekdayMotif.hex;
    const wmEnc = encodeURIComponent(wmHex);

    const tnP = computeAgendaCellPalette(tnHex, tnGrad, false);
    let styleEl = document.getElementById('globalExtraUiThemeOverride');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'globalExtraUiThemeOverride';
        document.head.appendChild(styleEl);
    }
    const activeRgbGrad = 'conic-gradient(from var(--mr-rgb-angle), #ff0040 0deg, #ff0088 50deg, #9333ea 105deg, #2563eb 160deg, #00d4ff 210deg, #00e676 250deg, #00d4ff 290deg, #3b82f6 325deg, #ff0040 360deg)';
    const activeRgbBg = '#090d16';
    const frameMainCss = frRgb
        ? `
                    background-color: ${activeRgbBg} !important;
                    background-image: ${activeRgbGrad} !important;
                    background-size: 100% 100% !important;
                    animation: mrRgbOrbitSpin 4.8s linear infinite !important;
                `
        : `
                    background-color: ${frHex} !important;
                    background-image: none !important;
                    background-size: auto !important;
                    animation: none !important;
                `;
    const frameCardBorderCss = `border: none !important;`;
    const gridLinesCss = abgRgb
        ? `
                    background-color: ${activeRgbBg} !important;
                    background-image: ${activeRgbGrad} !important;
                    background-size: 360% 360% !important;
                    animation: mrRgbKeyboardWave 5.5s linear infinite !important;
                    border: none !important;
                    padding: 1.5px !important;
                    gap: 1px !important;
                `
        : `
                    background: ${abgHex} !important;
                    background-color: ${abgHex} !important;
                    background-image: none !important;
                    animation: none !important;
                    border: 1px solid ${abgHex} !important;
                `;
    const lbHex = (safe.leftBlock && acpHexToRgb(safe.leftBlock.hex)) ? safe.leftBlock.hex : DEFAULT_AGENDA_LEFT_BLOCK_THEME.hex;
    const lbGrad = (safe.leftBlock && safe.leftBlock.useGradient !== undefined) ? !!safe.leftBlock.useGradient : DEFAULT_AGENDA_LEFT_BLOCK_THEME.useGradient;
    const lbP = computeAgendaCellPalette(lbHex, lbGrad, false);
    const lbFillImg = (lbP.baseImg && lbP.baseImg !== 'none') ? lbP.baseImg : `linear-gradient(${lbP.base}, ${lbP.base})`;
    const miniCalBorderCss = abgRgb
        ? `
                    border: 1.5px solid transparent !important;
                    background-color: ${lbP.base} !important;
                    background-image: ${lbFillImg}, ${activeRgbGrad} !important;
                    background-origin: padding-box, border-box !important;
                    background-clip: padding-box, border-box !important;
                    background-size: 100% 100%, 360% 360% !important;
                    animation: mrRgbBorderBoxWave 5.5s linear infinite !important;
                `
        : `
                    border: 1.5px solid ${abgHex} !important;
                    background-color: ${lbP.base} !important;
                    background-image: ${lbP.baseImg} !important;
                    background-origin: padding-box !important;
                    background-clip: padding-box !important;
                    background-size: auto !important;
                    animation: none !important;
                `;
    styleEl.textContent = `
                @property --mr-rgb-angle {
                    syntax: '<angle>';
                    inherits: false;
                    initial-value: 0deg;
                }
                @keyframes mrRgbOrbitSpin {
                    0% { --mr-rgb-angle: 0deg; }
                    100% { --mr-rgb-angle: 360deg; }
                }
                @keyframes mrRgbKeyboardWave {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes mrRgbBorderBoxWave {
                    0% { background-position: 0 0, 0% 50%; }
                    50% { background-position: 0 0, 100% 50%; }
                    100% { background-position: 0 0, 0% 50%; }
                }
                html body #sidebarLeft.sidebar-left,
                .sidebar-left {
                    background: ${sbHex} !important;
                    background-color: ${sbHex} !important;
                    background-image: none !important;
                }
                nav.tabs-nav {
                    background-color: ${tnP.base} !important;
                    background-image: ${tnP.baseImg} !important;
                    border-bottom-color: rgba(197, 164, 103, 0.24) !important;
                }
                .tab-btn.active {
                    background-color: ${tnP.selBase} !important;
                }
                main,
                body.notes-fullscreen main {
                    ${frameMainCss}
                }
                body.general-todo-open main,
                body.general-todo-open .fb-todo-drawer,
                .fb-todo-drawer.is-open {
                    background-color: #012998 !important;
                    background-image: none !important;
                    animation: none !important;
                }
                .agenda-hero-card {
                    ${frameCardBorderCss}
                }
                #tab-agenda .gcal-window,
                #tab-agenda .gcal-main-pane,
                #tab-agenda .gcal-month-container,
                #tab-agenda .gcal-weekday-header-row,
                #tab-agenda .gcal-sidebar {
                    background: ${acvHex} !important;
                    background-color: ${acvHex} !important;
                    background-image: none !important;
                }
                #tab-cockpit,
                #tab-cockpit .cockpit-hero-card,
                #tab-cockpit .cockpit-unified-top {
                    background: ${ccvHex} !important;
                    background-color: ${ccvHex} !important;
                    background-image: none !important;
                }
                #tab-notes,
                #tab-notes > .card,
                body.notes-fullscreen #tab-notes > .card,
                body.mr-block-fullscreen #tab-notes > .card,
                #tab-notes .notes-workspace-body {
                    background: ${ncvHex} !important;
                    background-color: ${ncvHex} !important;
                    background-image: none !important;
                }
                :root {
                    --mr-agenda-canvas-bg: ${acvHex};
                    --mr-notes-canvas-bg: ${ncvHex};
                    --mr-cockpit-canvas-bg: ${ccvHex};
                }
                #tab-agenda .gcal-weekday-header-row::before {
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 36' preserveAspectRatio='none'%3E%3Cg fill='none' stroke='${wmEnc}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M0 18 H92 M108 18 H200' stroke-width='1.9'/%3E%3Cpath d='M77 15.2 V20.8 M123 15.2 V20.8' stroke-width='1.15'/%3E%3Cpath d='M93 18 L100 12 L107 18 L100 24 Z' stroke-width='1.45'/%3E%3C/g%3E%3Cg fill='${wmEnc}'%3E%3Cpath d='M97.2 18 L100 15.2 L102.8 18 L100 20.8 Z'/%3E%3C/g%3E%3C/svg%3E") !important;
                }
                #tab-agenda .gcal-sidebar {
                    border-right: 2px solid #000000 !important;
                }
                #tab-agenda .gcal-weekday-header-col,
                #tab-agenda .gcal-weekday-header-col.is-weekend-col,
                #tab-agenda .gcal-weekday-header-col.active-day-header,
                #tab-agenda .gcal-sb-cal-card .gcal-mini-dayhead {
                    color: #FFFFFF !important;
                }
                #tab-agenda .gcal-month-days-grid {
                    ${gridLinesCss}
                }
                #tab-agenda .gcal-sb-cal-card {
                    ${miniCalBorderCss}
                }
            `;
    const sbEl = document.getElementById('sidebarLeft');
    if (sbEl) {
        sbEl.style.setProperty('background', sbHex, 'important');
        sbEl.style.setProperty('background-color', sbHex, 'important');
        sbEl.style.setProperty('background-image', 'none', 'important');
    }
}

function applyAllUiThemes() {
    const full = getSavedGlobalUiTheme();
    applyAgendaCellTheme(full.cells);
    applyAgendaLeftBlockTheme(full.leftBlock);
    applyExtraUiThemes(full);
}

function renderSettingsGlobalThemeStudioHtml() {
    const full = getSavedGlobalUiTheme();
    const linkCanvas = getSavedLinkCanvasBackgrounds();
    const zones = [
        { id: 'notesCanvas', label: 'Fond Notes', hex: full.notesCanvas.hex },
        { id: 'agendaCanvas', label: 'Fond Agenda', hex: full.agendaCanvas.hex },
        { id: 'cockpitCanvas', label: 'Fond Cockpit', hex: full.cockpitCanvas.hex },
        { id: 'cells', label: 'Cases agenda', hex: full.cells.hex },
        { id: 'agendaBg', label: 'Lignes & contour cases', hex: full.agendaBg.hex },
        { id: 'weekdayMotif', label: 'Motifs jours', hex: full.weekdayMotif.hex },
        { id: 'leftBlock', label: 'Bloc gauche', hex: full.leftBlock.hex },
        { id: 'sidebar', label: 'Colonne gauche', hex: full.sidebar.hex },
        { id: 'topNav', label: 'Catégories haut', hex: full.topNav.hex },
        { id: 'frame', label: 'Contour agenda', hex: full.frame.hex }
    ];

    const miniDays = [
        { n: '30', c: 'is-oth' }, { n: '1', c: '' }, { n: '2', c: '' }, { n: '3', c: '' }, { n: '4', c: '' }, { n: '5', c: '' }, { n: '6', c: '' },
        { n: '7', c: '' }, { n: '8', c: '' }, { n: '9', c: 'is-sel' }, { n: '10', c: '' }, { n: '11', c: '' }, { n: '12', c: '' }, { n: '13', c: '' },
        { n: '14', c: '' }, { n: '15', c: '' }, { n: '16', c: '' }, { n: '17', c: '' }, { n: '18', c: '' }, { n: '19', c: '' }, { n: '20', c: '' },
        { n: '21', c: '' }, { n: '22', c: '' }, { n: '23', c: '' }, { n: '24', c: '' }, { n: '25', c: '' }, { n: '26', c: '' }, { n: '27', c: '' },
        { n: '28', c: '' }, { n: '29', c: '' }, { n: '30', c: '' }, { n: '31', c: '' }, { n: '1', c: 'is-oth' }, { n: '2', c: 'is-oth' }, { n: '3', c: 'is-oth' }
    ];

    const gridCells = [
        { n: '11/30', c: 'is-oth' }, { n: '12/1', c: '' }, { n: '2', c: '' }, { n: '3', c: '' }, { n: '4', c: '' }, { n: '5', c: 'is-we' }, { n: '6', c: 'is-we' },
        { n: '7', c: '' }, { n: '8', c: '' }, { n: '9', c: 'is-today', chip: '🏆 Victoire 1' }, { n: '10', c: '', chip: '🏆 Sprint J+1' }, { n: '11', c: '' }, { n: '12', c: 'is-we' }, { n: '13', c: 'is-we' },
        { n: '14', c: '' }, { n: '15', c: '' }, { n: '16', c: '' }, { n: '17', c: '' }, { n: '18', c: '' }, { n: '19', c: 'is-we' }, { n: '20', c: 'is-we' },
        { n: '21', c: '' }, { n: '22', c: '' }, { n: '23', c: '' }, { n: '24', c: '' }, { n: '25', c: '' }, { n: '26', c: 'is-we' }, { n: '27', c: 'is-we' }
    ];

    return `
                <div class="ps-gts-layout" id="psGlobalThemeStudio">
                    <div class="ps-gts-controls">
                        <div class="ps-gts-zones" id="psGtsZones">
                            ${zones.map(z => `
                                <button type="button" class="ps-gts-zone-btn ${z.id === 'notesCanvas' ? 'active' : ''}" data-zone="${z.id}">
                                    <span class="ps-gts-zone-dot" data-dot="${z.id}" style="background:${z.hex};"></span>
                                    <span>${z.label}</span>
                                </button>
                            `).join('')}
                        </div>
                        <div class="ps-gts-sv-wrap" id="psGtsSvWrap">
                            <canvas id="psGtsSvCanvas" width="252" height="112"></canvas>
                            <div class="ps-acp-sv-cursor" id="psGtsSvCursor"></div>
                        </div>
                        <div class="ps-acp-sliders">
                            <label class="ps-acp-row">
                                <span>Teinte</span>
                                <input type="range" id="psGtsHue" class="ps-acp-hue" min="0" max="360" value="269">
                                <em id="psGtsHueVal">269°</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Satur.</span>
                                <input type="range" id="psGtsSat" class="ps-acp-range" min="0" max="100" value="100">
                                <em id="psGtsSatVal">100%</em>
                            </label>
                            <label class="ps-acp-row">
                                <span>Lumin.</span>
                                <input type="range" id="psGtsLight" class="ps-acp-range" min="0" max="100" value="9">
                                <em id="psGtsLightVal">9%</em>
                            </label>
                        </div>
                        <div class="ps-acp-hex-row">
                            <input type="color" id="psGtsNative" class="ps-acp-native" value="${full.cells.hex}" title="Sélecteur système">
                            <input type="text" id="psGtsHex" class="ps-acp-hex" value="${full.cells.hex}" maxlength="7" spellcheck="false">
                            <button type="button" id="psGtsCopy" class="ps-acp-copy">Copier</button>
                        </div>
                        <div class="ps-acp-opts" id="psGtsOpts">
                            <label id="psGtsGradWrap"><input type="checkbox" id="psGtsGrad" checked> Dégradé</label>
                            <label id="psGtsWeWrap"><input type="checkbox" id="psGtsWe" checked> Week-end</label>
                            <label id="psGtsRgbWrap" style="display:none;"><input type="checkbox" id="psGtsRgb"> Mode <span class="ps-rgb-badge">RGB</span> clavier</label>
                            <label id="psGtsLinkCanvasWrap" class="ps-gts-link-canvas-opt" style="display:none;" title="Coché : modifie Notes, Agenda et Cockpit ensemble. Décoché : chaque vue garde sa propre couleur."><input type="checkbox" id="psGtsLinkCanvas" ${linkCanvas ? 'checked' : ''}> Lier Notes + Agenda + Cockpit</label>
                        </div>
                        <div class="ps-gts-actions">
                            <button type="button" id="psGtsResetZone" class="ps-acp-btn-reset" title="Réinitialiser la zone active">↺ Zone</button>
                            <button type="button" id="psGtsResetAll" class="ps-acp-btn-reset" title="Réinitialiser toutes les zones">↺ Tout</button>
                            <button type="button" id="psGtsValidate" class="ps-acp-btn-validate">✓ Valider</button>
                        </div>
                        <button type="button" id="psGtsCopyAll" class="ps-gts-copy-all" title="Copier toutes les couleurs avec leur nom de zone">📋 Copier toutes les couleurs</button>
                    </div>

                    <div class="ps-gts-preview-wrap">
                        <div class="ps-gts-preview-bar">
                            <span>Zone active : <strong id="psGtsActiveZoneLabel">Fond Notes</strong></span>
                            <div class="ps-gts-pv-switch" id="psGtsPvSwitch">
                                <button type="button" class="ps-gts-pv-btn is-act" data-pv="notes" title="Prendre la vue Notes en exemple pour l’arrière-plan">📝 Vue Notes</button>
                                <button type="button" class="ps-gts-pv-btn" data-pv="agenda" title="Prendre la vue Agenda en exemple">📅 Vue Agenda</button>
                                <button type="button" class="ps-gts-pv-btn" data-pv="cockpit" title="Prendre la vue Cockpit en exemple">🚀 Vue Cockpit</button>
                            </div>
                        </div>
                        <div class="ps-gp-shell" id="psGpShell">
                            <div class="ps-gp-sidebar ps-gp-zone" data-gp-zone="sidebar" title="Cliquer pour modifier : Colonne gauche">
                                <div class="ps-gp-sb-brand">My Reality</div>
                                <div class="ps-gp-sb-body">
                                    <div class="ps-gp-sb-prof">Profil · Stats</div>
                                    <div class="ps-gp-sb-item">Rechercher...</div>
                                    <div class="ps-gp-sb-item is-act">Vue d'ensemble</div>
                                    <div class="ps-gp-sb-item">Paramètres</div>
                                    <div class="ps-gp-sb-sec">Raccourcis</div>
                                    <div class="ps-gp-sb-item">Logiciel</div>
                                    <div class="ps-gp-sb-item">Outils</div>
                                    <div class="ps-gp-sb-item">To-Do Liste</div>
                                    <div class="ps-gp-sb-sec">Catégories</div>
                                    <div class="ps-gp-sb-item">Bases de données</div>
                                    <div class="ps-gp-sb-item">Alertes</div>
                                    <div class="ps-gp-sb-ai">✦ Assistant IA</div>
                                </div>
                                <div class="ps-gp-sb-foot"><span>: Spark</span><em>NOUVEAU</em></div>
                            </div>

                            <div class="ps-gp-maincol">
                                <div class="ps-gp-topnav ps-gp-zone" data-gp-zone="topNav" title="Cliquer pour modifier : Catégories haut">
                                    <div class="ps-gp-tab" data-gp-pv="agenda"><span class="ps-gp-tab-ico"></span>Agenda</div>
                                    <div class="ps-gp-tab" data-gp-pv="cockpit"><span class="ps-gp-tab-ico"></span>Cockpit</div>
                                    <div class="ps-gp-tab"><span class="ps-gp-tab-ico"></span>Projets</div>
                                    <div class="ps-gp-tab is-act" data-gp-pv="notes"><span class="ps-gp-tab-ico"></span>Notes</div>
                                    <div class="ps-gp-tab"><span class="ps-gp-tab-ico"></span>Dév. Pro</div>
                                </div>

                                <div class="ps-gp-frame ps-gp-zone" data-gp-zone="frame" title="Cliquer pour modifier : Contour agenda">
                                    <!-- VUE EXEMPLE 1 : NOTES (FIDÈLE À LA PAGE NOTES POUR MODIFIER L'ARRIÈRE-PLAN) -->
                                    <div class="ps-gp-card ps-gp-view-notes is-pv-open" data-pv-panel="notes">
                                        <div class="ps-gpn-ribbon">
                                            <span class="ps-gpn-title-box">Mon plan</span>
                                            <span class="ps-gpn-pill">Projets — Feui</span>
                                            <span class="ps-gpn-spacer"></span>
                                            <span class="ps-gpn-btn is-blue">+ Page</span>
                                            <span class="ps-gpn-btn">Workflow</span>
                                            <span class="ps-gpn-btn">Télécharger</span>
                                        </div>
                                        <div class="ps-gpn-body ps-gp-zone" data-gp-zone="notesCanvas" title="Cliquer pour modifier : Fond Notes">
                                            <div class="ps-gpn-sb">
                                                <div class="ps-gpn-sb-hdr"><strong>MES PAGES</strong><span>Workflow</span></div>
                                                <div class="ps-gpn-sb-search">Rechercher feuille...</div>
                                                <div class="ps-gpn-sb-cat is-blue"><span>📋 Projets</span><em>1</em></div>
                                                <div class="ps-gpn-sb-page">Mon plan</div>
                                                <div class="ps-gpn-sb-cat is-amber"><span>💡 Idées</span><em>0</em></div>
                                                <div class="ps-gpn-sb-cat is-red"><span>📌 Important</span><em>0</em></div>
                                                <div class="ps-gpn-sb-cat is-green"><span>📝 Notes</span><em>0</em></div>
                                            </div>
                                            <div class="ps-gpn-editor-col">
                                                <div class="ps-gpn-tb">
                                                    <div class="ps-gpn-tb-r"><span>B</span><span>I</span><span>U</span><span class="is-w">Tableau</span><span class="is-w">Formes</span><span class="is-g">+ Workflow</span></div>
                                                    <div class="ps-gpn-tb-r"><span class="is-b">Blanche</span><span>Carreaux</span><span>Carnets</span><span class="is-b">Portrait</span><span>Dessiner</span></div>
                                                </div>
                                                <div class="ps-gpn-stage">
                                                    <div class="ps-gpn-sheet"></div>
                                                    <div class="ps-gpn-scroll"><i></i></div>
                                                </div>
                                                <div class="ps-gpn-foot">
                                                    <span>📄 A4 Portrait · 0 mot</span>
                                                    <span class="ps-gpn-zoom">− ━━●━━ + 100%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- VUE EXEMPLE 2 : AGENDA -->
                                    <div class="ps-gp-card ps-gp-view-agenda" data-pv-panel="agenda">
                                        <div class="ps-gp-gcal-side ps-gp-zone" data-gp-zone="agendaCanvas" title="Cliquer pour modifier : Fond Agenda">
                                            <div class="ps-gp-viewbar">
                                                <span>Jour</span><span>Sem.</span><span class="is-act">Mois</span>
                                            </div>
                                            <div class="ps-gp-leftblock ps-gp-zone" data-gp-zone="leftBlock" title="Cliquer pour modifier : Bloc gauche">
                                                <div>
                                                    <div class="ps-gp-lb-head"><span>Déc. 2026</span><span>◀ ▶</span></div>
                                                    <div class="ps-gp-lb-grid">
                                                        <span class="is-dh">L</span><span class="is-dh">M</span><span class="is-dh">M</span><span class="is-dh">J</span><span class="is-dh">V</span><span class="is-dh">S</span><span class="is-dh">D</span>
                                                        ${miniDays.map(d => `<span class="${d.c}">${d.n}</span>`).join('')}
                                                    </div>
                                                </div>
                                                <div class="ps-gp-lb-foot"><span>+ Créneau</span><span class="is-gold">+🏆</span></div>
                                            </div>
                                        </div>

                                        <div class="ps-gp-cal-main ps-gp-zone" data-gp-zone="agendaCanvas" title="Cliquer pour modifier : Fond Agenda">
                                            <div class="ps-gp-wdays">
                                                <span>Lun</span><span>Mar</span><span class="is-act">Mer 9</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
                                            </div>
                                            <div class="ps-gp-cells ps-gp-zone is-zone-active" data-gp-zone="cells" title="Cliquer pour modifier : Cases agenda">
                                                ${gridCells.map(cell => `
                                                    <div class="ps-gp-cell ${cell.c}">
                                                        <span class="ps-gp-cnum">${cell.n}</span>
                                                        ${cell.chip ? `<div class="ps-gp-cchip">${cell.chip}</div>` : ''}
                                                    </div>
                                                `).join('')}
                                            </div>
                                        </div>
                                    </div>

                                    <!-- VUE EXEMPLE 3 : COCKPIT -->
                                    <div class="ps-gp-card ps-gp-view-cockpit" data-pv-panel="cockpit">
                                        <div class="ps-gpc-banner">
                                            <span>1. Planifier</span><span>→</span><span class="is-live">2. Exécuter</span><span>→</span><span>3. Valider</span>
                                        </div>
                                        <div class="ps-gpc-grid ps-gp-zone" data-gp-zone="cockpitCanvas" title="Cliquer pour modifier : Fond Cockpit">
                                            <div class="ps-gpc-pane">
                                                <strong>🎯 PRIORITÉS DU JOUR</strong>
                                                <div class="ps-gpc-row"><span>🏆 Victoire #1</span><em>En cours</em></div>
                                                <div class="ps-gpc-row"><span>⚡ Deep Work 90 min</span><em>09:00</em></div>
                                                <div class="ps-gpc-row"><span>✓ Bilan &amp; Clarté</span><em>18:00</em></div>
                                            </div>
                                            <div class="ps-gpc-pane">
                                                <strong>⏱️ CHRONO DEEP WORK</strong>
                                                <div class="ps-gpc-timer">25:00</div>
                                                <div class="ps-gpc-bar"><i></i></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
}

function mountSettingsGlobalThemeStudio() {
    const studio = document.getElementById('psGlobalThemeStudio');
    const canvas = document.getElementById('psGtsSvCanvas');
    const svWrap = document.getElementById('psGtsSvWrap');
    const cursor = document.getElementById('psGtsSvCursor');
    const hueInp = document.getElementById('psGtsHue');
    const satInp = document.getElementById('psGtsSat');
    const lightInp = document.getElementById('psGtsLight');
    const hueVal = document.getElementById('psGtsHueVal');
    const satVal = document.getElementById('psGtsSatVal');
    const lightVal = document.getElementById('psGtsLightVal');
    const nativeInp = document.getElementById('psGtsNative');
    const hexInp = document.getElementById('psGtsHex');
    const copyBtn = document.getElementById('psGtsCopy');
    const gradChk = document.getElementById('psGtsGrad');
    const weChk = document.getElementById('psGtsWe');
    const rgbChk = document.getElementById('psGtsRgb');
    const linkCanvasChk = document.getElementById('psGtsLinkCanvas');
    const gradWrap = document.getElementById('psGtsGradWrap');
    const weWrap = document.getElementById('psGtsWeWrap');
    const rgbWrap = document.getElementById('psGtsRgbWrap');
    const linkCanvasWrap = document.getElementById('psGtsLinkCanvasWrap');
    const resetZoneBtn = document.getElementById('psGtsResetZone');
    const resetAllBtn = document.getElementById('psGtsResetAll');
    const validateBtn = document.getElementById('psGtsValidate');
    const copyAllBtn = document.getElementById('psGtsCopyAll');
    const activeLabel = document.getElementById('psGtsActiveZoneLabel');
    const shell = document.getElementById('psGpShell');
    if (!studio || !canvas || !hueInp || !satInp || !lightInp || !hexInp || !shell) return;

    const ctx = canvas.getContext('2d');
    const CANVAS_ZONES = ['notesCanvas', 'agendaCanvas', 'cockpitCanvas'];
    const zoneLabels = {
        notesCanvas: 'Fond Notes',
        agendaCanvas: 'Fond Agenda',
        cockpitCanvas: 'Fond Cockpit',
        cells: 'Cases agenda',
        agendaBg: 'Lignes & contour des cases',
        weekdayMotif: 'Motifs jours (Lun–Dim)',
        leftBlock: 'Bloc gauche de l’agenda',
        sidebar: 'Colonne de gauche',
        topNav: 'Catégories du haut',
        frame: 'Contour de l’agenda'
    };
    const zoneDefaults = {
        notesCanvas: { hex: '#0C1018' },
        agendaCanvas: { hex: '#0431C3' },
        cockpitCanvas: { hex: '#0431C3' },
        cells: { hex: '#00010A', useGradient: true, useWeekend: true },
        agendaBg: { hex: '#3D3762', useRgb: false },
        weekdayMotif: { hex: '#000000' },
        leftBlock: { hex: '#00020F', useGradient: false },
        sidebar: { hex: '#000000' },
        topNav: { hex: '#020508', useGradient: true },
        frame: { hex: '#000000', useRgb: true }
    };

    const draft = getSavedGlobalUiTheme();
    let linkCanvas = getSavedLinkCanvasBackgrounds();
    let activeZone = 'notesCanvas';
    let activePreviewView = 'notes';
    let hslState = { h: 226, s: 93, l: 57 };

    function setPreviewView(viewName) {
        if (!viewName) return;
        activePreviewView = viewName;
        studio.querySelectorAll('.ps-gts-pv-btn').forEach(b => {
            b.classList.toggle('is-act', b.getAttribute('data-pv') === viewName);
        });
        shell.querySelectorAll('[data-pv-panel]').forEach(p => {
            p.classList.toggle('is-pv-open', p.getAttribute('data-pv-panel') === viewName);
        });
        shell.querySelectorAll('.ps-gp-tab').forEach(t => {
            const pv = t.getAttribute('data-gp-pv');
            t.classList.toggle('is-act', !!pv && pv === viewName);
        });
    }

    function drawSvCanvas() {
        const w = canvas.width, h = canvas.height;
        ctx.fillStyle = `hsl(${hslState.h}, 100%, 50%)`;
        ctx.fillRect(0, 0, w, h);

        const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
        whiteGrad.addColorStop(0, '#ffffff');
        whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = whiteGrad;
        ctx.fillRect(0, 0, w, h);

        const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
        blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
        blackGrad.addColorStop(1, '#000000');
        ctx.fillStyle = blackGrad;
        ctx.fillRect(0, 0, w, h);
    }

    function renderPreviewFromDraft() {
        const cP = computeAgendaCellPalette(draft.cells.hex, draft.cells.useGradient, draft.cells.useWeekend);
        const lbP = computeAgendaCellPalette(draft.leftBlock.hex, draft.leftBlock.useGradient, false);
        const tnP = computeAgendaCellPalette(draft.topNav.hex, draft.topNav.useGradient, false);

        shell.style.setProperty('--gp-sidebar', draft.sidebar.hex);
        shell.style.setProperty('--gp-topnav', tnP.base);
        shell.style.setProperty('--gp-topnav-img', tnP.baseImg);
        shell.style.setProperty('--gp-topnav-border', tnP.gridBorder);
        shell.style.setProperty('--gp-topnav-act', tnP.selBase);
        shell.style.setProperty('--gp-topnav-text', tnP.numColor);

        shell.style.setProperty('--gp-frame', draft.frame.hex);
        shell.style.setProperty('--gp-frame-border', 'rgba(255, 255, 255, 0.24)');
        const gpFrameEl = shell.querySelector('.ps-gp-frame');
        if (gpFrameEl) {
            gpFrameEl.classList.toggle('is-rgb-wave', !!draft.frame.useRgb);
            gpFrameEl.classList.remove('is-rgb-blue');
        }

        const gpCalMainEl = shell.querySelector('.ps-gp-cal-main');
        const gpGcalSideEl = shell.querySelector('.ps-gp-gcal-side');
        const gpWdaysEl = shell.querySelector('.ps-gp-wdays');
        const gpNotesBodyEl = shell.querySelector('.ps-gpn-body');
        const gpCockpitGridEl = shell.querySelector('.ps-gpc-grid');
        const acvHex = (draft.agendaCanvas && draft.agendaCanvas.hex) || '#0431C3';
        const ncvHex = (draft.notesCanvas && draft.notesCanvas.hex) || acvHex;
        const ccvHex = (draft.cockpitCanvas && draft.cockpitCanvas.hex) || acvHex;
        shell.style.setProperty('--gp-canvas', acvHex);
        shell.style.setProperty('--gp-notes-canvas', ncvHex);
        shell.style.setProperty('--gp-cockpit-canvas', ccvHex);
        if (gpCalMainEl) gpCalMainEl.style.background = acvHex;
        if (gpGcalSideEl) gpGcalSideEl.style.background = acvHex;
        if (gpWdaysEl) gpWdaysEl.style.background = acvHex;
        if (gpNotesBodyEl) gpNotesBodyEl.style.background = ncvHex;
        if (gpCockpitGridEl) gpCockpitGridEl.style.background = ccvHex;

        shell.style.setProperty('--gp-lb', lbP.base);
        shell.style.setProperty('--gp-lb-img', lbP.baseImg);
        shell.style.setProperty('--gp-lb-border', (draft.agendaBg && draft.agendaBg.hex) || lbP.gridBorder);
        shell.style.setProperty('--gp-lb-num', lbP.numColor);

        shell.style.setProperty('--gp-grid-line', (draft.agendaBg && draft.agendaBg.hex) || cP.gridLine);
        shell.style.setProperty('--gp-grid-border', (draft.agendaBg && draft.agendaBg.hex) || cP.gridBorder);
        shell.style.setProperty('--gp-cell', cP.base);
        shell.style.setProperty('--gp-cell-img', cP.baseImg);
        shell.style.setProperty('--gp-cell-we', cP.weBase);
        shell.style.setProperty('--gp-cell-we-img', cP.weImg);
        shell.style.setProperty('--gp-cell-hover', cP.hoverBase);
        shell.style.setProperty('--gp-cell-hover-img', cP.hoverImg);
        shell.style.setProperty('--gp-cell-oth', cP.otherBase);
        shell.style.setProperty('--gp-cell-sel', cP.selBase);
        shell.style.setProperty('--gp-cell-sel-img', cP.selImg);
        shell.style.setProperty('--gp-cell-num', cP.numColor);

        Object.keys(draft).forEach(k => {
            const dot = studio.querySelector(`[data-dot="${k}"]`);
            if (dot) {
                if ((k === 'frame' && draft.frame.useRgb) || (k === 'agendaBg' && draft.agendaBg && draft.agendaBg.useRgb)) {
                    dot.style.background = 'conic-gradient(#ff0040, #ff0088, #9333ea, #2563eb, #00d4ff, #00e676, #00d4ff, #ff0040)';
                } else {
                    dot.style.background = draft[k].hex;
                }
            }
        });
    }

    function syncPickerControls(fromHexInput = false, userChangedColor = false) {
        const hex = acpHslHex(hslState.h, hslState.s, hslState.l);
        draft[activeZone].hex = hex;
        if (userChangedColor && linkCanvas && CANVAS_ZONES.includes(activeZone)) {
            CANVAS_ZONES.forEach(z => { draft[z].hex = hex; });
        }
        if (userChangedColor && activeZone === 'frame' && draft.frame.useRgb) {
            draft.frame.useRgb = false;
            if (rgbChk) rgbChk.checked = false;
        }

        hueInp.value = hslState.h;
        satInp.value = hslState.s;
        lightInp.value = hslState.l;
        if (hueVal) hueVal.textContent = hslState.h + '°';
        if (satVal) satVal.textContent = hslState.s + '%';
        if (lightVal) lightVal.textContent = hslState.l + '%';
        if (nativeInp) nativeInp.value = hex;
        if (!fromHexInput) hexInp.value = hex;

        satInp.style.background = `linear-gradient(90deg, ${acpHslHex(hslState.h, 0, hslState.l)}, ${acpHslHex(hslState.h, 100, hslState.l)})`;
        lightInp.style.background = `linear-gradient(90deg, #000000, ${acpHslHex(hslState.h, hslState.s, 50)}, #ffffff)`;

        drawSvCanvas();
        const hsv = acpHslToHsv(hslState.h, hslState.s, hslState.l);
        if (cursor) {
            cursor.style.left = acpClamp(hsv.s, 0, 100) + '%';
            cursor.style.top = acpClamp(100 - hsv.v, 0, 100) + '%';
        }
        renderPreviewFromDraft();
    }

    function selectZone(zoneId, keepPreview) {
        if (!draft[zoneId]) return;
        activeZone = zoneId;
        if (!keepPreview) {
            if (zoneId === 'notesCanvas') {
                setPreviewView('notes');
            } else if (zoneId === 'cockpitCanvas') {
                setPreviewView('cockpit');
            } else if (zoneId === 'agendaCanvas' || zoneId === 'cells' || zoneId === 'agendaBg' || zoneId === 'weekdayMotif' || zoneId === 'leftBlock') {
                setPreviewView('agenda');
            }
        }
        studio.querySelectorAll('.ps-gts-zone-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-zone') === zoneId);
        });
        shell.querySelectorAll('.ps-gp-zone').forEach(el => {
            el.classList.toggle('is-zone-active', el.getAttribute('data-gp-zone') === zoneId);
        });
        if (activeLabel) {
            const isCanvas = CANVAS_ZONES.includes(zoneId);
            activeLabel.textContent = (isCanvas && linkCanvas)
                ? `${zoneLabels[zoneId]} (lié aux 3 vues)`
                : (zoneLabels[zoneId] || zoneId);
        }

        const hasGrad = (zoneId === 'cells' || zoneId === 'leftBlock' || zoneId === 'topNav');
        const hasWe = (zoneId === 'cells');
        const hasRgb = (zoneId === 'frame' || zoneId === 'agendaBg');
        const hasLinkCanvas = CANVAS_ZONES.includes(zoneId);
        if (gradWrap) {
            gradWrap.style.display = hasGrad ? 'inline-flex' : 'none';
            gradWrap.style.visibility = hasGrad ? 'visible' : 'hidden';
        }
        if (weWrap) {
            weWrap.style.display = hasWe ? 'inline-flex' : 'none';
            weWrap.style.visibility = hasWe ? 'visible' : 'hidden';
        }
        if (rgbWrap) {
            rgbWrap.style.display = hasRgb ? 'inline-flex' : 'none';
            rgbWrap.style.visibility = hasRgb ? 'visible' : 'hidden';
        }
        if (linkCanvasWrap) {
            linkCanvasWrap.style.display = hasLinkCanvas ? 'inline-flex' : 'none';
            linkCanvasWrap.style.visibility = hasLinkCanvas ? 'visible' : 'hidden';
        }
        if (gradChk && hasGrad) gradChk.checked = !!draft[zoneId].useGradient;
        if (weChk && hasWe) weChk.checked = !!draft[zoneId].useWeekend;
        if (rgbChk && hasRgb) rgbChk.checked = !!draft[zoneId].useRgb;
        if (linkCanvasChk && hasLinkCanvas) linkCanvasChk.checked = !!linkCanvas;

        const rgb = acpHexToRgb(draft[zoneId].hex) || [22, 0, 46];
        hslState = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);
        syncPickerControls(false);
    }

    function setCurrentHex(hex, fromHexInput = false) {
        const rgb = acpHexToRgb(hex);
        if (!rgb) return;
        hslState = acpRgbToHsl(rgb[0], rgb[1], rgb[2]);
        syncPickerControls(fromHexInput, true);
    }

    function handleSvPointer(clientX, clientY) {
        const rect = svWrap.getBoundingClientRect();
        const sx = acpClamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1) * 100;
        const vy = (1 - acpClamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1)) * 100;
        hslState = acpHsvToHsl(hslState.h, sx, vy);
        syncPickerControls(false, true);
    }

    studio.querySelectorAll('.ps-gts-pv-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const pv = btn.getAttribute('data-pv');
            setPreviewView(pv);
            if (pv === 'notes') selectZone('notesCanvas', true);
            else if (pv === 'cockpit') selectZone('cockpitCanvas', true);
            else if (pv === 'agenda' && (activeZone === 'notesCanvas' || activeZone === 'cockpitCanvas')) selectZone('agendaCanvas', true);
        });
    });

    shell.querySelectorAll('.ps-gp-tab[data-gp-pv]').forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.stopPropagation();
            const pv = tab.getAttribute('data-gp-pv');
            setPreviewView(pv);
            if (pv === 'notes') selectZone('notesCanvas', true);
            else if (pv === 'cockpit') selectZone('cockpitCanvas', true);
            else if (pv === 'agenda' && (activeZone === 'notesCanvas' || activeZone === 'cockpitCanvas')) selectZone('agendaCanvas', true);
        });
    });

    studio.querySelectorAll('.ps-gts-zone-btn').forEach(btn => {
        btn.addEventListener('click', () => selectZone(btn.getAttribute('data-zone')));
    });

    shell.querySelectorAll('.ps-gp-zone').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectZone(el.getAttribute('data-gp-zone'), true);
        });
    });

    svWrap.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handleSvPointer(e.clientX, e.clientY);
        const onMove = (ev) => handleSvPointer(ev.clientX, ev.clientY);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    });

    hueInp.addEventListener('input', () => { hslState.h = Number(hueInp.value); syncPickerControls(false, true); });
    satInp.addEventListener('input', () => { hslState.s = Number(satInp.value); syncPickerControls(false, true); });
    lightInp.addEventListener('input', () => { hslState.l = Number(lightInp.value); syncPickerControls(false, true); });
    if (nativeInp) nativeInp.addEventListener('input', () => setCurrentHex(nativeInp.value, false));
    hexInp.addEventListener('input', () => {
        let v = hexInp.value.trim();
        if (v && !v.startsWith('#')) v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) setCurrentHex(v, true);
    });
    if (gradChk) gradChk.addEventListener('change', () => {
        if (activeZone === 'cells' || activeZone === 'leftBlock' || activeZone === 'topNav') {
            draft[activeZone].useGradient = !!gradChk.checked;
            renderPreviewFromDraft();
        }
    });
    if (weChk) weChk.addEventListener('change', () => {
        if (activeZone === 'cells') {
            draft.cells.useWeekend = !!weChk.checked;
            renderPreviewFromDraft();
        }
    });
    if (rgbChk) rgbChk.addEventListener('change', () => {
        if (activeZone === 'frame' || activeZone === 'agendaBg') {
            draft[activeZone].useRgb = !!rgbChk.checked;
            renderPreviewFromDraft();
        }
    });
    if (linkCanvasChk) linkCanvasChk.addEventListener('change', () => {
        linkCanvas = !!linkCanvasChk.checked;
        if (linkCanvas && CANVAS_ZONES.includes(activeZone)) {
            const hex = draft[activeZone].hex;
            CANVAS_ZONES.forEach(z => { draft[z].hex = hex; });
        }
        if (activeLabel && CANVAS_ZONES.includes(activeZone)) {
            activeLabel.textContent = linkCanvas
                ? `${zoneLabels[activeZone]} (lié aux 3 vues)`
                : zoneLabels[activeZone];
        }
        renderPreviewFromDraft();
    });

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const hex = draft[activeZone].hex;
            const done = () => {
                copyBtn.textContent = 'Copié ✓';
                copyBtn.classList.add('is-copied');
                setTimeout(() => {
                    copyBtn.textContent = 'Copier';
                    copyBtn.classList.remove('is-copied');
                }, 1400);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(hex).then(done).catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = hex;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (e) { }
                    ta.remove();
                    done();
                });
            } else {
                const ta = document.createElement('textarea');
                ta.value = hex;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) { }
                ta.remove();
                done();
            }
        });
    }

    function persistAndApplyDraft(toastMsg, toastType) {
        if (!appData.settings) appData.settings = {};
        appData.settings.agendaCellTheme = { ...draft.cells };
        appData.settings.agendaBgTheme = { ...draft.agendaBg };
        appData.settings.agendaCanvasTheme = { ...draft.agendaCanvas };
        appData.settings.notesCanvasTheme = { ...draft.notesCanvas };
        appData.settings.cockpitCanvasTheme = { ...draft.cockpitCanvas };
        appData.settings.linkCanvasBackgrounds = !!linkCanvas;
        appData.settings.weekdayMotifTheme = { ...draft.weekdayMotif };
        appData.settings.agendaLeftBlockTheme = { ...draft.leftBlock };
        appData.settings.sidebarBgTheme = { ...draft.sidebar };
        appData.settings.topNavBgTheme = { ...draft.topNav };
        appData.settings.agendaFrameTheme = { ...draft.frame };
        applyAllUiThemes();
        saveToStorage(true);
        if (typeof showToast === 'function') showToast(toastMsg, toastType);
    }

    if (resetZoneBtn) {
        resetZoneBtn.addEventListener('click', () => {
            if (linkCanvas && CANVAS_ZONES.includes(activeZone)) {
                CANVAS_ZONES.forEach(z => { draft[z] = { ...zoneDefaults[z] }; });
            } else {
                draft[activeZone] = { ...zoneDefaults[activeZone] };
            }
            selectZone(activeZone, true);
            persistAndApplyDraft(`↺ ${zoneLabels[activeZone]} réinitialisé (${draft[activeZone].hex})`, 'info');
        });
    }

    if (resetAllBtn) {
        resetAllBtn.addEventListener('click', () => {
            Object.keys(zoneDefaults).forEach(k => { draft[k] = { ...zoneDefaults[k] }; });
            selectZone(activeZone, true);
            persistAndApplyDraft('↺ Toutes les couleurs ont été réinitialisées', 'info');
        });
    }

    if (validateBtn) {
        validateBtn.addEventListener('click', () => {
            persistAndApplyDraft('✓ Toutes les couleurs ont été validées et appliquées', 'success');
        });
    }

    if (copyAllBtn) {
        copyAllBtn.addEventListener('click', () => {
            const lines = [
                `Cases agenda : ${draft.cells.hex}${draft.cells.useGradient ? ' (dégradé)' : ' (uni)'}${draft.cells.useWeekend ? ' + week-end' : ''}`,
                `Lignes & contour des cases : ${draft.agendaBg.hex}`,
                `Fond Notes : ${draft.notesCanvas.hex}`,
                `Fond Agenda : ${draft.agendaCanvas.hex}`,
                `Fond Cockpit : ${draft.cockpitCanvas.hex}`,
                `Motifs jours : ${draft.weekdayMotif.hex}`,
                `Bloc gauche de l'agenda : ${draft.leftBlock.hex}${draft.leftBlock.useGradient ? ' (dégradé)' : ' (uni)'}`,
                `Colonne de gauche : ${draft.sidebar.hex}`,
                `Catégories du haut : ${draft.topNav.hex}${draft.topNav.useGradient ? ' (dégradé)' : ' (uni)'}`,
                `Contour de l'agenda : ${draft.frame.hex}${draft.frame.useRgb ? ' (RGB clavier)' : ''}`
            ];
            const payload = lines.join('\n');
            const done = () => {
                copyAllBtn.textContent = '✓ Toutes les couleurs copiées';
                copyAllBtn.classList.add('is-copied');
                if (typeof showToast === 'function') showToast('📋 Toutes les couleurs copiées', 'success');
                setTimeout(() => {
                    copyAllBtn.textContent = '📋 Copier toutes les couleurs';
                    copyAllBtn.classList.remove('is-copied');
                }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(payload).then(done).catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = payload;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (e) { }
                    ta.remove();
                    done();
                });
            } else {
                const ta = document.createElement('textarea');
                ta.value = payload;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) { }
                ta.remove();
                done();
            }
        });
    }

    setPreviewView('notes');
    selectZone('notesCanvas', true);
}

