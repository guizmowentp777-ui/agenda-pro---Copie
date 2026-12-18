import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Castle,
  Clock,
  Crown,
  Flame,
  Flower2,
  Grid2x2,
  Home,
  Landmark,
  Layers,
  LayoutGrid,
  RotateCw,
  Search,
  Sparkles,
  Sprout,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { TREE_SPECIES } from '../data/species';
import { STRUCTURES_CATALOG, formatMinutesCompact } from '../data/structures';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getSeedIconDataUrl, getTreePreviewDataUrl } from '../engine/treeRenderer';
import type {
  PlacedStructure,
  PlantedTree,
  SpeciesId,
  StructureCategory,
  StructureId,
} from '../types/forest';

interface VaultChestModalProps {
  open: boolean;
  onClose: () => void;
  trees: Record<string, PlantedTree>;
  structures: Record<string, PlacedStructure>;
  onPickTree: (speciesId: SpeciesId) => void;
  onPickStructure: (structureId: StructureId) => void;
}

type SectionKey = 'all_structures' | 'trees' | StructureCategory;
type DurationFilter = 'all' | 'free' | 'short' | 'medium' | 'long';
type SortMode = 'catalog' | 'duration_asc' | 'duration_desc' | 'size_desc';

interface SidebarSection {
  id: SectionKey;
  label: string;
  shortLabel: string;
  subtitle: string;
  count: number;
  accent: string;
  group: 'featured' | 'categories' | 'nature';
}

function ChestEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 10V8.2C4 6.1 6.2 4.5 12 4.5C17.8 4.5 20 6.1 20 8.2V10H4Z"
        fill="currentColor"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <rect
        x="3.5"
        y="10"
        width="17"
        height="9.5"
        rx="2"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path d="M8 5V19.5M16 5V19.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" />
      <rect
        x="10.2"
        y="9.2"
        width="3.6"
        height="4.4"
        rx="0.9"
        fill="currentColor"
        stroke="#09111B"
        strokeWidth="0.6"
      />
    </svg>
  );
}

function renderSectionIcon(id: SectionKey, className = 'w-4 h-4') {
  switch (id) {
    case 'specials':
      return <Crown className={className} />;
    case 'all_structures':
      return <LayoutGrid className={className} />;
    case 'trees':
      return <Trees className={className} />;
    case 'water_lakes':
      return <Waves className={className} />;
    case 'gardens_farm':
      return <Sprout className={className} />;
    case 'village_crafts':
      return <Home className={className} />;
    case 'furniture_parks':
      return <Flower2 className={className} />;
    case 'paths_walls':
      return <Grid2x2 className={className} />;
    case 'wonders':
      return <Castle className={className} />;
    case 'monuments_art':
      return <Landmark className={className} />;
  }
}

function matchesDurationFilter(totalMinutes: number, filter: DurationFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'free':
      return totalMinutes === 0;
    case 'short':
      return totalMinutes > 0 && totalMinutes <= 90;
    case 'medium':
      return totalMinutes > 90 && totalMinutes <= 240;
    case 'long':
      return totalMinutes > 240;
  }
}

const DURATION_FILTERS: { id: DurationFilter; label: string }[] = [
  { id: 'all', label: 'Toutes durées' },
  { id: 'free', label: 'Pose libre' },
  { id: 'short', label: '≤ 1h 30' },
  { id: 'medium', label: '2h – 4h' },
  { id: 'long', label: '4h – 10h' },
];

