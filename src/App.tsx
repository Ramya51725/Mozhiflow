import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { AuthModal, type AuthMode } from './components/AuthModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { WelcomeTour } from './components/WelcomeTour';
import { HomePage } from './pages/HomePage';
import { PracticePage } from './pages/PracticePage';
import { TenseSelectPage } from './pages/TenseSelectPage';
import { fetchSession, logout as apiLogout, recordDailyActivity, recordPracticeTime } from './services/authApi';
import type { AuthUser, Difficulty, Language, Screen, TenseMeta, UserStreak } from './types';

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [language, setLanguage] = useState<Language>('english');
  const [selectedTense, setSelectedTense] = useState<TenseMeta | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Supabase Auth & Daily Streak State
  const [user, setUser] = useState<AuthUser | null>(null);
  const [streak, setStreak] = useState<UserStreak | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('login');
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [pendingStart, setPendingStart] = useState(false);
  const [streakToast, setStreakToast] = useState<string | null>(null);

  // Restore logged-in session on page load
  useEffect(() => {
    let active = true;
    fetchSession()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setStreak(res.streak);
      })
      .catch(() => {
        // Keep guest mode cleanly if server or Supabase isn't configured yet
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-dismiss streak celebration toast
  useEffect(() => {
    if (!streakToast) return;
    const t = setTimeout(() => setStreakToast(null), 3500);
    return () => clearTimeout(t);
  }, [streakToast]);

  const openLogin = () => {
    setPendingStart(false);
    setAuthModalMode('login');
    setAuthModalOpen(true);
  };

  const openSignup = () => {
    setPendingStart(false);
    setAuthModalMode('signup');
    setAuthModalOpen(true);
  };

  const handleCloseTour = () => {
    setIsTourOpen(false);
  };

  const handleSelectTense = (tense: TenseMeta, difficulty: Difficulty) => {
    setSelectedTense(tense);
    setSelectedDifficulty(difficulty);
    setScreen('practice');
    window.scrollTo(0, 0);
  };

  const handleGoTenses = (autoTour = false) => {
    setScreen('tenses');
    window.scrollTo(0, 0);
    if (autoTour) {
      setTimeout(() => setIsTourOpen(true), 240);
    }
  };

  const handleStartFromHome = () => {
    if (!user) {
      setPendingStart(true);
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    handleGoTenses(true);
  };

  const handleAuthSuccess = (nextUser: AuthUser, nextStreak: UserStreak) => {
    setUser(nextUser);
    setStreak(nextStreak);
    setAuthModalOpen(false);
    if (pendingStart) {
      setPendingStart(false);
      handleGoTenses(true);
    }
  };

  const handleContinueGuest = () => {
    setAuthModalOpen(false);
    setPendingStart(false);
    handleGoTenses(true);
  };

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      // Clear local state regardless
    }
    setUser(null);
    setStreak(null);
  };

  const handleRecordActivity = useCallback(async () => {
    if (!user) return;
    try {
      const res = await recordDailyActivity();
      setStreak(res.streak);
      if (res.incremented) {
        const count = res.streak.current_streak;
        setStreakToast(
          language === 'tanglish'
            ? `${count}-day streak! Innaikku practice super!`
            : `${count}-day streak! Great job practicing today!`
        );
      }
    } catch {
      // Non-blocking: never interrupt the learner's practice flow
    }
  }, [user, language]);

  const handleGoHome = () => {
    setIsTourOpen(false);
    setScreen('home');
    window.scrollTo(0, 0);
  };

  // Track real active time spent in the app while logged in (flushed every 20s + on tab hide/close)
  useEffect(() => {
    if (!user) return;
    let lastTickMs = Date.now();
    let pendingSeconds = 0;
    let inFlight = false;

    const accumulate = () => {
      if (document.visibilityState !== 'visible') {
        lastTickMs = Date.now();
        return;
      }
      const now = Date.now();
      const deltaSec = Math.floor((now - lastTickMs) / 1000);
      if (deltaSec >= 1) {
        pendingSeconds = Math.min(120, pendingSeconds + Math.min(deltaSec, 30));
        lastTickMs = now;
      }
    };

    const flush = (keepalive = false) => {
      accumulate();
      if (pendingSeconds < 5 || (inFlight && !keepalive)) return;
      const toSend = Math.min(120, Math.round(pendingSeconds));
      pendingSeconds = 0;
      inFlight = true;
      recordPracticeTime(toSend, keepalive)
        .then((res) => {
          if (!keepalive && res?.streak) {
            setStreak(res.streak);
          }
        })
        .catch(() => {
          // Restore un-flushed seconds cleanly for next tick
          pendingSeconds = Math.min(120, pendingSeconds + toSend);
        })
        .finally(() => {
          inFlight = false;
        });
    };

    const tickTimer = window.setInterval(() => {
      accumulate();
      if (pendingSeconds >= 20) flush(false);
    }, 5000);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flush(true);
      } else {
        lastTickMs = Date.now();
      }
    };
    const onPageHide = () => flush(true);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      window.clearInterval(tickTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      flush(true);
    };
  }, [user]);

  const authHeaderProps = {
    user,
    streak,
    onOpenLogin: openLogin,
    onOpenSignup: openSignup,
    onOpenLeaderboard: () => setLeaderboardOpen(true),
    onLogout: handleLogout
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-surfaceLav">
        {/* Soft Ambient Gradient Background */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full bg-violetSoft/25 blur-3xl" />
          <div className="absolute top-1/2 -left-40 h-[460px] w-[460px] rounded-full bg-emerald-200/25 blur-3xl" />
          <div className="absolute -bottom-32 right-1/4 h-[380px] w-[380px] rounded-full bg-indigo-200/25 blur-3xl" />
        </div>

        {/* Instant reliable screen transition — never blocked by exiting child/infinite animations */}
        {screen === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <HomePage
              language={language}
              onLanguageChange={setLanguage}
              onStart={handleStartFromHome}
              {...authHeaderProps}
            />
          </motion.div>
        )}

        {screen === 'tenses' && (
          <motion.div
            key="tenses"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <TenseSelectPage
              language={language}
              onLanguageChange={setLanguage}
              onSelectTense={handleSelectTense}
              onGoHome={handleGoHome}
              onOpenTour={() => setIsTourOpen(true)}
              {...authHeaderProps}
            />
          </motion.div>
        )}

        {screen === 'practice' && selectedTense && (
          <motion.div
            key={`practice-${selectedTense.id}-${selectedDifficulty}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <PracticePage
              tense={selectedTense}
              difficulty={selectedDifficulty}
              onDifficultyChange={setSelectedDifficulty}
              language={language}
              onLanguageChange={setLanguage}
              onBackToTenses={() => handleGoTenses(false)}
              onGoHome={handleGoHome}
              onActivity={handleRecordActivity}
              {...authHeaderProps}
            />
          </motion.div>
        )}

        {/* Animated Spotlight Coachmark Tour (only inside app, with independent EN/தமிழ் voice!) */}
        <WelcomeTour
          isOpen={isTourOpen}
          onClose={handleCloseTour}
        />

        {/* Supabase Login / Sign Up Modal */}
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          language={language}
          showGuestOption={pendingStart}
          onClose={() => {
            setAuthModalOpen(false);
            setPendingStart(false);
          }}
          onContinueGuest={handleContinueGuest}
          onSuccess={handleAuthSuccess}
        />

        {/* Leaderboard Modal (Top Streak & Most Time Spent) */}
        <LeaderboardModal
          isOpen={leaderboardOpen}
          language={language}
          onClose={() => setLeaderboardOpen(false)}
        />

        {/* Daily Streak Incremented Toast */}
        <AnimatePresence>
          {streakToast && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-indigoDeep text-white shadow-2xl border border-amber-300/40 text-sm font-bold"
            >
              <Flame className="h-4 w-4 text-amber-400 fill-amber-400 shrink-0" />
              <span>{streakToast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
