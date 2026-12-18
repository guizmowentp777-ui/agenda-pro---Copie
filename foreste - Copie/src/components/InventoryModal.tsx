import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  Crosshair,
  Flame,
  Flower2,
  Landmark,
  MapPin,
  Move,
  Package,
  Search,
  Sparkles,
  Trash2,
  Trees,
  X,
} from 'lucide-react';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getTreePreviewDataUrl } from '../engine/treeRenderer';
import type {
  GrowthLevel,
  InventoryItem,
  PlacedStructure,
  PlantedTree,
} from '../types/forest';
import { formatFocusDuration } from '../utils/storage';

interface InventoryModalProps {
  open: boolean;
  onClose: () => void;
  trees: Record<string, PlantedTree>;
  structures: Record<string, PlacedStructure>;
  inventory: InventoryItem[];
  onLocateTree: (tree: PlantedTree) => void;
  onLocateStructure: (structure: PlacedStructure) => void;
  onMoveTree: (tree: PlantedTree) => void;
  onMoveStructure: (structure: PlacedStructure) => void;
  onStashTree: (tree: PlantedTree) => void;
  onStashStructure: (structure: PlacedStructure) => void;
  onPlaceFromInventory: (item: InventoryItem) => void;
  onDeleteFromInventory: (itemId: string) => void;
  onOpenVault: () => void;
}

type InventoryTab = 'all' | 'reserve' | 'structures' | 'plants';

interface UnifiedOwnedEntry {
  uid: string;
  location: 'reserve' | 'map';
  entityKind: 'tree' | 'structure';
  isFlower?: boolean;
  isCarnivorous?: boolean;
  name: string;
  subtitle: string;
  sizeLabel: string;
  accentColor: string;
  level: number;
  maxLevel: number;
  isCompleted: boolean;
  investedSeconds: number;
  coords?: { x: number; y: number };
  previewKey: string;
  tree?: PlantedTree;
  structure?: PlacedStructure;
  reserveItem?: InventoryItem;
}

