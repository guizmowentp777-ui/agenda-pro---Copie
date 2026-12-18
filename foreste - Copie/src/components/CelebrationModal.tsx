import { Award, Landmark, Sparkles, X } from 'lucide-react';
import { GROWTH_STAGE_META, SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getTreePreviewDataUrl } from '../engine/treeRenderer';
import type { EvolutionEvent, GrowthLevel } from '../types/forest';
import { formatFocusDuration } from '../utils/storage';

interface CelebrationModalProps {
  event: EvolutionEvent | null;
  onClose: () => void;
  onOpenVault: () => void;
  onContinueTarget: (event: EvolutionEvent) => void;
}

export function CelebrationModal({
  event,
  onClose,
  onOpenVault,
  onContinueTarget,
}: CelebrationModalProps) {
  if (!event) return null;

  const isStruct = event.targetKind === 'structure';
  const accentColor =
    isStruct && event.structureId
      ? STRUCTURES_MAP[event.structureId].accentColor
      : event.speciesId
        ? SPECIES_MAP[event.speciesId].accentColor
        : '#C5A059';
  const description =
    isStruct && event.structureId
      ? STRUCTURES_MAP[event.structureId].description
      : event.speciesId
        ? SPECIES_MAP[event.speciesId].description
        : '';

  const previewImg =
    isStruct && event.structureId
      ? getStructurePreviewDataUrl(event.structureId, event.toLevel)
      : event.speciesId
        ? getTreePreviewDataUrl(event.speciesId, event.toLevel as GrowthLevel)
        : '';

  if (event.reachedMax) {
    const spec = event.speciesId ? SPECIES_MAP[event.speciesId] : undefined;
    const isSpecialStruct = Boolean(
      event.structureId && STRUCTURES_MAP[event.structureId]?.category === 'specials'
    );
    const maxBadgeLabel = isStruct
      ? isSpecialStruct
        ? 'Spécial 20×20 achevé — Chef-d’œuvre 5/5 !'
        : 'Monument achevé — Niveau 5/5 !'
      : spec?.isCarnivorous
        ? 'Plante Carnivore Spéciale — Niveau 5/5 !'
        : spec?.isFlower
          ? 'Fleur épanouie — Niveau 5/5 !'
          : 'Arbre accompli — Niveau 5/5 atteint !';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050A12]/76 backdrop-blur-md">
        <div className="mr-glass rounded-3xl max-w-md w-full p-6 text-center relative overflow-hidden animate-float-in border-[#FFE082]/55 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-38 blur-3xl"
            style={{ backgroundColor: accentColor }}
          />
          {/* Floating golden celebratory sparkles */}
          <div className="pointer-events-none absolute inset-x-8 top-14 h-24 overflow-hidden">
            {[12, 28, 46, 66, 82, 92].map((leftPct, i) => (
              <span
                key={leftPct}
                className="animate-sparkle-float absolute w-2 h-2 rounded-full"
                style={{
                  left: `${leftPct}%`,
                  bottom: `${(i % 3) * 14}px`,
                  backgroundColor: i % 2 === 0 ? '#FFE082' : accentColor,
                  animationDelay: `${i * 0.34}s`,
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-xl flex items-center justify-center text-[#8FA2B7] hover:text-[#F4F1EA] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mr-shimmer inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#C5A059]/24 border border-[#FFE082]/50 text-[#FFF0B8] text-[11px] font-bold mb-3">
            <Award className="w-3.5 h-3.5 text-[#FFE082]" />
            <span>{maxBadgeLabel}</span>
          </div>

          <div className="mx-auto w-40 h-40 rounded-2xl bg-gradient-to-b from-[#172A40]/85 to-[#0B1523]/95 border border-[#FFE082]/40 flex items-center justify-center p-3 my-2 shadow-[0_0_40px_rgba(255,224,130,0.28)]">
            <img
              src={previewImg}
              alt={event.displayName}
              className="max-h-32 max-w-32 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
            />
          </div>

          <h3 className="font-editorial text-2xl font-semibold text-[#F4F1EA] mt-3">
            {event.displayName}
          </h3>
          <p className="text-xs text-[#9BB0C6] mt-1">{description}</p>
          <p className="text-[11px] text-cyan-200/85 mt-1.5">
            Déplacement libre et rangement en Inventaire désormais débloqués !
          </p>

          <div className="mt-4 rounded-xl bg-[#09111B]/70 border border-white/8 px-3.5 py-2.5 text-xs text-[#CBD6E2]">
            <span className="text-[#8FA2B7]">Dernière session : </span>
            <strong className="text-[#F4F1EA] font-medium">{event.task}</strong>
            <span className="text-[#C5A059] ml-1.5">
              ({formatFocusDuration(event.durationSeconds)})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-medium text-[#E5E0D6] cursor-pointer"
            >
              Admirer le domaine
            </button>
            <button
              type="button"
              onClick={onOpenVault}
              className="mr-gold-button py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Landmark className="w-4 h-4" />
              <span>Ouvrir le Coffre</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const headline =
    event.levelsGained > 0
      ? `+${event.levelsGained} niveau${event.levelsGained > 1 ? 'x' : ''} ! Niv. ${event.fromLevel}/5 → ${event.toLevel}/5`
      : `Progression sauvegardée (${event.progressPercent}% vers Niv. ${event.toLevel + 1}/5)`;

  const stageTitle = isStruct
    ? `Niveau ${event.toLevel}/5`
    : GROWTH_STAGE_META[event.toLevel as GrowthLevel]?.title ?? `Niveau ${event.toLevel}/5`;

  return (
    <div className="fixed top-[74px] left-1/2 -translate-x-1/2 z-40 w-[404px] max-w-[calc(100vw-24px)] pointer-events-none">
      <div className="pointer-events-auto mr-glass rounded-2xl p-3.5 flex items-center gap-3.5 border-[#C5A059]/50 shadow-[0_12px_40px_rgba(0,0,0,0.6)] animate-float-in">
        <div className="w-16 h-16 rounded-xl bg-[#0B1626] border border-[#C5A059]/35 flex items-center justify-center p-1 shrink-0">
          <img
            src={previewImg}
            alt={event.displayName}
            className="max-h-14 max-w-14 object-contain"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FFE082]">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
            <span className="truncate">{headline}</span>
          </div>
          <div className="text-sm font-semibold text-[#F4F1EA] truncate mt-0.5">
            {event.displayName} · {stageTitle}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <button
              type="button"
              onClick={() => onContinueTarget(event)}
              className="px-2.5 py-1 rounded-lg bg-[#C5A059]/22 hover:bg-[#C5A059]/34 border border-[#C5A059]/45 text-[11px] font-semibold text-[#FFE8B3] cursor-pointer"
            >
              {isStruct ? 'Poursuivre le chantier' : 'Continuer à faire pousser'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-1 rounded-lg text-[11px] text-[#8FA2B7] hover:text-[#F4F1EA] cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="self-start p-1 rounded-lg text-[#8FA2B7] hover:text-[#F4F1EA] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
