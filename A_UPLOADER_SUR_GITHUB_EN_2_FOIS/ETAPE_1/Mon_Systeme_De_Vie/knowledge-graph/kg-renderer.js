/* ==========================================================================
   MY REALITY · KNOWLEDGE GRAPH FORCE-DIRECTED RENDERER (kg-renderer.js)
   - Simulation physique Force-Directed avec Quadtree Barnes-Hut O(N log N)
   - Esthétique galaxie Obsidian : clusters organiques au cœur + couronne
     périphérique harmonieuse pour les nœuds isolés
   - Rendu HTML5 Canvas 2D HiDPI 60 FPS (100 → 10 000+ nœuds, frustum culling,
     LOD étiquettes, spatial hit-testing, mode création de liens par glisser)
   ========================================================================== */
(function (global) {
    'use strict';

    const KG = global.MRKnowledgeGraph = global.MRKnowledgeGraph || {};

    function hexToRgb(hex) {
        const clean = String(hex || '#ffffff').replace('#', '').trim();
        if (clean.length === 3) {
            return [
                parseInt(clean[0] + clean[0], 16) || 220,
                parseInt(clean[1] + clean[1], 16) || 220,
                parseInt(clean[2] + clean[2], 16) || 220
            ];
        }
        if (clean.length >= 6) {
            return [
                parseInt(clean.slice(0, 2), 16) || 220,
                parseInt(clean.slice(2, 4), 16) || 220,
                parseInt(clean.slice(4, 6), 16) || 220
            ];
        }
        return [220, 224, 235];
    }

    // Quadtree Barnes-Hut 2D pour répulsion O(N log N) jusqu'à 10 000+ nœuds
    class QuadNode {
        constructor(cx, cy, half) {
            this.cx = cx;
            this.cy = cy;
            this.half = half;
            this.mass = 0;
            this.comX = 0;
            this.comY = 0;
            this.body = null;
            this.nw = null;
            this.ne = null;
            this.sw = null;
            this.se = null;
        }

        isLeaf() {
            return !this.nw;
        }

        insert(b, depth) {
            if (depth > 16) {
                const total = this.mass + b.mass;
                this.comX = (this.comX * this.mass + b.x * b.mass) / total;
                this.comY = (this.comY * this.mass + b.y * b.mass) / total;
                this.mass = total;
                return;
            }
            if (this.mass === 0) {
                this.mass = b.mass;
                this.comX = b.x;
                this.comY = b.y;
                this.body = b;
                return;
            }
            if (this.isLeaf()) {
                const existing = this.body;
                this.body = null;
                this.subdivide();
                if (existing) this._insertChild(existing, depth + 1);
            }
            const total = this.mass + b.mass;
            this.comX = (this.comX * this.mass + b.x * b.mass) / total;
            this.comY = (this.comY * this.mass + b.y * b.mass) / total;
            this.mass = total;
            this._insertChild(b, depth + 1);
        }

        subdivide() {
            const q = this.half * 0.5;
            this.nw = new QuadNode(this.cx - q, this.cy - q, q);
            this.ne = new QuadNode(this.cx + q, this.cy - q, q);
            this.sw = new QuadNode(this.cx - q, this.cy + q, q);
            this.se = new QuadNode(this.cx + q, this.cy + q, q);
        }

        _insertChild(b, depth) {
            const east = b.x >= this.cx;
            const south = b.y >= this.cy;
            if (!east && !south) this.nw.insert(b, depth);
            else if (east && !south) this.ne.insert(b, depth);
            else if (!east && south) this.sw.insert(b, depth);
            else this.se.insert(b, depth);
        }

        applyRepulsion(b, strength, thetaSq, minDistSq, maxDistSq) {
            if (this.mass === 0 || this.body === b) return;
            const dx = b.x - this.comX;
            const dy = b.y - this.comY;
            let dSq = dx * dx + dy * dy;
            if (dSq > maxDistSq && this.isLeaf()) return;
            if (dSq < minDistSq) dSq = minDistSq;

            const size = this.half * 2;
            if (this.isLeaf() || (size * size) / dSq < thetaSq) {
                if (dSq > maxDistSq) return;
                const f = (strength * this.mass) / dSq;
                const invD = 1 / Math.sqrt(dSq);
                b.vx += dx * invD * f;
                b.vy += dy * invD * f;
                return;
            }
            this.nw.applyRepulsion(b, strength, thetaSq, minDistSq, maxDistSq);
            this.ne.applyRepulsion(b, strength, thetaSq, minDistSq, maxDistSq);
            this.sw.applyRepulsion(b, strength, thetaSq, minDistSq, maxDistSq);
            this.se.applyRepulsion(b, strength, thetaSq, minDistSq, maxDistSq);
        }
    }

    class KnowledgeGraphRenderer {
        constructor(canvas, callbacks) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d', { alpha: false });
            this.cb = callbacks || {};

            this.dpr = Math.min(2, global.devicePixelRatio || 1);
            this.width = 800;
            this.height = 600;

            // Caméra monde <-> écran
            this.camX = 0;
            this.camY = 0;
            this.zoom = 0.85;
            this.targetCamX = null;
            this.targetCamY = null;
            this.targetZoom = null;

            // Données graphe actives
            this.nodes = [];
            this.edges = [];
            this.nodeById = new Map();
            this.neighborsOf = new Map(); // id -> Set<id>
            this.edgesOf = new Map();     // id -> Edge[]
            this.clusterAnchors = new Map();

            // États d'interaction
            this.selectedNodeId = null;
            this.selectedEdgeId = null;
            this.hoveredNodeId = null;
            this.hoveredEdgeId = null;
            this.highlightedSet = null;   // Set<id> mis en avant (recherche / comparaison)
            this.comparisonNewNodes = null; // Set<id> créés dans la période comparée
            this.comparisonNewEdges = null; // Set<edgeId>

            this.linkMode = false;
            this.linkingFromNode = null;
            this.pointerWorldX = 0;
            this.pointerWorldY = 0;

            this.draggingNode = null;
            this.isPanning = false;
            this.panStartX = 0;
            this.panStartY = 0;
            this.panOriginCamX = 0;
            this.panOriginCamY = 0;
            this.pointerMoved = false;

            // Paramètres visuels & physiques
            this.opts = {
                themeMode: 'dark',
                colorBy: 'cluster',
                nodeSizeScale: 1.0,
                edgeWidthScale: 1.0,
                repulsionScale: 1.0,
                labelDensity: 0.65
            };

            // Simulation
            this.alpha = 0;
            this.alphaDecay = 0.022;
            this.rafId = null;
            this.needsDraw = true;
            this.posCache = new Map(); // Conserve les coordonnées entre mises à jour incrémentales

            this._bindEvents();
            this.resize();
            this._startLoop();
        }

        destroy() {
            if (this.rafId) cancelAnimationFrame(this.rafId);
            this.rafId = null;
            if (this._ro) {
                try { this._ro.disconnect(); } catch (e) { }
            }
        }

        resize() {
            if (!this.canvas || !this.canvas.parentElement) return;
            const rect = this.canvas.parentElement.getBoundingClientRect();
            const w = Math.max(200, Math.floor(rect.width));
            const h = Math.max(200, Math.floor(rect.height));
            this.dpr = Math.min(2, global.devicePixelRatio || 1);
            this.width = w;
            this.height = h;
            this.canvas.width = Math.floor(w * this.dpr);
            this.canvas.height = Math.floor(h * this.dpr);
            this.needsDraw = true;
        }

        setOptions(patch) {
            const oldRep = this.opts.repulsionScale;
            Object.assign(this.opts, patch || {});
            if (patch && patch.repulsionScale !== undefined && patch.repulsionScale !== oldRep) {
                this.reheat(0.45);
            }
            this.needsDraw = true;
        }

        setLinkMode(enabled) {
            this.linkMode = !!enabled;
            this.linkingFromNode = null;
            this.canvas.classList.toggle('is-link-mode', this.linkMode);
            this.needsDraw = true;
        }

        setComparisonHighlights(newNodeIdsSet, newEdgeIdsSet) {
            this.comparisonNewNodes = newNodeIdsSet || null;
            this.comparisonNewEdges = newEdgeIdsSet || null;
            this.needsDraw = true;
        }

        setData(nodes, edges, clusters, preserveCamera) {
            const count = nodes.length;
            const radiusUniverse = Math.max(260, Math.sqrt(count) * 44);
            this.universeRadius = radiusUniverse;

            // Calcul des ancres organiques par cluster (angle d'or Phyllotaxis)
            this.clusterAnchors.clear();
            const clList = Array.isArray(clusters) ? clusters : [];
            const goldenAngle = Math.PI * (3 - Math.sqrt(5));
            clList.forEach((cl, idx) => {
                const dist = idx === 0 ? 0 : Math.min(radiusUniverse * 0.72, (Math.sqrt(idx + 0.6) / Math.sqrt(Math.max(1, clList.length))) * radiusUniverse * 0.74);
                const ang = idx * goldenAngle;
                this.clusterAnchors.set(cl.id, {
                    x: Math.cos(ang) * dist,
                    y: Math.sin(ang) * dist,
                    color: cl.color
                });
            });

            this.nodeById.clear();
            this.neighborsOf.clear();
            this.edgesOf.clear();

            let isolatedIdx = 0;
            const isolatedTotal = Math.max(1, nodes.filter(n => (n._degree || 0) === 0).length);

            this.nodes = nodes.map((raw, i) => {
                const cached = this.posCache.get(raw.id);
                const deg = raw._degree || 0;
                const baseR = 3.2 + Math.min(13, Math.sqrt(deg) * 2.05);
                let x, y;
                if (raw.metadata && typeof raw.metadata.fx === 'number' && typeof raw.metadata.fy === 'number') {
                    x = raw.metadata.fx;
                    y = raw.metadata.fy;
                } else if (cached) {
                    x = cached.x;
                    y = cached.y;
                } else if (deg === 0) {
                    // Couronne périphérique esthétique façon Obsidian
                    const ang = (isolatedIdx / isolatedTotal) * Math.PI * 2 + (isolatedIdx % 3) * 0.04;
                    const ringR = radiusUniverse * (0.94 + (isolatedIdx % 5) * 0.022);
                    isolatedIdx++;
                    x = Math.cos(ang) * ringR;
                    y = Math.sin(ang) * ringR;
                } else {
                    const anc = this.clusterAnchors.get(raw.clusterId) || { x: 0, y: 0 };
                    const jitterAng = i * goldenAngle;
                    const jitterR = 14 + (i % 19) * 4.5;
                    x = anc.x + Math.cos(jitterAng) * jitterR;
                    y = anc.y + Math.sin(jitterAng) * jitterR;
                }

                const simNode = {
                    data: raw,
                    id: raw.id,
                    x,
                    y,
                    vx: 0,
                    vy: 0,
                    mass: 1 + Math.min(5, deg * 0.18),
                    r: baseR,
                    degree: deg,
                    pinned: !!(raw.metadata && raw.metadata.pinned),
                    isolated: deg === 0,
                    orbitalAngle: Math.atan2(y, x)
                };
                this.nodeById.set(raw.id, simNode);
                this.neighborsOf.set(raw.id, new Set());
                this.edgesOf.set(raw.id, []);
                return simNode;
            });

            this.edges = [];
            edges.forEach((e) => {
                const s = this.nodeById.get(e.source_node_id);
                const t = this.nodeById.get(e.target_node_id);
                if (!s || !t) return;
                const simEdge = {
                    data: e,
                    id: e.id,
                    source: s,
                    target: t
                };
                this.edges.push(simEdge);
                this.neighborsOf.get(s.id).add(t.id);
                this.neighborsOf.get(t.id).add(s.id);
                this.edgesOf.get(s.id).push(simEdge);
                this.edgesOf.get(t.id).push(simEdge);
            });

            // Pré-stabilisation rapide synchrone au premier chargement pour éviter tout éclatement initial
            const hadCache = this.posCache.size > Math.min(5, count * 0.3);
            if (!hadCache && count <= 2500) {
                const warmupSteps = count > 1000 ? 18 : 38;
                this.alpha = 0.9;
                for (let k = 0; k < warmupSteps; k++) {
                    this._stepPhysics();
                }
            }
            this.reheat(hadCache ? 0.28 : 0.55);

            if (!preserveCamera) {
                this.fitToView(false);
            }
            this.needsDraw = true;
        }

        reheat(alphaVal) {
            this.alpha = Math.max(this.alpha, alphaVal || 0.5);
            this.needsDraw = true;
        }

        worldToScreen(wx, wy) {
            return {
                x: (wx - this.camX) * this.zoom + this.width * 0.5,
                y: (wy - this.camY) * this.zoom + this.height * 0.5
            };
        }

        screenToWorld(sx, sy) {
            return {
                x: (sx - this.width * 0.5) / this.zoom + this.camX,
                y: (sy - this.height * 0.5) / this.zoom + this.camY
            };
        }

        fitToView(animate = true) {
            if (!this.nodes.length) {
                this.camX = 0;
                this.camY = 0;
                this.zoom = 1;
                this.needsDraw = true;
                return;
            }
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
            for (let i = 0; i < this.nodes.length; i++) {
                const n = this.nodes[i];
                if (n.x < minX) minX = n.x;
                if (n.x > maxX) maxX = n.x;
                if (n.y < minY) minY = n.y;
                if (n.y > maxY) maxY = n.y;
            }
            const pad = 80;
            const spanX = Math.max(120, maxX - minX + pad * 2);
            const spanY = Math.max(120, maxY - minY + pad * 2);
            const z = Math.max(0.1, Math.min(2.2, Math.min(this.width / spanX, this.height / spanY)));
            const cx = (minX + maxX) * 0.5;
            const cy = (minY + maxY) * 0.5;

            if (animate) {
                this.targetCamX = cx;
                this.targetCamY = cy;
                this.targetZoom = z;
            } else {
                this.camX = cx;
                this.camY = cy;
                this.zoom = z;
                this.targetCamX = null;
                this.targetCamY = null;
                this.targetZoom = null;
            }
            this.needsDraw = true;
            if (this.cb.onZoomChange) this.cb.onZoomChange(this.targetZoom || this.zoom);
        }

        zoomBy(factor, pivotScreenX, pivotScreenY) {
            const px = pivotScreenX !== undefined ? pivotScreenX : this.width * 0.5;
            const py = pivotScreenY !== undefined ? pivotScreenY : this.height * 0.5;
            const before = this.screenToWorld(px, py);
            this.zoom = Math.max(0.08, Math.min(5.5, this.zoom * factor));
            this.camX = before.x - (px - this.width * 0.5) / this.zoom;
            this.camY = before.y - (py - this.height * 0.5) / this.zoom;
            this.targetCamX = null;
            this.targetCamY = null;
            this.targetZoom = null;
            this.needsDraw = true;
            if (this.cb.onZoomChange) this.cb.onZoomChange(this.zoom);
        }

        focusOnNode(nodeId, zoomLevel) {
            const n = this.nodeById.get(nodeId);
            if (!n) return;
            this.selectedNodeId = nodeId;
            this.selectedEdgeId = null;
            this.targetCamX = n.x;
            this.targetCamY = n.y;
            this.targetZoom = Math.max(this.zoom, zoomLevel || 1.55);
            this.needsDraw = true;
        }

        focusOnCluster(clusterNodeIds) {
            if (!Array.isArray(clusterNodeIds) || !clusterNodeIds.length) return;
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, found = 0;
            clusterNodeIds.forEach((id) => {
                const n = this.nodeById.get(id);
                if (!n) return;
                found++;
                if (n.x < minX) minX = n.x;
                if (n.x > maxX) maxX = n.x;
                if (n.y < minY) minY = n.y;
                if (n.y > maxY) maxY = n.y;
            });
            if (!found) return;
            const spanX = Math.max(110, maxX - minX + 120);
            const spanY = Math.max(110, maxY - minY + 120);
            this.targetCamX = (minX + maxX) * 0.5;
            this.targetCamY = (minY + maxY) * 0.5;
            this.targetZoom = Math.max(0.25, Math.min(2.6, Math.min(this.width / spanX, this.height / spanY)));
            this.needsDraw = true;
        }

        selectNode(nodeId) {
            this.selectedNodeId = nodeId || null;
            if (nodeId) this.selectedEdgeId = null;
            this.needsDraw = true;
        }

        selectEdge(edgeId) {
            this.selectedEdgeId = edgeId || null;
            if (edgeId) this.selectedNodeId = null;
            this.needsDraw = true;
        }

        _stepPhysics() {
            const N = this.nodes.length;
            if (N === 0) return;

            const repScale = this.opts.repulsionScale || 1.0;
            const repulsion = (N > 3000 ? 150 : 290) * repScale * this.alpha;
            const springK = 0.048 * this.alpha;
            const idealLen = (N > 2000 ? 38 : 56) * Math.sqrt(repScale);
            const clusterPull = 0.032 * this.alpha;
            const haloRadius = (this.universeRadius || 320) * 0.98 * Math.sqrt(repScale);

            // 1. Construction du Quadtree Barnes-Hut
            let maxBound = haloRadius + 200;
            for (let i = 0; i < N; i++) {
                const ax = Math.abs(this.nodes[i].x);
                const ay = Math.abs(this.nodes[i].y);
                if (ax > maxBound) maxBound = ax + 50;
                if (ay > maxBound) maxBound = ay + 50;
            }
            const qt = new QuadNode(0, 0, maxBound);
            for (let i = 0; i < N; i++) {
                qt.insert(this.nodes[i], 0);
            }

            // 2. Répulsion Barnes-Hut + Attraction de cluster / Anneau périphérique
            const thetaSq = 0.64; // theta = 0.8
            const maxDistSq = (haloRadius * 1.35) * (haloRadius * 1.35);
            for (let i = 0; i < N; i++) {
                const n = this.nodes[i];
                if (n === this.draggingNode || n.pinned) continue;
                qt.applyRepulsion(n, repulsion, thetaSq, 36, maxDistSq);

                if (n.isolated) {
                    // Maintien doux sur la couronne périphérique façon Obsidian
                    const d = Math.sqrt(n.x * n.x + n.y * n.y) || 1;
                    const diff = haloRadius - d;
                    n.vx += (n.x / d) * diff * 0.045 * this.alpha;
                    n.vy += (n.y / d) * diff * 0.045 * this.alpha;
                } else {
                    const anc = this.clusterAnchors.get(n.data.clusterId);
                    if (anc) {
                        n.vx += (anc.x - n.x) * clusterPull;
                        n.vy += (anc.y - n.y) * clusterPull;
                    } else {
                        n.vx += -n.x * 0.012 * this.alpha;
                        n.vy += -n.y * 0.012 * this.alpha;
                    }
                }
            }

            // 3. Ressorts sur les connexions réelles
            for (let i = 0; i < this.edges.length; i++) {
                const e = this.edges[i];
                const s = e.source;
                const t = e.target;
                const dx = t.x - s.x;
                const dy = t.y - s.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const targetLen = s.data.clusterId === t.data.clusterId ? idealLen * 0.78 : idealLen * 1.55;
                const force = (dist - targetLen) * springK;
                const fx = (dx / dist) * force;
                const fy = (dy / dist) * force;

                if (s !== this.draggingNode && !s.pinned) {
                    s.vx += fx / s.mass;
                    s.vy += fy / s.mass;
                }
                if (t !== this.draggingNode && !t.pinned) {
                    t.vx -= fx / t.mass;
                    t.vy -= fy / t.mass;
                }
            }

            // 4. Intégration & amortissement
            const damping = 0.74;
            const maxStep = 26;
            for (let i = 0; i < N; i++) {
                const n = this.nodes[i];
                if (n === this.draggingNode || n.pinned) {
                    n.vx = 0;
                    n.vy = 0;
                    continue;
                }
                n.vx *= damping;
                n.vy *= damping;
                const sp = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
                if (sp > maxStep) {
                    n.vx = (n.vx / sp) * maxStep;
                    n.vy = (n.vy / sp) * maxStep;
                }
                n.x += n.vx;
                n.y += n.vy;
                this.posCache.set(n.id, { x: n.x, y: n.y });
            }
        }

        _startLoop() {
            const tick = () => {
                this.rafId = requestAnimationFrame(tick);

                // Animation fluide caméra
                if (this.targetCamX !== null) {
                    this.camX += (this.targetCamX - this.camX) * 0.16;
                    this.camY += (this.targetCamY - this.camY) * 0.16;
                    this.zoom += (this.targetZoom - this.zoom) * 0.16;
                    this.needsDraw = true;
                    if (Math.abs(this.targetCamX - this.camX) < 0.35 &&
                        Math.abs(this.targetCamY - this.camY) < 0.35 &&
                        Math.abs(this.targetZoom - this.zoom) < 0.004) {
                        this.camX = this.targetCamX;
                        this.camY = this.targetCamY;
                        this.zoom = this.targetZoom;
                        this.targetCamX = null;
                        this.targetCamY = null;
                        this.targetZoom = null;
                    }
                    if (this.cb.onZoomChange) this.cb.onZoomChange(this.zoom);
                }

                // Refroidissement physique intelligent (0 % CPU une fois stabilisé)
                if (this.alpha > 0.004) {
                    this._stepPhysics();
                    this.alpha *= (1 - this.alphaDecay);
                    if (this.alpha <= 0.004) this.alpha = 0;
                    this.needsDraw = true;
                }

                if (this.needsDraw) {
                    this.needsDraw = false;
                    this.draw();
                }
            };
            this.rafId = requestAnimationFrame(tick);
        }

        _getNodeColor(simNode) {
            if (this.opts.colorBy === 'type') {
                return simNode.data.color || '#FFFFFF';
            }
            return simNode.data.clusterColor || simNode.data.color || '#DCE1EB';
        }

        draw() {
            const ctx = this.ctx;
            const dpr = this.dpr;
            const W = this.width;
            const H = this.height;
            const isLight = this.opts.themeMode === 'light';

            ctx.save();
            ctx.scale(dpr, dpr);

            // Fond uniforme (anthracite sombre ou clair)
            ctx.fillStyle = isLight ? '#F3F4F8' : '#1C1D21';
            ctx.fillRect(0, 0, W, H);

            const N = this.nodes.length;
            if (N === 0) {
                ctx.fillStyle = isLight ? '#64748B' : '#737988';
                ctx.font = '500 13px Inter, "Segoe UI", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Aucune connaissance ne correspond aux filtres actifs.', W * 0.5, H * 0.5);
                ctx.restore();
                return;
            }

            const focusId = this.selectedNodeId || this.hoveredNodeId;
            const focusNeighbors = focusId ? this.neighborsOf.get(focusId) : null;
            const hasDimming = !!(focusId || this.selectedEdgeId || (this.highlightedSet && this.highlightedSet.size));

            // Bornes monde visibles (Frustum culling pour 10 000+ nœuds)
            const tl = this.screenToWorld(-60, -60);
            const br = this.screenToWorld(W + 60, H + 60);

            ctx.translate(W * 0.5, H * 0.5);
            ctx.scale(this.zoom, this.zoom);
            ctx.translate(-this.camX, -this.camY);

            // --- 1. RENDU DES CONNEXIONS ---
            const edgeScale = this.opts.edgeWidthScale || 1.0;
            const baseLineW = Math.max(0.35, (0.85 * edgeScale) / Math.pow(this.zoom, 0.35));
            const skipFarEdges = N > 5000 && this.zoom < 0.25;

            for (let i = 0; i < this.edges.length; i++) {
                const e = this.edges[i];
                const s = e.source;
                const t = e.target;

                // Frustum culling rapide de boîte englobante
                if ((s.x < tl.x && t.x < tl.x) || (s.x > br.x && t.x > br.x) ||
                    (s.y < tl.y && t.y < tl.y) || (s.y > br.y && t.y > br.y)) {
                    continue;
                }

                const isSelEdge = this.selectedEdgeId === e.id;
                const isHovEdge = this.hoveredEdgeId === e.id;
                const isIncidentFocus = focusId && (s.id === focusId || t.id === focusId);
                const isNewComp = this.comparisonNewEdges && this.comparisonNewEdges.has(e.id);

                if (skipFarEdges && !isSelEdge && !isHovEdge && !isIncidentFocus && (i % 3 !== 0)) continue;

                const isAi = e.data.origin === 'ai_semantic';
                if (isAi) ctx.setLineDash([4 / this.zoom, 4 / this.zoom]);
                else ctx.setLineDash([]);

                if (isSelEdge || isHovEdge) {
                    ctx.strokeStyle = isAi ? '#C084FC' : '#818CF8';
                    ctx.lineWidth = baseLineW * 2.6;
                } else if (isNewComp) {
                    ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
                    ctx.lineWidth = baseLineW * 1.9;
                } else if (isIncidentFocus) {
                    const rgb = hexToRgb(this._getNodeColor(s.id === focusId ? t : s));
                    ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.78)`;
                    ctx.lineWidth = baseLineW * 1.75;
                } else if (hasDimming) {
                    ctx.strokeStyle = isLight ? 'rgba(100, 116, 139, 0.06)' : 'rgba(255, 255, 255, 0.035)';
                    ctx.lineWidth = baseLineW * 0.8;
                } else {
                    ctx.strokeStyle = isAi
                        ? (isLight ? 'rgba(139, 92, 246, 0.28)' : 'rgba(192, 132, 252, 0.24)')
                        : (isLight ? 'rgba(71, 85, 105, 0.18)' : 'rgba(220, 226, 240, 0.125)');
                    ctx.lineWidth = baseLineW;
                }

                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(t.x, t.y);
                ctx.stroke();

                // Étiquette de la nature de la relation lorsqu'elle est sélectionnée ou survolée
                if (isSelEdge || isHovEdge) {
                    ctx.setLineDash([]);
                    const mx = (s.x + t.x) * 0.5;
                    const my = (s.y + t.y) * 0.5;
                    const lbl = e.data.relationship_type + (isAi ? ` (${Math.round((e.data.confidence || 0.75) * 100)}% IA)` : '');
                    const fs = Math.max(8, 10.5 / this.zoom);
                    ctx.font = `600 ${fs}px Inter, "Segoe UI", sans-serif`;
                    const tw = ctx.measureText(lbl).width;
                    const padX = 6 / this.zoom;
                    const padY = 3 / this.zoom;
                    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.95)' : 'rgba(18,19,24,0.92)';
                    ctx.fillRect(mx - tw * 0.5 - padX, my - fs * 0.6 - padY, tw + padX * 2, fs + padY * 2);
                    ctx.fillStyle = isAi ? '#D8B4FE' : '#A5B4FC';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(lbl, mx, my);
                }
            }
            ctx.setLineDash([]);

            // Aperçu de création de lien en direct (Mode Édition / Shift+Glisser)
            if (this.linkingFromNode) {
                ctx.strokeStyle = '#A855F7';
                ctx.lineWidth = 2 / this.zoom;
                ctx.setLineDash([5 / this.zoom, 4 / this.zoom]);
                ctx.beginPath();
                ctx.moveTo(this.linkingFromNode.x, this.linkingFromNode.y);
                ctx.lineTo(this.pointerWorldX, this.pointerWorldY);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            // --- 2. RENDU DES NŒUDS & ÉTIQUETTES LOD ---
            const sizeScale = this.opts.nodeSizeScale || 1.0;
            const labelDensity = this.opts.labelDensity !== undefined ? this.opts.labelDensity : 0.65;
            const selectedEdgeObj = this.selectedEdgeId ? this.edges.find(e => e.id === this.selectedEdgeId) : null;

            for (let i = 0; i < N; i++) {
                const n = this.nodes[i];
                if (n.x < tl.x || n.x > br.x || n.y < tl.y || n.y > br.y) continue;

                const isSel = this.selectedNodeId === n.id;
                const isHov = this.hoveredNodeId === n.id;
                const isNeighbor = focusNeighbors && focusNeighbors.has(n.id);
                const isEdgeEnd = selectedEdgeObj && (selectedEdgeObj.source.id === n.id || selectedEdgeObj.target.id === n.id);
                const isSearchHi = this.highlightedSet && this.highlightedSet.has(n.id);
                const isNewComp = this.comparisonNewNodes && this.comparisonNewNodes.has(n.id);
                const isActive = isSel || isHov || isNeighbor || isEdgeEnd || isSearchHi;

                let r = n.r * sizeScale;
                if (isSel) r *= 1.38;
                else if (isHov) r *= 1.24;

                const col = this._getNodeColor(n);

                // Halo lumineux discret sur sélection, survol, favori ou nouveauté temporelle
                if (isSel || isHov || isSearchHi || isNewComp || n.data.favorite) {
                    const rgb = isNewComp ? [56, 189, 248] : hexToRgb(col);
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, r * (isSel ? 2.1 : 1.7), 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${isSel ? 0.28 : 0.16})`;
                    ctx.fill();
                }

                ctx.beginPath();
                ctx.arc(n.x, n.y, r, 0, Math.PI * 2);

                if (hasDimming && !isActive) {
                    const rgb = hexToRgb(col);
                    ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`;
                } else {
                    ctx.fillStyle = col;
                }
                ctx.fill();

                if (isSel || isHov || isEdgeEnd) {
                    ctx.lineWidth = Math.max(1, 1.8 / this.zoom);
                    ctx.strokeStyle = isLight ? '#1E293B' : '#FFFFFF';
                    ctx.stroke();
                }

                // Affichage intelligent des étiquettes (LOD selon zoom, importance et densité)
                const screenR = r * this.zoom;
                const showLabel = isSel || isHov || isEdgeEnd || isSearchHi ||
                    (isNeighbor && this.zoom > 0.35) ||
                    (labelDensity > 0.05 && (
                        (n.degree >= 6 && this.zoom >= 0.42) ||
                        (this.zoom >= (1.85 - labelDensity * 1.25) && screenR >= 3.2 && N < 2500)
                    ));

                if (showLabel) {
                    const fs = Math.max(8.5, Math.min(13, 11 / Math.pow(this.zoom, 0.72)));
                    ctx.font = `${isSel || n.degree >= 6 ? '600' : '400'} ${fs}px Inter, "Segoe UI", sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'top';
                    const txt = n.data.title.length > 32 ? n.data.title.slice(0, 30) + '…' : n.data.title;
                    ctx.fillStyle = isLight
                        ? (isSel ? '#0F172A' : 'rgba(15, 23, 42, 0.82)')
                        : (isSel ? '#FFFFFF' : 'rgba(232, 236, 244, 0.84)');
                    ctx.fillText(txt, n.x, n.y + r + (3 / this.zoom));
                }
            }

            ctx.restore();
        }

        _hitTestNode(wx, wy) {
            const sizeScale = this.opts.nodeSizeScale || 1.0;
            const pad = 4 / this.zoom;
            let best = null;
            let bestDistSq = Infinity;
            for (let i = this.nodes.length - 1; i >= 0; i--) {
                const n = this.nodes[i];
                const hitR = n.r * sizeScale + pad;
                const dx = wx - n.x;
                const dy = wy - n.y;
                const dSq = dx * dx + dy * dy;
                if (dSq <= hitR * hitR && dSq < bestDistSq) {
                    best = n;
                    bestDistSq = dSq;
                }
            }
            return best;
        }

        _hitTestEdge(wx, wy) {
            if (this.nodes.length > 4000 && this.zoom < 0.35) return null;
            const tol = Math.max(4, 6 / this.zoom);
            const tolSq = tol * tol;
            let best = null;
            let bestDSq = tolSq;

            for (let i = 0; i < this.edges.length; i++) {
                const e = this.edges[i];
                const ax = e.source.x, ay = e.source.y;
                const bx = e.target.x, by = e.target.y;
                const abx = bx - ax, aby = by - ay;
                const lenSq = abx * abx + aby * aby;
                if (lenSq < 1e-4) continue;
                let t = ((wx - ax) * abx + (wy - ay) * aby) / lenSq;
                if (t < 0.04 || t > 0.96) continue;
                const px = ax + t * abx;
                const py = ay + t * aby;
                const dSq = (wx - px) * (wx - px) + (wy - py) * (wy - py);
                if (dSq < bestDSq) {
                    bestDSq = dSq;
                    best = e;
                }
            }
            return best;
        }

        _bindEvents() {
            const c = this.canvas;
            if (!c) return;

            if (typeof ResizeObserver === 'function' && c.parentElement) {
                this._ro = new ResizeObserver(() => this.resize());
                this._ro.observe(c.parentElement);
            }

            c.addEventListener('wheel', (e) => {
                e.preventDefault();
                const rect = c.getBoundingClientRect();
                const sx = e.clientX - rect.left;
                const sy = e.clientY - rect.top;
                const factor = e.deltaY < 0 ? 1.13 : 0.885;
                this.zoomBy(factor, sx, sy);
            }, { passive: false });

            c.addEventListener('pointerdown', (e) => {
                if (e.button !== 0) return;
                const rect = c.getBoundingClientRect();
                const sx = e.clientX - rect.left;
                const sy = e.clientY - rect.top;
                const w = this.screenToWorld(sx, sy);
                this.pointerWorldX = w.x;
                this.pointerWorldY = w.y;
                this.pointerMoved = false;
                this.targetCamX = null;

                const hitNode = this._hitTestNode(w.x, w.y);

                if (hitNode && (this.linkMode || e.shiftKey)) {
                    this.linkingFromNode = hitNode;
                    c.setPointerCapture(e.pointerId);
                    this.needsDraw = true;
                    return;
                }

                if (hitNode) {
                    this.draggingNode = hitNode;
                    c.setPointerCapture(e.pointerId);
                    this.reheat(0.32);
                    return;
                }

                this.isPanning = true;
                this.panStartX = e.clientX;
                this.panStartY = e.clientY;
                this.panOriginCamX = this.camX;
                this.panOriginCamY = this.camY;
                c.classList.add('is-panning');
                c.setPointerCapture(e.pointerId);
            });

            c.addEventListener('pointermove', (e) => {
                const rect = c.getBoundingClientRect();
                const sx = e.clientX - rect.left;
                const sy = e.clientY - rect.top;
                const w = this.screenToWorld(sx, sy);
                this.pointerWorldX = w.x;
                this.pointerWorldY = w.y;

                if (this.linkingFromNode) {
                    this.pointerMoved = true;
                    this.hoveredNodeId = (this._hitTestNode(w.x, w.y) || {}).id || null;
                    this.needsDraw = true;
                    return;
                }

                if (this.draggingNode) {
                    this.pointerMoved = true;
                    this.draggingNode.x = w.x;
                    this.draggingNode.y = w.y;
                    this.posCache.set(this.draggingNode.id, { x: w.x, y: w.y });
                    this.reheat(0.24);
                    this.needsDraw = true;
                    return;
                }

                if (this.isPanning) {
                    const dx = e.clientX - this.panStartX;
                    const dy = e.clientY - this.panStartY;
                    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.pointerMoved = true;
                    this.camX = this.panOriginCamX - dx / this.zoom;
                    this.camY = this.panOriginCamY - dy / this.zoom;
                    this.needsDraw = true;
                    return;
                }

                // Survol libre
                const hNode = this._hitTestNode(w.x, w.y);
                const prevHNode = this.hoveredNodeId;
                const prevHEdge = this.hoveredEdgeId;

                if (hNode) {
                    this.hoveredNodeId = hNode.id;
                    this.hoveredEdgeId = null;
                    c.classList.add('is-hover-node');
                } else {
                    this.hoveredNodeId = null;
                    const hEdge = this._hitTestEdge(w.x, w.y);
                    this.hoveredEdgeId = hEdge ? hEdge.id : null;
                    c.classList.toggle('is-hover-node', !!hEdge);
                }

                if (prevHNode !== this.hoveredNodeId || prevHEdge !== this.hoveredEdgeId) {
                    this.needsDraw = true;
                    if (this.cb.onHover) {
                        this.cb.onHover(
                            hNode ? hNode.data : null,
                            this.hoveredEdgeId ? (this.edges.find(x => x.id === this.hoveredEdgeId)?.data || null) : null,
                            sx,
                            sy
                        );
                    }
                }
            });

            const finishPointer = (e) => {
                const rect = c.getBoundingClientRect();
                const sx = e.clientX - rect.left;
                const sy = e.clientY - rect.top;
                const w = this.screenToWorld(sx, sy);

                if (this.linkingFromNode) {
                    const src = this.linkingFromNode;
                    this.linkingFromNode = null;
                    const dst = this._hitTestNode(w.x, w.y);
                    if (dst && dst.id !== src.id && this.cb.onCreateLinkRequest) {
                        this.cb.onCreateLinkRequest(src.data, dst.data);
                    }
                    this.needsDraw = true;
                    return;
                }

                if (this.draggingNode) {
                    const nd = this.draggingNode;
                    this.draggingNode = null;
                    if (!this.pointerMoved) {
                        this.selectedNodeId = nd.id;
                        this.selectedEdgeId = null;
                        if (this.cb.onSelectNode) this.cb.onSelectNode(nd.data);
                    } else if (this.cb.onNodeDragged) {
                        this.cb.onNodeDragged(nd.data, nd.x, nd.y);
                    }
                    this.needsDraw = true;
                    return;
                }

                if (this.isPanning) {
                    this.isPanning = false;
                    c.classList.remove('is-panning');
                    if (!this.pointerMoved) {
                        const hitEdge = this._hitTestEdge(w.x, w.y);
                        if (hitEdge) {
                            this.selectedEdgeId = hitEdge.id;
                            this.selectedNodeId = null;
                            if (this.cb.onSelectEdge) this.cb.onSelectEdge(hitEdge.data);
                        } else {
                            this.selectedNodeId = null;
                            this.selectedEdgeId = null;
                            if (this.cb.onClearSelection) this.cb.onClearSelection();
                        }
                        this.needsDraw = true;
                    }
                }
            };

            c.addEventListener('pointerup', finishPointer);
            c.addEventListener('dblclick', (e) => {
                const rect = c.getBoundingClientRect();
                const w = this.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
                const hit = this._hitTestNode(w.x, w.y);
                if (hit && this.cb.onDoubleClickNode) {
                    this.cb.onDoubleClickNode(hit.data);
                }
            });
        }
    }

    KG.Renderer = KnowledgeGraphRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
