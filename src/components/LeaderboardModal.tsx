import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Clock, Crown, Flame, Loader2, RefreshCw, Trophy, Users, X } from 'lucide-react';
import { fetchLeaderboard, formatDuration } from '../services/authApi';
import type { Language, LeaderboardEntry, LeaderboardResponse, LeaderboardSort } from '../types';

interface LeaderboardModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

function getInitials(name: string): string {
  const parts = String(name || 'L').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] || 'L').slice(0, 2).toUpperCase();
}

const PODIUM_STYLES: Record<number, { ring: string; bg: string; badge: string; label: string }> = {
  1: {
    ring: 'ring-amber-300 bg-gradient-to-br from-amber-300 to-orange-400 text-white',
    bg: 'bg-gradient-to-b from-amber-50/90 to-white border-amber-200',
    badge: 'bg-amber-400 text-amber-950',
    label: '#1'
  },
  2: {
    ring: 'ring-slate-300 bg-gradient-to-br from-slate-300 to-slate-400 text-white',
    bg: 'bg-gradient-to-b from-slate-50 to-white border-slate-200',
    badge: 'bg-slate-200 text-slate-800',
    label: '#2'
  },
  3: {
    ring: 'ring-orange-200 bg-gradient-to-br from-orange-300 to-amber-500 text-white',
    bg: 'bg-gradient-to-b from-orange-50/80 to-white border-orange-200',
    badge: 'bg-orange-200 text-orange-900',
    label: '#3'
  }
};

