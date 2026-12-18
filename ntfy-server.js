/**
 * SERVEUR AGENDA & PLANIFICATEUR DE NOTIFICATIONS PUSH NTFY (ntfy.sh)
 * - Sert l'application d'agenda (Mon_Systeme_De_Vie) sur http://localhost:3456
 * - Persistance locale atomique sur disque (ntfy-alarms-db.json) : aucune alarme perdue au redémarrage
 * - Planificateur serveur vérifiant toutes les 15 secondes les alarmes arrivées à échéance
 * - Zéro doublon strict (verrou en mémoire + état persistant sent: false -> sent: true)
 * - Synchronisation temps réel : création, modification d'heure/texte et suppression immédiate
 */

'use strict';

const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3456;
const HOST = process.env.HOST || '127.0.0.1';
const CHECK_INTERVAL_MS = 15000; // Vérification toutes les 15 secondes
const NTFY_BASE_URL = process.env.NTFY_BASE_URL || 'https://ntfy.sh';

const ROOT_DIR = __dirname;
const WEB_DIR = path.join(ROOT_DIR, 'Mon_Systeme_De_Vie');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'ntfy-alarms-db.json');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

/* ==========================================================================
   1. PERSISTANCE LOCALE FIABLE & ATOMIQUE (ZÉRO PERTE AU REDÉMARRAGE)
   ========================================================================== */
function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function loadDatabase() {
    ensureDataDir();
    if (!fs.existsSync(DB_FILE)) {
        const initial = { version: 1, updatedAt: new Date().toISOString(), alarms: {} };
        fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
        return initial;
    }
    try {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || typeof parsed.alarms !== 'object' || Array.isArray(parsed.alarms)) {
            return { version: 1, updatedAt: new Date().toISOString(), alarms: {} };
        }
        return parsed;
    } catch (err) {
        console.error('[ntfy-server] Erreur lecture DB, création d\'une base propre:', err.message);
        return { version: 1, updatedAt: new Date().toISOString(), alarms: {} };
    }
}

let db = loadDatabase();
const inFlightIds = new Set();

function saveDatabase() {
    ensureDataDir();
    db.updatedAt = new Date().toISOString();
    const tmpFile = DB_FILE + '.tmp.' + process.pid;
    const payload = JSON.stringify(db, null, 2);
    fs.writeFileSync(tmpFile, payload, 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
}

/* ==========================================================================
   2. VALIDATION TOPIC & ENVOI HTTP POST VERS https://ntfy.sh/<topic>
   ========================================================================== */
function isValidTopic(topic) {
    return typeof topic === 'string' && /^agenda-[a-zA-Z0-9_-]{8,64}$/.test(topic.trim());
}

/**
 * Encode un en-tête HTTP pour ntfy.sh :
 * - Si pur ASCII imprimable, conservé tel quel
 * - Si accents / emojis UTF-8, encodé selon RFC 2047 (=?UTF-8?B?...?=) supporté nativement par ntfy.sh
 */
function encodeNtfyHeader(str) {
    const clean = String(str || 'Rappel Agenda').replace(/[\r\n]+/g, ' ').trim() || 'Rappel Agenda';
    if (/^[\x20-\x7E]+$/.test(clean)) {
        return clean;
    }
    return '=?UTF-8?B?' + Buffer.from(clean, 'utf8').toString('base64') + '?=';
}

function sendNtfyPush({ topic, title, message, priority = 'urgent', tags = 'alarm_clock' }) {
    return new Promise((resolve, reject) => {
        if (!isValidTopic(topic)) {
            return reject(new Error('Identifiant de canal (topic) invalide.'));
        }
        const targetUrl = new URL('/' + encodeURIComponent(topic.trim()), NTFY_BASE_URL);
        const bodyBuf = Buffer.from(String(message || title || 'Rappel Agenda'), 'utf8');
        const client = targetUrl.protocol === 'http:' ? http : https;

        const req = client.request(
            targetUrl,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Content-Length': bodyBuf.length,
                    'Title': encodeNtfyHeader(title || 'Rappel Agenda'),
                    'Priority': priority,
                    'Tags': tags
                },
                timeout: 12000
            },
            (res) => {
                const chunks = [];
                res.on('data', (c) => chunks.push(c));
                res.on('end', () => {
                    const respText = Buffer.concat(chunks).toString('utf8');
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve({ ok: true, status: res.statusCode, response: respText });
                    } else {
                        reject(new Error(`ntfy.sh HTTP ${res.statusCode}: ${respText.slice(0, 200)}`));
                    }
                });
            }
        );

        req.on('timeout', () => {
            req.destroy(new Error('Délai dépassé lors de la connexion à ntfy.sh'));
        });
        req.on('error', (err) => reject(err));
        req.write(bodyBuf);
        req.end();
    });
}