export function InventoryModal({
  open,
  onClose,
  trees,
  structures,
  inventory,
  onLocateTree,
  onLocateStructure,
  onMoveTree,
  onMoveStructure,
  onStashTree,
  onStashStructure,
  onPlaceFromInventory,
  onDeleteFromInventory,
  onOpenVault,
}: InventoryModalProps) {
  const [tab, setTab] = useState<InventoryTab>('all');
  const [query, setQuery] = useState('');
  const [onlyCompleted, setOnlyCompleted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const allOwned = useMemo<UnifiedOwnedEntry[]>(() => {
    const entries: UnifiedOwnedEntry[] = [];

    // 1. Reserve items (ready to place immediately!)
    for (const item of inventory) {
      const invested = item.sessions.reduce((s, x) => s + x.durationSeconds, 0);
      if (item.kind === 'tree') {
        const spec = SPECIES_MAP[item.speciesId];
        if (!spec) continue;
        entries.push({
          uid: `res-${item.id}`,
          location: 'reserve',
          entityKind: 'tree',
          isFlower: spec.isFlower,
          isCarnivorous: spec.isCarnivorous,
          name: spec.name,
          subtitle: spec.isCarnivorous
            ? 'Carnivore spéciale · En réserve'
            : spec.isFlower
              ? 'Fleur en réserve'
              : 'Arbre en réserve',
          sizeLabel: '1×1',
          accentColor: spec.accentColor,
          level: item.growthLevel,
          maxLevel: 5,
          isCompleted: item.growthLevel >= 5,
          investedSeconds: invested,
          previewKey: `tree:${item.speciesId}:${item.growthLevel}`,
          reserveItem: item,
        });
      } else {
        const def = STRUCTURES_MAP[item.structureId];
        if (!def) continue;
        entries.push({
          uid: `res-${item.id}`,
          location: 'reserve',
          entityKind: 'structure',
          name: def.name,
          subtitle: `${def.categoryLabel} · En réserve`,
          sizeLabel: `${def.width}×${def.height}`,
          accentColor: def.accentColor,
          level: item.level,
          maxLevel: def.maxLevel,
          isCompleted: def.maxLevel === 0 || item.level >= def.maxLevel,
          investedSeconds: invested,
          previewKey: `struct:${item.structureId}:${item.level}`,
          reserveItem: item,
        });
      }
    }

    // 2. Placed structures on the 100×100 map
    for (const st of Object.values(structures)) {
      const def = STRUCTURES_MAP[st.structureId];
      if (!def) continue;
      const invested = st.sessions.reduce((s, x) => s + x.durationSeconds, 0);
      const isCompleted = def.maxLevel === 0 || st.level >= def.maxLevel;
      entries.push({
        uid: `map-s-${st.id}`,
        location: 'map',
        entityKind: 'structure',
        name: def.name,
        subtitle: def.categoryLabel,
        sizeLabel: `${def.width}×${def.height}`,
        accentColor: def.accentColor,
        level: st.level,
        maxLevel: def.maxLevel,
        isCompleted,
        investedSeconds: invested,
        coords: { x: st.x, y: st.y },
        previewKey: `struct:${st.structureId}:${st.level}`,
        structure: st,
      });
    }

    // 3. Placed trees & flowers on the 100×100 map
    for (const t of Object.values(trees)) {
      const spec = SPECIES_MAP[t.speciesId];
      if (!spec) continue;
      const invested = t.sessions.reduce((s, x) => s + x.durationSeconds, 0);
      entries.push({
        uid: `map-t-${t.id}`,
        location: 'map',
        entityKind: 'tree',
        isFlower: spec.isFlower,
        isCarnivorous: spec.isCarnivorous,
        name: spec.name,
        subtitle: spec.isCarnivorous
          ? 'Carnivore spéciale'
          : spec.isFlower
            ? 'Fleur · 25 min'
            : spec.rarity,
        sizeLabel: '1×1',
        accentColor: spec.accentColor,
        level: t.growthLevel,
        maxLevel: 5,
        isCompleted: t.growthLevel >= 5,
        investedSeconds: invested,
        coords: { x: t.x, y: t.y },
        previewKey: `tree:${t.speciesId}:${t.growthLevel}`,
        tree: t,
      });
    }

    return entries;
  }, [inventory, structures, trees]);

  const stats = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let reserve = 0;
    let mapStructures = 0;
    let mapPlants = 0;
    for (const e of allOwned) {
      if (e.isCompleted) completed++;
      else inProgress++;
      if (e.location === 'reserve') reserve++;
      else if (e.entityKind === 'structure') mapStructures++;
      else mapPlants++;
    }
    return {
      total: allOwned.length,
      completed,
      inProgress,
      reserve,
      mapStructures,
      mapPlants,
    };
  }, [allOwned]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    let list = allOwned;
    if (tab === 'reserve') list = list.filter((e) => e.location === 'reserve');
    else if (tab === 'structures')
      list = list.filter((e) => e.location === 'map' && e.entityKind === 'structure');
    else if (tab === 'plants')
      list = list.filter((e) => e.location === 'map' && e.entityKind === 'tree');

    if (onlyCompleted) {
      list = list.filter((e) => e.isCompleted);
    }

    if (normalizedQuery) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(normalizedQuery) ||
          e.subtitle.toLowerCase().includes(normalizedQuery) ||
          e.sizeLabel.includes(normalizedQuery)
      );
    }
    return list;
  }, [allOwned, tab, onlyCompleted, normalizedQuery]);

  // Progressive micro-batch preview thumbnails (12/frame -> smooth on low-end PCs!)
  const [previews, setPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let cursor = 0;
    const uniqueKeys: { key: string; entry: UnifiedOwnedEntry }[] = [];
    const seen = new Set<string>();
    for (const entry of filtered) {
      if (!seen.has(entry.previewKey)) {
        seen.add(entry.previewKey);
        uniqueKeys.push({ key: entry.previewKey, entry });
      }
    }

    const step = () => {
      if (cancelled || cursor >= uniqueKeys.length) return;
      const batch: Record<string, string> = {};
      const end = Math.min(uniqueKeys.length, cursor + 12);
      for (let i = cursor; i < end; i++) {
        const { key, entry } = uniqueKeys[i];
        if (entry.entityKind === 'tree') {
          const spId = entry.tree?.speciesId ?? (entry.reserveItem?.kind === 'tree' ? entry.reserveItem.speciesId : null);
          if (spId) {
            batch[key] = getTreePreviewDataUrl(spId, entry.level as GrowthLevel, Boolean(entry.tree?.isWithered));
          }
        } else {
          const stId =
            entry.structure?.structureId ??
            (entry.reserveItem?.kind === 'structure' ? entry.reserveItem.structureId : null);
          if (stId) {
            batch[key] = getStructurePreviewDataUrl(stId, entry.level);
          }
        }
      }
      cursor = end;
      setPreviews((prev) => ({ ...prev, ...batch }));
      if (cursor < uniqueKeys.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    let rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [open, filtered]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 lg:p-6 bg-[#040911]/82 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1160px] h-[88vh] flex flex-col overflow-hidden rounded-[28px] border border-[#C5A059]/45 bg-gradient-to-b from-[#0E1B2D]/98 via-[#0A1422]/98 to-[#070E18]/99 shadow-[0_28px_90px_rgba(0,0,0,0.85)] animate-float-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#C5A059]/20 bg-gradient-to-r from-[#14253C]/85 via-[#0E1B2C]/90 to-[#142235]/85 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#80DEEA] via-[#26C6DA] to-[#00838F] flex items-center justify-center text-[#07131E] shadow-[0_0_24px_rgba(77,208,225,0.35)] shrink-0">
              <Package className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F6F2E9] tracking-wide">
                  Mon Inventaire
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-400/18 text-cyan-200 border border-cyan-300/35">
                  {stats.total} {stats.total > 1 ? 'éléments détenus' : 'élément détenu'}
                </span>
              </div>
              <p className="text-xs text-[#9AB0C6] mt-0.5 truncate">
                Retrouvez tout ce que vous possédez sur la carte et en réserve — déplacez, rangez ou reposez librement vos créations achevées.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[#9BB0C6] hover:text-[#F4F1EA] hover:bg-white/12 hover:border-[#C5A059]/45 transition-all shrink-0 cursor-pointer"
            aria-label="Fermer l’inventaire"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* KPI Strip + Tabs + Search */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-white/8 bg-[#091320]/85 flex flex-col gap-3 shrink-0">
          {/* 4 Quick Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-xl px-3 py-2 bg-[#0D1A2B]/90 border border-white/8 flex items-center justify-between">
              <span className="text-[11px] text-[#8FA2B7]">Total détenu</span>
              <span className="text-sm font-bold text-[#F4F1EA] tabular-nums">{stats.total}</span>
            </div>
            <div className="rounded-xl px-3 py-2 bg-[#0D1A2B]/90 border border-[#C5A059]/25 flex items-center justify-between">
              <span className="text-[11px] text-[#FFE082] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Achevés (5/5)
              </span>
              <span className="text-sm font-bold text-[#FFE082] tabular-nums">{stats.completed}</span>
            </div>
            <div className="rounded-xl px-3 py-2 bg-[#0D1A2B]/90 border border-cyan-400/25 flex items-center justify-between">
              <span className="text-[11px] text-cyan-200 flex items-center gap-1">
                <Archive className="w-3.5 h-3.5" />
                En réserve
              </span>
              <span className="text-sm font-bold text-cyan-200 tabular-nums">{stats.reserve}</span>
            </div>
            <div className="rounded-xl px-3 py-2 bg-[#0D1A2B]/90 border border-white/8 flex items-center justify-between">
              <span className="text-[11px] text-[#9BB0C6] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                En cours
              </span>
              <span className="text-sm font-bold text-[#D5E1EC] tabular-nums">{stats.inProgress}</span>
            </div>
          </div>

          {/* Filter Tabs + Search */}
          <div className="flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: `Tout (${stats.total})`, icon: Package },
                  { id: 'reserve', label: `En réserve (${stats.reserve})`, icon: Archive },
                  { id: 'structures', label: `Structures posées (${stats.mapStructures})`, icon: Landmark },
                  { id: 'plants', label: `Arbres & Fleurs (${stats.mapPlants})`, icon: Trees },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#C5A059]/25 text-[#FFF2C4] border border-[#C5A059]/55'
                        : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA] hover:bg-white/10 border border-white/6'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlyCompleted((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  onlyCompleted
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                    : 'bg-white/5 text-[#8FA2B7] hover:text-[#F4F1EA] border border-white/6'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Terminés (5/5) uniquement</span>
              </button>
            </div>

            <div className="relative w-full sm:w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#7F94AB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher dans mes possessions…"
                className="w-full pl-8.5 pr-8 py-1.5 rounded-xl bg-[#070E18] border border-white/12 focus:border-[#C5A059] focus:outline-none text-xs text-[#F4F1EA] placeholder:text-[#5E7389]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F94AB] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Owned Cards Grid */}
        <div className="flex-1 overflow-y-auto forest-scroll p-4 sm:p-5">
          {filtered.length === 0 ? (
            <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center gap-3 text-[#8FA2B7]">
              <Package className="w-10 h-10 text-[#C5A059]/60" />
              <div>
                <div className="text-sm font-semibold text-[#F4F1EA]">
                  {stats.total === 0
                    ? 'Votre inventaire est encore vide'
                    : tab === 'reserve'
                      ? 'Aucun élément rangé en réserve pour le moment'
                      : 'Aucun élément ne correspond à ce filtre'}
                </div>
                <p className="text-xs mt-1 max-w-md">
                  {tab === 'reserve'
                    ? 'Cliquez sur « Ranger » sur n’importe quel bâtiment, arbre ou fleur terminé (5/5) pour le stocker ici et le reposer plus tard sans perdre son niveau !'
                    : 'Ouvrez le Coffre pour choisir votre première plante, petite fleur ou structure à construire.'}
                </p>
              </div>
              {stats.total === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVault();
                  }}
                  className="mr-gold-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Landmark className="w-4 h-4" />
                  <span>Ouvrir le Coffre</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filtered.map((entry) => {
                const imgUrl = previews[entry.previewKey];
                const isReserve = entry.location === 'reserve';

                return (
                  <div
                    key={entry.uid}
                    className={`rounded-2xl p-3 flex flex-col gap-2.5 border transition-all ${
                      isReserve
                        ? 'bg-gradient-to-b from-[#13293E]/95 to-[#0B1726]/98 border-cyan-400/35'
                        : entry.isCompleted
                          ? 'bg-gradient-to-b from-[#16263A]/92 to-[#0B1524]/96 border-[#C5A059]/32'
                          : 'bg-[#0E1A2B]/85 border-white/10'
                    }`}
                  >
                    {/* Header badges */}
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          isReserve
                            ? 'bg-cyan-400/18 text-cyan-200 border border-cyan-300/35'
                            : 'bg-white/8 text-[#CBD6E2] border border-white/10'
                        }`}
                      >
                        {isReserve ? (
                          <>
                            <Archive className="w-2.5 h-2.5" />
                            <span>En réserve</span>
                          </>
                        ) : (
                          <>
                            <MapPin className="w-2.5 h-2.5 text-[#C5A059]" />
                            <span className="font-mono">
                              ({(entry.coords?.x ?? 0) + 1}, {(entry.coords?.y ?? 0) + 1})
                            </span>
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/8 text-[#B8C7D6]">
                          {entry.sizeLabel}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            entry.isCompleted
                              ? 'bg-[#C5A059]/22 text-[#FFE082] border border-[#FFE082]/35'
                              : 'bg-amber-500/15 text-amber-200 border border-amber-400/25'
                          }`}
                        >
                          {entry.maxLevel === 0
                            ? 'Libre'
                            : entry.isCompleted
                              ? '5/5 ★'
                              : `Niv. ${entry.level}/5`}
                        </span>
                      </div>
                    </div>

                    {/* Preview Podium */}
                    <div
                      className="h-[88px] w-full rounded-xl border border-white/7 flex items-center justify-center p-2 overflow-hidden"
                      style={{
                        background: `radial-gradient(circle at 50% 62%, ${entry.accentColor}22 0%, rgba(14,27,44,0.85) 58%, rgba(7,14,24,0.96) 100%)`,
                      }}
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={entry.name}
                          className="max-h-[78px] max-w-[120px] object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-14 h-12 rounded-lg bg-white/5 animate-pulse" />
                      )}
                    </div>

                    {/* Title + metadata */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {entry.isCarnivorous && <Flame className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />}
                        {entry.isFlower && <Flower2 className="w-3.5 h-3.5 text-pink-300 shrink-0" />}
                        <span className="text-[13px] font-bold text-[#F4F1EA] truncate">
                          {entry.name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[#8FA2B7] mt-0.5">
                        <span className="truncate">{entry.subtitle}</span>
                        {entry.investedSeconds > 0 && (
                          <span className="text-[#FFE082] font-medium shrink-0 tabular-nums">
                            {formatFocusDuration(entry.investedSeconds)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-auto pt-2 border-t border-white/8 flex items-center gap-1.5">
                      {isReserve && entry.reserveItem ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onPlaceFromInventory(entry.reserveItem!)}
                            className="mr-gold-button flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Poser sur la carte</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteFromInventory(entry.reserveItem!.id)}
                            title="Supprimer définitivement"
                            className="w-8 h-8 rounded-xl bg-rose-500/10 hover:bg-rose-500/22 border border-rose-400/20 flex items-center justify-center text-rose-300 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (entry.tree) onLocateTree(entry.tree);
                              else if (entry.structure) onLocateStructure(entry.structure);
                            }}
                            title="Centrer la caméra sur cet élément"
                            className="py-1.5 px-2.5 rounded-xl bg-white/7 hover:bg-white/14 border border-white/10 text-[11px] font-semibold text-[#E8E4DB] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Crosshair className="w-3 h-3 text-[#C5A059]" />
                            <span>Voir</span>
                          </button>
                          {entry.isCompleted ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  if (entry.tree) onMoveTree(entry.tree);
                                  else if (entry.structure) onMoveStructure(entry.structure);
                                }}
                                className="flex-1 py-1.5 px-2 rounded-xl bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-300/35 text-[11px] font-bold text-cyan-100 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Move className="w-3 h-3 text-cyan-300" />
                                <span>Déplacer</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (entry.tree) onStashTree(entry.tree);
                                  else if (entry.structure) onStashStructure(entry.structure);
                                }}
                                title="Ranger en réserve (conserve le Niveau 5/5)"
                                className="py-1.5 px-2 rounded-xl bg-[#C5A059]/18 hover:bg-[#C5A059]/30 border border-[#FFE082]/35 text-[11px] font-bold text-[#FFE8B3] flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Archive className="w-3 h-3" />
                                <span>Ranger</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (entry.tree) onLocateTree(entry.tree);
                                else if (entry.structure) onLocateStructure(entry.structure);
                              }}
                              className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#C5A059]/16 hover:bg-[#C5A059]/28 border border-[#C5A059]/35 text-[11px] font-semibold text-[#FFE082] flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Clock className="w-3 h-3" />
                              <span>Continuer ({entry.level}/5)</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
