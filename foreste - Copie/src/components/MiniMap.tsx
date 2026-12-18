import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronDown, Map as MapIcon } from 'lucide-react';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getEffectiveFootprint, gridToWorld, worldToGridFloat } from '../engine/isoMath';
import { NATURAL_INNER_PATHS } from '../engine/naturalPaths';
import { getScenicLakes } from '../engine/outerSceneryRenderer';
import { GRID_SIZE, type ActiveSession, type PlacedStructure, type PlantedTree } from '../types/forest';

const MINI_OUTER_LAKES = getScenicLakes().map((lk) => worldToGridFloat(lk.cx, lk.cy));

export interface MiniMapViewport {
  camX: number;
  camY: number;
  zoom: number;
  viewW: number;
  viewH: number;
}

interface MiniMapProps {
  trees: Record<string, PlantedTree>;
  structures: Record<string, PlacedStructure>;
  activeSession?: ActiveSession | null;
  viewport: MiniMapViewport;
  onJumpToGrid: (gx: number, gy: number) => void;
  shiftLeftForPanel: boolean;
}

const CANVAS_W = 176;
const CANVAS_H = 112;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2 + 2;
const RX = 78;
const RY = 44;

function gridToMini(gx: number, gy: number): { x: number; y: number } {
  const u = (gx - gy) / GRID_SIZE; // -1..+1
  const v = (gx + gy) / GRID_SIZE - 1; // -1..+1
  return {
    x: CX + u * RX,
    y: CY + v * RY,
  };
}

function miniToGrid(mx: number, my: number): { gx: number; gy: number } {
  const u = (mx - CX) / RX;
  const v = (my - CY) / RY;
  const gx = Math.max(0, Math.min(GRID_SIZE - 1, ((u + v + 1) * GRID_SIZE) / 2));
  const gy = Math.max(0, Math.min(GRID_SIZE - 1, ((v + 1 - u) * GRID_SIZE) / 2));
  return { gx, gy };
}