/* ==========================================================================
   3. GESTION DES ALARMES (FUSEAU HORAIRE EXACT, ZÉRO DOUBLON, SYNC)
   ========================================================================== */
function makeAlarmKey(topic, eventId) {
    return `${topic}::${String(eventId)}`;
}

function upsertAlarmRecord(raw) {
    const topic = String(raw.topic || '').trim();
    const eventId = String(raw.eventId || '').trim();
    if (!isValidTopic(topic) || !eventId) return null;

    const triggerAtMs = Number(raw.triggerAtMs);
    if (!Number.isFinite(triggerAtMs) || triggerAtMs <= 0) return null;

    const taskText = String(raw.taskText || raw.title || '').trim();
    if (!taskText) return null;
    const title = String(raw.title || taskText || 'Rappel Agenda').trim();
    const dateStr = String(raw.dateStr || '').trim();
    const alarmTime = String(raw.alarmTime || '').trim();
    const timezone = String(raw.timezone || 'UTC').trim();

    const key = makeAlarmKey(topic, eventId);
    const existing = db.alarms[key];
    const now = Date.now();

    // Si l'alarme existait déjà :
    // - Si l'heure cible (triggerAtMs) a été déplacée dans le futur, on réarme sent = false.
    // - Si l'heure cible n'a pas changé et qu'elle a déjà été envoyée (sent: true), on conserve sent = true (zéro doublon !).
    let sent = false;
    let sentAt = null;
    if (existing) {
        const sameTimestamp = Math.abs(Number(existing.triggerAtMs) - triggerAtMs) < 1000;
        if (sameTimestamp && existing.sent === true) {
            sent = true;
            sentAt = existing.sentAt || new Date().toISOString();
        } else if (triggerAtMs > now - 30000) {
            // Nouvelle heure future (ou présente à la minute près) -> prête à sonner
            sent = false;
            sentAt = null;
        } else if (existing.sent === true) {
            sent = true;
            sentAt = existing.sentAt || new Date().toISOString();
        }
    } else {
        // Nouvelle alarme : si l'utilisateur crée une tâche sur une date/heure passée depuis longtemps (> 5 min),
        // on évite de faire sonner une vieille archive, sauf si c'est l'heure actuelle (tolérance 2 min).
        if (triggerAtMs < now - 2 * 60 * 1000 && raw.allowPastImmediate !== true) {
            sent = true;
            sentAt = 'skipped-past';
        }
    }

    const rawPrio = String(raw.priority || 'urgent').trim().toLowerCase();
    const priority = (rawPrio === 'normal' || rawPrio === 'default') ? 'default' : (rawPrio === 'high' ? 'high' : 'urgent');
    const tags = String(raw.tags || (priority === 'urgent' ? 'alarm_clock' : 'bell')).trim() || 'alarm_clock';
    const source = raw.source === 'reminder' ? 'reminder' : 'agenda';

    const record = {
        key,
        eventId,
        topic,
        title,
        taskText,
        dateStr,
        alarmTime,
        timezone,
        triggerAtMs,
        priority,
        tags,
        source,
        sent,
        sentAt,
        lastError: null,
        updatedAt: new Date().toISOString()
    };

    db.alarms[key] = record;
    return record;
}

