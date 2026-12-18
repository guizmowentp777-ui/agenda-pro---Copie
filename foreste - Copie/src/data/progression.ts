import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP } from '../data/structures';
import type { ForestPersistedState } from '../types/forest';

export interface DomainRankInfo {
  level: number;
  title: string;
  subtitle: string;
  accent: string;
  currentXp: number;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'focus' | 'nature' | 'architecture' | 'mastery';
  unlocked: boolean;
  current: number;
  target: number;
  accent: string;
}

export interface DailyActivityPoint {
  dateKey: string;
  dayLabel: string;
  minutes: number;
  sessions: number;
  isToday: boolean;
}

const RANKS: { title: string; subtitle: string; xp: number; accent: string }[] = [
  { title: 'Clairière Naissante', subtitle: 'Les premières graines prennent racine', xp: 0, accent: '#8BC34A' },
  { title: 'Jardinier Serein', subtitle: 'Votre domaine commence à fleurir', xp: 60, accent: '#66BB6A' },
  { title: 'Bâtisseur du Bosquet', subtitle: 'Allées, jardins et premières bâtisses', xp: 180, accent: '#4FC3F7' },
  { title: 'Gardien des Vallées', subtitle: 'Les visiteurs affluent admirer votre œuvre', xp: 360, accent: '#26C6DA' },
  { title: 'Architecte du Domaine', subtitle: 'Discipline remarquable et harmonie', xp: 660, accent: '#C5A059' },
  { title: 'Seigneur des Jardins', subtitle: 'Un royaume vivant et majestueux', xp: 1100, accent: '#FFE082' },
  { title: 'Maître des Merveilles', subtitle: 'Palais, merveilles et flore légendaire', xp: 1800, accent: '#FFB74D' },
  { title: 'Souverain Stellaire', subtitle: 'Votre domaine brille sous les étoiles', xp: 2900, accent: '#CE93D8' },
  { title: 'Empereur My Reality', subtitle: 'Maîtrise absolue du temps et de la beauté', xp: 4500, accent: '#FFE599' },
  { title: 'Légende Éternelle', subtitle: 'Sommet mythique de sérénité et d’accomplissement', xp: 7000, accent: '#80DEEA' },
];

