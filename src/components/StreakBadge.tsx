import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, Flame, LogIn, LogOut, Trophy, UserCircle2 } from 'lucide-react';
import { formatDuration } from '../services/authApi';
import type { AuthUser, UserStreak } from '../types';

interface StreakBadgeProps {
  user: AuthUser | null;
  streak: UserStreak | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
}

function formatShortDate(dateStr: string | null): string {
  if (!dateStr) return 'Not started yet';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function StreakBadge({
  user,
  streak,
  onOpenLogin,
  onOpenSignup,
  onOpenLeaderboard,
  onLogout
}: StreakBadgeProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenLogin}
          className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 bg-white/90 border border-indigo-100 text-xs font-bold text-indigoDeep/80 hover:text-violetBrand hover:border-violet-200 shadow-sm transition-colors"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>Login</span>
        </button>
        <button
          type="button"
          onClick={onOpenSignup}
          className="hidden sm:inline-flex h-9 px-3.5 rounded-full items-center bg-gradient-to-r from-indigoDeep to-violetBrand text-xs font-bold text-white shadow-sm hover:brightness-110 transition-all"
        >
          Sign Up
        </button>
      </div>
    );
  }

  const current = streak?.current_streak ?? 0;
  const longest = streak?.longest_streak ?? 0;
  const totalSeconds = streak?.total_practice_seconds ?? 0;
  const activeToday = Boolean(streak?.active_today);
  const firstName = (user.name || user.email.split('@')[0]).trim().split(/\s+/)[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="View profile, time spent, streak and leaderboard"
        className={`h-9 pl-2.5 pr-3 rounded-full inline-flex items-center gap-1.5 border text-xs font-extrabold shadow-sm transition-all ${
          activeToday
            ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 text-amber-800 hover:border-amber-300'
            : 'bg-white/90 border-indigo-100 text-indigoDeep/75 hover:border-violet-200'
        }`}
      >
        <Flame
          className={`h-4 w-4 shrink-0 ${
            activeToday ? 'text-orange-500 fill-orange-400' : 'text-indigoDeep/40'
          }`}
        />
        <span>{current}</span>
        <span className="hidden md:inline font-semibold text-indigoDeep/65 pl-0.5 max-w-[84px] truncate">
          {firstName}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-72 z-40 rounded-2xl bg-white border border-indigo-100 shadow-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-indigo-100/80">
              <div className="h-9 w-9 rounded-full bg-violet-50 border border-violet-200 grid place-items-center text-violetBrand shrink-0">
                <UserCircle2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-indigoDeep truncate">
                  {user.name || firstName}
                </p>
                <p className="text-[11px] text-indigoDeep/50 truncate">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-xl bg-orange-50/90 border border-orange-200/80 p-2 text-center">
                <div className="flex items-center justify-center gap-0.5 font-display text-base font-extrabold text-orange-700">
                  <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-400 shrink-0" />
                  <span>{current}</span>
                </div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-orange-800/70">
                  Streak
                </p>
              </div>

              <div className="rounded-xl bg-violet-50/90 border border-violet-200/80 p-2 text-center">
                <div className="flex items-center justify-center gap-0.5 font-display text-base font-extrabold text-violetBrand">
                  <Trophy className="h-3.5 w-3.5 text-violetBrand shrink-0" />
                  <span>{longest}</span>
                </div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-violet-800/70">
                  Best
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50/90 border border-emerald-200/80 p-2 text-center">
                <div className="flex items-center justify-center gap-0.5 font-display text-sm font-extrabold text-emerald-700 leading-6">
                  <Clock className="h-3 w-3 text-emerald-600 shrink-0" />
                  <span className="truncate">{formatDuration(totalSeconds)}</span>
                </div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-800/70">
                  Time
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-indigoDeep/60 px-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Last active
              </span>
              <span className="font-semibold text-indigoDeep/80">
                {activeToday ? 'Today ✓' : formatShortDate(streak?.last_activity_date || null)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenLeaderboard();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl font-display text-xs font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-sm hover:brightness-110 transition-all"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>View Leaderboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50/80 hover:bg-rose-100/80 border border-rose-200/70 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