export function VaultChestModal({
  open,
  onClose,
  trees,
  structures,
  onPickTree,
  onPickStructure,
}: VaultChestModalProps) {
  const [section, setSection] = useState<SectionKey>('water_lakes');
  const [plantSubFilter, setPlantSubFilter] = useState<'all' | 'carnivorous' | 'flowers' | 'trees'>('all');
  const [query, setQuery] = useState('');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('catalog');
  const [visibleLimit, setVisibleLimit] = useState(40);

  // Reset scroll-window pagination cleanly whenever user changes section, query, filter or sort
  useEffect(() => {
    setVisibleLimit(40);
  }, [section, plantSubFilter, query, durationFilter, sortMode, open]);

  // Close with Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const totalCatalogCount = STRUCTURES_CATALOG.length + TREE_SPECIES.length;

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of STRUCTURES_CATALOG) {
      map[s.category] = (map[s.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const sidebarSections: SidebarSection[] = useMemo(
    () => [
      {
        id: 'all_structures',
        label: 'Toutes les Structures',
        shortLabel: 'Tout',
        subtitle: 'Catalogue complet des constructions',
        count: STRUCTURES_CATALOG.length,
        accent: '#E6C98B',
        group: 'featured',
      },
      {
        id: 'specials',
        label: 'Spéciaux 20×20',
        shortLabel: 'Spéciaux',
        subtitle: 'Colosses mythiques · 7h 30 à 10h',
        count: categoryCounts.specials ?? 0,
        accent: '#FFE082',
        group: 'featured',
      },
      {
        id: 'water_lakes',
        label: 'Eau, Lacs & Canaux',
        shortLabel: 'Eau & Lacs',
        subtitle: 'Carrés d’eau raccordables, pontons & bassins',
        count: categoryCounts.water_lakes ?? 0,
        accent: '#4FC3F7',
        group: 'categories',
      },
      {
        id: 'gardens_farm',
        label: 'Potagers, Fermes & Jardins',
        shortLabel: 'Potagers',
        subtitle: 'Carrés potagers, fleurs, granges & ruches',
        count: categoryCounts.gardens_farm ?? 0,
        accent: '#8BC34A',
        group: 'categories',
      },
      {
        id: 'village_crafts',
        label: 'Maisons, Villages & Métiers',
        shortLabel: 'Villages',
        subtitle: 'Boutiques, chalets, moulins & tours',
        count: categoryCounts.village_crafts ?? 0,
        accent: '#FFB74D',
        group: 'categories',
      },
      {
        id: 'furniture_parks',
        label: 'Bancs, Parcs & Loisirs',
        shortLabel: 'Bancs & Parcs',
        subtitle: 'Bancs, balançoires, manège & montgolfière',
        count: categoryCounts.furniture_parks ?? 0,
        accent: '#F48FB1',
        group: 'categories',
      },
      {
        id: 'paths_walls',
        label: 'Chemins, Clôtures & Ponts',
        shortLabel: 'Chemins',
        subtitle: 'Dallages libres, haies, portails & ponts',
        count: categoryCounts.paths_walls ?? 0,
        accent: '#CFD8DC',
        group: 'categories',
      },
      {
        id: 'wonders',
        label: 'Merveilles & Châteaux',
        shortLabel: 'Merveilles',
        subtitle: 'Grands édifices 8×6 à 15×15 · 4h à 6h 40',
        count: categoryCounts.wonders ?? 0,
        accent: '#D7B670',
        group: 'categories',
      },
      {
        id: 'monuments_art',
        label: 'Statues & Art',
        shortLabel: 'Art',
        subtitle: 'Statues, globes, obélisques & arc de triomphe',
        count: categoryCounts.monuments_art ?? 0,
        accent: '#CE93D8',
        group: 'categories',
      },
      {
        id: 'trees',
        label: 'Graines, Fleurs & Arbres',
        shortLabel: 'Plantes & Arbres',
        subtitle: '6 carnivores spéciales (3h30–7h30), 10 fleurs (25m) & 34 arbres',
        count: TREE_SPECIES.length,
        accent: '#81C784',
        group: 'nature',
      },
    ],
    [categoryCounts]
  );

  const activeSectionMeta =
    sidebarSections.find((s) => s.id === section) ?? sidebarSections[0];

  const speciesCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of Object.values(trees)) {
      map[t.speciesId] = (map[t.speciesId] ?? 0) + 1;
    }
    return map;
  }, [trees]);

  const structureCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of Object.values(structures)) {
      map[s.structureId] = (map[s.structureId] ?? 0) + 1;
    }
    return map;
  }, [structures]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredStructures = useMemo(() => {
    if (section === 'trees') return [];
    let list =
      section === 'all_structures'
        ? STRUCTURES_CATALOG
        : STRUCTURES_CATALOG.filter((s) => s.category === section);

    if (normalizedQuery) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(normalizedQuery) ||
          s.tagline.toLowerCase().includes(normalizedQuery) ||
          s.categoryLabel.toLowerCase().includes(normalizedQuery) ||
          `${s.width}x${s.height}`.includes(normalizedQuery)
      );
    }

    if (durationFilter !== 'all') {
      list = list.filter((s) =>
        matchesDurationFilter(s.maxLevel * s.minutesPerLevel, durationFilter)
      );
    }

    if (sortMode !== 'catalog') {
      list = [...list].sort((a, b) => {
        const ta = a.maxLevel * a.minutesPerLevel;
        const tb = b.maxLevel * b.minutesPerLevel;
        if (sortMode === 'duration_asc') return ta - tb || a.index - b.index;
        if (sortMode === 'duration_desc') return tb - ta || a.index - b.index;
        return b.width * b.height - a.width * a.height || tb - ta;
      });
    }

    return list;
  }, [section, normalizedQuery, durationFilter, sortMode]);

  const filteredTrees = useMemo(() => {
    if (section !== 'trees') return [];
    let list = TREE_SPECIES;
    if (plantSubFilter === 'carnivorous') list = list.filter((s) => Boolean(s.isCarnivorous));
    else if (plantSubFilter === 'flowers') list = list.filter((s) => Boolean(s.isFlower));
    else if (plantSubFilter === 'trees') list = list.filter((s) => !s.isFlower && !s.isCarnivorous);

    if (normalizedQuery) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(normalizedQuery) ||
          s.tagline.toLowerCase().includes(normalizedQuery) ||
          s.rarity.toLowerCase().includes(normalizedQuery) ||
          (s.isFlower && 'fleur'.includes(normalizedQuery)) ||
          (s.isCarnivorous && 'carnivore'.includes(normalizedQuery))
      );
    }
    if (durationFilter !== 'all') {
      list = list.filter((s) => matchesDurationFilter(5 * s.minutesPerLevel, durationFilter));
    }
    if (sortMode === 'duration_asc') {
      list = [...list].sort((a, b) => a.minutesPerLevel - b.minutesPerLevel);
    } else if (sortMode === 'duration_desc') {
      list = [...list].sort((a, b) => b.minutesPerLevel - a.minutesPerLevel);
    }
    return list;
  }, [section, plantSubFilter, normalizedQuery, durationFilter, sortMode]);

  const visibleStructures = useMemo(
    () => filteredStructures.slice(0, visibleLimit),
    [filteredStructures, visibleLimit]
  );

  // Progressive micro-batch preview generation (10 thumbnails / frame) ONLY for visible window -> silky 60fps across 1,012 items!
  const [treePreviews, setTreePreviews] = useState<
    Record<string, { treeUrl: string; seedUrl: string }>
  >({});
  const [structPreviews, setStructPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || section !== 'trees') return;
    let cancelled = false;
    let cursor = 0;
    const items = filteredTrees;

    const step = () => {
      if (cancelled || cursor >= items.length) return;
      const batch: Record<string, { treeUrl: string; seedUrl: string }> = {};
      const end = Math.min(items.length, cursor + 10);
      for (let i = cursor; i < end; i++) {
        const s = items[i];
        batch[s.id] = {
          treeUrl: getTreePreviewDataUrl(s.id, 5),
          seedUrl: getSeedIconDataUrl(s.id),
        };
      }
      cursor = end;
      setTreePreviews((prev) => ({ ...prev, ...batch }));
      if (cursor < items.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    let rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [open, section, filteredTrees]);

  useEffect(() => {
    if (!open || section === 'trees') return;
    let cancelled = false;
    let cursor = 0;
    const items = visibleStructures;

    const step = () => {
      if (cancelled || cursor >= items.length) return;
      const batch: Record<string, string> = {};
      const end = Math.min(items.length, cursor + 10);
      for (let i = cursor; i < end; i++) {
        const s = items[i];
        batch[s.id] = getStructurePreviewDataUrl(s.id, s.maxLevel);
      }
      cursor = end;
      setStructPreviews((prev) => ({ ...prev, ...batch }));
      if (cursor < items.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    let rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [open, section, visibleStructures]);

  if (!open) return null;

  const resultCount = section === 'trees' ? filteredTrees.length : filteredStructures.length;
  const totalPlacedCount = Object.keys(structures).length + Object.keys(trees).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 lg:p-6 bg-[#040911]/82 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1280px] h-[90vh] flex flex-col overflow-hidden rounded-[28px] border border-[#C5A059]/45 bg-gradient-to-b from-[#0E1B2D]/98 via-[#0A1422]/98 to-[#070E18]/99 shadow-[0_28px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,224,130,0.08)] animate-float-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP ROYAL HEADER */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#C5A059]/20 bg-gradient-to-r from-[#14253C]/85 via-[#0E1B2C]/90 to-[#142235]/85 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFE082] via-[#C5A059] to-[#876524] flex items-center justify-center text-[#09111B] shadow-[0_0_24px_rgba(197,160,89,0.4)] shrink-0">
              <ChestEmblem className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F6F2E9] tracking-wide">
                  Coffre du Domaine
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C5A059]/20 text-[#FFE599] border border-[#C5A059]/45">
                  {totalCatalogCount} créations
                </span>
                {totalPlacedCount > 0 && (
                  <span className="hidden sm:inline-flex text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/14 text-emerald-300 border border-emerald-400/25">
                    {totalPlacedCount} posées sur votre carte
                  </span>
                )}
              </div>
              <p className="text-xs text-[#9AB0C6] mt-0.5 truncate">
                Chaque fiche affiche clairement les <strong className="text-[#FFE082] font-semibold">heures totales jusqu’à l’évolution finale (Niveau 5/5)</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[#9BB0C6] hover:text-[#F4F1EA] hover:bg-white/12 hover:border-[#C5A059]/45 transition-all shrink-0 cursor-pointer"
            aria-label="Fermer le coffre"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MOBILE HORIZONTAL CATEGORY STRIP */}
        <div className="md:hidden px-3 py-2.5 border-b border-white/8 bg-[#08101B]/90 flex items-center gap-1.5 overflow-x-auto forest-scroll shrink-0">
          {sidebarSections.map((sec) => {
            const active = section === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSection(sec.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#C5A059]/25 text-[#FFF2C4] border border-[#C5A059]/60'
                    : 'bg-white/5 text-[#9BB0C6] border border-transparent hover:bg-white/10'
                }`}
              >
                <span style={{ color: sec.accent }}>{renderSectionIcon(sec.id, 'w-3.5 h-3.5')}</span>
                <span>{sec.shortLabel}</span>
                <span className="text-[10px] opacity-75 font-mono">({sec.count})</span>
              </button>
            );
          })}
        </div>

        {/* MAIN 2-PANE BODY */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* LEFT SIDEBAR NAVIGATION (Desktop) */}
          <aside className="hidden md:flex w-[258px] shrink-0 flex-col border-r border-[#C5A059]/16 bg-[#070F1A]/90 overflow-y-auto forest-scroll p-3.5 gap-4">
            {/* Group 1: Featured */}
            <div>
              <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D92A8]">
                Collections Phares
              </div>
              <div className="flex flex-col gap-1">
                {sidebarSections
                  .filter((s) => s.group === 'featured')
                  .map((sec) => {
                    const active = section === sec.id;
                    const isSp = sec.id === 'specials';
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setSection(sec.id)}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                          active
                            ? isSp
                              ? 'bg-gradient-to-r from-[#C5A059]/32 to-amber-500/18 border border-[#FFE082]/55 text-[#FFF5CC] shadow-[0_4px_18px_rgba(197,160,89,0.2)]'
                              : 'bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#FFF2C4]'
                            : 'border border-transparent text-[#B4C4D4] hover:bg-white/6 hover:text-[#F4F1EA]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/6 border border-white/8"
                            style={{ color: sec.accent }}
                          >
                            {renderSectionIcon(sec.id, 'w-4 h-4')}
                          </span>
                          <span className="text-xs font-semibold truncate">{sec.label}</span>
                        </span>
                        <span
                          className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                            active ? 'bg-[#FFE082]/20 text-[#FFE8A3]' : 'bg-white/6 text-[#8FA2B7]'
                          }`}
                        >
                          {sec.count}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Group 2: Structure Themes */}
            <div>
              <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D92A8]">
                Catégories · {STRUCTURES_CATALOG.length} Structures
              </div>
              <div className="flex flex-col gap-1">
                {sidebarSections
                  .filter((s) => s.group === 'categories')
                  .map((sec) => {
                    const active = section === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setSection(sec.id)}
                        className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#FFF2C4]'
                            : 'border border-transparent text-[#B4C4D4] hover:bg-white/6 hover:text-[#F4F1EA]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/6 border border-white/8"
                            style={{ color: sec.accent }}
                          >
                            {renderSectionIcon(sec.id, 'w-4 h-4')}
                          </span>
                          <span className="text-xs font-medium truncate">{sec.label}</span>
                        </span>
                        <span
                          className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                            active ? 'bg-[#FFE082]/20 text-[#FFE8A3]' : 'bg-white/6 text-[#8FA2B7]'
                          }`}
                        >
                          {sec.count}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Group 3: Trees, Flowers & Seeds */}
            <div>
              <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D92A8]">
                Botanique · {TREE_SPECIES.length} Essences
              </div>
              {sidebarSections
                .filter((s) => s.group === 'nature')
                .map((sec) => {
                  const active = section === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSection(sec.id)}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-100'
                          : 'border border-transparent text-[#B4C4D4] hover:bg-white/6 hover:text-[#F4F1EA]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-emerald-500/12 border border-emerald-400/25"
                          style={{ color: sec.accent }}
                        >
                          {renderSectionIcon(sec.id, 'w-4 h-4')}
                        </span>
                        <span className="text-xs font-semibold truncate">{sec.label}</span>
                      </span>
                      <span
                        className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                          active
                            ? 'bg-emerald-400/25 text-emerald-200'
                            : 'bg-white/6 text-[#8FA2B7]'
                        }`}
                      >
                        {sec.count}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Helpful Mini Legend */}
            <div className="mt-auto rounded-2xl p-3 bg-[#0E1B2C]/85 border border-[#C5A059]/20 text-[11px] text-[#9BB0C6] leading-relaxed">
              <div className="font-semibold text-[#FFE082] flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Système 5 Niveaux</span>
              </div>
              Chaque durée affichée correspond au <span className="text-[#F4F1EA] font-medium">temps total</span> pour l’évolution finale (5/5), divisible en 6 choix de chrono dont ½ niveau.
            </div>
          </aside>

          {/* RIGHT GALLERY CONTENT PANE */}
          <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
            {/* Active Category Banner + Search + Duration Filter + Sort */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-white/8 bg-[#0A1524]/85 flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/6 border border-white/10 shrink-0"
                    style={{ color: activeSectionMeta.accent }}
                  >
                    {renderSectionIcon(activeSectionMeta.id, 'w-4.5 h-4.5')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#F4F1EA] truncate">
                        {activeSectionMeta.label}
                      </h3>
                      <span className="text-[11px] font-mono text-[#FFE082] bg-[#C5A059]/16 border border-[#C5A059]/30 px-2 py-0.5 rounded-full">
                        {resultCount} {resultCount > 1 ? 'éléments' : 'élément'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8FA2B7] truncate">
                      {activeSectionMeta.subtitle}
                    </p>
                  </div>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-[260px]">
                  <Search className="w-3.5 h-3.5 text-[#7F94AB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher lac, potager, banc, 20x20…"
                    className="w-full pl-8.5 pr-8 py-2 rounded-xl bg-[#070E18] border border-white/12 focus:border-[#C5A059] focus:outline-none text-xs text-[#F4F1EA] placeholder:text-[#5E7389] transition-colors"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F94AB] hover:text-[#F4F1EA] cursor-pointer"
                      aria-label="Effacer la recherche"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Plant Sub-Filter (Flowers 25 min vs Trees) when in Graines, Fleurs & Arbres */}
              {section === 'trees' && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setPlantSubFilter('all')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      plantSubFilter === 'all'
                        ? 'bg-emerald-500/24 text-emerald-100 border border-emerald-400/50'
                        : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA] border border-white/6'
                    }`}
                  >
                    Tout ({TREE_SPECIES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlantSubFilter('carnivorous')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      plantSubFilter === 'carnivorous'
                        ? 'bg-gradient-to-r from-fuchsia-500/32 to-amber-500/24 text-[#FFF0C2] border border-fuchsia-300/60 shadow-[0_0_16px_rgba(217,70,239,0.28)]'
                        : 'bg-fuchsia-500/10 text-fuchsia-200 hover:text-fuchsia-100 hover:bg-fuchsia-500/18 border border-fuchsia-400/28'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5 text-fuchsia-300" />
                    <span>★ Carnivores Spéciales · 3h30–7h30 (6)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlantSubFilter('flowers')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      plantSubFilter === 'flowers'
                        ? 'bg-pink-500/24 text-pink-100 border border-pink-400/55 shadow-[0_0_12px_rgba(244,143,177,0.22)]'
                        : 'bg-white/5 text-pink-200/90 hover:text-pink-100 hover:bg-pink-500/12 border border-pink-400/20'
                    }`}
                  >
                    <Flower2 className="w-3.5 h-3.5 text-pink-300" />
                    <span>Petites Fleurs · 25 min (10)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlantSubFilter('trees')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      plantSubFilter === 'trees'
                        ? 'bg-emerald-500/24 text-emerald-100 border border-emerald-400/50'
                        : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA] border border-white/6'
                    }`}
                  >
                    <Trees className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Arbres (34)</span>
                  </button>
                </div>
              )}

              {/* Duration Filter Pills + Sort Controls */}
              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[#7A90A8] mr-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#C5A059]" />
                    Évo finale :
                  </span>
                  {DURATION_FILTERS.map((f) => {
                    if (section === 'trees' && f.id === 'free') return null;
                    const active = durationFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDurationFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#C5A059]/25 text-[#FFF2C4] border border-[#C5A059]/55 shadow-[0_0_12px_rgba(197,160,89,0.2)]'
                            : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA] hover:bg-white/10 border border-white/6'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Sort Buttons */}
                <div className="flex items-center gap-1 bg-[#070E18]/90 border border-white/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setSortMode('catalog')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      sortMode === 'catalog'
                        ? 'bg-[#C5A059]/22 text-[#FFE8B3]'
                        : 'text-[#8FA2B7] hover:text-[#F4F1EA]'
                    }`}
                  >
                    Par thème
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortMode('duration_asc')}
                    title="Du plus rapide au plus long"
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                      sortMode === 'duration_asc'
                        ? 'bg-[#C5A059]/22 text-[#FFE8B3]'
                        : 'text-[#8FA2B7] hover:text-[#F4F1EA]'
                    }`}
                  >
                    <ArrowUpNarrowWide className="w-3 h-3" />
                    <span>Durée</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortMode('duration_desc')}
                    title="Du plus long au plus rapide"
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                      sortMode === 'duration_desc'
                        ? 'bg-[#C5A059]/22 text-[#FFE8B3]'
                        : 'text-[#8FA2B7] hover:text-[#F4F1EA]'
                    }`}
                  >
                    <ArrowDownWideNarrow className="w-3 h-3" />
                    <span>Durée</span>
                  </button>
                  {section !== 'trees' && (
                    <button
                      type="button"
                      onClick={() => setSortMode('size_desc')}
                      title="Plus grandes tailles d’abord"
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        sortMode === 'size_desc'
                          ? 'bg-[#C5A059]/22 text-[#FFE8B3]'
                          : 'text-[#8FA2B7] hover:text-[#F4F1EA]'
                      }`}
                    >
                      Taille
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* SCROLLABLE GALLERY GRID (auto-paginated for instant rendering across 1,012 items) */}
            <div
              className="flex-1 overflow-y-auto forest-scroll p-4 sm:p-5"
              onScroll={(e) => {
                if (section === 'trees' || visibleLimit >= filteredStructures.length) return;
                const el = e.currentTarget;
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 420) {
                  setVisibleLimit((prev) => Math.min(filteredStructures.length, prev + 40));
                }
              }}
            >
              {resultCount === 0 ? (
                <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center gap-3 text-[#8FA2B7]">
                  <Search className="w-9 h-9 text-[#C5A059]/60" />
                  <div>
                    <div className="text-sm font-semibold text-[#F4F1EA]">
                      Aucune création ne correspond à ce filtre
                    </div>
                    <p className="text-xs mt-1">
                      Essayez un autre mot-clé ou réinitialisez le filtre de durée.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setDurationFilter('all');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/45 text-xs font-semibold text-[#FFE8B3] hover:bg-[#C5A059]/30 transition-colors cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : section !== 'trees' ? (
                <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {visibleStructures.map((st) => {
                    const count = structureCounts[st.id] ?? 0;
                    const totalMinutes = st.maxLevel * st.minutesPerLevel;
                    const halfLevelMin = st.minutesPerLevel / 2;
                    const isSpecial = st.category === 'specials';
                    const isWonder = st.category === 'wonders';
                    const isInstant = st.maxLevel === 0;
                    const imgUrl = structPreviews[st.id];

                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onPickStructure(st.id)}
                        className={`group relative rounded-2xl p-3 flex flex-col gap-2.5 text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                          isSpecial
                            ? 'bg-gradient-to-b from-[#253650]/95 via-[#15243A]/95 to-[#0B1524]/98 border border-[#FFE082]/50 hover:border-[#FFF4C2] hover:shadow-[0_12px_36px_rgba(255,224,130,0.24)]'
                            : isWonder
                              ? 'bg-gradient-to-b from-[#1B2F48]/92 to-[#0C1727]/96 border border-[#C5A059]/38 hover:border-[#FFE082] hover:shadow-[0_10px_28px_rgba(197,160,89,0.2)]'
                              : 'bg-gradient-to-b from-[#111F33]/90 to-[#0B1524]/95 border border-white/10 hover:border-[#C5A059]/65 hover:shadow-[0_10px_26px_rgba(0,0,0,0.45)]'
                        }`}
                      >
                        {/* Top Badges Row: Footprint + Rotatable + Prominent Final Hours */}
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                                isSpecial
                                  ? 'bg-gradient-to-r from-[#C5A059]/35 to-amber-500/25 text-[#FFF2C2] border border-[#FFE082]/50'
                                  : isWonder
                                    ? 'bg-[#C5A059]/22 text-[#FFE082] border border-[#C5A059]/40'
                                    : st.width * st.height >= 4
                                      ? 'bg-cyan-400/15 text-cyan-200 border border-cyan-400/25'
                                      : 'bg-white/10 text-[#D4DEE8]'
                              }`}
                            >
                              {isSpecial && '★ '}
                              {st.width}×{st.height}
                            </span>
                            {st.rotatable && (
                              <span
                                className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/6 text-[#9BB0C6]"
                                title="Pivotable (R)"
                              >
                                <RotateCw className="w-3 h-3" />
                              </span>
                            )}
                            {count > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/18 text-emerald-300 border border-emerald-400/25">
                                ×{count}
                              </span>
                            )}
                          </div>

                          {/* Top-Right Prominent Final Evolution Duration Pill */}
                          {isInstant ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/18 text-emerald-300 border border-emerald-400/35 flex items-center gap-1 shrink-0">
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>Libre</span>
                            </span>
                          ) : (
                            <span
                              title={`Temps total pour atteindre le Niveau 5/5 : ${formatMinutesCompact(totalMinutes)}`}
                              className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#C5A059]/28 to-amber-500/20 text-[#FFF0B3] border border-[#FFE082]/45 flex items-center gap-1 tabular-nums shrink-0 shadow-[0_0_12px_rgba(197,160,89,0.18)]"
                            >
                              <Clock className="w-3 h-3 text-[#FFE082]" />
                              <span>{formatMinutesCompact(totalMinutes)}</span>
                            </span>
                          )}
                        </div>

                        {/* Spotlight Podium Preview */}
                        <div
                          className="relative h-[98px] w-full rounded-xl border border-white/7 flex items-center justify-center p-2 overflow-hidden"
                          style={{
                            background: `radial-gradient(circle at 50% 62%, ${st.accentColor}22 0%, rgba(16,30,49,0.82) 55%, rgba(7,14,24,0.96) 100%)`,
                          }}
                        >
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={st.name}
                              className="max-h-[86px] max-w-[136px] object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110"
                              draggable={false}
                            />
                          ) : (
                            <div className="w-16 h-12 rounded-lg bg-white/5 animate-pulse" />
                          )}
                        </div>

                        {/* Title + Tagline */}
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#F4F1EA] group-hover:text-[#FFE8B3] truncate transition-colors">
                            {st.name}
                          </div>
                          <p className="text-[11px] text-[#8FA2B7] line-clamp-1 mt-0.5">
                            {st.tagline}
                          </p>
                        </div>

                        {/* Explicit Final-Evolution Hours Footer */}
                        <div className="mt-auto pt-2.5 border-t border-white/8">
                          {isInstant ? (
                            <div className="rounded-xl px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-400/22 flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-emerald-300 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                Pose immédiate
                              </span>
                              <span className="text-[10px] text-emerald-200/80">0 min · Raccordable</span>
                            </div>
                          ) : (
                            <div className="rounded-xl px-2.5 py-1.5 bg-[#08101C]/90 border border-[#C5A059]/22 flex flex-col gap-0.5">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-[#B8C7D6] font-medium">
                                  Évolution finale (5/5)
                                </span>
                                <span className="font-extrabold text-[#FFE082] tabular-nums">
                                  {formatMinutesCompact(totalMinutes)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-1 text-[10px] text-[#7F94AB]">
                                <span className="flex items-center gap-1">
                                  <Layers className="w-2.5 h-2.5 text-[#C5A059]" />
                                  5 niv. × {formatMinutesCompact(st.minutesPerLevel)}
                                </span>
                                <span className="tabular-nums">
                                  ½ niv. = {formatMinutesCompact(halfLevelMin)}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {visibleLimit < filteredStructures.length && (
                  <div className="mt-5 flex flex-col items-center gap-2 pb-2">
                    <div className="text-[11px] text-[#8FA2B7]">
                      Affichage de {visibleStructures.length} sur {filteredStructures.length} structures
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleLimit((prev) => Math.min(filteredStructures.length, prev + 40))
                      }
                      className="px-4 py-2 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059]/32 border border-[#C5A059]/45 text-xs font-semibold text-[#FFE8B3] transition-all cursor-pointer"
                    >
                      Afficher plus (+{Math.min(40, filteredStructures.length - visibleLimit)})
                    </button>
                  </div>
                )}
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {filteredTrees.map((spec) => {
                    const count = speciesCounts[spec.id] ?? 0;
                    const imgs = treePreviews[spec.id];
                    const totalMinutes = 5 * spec.minutesPerLevel;
                    const halfLevelMin = spec.minutesPerLevel / 2;
                    const isCarniv = Boolean(spec.isCarnivorous);

                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => onPickTree(spec.id)}
                        className={`group relative rounded-2xl p-3 flex flex-col gap-2.5 text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                          isCarniv
                            ? 'bg-gradient-to-b from-[#231538]/95 via-[#142034]/95 to-[#0A1320]/98 border border-fuchsia-400/45 hover:border-[#FFE082] hover:shadow-[0_12px_34px_rgba(217,70,239,0.24)]'
                            : 'bg-gradient-to-b from-[#112134]/92 to-[#0B1523]/96 border border-white/10 hover:border-emerald-400/60 hover:shadow-[0_10px_28px_rgba(52,211,153,0.16)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className="w-6.5 h-6.5 rounded-lg bg-[#08101C] border border-white/10 flex items-center justify-center shrink-0">
                              {imgs?.seedUrl && (
                                <img
                                  src={imgs.seedUrl}
                                  alt=""
                                  className="w-4.5 h-4.5 object-contain"
                                  draggable={false}
                                />
                              )}
                            </div>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md truncate ${
                                isCarniv
                                  ? 'bg-gradient-to-r from-fuchsia-500/28 to-amber-500/20 text-fuchsia-100 border border-fuchsia-300/45'
                                  : spec.isFlower
                                    ? 'bg-pink-500/20 text-pink-200 border border-pink-400/35'
                                    : spec.rarity === 'Légendaire'
                                      ? 'bg-[#4DD0E1]/18 text-[#9EEFF8] border border-[#4DD0E1]/35'
                                      : 'bg-[#C5A059]/14 text-[#E6C98B] border border-[#C5A059]/25'
                              }`}
                            >
                              {isCarniv ? '★ Carnivore' : spec.isFlower ? 'Fleur · 25m' : spec.rarity}
                            </span>
                            {count > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/18 text-emerald-300 border border-emerald-400/25">
                                ×{count}
                              </span>
                            )}
                          </div>

                          <span
                            title={`Temps total pour atteindre l’arbre Niveau 5/5 : ${formatMinutesCompact(totalMinutes)}`}
                            className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#C5A059]/28 to-amber-500/20 text-[#FFF0B3] border border-[#FFE082]/45 flex items-center gap-1 tabular-nums shrink-0"
                          >
                            <Clock className="w-3 h-3 text-[#FFE082]" />
                            <span>{formatMinutesCompact(totalMinutes)}</span>
                          </span>
                        </div>

                        <div
                          className="h-[98px] w-full rounded-xl border border-white/7 flex items-end justify-center p-2 overflow-hidden"
                          style={{
                            background: `radial-gradient(circle at 50% 66%, ${spec.accentColor}28 0%, rgba(15,31,45,0.82) 55%, rgba(7,14,24,0.96) 100%)`,
                          }}
                        >
                          {imgs?.treeUrl ? (
                            <img
                              src={imgs.treeUrl}
                              alt={spec.name}
                              className="h-[84px] w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110"
                              draggable={false}
                            />
                          ) : (
                            <div className="w-14 h-16 rounded-lg bg-white/5 animate-pulse" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#F4F1EA] group-hover:text-[#FFE8B3] truncate">
                            {spec.name}
                          </div>
                          <p className="text-[11px] text-[#8FA2B7] line-clamp-1 mt-0.5">
                            {spec.tagline}
                          </p>
                        </div>

                        <div className="mt-auto pt-2.5 border-t border-white/8">
                          <div className="rounded-xl px-2.5 py-1.5 bg-[#08101C]/90 border border-emerald-400/22 flex flex-col gap-0.5">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-[#B8C7D6] font-medium">
                                Évolution finale (5/5)
                              </span>
                              <span className="font-extrabold text-[#FFE082] tabular-nums">
                                {formatMinutesCompact(totalMinutes)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1 text-[10px] text-[#7F94AB]">
                              <span className="flex items-center gap-1">
                                <Layers className="w-2.5 h-2.5 text-emerald-400" />
                                5 niv. × {formatMinutesCompact(spec.minutesPerLevel)}
                              </span>
                              <span className="tabular-nums">
                                ½ niv. = {formatMinutesCompact(halfLevelMin)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
