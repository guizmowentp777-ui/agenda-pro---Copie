import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Crosshair,
  Flame,
  Hammer,
  Landmark,
  Move,
  Play,
  RotateCw,
  Sparkles,
  Trash2,
  Trees,
  X,
  Zap,
} from 'lucide-react';
import { GROWTH_STAGE_META, SPECIES_MAP, TREE_SPECIES } from '../data/species';
import { STRUCTURES_CATALOG, STRUCTURES_MAP, formatMinutesCompact } from '../data/structures';
import { getEffectiveFootprint } from '../engine/isoMath';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getTreePreviewDataUrl } from '../engine/treeRenderer';
import {
  computeLevelOutcome,
  type ActiveSession,
  type DurationPreset,
  type GrowthLevel,
  type PlacedStructure,
  type PlantedTree,
} from '../types/forest';
import {
  formatCountdown,
  formatFocusDuration,
  formatShortFrenchDate,
} from '../utils/storage';

interface SidePanelProps {
  activeSession: ActiveSession | null;
  remainingSeconds: number;
  selectedTree: PlantedTree | null;
  selectedStructure: PlacedStructure | null;
  totalPlanted: number;
  totalStructures: number;
  showWelcome: boolean;
  onDismissWelcome: () => void;
  onOpenVault: () => void;
  onPopulateSample: () => void;
  onCloseInspector: () => void;
  onStartTreeSession: (tree: PlantedTree, task: string, preset: DurationPreset) => void;
  onStartStructureSession: (structure: PlacedStructure, task: string, preset: DurationPreset) => void;
  onAbandonSession: () => void;
  onRemoveTree: (tree: PlantedTree) => void;
  onRemoveStructure: (structure: PlacedStructure) => void;
  onMoveTree: (tree: PlantedTree) => void;
  onMoveStructure: (structure: PlacedStructure) => void;
  onStashTree: (tree: PlantedTree) => void;
  onStashStructure: (structure: PlacedStructure) => void;
  onRotatePlacedStructure: (structure: PlacedStructure) => void;
  onFocusFootprint: (x: number, y: number, w?: number, h?: number) => void;
  isEmbedded?: boolean;
  onReturnToAgenda?: () => void;
}

/**
 * Builds the exact 6 duration choices for ANY Tree or Structure based on its total time to Level 5/5:
 *   Total time divided evenly into 5 levels ->
 *     1. ½ niveau (50%)  = total / 10
 *     2. +1 niveau       = total / 5
 *     3. +2 niveaux      = 2 × (total / 5)
 *     4. +3 niveaux      = 3 × (total / 5)
 *     5. +4 niveaux      = 4 × (total / 5)
 *     6. +5 niveaux MAX  = total (évolution finale complète !)
 */
function buildSixEvolutionPresets(minutesPerLevel: number): DurationPreset[] {
  const step = Math.max(2, minutesPerLevel);
  const stepsList: number[] = [0.5, 1, 2, 3, 4, 5];

  return stepsList.map((mult) => {
    const mins = step * mult;
    const formatted = formatMinutesCompact(mins);
    return {
      id: `step_${mult}`,
      label: formatted,
      shortLabel: formatted,
      seconds: Math.round(mins * 60),
      creditedMinutes: mins,
      steps: mult,
      isHalfStep: mult === 0.5,
      isRecommended: mult === 1,
    };
  });
}

function buildQuickDemoPreset(minutesPerLevel: number, currentProgressMinutes: number): DurationPreset {
  const exactForNext = Math.max(1, minutesPerLevel - currentProgressMinutes);
  return {
    id: 'demo5s',
    label: 'Test 5s (+1 niv.)',
    shortLabel: 'Test 5s',
    seconds: 5,
    creditedMinutes: exactForNext,
    steps: 1,
    isDemo: true,
  };
}

function isChoiceBeyondMax(
  presetSteps: number,
  currentLevel: number,
  maxLevel: number,
  currentProgressMinutes: number,
  minutesPerLevel: number
): boolean {
  if (minutesPerLevel <= 0) return true;
  const remainingSteps = Math.max(0, maxLevel - currentLevel - currentProgressMinutes / minutesPerLevel);
  if (presetSteps === 0.5) return remainingSteps <= 0.01;
  // Disable choices that strictly overshoot when a smaller whole-step choice already reaches 5/5
  const prevStep = presetSteps === 1 ? 0.5 : presetSteps - 1;
  return prevStep >= remainingSteps - 0.001;
}

function formatChoiceBadge(
  preset: DurationPreset,
  levelsGained: number,
  nextLevel: number,
  maxLevel: number,
  progressPercent: number,
  disabled: boolean
): string {
  if (disabled) return 'Au-delà de 5/5';
  if (nextLevel >= maxLevel) {
    return preset.steps === 5 && levelsGained === 5 ? '★ MAX (5/5)' : `★ Finir (${maxLevel}/5)`;
  }
  if (levelsGained >= 1) return `+${levelsGained} niveau${levelsGained > 1 ? 'x' : ''}`;
  if (preset.isHalfStep) return `½ niv. (${progressPercent}%)`;
  return `${progressPercent}%`;
}