function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeDomainProgression(state: ForestPersistedState): {
  rank: DomainRankInfo;
  streakDays: number;
  todayMinutes: number;
  todaySessions: number;
  last7Days: DailyActivityPoint[];
  achievements: AchievementBadge[];
  unlockedCount: number;
} {
  const trees = Object.values(state.trees);
  const structures = Object.values(state.structures);
  const inventory = state.inventory ?? [];

  const totalFocusMinutes = Math.floor(state.totalFocusSeconds / 60);
  const completedTrees =
    trees.filter((t) => t.growthLevel >= 5).length +
    inventory.filter((it) => it.kind === 'tree' && it.growthLevel >= 5).length;
  const completedStructures =
    structures.filter((s) => {
      const def = STRUCTURES_MAP[s.structureId];
      return def && def.maxLevel > 0 && s.level >= def.maxLevel;
    }).length +
    inventory.filter((it) => {
      if (it.kind !== 'structure') return false;
      const def = STRUCTURES_MAP[it.structureId];
      return def && def.maxLevel > 0 && it.level >= def.maxLevel;
    }).length;

  const completedFlowers =
    trees.filter((t) => t.growthLevel >= 5 && SPECIES_MAP[t.speciesId]?.isFlower).length +
    inventory.filter((it) => it.kind === 'tree' && it.growthLevel >= 5 && SPECIES_MAP[it.speciesId]?.isFlower).length;

  const completedCarnivores =
    trees.filter((t) => t.growthLevel >= 5 && SPECIES_MAP[t.speciesId]?.isCarnivorous).length +
    inventory.filter(
      (it) => it.kind === 'tree' && it.growthLevel >= 5 && SPECIES_MAP[it.speciesId]?.isCarnivorous
    ).length;

  const completedSpecials =
    structures.filter((s) => STRUCTURES_MAP[s.structureId]?.category === 'specials' && s.level >= 5).length +
    inventory.filter(
      (it) =>
        it.kind === 'structure' &&
        STRUCTURES_MAP[it.structureId]?.category === 'specials' &&
        it.level >= 5
    ).length;

  const waterCount =
    structures.filter((s) => STRUCTURES_MAP[s.structureId]?.category === 'water_lakes').length +
    inventory.filter(
      (it) => it.kind === 'structure' && STRUCTURES_MAP[it.structureId]?.category === 'water_lakes'
    ).length;

  const gardenCount =
    structures.filter((s) => STRUCTURES_MAP[s.structureId]?.category === 'gardens_farm').length +
    inventory.filter(
      (it) => it.kind === 'structure' && STRUCTURES_MAP[it.structureId]?.category === 'gardens_farm'
    ).length;

  const uniqueSpeciesSet = new Set<string>();
  for (const t of trees) uniqueSpeciesSet.add(t.speciesId);
  for (const it of inventory) if (it.kind === 'tree') uniqueSpeciesSet.add(it.speciesId);

  const uniqueStructuresSet = new Set<string>();
  for (const s of structures) uniqueStructuresSet.add(s.structureId);
  for (const it of inventory) if (it.kind === 'structure') uniqueStructuresSet.add(it.structureId);

  // Domain Prestige XP = focus minutes + mastery bonuses for completed 5/5 creations!
  const currentXp =
    totalFocusMinutes + completedTrees * 20 + completedStructures * 30 + completedSpecials * 200;

  let rankIdx = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (currentXp >= RANKS[i].xp) {
      rankIdx = i;
      break;
    }
  }
  const curRank = RANKS[rankIdx];
  const nextRank = RANKS[rankIdx + 1] ?? null;
  const progressPct = nextRank
    ? Math.min(100, Math.round(((currentXp - curRank.xp) / (nextRank.xp - curRank.xp)) * 100))
    : 100;

  const rank: DomainRankInfo = {
    level: rankIdx + 1,
    title: curRank.title,
    subtitle: curRank.subtitle,
    accent: curRank.accent,
    currentXp,
    minXp: curRank.xp,
    nextXp: nextRank?.xp ?? null,
    progressPct,
  };

  // Daily focus aggregation & Streak calculation from sessionHistory
  const dayBuckets = new Map<string, { seconds: number; sessions: number }>();
  for (const entry of state.sessionHistory) {
    const dt = new Date(entry.completedAt);
    if (Number.isNaN(dt.getTime())) continue;
    const key = localDateKey(dt);
    const prev = dayBuckets.get(key) ?? { seconds: 0, sessions: 0 };
    prev.seconds += entry.durationSeconds;
    prev.sessions += 1;
    dayBuckets.set(key, prev);
  }

  const now = new Date();
  const todayKey = localDateKey(now);
  const todayBucket = dayBuckets.get(todayKey) ?? { seconds: 0, sessions: 0 };
  const todayMinutes = Math.round(todayBucket.seconds / 60);

  // Consecutive focus days ending today (or yesterday if user hasn't started today's session yet)
  let streakDays = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dayBuckets.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dayBuckets.has(localDateKey(cursor))) {
    streakDays++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const weekdayShort = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const last7Days: DailyActivityPoint[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const k = localDateKey(d);
    const b = dayBuckets.get(k);
    last7Days.push({
      dateKey: k,
      dayLabel: weekdayShort[d.getDay()],
      minutes: b ? Math.round(b.seconds / 60) : 0,
      sessions: b?.sessions ?? 0,
      isToday: offset === 0,
    });
  }

  const totalSessions = state.sessionHistory.length;
  const totalOwned = trees.length + structures.length + inventory.length;

  const achievements: AchievementBadge[] = [
    {
      id: 'first_session',
      title: 'Première Étincelle',
      description: 'Terminez votre toute première session de concentration.',
      category: 'focus',
      unlocked: totalSessions >= 1,
      current: Math.min(1, totalSessions),
      target: 1,
      accent: '#FFE082',
    },
    {
      id: 'focus_1h',
      title: 'Heure d’Or',
      description: 'Cumulez 1 heure de concentration sur le domaine.',
      category: 'focus',
      unlocked: totalFocusMinutes >= 60,
      current: Math.min(60, totalFocusMinutes),
      target: 60,
      accent: '#C5A059',
    },
    {
      id: 'focus_5h',
      title: 'Esprit Discipliné',
      description: 'Cumulez 5 heures de concentration au total.',
      category: 'focus',
      unlocked: totalFocusMinutes >= 300,
      current: Math.min(300, totalFocusMinutes),
      target: 300,
      accent: '#FFB74D',
    },
    {
      id: 'focus_20h',
      title: 'Maître du Temps',
      description: 'Atteignez 20 heures de concentration cumulées.',
      category: 'focus',
      unlocked: totalFocusMinutes >= 1200,
      current: Math.min(1200, totalFocusMinutes),
      target: 1200,
      accent: '#FFE599',
    },
    {
      id: 'streak_3',
      title: 'Flamme Constante',
      description: 'Maintenez une série de 3 jours consécutifs de focus.',
      category: 'focus',
      unlocked: streakDays >= 3,
      current: Math.min(3, streakDays),
      target: 3,
      accent: '#FF7043',
    },
    {
      id: 'streak_7',
      title: 'Semaine Parfaite',
      description: 'Entretenez votre forêt 7 jours d’affilée.',
      category: 'focus',
      unlocked: streakDays >= 7,
      current: Math.min(7, streakDays),
      target: 7,
      accent: '#FFAB00',
    },
    {
      id: 'first_flower',
      title: 'Bouquet de Printemps',
      description: 'Faites éclore une petite fleur au Niveau 5/5 (25 min).',
      category: 'nature',
      unlocked: completedFlowers >= 1,
      current: Math.min(1, completedFlowers),
      target: 1,
      accent: '#F48FB1',
    },
    {
      id: 'five_trees',
      title: 'Bosquet Épanoui',
      description: 'Amenez 5 plantes ou arbres jusqu’au Niveau 5/5.',
      category: 'nature',
      unlocked: completedTrees >= 5,
      current: Math.min(5, completedTrees),
      target: 5,
      accent: '#8BC34A',
    },
    {
      id: 'ten_species',
      title: 'Botaniste Curieux',
      description: 'Collectionnez 10 espèces végétales différentes.',
      category: 'nature',
      unlocked: uniqueSpeciesSet.size >= 10,
      current: Math.min(10, uniqueSpeciesSet.size),
      target: 10,
      accent: '#66BB6A',
    },
    {
      id: 'first_carnivore',
      title: 'Dompteur de Carnivores',
      description: 'Élevez une Plante Carnivore Spéciale jusqu’au Niveau 5/5.',
      category: 'nature',
      unlocked: completedCarnivores >= 1,
      current: Math.min(1, completedCarnivores),
      target: 1,
      accent: '#E040FB',
    },
    {
      id: 'lake_architect',
      title: 'Architecte des Lacs',
      description: 'Aménagez 5 éléments d’eau, lacs ou canaux sur votre carte.',
      category: 'architecture',
      unlocked: waterCount >= 5,
      current: Math.min(5, waterCount),
      target: 5,
      accent: '#4FC3F7',
    },
    {
      id: 'potager_chief',
      title: 'Potager Gourmand',
      description: 'Créez 4 parcelles de potagers, fermes ou jardins.',
      category: 'architecture',
      unlocked: gardenCount >= 4,
      current: Math.min(4, gardenCount),
      target: 4,
      accent: '#9CCC65',
    },
    {
      id: 'five_buildings',
      title: 'Village Florissant',
      description: 'Achevez 5 bâtiments ou monuments au Niveau 5/5.',
      category: 'architecture',
      unlocked: completedStructures >= 5,
      current: Math.min(5, completedStructures),
      target: 5,
      accent: '#D7B670',
    },
    {
      id: 'special_20x20',
      title: 'Bâtisseur de Colosses',
      description: 'Achevez un Spécial 20×20 jusqu’au Niveau 5/5 !',
      category: 'mastery',
      unlocked: completedSpecials >= 1,
      current: Math.min(1, completedSpecials),
      target: 1,
      accent: '#FFE082',
    },
    {
      id: 'reserve_keeper',
      title: 'Conservateur Avisé',
      description: 'Rangez un élément achevé dans votre Réserve d’Inventaire.',
      category: 'mastery',
      unlocked: inventory.length >= 1,
      current: Math.min(1, inventory.length),
      target: 1,
      accent: '#4DD0E1',
    },
    {
      id: 'grand_collector',
      title: 'Empire Vivant',
      description: 'Détenez au moins 25 créations (posées ou en réserve).',
      category: 'mastery',
      unlocked: totalOwned >= 25 || uniqueStructuresSet.size >= 15,
      current: Math.min(25, totalOwned),
      target: 25,
      accent: '#FFD54F',
    },
  ];

  return {
    rank,
    streakDays,
    todayMinutes,
    todaySessions: todayBucket.sessions,
    last7Days,
    achievements,
    unlockedCount: achievements.filter((a) => a.unlocked).length,
  };
}
