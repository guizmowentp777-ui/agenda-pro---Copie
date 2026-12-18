import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EyeOff } from 'lucide-react';
import { CelebrationModal } from './components/CelebrationModal';
import { HeaderBar } from './components/HeaderBar';
import { InventoryModal } from './components/InventoryModal';
import { JournalModal } from './components/JournalModal';
import { MiniMap, type MiniMapViewport } from './components/MiniMap';
import { QuickRecentDock, type RecentPick } from './components/QuickRecentDock';
import { SettingsModal } from './components/SettingsModal';
import { SidePanel } from './components/SidePanel';
import { VaultChestModal } from './components/VaultChestModal';
import { computeDomainProgression } from './data/progression';
import { generateSampleForestState } from './data/sampleForest';
import { SPECIES_MAP } from './data/species';
import { STRUCTURES_MAP } from './data/structures';
import { ForestCanvas, type ForestCanvasHandle } from './engine/ForestCanvas';
import { ISLAND_CENTER_X, ISLAND_CENTER_Y, getEffectiveFootprint } from './engine/isoMath';
import {
  GRID_SIZE,
  computeLevelOutcome,
  tileKey,
  type ActiveSession,
  type AtmosphereMode,
  type DurationPreset,
  type EvolutionEvent,
  type ForestPersistedState,
  type GrowthLevel,
  type InventoryItem,
  type OccupancyEntry,
  type PlacedStructure,
  type PlacementTool,
  type PlantedTree,
  type SpeciesId,
  type StructureId,
  type WeatherMode,
} from './types/forest';
import { forestAudio, type AmbientSoundscape } from './utils/audio';
import {
  buildBridgedCompletionPayload,
  buildBridgedSessionPayload,
  isEmbeddedInDashboard,
  postToDashboard,
  type ForestInboundMessage,
} from './utils/agendaBridge';
import {
  createEmptyState,
  exportForestJSON,
  formatCountdown,
  loadForestState,
  saveForestState,
  validateForestState,
} from './utils/storage';