export function MiniMap({
  trees,
  structures,
  activeSession,
  viewport,
  onJumpToGrid,
  shiftLeftForPanel,
}: MiniMapProps) {
  const [collapsed, setCollapsed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (collapsed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Outer alpine mountain belt & classic green forest valley silhouette
    const valleyGrad = ctx.createRadialGradient(CX, CY, RX * 0.65, CX, CY, RX + 14);
    valleyGrad.addColorStop(0, 'rgba(68, 134, 34, 0.5)');
    valleyGrad.addColorStop(0.75, 'rgba(34, 78, 30, 0.55)');
    valleyGrad.addColorStop(1, 'rgba(130, 165, 190, 0.45)');
    ctx.fillStyle = valleyGrad;
    ctx.beginPath();
    ctx.ellipse(CX, CY, RX + 11, RY + 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle snow mountain rim dashed accent
    ctx.strokeStyle = 'rgba(220, 238, 250, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(CX, CY, RX + 9.5, RY + 7.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 7 outer alpine glacial lakes on the minimap!
    ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
    for (let i = 0; i < MINI_OUTER_LAKES.length; i++) {
      const lp = gridToMini(MINI_OUTER_LAKES[i].gx, MINI_OUTER_LAKES[i].gy);
      ctx.beginPath();
      ctx.ellipse(lp.x, lp.y, 4.2, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 100×100 estate diamond
    const n = gridToMini(0, 0);
    const e = gridToMini(GRID_SIZE, 0);
    const s = gridToMini(GRID_SIZE, GRID_SIZE);
    const w = gridToMini(0, GRID_SIZE);

    ctx.fillStyle = '#4F8F1E';
    ctx.beginPath();
    ctx.moveTo(n.x, n.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(s.x, s.y);
    ctx.lineTo(w.x, w.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(223, 203, 170, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Organic asymmetric winding paths on minimap
    ctx.strokeStyle = 'rgba(232, 212, 176, 0.72)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const path of NATURAL_INNER_PATHS) {
      ctx.lineWidth = path.isMain ? 1.5 : 0.9;
      ctx.beginPath();
      path.points.forEach(([gx, gy], idx) => {
        const pt = gridToMini(gx, gy);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    // Structures on minimap (color-coded by theme!)
    for (const st of Object.values(structures)) {
      const def = STRUCTURES_MAP[st.structureId];
      if (!def) continue;
      const { w: fw, h: fh } = getEffectiveFootprint(def.width, def.height, st.rotation);
      const pN = gridToMini(st.x, st.y);
      const pE = gridToMini(st.x + fw, st.y);
      const pS = gridToMini(st.x + fw, st.y + fh);
      const pW = gridToMini(st.x, st.y + fh);

      if (def.category === 'water_lakes') ctx.fillStyle = '#4FC3F7';
      else if (def.category === 'specials') ctx.fillStyle = '#FFE082';
      else if (def.category === 'wonders') ctx.fillStyle = '#FFB74D';
      else if (def.category === 'gardens_farm') ctx.fillStyle = '#AED581';
      else ctx.fillStyle = '#F4E3C1';

      if (fw <= 2 && fh <= 2) {
        const c = gridToMini(st.x + fw * 0.5, st.y + fh * 0.5);
        ctx.fillRect(c.x - 1.2, c.y - 1.2, 2.4, 2.4);
      } else {
        ctx.beginPath();
        ctx.moveTo(pN.x, pN.y);
        ctx.lineTo(pE.x, pE.y);
        ctx.lineTo(pS.x, pS.y);
        ctx.lineTo(pW.x, pW.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Trees, Flowers & Carnivorous Plants on minimap
    for (const t of Object.values(trees)) {
      const sp = SPECIES_MAP[t.speciesId];
      const p = gridToMini(t.x + 0.5, t.y + 0.5);
      ctx.fillStyle = sp?.isCarnivorous
        ? '#F06292'
        : sp?.isFlower
          ? '#FFF59D'
          : '#A5D6A7';
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }

    // Live Camera Viewport Indicator
    const halfW = (viewport.viewW * 0.5) / Math.max(0.1, viewport.zoom);
    const halfH = (viewport.viewH * 0.5) / Math.max(0.1, viewport.zoom);
    const corners = [
      worldToGridFloat(viewport.camX - halfW, viewport.camY - halfH),
      worldToGridFloat(viewport.camX + halfW, viewport.camY - halfH),
      worldToGridFloat(viewport.camX + halfW, viewport.camY + halfH),
      worldToGridFloat(viewport.camX - halfW, viewport.camY + halfH),
    ].map(({ gx, gy }) => gridToMini(gx, gy));

    ctx.strokeStyle = '#FFE082';
    ctx.fillStyle = 'rgba(255, 224, 130, 0.12)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    ctx.lineTo(corners[1].x, corners[1].y);
    ctx.lineTo(corners[2].x, corners[2].y);
    ctx.lineTo(corners[3].x, corners[3].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Active Focus Session bright golden beacon on minimap
    if (activeSession) {
      const sp = gridToMini(
        activeSession.x + activeSession.footprintW * 0.5,
        activeSession.y + activeSession.footprintH * 0.5
      );
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 5.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFF9C4';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp North compass glyph
    ctx.font = '700 8px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 224, 130, 0.8)';
    ctx.textAlign = 'center';
    ctx.fillText('N', CX, 9);

    // Tiny golden dot for camera center
    const centerGrid = worldToGridFloat(viewport.camX, viewport.camY);
    const cPt = gridToMini(centerGrid.gx, centerGrid.gy);
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.arc(cPt.x, cPt.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }, [collapsed, trees, structures, activeSession, viewport]);

  const jumpFromPointer = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const my = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    const { gx, gy } = miniToGrid(mx, my);
    onJumpToGrid(gx, gy);
  };

  // Keep reference to gridToWorld imported cleanly if needed later
  void gridToWorld;

  const rightPos = shiftLeftForPanel ? 'right-4 lg:right-[392px]' : 'right-4';

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        title="Afficher la mini-carte 100×100"
        className={`fixed bottom-4 ${rightPos} z-20 mr-glass rounded-xl px-3 py-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#FFE8B3] hover:border-[#FFE082]/60 transition-all cursor-pointer hidden md:flex`}
      >
        <MapIcon className="w-3.5 h-3.5 text-[#C5A059]" />
        <span>Carte</span>
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-4 ${rightPos} z-20 mr-glass rounded-2xl p-2 flex flex-col gap-1 transition-all duration-200 hidden md:flex ${
        shiftLeftForPanel ? 'hidden lg:flex' : ''
      }`}
    >
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C5A059] flex items-center gap-1">
          <MapIcon className="w-3 h-3" />
          <span>Domaine 100×100</span>
        </span>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Réduire la mini-carte"
          className="text-[#8FA2B7] hover:text-[#F4F1EA] p-0.5 rounded cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
      <canvas
        ref={canvasRef}
        style={{ width: CANVAS_W, height: CANVAS_H }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          jumpFromPointer(e);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) jumpFromPointer(e);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        title="Cliquer ou glisser pour naviguer sur la carte 100×100"
        className="rounded-xl bg-[#07111E]/85 border border-white/8 cursor-crosshair block"
      />
    </div>
  );
}