async function checkAndDispatchDueAlarms() {
    const now = Date.now();
    const entries = Object.values(db.alarms);
    let dirty = false;

    for (const alarm of entries) {
        if (!alarm || alarm.sent === true) continue;
        if (inFlightIds.has(alarm.key)) continue;
        if (now < Number(alarm.triggerAtMs)) continue;

        // L'heure exacte est atteinte ou dépassée : verrouillage immédiat anti-doublon
        inFlightIds.add(alarm.key);
        try {
            await sendNtfyPush({
                topic: alarm.topic,
                title: alarm.title || 'Rappel Agenda',
                message: alarm.taskText,
                priority: alarm.priority || 'urgent',
                tags: alarm.tags || 'alarm_clock'
            });
            // Passage immédiat à sent: true et sauvegarde sur disque pour ne jamais renvoyer 2 fois
            if (db.alarms[alarm.key]) {
                db.alarms[alarm.key].sent = true;
                db.alarms[alarm.key].sentAt = new Date().toISOString();
                db.alarms[alarm.key].lastError = null;
                dirty = true;
                saveDatabase();
                dirty = false;
            }
            console.log(`[ntfy-server] 🔔 Alarme envoyée sur ${alarm.topic} (${alarm.dateStr} ${alarm.alarmTime}) : "${alarm.taskText}"`);
        } catch (err) {
            console.error(`[ntfy-server] Échec d'envoi pour ${alarm.key}:`, err.message);
            if (db.alarms[alarm.key]) {
                db.alarms[alarm.key].lastError = err.message;
                dirty = true;
            }
        } finally {
            inFlightIds.delete(alarm.key);
        }
    }

    if (dirty) {
        saveDatabase();
    }
}

/* ==========================================================================
   4. SERVEUR HTTP + API REST + SERVEUR DE FICHIERS STATIQUES
   ========================================================================== */
function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function sendJson(res, statusCode, payload) {
    setCorsHeaders(res);
    const body = Buffer.from(JSON.stringify(payload), 'utf8');
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store'
    });
    res.end(body);
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let total = 0;
        req.on('data', (chunk) => {
            total += chunk.length;
            if (total > 2 * 1024 * 1024) {
                req.destroy();
                reject(new Error('Payload trop volumineux'));
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (!chunks.length) return resolve({});
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            } catch (e) {
                reject(new Error('JSON invalide'));
            }
        });
        req.on('error', reject);
    });
}

function serveStaticFile(req, res, pathname) {
    let relPath = decodeURIComponent(pathname || '/');
    if (relPath === '/' || relPath === '/index.html') {
        relPath = '/00_TABLEAU_DE_BORD.html';
    }
    const safePath = path.normalize(path.join(WEB_DIR, relPath));
    if (!safePath.startsWith(WEB_DIR)) {
        res.writeHead(403);
        res.end('Accès refusé');
        return;
    }

    fs.stat(safePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Fichier introuvable');
            return;
        }
        const ext = path.extname(safePath).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
            'Content-Type': mime,
            'Content-Length': stat.size,
            'Cache-Control': 'no-cache'
        });
        fs.createReadStream(safePath).pipe(res);
    });
}