export function LeaderboardModal({ isOpen, language, onClose }: LeaderboardModalProps) {
  const isTanglish = language === 'tanglish';
  const [sort, setSort] = useState<LeaderboardSort>('streak');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBoard = useCallback(async (activeSort: LeaderboardSort) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLeaderboard(activeSort);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) loadBoard(sort);
  }, [isOpen, sort, loadBoard]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const entries = data?.entries ?? [];
  const topThree = entries.slice(0, 3);
  // Display podium in classic [2nd, 1st, 3rd] visual order when 3+ learners exist
  const podiumOrder: LeaderboardEntry[] =
    topThree.length === 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;
  const restEntries = topThree.length === 3 ? entries.slice(3) : entries;
  const myEntry = data?.my_entry ?? null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leaderboard-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-indigoDeep/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-lg max-h-[88vh] flex flex-col rounded-[2rem] bg-white border border-indigo-100 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 relative bg-gradient-to-br from-indigoDeep via-indigoMid to-violetBrand px-5 sm:px-6 pt-5 pb-4 text-white">
              <div className="absolute top-4 right-4 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => loadBoard(sort)}
                  disabled={loading}
                  aria-label="Refresh leaderboard"
                  title="Refresh"
                  className="h-8 w-8 rounded-full grid place-items-center bg-white/15 hover:bg-white/25 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close leaderboard"
                  className="h-8 w-8 rounded-full grid place-items-center bg-white/15 hover:bg-white/25 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 pr-16">
                <div className="h-11 w-11 rounded-2xl bg-amber-400/20 border border-amber-300/40 grid place-items-center shrink-0">
                  <Trophy className="h-6 w-6 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <h2 id="leaderboard-modal-title" className="font-display text-xl font-extrabold leading-tight">
                    Leaderboard
                  </h2>
                  <p className="text-xs text-white/80 flex items-center gap-1.5 mt-0.5">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {data
                        ? `${data.total_learners} ${data.total_learners === 1 ? 'learner' : 'learners'}`
                        : isTanglish
                          ? 'Top streak & practice time'
                          : 'Top streaks & time spent'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Sort Toggle */}
              <div className="mt-4 grid grid-cols-2 p-1 rounded-2xl bg-white/15 backdrop-blur">
                <button
                  type="button"
                  onClick={() => setSort('streak')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl font-display text-xs sm:text-sm font-bold transition-all ${
                    sort === 'streak'
                      ? 'bg-white text-indigoDeep shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Flame className={`h-4 w-4 ${sort === 'streak' ? 'text-orange-500 fill-orange-400' : ''}`} />
                  <span>Top Streak</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSort('time')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl font-display text-xs sm:text-sm font-bold transition-all ${
                    sort === 'time'
                      ? 'bg-white text-indigoDeep shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Clock className={`h-4 w-4 ${sort === 'time' ? 'text-violetBrand' : ''}`} />
                  <span>Most Time</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
              {loading && !data ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-indigoDeep/55">
                  <Loader2 className="h-6 w-6 animate-spin text-violetBrand" />
                  <span className="text-xs font-semibold">Loading leaderboard...</span>
                </div>
              ) : error ? (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="min-w-0 flex-1 break-words">{error}</span>
                </div>
              ) : entries.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Trophy className="h-10 w-10 text-indigo-200 mx-auto" />
                  <p className="font-display text-base font-bold text-indigoDeep">
                    {isTanglish ? 'Innum yaarum start pannala!' : 'No learners ranked yet!'}
                  </p>
                  <p className="text-xs text-indigoDeep/55">
                    {isTanglish
                      ? 'First practice panni #1 edathula vaanga!'
                      : 'Complete a practice sentence to claim #1!'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Top 3 Podium (shown when 3+ learners exist) */}
                  {topThree.length === 3 && (
                    <div className="grid grid-cols-3 gap-2 sm:gap-2.5 items-end pt-2">
                      {podiumOrder.map((entry) => {
                        const style = PODIUM_STYLES[entry.rank];
                        const isFirst = entry.rank === 1;
                        return (
                          <motion.div
                            key={entry.user_id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: entry.rank * 0.05 }}
                            className={`relative rounded-2xl border p-2.5 sm:p-3 text-center flex flex-col items-center gap-1.5 ${style.bg} ${
                              isFirst ? 'pb-4 pt-4 shadow-md' : 'pb-3 pt-3'
                            } ${entry.is_you ? 'ring-2 ring-violetBrand' : ''}`}
                          >
                            {isFirst && (
                              <Crown className="absolute -top-3.5 h-6 w-6 text-amber-400 fill-amber-300 drop-shadow-sm" />
                            )}
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${style.badge}`}>
                              {style.label}
                            </span>
                            <div
                              className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full grid place-items-center font-display text-sm font-extrabold ring-2 ${style.ring}`}
                            >
                              {getInitials(entry.name)}
                            </div>
                            <p className="w-full font-display text-xs font-bold text-indigoDeep truncate">
                              {entry.name}
                              {entry.is_you ? ' (You)' : ''}
                            </p>
                            <div className="flex flex-col items-center gap-0.5 text-[11px] font-bold">
                              <span className="inline-flex items-center gap-1 text-orange-600">
                                <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-500" />
                                {entry.current_streak}d
                              </span>
                              <span className="inline-flex items-center gap-1 text-violetBrand/90">
                                <Clock className="h-3 w-3" />
                                {formatDuration(entry.total_practice_seconds)}
                              </span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                  {/* Full / Remaining Ranked Rows */}
                  {restEntries.length > 0 && (
                    <div className="space-y-2">
                      {restEntries.map((entry) => (
                        <div
                          key={entry.user_id}
                          className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                            entry.is_you
                              ? 'bg-violet-50/80 border-violet-300 shadow-sm'
                              : 'bg-surfaceLav/55 border-indigo-100/80 hover:bg-indigo-50/50'
                          }`}
                        >
                          <span className="w-7 text-center font-display text-xs font-extrabold text-indigoDeep/55 shrink-0">
                            #{entry.rank}
                          </span>

                          <div
                            className={`h-9 w-9 rounded-full grid place-items-center font-display text-xs font-extrabold shrink-0 ${
                              entry.is_you
                                ? 'bg-violetBrand text-white'
                                : 'bg-white border border-indigo-100 text-indigoDeep'
                            }`}
                          >
                            {getInitials(entry.name)}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-display text-sm font-bold text-indigoDeep truncate">
                              {entry.name}
                              {entry.is_you && (
                                <span className="ml-1.5 text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-violetBrand text-white">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-indigoDeep/55 font-medium">
                              Best streak: {entry.longest_streak} {entry.longest_streak === 1 ? 'day' : 'days'}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-0.5 shrink-0 text-right">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                                sort === 'streak' ? 'text-orange-600' : 'text-indigoDeep/70'
                              }`}
                            >
                              <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-500" />
                              {entry.current_streak}d
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                sort === 'time' ? 'text-violetBrand' : 'text-indigoDeep/55'
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {formatDuration(entry.total_practice_seconds)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Pinned Personal Summary Bar */}
            {myEntry && (
              <div className="shrink-0 bg-indigo-50/90 border-t border-indigo-100 px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-violetBrand">
                    Your Rank
                  </p>
                  <p className="font-display text-sm font-extrabold text-indigoDeep truncate">
                    #{myEntry.rank} · {myEntry.name}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 text-orange-600 bg-white px-2.5 py-1 rounded-full border border-orange-200">
                    <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-500" />
                    {myEntry.current_streak}d
                  </span>
                  <span className="inline-flex items-center gap-1 text-violetBrand bg-white px-2.5 py-1 rounded-full border border-violet-200">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(myEntry.total_practice_seconds)}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
