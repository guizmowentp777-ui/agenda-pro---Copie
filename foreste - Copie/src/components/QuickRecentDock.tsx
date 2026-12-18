import { History, Undo2 } from 'lucide-react';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getTreePreviewDataUrl } from '../engine/treeRenderer';
import type { PlacementTool, SpeciesId, StructureId } from '../types/forest';

export type RecentPick =
  | { kind: 'tree'; speciesId: SpeciesId }
  | { kind: 'structure'; structureId: StructureId };

interface QuickRecentDockProps {
  recentPicks: RecentPick[];
  activeTool: PlacementTool;
  canUndo: boolean;
  hasActiveSession: boolean;
  onPickTree: (speciesId: SpeciesId) => void;
  onPickStructure: (structureId: StructureId) => void;
  onUndo: () => void;
}

export function QuickRecentDock({
  recentPicks,
  activeTool,
  canUndo,
  hasActiveSession,
  onPickTree,
  onPickStructure,
  onUndo,
}: QuickRecentDockProps) {
  if (hasActiveSession || (recentPicks.length === 0 && !canUndo)) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 hidden lg:flex items-center gap-1.5 mr-glass rounded-2xl px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.52)] animate-float-in">
      {recentPicks.length > 0 && (
        <>
          <div
            className="pl-1.5 pr-1 flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#8FA2B7] font-semibold select-none"
            title="Dernières créations sélectionnées (clic rapide)"
          >
            <History className="w-3 h-3 text-[#C5A059]" />
            <span>Récents</span>
          </div>
          {recentPicks.map((item) => {
            if (item.kind === 'tree') {
              const spec = SPECIES_MAP[item.speciesId];
              if (!spec) return null;
              const isSelected =
                activeTool?.kind === 'tree' && activeTool.speciesId === item.speciesId;
              const thumb = getTreePreviewDataUrl(item.speciesId, 5);
              return (
                <button
                  key={`tree:${item.speciesId}`}
                  type="button"
                  onClick={() => onPickTree(item.speciesId)}
                  title={`${spec.name} — cliquer pour replanter`}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center p-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#C5A059]/28 border border-[#FFE082] shadow-[0_0_14px_rgba(255,224,130,0.3)] -translate-y-0.5'
                      : 'bg-[#091321]/80 border border-white/10 hover:border-[#C5A059]/60 hover:bg-[#13243A]'
                  }`}
                >
                  <img
                    src={thumb}
                    alt={spec.name}
                    className="max-h-8 max-w-8 object-contain"
                    draggable={false}
                  />
                </button>
              );
            }

            const def = STRUCTURES_MAP[item.structureId];
            if (!def) return null;
            const isSelected =
              activeTool?.kind === 'structure' && activeTool.structureId === item.structureId;
            const thumb = getStructurePreviewDataUrl(item.structureId, def.maxLevel);
            return (
              <button
                key={`struct:${item.structureId}`}
                type="button"
                onClick={() => onPickStructure(item.structureId)}
                title={`${def.name} (${def.width}×${def.height}) — cliquer pour reposer`}
                className={`w-10 h-10 rounded-xl flex items-center justify-center p-1 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#C5A059]/28 border border-[#FFE082] shadow-[0_0_14px_rgba(255,224,130,0.3)] -translate-y-0.5'
                    : 'bg-[#091321]/80 border border-white/10 hover:border-[#C5A059]/60 hover:bg-[#13243A]'
                }`}
              >
                <img
                  src={thumb}
                  alt={def.name}
                  className="max-h-8 max-w-8 object-contain"
                  draggable={false}
                />
              </button>
            );
          })}
        </>
      )}

      {canUndo && (
        <>
          {recentPicks.length > 0 && <div className="w-px h-6 bg-white/12 mx-0.5" />}
          <button
            type="button"
            onClick={onUndo}
            title="Annuler la dernière pose (Ctrl+Z)"
            className="h-10 px-2.5 rounded-xl bg-white/6 hover:bg-[#C5A059]/20 border border-white/10 hover:border-[#C5A059]/50 text-[#D8CFC0] hover:text-[#FFE8B3] flex items-center gap-1.5 text-[11px] font-semibold transition-all cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Annuler</span>
          </button>
        </>
      )}
    </div>
  );
}