export function SidePanel({
  activeSession,
  remainingSeconds,
  selectedTree,
  selectedStructure,
  totalPlanted,
  totalStructures,
  showWelcome,
  onDismissWelcome,
  onOpenVault,
  onPopulateSample,
  onCloseInspector,
  onStartTreeSession,
  onStartStructureSession,
  onAbandonSession,
  onRemoveTree,
  onRemoveStructure,
  onMoveTree,
  onMoveStructure,
  onStashTree,
  onStashStructure,
  onRotatePlacedStructure,
  onFocusFootprint,
  isEmbedded = false,
  onReturnToAgenda,
}: SidePanelProps) {
  const [confirmAbandon, setConfirmAbandon] = useState(false);

  // =========================================================================
  // 1. ACTIVE CHRONOGRAPH HUD (Trees & Structures)
  // =========================================================================
  if (activeSession) {
    const isStruct = activeSession.targetKind === 'structure';
    const progress =
      activeSession.durationSeconds > 0
        ? Math.max(0, Math.min(1, 1 - remainingSeconds / activeSession.durationSeconds))
        : 1;
    const radius = 78;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - progress);
    const angleRad = progress * Math.PI * 2 - Math.PI / 2;
    const tipX = 96 + Math.cos(angleRad) * radius;
    const tipY = 96 + Math.sin(angleRad) * radius;

    const previewTargetLvl = Math.max(
      activeSession.fromLevel,
      Math.min(activeSession.maxLevel, activeSession.targetLevel)
    );
    const fromPreview =
      isStruct && activeSession.structureId
        ? getStructurePreviewDataUrl(activeSession.structureId, activeSession.fromLevel)
        : activeSession.speciesId
          ? getTreePreviewDataUrl(activeSession.speciesId, activeSession.fromLevel as GrowthLevel)
          : '';
    const toPreview =
      isStruct && activeSession.structureId
        ? getStructurePreviewDataUrl(
            activeSession.structureId,
            activeSession.levelsGained > 0
              ? previewTargetLvl
              : Math.min(activeSession.maxLevel, activeSession.fromLevel + 1)
          )
        : activeSession.speciesId
          ? getTreePreviewDataUrl(
              activeSession.speciesId,
              (activeSession.levelsGained > 0
                ? previewTargetLvl
                : Math.min(5, activeSession.fromLevel + 1)) as GrowthLevel
            )
          : '';

    return (
      <aside className="fixed top-[74px] right-3 bottom-4 z-30 w-[348px] max-w-[calc(100vw-24px)] pointer-events-none flex flex-col justify-start">
        <div className="pointer-events-auto mr-glass rounded-2xl p-5 flex flex-col gap-4 max-h-full overflow-y-auto forest-scroll animate-float-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FFE082] animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#C5A059]">
                {isStruct ? 'Construction en cours' : 'Croissance en cours'}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onFocusFootprint(
                  activeSession.x,
                  activeSession.y,
                  activeSession.footprintW,
                  activeSession.footprintH
                )
              }
              className="text-[11px] text-[#8FA2B7] hover:text-[#FFE082] flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#C5A059]/12 transition-colors cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>
                ({activeSession.x + 1}, {activeSession.y + 1})
              </span>
            </button>
          </div>

          <div className="relative mx-auto w-[192px] h-[192px] flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 192 192">
              <defs>
                <linearGradient id="mrGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFE599" />
                  <stop offset="55%" stopColor="#C5A059" />
                  <stop offset="100%" stopColor="#9A7532" />
                </linearGradient>
                <filter id="mrGoldGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle cx="96" cy="96" r="88" fill="none" stroke="rgba(197, 160, 89, 0.12)" strokeWidth="1" />
              <circle
                cx="96"
                cy="96"
                r={radius}
                fill="rgba(9, 17, 27, 0.55)"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="6"
              />
              <circle
                cx="96"
                cy="96"
                r={radius}
                fill="none"
                stroke="url(#mrGoldRing)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 96 96)"
                filter="url(#mrGoldGlow)"
              />
              {progress > 0.01 && (
                <circle cx={tipX} cy={tipY} r="4.2" fill="#FFF4CC" filter="url(#mrGoldGlow)" />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <div className="text-[32px] font-semibold tracking-tight text-[#F4F1EA] tabular-nums leading-none">
                {formatCountdown(remainingSeconds)}
              </div>
              <div className="mt-2 text-[11px] font-medium text-[#C5A059]">
                {activeSession.isDemo
                  ? 'Mode Test 5s (+1 niv.)'
                  : `${Math.round(progress * 100)} % accompli`}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#0B1522]/85 border border-white/8 px-3.5 py-2.5 text-center">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#7D92A8] mb-0.5">
              Objectif de la session
            </div>
            <div className="text-sm font-medium text-[#F4F1EA] leading-snug break-words">
              {activeSession.task || 'Session de concentration profonde'}
            </div>
          </div>

          <div className="rounded-xl bg-gradient-to-r from-[#C5A059]/10 via-[#122236]/80 to-[#C5A059]/14 border border-[#C5A059]/25 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
              <span className="font-medium text-[#F4F1EA] truncate">
                {activeSession.displayName}
              </span>
              <span className="text-[#FFE082] font-semibold shrink-0">
                {activeSession.levelsGained > 0
                  ? `+${activeSession.levelsGained} niv. (${activeSession.fromLevel}→${activeSession.targetLevel}/5)`
                  : `Avance vers Niv. ${activeSession.fromLevel + 1}/5`}
              </span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-xl bg-[#09111B]/70 border border-white/8 flex items-center justify-center p-1">
                  <img src={fromPreview} alt="Avant" className="max-h-14 max-w-14 object-contain" />
                </div>
                <span className="text-[10px] text-[#8FA2B7] mt-1">
                  {activeSession.fromLevel === 0 ? 'Chantier' : `Niv. ${activeSession.fromLevel}/5`}
                </span>
              </div>

              <ArrowRight className="w-4 h-4 text-[#C5A059] shrink-0" />

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-xl bg-[#C5A059]/12 border border-[#C5A059]/45 flex items-center justify-center p-1 shadow-[0_0_16px_rgba(197,160,89,0.2)]">
                  <img src={toPreview} alt="Après" className="max-h-14 max-w-14 object-contain" />
                </div>
                <span className="text-[10px] text-[#FFE082] font-medium mt-1">
                  {activeSession.levelsGained > 0
                    ? activeSession.targetLevel >= activeSession.maxLevel
                      ? 'Achevé 5/5 !'
                      : `Niv. ${activeSession.targetLevel}/5`
                    : `En progrès`}
                </span>
              </div>
            </div>
          </div>

          {isEmbedded && onReturnToAgenda && (
            <button
              type="button"
              onClick={onReturnToAgenda}
              className="w-full py-2.5 px-3 rounded-xl border border-[#00E5FF]/45 bg-[#0066FF]/20 hover:bg-[#0066FF]/35 text-[#E0F7FA] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_18px_rgba(0,229,255,0.2)]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Suivre ce chrono sur l’Agenda</span>
            </button>
          )}

          {!confirmAbandon ? (
            <button
              type="button"
              onClick={() => setConfirmAbandon(true)}
              className="w-full py-2.5 rounded-xl border border-rose-400/25 bg-rose-500/8 hover:bg-rose-500/16 text-rose-200/90 text-xs font-medium transition-colors cursor-pointer"
            >
              Abandonner la session
            </button>
          ) : (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/55 p-3 flex flex-col gap-2.5 animate-float-in">
              <div className="flex items-start gap-2 text-xs text-rose-100">
                <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <p className="leading-snug">
                  {isStruct
                    ? 'Abandonner maintenant ? Le chantier restera à son niveau actuel sans progression.'
                    : 'Abandonner maintenant ? La plante ne gagnera pas de niveau et flétrira temporairement.'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAbandon(false)}
                  className="py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-[#F4F1EA] cursor-pointer"
                >
                  Poursuivre
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAbandon(false);
                    onAbandonSession();
                  }}
                  className="py-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                >
                  Confirmer
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // =========================================================================
  // 2. STRUCTURE INSPECTOR + LIVE MULTI-LEVEL CHRONO CALCULATOR
  // =========================================================================
  if (selectedStructure) {
    return (
      <StructureInspectorPanel
        key={`${selectedStructure.id}:${selectedStructure.level}:${selectedStructure.progressMinutes}`}
        structure={selectedStructure}
        onClose={onCloseInspector}
        onStartSession={onStartStructureSession}
        onRemove={onRemoveStructure}
        onMove={onMoveStructure}
        onStash={onStashStructure}
        onRotate={onRotatePlacedStructure}
        onFocus={onFocusFootprint}
        onOpenVault={onOpenVault}
      />
    );
  }

  // =========================================================================
  // 3. TREE INSPECTOR + LIVE MULTI-LEVEL CHRONO CALCULATOR
  // =========================================================================
  if (selectedTree) {
    return (
      <TreeInspectorPanel
        key={`${selectedTree.id}:${selectedTree.growthLevel}:${selectedTree.progressMinutes}`}
        tree={selectedTree}
        onClose={onCloseInspector}
        onStartSession={onStartTreeSession}
        onRemoveTree={onRemoveTree}
        onMoveTree={onMoveTree}
        onStashTree={onStashTree}
        onFocus={onFocusFootprint}
        onOpenVault={onOpenVault}
      />
    );
  }

  // =========================================================================
  // 4. WELCOME CARD (Only when estate is empty)
  // =========================================================================
  if (totalPlanted === 0 && totalStructures === 0 && showWelcome) {
    return (
      <aside className="fixed top-[74px] right-3 bottom-4 z-30 w-[340px] max-w-[calc(100vw-24px)] pointer-events-none flex flex-col justify-start">
        <div className="pointer-events-auto mr-glass rounded-2xl p-5 flex flex-col gap-3.5 animate-float-in">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#C5A059]">
                Domaine 100×100 · 10 000 cases
              </div>
              <h2 className="font-editorial text-xl font-semibold text-[#F4F1EA] mt-0.5">
                Bâtissez votre empire de focus
              </h2>
            </div>
            <button
              type="button"
              onClick={onDismissWelcome}
              className="p-1 rounded-lg text-[#8FA2B7] hover:text-[#F4F1EA] hover:bg-white/10 cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ol className="text-xs text-[#C6D1DE] space-y-2 leading-relaxed">
            <li className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-[#C5A059]/22 text-[#FFE082] font-semibold text-[11px] flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                Ouvrez le <strong className="text-[#FFE8B3]">Coffre ({STRUCTURES_CATALOG.length + TREE_SPECIES.length})</strong> :{' '}
                <strong>{TREE_SPECIES.length} arbres &amp; fleurs</strong>,{' '}
                <strong>{STRUCTURES_CATALOG.length} structures</strong> (lacs, potagers, villages, parcs &amp; Spéciaux 20×20).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-[#C5A059]/22 text-[#FFE082] font-semibold text-[11px] flex items-center justify-center shrink-0">
                2
              </span>
              <span>
                Posez votre projet n’importe où sur la carte 100×100 (le curseur se vide dès que
                c’est posé).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-[#C5A059]/22 text-[#FFE082] font-semibold text-[11px] flex items-center justify-center shrink-0">
                3
              </span>
              <span>
                Cliquez dessus et choisissez votre durée : vous voyez en direct{' '}
                <strong className="text-[#FFE8B3]">combien de niveaux sur 5</strong> ce chrono fera
                monter !
              </span>
            </li>
          </ol>

          <div className="flex flex-col gap-2 mt-1">
            <button
              type="button"
              onClick={onOpenVault}
              className="mr-gold-button w-full py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Landmark className="w-4 h-4" />
              <span>Ouvrir le Coffre ({STRUCTURES_CATALOG.length + TREE_SPECIES.length} créations)</span>
            </button>
            <button
              type="button"
              onClick={onPopulateSample}
              className="w-full py-2 px-3.5 rounded-xl border border-[#C5A059]/35 bg-[#C5A059]/10 hover:bg-[#C5A059]/20 text-[#FFE8B3] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Trees className="w-4 h-4 text-[#C5A059]" />
              <span>Charger un domaine d’exemple</span>
            </button>
          </div>
        </div>
      </aside>
    );
  }

  return null;
}

/* ============================================================================
 * STRUCTURE INSPECTOR WITH LIVE MULTI-LEVEL DURATION CALCULATOR
 * ============================================================================ */

interface StructureInspectorPanelProps {
  structure: PlacedStructure;
  onClose: () => void;
  onStartSession: (st: PlacedStructure, task: string, preset: DurationPreset) => void;
  onRemove: (st: PlacedStructure) => void;
  onMove: (st: PlacedStructure) => void;
  onStash: (st: PlacedStructure) => void;
  onRotate: (st: PlacedStructure) => void;
  onFocus: (x: number, y: number, w?: number, h?: number) => void;
  onOpenVault: () => void;
}

function StructureInspectorPanel({
  structure,
  onClose,
  onStartSession,
  onRemove,
  onMove,
  onStash,
  onRotate,
  onFocus,
  onOpenVault,
}: StructureInspectorPanelProps) {
  const def = STRUCTURES_MAP[structure.structureId];
  const { w, h } = getEffectiveFootprint(def.width, def.height, structure.rotation);
  const isCompleted = def.maxLevel === 0 || structure.level >= def.maxLevel;
  const currentProgress = structure.progressMinutes || 0;

  const presets = useMemo(
    () => buildSixEvolutionPresets(Math.max(2, def.minutesPerLevel)),
    [def.minutesPerLevel]
  );

  const defaultPresetId = useMemo(() => {
    const oneLvl = presets.find((p) => p.steps === 1);
    if (
      oneLvl &&
      !isChoiceBeyondMax(1, structure.level, def.maxLevel, currentProgress, def.minutesPerLevel)
    ) {
      return oneLvl.id;
    }
    return presets[0].id;
  }, [presets, structure.level, def.maxLevel, currentProgress, def.minutesPerLevel]);

  const [taskInput, setTaskInput] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPresetId);

  useEffect(() => {
    setSelectedPresetId(defaultPresetId);
  }, [defaultPresetId]);

  const selectedPreset = presets.find((p) => p.id === selectedPresetId) ?? presets[0];
  const totalEvolutionMinutes = def.maxLevel * def.minutesPerLevel;

  const outcome = useMemo(
    () =>
      computeLevelOutcome(
        structure.level,
        def.maxLevel,
        currentProgress,
        def.minutesPerLevel,
        selectedPreset.creditedMinutes
      ),
    [structure.level, def.maxLevel, currentProgress, def.minutesPerLevel, selectedPreset.creditedMinutes]
  );

  const currentImg = useMemo(
    () => getStructurePreviewDataUrl(structure.structureId, structure.level),
    [structure.structureId, structure.level]
  );
  const previewTargetLevel =
    outcome.levelsGained > 0 ? outcome.nextLevel : Math.min(def.maxLevel, structure.level + 1);
  const targetImg = useMemo(
    () => getStructurePreviewDataUrl(structure.structureId, previewTargetLevel),
    [structure.structureId, previewTargetLevel]
  );
  const totalInvested = useMemo(
    () => structure.sessions.reduce((sum, s) => sum + s.durationSeconds, 0),
    [structure.sessions]
  );

  const currentPartialPct =
    !isCompleted && def.minutesPerLevel > 0
      ? Math.min(99, Math.round((currentProgress / def.minutesPerLevel) * 100))
      : 0;
  const totalRemainingMin = Math.max(
    0,
    (def.maxLevel - structure.level) * def.minutesPerLevel - currentProgress
  );

  return (
    <aside className="fixed top-[74px] right-3 bottom-4 z-30 w-[372px] max-w-[calc(100vw-24px)] pointer-events-none flex flex-col justify-start">
      <div className="pointer-events-auto mr-glass rounded-2xl p-4 flex flex-col gap-3.5 max-h-full overflow-y-auto forest-scroll animate-float-in">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Landmark className="w-4 h-4 text-[#FFE082] shrink-0" />
              <h2 className="font-semibold text-[15px] text-[#F4F1EA] truncate">{def.name}</h2>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-[#8FA2B7]">
              <span className="font-mono text-cyan-200 bg-cyan-400/15 border border-cyan-400/25 px-1.5 py-0.5 rounded">
                {w}×{h}
              </span>
              <button
                type="button"
                onClick={() => onFocus(structure.x, structure.y, w, h)}
                className="inline-flex items-center gap-1 hover:text-[#FFE082] cursor-pointer"
              >
                <Crosshair className="w-3 h-3 text-[#C5A059]" />
                <span className="font-mono">
                  ({structure.x + 1}, {structure.y + 1})
                </span>
              </button>
              <span>•</span>
              <span>{def.categoryLabel}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8FA2B7] hover:text-[#F4F1EA] hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Card + 5-level bar + partial progress indicator */}
        <div className="rounded-xl bg-[#0A1320]/85 border border-white/8 p-3 flex items-center gap-3.5">
          <div className="w-[82px] h-[78px] rounded-xl bg-gradient-to-b from-[#16273B]/80 to-[#0C1726] border border-[#C5A059]/25 flex items-center justify-center p-1.5 shrink-0">
            <img src={currentImg} alt={def.name} className="max-h-[70px] max-w-[74px] object-contain" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#FFE082]">
                {isCompleted
                  ? def.maxLevel === 0
                    ? 'Pose libre'
                    : 'Achevé · Niveau 5/5'
                  : `Niveau ${structure.level} / 5`}
              </span>
              {!isCompleted && (
                <span className="text-[10px] text-[#9BB0C6] tabular-nums">
                  Total restant : {formatMinutesCompact(totalRemainingMin)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#9BB0C6] leading-snug mt-0.5 line-clamp-2">
              {def.description}
            </p>

            {def.maxLevel > 0 && (
              <div className="grid grid-cols-5 gap-1.5 mt-2">
                {[1, 2, 3, 4, 5].map((lvl) => {
                  const isDone = lvl <= structure.level;
                  const isPartial = lvl === structure.level + 1 && currentPartialPct > 0;
                  return (
                    <div
                      key={lvl}
                      className="h-2 rounded-full bg-white/10 overflow-hidden relative"
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          isDone
                            ? lvl === 5
                              ? 'bg-gradient-to-r from-[#FFE082] to-[#4DD0E1]'
                              : 'bg-[#C5A059]'
                            : isPartial
                              ? 'bg-[#C5A059]/75'
                              : ''
                        }`}
                        style={{
                          width: isDone ? '100%' : isPartial ? `${currentPartialPct}%` : '0%',
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {!isCompleted && currentPartialPct > 0 && (
              <div className="text-[10px] text-[#FFE082] mt-1">
                Progression en cours vers Niv. {structure.level + 1}/5 : {currentPartialPct} %
              </div>
            )}
          </div>
        </div>

        {isCompleted ? (
          <div className="rounded-xl bg-gradient-to-br from-[#C5A059]/22 via-[#15263B]/90 to-[#4DD0E1]/14 border border-[#C5A059]/45 p-3.5 flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#C5A059]/25 border border-[#FFE082]/40 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#FFE082]" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#FFE8B3]">
                  {def.maxLevel === 0 ? 'Aménagement posé' : 'Monument achevé (5/5) !'}
                </div>
                <div className="text-[11px] text-[#B8C7D6]">
                  {totalInvested > 0
                    ? `${formatFocusDuration(totalInvested)} de concentration investie`
                    : 'Embellit votre domaine 100×100'}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onMove(structure)}
                className="py-2 px-3 rounded-xl bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-300/45 text-xs font-bold text-cyan-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Move className="w-3.5 h-3.5 text-cyan-300" />
                <span>Déplacer</span>
              </button>
              <button
                type="button"
                onClick={() => onStash(structure)}
                className="py-2 px-3 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059]/32 border border-[#FFE082]/40 text-xs font-bold text-[#FFF0B3] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5 text-[#FFE082]" />
                <span>Ranger</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenVault}
              className="mr-gold-button w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Landmark className="w-4 h-4" />
              <span>Choisir un autre projet dans le Coffre</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-[#0D1A2B]/90 border border-[#C5A059]/35 p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#FFE8B3] flex items-center gap-1.5">
                <Hammer className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>6 choix · Total {formatMinutesCompact(totalEvolutionMinutes)}</span>
              </span>
              <span className="text-[11px] text-[#9BB0C6]">
                1 niv. = {formatMinutesCompact(def.minutesPerLevel)}
              </span>
            </div>

            {/* Exact 6 Duration Choices: ½ niv., +1, +2, +3, +4, +5 (Total / 5)! */}
            <div className="grid grid-cols-3 gap-2">
              {presets.map((preset) => {
                const disabled = isChoiceBeyondMax(
                  preset.steps ?? 1,
                  structure.level,
                  def.maxLevel,
                  currentProgress,
                  def.minutesPerLevel
                );
                const active = preset.id === selectedPresetId && !disabled;
                const pOut = computeLevelOutcome(
                  structure.level,
                  def.maxLevel,
                  currentProgress,
                  def.minutesPerLevel,
                  preset.creditedMinutes
                );
                const badge = formatChoiceBadge(
                  preset,
                  pOut.levelsGained,
                  pOut.nextLevel,
                  def.maxLevel,
                  pOut.progressPercent,
                  disabled
                );

                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`py-2 px-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                      disabled
                        ? 'bg-[#09111B]/40 border border-white/5 text-[#52657A] opacity-40 cursor-not-allowed'
                        : active
                          ? 'bg-[#C5A059]/28 border border-[#FFE082] text-[#FFF1C2] shadow-[0_0_14px_rgba(197,160,89,0.3)] cursor-pointer'
                          : preset.isHalfStep
                            ? 'bg-[#09111B]/75 border border-cyan-400/20 text-[#C9D9E8] hover:border-cyan-300/55 cursor-pointer'
                            : 'bg-[#09111B]/75 border border-white/10 text-[#C2D0DE] hover:border-[#C5A059]/50 hover:text-[#F4F1EA] cursor-pointer'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight tabular-nums">
                      {preset.shortLabel}
                    </span>
                    <span
                      className={`text-[10px] font-semibold mt-0.5 ${
                        disabled
                          ? 'text-[#52657A]'
                          : pOut.reachedMax
                            ? 'text-[#FFE082]'
                            : pOut.levelsGained >= 1
                              ? active
                                ? 'text-[#FFE082]'
                                : 'text-[#9FE22A]'
                              : 'text-cyan-300'
                      }`}
                    >
                      {badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Explicit Live Impact Summary Box */}
            <div className="rounded-xl bg-[#09111B]/80 border border-[#C5A059]/25 p-2.5 flex items-center gap-2.5">
              <img
                src={targetImg}
                alt="Résultat"
                className="w-11 h-11 object-contain rounded-lg bg-[#112033] p-1 shrink-0"
              />
              <div className="text-[11px] leading-snug min-w-0">
                {outcome.levelsGained >= 1 ? (
                  <>
                    <div className="font-bold text-[#FFE082]">
                      Monte de +{outcome.levelsGained} niveau{outcome.levelsGained > 1 ? 'x' : ''}{' '}
                      (Niv. {structure.level}/5 → {outcome.nextLevel}/5
                      {outcome.reachedMax ? ' · ACHEVÉ !' : ''})
                    </div>
                    {!outcome.reachedMax && outcome.progressPercent > 0 && (
                      <div className="text-[#9BB0C6] mt-0.5">
                        + {outcome.progressPercent} % d’avance sur le Niveau {outcome.nextLevel + 1}
                        /5
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-[#F4F1EA]">
                      Fait avancer à {outcome.progressPercent} % du Niveau {structure.level + 1}/5
                    </div>
                    <div className="text-[#9BB0C6] mt-0.5">
                      Il restera {formatMinutesCompact(outcome.minutesRemainingForNext)} pour
                      franchir le Niveau {structure.level + 1}/5.
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Optional Task Input */}
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const trimmed = taskInput.trim();
                  setTaskInput('');
                  onStartSession(structure, trimmed, selectedPreset);
                }
              }}
              placeholder="Objectif (ex. Rédiger la stratégie Q4)…"
              maxLength={80}
              className="w-full rounded-xl bg-[#09111B]/90 border border-white/12 focus:border-[#C5A059] focus:outline-none px-3 py-2 text-xs text-[#F4F1EA] placeholder:text-[#5C7086]"
            />

            <button
              type="button"
              onClick={() => {
                const trimmed = taskInput.trim();
                setTaskInput('');
                onStartSession(structure, trimmed, selectedPreset);
              }}
              className="mr-gold-button animate-gold-pulse w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                Lancer {selectedPreset.label}{' '}
                {outcome.levelsGained >= 1
                  ? `(+${outcome.levelsGained} niv.)`
                  : `(½ niv. · ${outcome.progressPercent}%)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const trimmed = taskInput.trim();
                setTaskInput('');
                onStartSession(
                  structure,
                  trimmed,
                  buildQuickDemoPreset(def.minutesPerLevel, currentProgress)
                );
              }}
              className="w-full py-1.5 rounded-lg text-[11px] font-medium text-cyan-200/85 hover:text-cyan-100 hover:bg-cyan-400/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Zap className="w-3 h-3 text-cyan-300" />
              <span>Test rapide 5s (+1 niveau instantané)</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {def.rotatable && (
            <button
              type="button"
              onClick={() => onRotate(structure)}
              className="flex-1 py-2 px-3 rounded-xl bg-white/7 hover:bg-white/12 border border-white/12 text-xs font-medium text-[#E5E0D6] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Pivoter</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onRemove(structure)}
            className="flex-1 py-2 px-3 rounded-xl bg-rose-500/8 hover:bg-rose-500/18 border border-rose-400/20 text-xs font-medium text-rose-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Retirer</span>
          </button>
        </div>

        {structure.sessions.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] font-semibold text-[#8FA2B7]">
              <span>Sessions réalisées ({structure.sessions.length})</span>
              <span className="tabular-nums text-[#C5A059]">
                {formatFocusDuration(totalInvested)}
              </span>
            </div>
            <div className="space-y-1.5 max-h-[120px] overflow-y-auto forest-scroll pr-0.5">
              {[...structure.sessions].reverse().map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-xl bg-[#0A1320]/75 border border-white/6 px-2.5 py-2 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8BC34A] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs text-[#E8E4DB] truncate">{sess.task}</div>
                      <div className="text-[10px] text-[#7C90A6] mt-0.5">
                        Niv. {sess.fromLevel} → {sess.toLevel} ·{' '}
                        {formatShortFrenchDate(sess.completedAt)}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-[#C5A059] tabular-nums shrink-0 bg-[#C5A059]/10 px-1.5 py-0.5 rounded">
                    {formatFocusDuration(sess.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

/* ============================================================================
 * TREE INSPECTOR WITH LIVE MULTI-LEVEL DURATION CALCULATOR
 * ============================================================================ */

interface TreeInspectorPanelProps {
  tree: PlantedTree;
  onClose: () => void;
  onStartSession: (tree: PlantedTree, task: string, preset: DurationPreset) => void;
  onRemoveTree: (tree: PlantedTree) => void;
  onMoveTree: (tree: PlantedTree) => void;
  onStashTree: (tree: PlantedTree) => void;
  onFocus: (x: number, y: number, w?: number, h?: number) => void;
  onOpenVault: () => void;
}

function TreeInspectorPanel({
  tree,
  onClose,
  onStartSession,
  onRemoveTree,
  onMoveTree,
  onStashTree,
  onFocus,
  onOpenVault,
}: TreeInspectorPanelProps) {
  const spec = SPECIES_MAP[tree.speciesId];
  const stageMeta = GROWTH_STAGE_META[tree.growthLevel];
  const isMaxLevel = tree.growthLevel >= 5;
  const currentProgress = tree.progressMinutes || 0;

  const presets = useMemo(
    () => buildSixEvolutionPresets(spec.minutesPerLevel),
    [spec.minutesPerLevel]
  );

  const defaultPresetId = useMemo(() => {
    const oneLvl = presets.find((p) => p.steps === 1);
    if (oneLvl && !isChoiceBeyondMax(1, tree.growthLevel, 5, currentProgress, spec.minutesPerLevel)) {
      return oneLvl.id;
    }
    return presets[0].id;
  }, [presets, tree.growthLevel, currentProgress, spec.minutesPerLevel]);

  const [taskInput, setTaskInput] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPresetId);

  useEffect(() => {
    setSelectedPresetId(defaultPresetId);
  }, [defaultPresetId]);

  const selectedPreset = presets.find((p) => p.id === selectedPresetId) ?? presets[0];
  const totalEvolutionMinutes = 5 * spec.minutesPerLevel;

  const outcome = useMemo(
    () =>
      computeLevelOutcome(
        tree.growthLevel,
        5,
        currentProgress,
        spec.minutesPerLevel,
        selectedPreset.creditedMinutes
      ),
    [tree.growthLevel, currentProgress, spec.minutesPerLevel, selectedPreset.creditedMinutes]
  );

  const currentImg = useMemo(
    () => getTreePreviewDataUrl(tree.speciesId, tree.growthLevel, Boolean(tree.isWithered)),
    [tree.speciesId, tree.growthLevel, tree.isWithered]
  );
  const previewNextLvl = (
    outcome.levelsGained > 0 ? outcome.nextLevel : Math.min(5, tree.growthLevel + 1)
  ) as GrowthLevel;
  const nextImg = useMemo(
    () => getTreePreviewDataUrl(tree.speciesId, previewNextLvl, false),
    [tree.speciesId, previewNextLvl]
  );
  const treeTotalSeconds = useMemo(
    () => tree.sessions.reduce((sum, s) => sum + s.durationSeconds, 0),
    [tree.sessions]
  );

  const currentPartialPct =
    !isMaxLevel && spec.minutesPerLevel > 0
      ? Math.min(99, Math.round((currentProgress / spec.minutesPerLevel) * 100))
      : 0;
  const totalRemainingMin = Math.max(
    0,
    (5 - tree.growthLevel) * spec.minutesPerLevel - currentProgress
  );
  const canQuickRemove = (tree.growthLevel === 0 && tree.sessions.length === 0) || tree.isWithered;

  return (
    <aside className="fixed top-[74px] right-3 bottom-4 z-30 w-[372px] max-w-[calc(100vw-24px)] pointer-events-none flex flex-col justify-start">
      <div className="pointer-events-auto mr-glass rounded-2xl p-4 flex flex-col gap-3.5 max-h-full overflow-y-auto forest-scroll animate-float-in">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: spec.accentColor }}
              />
              <h2 className="font-semibold text-[15px] text-[#F4F1EA] truncate">{spec.name}</h2>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                  spec.rarity === 'Légendaire'
                    ? 'bg-[#4DD0E1]/18 text-[#9EEFF8] border border-[#4DD0E1]/35'
                    : 'bg-[#C5A059]/14 text-[#E6C98B] border border-[#C5A059]/25'
                }`}
              >
                {spec.rarity}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-[#8FA2B7]">
              <button
                type="button"
                onClick={() => onFocus(tree.x, tree.y, 1, 1)}
                className="inline-flex items-center gap-1 hover:text-[#FFE082] cursor-pointer"
              >
                <Crosshair className="w-3 h-3 text-[#C5A059]" />
                <span className="font-mono">
                  ({tree.x + 1}, {tree.y + 1})
                </span>
              </button>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatShortFrenchDate(tree.plantedAt)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8FA2B7] hover:text-[#F4F1EA] hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#0A1320]/85 border border-white/8 p-3 flex items-center gap-3.5">
          <div className="w-[74px] h-[82px] rounded-xl bg-gradient-to-b from-[#16273B]/80 to-[#0C1726] border border-[#C5A059]/25 flex items-end justify-center p-1.5 shrink-0">
            <img src={currentImg} alt={spec.name} className="h-[72px] w-auto object-contain" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#FFE082]">
                Niveau {tree.growthLevel} / 5
              </span>
              {!isMaxLevel ? (
                <span className="text-[10px] text-[#9BB0C6] tabular-nums">
                  Restant : {formatMinutesCompact(totalRemainingMin)}
                </span>
              ) : (
                <span className="text-[10px] text-[#8FA2B7]">
                  Total {formatMinutesCompact(totalEvolutionMinutes)}
                </span>
              )}
            </div>
            <div className="text-xs font-medium text-[#F4F1EA] mt-0.5 truncate">
              {stageMeta.title}
            </div>
            <p className="text-[11px] text-[#8FA2B7] leading-snug mt-0.5">{stageMeta.subtitle}</p>

            <div className="grid grid-cols-5 gap-1.5 mt-2">
              {([1, 2, 3, 4, 5] as GrowthLevel[]).map((lvl) => {
                const isDone = lvl <= tree.growthLevel;
                const isPartial = lvl === tree.growthLevel + 1 && currentPartialPct > 0;
                return (
                  <div key={lvl} className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isDone
                          ? tree.isWithered
                            ? 'bg-amber-700/75'
                            : lvl === 5
                              ? 'bg-gradient-to-r from-[#FFE082] to-[#4DD0E1]'
                              : 'bg-[#C5A059]'
                          : isPartial
                            ? 'bg-[#C5A059]/75'
                            : ''
                      }`}
                      style={{
                        width: isDone ? '100%' : isPartial ? `${currentPartialPct}%` : '0%',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {tree.isWithered && !isMaxLevel && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/40 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-100">
            <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>Terminez une session pour raviver cette pousse et la faire évoluer.</span>
          </div>
        )}

        {isMaxLevel ? (
          <div className="rounded-xl bg-gradient-to-br from-[#C5A059]/22 via-[#15263B]/90 to-[#4DD0E1]/14 border border-[#C5A059]/50 p-3.5 flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#C5A059]/25 border border-[#FFE082]/40 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#FFE082]" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#FFE8B3]">
                  {spec.isCarnivorous
                    ? 'Plante Carnivore Spéciale'
                    : spec.isFlower
                      ? 'Fleur épanouie'
                      : 'Arbre accompli'}{' '}
                  — Niveau 5/5 atteint !
                </div>
                <p className="text-[11px] text-[#C2CEDB] mt-0.5 leading-snug">
                  {spec.description}
                </p>
              </div>
            </div>

            {treeTotalSeconds > 0 && (
              <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-[#09111B]/55 text-[#B4C3D4]">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                  Concentration investie
                </span>
                <span className="font-semibold text-[#F4F1EA] tabular-nums">
                  {formatFocusDuration(treeTotalSeconds)}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onMoveTree(tree)}
                className="py-2 px-3 rounded-xl bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-300/45 text-xs font-bold text-cyan-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Move className="w-3.5 h-3.5 text-cyan-300" />
                <span>Déplacer</span>
              </button>
              <button
                type="button"
                onClick={() => onStashTree(tree)}
                className="py-2 px-3 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059]/32 border border-[#FFE082]/40 text-xs font-bold text-[#FFF0B3] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5 text-[#FFE082]" />
                <span>Ranger</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenVault}
              className="mr-gold-button w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Landmark className="w-4 h-4" />
              <span>Ouvrir le Coffre</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-[#0D1A2B]/88 border border-[#C5A059]/30 p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#FFE8B3] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>6 choix · Total {formatMinutesCompact(totalEvolutionMinutes)}</span>
              </span>
              <span className="text-[11px] text-[#9BB0C6]">
                1 niv. = {formatMinutesCompact(spec.minutesPerLevel)}
              </span>
            </div>

            {/* Exact 6 Duration Choices: ½ niv., +1, +2, +3, +4, +5 (Total / 5)! */}
            <div className="grid grid-cols-3 gap-2">
              {presets.map((preset) => {
                const disabled = isChoiceBeyondMax(
                  preset.steps ?? 1,
                  tree.growthLevel,
                  5,
                  currentProgress,
                  spec.minutesPerLevel
                );
                const active = preset.id === selectedPresetId && !disabled;
                const pOut = computeLevelOutcome(
                  tree.growthLevel,
                  5,
                  currentProgress,
                  spec.minutesPerLevel,
                  preset.creditedMinutes
                );
                const badge = formatChoiceBadge(
                  preset,
                  pOut.levelsGained,
                  pOut.nextLevel,
                  5,
                  pOut.progressPercent,
                  disabled
                );

                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`py-2 px-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                      disabled
                        ? 'bg-[#09111B]/40 border border-white/5 text-[#52657A] opacity-40 cursor-not-allowed'
                        : active
                          ? 'bg-[#C5A059]/28 border border-[#FFE082] text-[#FFF1C2] shadow-[0_0_14px_rgba(197,160,89,0.3)] cursor-pointer'
                          : preset.isHalfStep
                            ? 'bg-[#09111B]/75 border border-cyan-400/20 text-[#C9D9E8] hover:border-cyan-300/55 cursor-pointer'
                            : 'bg-[#09111B]/75 border border-white/10 text-[#C2D0DE] hover:border-[#C5A059]/50 hover:text-[#F4F1EA] cursor-pointer'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight tabular-nums">
                      {preset.shortLabel}
                    </span>
                    <span
                      className={`text-[10px] font-semibold mt-0.5 ${
                        disabled
                          ? 'text-[#52657A]'
                          : pOut.reachedMax
                            ? 'text-[#FFE082]'
                            : pOut.levelsGained >= 1
                              ? active
                                ? 'text-[#FFE082]'
                                : 'text-[#9FE22A]'
                              : 'text-cyan-300'
                      }`}
                    >
                      {badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Impact Summary */}
            <div className="rounded-xl bg-[#09111B]/80 border border-[#C5A059]/25 p-2.5 flex items-center gap-2.5">
              <img
                src={nextImg}
                alt="Aperçu"
                className="w-11 h-11 object-contain rounded-lg bg-[#112033] p-1 shrink-0"
              />
              <div className="text-[11px] leading-snug min-w-0">
                {outcome.levelsGained >= 1 ? (
                  <>
                    <div className="font-bold text-[#FFE082]">
                      Monte de +{outcome.levelsGained} niveau{outcome.levelsGained > 1 ? 'x' : ''}{' '}
                      (Niv. {tree.growthLevel}/5 → {outcome.nextLevel}/5
                      {outcome.reachedMax ? ' · MAX !' : ''})
                    </div>
                    {!outcome.reachedMax && outcome.progressPercent > 0 && (
                      <div className="text-[#9BB0C6] mt-0.5">
                        + {outcome.progressPercent} % d’avance sur le Niveau {outcome.nextLevel + 1}
                        /5
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-[#F4F1EA]">
                      Avance à {outcome.progressPercent} % du Niveau {tree.growthLevel + 1}/5
                    </div>
                    <div className="text-[#9BB0C6] mt-0.5">
                      Encore {formatMinutesCompact(outcome.minutesRemainingForNext)} pour atteindre
                      le Niveau {tree.growthLevel + 1}/5.
                    </div>
                  </>
                )}
              </div>
            </div>

            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const trimmed = taskInput.trim();
                  setTaskInput('');
                  onStartSession(tree, trimmed, selectedPreset);
                }
              }}
              placeholder="Objectif (ex. Rédiger la stratégie Q4)…"
              maxLength={80}
              className="w-full rounded-xl bg-[#09111B]/90 border border-white/12 focus:border-[#C5A059] focus:outline-none px-3 py-2 text-xs text-[#F4F1EA] placeholder:text-[#5C7086]"
            />

            <button
              type="button"
              onClick={() => {
                const trimmed = taskInput.trim();
                setTaskInput('');
                onStartSession(tree, trimmed, selectedPreset);
              }}
              className="mr-gold-button animate-gold-pulse w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {tree.isWithered ? 'Raviver · ' : 'Lancer '}
                {selectedPreset.label}{' '}
                {outcome.levelsGained >= 1
                  ? `(+${outcome.levelsGained} niv.)`
                  : `(½ niv. · ${outcome.progressPercent}%)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const trimmed = taskInput.trim();
                setTaskInput('');
                onStartSession(
                  tree,
                  trimmed,
                  buildQuickDemoPreset(spec.minutesPerLevel, currentProgress)
                );
              }}
              className="w-full py-1.5 rounded-lg text-[11px] font-medium text-cyan-200/85 hover:text-cyan-100 hover:bg-cyan-400/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Zap className="w-3 h-3 text-cyan-300" />
              <span>Test rapide 5s (+1 niveau instantané)</span>
            </button>

            {canQuickRemove && (
              <button
                type="button"
                onClick={() => onRemoveTree(tree)}
                className="w-full py-1.5 rounded-lg text-[11px] text-[#7E92A8] hover:text-rose-300 hover:bg-rose-500/10 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Retirer cette graine</span>
              </button>
            )}
          </div>
        )}

        {tree.sessions.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] font-semibold text-[#8FA2B7]">
              <span>Tâches accomplies ({tree.sessions.length})</span>
              <span className="tabular-nums text-[#C5A059]">
                {formatFocusDuration(treeTotalSeconds)}
              </span>
            </div>
            <div className="space-y-1.5 max-h-[120px] overflow-y-auto forest-scroll pr-0.5">
              {[...tree.sessions].reverse().map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-xl bg-[#0A1320]/75 border border-white/6 px-2.5 py-2 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8BC34A] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs text-[#E8E4DB] truncate">{sess.task}</div>
                      <div className="text-[10px] text-[#7C90A6] mt-0.5">
                        Niv. {sess.fromLevel} → {sess.toLevel} ·{' '}
                        {formatShortFrenchDate(sess.completedAt)}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-[#C5A059] tabular-nums shrink-0 bg-[#C5A059]/10 px-1.5 py-0.5 rounded">
                    {formatFocusDuration(sess.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
