import {
  ArrowLeft,
  CloudRain,
  CloudSun,
  Crown,
  Flame,
  Flower2,
  Moon,
  Package,
  Settings,
  Snowflake,
  Sparkles,
  Sun,
  Sunset,
  Trees,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { DomainRankInfo } from '../data/progression';
import { TREE_SPECIES } from '../data/species';
import { STRUCTURES_CATALOG } from '../data/structures';
import type { AtmosphereMode, WeatherMode } from '../types/forest';
import type { AmbientSoundscape } from '../utils/audio';

const TOTAL_VAULT_ITEMS = STRUCTURES_CATALOG.length + TREE_SPECIES.length;

interface HeaderBarProps {
  rank: DomainRankInfo;
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  unlockedTrophies: number;
  totalTrophies: number;
  totalOwned: number;
  reserveCount: number;
  atmosphere: AtmosphereMode;
  onCycleAtmosphere: () => void;
  weather: WeatherMode;
  onCycleWeather: () => void;
  ambientMode: AmbientSoundscape;
  onCycleAmbient: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenVault: () => void;
  onOpenInventory: () => void;
  onOpenJournal: () => void;
  vaultOpen: boolean;
  inventoryOpen: boolean;
  journalOpen: boolean;
  hasActiveSession: boolean;
  hasPlacementTool: boolean;
  isEmbedded?: boolean;
  onReturnToAgenda?: () => void;
}

function ChestIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 10V8.2C4 6.1 6.2 4.5 12 4.5C17.8 4.5 20 6.1 20 8.2V10H4Z"
        fill="currentColor"
        fillOpacity="0.28"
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

const ATMOS_META: Record<AtmosphereMode, { label: string; color: string }> = {
  day: { label: 'Jour', color: '#FFE082' },
  sunset: { label: 'Doré', color: '#FFAB76' },
  night: { label: 'Nuit', color: '#90CAF9' },
  aurora: { label: 'Aurore', color: '#69F0AE' },
};

const WEATHER_META: Record<WeatherMode, { label: string; color: string }> = {
  clear: { label: 'Clair', color: '#FFE8A3' },
  petals: { label: 'Pétales', color: '#F8BBD0' },
  rain: { label: 'Pluie', color: '#4FC3F7' },
  snow: { label: 'Neige', color: '#E1F5FE' },
};

const AMBIENT_META: Record<AmbientSoundscape, { label: string; color: string }> = {
  off: { label: 'Calme', color: '#8FA2B7' },
  rain: { label: 'Pluie', color: '#4FC3F7' },
  forest: { label: 'Forêt', color: '#81C784' },
  hearth: { label: 'Foyer', color: '#FF8A65' },
};

export function HeaderBar({
  rank,
  streakDays,
  todayMinutes,
  dailyGoalMinutes,
  unlockedTrophies,
  totalTrophies,
  totalOwned,
  reserveCount,
  atmosphere,
  onCycleAtmosphere,
  weather,
  onCycleWeather,
  ambientMode,
  onCycleAmbient,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenVault,
  onOpenInventory,
  onOpenJournal,
  vaultOpen,
  inventoryOpen,
  journalOpen,
  hasActiveSession,
  hasPlacementTool,
  isEmbedded = false,
  onReturnToAgenda,
}: HeaderBarProps) {
  const dailyPct = Math.min(100, Math.round((todayMinutes / Math.max(15, dailyGoalMinutes)) * 100));
  const atmosMeta = ATMOS_META[atmosphere];
  const weatherMeta = WEATHER_META[weather];
  const ambMeta = AMBIENT_META[ambientMode];

  return (
    <header className="fixed top-3 left-3 right-3 z-30 pointer-events-none flex items-center justify-between gap-2">
      {/* Left: Return to Agenda (when embedded) + Brand + Coffre + Inventaire */}
      <div className="pointer-events-auto flex items-center gap-2 min-w-0">
        {isEmbedded && onReturnToAgenda && (
          <button
            type="button"
            onClick={onReturnToAgenda}
            title="Retourner sur votre Agenda (le chrono continue en direct)"
            className="mr-glass rounded-2xl px-3 py-2 flex items-center gap-1.5 border border-[#00E5FF]/45 hover:border-[#00E5FF] bg-[#0B1726]/90 hover:bg-[#0066FF]/20 text-xs font-bold text-[#E0F7FA] transition-all cursor-pointer shrink-0 shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
          >
            <ArrowLeft className="w-4 h-4 text-[#00E5FF]" />
            <span>Agenda</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenJournal}
          title="Ouvrir le Journal & Rang du Domaine"
          className="mr-glass rounded-2xl px-3.5 py-2 flex items-center gap-2.5 hover:border-[#FFE082]/50 transition-all cursor-pointer text-left shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FFE294] via-[#C5A059] to-[#876524] flex items-center justify-center shadow-[0_0_16px_rgba(197,160,89,0.38)] shrink-0">
            <Trees className="w-4 h-4 text-[#08101A]" strokeWidth={2.3} />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-editorial text-[17px] font-semibold tracking-wide text-[#F4F1EA]">
                My Reality
              </span>
              <span className="text-[9px] uppercase tracking-[0.16em] text-[#FFE082] font-bold border border-[#C5A059]/40 bg-[#C5A059]/14 px-1.5 py-0.5 rounded-md">
                Niv. {rank.level}
              </span>
            </div>
            <div className="text-[10px] text-[#9AB0C6] flex items-center gap-1">
              <Crown className="w-2.5 h-2.5 shrink-0" style={{ color: rank.accent }} />
              <span className="truncate max-w-[130px]">{rank.title}</span>
            </div>
          </div>
        </button>

        {/* COFFRE BUTTON */}
        <button
          type="button"
          disabled={hasActiveSession}
          onClick={onOpenVault}
          title={`Ouvrir le Coffre : ${TREE_SPECIES.length} plantes, fleurs, carnivores & arbres + ${STRUCTURES_CATALOG.length} structures`}
          className={`group relative rounded-2xl px-3 py-2 flex items-center gap-2 transition-all duration-200 cursor-pointer shrink-0 ${
            hasActiveSession
              ? 'mr-glass opacity-50 cursor-not-allowed'
              : vaultOpen || hasPlacementTool
                ? 'mr-gold-button shadow-[0_0_28px_rgba(197,160,89,0.48)]'
                : 'mr-glass border-[#C5A059]/55 hover:border-[#FFE082] hover:bg-[#C5A059]/18 shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              vaultOpen || hasPlacementTool
                ? 'bg-[#09111B]/20 text-[#09111B]'
                : 'bg-gradient-to-br from-[#FFE082]/25 to-[#C5A059]/15 border border-[#C5A059]/45 text-[#FFE082]'
            }`}
          >
            <ChestIcon className="w-4.5 h-4.5" />
          </div>
          <div className="text-left leading-tight">
            <div
              className={`text-xs font-bold tracking-wide flex items-center gap-1.5 ${
                vaultOpen || hasPlacementTool ? 'text-[#09111B]' : 'text-[#FFE8B3]'
              }`}
            >
              <span>Coffre</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                  vaultOpen || hasPlacementTool
                    ? 'bg-[#09111B]/18 text-[#09111B]'
                    : 'bg-[#C5A059]/22 text-[#FFE082]'
                }`}
              >
                {TOTAL_VAULT_ITEMS}
              </span>
            </div>
            <div
              className={`text-[10px] hidden xl:block ${
                vaultOpen || hasPlacementTool ? 'text-[#09111B]/75 font-medium' : 'text-[#9AB0C6]'
              }`}
            >
              Lacs, Fleurs, Carnivores &amp; +
            </div>
          </div>
        </button>

        {/* PERSONAL INVENTORY BUTTON */}
        <button
          type="button"
          disabled={hasActiveSession}
          onClick={onOpenInventory}
          title="Ouvrir mon Inventaire : tout ce que vous détenez sur la carte et en réserve"
          className={`group relative rounded-2xl px-3 py-2 flex items-center gap-2 transition-all duration-200 cursor-pointer shrink-0 ${
            hasActiveSession
              ? 'mr-glass opacity-50 cursor-not-allowed'
              : inventoryOpen
                ? 'bg-gradient-to-r from-[#4DD0E1] to-[#26C6DA] text-[#07131E] shadow-[0_0_24px_rgba(77,208,225,0.45)]'
                : 'mr-glass border-cyan-400/35 hover:border-cyan-300/80 hover:bg-cyan-400/14 shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              inventoryOpen
                ? 'bg-[#07131E]/18 text-[#07131E]'
                : 'bg-gradient-to-br from-cyan-300/22 to-teal-500/15 border border-cyan-300/40 text-cyan-200'
            }`}
          >
            <Package className="w-4.5 h-4.5" />
          </div>
          <div className="text-left leading-tight">
            <div
              className={`text-xs font-bold tracking-wide flex items-center gap-1.5 ${
                inventoryOpen ? 'text-[#07131E]' : 'text-[#E0F7FA]'
              }`}
            >
              <span className="hidden sm:inline">Inventaire</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                  inventoryOpen
                    ? 'bg-[#07131E]/18 text-[#07131E]'
                    : 'bg-cyan-400/20 text-cyan-200'
                }`}
              >
                {totalOwned}
              </span>
            </div>
            <div
              className={`text-[10px] hidden xl:block ${
                inventoryOpen ? 'text-[#07131E]/75 font-medium' : 'text-[#8FA2B7]'
              }`}
            >
              {reserveCount > 0 ? `${reserveCount} en réserve` : 'Ce que je détiens'}
            </div>
          </div>
        </button>
      </div>

      {/* Right: Journal/Daily Goal/Streak + Atmosphere Mood + Cozy Soundscape + Audio & Settings */}
      <div className="pointer-events-auto flex items-center gap-2 shrink-0">
        {/* Daily Goal + Streak + Trophies Pill */}
        <button
          type="button"
          onClick={onOpenJournal}
          title="Journal du Domaine : objectif du jour, série et 16 trophées"
          className={`mr-glass rounded-2xl px-3 py-2 flex items-center gap-3 transition-all cursor-pointer ${
            journalOpen
              ? 'border-[#FFE082] bg-[#C5A059]/22'
              : 'hover:border-[#FFE082]/55 hover:bg-[#14253B]/90'
          }`}
        >
          {/* Daily Goal Mini Progress */}
          <div className="hidden md:flex flex-col gap-1 min-w-[92px]">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-[#9AB0C6] font-medium">Jour</span>
              <span className="font-bold text-[#FFE082] tabular-nums">{dailyPct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  dailyPct >= 100
                    ? 'bg-emerald-400'
                    : 'bg-gradient-to-r from-[#C5A059] to-[#FFE082]'
                }`}
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="w-px h-6 bg-[#C5A059]/20 hidden md:block" />

          {/* Streak */}
          <div className="flex items-center gap-1" title="Série de jours de concentration">
            <Flame className={`w-3.5 h-3.5 ${streakDays > 0 ? 'text-orange-400' : 'text-[#687C92]'}`} />
            <span className="text-xs font-bold text-[#F4F1EA] tabular-nums">{streakDays}j</span>
          </div>

          <div className="w-px h-6 bg-[#C5A059]/20 hidden sm:block" />

          {/* Trophies */}
          <div className="hidden sm:flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#FFE082]" />
            <span className="text-xs font-bold text-[#FFE8B3] tabular-nums">
              {unlockedTrophies}/{totalTrophies}
            </span>
          </div>
        </button>

        {/* Atmosphere & Ambient Soundscape Controls */}
        <div className="mr-glass rounded-2xl p-1 flex items-center gap-1">
          <button
            type="button"
            onClick={onCycleAtmosphere}
            title={`Ambiance lumineuse : ${atmosMeta.label} — Jour → Doré → Nuit → Aurore (touche L)`}
            className="h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: atmosMeta.color }}
          >
            {atmosphere === 'day' && <Sun className="w-4 h-4" />}
            {atmosphere === 'sunset' && <Sunset className="w-4 h-4" />}
            {atmosphere === 'night' && <Moon className="w-4 h-4" />}
            {atmosphere === 'aurora' && <Sparkles className="w-4 h-4" />}
            <span className="hidden lg:inline">{atmosMeta.label}</span>
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            type="button"
            onClick={onCycleWeather}
            title={`Météo en direct : ${weatherMeta.label} — Clair → Pétales → Pluie → Neige (touche T)`}
            className={`h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              weather !== 'clear' ? 'bg-white/10' : 'hover:bg-white/8'
            }`}
            style={{ color: weatherMeta.color }}
          >
            {weather === 'clear' && <CloudSun className="w-4 h-4" />}
            {weather === 'petals' && <Flower2 className="w-4 h-4" />}
            {weather === 'rain' && <CloudRain className="w-4 h-4" />}
            {weather === 'snow' && <Snowflake className="w-4 h-4" />}
            <span className="hidden xl:inline">{weatherMeta.label}</span>
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            type="button"
            onClick={onCycleAmbient}
            title={`Ambiance sonore : ${ambMeta.label} (cliquer pour alterner : Calme → Pluie → Forêt → Foyer)`}
            className={`h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              ambientMode !== 'off' ? 'bg-white/10' : 'hover:bg-white/8'
            }`}
            style={{ color: ambMeta.color }}
          >
            {ambientMode === 'off' && <Wind className="w-3.5 h-3.5 opacity-60" />}
            {ambientMode === 'rain' && <CloudRain className="w-4 h-4" />}
            {ambientMode === 'forest' && <Wind className="w-4 h-4" />}
            {ambientMode === 'hearth' && <Flame className="w-4 h-4" />}
            <span className="hidden lg:inline">{ambMeta.label}</span>
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Couper tous les sons' : 'Activer les sons'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/18 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#C5A059]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#6E8299]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Paramètres, sauvegarde JSON et exemple de domaine"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#D8CFC0] hover:text-[#F4F1EA] hover:bg-[#C5A059]/18 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
