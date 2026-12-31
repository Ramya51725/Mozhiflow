import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { MozhiFlowLogo } from '../components/MozhiFlowLogo';
import { MozhiMascot } from '../components/MozhiMascot';
import { StreakBadge } from '../components/StreakBadge';
import type { AuthUser, Language, UserStreak } from '../types';

interface HomePageProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onStart: () => void;
  user: AuthUser | null;
  streak: UserStreak | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
}

export function HomePage({
  language,
  onLanguageChange,
  onStart,
  user,
  streak,
  onOpenLogin,
  onOpenSignup,
  onOpenLeaderboard,
  onLogout
}: HomePageProps) {
  const isTanglish = language === 'tanglish';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between gap-2 sm:gap-4">
        <MozhiFlowLogo size="sm" />
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector language={language} onChange={onLanguageChange} size="sm" />
          <StreakBadge
            user={user}
            streak={streak}
            onOpenLogin={onOpenLogin}
            onOpenSignup={onOpenSignup}
            onOpenLeaderboard={onOpenLeaderboard}
            onLogout={onLogout}
          />
        </div>
      </header>

      {/* Hero Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-16 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 lg:col-span-7 space-y-7"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-soft text-xs font-semibold text-violetBrand">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {user
                ? `Welcome back, ${(user.name || user.email.split('@')[0]).split(/\s+/)[0]}!`
                : '12 English Tenses · AI Grammar Feedback'}
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-indigoDeep leading-[1.08]">
              Think in <span className="text-violetBrand">Tamil</span>.
              <br />
              Speak in <span className="text-emerald-600">English</span>.
            </h1>

            <p className="text-lg sm:text-xl text-indigoDeep/65 max-w-xl leading-relaxed">
              Practice English grammar, one sentence at a time.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigoDeep/45">
              Choose your practice &amp; explanation language
            </p>
            <LanguageSelector language={language} onChange={onLanguageChange} />
          </div>

          <div className="pt-2">
            <motion.button
              type="button"
              onClick={onStart}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-display text-base sm:text-lg font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-glow hover:brightness-110 transition-all"
            >
              <span>Start Practicing</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>

        {/* Abstract Grammar Transformation Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 relative flex items-center justify-center pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="relative w-full max-w-md py-2 sm:py-0 sm:aspect-square flex flex-col justify-center gap-4 sm:gap-5">
            {/* Soft Aura */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-violetSoft/35 via-indigo-200/30 to-mintSoft/55 blur-3xl -z-10" />

            {/* Friendly Floating Cartoon Mascot */}
            <div className="self-end -mb-8 mr-2 relative z-20">
              <MozhiMascot mood="excited" size="lg" />
            </div>

            {/* Floating Tamil / Tanglish Card */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-3xl bg-white/95 border border-indigo-100 shadow-card p-6 backdrop-blur"
            >
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-violet-50 text-violetBrand mb-3">
                {isTanglish ? 'Tanglish Prompt' : 'Tamil Prompt'}
              </span>
              <p className={isTanglish ? 'font-display text-xl font-bold text-indigoDeep' : 'font-tamil text-xl font-semibold text-indigoDeep leading-relaxed'}>
                {isTanglish ? 'Naan thinamum pallikku selgiren.' : 'நான் தினமும் பள்ளிக்குச் செல்கிறேன்.'}
              </p>
              <p className="text-xs text-indigoDeep/45 mt-2">Simple Present · S + V1(s/es)</p>
            </motion.div>

            {/* Connecting Flow Pill */}
            <div className="self-center flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigoDeep text-white text-xs font-semibold shadow-soft">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>AI Grammar Check</span>
            </div>

            {/* Floating English Feedback Card */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="rounded-3xl bg-emerald-50/95 border border-emerald-200 shadow-card p-6 backdrop-blur"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Correct Sentence
                </span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">
                  100/100
                </span>
              </div>
              <p className="font-display text-xl font-bold text-emerald-950">
                “I go to school every day.”
              </p>
              <p className="text-xs text-emerald-800/75 mt-2">
                {isTanglish
                  ? 'Daily habit-ku Simple Present tense super-ah use pannirukeenga!'
                  : 'Great use of Simple Present for a daily routine.'}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
