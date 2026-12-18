/* ==========================================================================
   MY REALITY — INSTALLEUR WINDOWS (.EXE), SPLASH SCREEN & AUTH FIREBASE
   Base de données : Firebase (agenda-pro-ba8d2) + Mode Invité Local
   ========================================================================== */
(function () {
    'use strict';

    const STORAGE_SETUP_DONE_KEY = 'mr_exe_setup_completed_v1';
    const STORAGE_PROFILE_KEY = 'mr_user_profile_v1';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyA1nYcv2VTysbBYfHZwNEuR2APV2FN9iis",
        authDomain: "agenda-pro-ba8d2.firebaseapp.com",
        projectId: "agenda-pro-ba8d2",
        storageBucket: "agenda-pro-ba8d2.firebasestorage.app",
        messagingSenderId: "771850878823",
        appId: "1:771850878823:web:7b66b0297cef43293eb9c2"
    };

    const AVATAR_COLORS = [
        '#1d4ed8', '#0f766e', '#4338ca', '#047857',
        '#b45309', '#991b1b', '#6d28d9', '#1e293b'
    ];

    let fbSdk = null;
    let fbInitPromise = null;

    let wizardState = {
        isSimulation: false,
        step: 'download', // 'download' | 'welcome' | 'options' | 'installing' | 'account'
        dlPct: 0,
        dlTimer: null,
        instPct: 0,
        instTimer: null,
        instStepText: 'Préparation de l\'installation...',
        instLogs: [],
        acceptTerms: false,
        desktopShortcut: true,
        pinTaskbar: true,
        installPath: 'C:\\Program Files\\MyReality\\Agenda\\',
        folderPickerOpen: false,
        accountMode: 'firebase', // 'firebase' | 'guest'
        firebaseAction: 'register', // 'register' | 'login'
        displayName: '',
        pseudo: '',
        roleTitle: '',
        email: '',
        password: '',
        avatarColor: AVATAR_COLORS[0],
        avatarDataUrl: '',
        busy: false,
        statusMsg: '',
        statusKind: ''
    };

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function computeInitials(name, pseudo) {
        const src = String(name || pseudo || 'MR').trim().replace(/^@/, '');
        if (!src) return 'MR';
        const parts = src.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return src.slice(0, 2).toUpperCase();
    }

    function normalizePseudo(raw, fallbackName) {
        let base = String(raw || '').trim().replace(/^@+/, '');
        if (!base && fallbackName) {
            base = String(fallbackName).trim().toLowerCase().replace(/[^a-z0-9_.-]+/g, '_').replace(/^_+|_+$/g, '');
        }
        if (!base) base = 'utilisateur';
        return '@' + base;
    }

    function loadSavedProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') return parsed;
            }
        } catch (e) { }
        const fallbackName = (window.appData && window.appData.profile && window.appData.profile.name)
            ? window.appData.profile.name
            : '';
        return {
            uid: null,
            mode: 'guest',
            displayName: fallbackName || 'Utilisateur',
            pseudo: normalizePseudo('', fallbackName || 'utilisateur'),
            roleTitle: 'Espace Personnel & Professionnel',
            email: '',
            avatarColor: AVATAR_COLORS[0],
            avatarDataUrl: '',
            installPath: 'C:\\Program Files\\MyReality\\Agenda\\',
            desktopShortcut: true,
            pinTaskbar: true,
            createdAt: new Date().toISOString()
        };
    }

    function saveProfileData(profile) {
        const cleanName = String(profile.displayName || 'Utilisateur').trim() || 'Utilisateur';
        const cleanPseudo = normalizePseudo(profile.pseudo, cleanName);
        const merged = Object.assign({}, loadSavedProfile(), profile, {
            displayName: cleanName,
            pseudo: cleanPseudo,
            updatedAt: new Date().toISOString()
        });
        try {
            localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(merged));
        } catch (e) { }

        if (window.appData) {
            if (!window.appData.profile) window.appData.profile = {};
            window.appData.profile.name = merged.displayName;
            window.appData.profile.pseudo = merged.pseudo;
            if (merged.roleTitle) {
                window.appData.profile.roleTitle = merged.roleTitle;
            }
            if (typeof window.saveToStorage === 'function') {
                try { window.saveToStorage(true); } catch (e) { }
            }
        }
        applyProfileToAgendaUI(merged);
        return merged;
    }

    async function ensureFirebase() {
        if (fbSdk) return fbSdk;
        if (fbInitPromise) return fbInitPromise;
        fbInitPromise = (async () => {
            try {
                const [appMod, authMod, fsMod] = await Promise.all([
                    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
                    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
                    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
                ]);
                const existingApps = appMod.getApps ? appMod.getApps() : [];
                const app = existingApps.length
                    ? existingApps[0]
                    : appMod.initializeApp(FIREBASE_CONFIG);
                const auth = authMod.getAuth(app);
                let db = null;
                try {
                    db = fsMod.getFirestore(app);
                } catch (e) { }

                fbSdk = { app, auth, db, authMod, fsMod };

                authMod.onAuthStateChanged(auth, (user) => {
                    if (user) {
                        const current = loadSavedProfile();
                        const dName = user.displayName || current.displayName || (user.email ? user.email.split('@')[0] : 'Utilisateur');
                        saveProfileData({
                            uid: user.uid,
                            mode: 'firebase',
                            displayName: dName,
                            pseudo: current.pseudo && current.pseudo !== '@utilisateur' ? current.pseudo : normalizePseudo('', dName),
                            email: user.email || current.email || ''
                        });
                    }
                });
                return fbSdk;
            } catch (err) {
                fbInitPromise = null;
                throw err;
            }
        })();
        return fbInitPromise;
    }

    function translateFirebaseError(err) {
        const code = (err && err.code) ? String(err.code) : '';
        if (code === 'auth/email-already-in-use') {
            return 'Cette adresse e-mail est déjà utilisée. Passez sur l\'onglet « Se connecter ».';
        }
        if (code === 'auth/invalid-email') {
            return 'Le format de l\'adresse e-mail n\'est pas valide.';
        }
        if (code === 'auth/weak-password') {
            return 'Le mot de passe doit comporter au moins 6 caractères.';
        }
        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
            return 'Identifiants incorrects. Vérifiez votre adresse e-mail et votre mot de passe.';
        }
        if (code === 'auth/operation-not-allowed') {
            return 'Le fournisseur E-mail / Mot de passe n\'est pas encore activé dans la console Firebase.';
        }
        if (code === 'auth/network-request-failed') {
            return 'Connexion réseau indisponible. Vérifiez Internet ou continuez en mode Invité.';
        }
        if (code === 'auth/too-many-requests') {
            return 'Trop de tentatives consécutives. Veuillez patienter quelques instants.';
        }
        return 'Impossible de joindre le service d\'authentification (' + (code || 'erreur réseau') + '). Vous pouvez continuer en mode Invité.';
    }

    async function syncProfileToFirestore(uid, profileObj) {
        try {
            const sdk = await ensureFirebase();
            if (!sdk || !sdk.db || !uid) return;
            const ref = sdk.fsMod.doc(sdk.db, 'users', uid);
            await sdk.fsMod.setDoc(ref, {
                displayName: profileObj.displayName,
                pseudo: profileObj.pseudo,
                roleTitle: profileObj.roleTitle || '',
                email: profileObj.email || '',
                avatarColor: profileObj.avatarColor || AVATAR_COLORS[0],
                updatedAt: new Date().toISOString()
            }, { merge: true });
        } catch (e) {
            // Firestore peut être en mode règles restreintes ; l'authentification reste valide.
        }
    }

    async function loadProfileFromFirestore(uid) {
        try {
            const sdk = await ensureFirebase();
            if (!sdk || !sdk.db || !uid) return null;
            const ref = sdk.fsMod.doc(sdk.db, 'users', uid);
            const snap = await sdk.fsMod.getDoc(ref);
            if (snap && snap.exists()) return snap.data();
        } catch (e) { }
        return null;
    }

    function applyProfileToAgendaUI(profile) {
        const p = profile || loadSavedProfile();
        const btn = document.getElementById('btnProfile');
        if (btn) {
            btn.onclick = function (ev) {
                if (ev) ev.stopPropagation();
                openUserProfileModal();
            };
            btn.title = p.displayName + ' (' + p.pseudo + ') — ' + (p.mode === 'firebase' ? 'Compte synchronisé' : 'Session locale invité');

            const avatarCircle = btn.querySelector('.profile-avatar-circle');
            if (avatarCircle) {
                avatarCircle.classList.add('has-custom-avatar');
                avatarCircle.style.background = p.avatarColor || AVATAR_COLORS[0];
                if (p.avatarDataUrl) {
                    avatarCircle.innerHTML = '<img src="' + esc(p.avatarDataUrl) + '" alt="' + esc(p.displayName) + '">';
                } else {
                    avatarCircle.textContent = computeInitials(p.displayName, p.pseudo);
                }
            }
            const nameEl = btn.querySelector('.profile-name-btn');
            if (nameEl) {
                nameEl.textContent = p.displayName || 'Mon Profil';
            }
            const subEl = btn.querySelector('.profile-stats-indicator');
            if (subEl) {
                const statusLabel = p.mode === 'firebase' ? 'Connecté' : 'Invité local';
                subEl.textContent = p.pseudo + ' · ' + statusLabel;
            }
        }
        const hiddenName = document.getElementById('sidebarProfileName');
        if (hiddenName) hiddenName.textContent = p.displayName || 'Mon Profil';

        if (typeof window.activeProjectSettingsTab !== 'undefined' &&
            document.getElementById('tab-settings') &&
            document.getElementById('tab-settings').classList.contains('active') &&
            typeof window.renderProjectSettingsPage === 'function') {
            try { window.renderProjectSettingsPage(); } catch (e) { }
        }
    }

    function ensureContainers() {
        if (!document.getElementById('mrExeOverlay')) {
            const ov = document.createElement('div');
            ov.id = 'mrExeOverlay';
            ov.setAttribute('role', 'dialog');
            ov.setAttribute('aria-modal', 'true');
            document.body.appendChild(ov);
        }
        if (!document.getElementById('mrDesktopSplash')) {
            const sp = document.createElement('div');
            sp.id = 'mrDesktopSplash';
            sp.setAttribute('aria-hidden', 'true');
            document.body.appendChild(sp);
        }
        if (!document.getElementById('mrUserProfileModal')) {
            const pm = document.createElement('div');
            pm.id = 'mrUserProfileModal';
            pm.addEventListener('click', (e) => {
                if (e.target === pm) closeUserProfileModal();
            });
            document.body.appendChild(pm);
        }
    }

    function clearTimers() {
        if (wizardState.dlTimer) {
            clearInterval(wizardState.dlTimer);
            wizardState.dlTimer = null;
        }
        if (wizardState.instTimer) {
            clearInterval(wizardState.instTimer);
            wizardState.instTimer = null;
        }
    }

    function svgWarnTriangle() {
        return '<svg class="mrexe-warn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    }

    function svgExeIcon(size) {
        const s = size || 16;
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#0067c0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2.5" fill="#e5f1fb"></rect><line x1="3" y1="8" x2="21" y2="8"></line><polyline points="9 13 12 16 15 13"></polyline><line x1="12" y1="10" x2="12" y2="16"></line></svg>';
    }

    function renderLocalWarningBoxHtml() {
        return '' +
            '<div class="mrexe-warn-box">' +
                svgWarnTriangle() +
                '<div>' +
                    '<strong>Avertissement important — Enregistrement local des données</strong>' +
                    'Par défaut, toutes les données de l\'agenda sont enregistrées <b>en local sur cet appareil</b> (aucun compte ni serveur externe par défaut). ' +
                    'Elles peuvent être définitivement perdues si l\'appareil est réinitialisé, endommagé, si l\'application est désinstallée ou si le cache local est effacé.' +
                '</div>' +
            '</div>';
    }

    function renderWizardWindow() {
        ensureContainers();
        const ov = document.getElementById('mrExeOverlay');
        if (!ov) return;

        const st = wizardState;
        let headerHtml = '';
        let bodyHtml = '';
        let footerLeft = 'My Reality Installer v2.4.0 (x64)';
        let footerBtnsHtml = '';

        if (st.step === 'download') {
            headerHtml = '' +
                '<div class="mrexe-header">' +
                    '<div class="mrexe-header-text">' +
                        '<h2>Téléchargement de l\'assistant d\'installation Windows</h2>' +
                        '<p>Préparation du package exécutable MyReality_Agenda_Setup_x64.exe</p>' +
                    '</div>' +
                    '<div class="mrexe-header-badge"><img src="logo/my_reality_logo_transparent.png" alt="My Reality"></div>' +
                '</div>';

            const transferredMb = ((48.6 * st.dlPct) / 100).toFixed(1).replace('.', ',');
            bodyHtml = '' +
                '<div class="mrexe-dl-card">' +
                    '<div class="mrexe-dl-top">' +
                        '<div class="mrexe-exe-file-ico">' + svgExeIcon(26) + '</div>' +
                        '<div class="mrexe-dl-filemeta">' +
                            '<div class="mrexe-dl-filename">MyReality_Agenda_Setup_x64.exe</div>' +
                            '<div class="mrexe-dl-sub">Type : Application Windows (.exe) · Taille : 48,6 Mo · Architecture : Windows 10 / 11 (64 bits)</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="mrexe-progress-wrap">' +
                        '<div class="mrexe-progress-head">' +
                            '<span id="mrexeDlLabel">' + (st.dlPct >= 100 ? 'Téléchargement terminé — Package vérifié (' + transferredMb + ' Mo / 48,6 Mo)' : 'Téléchargement du fichier d\'installation... (' + transferredMb + ' Mo sur 48,6 Mo)') + '</span>' +
                            '<span class="mrexe-progress-pct" id="mrexeDlPct">' + st.dlPct + ' %</span>' +
                        '</div>' +
                        '<div class="mrexe-progress-track">' +
                            '<div class="mrexe-progress-fill is-blue" id="mrexeDlFill" style="width:' + st.dlPct + '%;"></div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                renderLocalWarningBoxHtml();

            footerBtnsHtml = '' +
                (st.isSimulation ? '<button type="button" class="mrexe-btn" data-exe-act="cancel">Annuler</button>' : '<button type="button" class="mrexe-btn" data-exe-act="skip-to-account">Accès rapide</button>') +
                '<button type="button" class="mrexe-btn is-primary" id="mrexeRunSetupBtn" data-exe-act="goto-welcome">' +
                    (st.dlPct >= 100 ? 'Exécuter l\'installeur >' : 'Exécuter maintenant >') +
                '</button>';

        } else if (st.step === 'welcome') {
            const langs = (window.MR_I18N && window.MR_I18N.LANGUAGES) || [
                { code: 'fr', name: 'Français', english: 'French', badge: 'FR' },
                { code: 'en', name: 'English', english: 'English', badge: 'EN' }
            ];
            const curLang = (window.MR_I18N && typeof window.MR_I18N.getLang === 'function') ? window.MR_I18N.getLang() : 'fr';
            const langOptionsHtml = langs.map(l =>
                '<option value="' + esc(l.code) + '"' + (l.code === curLang ? ' selected' : '') + '>' +
                esc(l.name + ' — ' + l.english + ' (' + l.badge + ')') +
                '</option>'
            ).join('');
            bodyHtml = '' +
                '<div class="mrexe-welcome-layout">' +
                    '<div class="mrexe-welcome-side">' +
                        '<div class="mrexe-welcome-brand">' +
                            '<div class="mrexe-welcome-logo-box"><img src="logo/my_reality_logo_transparent.png" alt="My Reality"></div>' +
                            '<div>' +
                                '<div class="mrexe-welcome-prod">My Reality Agenda</div>' +
                                '<div class="mrexe-welcome-ver">Édition Desktop Pro<br>Version 2.4.0 (Build 64-bit)</div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="mrexe-welcome-meta">' +
                            'Système cible : Windows x64<br>' +
                            'Moteur : Stockage Local + Sync optionnelle' +
                        '</div>' +
                    '</div>' +
                    '<div class="mrexe-welcome-main">' +
                        '<h1>Bienvenue dans l\'assistant d\'installation de My Reality Agenda</h1>' +
                        '<p>Cet assistant va installer et configurer <strong>My Reality Agenda</strong> sur votre ordinateur, puis vous permettre de créer votre profil utilisateur.</p>' +
                        '<div class="mrexe-field-group" style="margin:10px 0 12px 0;padding:10px 12px;border-radius:6px;background:#f3f4f6;border:1px solid #d1d5db;">' +
                            '<label class="mrexe-field-label" for="mrexeLangSelect" style="margin-bottom:5px;display:block;color:#111827;font-weight:700;">Choisissez la langue d\'installation</label>' +
                            '<select id="mrexeLangSelect" class="mrexe-input" data-i18n-skip="1" style="width:100%;height:34px;background:#ffffff;color:#111827;border:1px solid #9ca3af;font-weight:600;cursor:pointer;">' +
                                langOptionsHtml +
                            '</select>' +
                        '</div>' +
                        renderLocalWarningBoxHtml() +
                        '<p style="font-size:11.8px;color:#4b5563;margin-top:auto;">Cliquez sur <strong>Suivant &gt;</strong> pour choisir vos options d\'installation, ou sur Annuler pour quitter l\'assistant.</p>' +
                    '</div>' +
                '</div>';

            footerBtnsHtml = '' +
                '<button type="button" class="mrexe-btn" data-exe-act="goto-download">&lt; Précédent</button>' +
                '<button type="button" class="mrexe-btn is-primary" data-exe-act="goto-options">Suivant &gt;</button>' +
                (st.isSimulation ? '<button type="button" class="mrexe-btn" data-exe-act="cancel">Annuler</button>' : '');

        } else if (st.step === 'options') {
            headerHtml = '' +
                '<div class="mrexe-header">' +
                    '<div class="mrexe-header-text">' +
                        '<h2>Conditions d\'utilisation, dossier et raccourcis</h2>' +
                        '<p>Configurez l\'emplacement d\'installation et les intégrations système Windows.</p>' +
                    '</div>' +
                    '<div class="mrexe-header-badge"><img src="logo/my_reality_logo_transparent.png" alt="My Reality"></div>' +
                '</div>';

            const candidateDirs = [
                'C:\\Program Files\\MyReality\\Agenda\\',
                'C:\\Program Files (x86)\\MyReality\\Agenda\\',
                'C:\\Users\\Utilisateur\\AppData\\Local\\Programs\\MyReality\\',
                'D:\\Applications\\MyReality\\Agenda\\'
            ];

            bodyHtml = '' +
                '<div class="mrexe-field-group">' +
                    '<span class="mrexe-field-label">Contrat d\'utilisation & politique de stockage local</span>' +
                    '<div class="mrexe-license-box">' +
                        '<strong>1. Stockage local par défaut :</strong> Toutes les données saisies dans My Reality Agenda (calendrier, tâches, notes, projets, documents) sont enregistrées localement sur la mémoire de votre appareil. Aucun serveur externe n\'y accède sans création explicite d\'un compte synchronisé.<br><br>' +
                        '<strong>2. Responsabilité & sauvegarde :</strong> En l\'absence de compte synchronisé ou d\'export de sauvegarde (.json), la réinitialisation du PC/téléphone, la panne matérielle, la désinstallation ou l\'effacement des données locales du navigateur entraînera la perte définitive des données locales.' +
                    '</div>' +
                    '<label class="mrexe-check-row" style="font-weight:600;">' +
                        '<input type="checkbox" id="mrexeChkTerms" ' + (st.acceptTerms ? 'checked' : '') + '>' +
                        '<span>J\'accepte les conditions d\'utilisation (incluant l\'avertissement sur la perte possible des données locales) *</span>' +
                    '</label>' +
                '</div>' +

                '<div class="mrexe-field-group">' +
                    '<label class="mrexe-field-label" for="mrexePathInput">Dossier de destination</label>' +
                    '<div class="mrexe-path-row">' +
                        '<input type="text" id="mrexePathInput" class="mrexe-input is-mono" value="' + esc(st.installPath) + '">' +
                        '<button type="button" class="mrexe-btn" data-exe-act="toggle-folder-picker">Parcourir...</button>' +
                    '</div>' +
                    '<div class="mrexe-folder-picker ' + (st.folderPickerOpen ? 'is-open' : '') + '" id="mrexeFolderPicker">' +
                        candidateDirs.map(d => '<div class="mrexe-folder-item" data-pick-dir="' + esc(d) + '">[Disque] ' + esc(d) + '</div>').join('') +
                    '</div>' +
                    '<div class="mrexe-disk-info">' +
                        '<span>Espace requis : 142,4 Mo</span>' +
                        '<span>Espace disponible sur C: : 238,6 Go</span>' +
                    '</div>' +
                '</div>' +

                '<div class="mrexe-field-group" style="margin-bottom:0;">' +
                    '<span class="mrexe-field-label">Tâches supplémentaires</span>' +
                    '<div class="mrexe-checks-card">' +
                        '<label class="mrexe-check-row">' +
                            '<input type="checkbox" id="mrexeChkDesktop" ' + (st.desktopShortcut ? 'checked' : '') + '>' +
                            '<span>Créer un raccourci sur le bureau<span class="mrexe-check-sub">Ajoute l\'icône de lancement My Reality Agenda sur le Bureau Windows.</span></span>' +
                        '</label>' +
                        '<label class="mrexe-check-row">' +
                            '<input type="checkbox" id="mrexeChkTaskbar" ' + (st.pinTaskbar ? 'checked' : '') + '>' +
                            '<span>Épingler / placer l\'agenda dans la barre du bas (barre des tâches / dock)<span class="mrexe-check-sub">Permet l\'ouverture directe en fenêtre dédiée depuis la barre des tâches Windows.</span></span>' +
                        '</label>' +
                    '</div>' +
                '</div>';

            footerBtnsHtml = '' +
                '<button type="button" class="mrexe-btn" data-exe-act="goto-welcome">&lt; Précédent</button>' +
                '<button type="button" class="mrexe-btn is-primary" id="mrexeBtnStartInstall" data-exe-act="start-install" ' + (st.acceptTerms ? '' : 'disabled') + '>Installer</button>' +
                (st.isSimulation ? '<button type="button" class="mrexe-btn" data-exe-act="cancel">Annuler</button>' : '');

        } else if (st.step === 'installing') {
            headerHtml = '' +
                '<div class="mrexe-header">' +
                    '<div class="mrexe-header-text">' +
                        '<h2>' + (st.instPct >= 100 ? 'Installation terminée' : 'Installation en cours...') + '</h2>' +
                        '<p>Veuillez patienter pendant que l\'assistant installe My Reality Agenda sur votre ordinateur.</p>' +
                    '</div>' +
                    '<div class="mrexe-header-badge"><img src="logo/my_reality_logo_transparent.png" alt="My Reality"></div>' +
                '</div>';

            bodyHtml = '' +
                '<div class="mrexe-progress-wrap" style="margin-top:0;">' +
                    '<div class="mrexe-progress-head">' +
                        '<span id="mrexeInstStep">' + esc(st.instStepText) + '</span>' +
                        '<span class="mrexe-progress-pct" id="mrexeInstPct">' + st.instPct + ' %</span>' +
                    '</div>' +
                    '<div class="mrexe-progress-track">' +
                        '<div class="mrexe-progress-fill" id="mrexeInstFill" style="width:' + st.instPct + '%;"></div>' +
                    '</div>' +
                '</div>' +
                '<div style="margin:10px 0;">' + renderLocalWarningBoxHtml() + '</div>' +
                '<div class="mrexe-log-box" id="mrexeLogBox">' +
                    st.instLogs.map(l => '<div class="mrexe-log-line ' + (l.ok ? 'is-ok' : '') + '">' + esc(l.text) + '</div>').join('') +
                '</div>';

            footerBtnsHtml = '' +
                '<button type="button" class="mrexe-btn" disabled>&lt; Précédent</button>' +
                '<button type="button" class="mrexe-btn is-primary" id="mrexeBtnAfterInstall" data-exe-act="goto-account" ' + (st.instPct >= 100 ? '' : 'disabled') + '>Configurer mon profil &gt;</button>';

        } else if (st.step === 'account') {
            headerHtml = '' +
                '<div class="mrexe-header">' +
                    '<div class="mrexe-header-text">' +
                        '<h2>Configuration du profil utilisateur</h2>' +
                        '<p>Créez votre profil d\'agenda (compte synchronisé ou session locale invité).</p>' +
                    '</div>' +
                    '<div class="mrexe-header-badge"><img src="logo/my_reality_logo_transparent.png" alt="My Reality"></div>' +
                '</div>';

            const initials = computeInitials(st.displayName || 'Mon Profil', st.pseudo);
            const avatarInner = st.avatarDataUrl
                ? '<img src="' + esc(st.avatarDataUrl) + '" alt="Avatar">'
                : esc(initials);

            bodyHtml = '' +
                '<div class="mrexe-auth-tabs">' +
                    '<button type="button" class="mrexe-auth-mode-btn ' + (st.accountMode === 'firebase' ? 'is-active' : '') + '" data-exe-act="set-mode-firebase">' +
                        '<span class="mrexe-auth-mode-title">Compte E-mail &amp; Mot de passe</span>' +
                        '<span class="mrexe-auth-mode-desc">Sauvegarde de votre compte sur la base Firebase</span>' +
                    '</button>' +
                    '<button type="button" class="mrexe-auth-mode-btn ' + (st.accountMode === 'guest' ? 'is-active' : '') + '" data-exe-act="set-mode-guest">' +
                        '<span class="mrexe-auth-mode-title">Continuer en Invité</span>' +
                        '<span class="mrexe-auth-mode-desc">Stockage 100 % local sur cet appareil uniquement</span>' +
                    '</button>' +
                '</div>' +

                (st.accountMode === 'firebase'
                    ? '<div class="mrexe-subtabs">' +
                        '<button type="button" class="mrexe-subtab ' + (st.firebaseAction === 'register' ? 'is-active' : '') + '" data-exe-act="set-fb-register">Créer un compte</button>' +
                        '<button type="button" class="mrexe-subtab ' + (st.firebaseAction === 'login' ? 'is-active' : '') + '" data-exe-act="set-fb-login">J\'ai déjà un compte</button>' +
                      '</div>'
                    : '') +

                '<div class="mrexe-avatar-picker-row">' +
                    '<div class="mrexe-avatar-preview" id="mrexeAvatarPreview" style="background:' + esc(st.avatarColor) + ';">' + avatarInner + '</div>' +
                    '<div style="flex:1;min-width:0;">' +
                        '<div style="font-size:12px;font-weight:600;color:#111827;margin-bottom:5px;">Identité visuelle du profil</div>' +
                        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
                            '<div class="mrexe-color-dots">' +
                                AVATAR_COLORS.map(c => '<button type="button" class="mrexe-color-dot ' + (st.avatarColor === c && !st.avatarDataUrl ? 'is-selected' : '') + '" style="background:' + c + ';" data-pick-color="' + c + '" title="Couleur du badge"></button>').join('') +
                            '</div>' +
                            '<input type="file" id="mrexeAvatarFile" accept="image/*" style="display:none;">' +
                            '<button type="button" class="mrexe-btn" style="height:24px;font-size:11.2px;min-width:auto;padding:0 10px;" data-exe-act="pick-avatar-file">Importer une photo...</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="mrexe-form-grid">' +
                    (st.accountMode === 'guest' || st.firebaseAction === 'register'
                        ? '<div>' +
                            '<label class="mrexe-field-label" for="mrexeInpName">Nom du profil *</label>' +
                            '<input type="text" id="mrexeInpName" class="mrexe-input" style="width:100%;" placeholder="Ex : Alexandre Martin" value="' + esc(st.displayName) + '">' +
                          '</div>' +
                          '<div>' +
                            '<label class="mrexe-field-label" for="mrexeInpPseudo">Pseudo *</label>' +
                            '<input type="text" id="mrexeInpPseudo" class="mrexe-input" style="width:100%;" placeholder="Ex : @alexandre" value="' + esc(st.pseudo) + '">' +
                          '</div>' +
                          '<div class="mrexe-form-full">' +
                            '<label class="mrexe-field-label" for="mrexeInpRole">Titre ou activité (affiché sur votre profil)</label>' +
                            '<input type="text" id="mrexeInpRole" class="mrexe-input" style="width:100%;" placeholder="Ex : Entrepreneur · Direction & Projets" value="' + esc(st.roleTitle) + '">' +
                          '</div>'
                        : '') +

                    (st.accountMode === 'firebase'
                        ? '<div>' +
                            '<label class="mrexe-field-label" for="mrexeInpEmail">Adresse e-mail *</label>' +
                            '<input type="email" id="mrexeInpEmail" class="mrexe-input" style="width:100%;" placeholder="nom@domaine.fr" value="' + esc(st.email) + '" autocomplete="email">' +
                          '</div>' +
                          '<div>' +
                            '<label class="mrexe-field-label" for="mrexeInpPass">Mot de passe * (6 caract. min.)</label>' +
                            '<input type="password" id="mrexeInpPass" class="mrexe-input" style="width:100%;" placeholder="••••••••" value="' + esc(st.password) + '" autocomplete="current-password">' +
                          '</div>'
                        : '<div class="mrexe-form-full">' +
                            '<div class="mrexe-warn-box">' +
                                svgWarnTriangle() +
                                '<div>' +
                                    '<strong>Risque de perte de données en mode Invité</strong>' +
                                    'En continuant en invité, aucune sauvegarde en ligne n\'est activée. Vos données seront perdues en cas de <b>désinstallation</b>, si vous <b>videz le cache de votre navigateur</b>, ou si vous <b>changez de téléphone ou d\'ordinateur</b> sans exporter de sauvegarde manuelle.' +
                                '</div>' +
                            '</div>' +
                          '</div>') +
                '</div>' +

                '<div class="mrexe-status-msg ' + (st.statusKind ? 'is-' + st.statusKind : '') + '" id="mrexeStatusMsg">' + esc(st.statusMsg) + '</div>';

            const submitLabel = st.busy
                ? 'Validation en cours...'
                : (st.accountMode === 'guest'
                    ? 'Continuer en invité et lancer l\'agenda'
                    : (st.firebaseAction === 'login' ? 'Se connecter et lancer l\'agenda' : 'Créer mon profil et lancer l\'agenda'));

            footerBtnsHtml = '' +
                '<button type="button" class="mrexe-btn" data-exe-act="goto-options" ' + (st.busy ? 'disabled' : '') + '>&lt; Options</button>' +
                '<button type="button" class="mrexe-btn is-primary" data-exe-act="submit-account" ' + (st.busy ? 'disabled' : '') + '>' + esc(submitLabel) + '</button>';
        }

        ov.innerHTML = '' +
            '<div class="mrexe-win">' +
                '<div class="mrexe-titlebar">' +
                    '<div class="mrexe-tb-left">' +
                        '<span class="mrexe-tb-ico">' + svgExeIcon(15) + '</span>' +
                        '<span class="mrexe-tb-title">Assistant d\'installation — My Reality Agenda (MyReality_Setup_x64.exe)</span>' +
                    '</div>' +
                    '<div class="mrexe-tb-controls">' +
                        (st.isSimulation
                            ? '<button type="button" class="mrexe-tb-btn is-close" data-exe-act="cancel" title="Fermer">✕</button>'
                            : '') +
                    '</div>' +
                '</div>' +
                headerHtml +
                '<div class="mrexe-body">' + bodyHtml + '</div>' +
                '<div class="mrexe-footer">' +
                    '<div class="mrexe-footer-left">' + esc(footerLeft) + '</div>' +
                    '<div class="mrexe-footer-btns">' + footerBtnsHtml + '</div>' +
                '</div>' +
            '</div>';

        bindWizardEvents(ov);
    }

    function captureCurrentFormInputs() {
        const nameEl = document.getElementById('mrexeInpName');
        const pseudoEl = document.getElementById('mrexeInpPseudo');
        const roleEl = document.getElementById('mrexeInpRole');
        const emailEl = document.getElementById('mrexeInpEmail');
        const passEl = document.getElementById('mrexeInpPass');
        const pathEl = document.getElementById('mrexePathInput');

        if (nameEl) wizardState.displayName = nameEl.value;
        if (pseudoEl) wizardState.pseudo = pseudoEl.value;
        if (roleEl) wizardState.roleTitle = roleEl.value;
        if (emailEl) wizardState.email = emailEl.value;
        if (passEl) wizardState.password = passEl.value;
        if (pathEl) wizardState.installPath = pathEl.value;
    }

    function bindWizardEvents(ov) {
        const chkTerms = document.getElementById('mrexeChkTerms');
        if (chkTerms) {
            chkTerms.addEventListener('change', () => {
                wizardState.acceptTerms = !!chkTerms.checked;
                const btn = document.getElementById('mrexeBtnStartInstall');
                if (btn) btn.disabled = !wizardState.acceptTerms;
            });
        }
        const chkDesktop = document.getElementById('mrexeChkDesktop');
        if (chkDesktop) {
            chkDesktop.addEventListener('change', () => {
                wizardState.desktopShortcut = !!chkDesktop.checked;
            });
        }
        const chkTaskbar = document.getElementById('mrexeChkTaskbar');
        if (chkTaskbar) {
            chkTaskbar.addEventListener('change', () => {
                wizardState.pinTaskbar = !!chkTaskbar.checked;
            });
        }
        const pathInp = document.getElementById('mrexePathInput');
        if (pathInp) {
            pathInp.addEventListener('input', () => {
                wizardState.installPath = pathInp.value;
            });
        }

        const nameInp = document.getElementById('mrexeInpName');
        const pseudoInp = document.getElementById('mrexeInpPseudo');
        if (nameInp) {
            nameInp.addEventListener('input', () => {
                wizardState.displayName = nameInp.value;
                const prev = document.getElementById('mrexeAvatarPreview');
                if (prev && !wizardState.avatarDataUrl) {
                    prev.textContent = computeInitials(wizardState.displayName, wizardState.pseudo);
                }
            });
        }
        if (pseudoInp) {
            pseudoInp.addEventListener('input', () => {
                wizardState.pseudo = pseudoInp.value;
            });
        }

        const avatarFile = document.getElementById('mrexeAvatarFile');
        if (avatarFile) {
            avatarFile.addEventListener('change', (ev) => {
                const file = ev.target.files && ev.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    wizardState.avatarDataUrl = String(reader.result || '');
                    captureCurrentFormInputs();
                    renderWizardWindow();
                };
                reader.readAsDataURL(file);
            });
        }

        ov.querySelectorAll('[data-pick-dir]').forEach(el => {
            el.addEventListener('click', () => {
                wizardState.installPath = el.getAttribute('data-pick-dir') || wizardState.installPath;
                wizardState.folderPickerOpen = false;
                renderWizardWindow();
            });
        });

        ov.querySelectorAll('[data-pick-color]').forEach(el => {
            el.addEventListener('click', () => {
                captureCurrentFormInputs();
                wizardState.avatarColor = el.getAttribute('data-pick-color') || AVATAR_COLORS[0];
                wizardState.avatarDataUrl = '';
                renderWizardWindow();
            });
        });

        const langSel = document.getElementById('mrexeLangSelect');
        if (langSel) {
            langSel.addEventListener('change', () => {
                if (window.MR_I18N && typeof window.MR_I18N.setLang === 'function') {
                    window.MR_I18N.setLang(langSel.value, { toast: false });
                    window.MR_I18N.translateSubtree(ov, langSel.value);
                }
            });
        }

        ov.querySelectorAll('[data-exe-act]').forEach(btn => {
            btn.addEventListener('click', () => {
                const act = btn.getAttribute('data-exe-act');
                handleWizardAction(act);
            });
        });

        if (window.MR_I18N && typeof window.MR_I18N.getLang === 'function' && window.MR_I18N.getLang() !== 'fr') {
            window.MR_I18N.translateSubtree(ov, window.MR_I18N.getLang());
        }
    }

    function startDownloadProgress() {
        clearTimers();
        wizardState.dlPct = 0;
        wizardState.dlTimer = setInterval(() => {
            wizardState.dlPct = Math.min(100, wizardState.dlPct + Math.floor(Math.random() * 14) + 9);
            const fill = document.getElementById('mrexeDlFill');
            const pct = document.getElementById('mrexeDlPct');
            const lbl = document.getElementById('mrexeDlLabel');
            const runBtn = document.getElementById('mrexeRunSetupBtn');
            const mb = ((48.6 * wizardState.dlPct) / 100).toFixed(1).replace('.', ',');
            if (fill) fill.style.width = wizardState.dlPct + '%';
            if (pct) pct.textContent = wizardState.dlPct + ' %';
            if (lbl) {
                lbl.textContent = wizardState.dlPct >= 100
                    ? 'Téléchargement terminé — Package vérifié (48,6 Mo / 48,6 Mo)'
                    : 'Téléchargement du fichier d\'installation... (' + mb + ' Mo sur 48,6 Mo)';
            }
            if (wizardState.dlPct >= 100) {
                clearTimers();
                if (runBtn) runBtn.textContent = 'Exécuter l\'installeur >';
            }
        }, 170);
    }

    function startFileCopySimulation() {
        clearTimers();
        const dir = (wizardState.installPath || 'C:\\Program Files\\MyReality\\Agenda\\').replace(/[\\/]+$/, '') + '\\';
        const steps = [
            { pct: 10, label: 'Création de l\'arborescence dans ' + dir, log: 'Création du dossier : ' + dir },
            { pct: 24, label: 'Copie des fichiers principaux...', log: 'Extraction : ' + dir + 'MyReality_Agenda.exe (24,8 Mo)... OK', ok: true },
            { pct: 41, label: 'Copie des bibliothèques système...', log: 'Extraction : ' + dir + 'mr_storage_local.dll... OK', ok: true },
            { pct: 58, label: 'Installation des modules Agenda, Notes & Projets...', log: 'Extraction : ' + dir + 'modules\\agenda_ui.pak... OK', ok: true },
            { pct: 74, label: 'Initialisation de la base de données locale...', log: 'Configuration de l\'index local utilisateur... OK', ok: true },
            {
                pct: 88,
                label: 'Création des raccourcis système...',
                log: (wizardState.desktopShortcut ? 'Création du raccourci Bureau : My Reality Agenda.lnk... OK' : 'Raccourci Bureau ignoré (selon vos options).'),
                ok: true
            },
            {
                pct: 96,
                label: 'Configuration de la barre des tâches...',
                log: (wizardState.pinTaskbar ? 'Enregistrement de l\'épinglage Barre des tâches Windows... OK' : 'Épinglage barre des tâches ignoré.'),
                ok: true
            },
            { pct: 100, label: 'Installation terminée avec succès.', log: 'Statut : Installation complète (code retour 0).', ok: true }
        ];

        wizardState.instPct = 2;
        wizardState.instStepText = 'Préparation des fichiers...';
        wizardState.instLogs = [{ text: 'Démarrage du moteur d\'installation Windows x64...', ok: false }];
        renderWizardWindow();

        let idx = 0;
        wizardState.instTimer = setInterval(() => {
            if (idx >= steps.length) {
                clearTimers();
                return;
            }
            const item = steps[idx++];
            wizardState.instPct = item.pct;
            wizardState.instStepText = item.label;
            wizardState.instLogs.push({ text: item.log, ok: !!item.ok });

            const fill = document.getElementById('mrexeInstFill');
            const pct = document.getElementById('mrexeInstPct');
            const stLbl = document.getElementById('mrexeInstStep');
            const logBox = document.getElementById('mrexeLogBox');
            const nextBtn = document.getElementById('mrexeBtnAfterInstall');

            if (fill) fill.style.width = item.pct + '%';
            if (pct) pct.textContent = item.pct + ' %';
            if (stLbl) stLbl.textContent = item.label;
            if (logBox) {
                const div = document.createElement('div');
                div.className = 'mrexe-log-line' + (item.ok ? ' is-ok' : '');
                div.textContent = item.log;
                logBox.appendChild(div);
                logBox.scrollTop = logBox.scrollHeight;
            }
            if (item.pct >= 100) {
                clearTimers();
                if (nextBtn) nextBtn.disabled = false;
            }
        }, 310);
    }

    function withTimeout(promise, ms, errCode) {
        return Promise.race([
            promise,
            new Promise((_, reject) => setTimeout(() => {
                const e = new Error('Timeout');
                e.code = errCode || 'auth/network-request-failed';
                reject(e);
            }, ms))
        ]);
    }

    async function handleAccountSubmit() {
        captureCurrentFormInputs();
        wizardState.statusMsg = '';
        wizardState.statusKind = '';

        if (wizardState.accountMode === 'guest') {
            const cleanName = String(wizardState.displayName || '').trim();
            if (!cleanName) {
                wizardState.statusKind = 'error';
                wizardState.statusMsg = 'Veuillez saisir un nom de profil pour votre agenda.';
                renderWizardWindow();
                return;
            }
            const saved = saveProfileData({
                uid: null,
                mode: 'guest',
                displayName: cleanName,
                pseudo: normalizePseudo(wizardState.pseudo, cleanName),
                roleTitle: String(wizardState.roleTitle || 'Session Locale').trim(),
                email: '',
                avatarColor: wizardState.avatarColor,
                avatarDataUrl: wizardState.avatarDataUrl,
                installPath: wizardState.installPath,
                desktopShortcut: wizardState.desktopShortcut,
                pinTaskbar: wizardState.pinTaskbar
            });
            completeInstallationAndLaunch(saved);
            return;
        }

        // Mode Firebase E-mail / Mot de passe
        const email = String(wizardState.email || '').trim();
        const pass = String(wizardState.password || '');
        if (!email || !pass) {
            wizardState.statusKind = 'error';
            wizardState.statusMsg = 'Veuillez renseigner votre adresse e-mail et votre mot de passe.';
            renderWizardWindow();
            return;
        }
        if (wizardState.firebaseAction === 'register' && !String(wizardState.displayName || '').trim()) {
            wizardState.statusKind = 'error';
            wizardState.statusMsg = 'Veuillez indiquer le nom de votre profil.';
            renderWizardWindow();
            return;
        }

        wizardState.busy = true;
        renderWizardWindow();

        try {
            const sdk = await withTimeout(ensureFirebase(), 8000, 'auth/network-request-failed');
            let userCred;
            if (wizardState.firebaseAction === 'register') {
                userCred = await withTimeout(
                    sdk.authMod.createUserWithEmailAndPassword(sdk.auth, email, pass),
                    10000,
                    'auth/network-request-failed'
                );
                const cleanName = String(wizardState.displayName).trim();
                try {
                    await withTimeout(
                        sdk.authMod.updateProfile(userCred.user, { displayName: cleanName }),
                        3000
                    );
                } catch (e) { }
                const saved = saveProfileData({
                    uid: userCred.user.uid,
                    mode: 'firebase',
                    displayName: cleanName,
                    pseudo: normalizePseudo(wizardState.pseudo, cleanName),
                    roleTitle: String(wizardState.roleTitle || 'Compte Synchronisé').trim(),
                    email: userCred.user.email || email,
                    avatarColor: wizardState.avatarColor,
                    avatarDataUrl: wizardState.avatarDataUrl,
                    installPath: wizardState.installPath,
                    desktopShortcut: wizardState.desktopShortcut,
                    pinTaskbar: wizardState.pinTaskbar
                });
                // Synchro Firestore en arrière-plan (ne bloque jamais l'interface)
                syncProfileToFirestore(userCred.user.uid, saved).catch(() => { });
                wizardState.busy = false;
                completeInstallationAndLaunch(saved);
            } else {
                userCred = await withTimeout(
                    sdk.authMod.signInWithEmailAndPassword(sdk.auth, email, pass),
                    10000,
                    'auth/network-request-failed'
                );
                let remoteData = null;
                try {
                    remoteData = await withTimeout(loadProfileFromFirestore(userCred.user.uid), 2500);
                } catch (e) { }
                const existing = loadSavedProfile();
                const resolvedName = (remoteData && remoteData.displayName) ||
                    userCred.user.displayName ||
                    wizardState.displayName ||
                    existing.displayName ||
                    email.split('@')[0];
                const saved = saveProfileData({
                    uid: userCred.user.uid,
                    mode: 'firebase',
                    displayName: resolvedName,
                    pseudo: (remoteData && remoteData.pseudo) || existing.pseudo || normalizePseudo('', resolvedName),
                    roleTitle: (remoteData && remoteData.roleTitle) || existing.roleTitle || 'Compte Synchronisé',
                    email: userCred.user.email || email,
                    avatarColor: (remoteData && remoteData.avatarColor) || wizardState.avatarColor || existing.avatarColor,
                    avatarDataUrl: wizardState.avatarDataUrl || existing.avatarDataUrl || '',
                    installPath: wizardState.installPath,
                    desktopShortcut: wizardState.desktopShortcut,
                    pinTaskbar: wizardState.pinTaskbar
                });
                wizardState.busy = false;
                completeInstallationAndLaunch(saved);
            }
        } catch (err) {
            wizardState.busy = false;
            wizardState.statusKind = 'error';
            wizardState.statusMsg = translateFirebaseError(err);
            renderWizardWindow();
        }
    }

    function completeInstallationAndLaunch(profile) {
        clearTimers();
        try {
            localStorage.setItem(STORAGE_SETUP_DONE_KEY, '1');
        } catch (e) { }

        const ov = document.getElementById('mrExeOverlay');
        if (ov) {
            ov.classList.remove('is-open');
            ov.innerHTML = '';
        }

        // Si l'utilisateur a coché "Épingler dans la barre du bas" et que l'invite PWA Windows est prête
        if (wizardState.pinTaskbar && typeof window.triggerAppInstall === 'function' && window.deferredInstallPrompt) {
            try { window.triggerAppInstall(); } catch (e) { }
        }

        playDesktopSplashScreen(profile, () => {
            if (typeof window.showToast === 'function') {
                const msg = profile.mode === 'firebase'
                    ? 'Profil ' + profile.displayName + ' (' + profile.pseudo + ') connecté à Firebase.'
                    : 'Profil local ' + profile.displayName + ' (' + profile.pseudo + ') configuré en mode Invité.';
                window.showToast(msg, 'success');
            }
        });
    }

    function playDesktopSplashScreen(profile, onDone) {
        ensureContainers();
        const p = profile || loadSavedProfile();
        const sp = document.getElementById('mrDesktopSplash');
        if (!sp) {
            if (typeof onDone === 'function') onDone();
            return;
        }

        sp.innerHTML = '' +
            '<div class="mrds-card">' +
                '<div class="mrds-top">' +
                    '<div class="mrds-brand">' +
                        '<img src="logo/my_reality_logo_transparent.png" alt="My Reality" class="mrds-logo">' +
                        '<div>' +
                            '<div style="font-size:15px;font-weight:700;color:#ffffff;">My Reality Agenda</div>' +
                            '<div class="mrds-meta-ver">Desktop Edition v2.4.0 · x64</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="mrds-user-pill">' +
                        '<span class="mrds-dot ' + (p.mode === 'firebase' ? '' : 'is-guest') + '"></span>' +
                        '<span>' + esc(p.displayName) + ' (' + esc(p.pseudo) + ')</span>' +
                    '</div>' +
                '</div>' +
                '<div class="mrds-bottom">' +
                    '<div class="mrds-step-row">' +
                        '<span id="mrdsStepText">Initialisation de l\'espace de travail...</span>' +
                        '<span id="mrdsStepPct">15 %</span>' +
                    '</div>' +
                    '<div class="mrds-bar-track">' +
                        '<div class="mrds-bar-fill" id="mrdsBarFill" style="width:15%;"></div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        sp.classList.add('is-open');
        sp.setAttribute('aria-hidden', 'false');

        const stages = [
            { t: 380, pct: 45, lbl: 'Chargement du profil ' + p.pseudo + ' et des préférences locales...' },
            { t: 880, pct: 78, lbl: 'Montage de l\'agenda, des notes et des modules...' },
            { t: 1380, pct: 100, lbl: 'Ouverture de My Reality...' }
        ];

        stages.forEach(s => {
            setTimeout(() => {
                const f = document.getElementById('mrdsBarFill');
                const tx = document.getElementById('mrdsStepText');
                const pc = document.getElementById('mrdsStepPct');
                if (f) f.style.width = s.pct + '%';
                if (tx) tx.textContent = s.lbl;
                if (pc) pc.textContent = s.pct + ' %';
            }, s.t);
        });

        setTimeout(() => {
            sp.classList.remove('is-open');
            sp.setAttribute('aria-hidden', 'true');
            applyProfileToAgendaUI(p);
            if (typeof onDone === 'function') onDone();
        }, 1780);
    }

    function handleWizardAction(act) {
        if (act === 'cancel') {
            clearTimers();
            const ov = document.getElementById('mrExeOverlay');
            if (ov) {
                ov.classList.remove('is-open');
                ov.innerHTML = '';
            }
            return;
        }
        if (act === 'skip-to-account') {
            clearTimers();
            wizardState.acceptTerms = true;
            wizardState.step = 'account';
            renderWizardWindow();
            return;
        }
        if (act === 'goto-download') {
            clearTimers();
            wizardState.step = 'download';
            wizardState.dlPct = 100;
            renderWizardWindow();
            return;
        }
        if (act === 'goto-welcome') {
            clearTimers();
            wizardState.step = 'welcome';
            renderWizardWindow();
            return;
        }
        if (act === 'goto-options') {
            clearTimers();
            wizardState.step = 'options';
            renderWizardWindow();
            return;
        }
        if (act === 'toggle-folder-picker') {
            captureCurrentFormInputs();
            wizardState.folderPickerOpen = !wizardState.folderPickerOpen;
            renderWizardWindow();
            return;
        }
        if (act === 'start-install') {
            captureCurrentFormInputs();
            if (!wizardState.acceptTerms) return;
            wizardState.step = 'installing';
            startFileCopySimulation();
            return;
        }
        if (act === 'goto-account') {
            clearTimers();
            wizardState.step = 'account';
            renderWizardWindow();
            return;
        }
        if (act === 'set-mode-firebase') {
            captureCurrentFormInputs();
            wizardState.accountMode = 'firebase';
            wizardState.statusMsg = '';
            wizardState.statusKind = '';
            renderWizardWindow();
            return;
        }
        if (act === 'set-mode-guest') {
            captureCurrentFormInputs();
            wizardState.accountMode = 'guest';
            wizardState.statusMsg = '';
            wizardState.statusKind = '';
            renderWizardWindow();
            return;
        }
        if (act === 'set-fb-register') {
            captureCurrentFormInputs();
            wizardState.firebaseAction = 'register';
            wizardState.statusMsg = '';
            wizardState.statusKind = '';
            renderWizardWindow();
            return;
        }
        if (act === 'set-fb-login') {
            captureCurrentFormInputs();
            wizardState.firebaseAction = 'login';
            wizardState.statusMsg = '';
            wizardState.statusKind = '';
            renderWizardWindow();
            return;
        }
        if (act === 'pick-avatar-file') {
            const inp = document.getElementById('mrexeAvatarFile');
            if (inp) inp.click();
            return;
        }
        if (act === 'submit-account') {
            handleAccountSubmit();
        }
    }

    function openExeWizard(options) {
        const opts = options || {};
        const existing = loadSavedProfile();
        clearTimers();
        wizardState = {
            isSimulation: !!opts.isSimulation,
            step: opts.startStep || 'download',
            dlPct: 0,
            dlTimer: null,
            instPct: 0,
            instTimer: null,
            instStepText: 'Préparation de l\'installation...',
            instLogs: [],
            acceptTerms: opts.startStep === 'account',
            desktopShortcut: existing.desktopShortcut !== false,
            pinTaskbar: existing.pinTaskbar !== false,
            installPath: existing.installPath || 'C:\\Program Files\\MyReality\\Agenda\\',
            folderPickerOpen: false,
            accountMode: existing.mode === 'firebase' ? 'firebase' : 'firebase',
            firebaseAction: 'register',
            displayName: (existing.displayName && existing.displayName !== 'Utilisateur' && existing.displayName !== 'Pilote My Reality') ? existing.displayName : '',
            pseudo: (existing.pseudo && existing.pseudo !== '@utilisateur') ? existing.pseudo : '',
            roleTitle: existing.roleTitle || '',
            email: existing.email || '',
            password: '',
            avatarColor: existing.avatarColor || AVATAR_COLORS[0],
            avatarDataUrl: existing.avatarDataUrl || '',
            busy: false,
            statusMsg: '',
            statusKind: ''
        };

        ensureContainers();
        const ov = document.getElementById('mrExeOverlay');
        ov.classList.add('is-open');
        renderWizardWindow();
        if (wizardState.step === 'download') {
            startDownloadProgress();
        }
    }

    /* ==========================================================================
       MODAL DE PROFIL UTILISATEUR RÉEL DANS L'AGENDA
       ========================================================================== */
    function openUserProfileModal() {
        ensureContainers();
        const pm = document.getElementById('mrUserProfileModal');
        if (!pm) return;
        const p = loadSavedProfile();
        const isCloud = p.mode === 'firebase';
        const avatarInner = p.avatarDataUrl
            ? '<img src="' + esc(p.avatarDataUrl) + '" alt="' + esc(p.displayName) + '">'
            : esc(computeInitials(p.displayName, p.pseudo));

        pm.innerHTML = '' +
            '<div class="mrup-dialog">' +
                '<div class="mrup-head">' +
                    '<h3>Mon Profil Utilisateur</h3>' +
                    '<button type="button" class="mrup-close" id="mrupBtnClose" title="Fermer">✕</button>' +
                '</div>' +
                '<div class="mrup-body">' +
                    '<div class="mrup-hero">' +
                        '<div class="mrup-avatar" id="mrupAvatarBox" style="background:' + esc(p.avatarColor || AVATAR_COLORS[0]) + ';" title="Cliquer pour changer la photo de profil">' + avatarInner + '</div>' +
                        '<input type="file" id="mrupAvatarInput" accept="image/*" style="display:none;">' +
                        '<div class="mrup-ident">' +
                            '<div class="mrup-name">' + esc(p.displayName) + '</div>' +
                            '<div class="mrup-handle">' + esc(p.pseudo) + (p.roleTitle ? ' · ' + esc(p.roleTitle) : '') + '</div>' +
                            '<div class="mrup-badge ' + (isCloud ? 'is-cloud' : 'is-guest') + '">' +
                                (isCloud
                                    ? '● Compte synchronisé (' + esc(p.email || 'Firebase') + ')'
                                    : '● Mode Invité — Données stockées uniquement sur cet appareil') +
                            '</div>' +
                        '</div>' +
                    '</div>' +

                    '<div class="mrup-field-grid">' +
                        '<div class="mrup-field">' +
                            '<label for="mrupEditName">Nom du profil</label>' +
                            '<input type="text" id="mrupEditName" value="' + esc(p.displayName) + '">' +
                        '</div>' +
                        '<div class="mrup-field">' +
                            '<label for="mrupEditPseudo">Pseudo</label>' +
                            '<input type="text" id="mrupEditPseudo" value="' + esc(p.pseudo) + '">' +
                        '</div>' +
                        '<div class="mrup-field" style="grid-column:1 / -1;">' +
                            '<label for="mrupEditRole">Titre / Activité</label>' +
                            '<input type="text" id="mrupEditRole" value="' + esc(p.roleTitle || '') + '">' +
                        '</div>' +
                    '</div>' +

                    '<div style="font-size:11.5px;color:#94a3b8;background:#060913;border:1px solid rgba(255,255,255,0.08);border-radius:5px;padding:9px 12px;margin-bottom:14px;">' +
                        'Dossier logiciel configuré : <code style="color:#cbd5e1;">' + esc(p.installPath || 'C:\\Program Files\\MyReality\\Agenda\\') + '</code>' +
                    '</div>' +

                    '<div class="mrup-actions">' +
                        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                            (isCloud
                                ? '<button type="button" class="mrup-btn" id="mrupBtnLogout">Se déconnecter</button>'
                                : '<button type="button" class="mrup-btn" id="mrupBtnConnectCloud">Lier un compte E-mail / Mot de passe</button>') +
                            '<button type="button" class="mrup-btn" id="mrupBtnOpenStats">Stats &amp; Pilotage</button>' +
                        '</div>' +
                        '<button type="button" class="mrup-btn is-primary" id="mrupBtnSave">Enregistrer le profil</button>' +
                    '</div>' +
                '</div>' +
            '</div>';

        pm.classList.add('is-open');

        let pendingAvatarDataUrl = p.avatarDataUrl || '';

        document.getElementById('mrupBtnClose').onclick = closeUserProfileModal;
        document.getElementById('mrupAvatarBox').onclick = () => {
            document.getElementById('mrupAvatarInput').click();
        };
        document.getElementById('mrupAvatarInput').onchange = (ev) => {
            const f = ev.target.files && ev.target.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
                pendingAvatarDataUrl = String(r.result || '');
                const box = document.getElementById('mrupAvatarBox');
                if (box) box.innerHTML = '<img src="' + esc(pendingAvatarDataUrl) + '" alt="Avatar">';
            };
            r.readAsDataURL(f);
        };

        document.getElementById('mrupBtnSave').onclick = async () => {
            const newName = document.getElementById('mrupEditName').value.trim() || p.displayName;
            const newPseudo = normalizePseudo(document.getElementById('mrupEditPseudo').value, newName);
            const newRole = document.getElementById('mrupEditRole').value.trim();
            const updated = saveProfileData({
                displayName: newName,
                pseudo: newPseudo,
                roleTitle: newRole,
                avatarDataUrl: pendingAvatarDataUrl
            });
            if (updated.mode === 'firebase' && updated.uid) {
                syncProfileToFirestore(updated.uid, updated);
            }
            closeUserProfileModal();
            if (typeof window.showToast === 'function') {
                window.showToast('Profil mis à jour (' + updated.pseudo + ').', 'success');
            }
        };

        const btnStats = document.getElementById('mrupBtnOpenStats');
        if (btnStats) {
            btnStats.onclick = () => {
                closeUserProfileModal();
                const legacyModal = document.getElementById('profileModal');
                if (legacyModal) {
                    if (typeof window.updateStats === 'function') window.updateStats();
                    if (window.QuantumLeapStudio && typeof window.QuantumLeapStudio.render === 'function') {
                        window.QuantumLeapStudio.render();
                    }
                    legacyModal.style.display = 'flex';
                }
            };
        }

        const btnConnect = document.getElementById('mrupBtnConnectCloud');
        if (btnConnect) {
            btnConnect.onclick = () => {
                closeUserProfileModal();
                openExeWizard({ isSimulation: true, startStep: 'account' });
            };
        }

        const btnLogout = document.getElementById('mrupBtnLogout');
        if (btnLogout) {
            btnLogout.onclick = async () => {
                try {
                    const sdk = await ensureFirebase();
                    if (sdk && sdk.auth) await sdk.authMod.signOut(sdk.auth);
                } catch (e) { }
                saveProfileData({ mode: 'guest', uid: null, email: '' });
                closeUserProfileModal();
                if (typeof window.showToast === 'function') {
                    window.showToast('Déconnecté du compte en ligne (passage en session locale).', 'info');
                }
            };
        }
    }

    function closeUserProfileModal() {
        const pm = document.getElementById('mrUserProfileModal');
        if (pm) pm.classList.remove('is-open');
    }

    /* ==========================================================================
       CARTE D'INTÉGRATION DANS PARAMÈTRES (SIMULATION .EXE & PROFIL)
       ========================================================================== */
    function renderSettingsInstallerCardHtml() {
        const p = loadSavedProfile();
        const isCloud = p.mode === 'firebase';
        return '' +
            '<div class="ps-section-top">' +
                '<span class="ps-section-label">Profil utilisateur &amp; Assistant d\'installation (.exe)</span>' +
            '</div>' +
            '<div class="ps-card">' +
                '<div class="ps-card-block">' +
                    '<div class="ps-kv-list">' +
                        '<div class="ps-kv-row">' +
                            '<span class="ps-kv-label">Profil actif</span>' +
                            '<div class="ps-kv-value"><strong>' + esc(p.displayName) + '</strong> &nbsp;<span style="color:#94a3b8;">(' + esc(p.pseudo) + ')</span></div>' +
                        '</div>' +
                        '<div class="ps-kv-row">' +
                            '<span class="ps-kv-label">Mode de sauvegarde</span>' +
                            '<div class="ps-kv-value" style="color:' + (isCloud ? '#86efac' : '#fcd34d') + ';">' +
                                (isCloud
                                    ? '● Synchronisé Firebase (' + esc(p.email || 'agenda-pro-ba8d2') + ')'
                                    : '● Mode Invité (Données enregistrées uniquement en local sur cet appareil)') +
                            '</div>' +
                        '</div>' +
                        '<div class="ps-kv-row">' +
                            '<span class="ps-kv-label">Répertoire d\'installation</span>' +
                            '<div class="ps-kv-value"><code>' + esc(p.installPath || 'C:\\Program Files\\MyReality\\Agenda\\') + '</code></div>' +
                        '</div>' +
                    '</div>' +
                    '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);">' +
                        '<button type="button" class="ps-add-app-btn" onclick="window.MRInstaller && window.MRInstaller.openProfileModal()">Modifier mon profil / Compte</button>' +
                        '<button type="button" class="ps-gcloud-btn" onclick="window.MRInstaller && window.MRInstaller.simulateFullExeInstall()">Simuler l\'installation &amp; lancement (.exe)</button>' +
                        '<button type="button" class="ps-gcloud-btn" onclick="window.MRInstaller && window.MRInstaller.simulateSplashLaunch()">Simuler le Splash Screen de démarrage</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    function boot() {
        applyProfileToAgendaUI(loadSavedProfile());
        // Connexion silencieuse Firebase en arrière-plan si disponible
        ensureFirebase().catch(() => { });

        const alreadyDone = localStorage.getItem(STORAGE_SETUP_DONE_KEY) === '1';
        if (!alreadyDone) {
            openExeWizard({ isSimulation: false, startStep: 'download' });
        }
    }

    window.MRInstaller = {
        simulateFullExeInstall: function () {
            openExeWizard({ isSimulation: true, startStep: 'download' });
        },
        simulateSplashLaunch: function () {
            playDesktopSplashScreen(loadSavedProfile());
        },
        openProfileModal: openUserProfileModal,
        openAccountSetup: function () {
            openExeWizard({ isSimulation: true, startStep: 'account' });
        },
        getProfile: loadSavedProfile,
        renderSettingsInstallerCardHtml: renderSettingsInstallerCardHtml
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        setTimeout(boot, 0);
    }
})();