export default function App() {
  const canvasRef = useRef<ForestCanvasHandle>(null);
  const completedSessionStartedAtRef = useRef<number | null>(null);
  const isEmbedded = useMemo(() => isEmbeddedInDashboard(), []);

  const [forestState, setForestState] = useState<ForestPersistedState>(() => loadForestState());
  const [placementTool, setPlacementTool] = useState<PlacementTool>(null);
  const [continuousPlace, setContinuousPlace] = useState(false);
  const [recentPicks, setRecentPicks] = useState<RecentPick[]>([]);
  const [undoStack, setUndoStack] = useState<
    ({ kind: 'tree'; key: string; name: string } | { kind: 'structure'; id: string; name: string })[]
  >([]);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [ambientMode, setAmbientMode] = useState<AmbientSoundscape>('off');
  const [miniMapViewport, setMiniMapViewport] = useState<MiniMapViewport>({
    camX: ISLAND_CENTER_X,
    camY: ISLAND_CENTER_Y,
    zoom: 0.42,
    viewW: 1280,
    viewH: 800,
  });

  const atmosphere: AtmosphereMode = forestState.atmosphere ?? 'day';
  const weather: WeatherMode = forestState.weather ?? 'clear';
  const dailyGoalMinutes = forestState.dailyGoalMinutes ?? 60;

  const progression = useMemo(() => computeDomainProgression(forestState), [forestState]);

  const [selectedTile, setSelectedTile] = useState<{ x: number; y: number } | null>(null);
  const [selectedStructureKey, setSelectedStructureKey] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [celebration, setCelebration] = useState<EvolutionEvent | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [bannerToast, setBannerToast] = useState<string | null>(null);

  useEffect(() => {
    forestAudio.setEnabled(forestState.soundEnabled);
    saveForestState(forestState);
  }, [forestState]);

  // Notify dashboard host when embedded & mirror state for offline persistence
  useEffect(() => {
    if (!isEmbedded) return;
    postToDashboard({ type: 'MY_REALITY_FOREST_READY' });
  }, [isEmbedded]);

  useEffect(() => {
    if (!isEmbedded) return;
    const timer = window.setTimeout(() => {
      postToDashboard({ type: 'MY_REALITY_FOREST_STATE_SYNC', state: forestState });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [forestState, isEmbedded]);

  const handleReturnToAgenda = useCallback(() => {
    postToDashboard({ type: 'MY_REALITY_FOREST_NAVIGATE_AGENDA' });
  }, []);

  const showToast = useCallback((msg: string) => {
    setBannerToast(msg);
  }, []);

  useEffect(() => {
    if (!bannerToast) return;
    const timer = window.setTimeout(() => setBannerToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [bannerToast]);

  // O(1) multi-tile occupancy lookup map for trees & structures (1×1 up to 20×20)
  const occupancyMap = useMemo(() => {
    const map = new Map<string, OccupancyEntry>();
    for (const [key, tree] of Object.entries(forestState.trees)) {
      map.set(key, { kind: 'tree', key, tree });
    }
    for (const [id, st] of Object.entries(forestState.structures)) {
      const def = STRUCTURES_MAP[st.structureId];
      if (!def) continue;
      const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
      for (let dx = 0; dx < w; dx++) {
        for (let dy = 0; dy < h; dy++) {
          map.set(tileKey(st.x + dx, st.y + dy), { kind: 'structure', id, structure: st });
        }
      }
    }
    return map;
  }, [forestState.trees, forestState.structures]);

  const { totalPlanted, totalStructures } = useMemo(() => {
    return {
      totalPlanted: Object.keys(forestState.trees).length,
      totalStructures: Object.keys(forestState.structures).length,
    };
  }, [forestState.trees, forestState.structures]);

  const selectedTree: PlantedTree | null = useMemo(() => {
    if (!selectedTile) return null;
    return forestState.trees[tileKey(selectedTile.x, selectedTile.y)] ?? null;
  }, [forestState.trees, selectedTile]);

  const selectedStructure: PlacedStructure | null = useMemo(() => {
    if (!selectedStructureKey) return null;
    return forestState.structures[selectedStructureKey] ?? null;
  }, [forestState.structures, selectedStructureKey]);

  const handleTogglePlacementRotation = useCallback(() => {
    setPlacementTool((prev) => {
      if (!prev) return prev;
      if (prev.kind === 'structure') {
        if (!STRUCTURES_MAP[prev.structureId]?.rotatable) return prev;
        return { ...prev, rotation: prev.rotation === 0 ? 1 : 0 };
      }
      if (prev.kind === 'move_structure') {
        if (!STRUCTURES_MAP[prev.structure.structureId]?.rotatable) return prev;
        return { ...prev, rotation: prev.rotation === 0 ? 1 : 0 };
      }
      if (prev.kind === 'place_inventory' && prev.item.kind === 'structure') {
        if (!STRUCTURES_MAP[prev.item.structureId]?.rotatable) return prev;
        return { ...prev, rotation: prev.rotation === 0 ? 1 : 0 };
      }
      return prev;
    });
  }, []);

  const handleUndoLastPlacement = useCallback(() => {
    if (activeSession || undoStack.length === 0) return;
    const latest = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    if (latest.kind === 'tree') {
      setForestState((prev) => {
        if (!prev.trees[latest.key]) return prev;
        const nextTrees = { ...prev.trees };
        delete nextTrees[latest.key];
        return { ...prev, trees: nextTrees };
      });
      setSelectedTile(null);
      showToast(`Pose annulée : ${latest.name} retiré.`);
    } else {
      setForestState((prev) => {
        if (!prev.structures[latest.id]) return prev;
        const nextStructures = { ...prev.structures };
        delete nextStructures[latest.id];
        return { ...prev, structures: nextStructures };
      });
      setSelectedStructureKey(null);
      showToast(`Pose annulée : ${latest.name} retiré.`);
    }
  }, [activeSession, undoStack, showToast]);

  const handleCycleAtmosphere = useCallback(() => {
    const order: AtmosphereMode[] = ['day', 'sunset', 'night', 'aurora'];
    const labels: Record<AtmosphereMode, string> = {
      day: 'Jour Radieux — Rayons matinaux & papillons',
      sunset: 'Heure Dorée — Lumière miel & crépuscule doux',
      night: 'Nuit Étoilée — Lanternes lumineuses & clair de lune',
      aurora: 'Aurore Boréale — Voiles émeraude & ciel cosmique',
    };
    setForestState((prev) => {
      const cur = prev.atmosphere ?? 'day';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      showToast(`Ambiance : ${labels[next]}`);
      return { ...prev, atmosphere: next };
    });
  }, [showToast]);

  const handleCycleWeather = useCallback(() => {
    const order: WeatherMode[] = ['clear', 'petals', 'rain', 'snow'];
    const labels: Record<WeatherMode, string> = {
      clear: 'Ciel Clair — Pollen doré & rayons du soleil',
      petals: 'Brise Fleurie — Pétales & feuilles dansantes',
      rain: 'Pluie Douce — Averse apaisante & gouttes sur l’herbe',
      snow: 'Neige Alpine — Flocons scintillants dans la vallée',
    };
    setForestState((prev) => {
      const cur = prev.weather ?? 'clear';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      showToast(`Météo : ${labels[next]}`);
      return { ...prev, weather: next };
    });
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndoLastPlacement();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (vaultOpen) setVaultOpen(false);
        else if (inventoryOpen) setInventoryOpen(false);
        else if (journalOpen) setJournalOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (celebration) setCelebration(null);
        else if (zenMode) setZenMode(false);
        else if (placementTool) setPlacementTool(null);
        else if (selectedTile && !activeSession) setSelectedTile(null);
        else if (selectedStructureKey) setSelectedStructureKey(null);
      } else if (e.key === '+' || e.key === '=') {
        canvasRef.current?.zoomIn();
      } else if (e.key === '-') {
        canvasRef.current?.zoomOut();
      } else if (e.key === '0') {
        canvasRef.current?.fitIsland();
      } else if (
        (e.key === 'r' || e.key === 'R') &&
        (placementTool?.kind === 'structure' ||
          placementTool?.kind === 'move_structure' ||
          (placementTool?.kind === 'place_inventory' && placementTool.item.kind === 'structure'))
      ) {
        handleTogglePlacementRotation();
      } else if (e.key === 'c' || e.key === 'C') {
        if (!activeSession) {
          setPlacementTool(null);
          setInventoryOpen(false);
          setJournalOpen(false);
          setSettingsOpen(false);
          setVaultOpen((v) => !v);
        }
      } else if (e.key === 'i' || e.key === 'I') {
        if (!activeSession) {
          setPlacementTool(null);
          setVaultOpen(false);
          setJournalOpen(false);
          setSettingsOpen(false);
          setInventoryOpen((v) => !v);
        }
      } else if (e.key === 'j' || e.key === 'J') {
        setVaultOpen(false);
        setInventoryOpen(false);
        setSettingsOpen(false);
        setJournalOpen((v) => !v);
      } else if (e.key === 'l' || e.key === 'L') {
        handleCycleAtmosphere();
      } else if (e.key === 't' || e.key === 'T') {
        handleCycleWeather();
      } else if (e.key === 'f' || e.key === 'F') {
        setZenMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    vaultOpen,
    inventoryOpen,
    journalOpen,
    zenMode,
    settingsOpen,
    celebration,
    placementTool,
    selectedTile,
    selectedStructureKey,
    activeSession,
    handleTogglePlacementRotation,
    handleUndoLastPlacement,
    handleCycleAtmosphere,
    handleCycleWeather,
  ]);

  const handlePickTreeFromVault = useCallback((speciesId: SpeciesId) => {
    setVaultOpen(false);
    setSelectedTile(null);
    setSelectedStructureKey(null);
    setCelebration(null);
    setContinuousPlace(false);
    setPlacementTool({ kind: 'tree', speciesId });
    setRecentPicks((prev) => [
      { kind: 'tree' as const, speciesId },
      ...prev.filter((p) => !(p.kind === 'tree' && p.speciesId === speciesId)),
    ].slice(0, 5));
  }, []);

  const handlePickStructureFromVault = useCallback((structureId: StructureId) => {
    const def = STRUCTURES_MAP[structureId];
    setVaultOpen(false);
    setSelectedTile(null);
    setSelectedStructureKey(null);
    setCelebration(null);
    // Auto-enable continuous paint mode for seamless lake tiles & ground paths!
    setContinuousPlace(Boolean(def?.isGroundLayer));
    setPlacementTool({ kind: 'structure', structureId, rotation: 0 });
    setRecentPicks((prev) => [
      { kind: 'structure' as const, structureId },
      ...prev.filter((p) => !(p.kind === 'structure' && p.structureId === structureId)),
    ].slice(0, 5));
  }, []);

  // Complete active session using exact multi-level + partial progress calculation!
  const completeActiveSession = useCallback((session: ActiveSession) => {
    if (completedSessionStartedAtRef.current === session.startedAt) return;
    completedSessionStartedAtRef.current = session.startedAt;

    const nowIso = new Date().toISOString();
    const sessId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const taskLabel = session.task || 'Session de concentration profonde';

    let finalOutcome = {
      nextLevel: session.targetLevel,
      levelsGained: session.levelsGained,
      nextProgressMinutes: 0,
      progressPercent: 100,
      reachedMax: session.targetLevel >= session.maxLevel,
    };

    setForestState((prev) => {
      if (session.targetKind === 'tree') {
        const existing = prev.trees[session.targetKey];
        if (!existing) return prev;
        const out = computeLevelOutcome(
          existing.growthLevel,
          5,
          existing.progressMinutes || 0,
          session.minutesPerLevel,
          session.creditedMinutes
        );
        finalOutcome = out;

        const newLog = {
          id: sessId,
          task: taskLabel,
          durationSeconds: session.durationSeconds,
          completedAt: nowIso,
          fromLevel: existing.growthLevel,
          toLevel: out.nextLevel,
        };
        return {
          ...prev,
          trees: {
            ...prev.trees,
            [session.targetKey]: {
              ...existing,
              growthLevel: out.nextLevel as GrowthLevel,
              progressMinutes: out.nextProgressMinutes,
              updatedAt: nowIso,
              isWithered: false,
              sessions: [...existing.sessions, newLog],
            },
          },
          totalFocusSeconds: prev.totalFocusSeconds + session.durationSeconds,
          sessionHistory: [
            {
              id: sessId,
              targetKind: 'tree' as const,
              targetId: existing.id,
              x: existing.x,
              y: existing.y,
              speciesId: existing.speciesId,
              task: taskLabel,
              durationSeconds: session.durationSeconds,
              completedAt: nowIso,
              fromLevel: existing.growthLevel,
              toLevel: out.nextLevel,
            },
            ...prev.sessionHistory,
          ].slice(0, 500),
        };
      } else {
        const existing = prev.structures[session.targetKey];
        if (!existing) return prev;
        const out = computeLevelOutcome(
          existing.level,
          session.maxLevel,
          existing.progressMinutes || 0,
          session.minutesPerLevel,
          session.creditedMinutes
        );
        finalOutcome = out;

        const newLog = {
          id: sessId,
          task: taskLabel,
          durationSeconds: session.durationSeconds,
          completedAt: nowIso,
          fromLevel: existing.level,
          toLevel: out.nextLevel,
        };
        return {
          ...prev,
          structures: {
            ...prev.structures,
            [session.targetKey]: {
              ...existing,
              level: out.nextLevel,
              progressMinutes: out.nextProgressMinutes,
              updatedAt: nowIso,
              sessions: [...existing.sessions, newLog],
            },
          },
          totalFocusSeconds: prev.totalFocusSeconds + session.durationSeconds,
          sessionHistory: [
            {
              id: sessId,
              targetKind: 'structure' as const,
              targetId: existing.id,
              x: existing.x,
              y: existing.y,
              structureId: existing.structureId,
              task: taskLabel,
              durationSeconds: session.durationSeconds,
              completedAt: nowIso,
              fromLevel: existing.level,
              toLevel: out.nextLevel,
            },
            ...prev.sessionHistory,
          ].slice(0, 500),
        };
      }
    });

    setActiveSession(null);
    setRemainingSeconds(0);
    if (session.targetKind === 'tree') {
      setSelectedTile({ x: session.x, y: session.y });
      setSelectedStructureKey(null);
    } else {
      setSelectedStructureKey(session.targetKey);
      setSelectedTile(null);
    }

    forestAudio.playLevelUp(finalOutcome.reachedMax);
    canvasRef.current?.centerOnFootprint(
      session.x,
      session.y,
      session.footprintW,
      session.footprintH
    );
    canvasRef.current?.triggerLevelUpBurst(
      session.x,
      session.y,
      session.footprintW,
      session.footprintH,
      finalOutcome.reachedMax
    );

    const completionEvent: EvolutionEvent = {
      id: sessId,
      targetKind: session.targetKind,
      targetKey: session.targetKey,
      x: session.x,
      y: session.y,
      speciesId: session.speciesId,
      structureId: session.structureId,
      displayName: session.displayName,
      fromLevel: session.fromLevel,
      toLevel: finalOutcome.nextLevel,
      maxLevel: session.maxLevel,
      levelsGained: finalOutcome.levelsGained,
      progressPercent: finalOutcome.progressPercent,
      task: taskLabel,
      durationSeconds: session.durationSeconds,
      reachedMax: finalOutcome.reachedMax,
      timestamp: Date.now(),
    };
    setCelebration(completionEvent);
    postToDashboard({
      type: 'MY_REALITY_FOREST_SESSION_COMPLETE',
      event: buildBridgedCompletionPayload(completionEvent),
    });
  }, []);

  useEffect(() => {
    if (!activeSession) {
      document.title = 'My Reality · Forest — Domaine 100×100';
      return;
    }

    const tick = () => {
      const left = Math.max(0, (activeSession.endsAt - Date.now()) / 1000);
      setRemainingSeconds(left);
      document.title = `${formatCountdown(left)} · ${activeSession.displayName} — My Reality Forest`;
      if (left <= 0.02) {
        completeActiveSession(activeSession);
      }
    };

    tick();
    const interval = window.setInterval(tick, 100);
    return () => window.clearInterval(interval);
  }, [activeSession, completeActiveSession]);

  const handleTileClick = useCallback(
    (x: number, y: number) => {
      const key = tileKey(x, y);
      const occ = occupancyMap.get(key);

      if (activeSession) {
        if (occ?.kind === 'tree') {
          showToast(
            `${SPECIES_MAP[occ.tree.speciesId].name} (Niv. ${occ.tree.growthLevel}/5) — chrono déjà actif sur ${activeSession.displayName}.`
          );
        } else if (occ?.kind === 'structure') {
          showToast(
            `${STRUCTURES_MAP[occ.structure.structureId].name} — chrono déjà actif sur ${activeSession.displayName}.`
          );
        }
        return;
      }

      if (placementTool) {
        if (placementTool.kind === 'structure') {
          const def = STRUCTURES_MAP[placementTool.structureId];
          const rot: 0 | 1 = def.rotatable ? placementTool.rotation : 0;
          const { w, h } = getEffectiveFootprint(def.width, def.height, rot);

          if (x + w > GRID_SIZE || y + h > GRID_SIZE) {
            showToast(`Emplacement hors limites : « ${def.name} » requiert ${w}×${h} cases.`);
            return;
          }
          for (let dx = 0; dx < w; dx++) {
            for (let dy = 0; dy < h; dy++) {
              if (occupancyMap.has(tileKey(x + dx, y + dy))) {
                showToast(`Case occupée : « ${def.name} » nécessite ${w}×${h} cases libres.`);
                return;
              }
            }
          }

          const nowIso = new Date().toISOString();
          const newStruct: PlacedStructure = {
            id: `struct-${def.id}-${x}-${y}-${Date.now()}`,
            x,
            y,
            structureId: def.id,
            rotation: rot,
            level: 0,
            progressMinutes: 0,
            placedAt: nowIso,
            updatedAt: nowIso,
            sessions: [],
          };

          setForestState((prev) => ({
            ...prev,
            structures: {
              ...prev.structures,
              [newStruct.id]: newStruct,
            },
          }));
          setUndoStack((prev) => [...prev.slice(-14), { kind: 'structure', id: newStruct.id, name: def.name }]);
          if (!continuousPlace) {
            setPlacementTool(null);
            setSelectedTile(null);
            setSelectedStructureKey(def.isGroundLayer ? null : newStruct.id);
          }
          forestAudio.playPlant();
          canvasRef.current?.triggerPlantBurst(x, y, w, h);
          return;
        } else if (placementTool.kind === 'tree') {
          if (occ) {
            showToast('Cette case est déjà occupée — choisissez une case libre.');
            return;
          }
          const nowIso = new Date().toISOString();
          const newTree: PlantedTree = {
            id: `tree-${key}-${Date.now()}`,
            x,
            y,
            speciesId: placementTool.speciesId,
            growthLevel: 0,
            progressMinutes: 0,
            plantedAt: nowIso,
            updatedAt: nowIso,
            isWithered: false,
            sessions: [],
          };

          setForestState((prev) => ({
            ...prev,
            trees: {
              ...prev.trees,
              [key]: newTree,
            },
          }));
          setUndoStack((prev) => [
            ...prev.slice(-14),
            { kind: 'tree', key, name: SPECIES_MAP[placementTool.speciesId].name },
          ]);
          if (!continuousPlace) {
            setPlacementTool(null);
            setSelectedTile({ x, y });
            setSelectedStructureKey(null);
          }
          forestAudio.playPlant();
          canvasRef.current?.triggerPlantBurst(x, y, 1, 1);
          return;
        } else if (placementTool.kind === 'move_tree') {
          const blocked = Boolean(
            occ && !(occ.kind === 'tree' && occ.key === placementTool.sourceKey)
          );
          if (blocked) {
            showToast('Cette case est déjà occupée — choisissez une case libre pour déplacer.');
            return;
          }
          const nowIso = new Date().toISOString();
          setForestState((prev) => {
            const existing = prev.trees[placementTool.sourceKey];
            if (!existing) return prev;
            const nextTrees = { ...prev.trees };
            delete nextTrees[placementTool.sourceKey];
            nextTrees[key] = { ...existing, x, y, updatedAt: nowIso };
            return { ...prev, trees: nextTrees };
          });
          setPlacementTool(null);
          setSelectedTile({ x, y });
          setSelectedStructureKey(null);
          forestAudio.playPlant();
          canvasRef.current?.triggerPlantBurst(x, y, 1, 1);
          showToast(`${SPECIES_MAP[placementTool.tree.speciesId].name} déplacé !`);
          return;
        } else if (placementTool.kind === 'move_structure') {
          const def = STRUCTURES_MAP[placementTool.structure.structureId];
          const rot: 0 | 1 = def.rotatable ? placementTool.rotation : 0;
          const { w, h } = getEffectiveFootprint(def.width, def.height, rot);

          if (x + w > GRID_SIZE || y + h > GRID_SIZE) {
            showToast(`Emplacement hors limites : « ${def.name} » requiert ${w}×${h} cases.`);
            return;
          }
          for (let dx = 0; dx < w; dx++) {
            for (let dy = 0; dy < h; dy++) {
              const entry = occupancyMap.get(tileKey(x + dx, y + dy));
              if (entry && !(entry.kind === 'structure' && entry.id === placementTool.sourceId)) {
                showToast(`Case occupée : « ${def.name} » nécessite ${w}×${h} cases libres.`);
                return;
              }
            }
          }

          const nowIso = new Date().toISOString();
          setForestState((prev) => {
            const existing = prev.structures[placementTool.sourceId];
            if (!existing) return prev;
            return {
              ...prev,
              structures: {
                ...prev.structures,
                [placementTool.sourceId]: {
                  ...existing,
                  x,
                  y,
                  rotation: rot,
                  updatedAt: nowIso,
                },
              },
            };
          });
          setPlacementTool(null);
          setSelectedTile(null);
          setSelectedStructureKey(def.isGroundLayer ? null : placementTool.sourceId);
          forestAudio.playPlant();
          canvasRef.current?.triggerPlantBurst(x, y, w, h);
          showToast(`${def.name} déplacé avec succès !`);
          return;
        } else if (placementTool.kind === 'place_inventory') {
          const invItem = placementTool.item;
          const nowIso = new Date().toISOString();
          if (invItem.kind === 'tree') {
            if (occ) {
              showToast('Cette case est déjà occupée — choisissez une case libre.');
              return;
            }
            const restoredTree: PlantedTree = {
              id: invItem.id,
              x,
              y,
              speciesId: invItem.speciesId,
              growthLevel: invItem.growthLevel,
              progressMinutes: invItem.progressMinutes,
              plantedAt: invItem.storedAt,
              updatedAt: nowIso,
              isWithered: false,
              sessions: invItem.sessions,
            };
            setForestState((prev) => ({
              ...prev,
              trees: { ...prev.trees, [key]: restoredTree },
              inventory: prev.inventory.filter((it) => it.id !== invItem.id),
            }));
            setPlacementTool(null);
            setSelectedTile({ x, y });
            setSelectedStructureKey(null);
            forestAudio.playPlant();
            canvasRef.current?.triggerPlantBurst(x, y, 1, 1);
            showToast(`${SPECIES_MAP[invItem.speciesId].name} reposé depuis l’Inventaire !`);
            return;
          } else {
            const def = STRUCTURES_MAP[invItem.structureId];
            const rot: 0 | 1 = def.rotatable ? placementTool.rotation : 0;
            const { w, h } = getEffectiveFootprint(def.width, def.height, rot);
            if (x + w > GRID_SIZE || y + h > GRID_SIZE) {
              showToast(`Emplacement hors limites : « ${def.name} » requiert ${w}×${h} cases.`);
              return;
            }
            for (let dx = 0; dx < w; dx++) {
              for (let dy = 0; dy < h; dy++) {
                if (occupancyMap.has(tileKey(x + dx, y + dy))) {
                  showToast(`Case occupée : « ${def.name} » nécessite ${w}×${h} cases libres.`);
                  return;
                }
              }
            }
            const restoredStruct: PlacedStructure = {
              id: invItem.id,
              x,
              y,
              structureId: invItem.structureId,
              rotation: rot,
              level: invItem.level,
              progressMinutes: invItem.progressMinutes,
              placedAt: invItem.storedAt,
              updatedAt: nowIso,
              sessions: invItem.sessions,
            };
            setForestState((prev) => ({
              ...prev,
              structures: { ...prev.structures, [restoredStruct.id]: restoredStruct },
              inventory: prev.inventory.filter((it) => it.id !== invItem.id),
            }));
            setPlacementTool(null);
            setSelectedTile(null);
            setSelectedStructureKey(def.isGroundLayer ? null : restoredStruct.id);
            forestAudio.playPlant();
            canvasRef.current?.triggerPlantBurst(x, y, w, h);
            showToast(`${def.name} reposé depuis l’Inventaire !`);
            return;
          }
        }
      }

      if (occ?.kind === 'tree') {
        setSelectedTile({ x: occ.tree.x, y: occ.tree.y });
        setSelectedStructureKey(null);
        setCelebration(null);
        return;
      }

      if (occ?.kind === 'structure') {
        setSelectedStructureKey(occ.id);
        setSelectedTile(null);
        setCelebration(null);
        return;
      }

      setSelectedTile(null);
      setSelectedStructureKey(null);
    },
    [activeSession, continuousPlace, occupancyMap, placementTool, showToast]
  );

  const handleStartTreeSession = useCallback(
    (tree: PlantedTree, task: string, preset: DurationPreset) => {
      if (tree.growthLevel >= 5) return;
      const now = Date.now();
      const spec = SPECIES_MAP[tree.speciesId];
      const out = computeLevelOutcome(
        tree.growthLevel,
        5,
        tree.progressMinutes || 0,
        spec.minutesPerLevel,
        preset.creditedMinutes
      );

      const session: ActiveSession = {
        targetKind: 'tree',
        targetKey: tileKey(tree.x, tree.y),
        x: tree.x,
        y: tree.y,
        footprintW: 1,
        footprintH: 1,
        speciesId: tree.speciesId,
        displayName: spec.name,
        task,
        durationSeconds: preset.seconds,
        creditedMinutes: preset.creditedMinutes,
        startedAt: now,
        endsAt: now + preset.seconds * 1000,
        fromLevel: tree.growthLevel,
        targetLevel: out.nextLevel,
        maxLevel: 5,
        levelsGained: out.levelsGained,
        minutesPerLevel: spec.minutesPerLevel,
        isDemo: Boolean(preset.isDemo),
      };

      setActiveSession(session);
      setRemainingSeconds(preset.seconds);
      setPlacementTool(null);
      setCelebration(null);
      forestAudio.playStart();
      canvasRef.current?.centerOnFootprint(tree.x, tree.y, 1, 1);
      postToDashboard({
        type: 'MY_REALITY_FOREST_SESSION_START',
        session: buildBridgedSessionPayload(session),
      });
    },
    []
  );

  const handleStartStructureSession = useCallback(
    (structure: PlacedStructure, task: string, preset: DurationPreset) => {
      const def = STRUCTURES_MAP[structure.structureId];
      if (!def || structure.level >= def.maxLevel) return;
      const { w, h } = getEffectiveFootprint(def.width, def.height, structure.rotation);
      const now = Date.now();
      const out = computeLevelOutcome(
        structure.level,
        def.maxLevel,
        structure.progressMinutes || 0,
        def.minutesPerLevel,
        preset.creditedMinutes
      );

      const session: ActiveSession = {
        targetKind: 'structure',
        targetKey: structure.id,
        x: structure.x,
        y: structure.y,
        footprintW: w,
        footprintH: h,
        structureId: structure.structureId,
        displayName: def.name,
        task,
        durationSeconds: preset.seconds,
        creditedMinutes: preset.creditedMinutes,
        startedAt: now,
        endsAt: now + preset.seconds * 1000,
        fromLevel: structure.level,
        targetLevel: out.nextLevel,
        maxLevel: def.maxLevel,
        levelsGained: out.levelsGained,
        minutesPerLevel: def.minutesPerLevel,
        isDemo: Boolean(preset.isDemo),
      };

      setActiveSession(session);
      setRemainingSeconds(preset.seconds);
      setPlacementTool(null);
      setCelebration(null);
      forestAudio.playStart();
      canvasRef.current?.centerOnFootprint(structure.x, structure.y, w, h);
      postToDashboard({
        type: 'MY_REALITY_FOREST_SESSION_START',
        session: buildBridgedSessionPayload(session),
      });
    },
    []
  );

  const handleAbandonSession = useCallback(() => {
    if (!activeSession) return;
    if (activeSession.targetKind === 'tree') {
      const key = activeSession.targetKey;
      setForestState((prev) => {
        const existing = prev.trees[key];
        if (!existing) return prev;
        return {
          ...prev,
          trees: {
            ...prev.trees,
            [key]: { ...existing, isWithered: true, updatedAt: new Date().toISOString() },
          },
        };
      });
      setSelectedTile({ x: activeSession.x, y: activeSession.y });
      showToast('Session abandonnée — la plante a flétri et n’a pas gagné de niveau.');
    } else {
      setSelectedStructureKey(activeSession.targetKey);
      showToast('Chantier interrompu — le bâtiment reste à son niveau actuel.');
    }
    forestAudio.playAbandon();
    postToDashboard({
      type: 'MY_REALITY_FOREST_SESSION_ABANDON',
      displayName: activeSession.displayName,
      targetKind: activeSession.targetKind,
    });
    setActiveSession(null);
    setRemainingSeconds(0);
  }, [activeSession, showToast]);

  // Listen to host dashboard commands (hydration, focus active plant, abandon from Agenda, completion wake-up)
  useEffect(() => {
    if (!isEmbedded) return;
    const onMessage = (e: MessageEvent) => {
      const msg = e.data as ForestInboundMessage | null;
      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

      if (msg.type === 'MY_REALITY_HOST_INIT' && msg.savedForestState) {
        setForestState((current) => {
          const isLocalEmpty =
            Object.keys(current.trees).length === 0 &&
            Object.keys(current.structures).length === 0 &&
            current.sessionHistory.length === 0 &&
            current.inventory.length === 0;
          if (!isLocalEmpty) return current;
          const validated = validateForestState(msg.savedForestState);
          return validated ?? current;
        });
      } else if (msg.type === 'MY_REALITY_HOST_ABANDON_SESSION') {
        if (activeSession) {
          handleAbandonSession();
        }
      } else if (msg.type === 'MY_REALITY_HOST_FOCUS_ACTIVE') {
        if (activeSession) {
          canvasRef.current?.centerOnFootprint(
            activeSession.x,
            activeSession.y,
            activeSession.footprintW,
            activeSession.footprintH
          );
        }
      } else if (msg.type === 'MY_REALITY_HOST_COMPLETE_CHECK') {
        if (activeSession && activeSession.endsAt <= Date.now() + 300) {
          completeActiveSession(activeSession);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isEmbedded, activeSession, handleAbandonSession, completeActiveSession]);

  const handleStartMoveTree = useCallback(
    (tree: PlantedTree) => {
      if (activeSession || tree.growthLevel < 5) return;
      setInventoryOpen(false);
      setVaultOpen(false);
      setSelectedTile(null);
      setSelectedStructureKey(null);
      setCelebration(null);
      setPlacementTool({ kind: 'move_tree', sourceKey: tileKey(tree.x, tree.y), tree });
    },
    [activeSession]
  );

  const handleStartMoveStructure = useCallback(
    (st: PlacedStructure) => {
      const def = STRUCTURES_MAP[st.structureId];
      if (activeSession || !def || (def.maxLevel > 0 && st.level < def.maxLevel)) return;
      setInventoryOpen(false);
      setVaultOpen(false);
      setSelectedTile(null);
      setSelectedStructureKey(null);
      setCelebration(null);
      setPlacementTool({ kind: 'move_structure', sourceId: st.id, structure: st, rotation: st.rotation });
    },
    [activeSession]
  );

  const handleStashTreeToInventory = useCallback(
    (tree: PlantedTree) => {
      if (activeSession || tree.growthLevel < 5) return;
      const key = tileKey(tree.x, tree.y);
      const spec = SPECIES_MAP[tree.speciesId];
      const item: InventoryItem = {
        id: tree.id,
        kind: 'tree',
        speciesId: tree.speciesId,
        growthLevel: tree.growthLevel,
        progressMinutes: tree.progressMinutes,
        storedAt: tree.plantedAt,
        sessions: tree.sessions,
      };
      setForestState((prev) => {
        if (!prev.trees[key]) return prev;
        const nextTrees = { ...prev.trees };
        delete nextTrees[key];
        return {
          ...prev,
          trees: nextTrees,
          inventory: [item, ...prev.inventory],
        };
      });
      setSelectedTile(null);
      forestAudio.playPlant();
      showToast(`${spec.name} rangé dans votre Inventaire (Niveau 5/5 conservé) !`);
    },
    [activeSession, showToast]
  );

  const handleStashStructureToInventory = useCallback(
    (st: PlacedStructure) => {
      const def = STRUCTURES_MAP[st.structureId];
      if (activeSession || !def || (def.maxLevel > 0 && st.level < def.maxLevel)) return;
      const item: InventoryItem = {
        id: st.id,
        kind: 'structure',
        structureId: st.structureId,
        rotation: st.rotation,
        level: st.level,
        progressMinutes: st.progressMinutes,
        storedAt: st.placedAt,
        sessions: st.sessions,
      };
      setForestState((prev) => {
        if (!prev.structures[st.id]) return prev;
        const nextStructures = { ...prev.structures };
        delete nextStructures[st.id];
        return {
          ...prev,
          structures: nextStructures,
          inventory: [item, ...prev.inventory],
        };
      });
      setSelectedStructureKey(null);
      forestAudio.playPlant();
      showToast(`${def.name} rangé dans votre Inventaire !`);
    },
    [activeSession, showToast]
  );

  const handlePickInventoryItem = useCallback(
    (item: InventoryItem) => {
      if (activeSession) return;
      setInventoryOpen(false);
      setVaultOpen(false);
      setSelectedTile(null);
      setSelectedStructureKey(null);
      setCelebration(null);
      setPlacementTool({
        kind: 'place_inventory',
        item,
        rotation: item.kind === 'structure' ? item.rotation : 0,
      });
    },
    [activeSession]
  );

  const handleDeleteInventoryItem = useCallback(
    (itemId: string) => {
      setForestState((prev) => ({
        ...prev,
        inventory: prev.inventory.filter((it) => it.id !== itemId),
      }));
      showToast('Élément supprimé de la réserve.');
    },
    [showToast]
  );

  const handleLocateTree = useCallback((tree: PlantedTree) => {
    setInventoryOpen(false);
    setSelectedTile({ x: tree.x, y: tree.y });
    setSelectedStructureKey(null);
    canvasRef.current?.centerOnFootprint(tree.x, tree.y, 1, 1);
  }, []);

  const handleLocateStructure = useCallback((st: PlacedStructure) => {
    const def = STRUCTURES_MAP[st.structureId];
    const { w, h } = def ? getEffectiveFootprint(def.width, def.height, st.rotation) : { w: 1, h: 1 };
    setInventoryOpen(false);
    setSelectedStructureKey(st.id);
    setSelectedTile(null);
    canvasRef.current?.centerOnFootprint(st.x, st.y, w, h);
  }, []);

  const handleRemoveTree = useCallback(
    (tree: PlantedTree) => {
      const key = tileKey(tree.x, tree.y);
      setForestState((prev) => {
        const nextTrees = { ...prev.trees };
        delete nextTrees[key];
        return { ...prev, trees: nextTrees };
      });
      setSelectedTile(null);
      showToast(`${SPECIES_MAP[tree.speciesId].name} retiré de la carte.`);
    },
    [showToast]
  );

  const handleRemoveStructure = useCallback(
    (st: PlacedStructure) => {
      setForestState((prev) => {
        const nextStructures = { ...prev.structures };
        delete nextStructures[st.id];
        return { ...prev, structures: nextStructures };
      });
      setSelectedStructureKey(null);
      showToast(`${STRUCTURES_MAP[st.structureId].name} retiré de la carte.`);
    },
    [showToast]
  );

  const handleRotatePlacedStructure = useCallback(
    (st: PlacedStructure) => {
      const def = STRUCTURES_MAP[st.structureId];
      if (!def.rotatable) return;
      const nextRot: 0 | 1 = st.rotation === 0 ? 1 : 0;
      const { w, h } = getEffectiveFootprint(def.width, def.height, nextRot);

      if (st.x + w > GRID_SIZE || st.y + h > GRID_SIZE) {
        showToast('Impossible de pivoter ici : la nouvelle orientation dépasse les bords 100×100.');
        return;
      }
      for (let dx = 0; dx < w; dx++) {
        for (let dy = 0; dy < h; dy++) {
          const entry = occupancyMap.get(tileKey(st.x + dx, st.y + dy));
          if (entry && !(entry.kind === 'structure' && entry.id === st.id)) {
            showToast('Impossible de pivoter : une case adjacente est déjà occupée.');
            return;
          }
        }
      }

      setForestState((prev) => ({
        ...prev,
        structures: {
          ...prev.structures,
          [st.id]: { ...st, rotation: nextRot },
        },
      }));
    },
    [occupancyMap, showToast]
  );

  const handleToggleSound = useCallback(() => {
    setForestState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleCycleAmbient = useCallback(() => {
    const order: AmbientSoundscape[] = ['off', 'rain', 'forest', 'hearth'];
    const labels: Record<AmbientSoundscape, string> = {
      off: 'Ambiance sonore coupée',
      rain: 'Ambiance sonore : Pluie Douce',
      forest: 'Ambiance sonore : Brise de Forêt & carillons',
      hearth: 'Ambiance sonore : Feu de Camp chaleureux',
    };
    setAmbientMode((prev) => {
      const next = order[(order.indexOf(prev) + 1) % order.length];
      if (next !== 'off' && !forestState.soundEnabled) {
        setForestState((st) => ({ ...st, soundEnabled: true }));
      }
      forestAudio.setAmbientMode(next);
      showToast(labels[next]);
      return next;
    });
  }, [forestState.soundEnabled, showToast]);

  const handleChangeDailyGoal = useCallback((minutes: number) => {
    setForestState((prev) => ({ ...prev, dailyGoalMinutes: minutes }));
  }, []);

  const handleViewportChange = useCallback(
    (camX: number, camY: number, zoom: number, viewW: number, viewH: number) => {
      setMiniMapViewport({ camX, camY, zoom, viewW, viewH });
    },
    []
  );

  const handlePopulateSample = useCallback(() => {
    if (activeSession) {
      showToast('Terminez la session en cours avant de charger un exemple.');
      return;
    }
    const sample = generateSampleForestState(forestState.soundEnabled);
    setForestState(sample);
    setPlacementTool(null);
    setSelectedTile(null);
    setSelectedStructureKey(null);
    setCelebration(null);
    setShowWelcome(false);
    canvasRef.current?.centerOnFootprint(46, 46, 8, 8, 0.42);
    forestAudio.playPlant();
    showToast(
      `Domaine 100×100 chargé : 34 espèces d’arbres, Spéciaux 20×20 & un vaste terrain libre au Sud-Est !`
    );
  }, [activeSession, forestState.soundEnabled, showToast]);

  const handleImportJSON = useCallback((rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      const validated = validateForestState(parsed);
      if (!validated) {
        return { ok: false, message: 'Format JSON invalide ou incompatible.' };
      }
      setForestState(validated);
      setPlacementTool(null);
      setSelectedTile(null);
      setSelectedStructureKey(null);
      setActiveSession(null);
      return {
        ok: true,
        message: `Import réussi : ${Object.keys(validated.trees).length} arbres et ${Object.keys(validated.structures).length} structures restaurés.`,
      };
    } catch {
      return { ok: false, message: 'Fichier JSON illisible.' };
    }
  }, []);

  const handleResetForest = useCallback(() => {
    setActiveSession(null);
    setPlacementTool(null);
    setSelectedTile(null);
    setSelectedStructureKey(null);
    setCelebration(null);
    setForestState((prev) => ({
      ...createEmptyState(),
      soundEnabled: prev.soundEnabled,
    }));
    canvasRef.current?.fitIsland();
    showToast('La plateforme 100×100 a été réinitialisée.');
  }, [showToast]);

  const hasSidePanelOpen = Boolean(
    activeSession ||
      selectedTree ||
      selectedStructure ||
      (totalPlanted === 0 && totalStructures === 0 && showWelcome)
  );

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#070D16]">
      <ForestCanvas
        ref={canvasRef}
        trees={forestState.trees}
        structures={forestState.structures}
        occupancyMap={occupancyMap}
        placementTool={placementTool}
        continuousPlace={continuousPlace}
        onToggleContinuousPlace={() => setContinuousPlace((v) => !v)}
        onCancelPlacement={() => {
          setPlacementTool(null);
          setContinuousPlace(false);
        }}
        onTogglePlacementRotation={handleTogglePlacementRotation}
        selectedTile={selectedTile}
        selectedStructureKey={selectedStructureKey}
        activeSession={activeSession}
        atmosphere={atmosphere}
        weather={weather}
        zenMode={zenMode}
        onToggleZenMode={() => setZenMode((v) => !v)}
        onCaptureToast={() => showToast('Carte postale PNG enregistrée dans vos téléchargements !')}
        onViewportChange={handleViewportChange}
        onTileClick={handleTileClick}
      />

      {zenMode ? (
        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="fixed top-4 right-4 z-30 mr-glass rounded-xl px-3.5 py-2 text-xs font-semibold text-[#FFE8B3] hover:border-[#FFE082] flex items-center gap-2 cursor-pointer animate-float-in"
        >
          <EyeOff className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>Quitter le Mode Zen (Échap)</span>
        </button>
      ) : (
        <HeaderBar
          rank={progression.rank}
          streakDays={progression.streakDays}
          todayMinutes={progression.todayMinutes}
          dailyGoalMinutes={dailyGoalMinutes}
          unlockedTrophies={progression.unlockedCount}
          totalTrophies={progression.achievements.length}
          totalOwned={totalPlanted + totalStructures + forestState.inventory.length}
          reserveCount={forestState.inventory.length}
          atmosphere={atmosphere}
          onCycleAtmosphere={handleCycleAtmosphere}
          weather={weather}
          onCycleWeather={handleCycleWeather}
          ambientMode={ambientMode}
          onCycleAmbient={handleCycleAmbient}
          soundEnabled={forestState.soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenVault={() => {
            setPlacementTool(null);
            setInventoryOpen(false);
            setJournalOpen(false);
            setVaultOpen(true);
          }}
          onOpenInventory={() => {
            setPlacementTool(null);
            setVaultOpen(false);
            setJournalOpen(false);
            setInventoryOpen(true);
          }}
          onOpenJournal={() => {
            setPlacementTool(null);
            setVaultOpen(false);
            setInventoryOpen(false);
            setJournalOpen(true);
          }}
          vaultOpen={vaultOpen}
          inventoryOpen={inventoryOpen}
          journalOpen={journalOpen}
          hasActiveSession={Boolean(activeSession)}
          hasPlacementTool={Boolean(placementTool)}
          isEmbedded={isEmbedded}
          onReturnToAgenda={handleReturnToAgenda}
        />
      )}

      {bannerToast && !celebration && !placementTool && (
        <div className="fixed top-[74px] left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <div className="mr-glass rounded-xl px-4 py-2 text-xs text-[#F4F1EA] border-[#C5A059]/45 animate-float-in">
            {bannerToast}
          </div>
        </div>
      )}

      {!zenMode && (
        <SidePanel
          activeSession={activeSession}
          remainingSeconds={remainingSeconds}
          selectedTree={selectedTree}
          selectedStructure={selectedStructure}
          totalPlanted={totalPlanted}
          totalStructures={totalStructures}
          showWelcome={showWelcome}
          onDismissWelcome={() => setShowWelcome(false)}
          onOpenVault={() => setVaultOpen(true)}
          onPopulateSample={handlePopulateSample}
          onCloseInspector={() => {
            setSelectedTile(null);
            setSelectedStructureKey(null);
          }}
          onStartTreeSession={handleStartTreeSession}
          onStartStructureSession={handleStartStructureSession}
          onAbandonSession={handleAbandonSession}
          onRemoveTree={handleRemoveTree}
          onRemoveStructure={handleRemoveStructure}
          onMoveTree={handleStartMoveTree}
          onMoveStructure={handleStartMoveStructure}
          onStashTree={handleStashTreeToInventory}
          onStashStructure={handleStashStructureToInventory}
          onRotatePlacedStructure={handleRotatePlacedStructure}
          onFocusFootprint={(x, y, w = 1, h = 1) =>
            canvasRef.current?.centerOnFootprint(x, y, w, h)
          }
          isEmbedded={isEmbedded}
          onReturnToAgenda={handleReturnToAgenda}
        />
      )}

      {!zenMode && !vaultOpen && !inventoryOpen && !journalOpen && !settingsOpen && (
        <>
          <QuickRecentDock
            recentPicks={recentPicks}
            activeTool={placementTool}
            canUndo={undoStack.length > 0}
            hasActiveSession={Boolean(activeSession)}
            onPickTree={handlePickTreeFromVault}
            onPickStructure={handlePickStructureFromVault}
            onUndo={handleUndoLastPlacement}
          />
          <MiniMap
            trees={forestState.trees}
            structures={forestState.structures}
            activeSession={activeSession}
            viewport={miniMapViewport}
            onJumpToGrid={(gx, gy) => canvasRef.current?.panToGrid(gx, gy)}
            shiftLeftForPanel={hasSidePanelOpen}
          />
        </>
      )}

      <VaultChestModal
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        trees={forestState.trees}
        structures={forestState.structures}
        onPickTree={handlePickTreeFromVault}
        onPickStructure={handlePickStructureFromVault}
      />

      <InventoryModal
        open={inventoryOpen}
        onClose={() => setInventoryOpen(false)}
        trees={forestState.trees}
        structures={forestState.structures}
        inventory={forestState.inventory}
        onLocateTree={handleLocateTree}
        onLocateStructure={handleLocateStructure}
        onMoveTree={handleStartMoveTree}
        onMoveStructure={handleStartMoveStructure}
        onStashTree={handleStashTreeToInventory}
        onStashStructure={handleStashStructureToInventory}
        onPlaceFromInventory={handlePickInventoryItem}
        onDeleteFromInventory={handleDeleteInventoryItem}
        onOpenVault={() => setVaultOpen(true)}
      />

      <JournalModal
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
        rank={progression.rank}
        streakDays={progression.streakDays}
        todayMinutes={progression.todayMinutes}
        todaySessions={progression.todaySessions}
        dailyGoalMinutes={dailyGoalMinutes}
        onChangeDailyGoal={handleChangeDailyGoal}
        totalFocusSeconds={forestState.totalFocusSeconds}
        last7Days={progression.last7Days}
        achievements={progression.achievements}
        unlockedCount={progression.unlockedCount}
        sessionHistory={forestState.sessionHistory}
      />

      <CelebrationModal
        event={celebration}
        onClose={() => setCelebration(null)}
        onOpenVault={() => {
          setCelebration(null);
          setSelectedTile(null);
          setSelectedStructureKey(null);
          setVaultOpen(true);
        }}
        onContinueTarget={(ev) => {
          setCelebration(null);
          if (ev.targetKind === 'tree') {
            setSelectedTile({ x: ev.x, y: ev.y });
            setSelectedStructureKey(null);
            canvasRef.current?.centerOnFootprint(ev.x, ev.y, 1, 1);
          } else {
            const st = forestState.structures[ev.targetKey];
            setSelectedStructureKey(ev.targetKey);
            setSelectedTile(null);
            if (st) {
              const def = STRUCTURES_MAP[st.structureId];
              const { w, h } = getEffectiveFootprint(def.width, def.height, st.rotation);
              canvasRef.current?.centerOnFootprint(st.x, st.y, w, h);
            }
          }
        }}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        totalPlanted={totalPlanted}
        soundEnabled={forestState.soundEnabled}
        onToggleSound={handleToggleSound}
        onPopulateSample={handlePopulateSample}
        onExportJSON={() => exportForestJSON(forestState)}
        onImportJSON={handleImportJSON}
        onResetForest={handleResetForest}
      />
    </main>
  );
}
