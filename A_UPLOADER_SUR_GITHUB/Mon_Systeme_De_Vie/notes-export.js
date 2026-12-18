/* ==========================================================================
   MY REALITY · NOTES EXPORT STUDIO (PDF DIRECT, PDF VECTORIEL, PNG HD, WORD,
   HTML AUTONOME, MARKDOWN, TEXTE BRUT & JSON)
   - Permet de télécharger N'IMPORTE QUELLE page de Notes en 1 clic
   - Préserve le support réaliste (12 feuilles / cahiers / carnets), l'écriture
     manuscrite, les éléments Canva et les tracés libres au stylo
   - 100% local & hors-ligne (générateur binaire PDF 1.4 natif sans librairie)
   ========================================================================== */
(function (global) {
    'use strict';

    const A4_W = 1240; // A4 150 DPI
    const A4_H = 1754;
    const SHEET_BASE_W = 830;
    const SHEET_BASE_H = 1120;

    const state = {
        modalEl: null,
        targetPageId: null,
        includeHeader: true
    };

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function slugifyFilename(title) {
        const cleaned = String(title || 'note_my_reality')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9\-_ ]+/g, '')
            .trim()
            .replace(/\s+/g, '_')
            .slice(0, 56);
        return cleaned || 'note_my_reality';
    }

    function getNotesList() {
        if (typeof global.getNotesData !== 'function') return [];
        const notes = global.getNotesData();
        return (notes && Array.isArray(notes.pages)) ? notes.pages : [];
    }

    function resolvePage(pageId) {
        const pages = getNotesList();
        if (!pages.length) return null;
        if (pageId != null) {
            const found = pages.find(p => String(p.id) === String(pageId));
            if (found) return found;
        }
        const activeId = (typeof global.getCurrentNoteId === 'function') ? global.getCurrentNoteId() : null;
        if (activeId != null) {
            const cur = pages.find(p => String(p.id) === String(activeId));
            if (cur) return cur;
        }
        return pages[0];
    }

    function syncLiveEditorIfCurrent(page) {
        if (!page || !global.document) return;
        const activeId = (typeof global.getCurrentNoteId === 'function') ? global.getCurrentNoteId() : null;
        if (activeId != null && String(activeId) === String(page.id)) {
            const ed = global.document.getElementById('noteEditor');
            if (ed) page.content = ed.innerHTML;
            const tInp = global.document.getElementById('notePageTitle');
            if (tInp && tInp.value.trim()) page.title = tInp.value.trim();
        }
    }

    function triggerBlobDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = global.document.createElement('a');
        a.href = url;
        a.download = filename;
        global.document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            try { global.document.body.removeChild(a); } catch (e) { }
            try { URL.revokeObjectURL(url); } catch (e) { }
        }, 400);
    }

    function htmlToPlainLines(html) {
        if (!html) return [];
        if (global.document && global.document.createElement) {
            const tmp = global.document.createElement('div');
            tmp.innerHTML = String(html)
                .replace(/<br\s*\/?>/gi, '\n')
                .replace(/<\/(p|div|li|h1|h2|h3|h4|tr)>/gi, '\n');
            const raw = (tmp.innerText || tmp.textContent || '').replace(/\r/g, '');
            return raw.split('\n');
        }
        return String(html)
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(p|div|li|h1|h2|h3|h4|tr)>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .split('\n');
    }

    function htmlToMarkdown(page, includeHeader) {
        const lines = [];
        if (includeHeader) {
            lines.push(`# ${page.title || 'Sans titre'}`);
            const meta = [];
            if (page.folder) meta.push(`Dossier : ${page.folder}`);
            if (page.tags) meta.push(`Tags : ${page.tags}`);
            if (page.updatedAt) meta.push(`Modifié : ${page.updatedAt.slice(0, 16).replace('T', ' ')}`);
            if (meta.length) lines.push(`> ${meta.join(' · ')}`);
            lines.push('');
        }
        let body = String(page.content || '');
        body = body
            .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
            .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
            .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
            .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
            .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
            .replace(/<(s|strike|del)[^>]*>([\s\S]*?)<\/\1>/gi, '~~$2~~')
            .replace(/<hr[^>]*>/gi, '\n---\n')
            .replace(/<input[^>]*type=["']checkbox["'][^>]*checked[^>]*>/gi, '- [x] ')
            .replace(/<input[^>]*type=["']checkbox["'][^>]*>/gi, '- [ ] ')
            .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(p|div|tr)>/gi, '\n')
            .replace(/<\/(td|th)>/gi, ' | ')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        if (body) lines.push(body);

        if (Array.isArray(page.elements) && page.elements.length) {
            lines.push('');
            lines.push('---');
            lines.push('## Éléments ajoutés sur la feuille');
            page.elements.forEach(el => {
                if (el.kind === 'mod_checklist' && Array.isArray(el.items)) {
                    lines.push(`### ${el.kicker || 'Checklist'}`);
                    el.items.forEach(it => lines.push(`- [${it.d ? 'x' : ' '}] ${it.t}`));
                } else if (el.kind === 'mod_progress') {
                    lines.push(`- **${el.kicker || 'Progression'}** : ${Number(el.pct) || 0}%`);
                } else if (el.text) {
                    const prefix = el.kicker ? `**${el.kicker}** : ` : '';
                    lines.push(`- ${prefix}${String(el.text).replace(/\n+/g, ' / ')}`);
                }
            });
        }
        return lines.join('\n').trim() + '\n';
    }

    /* ======================================================================
       1. GÉNÉRATEUR BINAIRE PDF 1.4 NATIF (EMBEDDING JPEG A4 595.28×841.89pt)
       ====================================================================== */
    function base64ToUint8(b64) {
        if (typeof atob === 'function') {
            const bin = atob(b64);
            const out = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
            return out;
        }
        if (typeof Buffer !== 'undefined') {
            return new Uint8Array(Buffer.from(b64, 'base64'));
        }
        return new Uint8Array(0);
    }

    function asciiBytes(str) {
        const out = new Uint8Array(str.length);
        for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
        return out;
    }

    function buildPdfFromJpeg(jpegBytes, imgW, imgH) {
        const pageW = 595.28;
        const pageH = 841.89;
        const chunks = [];
        const offsets = [0]; // obj 0 free
        let cursor = 0;

        function pushBytes(u8) {
            chunks.push(u8);
            cursor += u8.length;
        }
        function pushStr(s) {
            pushBytes(asciiBytes(s));
        }

        pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

        // Obj 1: Catalog
        offsets.push(cursor);
        pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

        // Obj 2: Pages
        offsets.push(cursor);
        pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

        // Obj 3: Page
        offsets.push(cursor);
        pushStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

        // Obj 4: Image XObject (JPEG DCTDecode)
        offsets.push(cursor);
        pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
        pushBytes(jpegBytes);
        pushStr('\nendstream\nendobj\n');

        // Obj 5: Draw Image filling A4 page
        const drawCmd = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q\n`;
        offsets.push(cursor);
        pushStr(`5 0 obj\n<< /Length ${drawCmd.length} >>\nstream\n${drawCmd}endstream\nendobj\n`);

        // xref
        const xrefPos = cursor;
        pushStr(`xref\n0 ${offsets.length}\n`);
        pushStr('0000000000 65535 f \n');
        for (let i = 1; i < offsets.length; i++) {
            pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
        }
        pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

        const total = new Uint8Array(cursor);
        let pos = 0;
        for (let i = 0; i < chunks.length; i++) {
            total.set(chunks[i], pos);
            pos += chunks[i].length;
        }
        return total;
    }

    /* ======================================================================
       2. MOTEUR DE RENDU A4 HAUTE FIDÉLITÉ SUR CANVAS 2D (1240×1754)
          Dessine les 12 supports physiques, la manuscrite, les éléments Canva
          et les tracés libres sans jamais planter sur file:// ni CORS !
       ====================================================================== */
    function loadImageSafe(src) {
        return new Promise((resolve) => {
            if (!src || typeof Image === 'undefined') { resolve(null); return; }
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    function drawPaperBackgroundOnCanvas(ctx, paperId) {
        const W = A4_W, H = A4_H;
        const sx = W / SHEET_BASE_W; // ~1.494
        const sy = H / SHEET_BASE_H; // ~1.566
        const stepY = 32 * sy;       // ~50.1px
        const stepX = 32 * sx;       // ~47.8px

        // Base fill per support
        const bgMap = {
            blank: '#ffffff',
            seyes: '#fcfcfd',
            brouillon: '#f2ebd9',
            cahier_spirale: '#fbfcfe',
            bloc_jaune: '#fbf3b8',
            cahier_ecolier: '#faf7ee',
            bloc_millimetre: '#fffbf5',
            moleskine: '#f8f2e0',
            bullet_dot: '#faf8f4',
            carnet_cuir: '#f3e6cc',
            carnet_kraft: '#d7b78e',
            carnet_cornell: '#fbfcfd'
        };
        ctx.fillStyle = bgMap[paperId] || '#ffffff';
        ctx.fillRect(0, 0, W, H);

        if (paperId === 'seyes') {
            const marginX = 146 * sx;
            const topY = 96 * sy;
            const botY = H - 72 * sy;

            // Vertical columns right of margin
            ctx.strokeStyle = 'rgba(146, 168, 212, 0.48)';
            ctx.lineWidth = 1.2;
            for (let x = marginX + stepX; x < W; x += stepX) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            // Horizontal Séyès lines (major purple + 3 cyan interlines)
            for (let y = topY; y <= botY + 1; y += stepY) {
                ctx.strokeStyle = 'rgba(116, 106, 178, 0.58)';
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
                if (y + stepY <= botY + 1) {
                    ctx.strokeStyle = 'rgba(148, 184, 224, 0.45)';
                    ctx.lineWidth = 1;
                    for (let k = 1; k <= 3; k++) {
                        const subY = y + (stepY * k) / 4;
                        ctx.beginPath(); ctx.moveTo(0, subY); ctx.lineTo(W, subY); ctx.stroke();
                    }
                }
            }
            // Red margin
            ctx.strokeStyle = 'rgba(186, 74, 92, 0.8)';
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(marginX, 0); ctx.lineTo(marginX, H); ctx.stroke();

            // 9 Oxford multi-punch binder holes
            const hx = 25 * sx;
            const hr = 7.4 * sx;
            const circles = [116, 372, 560, 748, 1004];
            const slots = [140, 396, 690, 946];
            ctx.fillStyle = '#0d1424';
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
            ctx.lineWidth = 1.4;
            circles.forEach(cy => {
                ctx.beginPath(); ctx.arc(hx, cy * sy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            });
            slots.forEach(ty => {
                drawRoundRect(ctx, hx - hr, ty * sy, hr * 2, 34 * sy, hr);
                ctx.fill(); ctx.stroke();
            });

            // 4 Navy Oxford corner marks
            const drawCorner = (cx, cy) => {
                ctx.fillStyle = '#172b66';
                drawRoundRect(ctx, cx, cy, 34, 34, 3); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + 8, cy + 8, 18, 18);
                ctx.strokeStyle = '#172b66';
                ctx.lineWidth = 3.5;
                ctx.strokeRect(cx + 12, cy + 12, 10, 10);
            };
            drawCorner(66 * sx, 30 * sy);
            drawCorner(W - 50 * sx, 30 * sy);
            drawCorner(66 * sx, H - 54 * sy);
            drawCorner(W - 50 * sx, H - 54 * sy);
            return { padL: 158 * sx, padR: 36 * sx, padT: 100 * sy, padB: 84 * sy, lineH: stepY };
        }

        if (paperId === 'brouillon') {
            ctx.fillStyle = '#a83c3c'; ctx.fillRect(0, 0, 7, H);
            ctx.fillStyle = '#a83434'; ctx.fillRect(0, 0, W, 44);
            ctx.fillStyle = 'rgba(255,245,230,0.88)';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('CAHIER DE BROUILLON', 116 * sx, 28);
            ctx.strokeStyle = 'rgba(116,144,174,0.48)'; ctx.lineWidth = 1.2;
            for (let y = 88 * sy; y < H - 48 * sy; y += stepY) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(186,76,82,0.58)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(98 * sx, 44); ctx.lineTo(98 * sx, H); ctx.stroke();
            ctx.fillStyle = '#6b7280';
            ctx.fillRect(16, 240 * sy, 5, 56); ctx.fillRect(16, 810 * sy, 5, 56);
            return { padL: 116 * sx, padR: 36 * sx, padT: 94 * sy, padB: 72 * sy, lineH: stepY };
        }

        if (paperId === 'cahier_spirale') {
            const gx0 = 66 * sx, gy0 = 64 * sy, gw = W - 88 * sx, gh = H - 100 * sy;
            const gStep = 16 * sx;
            ctx.strokeStyle = 'rgba(114,162,206,0.4)'; ctx.lineWidth = 1;
            for (let x = gx0; x <= gx0 + gw; x += gStep) { ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy0 + gh); ctx.stroke(); }
            for (let y = gy0; y <= gy0 + gh; y += gStep) { ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx0 + gw, y); ctx.stroke(); }
            ctx.strokeRect(gx0, gy0, gw, gh);
            // Spiral wire coils
            for (let y = 26; y < H - 20; y += 50) {
                ctx.fillStyle = '#0b1120'; drawRoundRect(ctx, 48, y, 18, 18, 4); ctx.fill();
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(0, y + 6); ctx.quadraticCurveTo(28, y + 2, 56, y + 10); ctx.stroke();
            }
            return { padL: 104 * sx, padR: 36 * sx, padT: 74 * sy, padB: 68 * sy, lineH: stepY };
        }

        if (paperId === 'bloc_jaune') {
            ctx.fillStyle = '#2d1014'; ctx.fillRect(0, 0, W, 68);
            ctx.fillStyle = '#9a3412'; ctx.fillRect(0, 68, W, 5);
            [W * 0.25, W * 0.5, W * 0.75].forEach(rx => {
                ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(rx, 34, 8, 0, Math.PI * 2); ctx.fill();
            });
            ctx.strokeStyle = 'rgba(86,134,188,0.48)'; ctx.lineWidth = 1.3;
            for (let y = 102 * sy; y < H - 40 * sy; y += stepY) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(196,62,74,0.74)'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(106 * sx, 73); ctx.lineTo(106 * sx, H); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(112 * sx, 73); ctx.lineTo(112 * sx, H); ctx.stroke();
            return { padL: 128 * sx, padR: 36 * sx, padT: 108 * sy, padB: 68 * sy, lineH: stepY };
        }

        if (paperId === 'cahier_ecolier') {
            ctx.fillStyle = '#593d25'; ctx.fillRect(0, 0, 24, H);
            ctx.strokeStyle = '#7c5838'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
            const mx = 120 * sx;
            ctx.strokeStyle = 'rgba(142,162,204,0.38)'; ctx.lineWidth = 1.1;
            for (let x = mx + stepX; x < W - 8; x += stepX) { ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, H - 8); ctx.stroke(); }
            for (let y = 90 * sy; y < H - 48 * sy; y += stepY) {
                ctx.strokeStyle = 'rgba(114,104,174,0.52)'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(W - 8, y); ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(182,66,80,0.72)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(mx, 8); ctx.lineTo(mx, H - 8); ctx.stroke();
            return { padL: 136 * sx, padR: 36 * sx, padT: 96 * sy, padB: 72 * sy, lineH: stepY };
        }

        if (paperId === 'bloc_millimetre') {
            const p = 44;
            ctx.strokeStyle = 'rgba(234,154,72,0.22)'; ctx.lineWidth = 0.8;
            for (let x = p; x <= W - p; x += 12) { ctx.beginPath(); ctx.moveTo(x, p); ctx.lineTo(x, H - p); ctx.stroke(); }
            for (let y = p; y <= H - p; y += 12) { ctx.beginPath(); ctx.moveTo(p, y); ctx.lineTo(W - p, y); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(194,98,28,0.45)'; ctx.lineWidth = 1.4;
            for (let x = p; x <= W - p; x += 60) { ctx.beginPath(); ctx.moveTo(x, p); ctx.lineTo(x, H - p); ctx.stroke(); }
            for (let y = p; y <= H - p; y += 60) { ctx.beginPath(); ctx.moveTo(p, y); ctx.lineTo(W - p, y); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(194,98,28,0.72)'; ctx.lineWidth = 2; ctx.strokeRect(p, p, W - p * 2, H - p * 2);
            return { padL: 64 * sx, padR: 40 * sx, padT: 88 * sy, padB: 64 * sy, lineH: stepY };
        }

        if (paperId === 'moleskine') {
            ctx.fillStyle = '#101217'; ctx.fillRect(0, 0, 26, H);
            ctx.strokeStyle = '#16181e'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
            ctx.strokeStyle = 'rgba(128,120,102,0.4)'; ctx.lineWidth = 1.2;
            for (let y = 84 * sy; y < H - 52 * sy; y += stepY) {
                ctx.beginPath(); ctx.moveTo(44 * sx, y); ctx.lineTo(W - 68 * sx, y); ctx.stroke();
            }
            ctx.fillStyle = '#111319'; ctx.fillRect(W - 58, 0, 22, H);
            ctx.fillStyle = '#9f1239'; ctx.fillRect(W - 128, 0, 18, 112);
            return { padL: 66 * sx, padR: 84 * sx, padT: 90 * sy, padB: 74 * sy, lineH: stepY };
        }

        if (paperId === 'bullet_dot') {
            ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 22, H);
            ctx.fillStyle = 'rgba(71,85,105,0.48)';
            for (let y = 44 * sy; y < H - 44 * sy; y += stepY) {
                for (let x = 44 * sx; x < W - 36 * sx; x += 24 * sx) {
                    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
                }
            }
            return { padL: 64 * sx, padR: 48 * sx, padT: 74 * sy, padB: 68 * sy, lineH: stepY };
        }

        if (paperId === 'carnet_cuir') {
            ctx.fillStyle = '#47250f'; ctx.fillRect(0, 0, 30, H);
            ctx.strokeStyle = '#593116'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
            ctx.strokeStyle = 'rgba(138,100,56,0.38)'; ctx.lineWidth = 1.2;
            for (let y = 82 * sy; y < H - 52 * sy; y += stepY) {
                ctx.beginPath(); ctx.moveTo(52 * sx, y); ctx.lineTo(W - 38 * sx, y); ctx.stroke();
            }
            return { padL: 72 * sx, padR: 46 * sx, padT: 88 * sy, padB: 72 * sy, lineH: stepY };
        }

        if (paperId === 'carnet_kraft') {
            ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, 36, H);
            ctx.strokeStyle = '#27272a'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
            return { padL: 58 * sx, padR: 46 * sx, padT: 72 * sy, padB: 68 * sy, lineH: stepY };
        }

        if (paperId === 'carnet_cornell') {
            ctx.fillStyle = 'rgba(30,58,138,0.06)'; ctx.fillRect(0, 0, W, 82 * sy);
            ctx.fillStyle = 'rgba(241,245,249,0.6)'; ctx.fillRect(0, 82 * sy, 212 * sx, H - 186 * sy);
            ctx.fillRect(0, H - 104 * sy, W, 104 * sy);
            ctx.strokeStyle = 'rgba(30,64,175,0.5)'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(0, 82 * sy); ctx.lineTo(W, 82 * sy); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(212 * sx, 82 * sy); ctx.lineTo(212 * sx, H - 104 * sy); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, H - 104 * sy); ctx.lineTo(W, H - 104 * sy); ctx.stroke();
            ctx.strokeStyle = 'rgba(148,163,184,0.42)'; ctx.lineWidth = 1.2;
            for (let y = 104 * sy; y < H - 104 * sy; y += stepY) {
                ctx.beginPath(); ctx.moveTo(212 * sx, y); ctx.lineTo(W, y); ctx.stroke();
            }
            ctx.fillStyle = 'rgba(30,64,175,0.68)'; ctx.font = 'bold 16px sans-serif';
            ctx.fillText('MOTS-CLÉS & QUESTIONS', 24, 114 * sy);
            ctx.fillText('SYNTHÈSE & POINTS À RETENIR', 28, H - 78 * sy);
            return { padL: 232 * sx, padR: 36 * sx, padT: 110 * sy, padB: 128 * sy, lineH: stepY };
        }

        // Blank A4
        return { padL: 84, padR: 84, padT: 90, padB: 84, lineH: 42 };
    }

    function wrapCanvasLines(ctx, text, maxW) {
        const words = String(text || '').split(/\s+/);
        const lines = [];
        let cur = '';
        for (let i = 0; i < words.length; i++) {
            const w = words[i];
            const test = cur ? (cur + ' ' + w) : w;
            if (ctx.measureText(test).width > maxW && cur) {
                lines.push(cur);
                cur = w;
            } else {
                cur = test;
            }
        }
        if (cur || !lines.length) lines.push(cur);
        return lines;
    }

    async function renderPageToCanvas(page, includeHeader) {
        const canvas = global.document.createElement('canvas');
        canvas.width = A4_W;
        canvas.height = A4_H;
        const ctx = canvas.getContext('2d');
        const paperId = (page && page.paperStyle) || 'blank';
        const layout = drawPaperBackgroundOnCanvas(ctx, paperId);

        const sx = A4_W / SHEET_BASE_W;
        const sy = A4_H / SHEET_BASE_H;
        const hw = !!(page && page.handwriting);
        const ink = (page && page.inkColor) || '#22305a';
        const penStyle = (page && page.penStyle) || 'gel';
        const penNib = (page && page.penNib) || 'medium';

        // Font setup
        let fontSpec = '500 24px "Segoe UI", Arial, sans-serif';
        let strokeW = 0;
        if (hw) {
            const fam = penStyle === 'bille' ? '"Kalam", "Caveat", cursive' : '"Caveat", "Kalam", cursive';
            const fSize = penStyle === 'bille' ? 32 : 41;
            const weight = penNib === 'bold' ? '700' : (penNib === 'fine' ? '500' : '600');
            const italic = penStyle === 'plume' ? 'italic ' : '';
            fontSpec = `${italic}${weight} ${fSize}px ${fam}`;
            strokeW = penNib === 'bold' ? 1.15 : (penNib === 'fine' ? 0.25 : 0.6);
        }

        // Optional header title inside top area
        if (includeHeader && page.title) {
            ctx.save();
            ctx.fillStyle = hw ? ink : '#0f172a';
            ctx.font = hw ? `700 44px "Caveat", "Kalam", cursive` : '700 30px "Segoe UI", Arial, sans-serif';
            const headerY = paperId === 'blank' ? 62 : Math.max(54, layout.padT - 26);
            ctx.fillText(String(page.title), layout.padL, headerY, A4_W - layout.padL - layout.padR);
            ctx.restore();
        }

        // Render text lines cleanly aligned to baselines
        const maxTextW = Math.max(200, A4_W - layout.padL - layout.padR);
        const rawParagraphs = htmlToPlainLines(page.content || '');
        ctx.save();
        ctx.font = fontSpec;
        ctx.fillStyle = hw ? ink : (paperId === 'carnet_kraft' ? '#1c150e' : '#1f2a44');
        ctx.strokeStyle = ink;
        ctx.lineWidth = strokeW;

        let curY = layout.padT + (hw ? layout.lineH * 0.72 : layout.lineH * 0.65);
        let lineIdx = 0;
        const tilts = [-0.004, 0.003, -0.002, 0.0038, -0.0025];

        for (let pi = 0; pi < rawParagraphs.length; pi++) {
            const para = rawParagraphs[pi];
            const wrapped = para.trim() === '' ? [''] : wrapCanvasLines(ctx, para, maxTextW);
            for (let wi = 0; wi < wrapped.length; wi++) {
                if (curY > A4_H - layout.padB) break;
                const lineTxt = wrapped[wi];
                if (lineTxt) {
                    ctx.save();
                    if (hw) {
                        const t = tilts[lineIdx % tilts.length];
                        ctx.translate(layout.padL, curY);
                        ctx.rotate(t);
                        ctx.fillText(lineTxt, 0, 0);
                        if (strokeW > 0) ctx.strokeText(lineTxt, 0, 0);
                    } else {
                        ctx.fillText(lineTxt, layout.padL, curY);
                    }
                    ctx.restore();
                }
                curY += layout.lineH;
                lineIdx++;
            }
        }
        ctx.restore();

        // Render Freehand SVG strokes
        const strokes = Array.isArray(page.drawStrokes) ? page.drawStrokes : [];
        strokes.forEach(st => {
            if (!st.pts || st.pts.length < 2) return;
            ctx.save();
            ctx.strokeStyle = st.color || '#22305a';
            ctx.globalAlpha = Number(st.opacity) || 0.92;
            ctx.lineWidth = (Number(st.width) || 2.5) * sx;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(st.pts[0][0] * sx, st.pts[0][1] * sy);
            for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i][0] * sx, st.pts[i][1] * sy);
            ctx.stroke();
            ctx.restore();
        });

        // Render Canva Elements on top
        const els = (Array.isArray(page.elements) ? page.elements : []).slice().sort((a, b) => (a.z || 10) - (b.z || 10));
        for (let i = 0; i < els.length; i++) {
            const el = els[i];
            const x = (Number(el.x) || 0) * sx;
            const y = (Number(el.y) || 0) * sy;
            const w = (Number(el.w) || 120) * sx;
            const h = (Number(el.h) || 80) * sy;
            const rot = ((Number(el.rot) || 0) * Math.PI) / 180;

            ctx.save();
            ctx.globalAlpha = el.opacity != null ? Number(el.opacity) : 1;
            ctx.translate(x + w / 2, y + h / 2);
            if (rot) ctx.rotate(rot);
            ctx.translate(-w / 2, -h / 2);

            if (el.kind === 'sticky' || el.kind === 'bristol') {
                ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
                ctx.fillStyle = el.fill || '#fef08a';
                drawRoundRect(ctx, 0, 0, w, h, 8); ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = '#1f2937';
                ctx.font = '600 28px "Caveat", cursive';
                const ls = wrapCanvasLines(ctx, el.text || '', w - 28);
                ls.forEach((l, li) => ctx.fillText(l, 14, 38 + li * 30));
            } else if (el.kind === 'washi' || el.kind === 'highlight') {
                ctx.fillStyle = el.fill || 'rgba(250,204,21,0.45)';
                ctx.fillRect(0, 0, w, h);
            } else if (el.kind === 'badge') {
                ctx.fillStyle = el.fill || '#2563eb';
                drawRoundRect(ctx, 0, 0, w, h, h / 2); ctx.fill();
                ctx.fillStyle = el.textColor || '#ffffff';
                ctx.font = 'bold 20px sans-serif';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(el.text || '', w / 2, h / 2);
            } else if (el.kind === 'stamp') {
                ctx.strokeStyle = el.stroke || '#b91c1c';
                ctx.lineWidth = 4.5;
                drawRoundRect(ctx, 2, 2, w - 4, h - 4, 8); ctx.stroke();
                ctx.fillStyle = el.stroke || '#b91c1c';
                ctx.font = '900 24px sans-serif';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(el.text || '', w / 2, h / 2);
            } else if (el.kind === 'sticker' || el.kind === 'stars') {
                ctx.fillStyle = el.stroke || '#d97706';
                ctx.font = `${Math.round(Math.min(w, h) * 0.62)}px "Segoe UI Emoji", sans-serif`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(el.text || '⭐', w / 2, h / 2);
            } else if (el.kind === 'mod_photo') {
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 16;
                ctx.fillRect(0, 0, w, h);
                ctx.shadowColor = 'transparent';
                if (el.imgData) {
                    const im = await loadImageSafe(el.imgData);
                    if (im) ctx.drawImage(im, 12, 12, w - 24, h - 52);
                }
                ctx.fillStyle = '#475569'; ctx.font = '600 24px "Caveat", cursive';
                ctx.textAlign = 'center'; ctx.fillText(el.text || '', w / 2, h - 14);
            } else if (el.kind === 'shape') {
                ctx.fillStyle = el.fill || 'rgba(37,99,235,0.14)';
                ctx.strokeStyle = el.stroke || '#2563eb';
                ctx.lineWidth = 3;
                if (el.shape === 'circle') {
                    ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                } else if (el.shape === 'triangle') {
                    ctx.beginPath(); ctx.moveTo(w / 2, 3); ctx.lineTo(w - 3, h - 3); ctx.lineTo(3, h - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
                } else if (el.shape === 'diamond') {
                    ctx.beginPath(); ctx.moveTo(w / 2, 3); ctx.lineTo(w - 3, h / 2); ctx.lineTo(w / 2, h - 3); ctx.lineTo(3, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
                } else {
                    drawRoundRect(ctx, 2, 2, w - 4, h - 4, el.shape === 'rrect' ? 16 : 3); ctx.fill(); ctx.stroke();
                }
                if (el.text) {
                    ctx.fillStyle = el.textColor || '#1e293b';
                    ctx.font = 'bold 21px sans-serif';
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(el.text, w / 2, h / 2);
                }
            } else if (el.kind === 'line') {
                ctx.strokeStyle = el.stroke || '#1d4ed8';
                ctx.lineWidth = 4;
                if (el.shape === 'line_dashed') ctx.setLineDash([12, 8]);
                ctx.beginPath(); ctx.moveTo(4, h / 2); ctx.lineTo(w - 4, h / 2); ctx.stroke();
                ctx.setLineDash([]);
                if (String(el.shape).includes('arrow')) {
                    ctx.beginPath(); ctx.moveTo(w - 18, h / 2 - 10); ctx.lineTo(w - 4, h / 2); ctx.lineTo(w - 18, h / 2 + 10); ctx.stroke();
                }
            } else {
                // Module cards (KPI, progress, checklist, quote, step, goal, matrix, callout)
                ctx.fillStyle = 'rgba(255,255,255,0.95)';
                ctx.strokeStyle = el.stroke || '#2563eb';
                ctx.lineWidth = 2.5;
                drawRoundRect(ctx, 0, 0, w, h, 10); ctx.fill(); ctx.stroke();
                ctx.fillStyle = el.stroke || '#2563eb';
                ctx.font = 'bold 16px sans-serif';
                if (el.kicker) ctx.fillText(el.kicker, 16, 26);
                ctx.fillStyle = '#0f172a';
                ctx.font = el.kind === 'mod_kpi' ? '900 34px sans-serif' : '600 20px sans-serif';
                if (el.kind === 'mod_progress') {
                    const pct = Math.max(0, Math.min(100, Number(el.pct) || 0));
                    ctx.fillStyle = '#e2e8f0'; drawRoundRect(ctx, 16, h - 32, w - 32, 16, 8); ctx.fill();
                    ctx.fillStyle = el.stroke || '#2563eb'; drawRoundRect(ctx, 16, h - 32, ((w - 32) * pct) / 100, 16, 8); ctx.fill();
                    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(pct + '%', w - 66, 28);
                } else if (el.kind === 'mod_checklist' && Array.isArray(el.items)) {
                    ctx.font = '600 18px sans-serif';
                    el.items.forEach((it, idx) => {
                        ctx.fillText((it.d ? '☑ ' : '☐ ') + it.t, 16, 54 + idx * 28);
                    });
                } else if (el.text) {
                    const ls = wrapCanvasLines(ctx, el.text, w - 32);
                    ls.forEach((l, li) => ctx.fillText(l, 16, (el.kicker ? 58 : 34) + li * 26));
                }
            }
            ctx.restore();
        }

        return canvas;
    }

    /* ======================================================================
       3. GÉNÉRATEUR HTML AUTONOME & IMPRESSION PDF VECTORIELLE A4
       ====================================================================== */
    function buildStandaloneHtmlDocument(page, includeHeader, autoPrint) {
        const paperId = page.paperStyle || 'blank';
        const hw = !!page.handwriting;
        const penStyle = page.penStyle || 'gel';
        const penNib = page.penNib || 'medium';
        const ink = page.inkColor || '#22305a';

        let notesPaperCss = '';
        try {
            if (global.document && global.document.styleSheets) {
                for (let i = 0; i < global.document.styleSheets.length; i++) {
                    const ss = global.document.styleSheets[i];
                    if (ss.href && ss.href.includes('notes-paper.css')) {
                        notesPaperCss = Array.from(ss.cssRules || []).map(r => r.cssText).join('\n');
                        break;
                    }
                }
            }
        } catch (e) { }

        const chromeHtml = (global.NotesStationery && typeof global.NotesStationery.buildSheetChromeHtml === 'function')
            ? global.NotesStationery.buildSheetChromeHtml(paperId)
            : '';

        const strokesSvg = (Array.isArray(page.drawStrokes) ? page.drawStrokes : []).map(st => {
            if (!st.pts || st.pts.length < 2) return '';
            const d = 'M' + st.pts.map(p => p[0] + ',' + p[1]).join(' L');
            return `<path d="${d}" fill="none" stroke="${esc(st.color)}" stroke-width="${Number(st.width) || 2.5}" stroke-opacity="${Number(st.opacity) || 0.92}" stroke-linecap="round" stroke-linejoin="round"/>`;
        }).join('');

        const elsHtml = (Array.isArray(page.elements) ? page.elements : []).map((el, idx) => {
            const rot = Number(el.rot) || 0;
            const op = el.opacity != null ? Number(el.opacity) : 1;
            const z = el.z != null ? Number(el.z) : (10 + idx);
            let inner = '';
            if (el.kind === 'sticky') inner = `<div class="nc-sticky" style="background:${esc(el.fill || '#fef08a')};"><div class="nc-el-text">${esc(el.text || '')}</div></div>`;
            else if (el.kind === 'stamp') inner = `<div class="nc-stamp" style="color:${esc(el.stroke || '#b91c1c')};"><div class="nc-el-text" style="color:inherit;">${esc(el.text || '')}</div></div>`;
            else if (el.kind === 'badge') inner = `<div style="width:100%;height:100%;border-radius:99px;background:${esc(el.fill || '#2563eb')};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:12px;">${esc(el.text || '')}</div>`;
            else if (el.kind === 'sticker' || el.kind === 'stars') inner = `<div style="font-size:${Math.round(Math.min(el.w || 60, el.h || 60) * 0.65)}px;">${esc(el.text || '')}</div>`;
            else if (el.kind === 'mod_photo' && el.imgData) inner = `<div class="nc-photo-frame"><img src="${esc(el.imgData)}" alt=""><div style="font-size:13px;color:#475569;">${esc(el.text || '')}</div></div>`;
            else inner = `<div class="nc-module-card" style="border-color:${esc(el.stroke || '#2563eb')};">${el.kicker ? `<div class="nc-mod-kicker">${esc(el.kicker)}</div>` : ''}<div style="font-size:13px;font-weight:600;">${esc(el.text || '')}</div></div>`;
            return `<div class="nc-el" style="left:${Math.round(el.x)}px;top:${Math.round(el.y)}px;width:${Math.round(el.w)}px;height:${Math.round(el.h)}px;transform:rotate(${rot}deg);opacity:${op};z-index:${z};">${inner}</div>`;
        }).join('');

        const stageCls = `notes-paper-stage paper-${esc(paperId)} ${paperId !== 'blank' ? 'is-physical-sheet' : ''} ${hw ? ('is-handwriting pen-' + esc(penStyle) + ' nib-' + esc(penNib)) : ''}`;
        const titleBanner = includeHeader
            ? `<div style="padding:10px 0 6px;font-family:Inter,system-ui,sans-serif;color:#334155;font-size:12px;text-align:center;"><strong>${esc(page.title || 'Sans titre')}</strong>${page.folder ? ' · ' + esc(page.folder) : ''}${page.updatedAt ? ' · ' + esc(page.updatedAt.slice(0, 10)) : ''}</div>`
            : '';

        return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>${esc(page.title || 'Note My Reality')}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Kalam:wght@400;700&family=Shadows+Into+Light+Two&display=swap" rel="stylesheet">
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
html, body { margin: 0; padding: 0; background: ${autoPrint ? '#ffffff' : '#0b1120'}; font-family: "Segoe UI", Inter, sans-serif; }
${notesPaperCss}
#notePaperStage { padding: ${autoPrint ? '0' : '24px'} !important; background: ${autoPrint ? '#ffffff' : '#0b1120'} !important; border: none !important; overflow: visible !important; }
#noteSheetFrame { width: 830px !important; max-width: 830px !important; min-height: 1120px !important; margin: 0 auto !important; ${autoPrint ? 'box-shadow:none !important;' : ''} }
#notePaperStage.paper-blank #noteEditor { min-height: 1120px !important; border: ${autoPrint ? 'none' : '1px solid #d0d5dd'} !important; border-radius: 0 !important; }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden;">
  <defs>
    <filter id="mrRealInkFilter" x="-3%" y="-3%" width="106%" height="106%">
      <feTurbulence type="fractalNoise" baseFrequency="0.042 0.068" numOctaves="2" seed="7" result="inkNoise" />
      <feDisplacementMap in="SourceGraphic" in2="inkNoise" scale="1.12" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>
${autoPrint ? '' : titleBanner}
<div id="notePaperStage" class="${stageCls}" style="--note-ink-color:${esc(ink)};">
  <div id="noteSheetFrame" class="notes-sheet-frame">
    <div id="noteSheetChrome" class="notes-sheet-chrome">${chromeHtml}</div>
    <svg id="noteDrawSvg" class="notes-draw-svg" viewBox="0 0 830 1120" preserveAspectRatio="none">${strokesSvg}</svg>
    <div id="noteEditor">${page.content || ''}</div>
    <div id="noteCanvasLayer" class="notes-canvas-layer">${elsHtml}</div>
  </div>
</div>
${autoPrint ? `<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},450);});</script>` : ''}
</body>
</html>`;
    }

    /* ======================================================================
       4. ACTIONS D'EXPORT POUR CHAQUE FORMAT
       ====================================================================== */
    async function exportAsDirectPdf(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        if (global.document && global.document.fonts && global.document.fonts.ready) {
            try { await global.document.fonts.ready; } catch (e) { }
        }
        const canvas = await renderPageToCanvas(page, includeHeader);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        const b64 = dataUrl.split(',')[1] || '';
        const jpegBytes = base64ToUint8(b64);
        const pdfBytes = buildPdfFromJpeg(jpegBytes, canvas.width, canvas.height);
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.pdf`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement PDF : ${page.title}`);
        return true;
    }

    function exportAsVectorPrintPdf(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        // Assurer que le chrome du support est généré si c'est une autre page
        if (global.NotesStationery && typeof global.NotesStationery.onOpenPage === 'function' && String(global.getCurrentNoteId && global.getCurrentNoteId()) !== String(page.id)) {
            if (typeof global.openNotePage === 'function') global.openNotePage(page.id);
        }
        const htmlDoc = buildStandaloneHtmlDocument(page, includeHeader, true);
        const iframe = global.document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
        global.document.body.appendChild(iframe);
        const doc = iframe.contentWindow && iframe.contentWindow.document;
        if (doc) {
            doc.open();
            doc.write(htmlDoc);
            doc.close();
            setTimeout(() => {
                try {
                    iframe.contentWindow.focus();
                    iframe.contentWindow.print();
                } catch (e) { }
                setTimeout(() => { try { global.document.body.removeChild(iframe); } catch (e) { } }, 4000);
            }, 550);
        }
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Impression / PDF vectoriel : ${page.title}`);
        return true;
    }

    async function exportAsPng(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        if (global.document && global.document.fonts && global.document.fonts.ready) {
            try { await global.document.fonts.ready; } catch (e) { }
        }
        const canvas = await renderPageToCanvas(page, includeHeader);
        const dataUrl = canvas.toDataURL('image/png');
        const b64 = dataUrl.split(',')[1] || '';
        const bytes = base64ToUint8(b64);
        const blob = new Blob([bytes], { type: 'image/png' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.png`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement PNG HD : ${page.title}`);
        return true;
    }

    function exportAsWordDoc(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        const hw = !!page.handwriting;
        const fontFam = hw ? "'Segoe Print', 'Bradley Hand', cursive" : "'Calibri', 'Segoe UI', Arial, sans-serif";
        const ink = hw ? (page.inkColor || '#22305a') : '#1e293b';
        const headerBlock = includeHeader
            ? `<h1 style="margin:0 0 6px;color:#0f172a;font-size:22pt;">${esc(page.title || 'Sans titre')}</h1>
               <p style="margin:0 0 18px;color:#64748b;font-size:9.5pt;border-bottom:1px solid #cbd5e1;padding-bottom:8px;">
                 ${page.folder ? esc(page.folder) + ' · ' : ''}${page.tags ? 'Tags : ' + esc(page.tags) + ' · ' : ''}${page.updatedAt ? esc(page.updatedAt.slice(0, 10)) : ''}
               </p>`
            : '';
        const extraElements = (Array.isArray(page.elements) && page.elements.length)
            ? `<hr style="margin:24px 0 12px;"><h3 style="color:#1e3a8a;">Éléments de la feuille</h3><ul>${page.elements.filter(e => e.text || e.kicker).map(e => `<li>${e.kicker ? `<strong>${esc(e.kicker)} :</strong> ` : ''}${esc(e.text || '')}</li>`).join('')}</ul>`
            : '';
        const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(page.title || 'Note')}</title></head>
<body style="font-family:${fontFam};color:${esc(ink)};font-size:${hw ? '14pt' : '11pt'};line-height:1.6;">
${headerBlock}
<div>${page.content || ''}</div>
${extraElements}
</body></html>`;
        const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword;charset=utf-8' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.doc`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement Word (.doc) : ${page.title}`);
        return true;
    }

    function exportAsHtml(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        const htmlDoc = buildStandaloneHtmlDocument(page, includeHeader, false);
        const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.html`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement HTML autonome : ${page.title}`);
        return true;
    }

    function exportAsMarkdown(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        const md = htmlToMarkdown(page, includeHeader);
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.md`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement Markdown (.md) : ${page.title}`);
        return true;
    }

    function exportAsTxt(pageId, includeHeader) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        const head = includeHeader
            ? `${page.title || 'Sans titre'}\n${'='.repeat(Math.min(50, (page.title || 'Note').length))}\n${page.folder ? 'Dossier : ' + page.folder + '\n' : ''}${page.tags ? 'Tags : ' + page.tags + '\n' : ''}\n`
            : '';
        const body = htmlToPlainLines(page.content || '').join('\n').trim();
        const blob = new Blob([head + body + '\n'], { type: 'text/plain;charset=utf-8' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.txt`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement Texte (.txt) : ${page.title}`);
        return true;
    }

    function exportAsJson(pageId) {
        const page = resolvePage(pageId);
        if (!page) return false;
        syncLiveEditorIfCurrent(page);
        const blob = new Blob([JSON.stringify(page, null, 2)], { type: 'application/json;charset=utf-8' });
        triggerBlobDownload(blob, `${slugifyFilename(page.title)}.json`);
        if (typeof global.logActivity === 'function') global.logActivity('Notes', `Téléchargement JSON : ${page.title}`);
        return true;
    }

    /* ======================================================================
       5. MODALE STUDIO DE TÉLÉCHARGEMENT (POUR N'IMPORTE QUELLE PAGE)
       ====================================================================== */
    function closeModal() {
        if (state.modalEl && state.modalEl.parentNode) {
            state.modalEl.parentNode.removeChild(state.modalEl);
        }
        state.modalEl = null;
    }

    function openModal(pageId) {
        closeModal();
        const pages = getNotesList();
        const page = resolvePage(pageId);
        if (!page) {
            if (typeof global.showToast === 'function') global.showToast('Créez ou sélectionnez d’abord une page de note à télécharger.', 'info');
            return;
        }
        syncLiveEditorIfCurrent(page);
        state.targetPageId = page.id;

        if (!global.document || !global.document.body) return;
        const pInfo = (global.NotesStationery && typeof global.NotesStationery.getPaperInfo === 'function')
            ? global.NotesStationery.getPaperInfo(page.paperStyle || 'blank')
            : { icon: '📄', name: 'Feuille blanche' };

        const formats = [
            { id: 'pdf_direct', ico: '📄', badge: '.PDF', name: 'PDF Direct (Téléchargement)', desc: 'Télécharge immédiatement un fichier .pdf A4 avec votre feuille, manuscrite, éléments & dessins.' },
            { id: 'pdf_vector', ico: '🖨️', badge: 'A4 HD', name: 'PDF Vectoriel / Imprimer', desc: 'Mise en page A4 vectorielle exacte (texte sélectionnable & impression haute qualité).' },
            { id: 'png', ico: '🖼️', badge: '.PNG', name: 'Image Haute Définition', desc: 'Exporte la feuille entière en image PNG nette prête à envoyer ou partager.' },
            { id: 'word', ico: '📘', badge: '.DOC', name: 'Document Word', desc: 'Ouvrable directement dans Microsoft Word, Google Docs et LibreOffice.' },
            { id: 'html', ico: '🌐', badge: '.HTML', name: 'Page Web Autonome', desc: 'Fichier HTML complet conservant le design de la feuille et les éléments.' },
            { id: 'md', ico: '📋', badge: '.MD', name: 'Markdown Structuré', desc: 'Idéal pour Notion, Obsidian, GitHub ou archivage léger.' },
            { id: 'txt', ico: '📃', badge: '.TXT', name: 'Texte Brut', desc: 'Contenu texte universel ultra-léger lisible partout.' },
            { id: 'json', ico: '💾', badge: '.JSON', name: 'Sauvegarde Page Complète', desc: 'Archive complète de cette page (métadonnées, support, éléments, traits).' }
        ];

        const wrap = global.document.createElement('div');
        wrap.id = 'noteExportModal';
        wrap.className = 'notes-exp-backdrop';
        wrap.innerHTML = `
            <div class="notes-exp-dialog" onclick="event.stopPropagation()">
                <div class="notes-exp-head">
                    <div>
                        <h3>⬇️ Télécharger une page de Notes</h3>
                        <p>Choisissez la page et le format souhaité (PDF, PNG, Word, HTML, Markdown, Texte, JSON).</p>
                    </div>
                    <button type="button" class="ned-close" id="noteExpCloseBtn" title="Fermer">✕</button>
                </div>

                <div class="notes-exp-target-row">
                    <label class="notes-exp-sel-wrap">
                        <span>Page à télécharger</span>
                        <select id="noteExpPageSelect" class="notes-exp-select">
                            ${pages.map(p => `<option value="${esc(p.id)}" ${String(p.id) === String(page.id) ? 'selected' : ''}>${esc((p.folder ? p.folder + ' — ' : '') + (p.title || 'Sans titre'))}</option>`).join('')}
                        </select>
                    </label>
                    <div class="notes-exp-meta-pill" id="noteExpMetaPill">
                        ${esc(pInfo.icon + ' ' + pInfo.name)}${page.handwriting ? ' · ✒️ Manuscrite' : ''}
                    </div>
                </div>

                <div class="notes-exp-grid">
                    ${formats.map(f => `
                        <button type="button" class="notes-exp-card ${f.id === 'pdf_direct' ? 'is-featured' : ''}" data-exp-fmt="${f.id}">
                            <div class="notes-exp-card-top">
                                <span class="notes-exp-ico">${f.ico}</span>
                                <strong>${esc(f.name)}</strong>
                                <span class="notes-exp-badge">${esc(f.badge)}</span>
                            </div>
                            <span class="notes-exp-desc">${esc(f.desc)}</span>
                        </button>`).join('')}
                </div>

                <div class="notes-exp-foot">
                    <label class="notes-exp-opt-chk">
                        <input type="checkbox" id="noteExpIncludeHead" ${state.includeHeader ? 'checked' : ''}>
                        <span>Inclure le titre en en-tête du document</span>
                    </label>
                    <button type="button" class="notes-exp-all-btn" id="noteExpAllBtn">📦 Exporter toutes les notes (.json)</button>
                </div>
            </div>`;

        wrap.addEventListener('click', (e) => { if (e.target === wrap) closeModal(); });
        global.document.body.appendChild(wrap);
        state.modalEl = wrap;

        const closeBtn = wrap.querySelector('#noteExpCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', closeModal);

        const sel = wrap.querySelector('#noteExpPageSelect');
        if (sel) {
            sel.addEventListener('change', () => {
                state.targetPageId = sel.value;
                const p = resolvePage(state.targetPageId);
                const pill = wrap.querySelector('#noteExpMetaPill');
                if (p && pill) {
                    const info = (global.NotesStationery && typeof global.NotesStationery.getPaperInfo === 'function')
                        ? global.NotesStationery.getPaperInfo(p.paperStyle || 'blank')
                        : { icon: '📄', name: 'Feuille blanche' };
                    pill.textContent = `${info.icon} ${info.name}${p.handwriting ? ' · ✒️ Manuscrite' : ''}`;
                }
            });
        }

        const headChk = wrap.querySelector('#noteExpIncludeHead');
        if (headChk) headChk.addEventListener('change', () => { state.includeHeader = headChk.checked; });

        const allBtn = wrap.querySelector('#noteExpAllBtn');
        if (allBtn) {
            allBtn.addEventListener('click', () => {
                closeModal();
                if (typeof global.exportAllNotes === 'function') global.exportAllNotes();
            });
        }

        wrap.querySelectorAll('[data-exp-fmt]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const fmt = btn.getAttribute('data-exp-fmt');
                const pid = state.targetPageId;
                const inc = state.includeHeader;
                closeModal();
                if (fmt === 'pdf_direct') await exportAsDirectPdf(pid, inc);
                else if (fmt === 'pdf_vector') exportAsVectorPrintPdf(pid, inc);
                else if (fmt === 'png') await exportAsPng(pid, inc);
                else if (fmt === 'word') exportAsWordDoc(pid, inc);
                else if (fmt === 'html') exportAsHtml(pid, inc);
                else if (fmt === 'md') exportAsMarkdown(pid, inc);
                else if (fmt === 'txt') exportAsTxt(pid, inc);
                else if (fmt === 'json') exportAsJson(pid);
            });
        });
    }

    if (typeof global.addEventListener === 'function') {
        global.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape' && state.modalEl) {
                ev.preventDefault();
                ev.stopImmediatePropagation();
                closeModal();
            }
        }, true);
    }

    global.NotesExport = {
        openModal,
        closeModal,
        exportAsDirectPdf,
        exportAsVectorPrintPdf,
        exportAsPng,
        exportAsWordDoc,
        exportAsHtml,
        exportAsMarkdown,
        exportAsTxt,
        exportAsJson,
        buildPdfFromJpeg,
        htmlToMarkdown
    };
})(typeof window !== 'undefined' ? window : globalThis);
