import { GROWTH_STAGE_META, SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import { getStructurePreviewDataUrl } from '../engine/spriteCache';
import { getTreePreviewDataUrl } from '../engine/treeRenderer';
import type {
  ActiveSession,
  EvolutionEvent,
  ForestPersistedState,
  GrowthLevel,
} from '../types/forest';

export interface BridgedSessionPayload extends ActiveSession {
  stageTitleFrom: string;
  stageTitleTo: string;
  accentColor: string;
  fromPreview: string;
  toPreview: string;
  stagePreviews: Record<number, string>;
  stageTitles: Record<number, string>;
}

export interface BridgedCompletionPayload extends EvolutionEvent {
  fromPreview: string;
  toPreview: string;
  accentColor: string;
  stageTitleTo: string;
}

export type ForestOutboundMessage =
  | { type: 'MY_REALITY_FOREST_READY' }
  | { type: 'MY_REALITY_FOREST_STATE_SYNC'; state: ForestPersistedState }
  | { type: 'MY_REALITY_FOREST_SESSION_START'; session: BridgedSessionPayload }
  | { type: 'MY_REALITY_FOREST_SESSION_COMPLETE'; event: BridgedCompletionPayload }
  | {
      type: 'MY_REALITY_FOREST_SESSION_ABANDON';
      displayName: string;
      targetKind: 'tree' | 'structure';
    }
  | { type: 'MY_REALITY_FOREST_NAVIGATE_AGENDA' };

export type ForestInboundMessage =
  | { type: 'MY_REALITY_HOST_INIT'; savedForestState?: unknown }
  | { type: 'MY_REALITY_HOST_ABANDON_SESSION' }
  | { type: 'MY_REALITY_HOST_FOCUS_ACTIVE' }
  | { type: 'MY_REALITY_HOST_COMPLETE_CHECK' };

export function isEmbeddedInDashboard(): boolean {
  try {
    return typeof window !== 'undefined' && window.parent !== window;
  } catch {
    return false;
  }
}

export function postToDashboard(message: ForestOutboundMessage): void {
  if (!isEmbeddedInDashboard()) return;
  try {
    window.parent.postMessage(message, '*');
  } catch {
    // Ignore cross-origin posting issues silently
  }
}

function getStageTitle(targetKind: 'tree' | 'structure', level: number): string {
  const clamped = Math.max(0, Math.min(5, Math.round(level))) as GrowthLevel;
  if (targetKind === 'tree') {
    return GROWTH_STAGE_META[clamped]?.title ?? `Niveau ${clamped}/5`;
  }
  const structStages: Record<number, string> = {
    0: 'Fondations & Chantier',
    1: 'Base Érigée',
    2: 'Gros Œuvre',
    3: 'Façades & Structure',
    4: 'Finitions Nobles',
    5: 'Monument Achevé',
  };
  return structStages[clamped] ?? `Niveau ${clamped}/5`;
}

function getPreviewForTarget(
  targetKind: 'tree' | 'structure',
  level: number,
  speciesId?: ActiveSession['speciesId'],
  structureId?: ActiveSession['structureId']
): string {
  const clamped = Math.max(0, Math.min(5, Math.round(level))) as GrowthLevel;
  if (targetKind === 'tree' && speciesId) {
    return getTreePreviewDataUrl(speciesId, clamped, false);
  }
  if (targetKind === 'structure' && structureId) {
    return getStructurePreviewDataUrl(structureId, clamped);
  }
  return '';
}

export function buildBridgedSessionPayload(session: ActiveSession): BridgedSessionPayload {
  const targetLvl =
    session.levelsGained > 0
      ? Math.max(session.fromLevel, Math.min(session.maxLevel, session.targetLevel))
      : Math.min(session.maxLevel, session.fromLevel + 1);

  const stagePreviews: Record<number, string> = {};
  const stageTitles: Record<number, string> = {};
  const maxLvl = Math.max(1, Math.min(5, session.maxLevel || 5));

  for (let lvl = 0; lvl <= maxLvl; lvl++) {
    stagePreviews[lvl] = getPreviewForTarget(
      session.targetKind,
      lvl,
      session.speciesId,
      session.structureId
    );
    stageTitles[lvl] = getStageTitle(session.targetKind, lvl);
  }

  const accentColor =
    session.targetKind === 'tree' && session.speciesId
      ? SPECIES_MAP[session.speciesId]?.accentColor ?? '#C5A059'
      : session.structureId
        ? STRUCTURES_MAP[session.structureId]?.accentColor ?? '#C5A059'
        : '#C5A059';

  return {
    ...session,
    stageTitleFrom: getStageTitle(session.targetKind, session.fromLevel),
    stageTitleTo: getStageTitle(session.targetKind, targetLvl),
    accentColor,
    fromPreview: stagePreviews[session.fromLevel] ?? '',
    toPreview: stagePreviews[targetLvl] ?? '',
    stagePreviews,
    stageTitles,
  };
}

export function buildBridgedCompletionPayload(event: EvolutionEvent): BridgedCompletionPayload {
  const accentColor =
    event.targetKind === 'tree' && event.speciesId
      ? SPECIES_MAP[event.speciesId]?.accentColor ?? '#C5A059'
      : event.structureId
        ? STRUCTURES_MAP[event.structureId]?.accentColor ?? '#C5A059'
        : '#C5A059';

  return {
    ...event,
    fromPreview: getPreviewForTarget(
      event.targetKind,
      event.fromLevel,
      event.speciesId,
      event.structureId
    ),
    toPreview: getPreviewForTarget(
      event.targetKind,
      event.toLevel,
      event.speciesId,
      event.structureId
    ),
    accentColor,
    stageTitleTo: getStageTitle(event.targetKind, event.toLevel),
  };
}
