// ==========================================================================
// MODULE 12 — PARAMÈTRES, CONFIDENTIALITÉ 100 % LOCALE, CLÉ USB & VAGUE
// - Transparence totale : zéro cloud, zéro serveur, stockage localStorage pur
// - Export JSON téléchargeable (.json pour clé USB) + copie presse-papiers
// - Import JSON depuis fichier (.json) ou collage direct (compatible PC USB)
// - Calibrateur physique temps réel de la vague au pouce + 3 préréglages
// - Bac à sable tactile interactif intégré pour tester la courbe de vague
// - Palette stricte : #080808 / #111111 / #F5F5F5 / #777777
// ==========================================================================
(function (global) {
  'use strict';

  const WAVE_PRESETS = {
    subtle: {
      label: 'Précision',
      waveRadius: 84,
      pullStrength: 24,
      pushStrength: 12,
      maxScale: 1.18,
      arcRadius: 68,
      springStiffness: 0.28,
      springDamping: 0.76
    },
    balanced: {
      label: 'Référence',
      waveRadius: 96,
      pullStrength: 34,
      pushStrength: 18,
      maxScale: 1.24,
      arcRadius: 74,
      springStiffness: 0.24,
      springDamping: 0.72
    },
    magnetic: {
      label: 'Magnétique',
      waveRadius: 118,
      pullStrength: 44,
      pushStrength: 24,
      maxScale: 1.32,
      arcRadius: 84,
      springStiffness: 0.22,
      springDamping: 0.68
    }
  };

  const SLIDER_SPECS = [
    { key: 'waveRadius',      label: 'Rayon de la vague',      min: 60,   max: 150, step: 2,    unit: 'px' },
    { key: 'pullStrength',    label: 'Attraction magnétique',  min: 12,   max: 56,  step: 2,    unit: 'px' },
    { key: 'pushStrength',    label: 'Écartement / Répulsion', min: 4,    max: 34,  step: 1,    unit: 'px' },
    { key: 'maxScale',        label: 'Effet loupe maximal',    min: 1.08, max: 1.42, step: 0.02, unit: '×' },
    { key: 'arcRadius',       label: 'Rayon de l’arc pouce',   min: 54,   max: 100, step: 2,    unit: 'px' },
    { key: 'springStiffness', label: 'Réactivité du ressort',  min: 0.14, max: 0.40, step: 0.02, unit: '' },
    { key: 'springDamping',   label: 'Amortissement fluide',   min: 0.56, max: 0.88, step: 0.02, unit: '' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} o`;
    return `${(bytes / 1024).toFixed(1)} Ko`;
  }

  function createSettingsModule(app) {
    const state = {
      tab: 'usb', // 'usb' | 'wave' | 'system'
      sandboxActive: false,
      sandboxFingerY: 110,
      sandboxFocusIdx: 4
    };

    function downloadUsbBackup() {
      try {
        const json = app.store.exportBackupJson();
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `my-reality-mobile-backup-${app.store.todayIso()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        app.toast('Fichier JSON téléchargé · copiez-le sur votre clé USB');
      } catch (e) {
        app.toast('Échec du téléchargement · utilisez Copier JSON');
      }
    }

    function copyUsbBackup() {
      const json = app.store.exportBackupJson();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json)
          .then(() => app.toast('Sauvegarde JSON copiée dans le presse-papiers'))
          .catch(() => app.toast('Copie bloquée par le navigateur'));
      } else {
        app.toast('Presse-papiers indisponible');
      }
    }

    function openPasteImportSheet() {
      const bodyHtml = `
        <p class="mros-pr-tpl-intro">Collez le contenu d’une sauvegarde <strong>My Reality Mobile (.json)</strong> ou d’une sauvegarde <strong>Agenda PC USB</strong>. Toutes vos données seront restaurées localement instantanément.</p>
        <div class="mros-field">
          <label class="mros-field-label" for="stPasteJson">Données JSON complètes</label>
          <textarea id="stPasteJson" class="mros-textarea mros-st-json-area" placeholder='{"format":"MY_REALITY_MOBILE_OS_BACKUP_V1",...}'></textarea>
        </div>
      `;
      app.openSheet('Coller une sauvegarde JSON', bodyHtml, `
        <button type="button" id="stDoImportBtn" class="mros-btn mros-btn-primary">Restaurer tout</button>
      `, () => {
        const btn = document.getElementById('stDoImportBtn');
        if (btn) {
          btn.addEventListener('click', () => {
            const raw = (document.getElementById('stPasteJson').value || '').trim();
            if (!raw) { app.toast('Collez un contenu JSON valide'); return; }
            try {
              app.store.importBackupJson(raw);
              if (app.launcher) {
                app.launcher.applyWaveConfig(app.store.getWaveConfig());
                app.launcher.refreshLiveBadges();
              }
              app.closeSheet();
              app.toast('Données intégralement restaurées');
              app.rerenderActiveModule();
            } catch (err) {
              app.toast('JSON invalide : vérifiez le texte collé');
            }
          });
        }
      });
    }

    function openResetConfirmSheet() {
      const bodyHtml = `
        <p class="mros-pr-tpl-intro">Cette action efface toutes vos modifications locales et restaure les données de démonstration initiales. Pensez à télécharger votre fichier JSON USB avant.</p>
      `;
      app.openSheet('Réinitialiser le stockage local', bodyHtml, `
        <button type="button" id="stCancelReset" class="mros-btn mros-btn-ghost">Annuler</button>
        <button type="button" id="stConfirmReset" class="mros-btn mros-btn-danger">Tout réinitialiser</button>
      `, () => {
        const cancelBtn = document.getElementById('stCancelReset');
        if (cancelBtn) cancelBtn.addEventListener('click', () => app.closeSheet());
        const okBtn = document.getElementById('stConfirmReset');
        if (okBtn) {
          okBtn.addEventListener('click', () => {
            app.store.resetAllData();
            if (app.launcher) {
              app.launcher.applyWaveConfig(app.store.getWaveConfig());
              app.launcher.refreshLiveBadges();
            }
            app.closeSheet();
            app.toast('Base locale réinitialisée');
            app.rerenderActiveModule();
          });
        }
      });
    }

    function renderSandboxPreview(canvasEl) {
      if (!canvasEl || !global.MrosThumbWave || !global.MrosThumbWave.computeFixedVerticalWave) return;
      const cfg = app.store.getWaveConfig();
      const ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const w = canvasEl.clientWidth || 320;
      const h = canvasEl.clientHeight || 220;
      if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
        canvasEl.width = Math.round(w * dpr);
        canvasEl.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#040406';
      ctx.fillRect(0, 0, w, h);

      const items = ['Agenda', 'Cockpit', 'Projets', 'Notes', 'Dév. Pro', 'To-Do', 'Analytics', 'Paramètres'];
      const pad = 18;
      const pitch = (h - pad * 2) / Math.max(1, items.length - 1);
      const fingerY = Math.max(pad, Math.min(h - pad, state.sandboxFingerY));
      const norm = (fingerY - pad) / Math.max(1, h - pad * 2);
      const focusIdx = Math.max(0, Math.min(items.length - 1, Math.round(norm * (items.length - 1))));
      state.sandboxFocusIdx = focusIdx;

      // 1) Catégories à gauche STRICTEMENT FIXES (aucun décalage X/Y pendant le glissement)
      for (let i = 0; i < items.length; i++) {
        const y = pad + i * pitch;
        const isFocus = state.sandboxActive && i === focusIdx;
        ctx.save();
        ctx.globalAlpha = state.sandboxActive ? (isFocus ? 1 : 0.45) : 0.88;
        ctx.fillStyle = isFocus ? '#F6E2B8' : '#C8B084';
        ctx.beginPath();
        ctx.arc(16, y, isFocus ? 3.4 : 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `${isFocus ? 700 : 500} 11px Inter, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isFocus ? '#FFFFFF' : '#C8CCD4';
        ctx.fillText(`0${i + 1}  ${items[i]}`, 28, y);
        ctx.restore();
      }

      // 2) Vague verticale verrouillée sur l'axe X fixe à droite (zéro dérive gauche/droite)
      const fixedAnchorX = w - 16;
      const nodes = [];
      for (let i = 0; i < items.length; i++) {
        const y = pad + i * pitch;
        nodes.push({ baseY: y, isMajor: true, idx: i });
        if (i < items.length - 1) {
          nodes.push({ baseY: y + pitch * 0.5, isMajor: false, idx: -1 });
        }
      }
      const previewCfg = Object.assign({}, cfg, {
        waveRadius: cfg.waveRadius * 0.72,
        arcRadius: cfg.arcRadius * 0.62
      });
      const geom = global.MrosThumbWave.computeFixedVerticalWave(
        nodes,
        fixedAnchorX,
        fingerY,
        state.sandboxActive ? 1 : 0,
        previewCfg
      );

      for (let j = 0; j < nodes.length; j++) {
        const n = nodes[j];
        const pt = geom.points[j];
        ctx.save();
        ctx.globalAlpha = state.sandboxActive ? Math.max(0.22, pt.opacity) : 0.35;
        ctx.fillStyle = n.isMajor && n.idx === focusIdx ? '#FFFFFF' : '#E5E7EB';
        ctx.font = n.isMajor ? '700 8px "JetBrains Mono", monospace' : '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.isMajor ? `0${n.idx + 1}` : '·', pt.x, pt.y);
        ctx.restore();
      }

      if (state.sandboxActive) {
        const mx = Math.max(120, geom.crestX - 24);
        ctx.fillStyle = 'rgba(245, 243, 238, 0.94)';
        ctx.beginPath();
        ctx.arc(mx, fingerY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#080808';
        ctx.font = '700 9px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${focusIdx + 1}`, mx, fingerY);
      }

      ctx.restore();
    }

    function renderUsbTab() {
      const data = app.store.getData();
      const bytes = app.store.getStorageUsageBytes();

      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-privacy-card">
              <div class="mros-st-priv-head">
                <span class="mros-st-lock-ico">${global.MrosIcons.get('lock')}</span>
                <div>
                  <strong>Confidentialité 100 % Locale</strong>
                  <span>Zéro cloud · Zéro compte · Zéro serveur externe</span>
                </div>
              </div>
              <p class="mros-st-priv-txt">
                L’intégralité de votre système <strong>My Reality Mobile OS</strong> est enregistrée uniquement dans la mémoire interne de cet appareil (<code>${esc(app.store.STORAGE_KEY)}</code> · <strong>${formatBytes(bytes)}</strong>).
              </p>
              <div class="mros-st-counts">
                <span>${data.events.length} créneaux</span>
                <span>${data.generalTodos.filter(t => !t.trashed).length} tâches</span>
                <span>${data.projects.length} projets</span>
                <span>${data.notes.length} notes</span>
                <span>${data.habits.length} habitudes</span>
                <span>${data.expenses.length} dépenses</span>
              </div>
            </div>
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-usb-card">
              <div class="mros-section-label">
                <span>SAUVEGARDE & CLÉ USB / TRANSFERT PC</span>
                <span>JSON Portable</span>
              </div>
              <p class="mros-st-priv-txt">
                Téléchargez votre fichier <code>.json</code> et placez-le sur une clé USB. Sur un autre téléphone ou ordinateur, importez ce fichier pour retrouver 100 % de vos données.
              </p>
              <div class="mros-st-btn-grid">
                <button type="button" id="stDownloadBtn" class="mros-btn mros-btn-primary">
                  ${global.MrosIcons.get('download')}<span>Télécharger JSON</span>
                </button>
                <button type="button" id="stCopyJsonBtn" class="mros-btn mros-btn-ghost">
                  <span>Copier JSON</span>
                </button>
              </div>
              <div class="mros-divider"></div>
              <div class="mros-st-btn-grid">
                <label class="mros-btn mros-btn-ghost mros-st-file-lbl" for="stImportFile">
                  ${global.MrosIcons.get('upload')}<span>Importer fichier</span>
                  <input id="stImportFile" type="file" accept=".json,application/json" hidden>
                </label>
                <button type="button" id="stPasteImportBtn" class="mros-btn mros-btn-ghost">
                  <span>Coller JSON</span>
                </button>
              </div>
              <ol class="mros-st-steps">
                <li>Touchez <strong>Télécharger JSON</strong> pour exporter la base complète.</li>
                <li>Copiez le fichier <code>my-reality-mobile-backup-*.json</code> sur votre clé USB.</li>
                <li>Sur un nouvel appareil, ouvrez <strong>Paramètres → Importer fichier</strong> (compatible PC & Mobile).</li>
              </ol>
            </div>
          </div>
        </div>
      `;
    }

    function renderWaveTab() {
      const cfg = app.store.getWaveConfig();
      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-sandbox-card">
              <div class="mros-section-label">
                <span>TEST EN DIRECT DE LA VAGUE AU POUCE</span>
                <span id="stSandboxStatus">Glissez ici</span>
              </div>
              <canvas id="stWaveSandbox" class="mros-st-sandbox-canvas"></canvas>
              <div class="mros-st-preset-row">
                ${Object.keys(WAVE_PRESETS).map(k => `
                  <button type="button" class="mros-chip" data-st-preset="${k}">${WAVE_PRESETS[k].label}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-sliders-card">
              <div class="mros-section-label">
                <span>PHYSIQUE DU MAGNÉTISME (60/120 FPS)</span>
                <span>Temps réel</span>
              </div>
              <div class="mros-st-slider-list">
                ${SLIDER_SPECS.map(sp => {
                  const val = Number(cfg[sp.key]);
                  const disp = sp.step < 1 ? val.toFixed(2) : Math.round(val);
                  return `
                    <div class="mros-st-slider-row">
                      <div class="mros-st-slider-head">
                        <span>${esc(sp.label)}</span>
                        <strong data-st-val="${sp.key}">${disp}${sp.unit}</strong>
                      </div>
                      <input type="range" class="mros-range" data-st-cfg="${sp.key}" min="${sp.min}" max="${sp.max}" step="${sp.step}" value="${val}">
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="mros-divider"></div>
              <label class="mros-toggle-line">
                <input id="stHapticsChk" type="checkbox" ${cfg.hapticsEnabled ? 'checked' : ''}>
                <span>Retour haptique subtil au passage d’une application (Android)</span>
              </label>
            </div>
          </div>
        </div>
      `;
    }

    function renderSystemTab() {
      const data = app.store.getData();
      return `
        <div class="pc-grid-2 dp-pc-grid">
          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-sys-card">
              <div class="mros-section-label">
                <span>IDENTITÉ DU SYSTÈME</span>
                <span>Local</span>
              </div>
              <div class="mros-field">
                <label class="mros-field-label" for="stUserName">Nom affiché du système</label>
                <input id="stUserName" class="mros-input" type="text" value="${esc(data.settings.userName || 'My Reality')}">
              </div>
              <button type="button" id="stSaveSysBtn" class="mros-btn mros-btn-primary" style="margin-top:12px;width:100%;">Enregistrer les préférences</button>
            </div>

            <div class="mros-card mros-st-danger-card">
              <div class="mros-section-label">
                <span>ZONE DE RÉINITIALISATION</span>
                <span>Action locale</span>
              </div>
              <p class="mros-st-priv-txt">Restaure les exemples initiaux et efface la base locale actuelle de cet appareil.</p>
              <button type="button" id="stOpenResetBtn" class="mros-btn mros-btn-danger" style="width:100%;">Réinitialiser toutes les données locales</button>
            </div>
          </div>

          <div class="dp-pc-col-scroll">
            <div class="mros-card mros-st-sys-card">
              <div class="mros-section-label">
                <span>ARCHITECTURE VISUELLE</span>
                <span>Paysage Plein Écran v5</span>
              </div>
              <div class="mros-st-spec-list">
                <div><span>Accueil Tactile</span><code>Portrait Obsidienne #080808</code></div>
                <div><span>Catégories Ouvertes</span><code>Paysage PC Plein Écran (0.5s)</code></div>
                <div><span>Tiroirs Haut→Bas</span><code>To-Do Générale & Cockpit (0.5s)</code></div>
                <div><span>Sélection tactile</span><code>Au relâchement uniquement</code></div>
                <div><span>Moteur d’animation</span><code>rAF + translate3d GPU</code></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function topActionsHtml() {
      return '';
    }

    const ST_NAV = [
      { id: 'usb',    label: 'Local & USB',  icon: '🔐' },
      { id: 'wave',   label: 'Vague Pouce',  icon: '🌊' },
      { id: 'system', label: 'Système OS',   icon: '⚙️' }
    ];

    function render() {
      return `
        <div class="pc-shell st-pc-shell">
          <aside class="pc-sidebar">
            <div class="pc-sb-kicker">PARAMÈTRES</div>
            ${ST_NAV.map(it => `
              <button type="button" class="pc-sb-btn ${state.tab === it.id ? 'is-active' : ''}" data-st-tab="${it.id}">
                <span class="pc-sb-ico">${it.icon}</span>
                <span>${it.label}</span>
              </button>
            `).join('')}
          </aside>
          <section class="pc-main st-pc-main">
            ${state.tab === 'usb' ? renderUsbTab() : ''}
            ${state.tab === 'wave' ? renderWaveTab() : ''}
            ${state.tab === 'system' ? renderSystemTab() : ''}
          </section>
        </div>
      `;
    }

    function bind(bodyEl) {
      bodyEl.querySelectorAll('[data-st-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.tab = btn.getAttribute('data-st-tab') || 'usb';
          app.rerenderActiveModule();
        });
      });

      const dlBtn = bodyEl.querySelector('#stDownloadBtn');
      if (dlBtn) dlBtn.addEventListener('click', downloadUsbBackup);

      const copyBtn = bodyEl.querySelector('#stCopyJsonBtn');
      if (copyBtn) copyBtn.addEventListener('click', copyUsbBackup);

      const pasteBtn = bodyEl.querySelector('#stPasteImportBtn');
      if (pasteBtn) pasteBtn.addEventListener('click', openPasteImportSheet);

      const fileInp = bodyEl.querySelector('#stImportFile');
      if (fileInp) {
        fileInp.addEventListener('change', e => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              app.store.importBackupJson(String(reader.result || ''));
              if (app.launcher) {
                app.launcher.applyWaveConfig(app.store.getWaveConfig());
                app.launcher.refreshLiveBadges();
              }
              app.toast(`Sauvegarde « ${file.name} » restaurée`);
              app.rerenderActiveModule();
            } catch (err) {
              app.toast('Fichier JSON incompatible ou corrompu');
            }
          };
          reader.readAsText(file);
        });
      }

      // Onglet Vague au Pouce : bac à sable tactile + sliders temps réel
      const sandboxCanvas = bodyEl.querySelector('#stWaveSandbox');
      const sandboxStatus = bodyEl.querySelector('#stSandboxStatus');
      if (sandboxCanvas) {
        renderSandboxPreview(sandboxCanvas);
        const onMove = clientY => {
          const rect = sandboxCanvas.getBoundingClientRect();
          state.sandboxFingerY = Math.max(12, Math.min(rect.height - 12, clientY - rect.top));
          renderSandboxPreview(sandboxCanvas);
          if (sandboxStatus) sandboxStatus.textContent = state.sandboxActive ? 'Glissement actif' : 'Relâché';
        };
        sandboxCanvas.addEventListener('pointerdown', e => {
          e.preventDefault();
          try { sandboxCanvas.setPointerCapture(e.pointerId); } catch (err) { }
          state.sandboxActive = true;
          onMove(e.clientY);
        });
        sandboxCanvas.addEventListener('pointermove', e => {
          if (!state.sandboxActive) return;
          e.preventDefault();
          onMove(e.clientY);
        });
        const endSandbox = () => {
          if (!state.sandboxActive) return;
          state.sandboxActive = false;
          renderSandboxPreview(sandboxCanvas);
          if (sandboxStatus) sandboxStatus.textContent = 'Sélectionné au relâchement';
        };
        sandboxCanvas.addEventListener('pointerup', endSandbox);
        sandboxCanvas.addEventListener('pointercancel', endSandbox);
      }

      bodyEl.querySelectorAll('[data-st-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-st-preset');
          const p = WAVE_PRESETS[key];
          if (!p) return;
          const next = app.store.updateWaveConfig({
            waveRadius: p.waveRadius,
            pullStrength: p.pullStrength,
            pushStrength: p.pushStrength,
            maxScale: p.maxScale,
            arcRadius: p.arcRadius,
            springStiffness: p.springStiffness,
            springDamping: p.springDamping
          });
          if (app.launcher) app.launcher.applyWaveConfig(next);
          app.toast(`Profil tactile « ${p.label} » appliqué`);
          app.rerenderActiveModule();
        });
      });

      bodyEl.querySelectorAll('[data-st-cfg]').forEach(rng => {
        rng.addEventListener('input', e => {
          const key = rng.getAttribute('data-st-cfg');
          const val = Number(e.target.value);
          const spec = SLIDER_SPECS.find(s => s.key === key);
          const out = bodyEl.querySelector(`[data-st-val="${key}"]`);
          if (out && spec) {
            out.textContent = `${spec.step < 1 ? val.toFixed(2) : Math.round(val)}${spec.unit}`;
          }
          const next = app.store.updateWaveConfig({ [key]: val });
          if (app.launcher) app.launcher.applyWaveConfig(next);
          if (sandboxCanvas) renderSandboxPreview(sandboxCanvas);
        });
      });

      const hapticsChk = bodyEl.querySelector('#stHapticsChk');
      if (hapticsChk) {
        hapticsChk.addEventListener('change', () => {
          const next = app.store.updateWaveConfig({ hapticsEnabled: !!hapticsChk.checked });
          if (app.launcher) app.launcher.applyWaveConfig(next);
          app.toast(hapticsChk.checked ? 'Haptique activée' : 'Haptique désactivée');
        });
      }

      // Onglet Système
      const saveSysBtn = bodyEl.querySelector('#stSaveSysBtn');
      if (saveSysBtn) {
        saveSysBtn.addEventListener('click', () => {
          const data = app.store.getData();
          const name = (document.getElementById('stUserName').value || '').trim();
          data.settings.userName = name || 'My Reality';
          app.store.save('settings_system');
          app.toast('Préférences enregistrées');
        });
      }

      const resetBtn = bodyEl.querySelector('#stOpenResetBtn');
      if (resetBtn) resetBtn.addEventListener('click', openResetConfirmSheet);
    }

    return {
      setSubPage: id => {
        if (['usb', 'wave', 'system'].includes(id)) state.tab = id;
      },
      topActionsHtml,
      render,
      bind
    };
  }

  global.MrosModSettings = {
    create: createSettingsModule,
    WAVE_PRESETS
  };
})(window);
