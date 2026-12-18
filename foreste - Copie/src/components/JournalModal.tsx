import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Landmark,
  Lock,
  Sparkles,
  Target,
  Trees,
  Trophy,
  X,
} from 'lucide-react';
import type { AchievementBadge, DailyActivityPoint, DomainRankInfo } from '../data/progression';
import { SPECIES_MAP } from '../data/species';
import { STRUCTURES_MAP, formatMinutesCompact } from '../data/structures';
import type { GlobalSessionEntry } from '../types/forest';
import { formatFocusDuration, formatShortFrenchDate } from '../utils/storage';

interface JournalModalProps {
  open: boolean;
  onClose: () => void;
  rank: DomainRankInfo;
  streakDays: number;
  todayMinutes: number;
  todaySessions: number;
  dailyGoalMinutes: number;
  onChangeDailyGoal: (minutes: number) => void;
  totalFocusSeconds: number;
  last7Days: DailyActivityPoint[];
  achievements: AchievementBadge[];
  unlockedCount: number;
  sessionHistory: GlobalSessionEntry[];
}

const GOAL_OPTIONS = [30, 60, 120, 180, 240];

export function JournalModal({
  open,
  onClose,
  rank,
  streakDays,
  todayMinutes,
  todaySessions,
  dailyGoalMinutes,
  onChangeDailyGoal,
  totalFocusSeconds,
  last7Days,
  achievements,
  unlockedCount,
  sessionHistory,
}: JournalModalProps) {
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'focus' | 'nature' | 'architecture' | 'mastery'>('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const dailyPct = Math.min(100, Math.round((todayMinutes / Math.max(15, dailyGoalMinutes)) * 100));
  const ringR = 34;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - dailyPct / 100);
  const maxDayMin = Math.max(dailyGoalMinutes, ...last7Days.map((d) => d.minutes), 30);

  const visibleBadges =
    badgeFilter === 'all'
      ? achievements
      : achievements.filter((b) => b.category === badgeFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 lg:p-6 bg-[#040911]/82 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1060px] max-h-[89vh] flex flex-col overflow-hidden rounded-[28px] border border-[#C5A059]/45 bg-gradient-to-b from-[#0E1B2D]/98 via-[#0A1422]/98 to-[#070E18]/99 shadow-[0_28px_90px_rgba(0,0,0,0.85)] animate-float-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#C5A059]/20 bg-gradient-to-r from-[#162740]/90 via-[#0E1B2D]/92 to-[#17243A]/90 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFE599] via-[#C5A059] to-[#876524] flex items-center justify-center text-[#08101A] shadow-[0_0_24px_rgba(255,224,130,0.35)] shrink-0">
              <Trophy className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F6F2E9]">
                  Journal &amp; Trophées du Domaine
                </h2>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#C5A059]/22 text-[#FFE599] border border-[#FFE082]/40">
                  {unlockedCount} / {achievements.length} trophées
                </span>
              </div>
              <p className="text-xs text-[#9AB0C6] mt-0.5 truncate">
                Suivez votre rang de prestige, votre objectif quotidien, votre série de focus et vos succès.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[#9BB0C6] hover:text-[#F4F1EA] hover:bg-white/12 transition-all shrink-0 cursor-pointer"
            aria-label="Fermer le journal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto forest-scroll p-5 sm:p-6 flex flex-col gap-5">
          {/* Row 1: Domain Prestige Rank + Daily Focus Goal Ring + 7-Day Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Domain Prestige Rank Card */}
            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#1C2F4A]/92 via-[#112035]/95 to-[#0A1423]/98 border border-[#C5A059]/40 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#C5A059]">
                    Rang du Domaine · Niv. {rank.level}/10
                  </span>
                  <h3 className="font-editorial text-2xl font-bold text-[#FFF3CA] mt-0.5 leading-tight">
                    {rank.title}
                  </h3>
                  <p className="text-[11px] text-[#9BB0C6] mt-0.5">{rank.subtitle}</p>
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border border-[#FFE082]/40 bg-[#C5A059]/18 shrink-0"
                  style={{ color: rank.accent }}
                >
                  <Crown className="w-5 h-5" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-[#CBD6E2] font-medium">
                    Prestige : <strong className="text-[#FFE082] tabular-nums">{rank.currentXp} XP</strong>
                  </span>
                  <span className="text-[#8FA2B7] tabular-nums">
                    {rank.nextXp ? `Prochain rang : ${rank.nextXp} XP` : 'Rang suprême !'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C5A059] via-[#FFE082] to-[#4DD0E1] transition-all duration-500"
                    style={{ width: `${rank.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/8 text-[11px]">
                <div className="rounded-xl bg-[#08101C]/80 px-2.5 py-2 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-[#8FA2B7]">Série active</div>
                    <div className="font-bold text-[#F4F1EA]">
                      {streakDays} {streakDays > 1 ? 'jours' : 'jour'}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-[#08101C]/80 px-2.5 py-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <div>
                    <div className="text-[10px] text-[#8FA2B7]">Focus total</div>
                    <div className="font-bold text-[#FFE082] tabular-nums">
                      {formatFocusDuration(totalFocusSeconds)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Daily Goal Ring Card */}
            <div className="rounded-2xl p-4 bg-[#0D1A2B]/90 border border-white/10 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4F1EA]">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span>Objectif Quotidien</span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-300">
                  {todaySessions} {todaySessions > 1 ? 'sessions' : 'session'} aujourd’hui
                </span>
              </div>

              <div className="flex items-center gap-4 my-1">
                <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full" viewBox="0 0 84 84">
                    <circle
                      cx="42"
                      cy="42"
                      r={ringR}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="42"
                      cy="42"
                      r={ringR}
                      fill="none"
                      stroke={dailyPct >= 100 ? '#4ADE80' : '#FFE082'}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 42 42)"
                    />
                  </svg>
                  <span className="absolute text-sm font-extrabold text-[#F4F1EA] tabular-nums">
                    {dailyPct}%
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="text-lg font-bold text-[#FFE8B3] tabular-nums">
                    {formatMinutesCompact(todayMinutes)}
                    <span className="text-xs font-normal text-[#8FA2B7]">
                      {' '}
                      / {formatMinutesCompact(dailyGoalMinutes)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9BB0C6] mt-0.5 leading-snug">
                    {dailyPct >= 100
                      ? 'Bravo ! Objectif du jour accompli avec brio !'
                      : `Encore ${formatMinutesCompact(Math.max(1, dailyGoalMinutes - todayMinutes))} pour valider votre objectif du jour.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-wrap pt-2 border-t border-white/8">
                <span className="text-[10px] text-[#8FA2B7] mr-1">Cible :</span>
                {GOAL_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onChangeDailyGoal(mins)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                      dailyGoalMinutes === mins
                        ? 'bg-[#C5A059]/28 text-[#FFE8B3] border border-[#FFE082]/50'
                        : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {formatMinutesCompact(mins)}
                  </button>
                ))}
              </div>
            </div>

            {/* 7-Day Focus Rhythm Bar Chart */}
            <div className="rounded-2xl p-4 bg-[#0D1A2B]/90 border border-white/10 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#F4F1EA] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FFE082]" />
                  <span>Rythme des 7 derniers jours</span>
                </span>
              </div>

              <div className="flex items-end justify-between gap-2 h-[108px] pt-3">
                {last7Days.map((day) => {
                  const barPct =
                    day.minutes > 0 ? Math.max(12, Math.round((day.minutes / maxDayMin) * 100)) : 5;
                  return (
                    <div
                      key={day.dateKey}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                      title={`${day.dayLabel} : ${day.minutes} min (${day.sessions} sessions)`}
                    >
                      <span className="text-[9px] text-[#9BB0C6] tabular-nums">
                        {day.minutes > 0 ? `${day.minutes}m` : ''}
                      </span>
                      <div className="w-full max-w-[26px] flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            day.minutes === 0
                              ? 'bg-white/8'
                              : day.isToday
                                ? 'bg-gradient-to-t from-[#C5A059] to-[#FFE599] shadow-[0_0_12px_rgba(255,224,130,0.35)]'
                                : 'bg-gradient-to-t from-emerald-600/80 to-emerald-400/90'
                          }`}
                          style={{ height: `${barPct}%` }}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-semibold ${
                          day.isToday ? 'text-[#FFE082]' : 'text-[#7F94AB]'
                        }`}
                      >
                        {day.dayLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] text-[#8FA2B7] pt-2 border-t border-white/8 text-center">
                Chaque session nourrit vos arbres, fleurs, carnivores et merveilles 100×100.
              </div>
            </div>
          </div>

          {/* Row 2: 16 Achievements / Trophies Grid */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-[#FFE082]" />
                <h3 className="text-sm font-bold text-[#F4F1EA]">
                  Trophées du Domaine ({unlockedCount}/{achievements.length})
                </h3>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: 'Tous' },
                    { id: 'focus', label: 'Focus' },
                    { id: 'nature', label: 'Nature' },
                    { id: 'architecture', label: 'Architecture' },
                    { id: 'mastery', label: 'Maîtrise' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setBadgeFilter(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      badgeFilter === cat.id
                        ? 'bg-[#C5A059]/25 text-[#FFF2C4] border border-[#C5A059]/50'
                        : 'bg-white/5 text-[#9BB0C6] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {visibleBadges.map((b) => {
                const pct = Math.min(100, Math.round((b.current / Math.max(1, b.target)) * 100));
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl p-3.5 border flex flex-col gap-2 transition-all ${
                      b.unlocked
                        ? 'bg-gradient-to-b from-[#1E314A]/95 to-[#0D1A2C]/98 border-[#FFE082]/45 shadow-[0_6px_22px_rgba(197,160,89,0.16)]'
                        : 'bg-[#0B1523]/80 border-white/8 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          b.unlocked
                            ? 'bg-[#C5A059]/25 border border-[#FFE082]/45'
                            : 'bg-white/5 border border-white/10 text-[#687C92]'
                        }`}
                        style={b.unlocked ? { color: b.accent } : undefined}
                      >
                        {b.unlocked ? <Trophy className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.unlocked
                            ? 'bg-emerald-500/18 text-emerald-300 border border-emerald-400/30'
                            : 'bg-white/6 text-[#8FA2B7] tabular-nums'
                        }`}
                      >
                        {b.unlocked ? 'Débloqué ✓' : `${b.current} / ${b.target}`}
                      </span>
                    </div>

                    <div>
                      <div className={`text-xs font-bold ${b.unlocked ? 'text-[#FFF2C4]' : 'text-[#CBD6E2]'}`}>
                        {b.title}
                      </div>
                      <p className="text-[11px] text-[#8FA2B7] mt-0.5 leading-snug">{b.description}</p>
                    </div>

                    <div className="mt-auto pt-1">
                      <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: b.unlocked ? b.accent : 'rgba(197, 160, 89, 0.5)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Recent Focus Sessions Log */}
          {sessionHistory.length > 0 && (
            <div className="rounded-2xl bg-[#0B1523]/85 border border-white/8 p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#F4F1EA]">
                  Dernières sessions accomplies ({sessionHistory.length})
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[170px] overflow-y-auto forest-scroll pr-1">
                {sessionHistory.slice(0, 14).map((sess) => {
                  const targetName =
                    sess.targetKind === 'structure' && sess.structureId
                      ? STRUCTURES_MAP[sess.structureId]?.name ?? 'Structure'
                      : sess.speciesId
                        ? SPECIES_MAP[sess.speciesId]?.name ?? 'Plante'
                        : 'Domaine';
                  return (
                    <div
                      key={sess.id}
                      className="rounded-xl bg-[#08101C]/85 border border-white/6 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {sess.targetKind === 'structure' ? (
                          <Landmark className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                        ) : (
                          <Trees className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#F4F1EA] truncate">{sess.task}</div>
                          <div className="text-[10px] text-[#7F94AB] truncate">
                            {targetName} · Niv. {sess.fromLevel} → {sess.toLevel} ·{' '}
                            {formatShortFrenchDate(sess.completedAt)}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#FFE082] bg-[#C5A059]/14 px-2 py-0.5 rounded-md tabular-nums shrink-0 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {formatFocusDuration(sess.durationSeconds)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