const server = http.createServer(async (req, res) => {
    setCorsHeaders(res);
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;

    try {
        // 1. Santé du serveur & génération de topic sécurisé si besoin
        if (pathname === '/api/ntfy/health' && req.method === 'GET') {
            const topic = parsedUrl.searchParams.get('topic') || '';
            const userAlarms = isValidTopic(topic)
                ? Object.values(db.alarms).filter((a) => a.topic === topic)
                : [];
            return sendJson(res, 200, {
                ok: true,
                serverTimeMs: Date.now(),
                checkIntervalSec: CHECK_INTERVAL_MS / 1000,
                ntfyBaseUrl: NTFY_BASE_URL,
                pendingCount: userAlarms.filter((a) => !a.sent).length,
                totalCount: userAlarms.length
            });
        }

        if (pathname === '/api/ntfy/generate-topic' && req.method === 'POST') {
            const rand = crypto.randomBytes(10).toString('hex');
            return sendJson(res, 200, { ok: true, topic: `agenda-${rand}` });
        }

        // 2. Notification de test immédiate en 1 clic
        if (pathname === '/api/ntfy/test' && req.method === 'POST') {
            const body = await readJsonBody(req);
            const topic = String(body.topic || '').trim();
            if (!isValidTopic(topic)) {
                return sendJson(res, 400, { ok: false, error: 'Canal (topic) invalide.' });
            }
            const title = body.title || 'Test Agenda réussi !';
            const message = body.message || 'Parfait ! Votre téléphone est bien relié à votre Agenda. Vos prochaines tâches sonneront ici à l’heure exacte.';
            const priority = body.priority === 'default' ? 'default' : (body.priority === 'high' ? 'high' : 'urgent');
            const tags = String(body.tags || 'alarm_clock').trim() || 'alarm_clock';
            await sendNtfyPush({
                topic,
                title,
                message,
                priority,
                tags
            });
            return sendJson(res, 200, { ok: true, topic, sentAt: new Date().toISOString() });
        }

        // 3. Liste des alarmes d'un utilisateur (topic privé)
        if (pathname === '/api/ntfy/alarms' && req.method === 'GET') {
            const topic = String(parsedUrl.searchParams.get('topic') || '').trim();
            if (!isValidTopic(topic)) {
                return sendJson(res, 400, { ok: false, error: 'Canal invalide.' });
            }
            const alarms = Object.values(db.alarms)
                .filter((a) => a.topic === topic)
                .sort((a, b) => a.triggerAtMs - b.triggerAtMs);
            return sendJson(res, 200, { ok: true, alarms });
        }

        // 4. Création ou mise à jour immédiate d'une alarme unitaire
        if (pathname === '/api/ntfy/alarms' && (req.method === 'POST' || req.method === 'PUT')) {
            const body = await readJsonBody(req);
            const rec = upsertAlarmRecord(body);
            if (!rec) {
                return sendJson(res, 400, { ok: false, error: 'Paramètres d’alarme incomplets ou invalides.' });
            }
            saveDatabase();
            // Vérification immédiate au cas où l'heure choisie est maintenant
            setImmediate(() => { checkAndDispatchDueAlarms().catch(() => {}); });
            return sendJson(res, 200, { ok: true, alarm: rec });
        }

        // 5. Synchronisation différentielle complète (met à jour textes/heures modifiés et supprime les cases effacées)
        if (pathname === '/api/ntfy/alarms/sync' && req.method === 'POST') {
            const body = await readJsonBody(req);
            const topic = String(body.topic || '').trim();
            if (!isValidTopic(topic)) {
                return sendJson(res, 400, { ok: false, error: 'Canal invalide.' });
            }
            const incoming = Array.isArray(body.alarms) ? body.alarms : [];
            const keepKeys = new Set();
            let upserted = 0;

            for (const item of incoming) {
                const rec = upsertAlarmRecord(Object.assign({}, item, { topic }));
                if (rec) {
                    keepKeys.add(rec.key);
                    upserted++;
                }
            }

            let removed = 0;
            for (const key of Object.keys(db.alarms)) {
                const existing = db.alarms[key];
                if (existing && existing.topic === topic && !keepKeys.has(key)) {
                    delete db.alarms[key];
                    removed++;
                }
            }

            saveDatabase();
            setImmediate(() => { checkAndDispatchDueAlarms().catch(() => {}); });
            return sendJson(res, 200, { ok: true, upserted, removed, activeTotal: keepKeys.size });
        }

        // 6. Suppression immédiate d'une alarme spécifique
        if (pathname.startsWith('/api/ntfy/alarms/') && req.method === 'DELETE') {
            const eventId = decodeURIComponent(pathname.slice('/api/ntfy/alarms/'.length));
            const topic = String(parsedUrl.searchParams.get('topic') || '').trim();
            if (!isValidTopic(topic) || !eventId) {
                return sendJson(res, 400, { ok: false, error: 'Canal ou identifiant manquant.' });
            }
            const key = makeAlarmKey(topic, eventId);
            const existed = Boolean(db.alarms[key]);
            if (existed) {
                delete db.alarms[key];
                saveDatabase();
            }
            return sendJson(res, 200, { ok: true, deleted: existed });
        }

        // Fichiers statiques de l'application Agenda
        if (req.method === 'GET' || req.method === 'HEAD') {
            return serveStaticFile(req, res, pathname);
        }

        sendJson(res, 404, { ok: false, error: 'Route introuvable' });
    } catch (err) {
        console.error('[ntfy-server] Erreur API:', err);
        sendJson(res, 500, { ok: false, error: err.message || 'Erreur interne du serveur' });
    }
});

// Démarrage du planificateur toutes les 15 secondes
const schedulerTimer = setInterval(() => {
    checkAndDispatchDueAlarms().catch((err) => {
        console.error('[ntfy-server] Erreur planificateur:', err.message);
    });
}, CHECK_INTERVAL_MS);
if (schedulerTimer.unref) schedulerTimer.unref();

server.listen(PORT, HOST, () => {
    console.log('==================================================================');
    console.log(`🚀 Agenda + Serveur Push ntfy démarré sur : http://localhost:${PORT}`);
    console.log(`⏱️  Planificateur actif (vérification toutes les ${CHECK_INTERVAL_MS / 1000}s)`);
    console.log(`💾 Base persistante : ${DB_FILE}`);
    console.log('==================================================================');
    // Vérifie dès le démarrage les alarmes en attente
    checkAndDispatchDueAlarms().catch(() => {});
});
