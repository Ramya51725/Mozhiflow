import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Flame, Shuffle, Sprout, X, Zap } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { MozhiFlowLogo } from '../components/MozhiFlowLogo';
import { MozhiMascot } from '../components/MozhiMascot';
import { StreakBadge } from '../components/StreakBadge';
import { getSentencesForTense } from '../data/sentences';
import { TENSES } from '../data/tenses';
import type { AuthUser, Difficulty, Language, TenseCategory, TenseMeta, UserStreak } from '../types';

interface TenseSelectPageProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSelectTense: (tense: TenseMeta, difficulty: Difficulty) => void;
  onGoHome: () => void;
  onOpenTour: () => void;
  user: AuthUser | null;
  streak: UserStreak | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
}

const TIME_META: Record<
  TenseCategory,
  {
    label: { english: string; tanglish: string };
    color: string;
    softRgb: string;
    text: string;
    bgPill: string;
    glow: string;
    node: string;
    btn: string;
  }
> = {
  past: {
    label: { english: 'Past', tanglish: 'Past' },
    color: '#7C3AED',
    softRgb: 'rgba(124, 58, 237, 0.14)',
    text: 'text-violetBrand',
    bgPill: 'bg-violetBrand text-white',
    glow: 'from-violetBrand/20 via-purple-300/15 to-transparent',
    node: 'bg-violetBrand ring-violet-200',
    btn: 'bg-violetBrand hover:bg-purple-700 shadow-[0_14px_34px_rgba(124,58,237,0.34)]'
  },
  present: {
    label: { english: 'Present', tanglish: 'Present' },
    color: '#10B981',
    softRgb: 'rgba(16, 185, 129, 0.16)',
    text: 'text-emerald-600',
    bgPill: 'bg-emerald-600 text-white',
    glow: 'from-emerald-400/20 via-teal-300/15 to-transparent',
    node: 'bg-emerald-500 ring-emerald-200',
    btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-[0_14px_34px_rgba(16,185,129,0.32)]'
  },
  future: {
    label: { english: 'Future', tanglish: 'Future' },
    color: '#312E81',
    softRgb: 'rgba(49, 46, 129, 0.14)',
    text: 'text-indigoMid',
    bgPill: 'bg-indigoDeep text-white',
    glow: 'from-indigo-400/20 via-blue-300/15 to-transparent',
    node: 'bg-indigoDeep ring-indigo-200',
    btn: 'bg-indigoDeep hover:bg-indigoMid shadow-[0_14px_34px_rgba(49,46,129,0.32)]'
  }
};

const TIME_ORDER: TenseCategory[] = ['past', 'present', 'future'];

function StageTimeline({ tense }: { tense: TenseMeta }) {
  const theme = TIME_META[tense.category];
  const anchorX = tense.category === 'past' ? 78 : tense.category === 'present' ? 210 : 342;
  const spanStart = tense.category === 'past' ? 26 : tense.category === 'present' ? 132 : 264;
  const spanEnd = tense.category === 'past' ? 130 : tense.category === 'present' ? 256 : 394;
  const perfStart = tense.category === 'past' ? 30 : tense.category === 'present' ? 88 : 220;

  return (
    <svg viewBox="0 0 420 56" className="w-full max-w-[440px] h-14 overflow-visible" aria-hidden="true">
      {/* Subtle axis */}
      <line x1="12" y1="24" x2="408" y2="24" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="210" y1="8" x2="210" y2="40" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Past / Present / Future ticks */}
      <circle cx="78" cy="24" r="3" fill={tense.category === 'past' ? theme.color : '#CBD5E1'} />
      <circle cx="210" cy="24" r="3" fill={tense.category === 'present' ? theme.color : '#CBD5E1'} />
      <circle cx="342" cy="24" r="3" fill={tense.category === 'future' ? theme.color : '#CBD5E1'} />

      {tense.aspect === 'simple' && (
        <>
          <motion.circle
            cx={anchorX}
            cy="24"
            r="16"
            fill={theme.softRgb}
            animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.55, 1, 0.55] }}
            style={{ transformOrigin: `${anchorX}px 24px` }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={anchorX}
            cy="24"
            r="7"
            fill={theme.color}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{ transformOrigin: `${anchorX}px 24px` }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
          />
        </>
      )}

      {tense.aspect === 'continuous' && (
        <>
          <motion.rect
            x={spanStart}
            y="14"
            width={spanEnd - spanStart}
            height="20"
            rx="10"
            fill={theme.softRgb}
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            style={{ transformOrigin: `${spanStart}px 24px` }}
            transition={{ duration: 0.45 }}
          />
          <motion.path
            d={`M ${spanStart + 10} 24 Q ${spanStart + 24} 14, ${spanStart + 38} 24 T ${spanStart + 66} 24 T ${spanStart + 94} 24`}
            fill="none"
            stroke={theme.color}
            strokeWidth="2.8"
            strokeLinecap="round"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
          />
        </>
      )}

      {tense.aspect === 'perfect' && (
        <>
          <motion.line
            x1={perfStart}
            y1="24"
            x2={anchorX}
            y2="24"
            stroke={theme.color}
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            style={{ transformOrigin: `${perfStart}px 24px` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
          <circle cx={perfStart} cy="24" r="5" fill="#FFFFFF" stroke={theme.color} strokeWidth="2.5" />
          <motion.circle
            cx={anchorX}
            cy="24"
            r="8"
            fill={theme.color}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{ transformOrigin: `${anchorX}px 24px` }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 360, damping: 18 }}
          />
        </>
      )}

      {tense.aspect === 'perfect-continuous' && (
        <>
          <motion.rect
            x={perfStart}
            y="14"
            width={anchorX - perfStart + 10}
            height="20"
            rx="10"
            fill={theme.softRgb}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            style={{ transformOrigin: `${perfStart}px 24px` }}
            transition={{ duration: 0.5 }}
          />
          <line
            x1={perfStart + 8}
            y1="24"
            x2={anchorX}
            y2="24"
            stroke={theme.color}
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          <motion.circle
            cx={anchorX}
            cy="24"
            r="7.5"
            fill={theme.color}
            animate={{ scale: [0.95, 1.15, 0.95] }}
            style={{ transformOrigin: `${anchorX}px 24px` }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      <text x="78" y="52" textAnchor="middle" fill={tense.category === 'past' ? theme.color : '#94A3B8'} fontSize="10" fontWeight="800" letterSpacing="1.2">PAST</text>
      <text x="210" y="52" textAnchor="middle" fill={tense.category === 'present' ? theme.color : '#94A3B8'} fontSize="10" fontWeight="800" letterSpacing="1.2">NOW</text>
      <text x="342" y="52" textAnchor="middle" fill={tense.category === 'future' ? theme.color : '#94A3B8'} fontSize="10" fontWeight="800" letterSpacing="1.2">FUTURE</text>
    </svg>
  );
}

export function TenseSelectPage({
  language,
  onLanguageChange,
  onSelectTense,
  onGoHome,
  onOpenTour,
  user,
  streak,
  onOpenLogin,
  onOpenSignup,
  onOpenLeaderboard,
  onLogout
}: TenseSelectPageProps) {
  const [selectedTime, setSelectedTime] = useState<TenseCategory>('present');
  const [selectedTenseId, setSelectedTenseId] = useState<string>('simple-present');
  const [pendingTense, setPendingTense] = useState<TenseMeta | null>(null);
  const isTanglish = language === 'tanglish';

  const groupTenses = useMemo(
    () => TENSES.filter((t) => t.category === selectedTime),
    [selectedTime]
  );

  const activeTense = useMemo(
    () => groupTenses.find((t) => t.id === selectedTenseId) ?? groupTenses[0],
    [groupTenses, selectedTenseId]
  );

  const sampleSentence = useMemo(
    () => getSentencesForTense(activeTense.id)[0],
    [activeTense.id]
  );

  const theme = TIME_META[selectedTime];

  const handleTimeSwitch = (time: TenseCategory) => {
    setSelectedTime(time);
    const first = TENSES.find((t) => t.category === time);
    if (first) setSelectedTenseId(first.id);
  };

  const handleRandom = () => {
    const pick = TENSES[Math.floor(Math.random() * TENSES.length)];
    setPendingTense(pick);
  };

  const levelOptions: {
    id: Difficulty;
    label: string;
    desc: { english: string; tanglish: string };
    icon: typeof Sprout;
    accent: string;
    ring: string;
  }[] = [
    {
      id: 'easy',
      label: 'Basic',
      desc: {
        english: 'Short, simple everyday sentences',
        tanglish: 'Simple daily chinna sentences'
      },
      icon: Sprout,
      accent: 'bg-emerald-100 text-emerald-700',
      ring: 'hover:border-emerald-400 hover:bg-emerald-50/70'
    },
    {
      id: 'medium',
      label: 'Medium',
      desc: {
        english: 'Everyday & workplace conversations',
        tanglish: 'Daily life & office sentences'
      },
      icon: Zap,
      accent: 'bg-violet-100 text-violetBrand',
      ring: 'hover:border-violet-400 hover:bg-violet-50/70'
    },
    {
      id: 'hard',
      label: 'Hard',
      desc: {
        english: 'Longer, challenging sentence structures',
        tanglish: 'Konjam periya & tough sentences'
      },
      icon: Flame,
      accent: 'bg-indigo-100 text-indigoMid',
      ring: 'hover:border-indigo-400 hover:bg-indigo-50/70'
    }
  ];

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col">
      {/* Dynamic Ambient Color Wash following active time */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br transition-all duration-700 ${theme.glow}`}
      />

      {/* Minimal Header */}
      <header className="shrink-0 w-full max-w-6xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3">
          <MozhiFlowLogo onClick={onGoHome} size="sm" />
          <button
            type="button"
            onClick={onGoHome}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-indigoDeep/50 hover:text-indigoDeep pl-3 border-l border-indigo-200/70 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTour}
            title={isTanglish ? 'App tour paarunga' : 'Start guided tour'}
            aria-label="Start guided tour"
            className="h-9 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 bg-white/85 border border-indigo-100 text-indigoDeep/70 hover:text-violetBrand hover:border-violet-200 shadow-sm transition-colors"
          >
            <Compass className="h-4 w-4 text-violetBrand" />
            <span className="hidden sm:inline text-xs font-bold">Tour</span>
          </button>
          <motion.button
            type="button"
            onClick={handleRandom}
            whileHover={{ rotate: 12, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            title={isTanglish ? 'Random tense' : 'Pick a random tense'}
            className="hidden sm:grid h-9 w-9 rounded-full place-items-center bg-white/80 border border-indigo-100 text-indigoDeep/70 hover:text-violetBrand shadow-sm transition-colors"
          >
            <Shuffle className="h-4 w-4" />
          </motion.button>
          <div data-tour="lang-toggle">
            <LanguageSelector language={language} onChange={onLanguageChange} size="sm" />
          </div>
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

      {/* Open Card-Free Stage */}
      <main className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-4 pb-10 lg:py-6 flex flex-col justify-start lg:justify-center gap-7 lg:gap-10">
        {/* Horizontal Timeline Mode Switcher: PAST ─── PRESENT ─── FUTURE */}
        <nav
          data-tour="time-rail"
          aria-label="Choose time period"
          className="relative flex items-center justify-center max-w-xl w-full mx-auto"
        >
          <div className="absolute inset-x-6 sm:inset-x-8 top-1/2 -translate-y-1/2 h-[2px] bg-indigo-200/70 rounded-full" aria-hidden="true" />
          <div className="relative w-full flex items-center justify-between gap-1.5 sm:gap-2">
            {TIME_ORDER.map((time) => {
              const active = selectedTime === time;
              const tm = TIME_META[time];
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => handleTimeSwitch(time)}
                  className={`relative px-4 sm:px-7 py-2 sm:py-2.5 rounded-full font-display text-xs sm:text-base font-extrabold tracking-tight transition-colors ${
                    active ? 'text-white' : 'text-indigoDeep/55 hover:text-indigoDeep bg-surfaceLav/90'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="time-rail-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className={`absolute inset-0 rounded-full shadow-lg ${tm.bgPill}`}
                    />
                  )}
                  <span className="relative z-10">{tm.label[language]}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Split Stage: Vertical Metro Spine (Left) + Open Editorial Canvas (Right) */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* LEFT: 4 Borderless Typographic Tense Rows on a Glowing Vertical Spine */}
          <div data-tour="tense-list" className="lg:col-span-5 relative pl-8 sm:pl-10">
            {/* Vertical Timeline Spine */}
            <div className="absolute left-[11px] top-4 bottom-4 w-[2px] bg-indigo-200/80 rounded-full" aria-hidden="true" />

            <ul className="space-y-1 sm:space-y-2" role="listbox" aria-label="Select a tense">
              {groupTenses.map((tense, idx) => {
                const isActive = activeTense.id === tense.id;
                const shortName = tense.name.replace(/^(Present|Past|Future)\s+/i, '');

                return (
                  <li key={tense.id} className="relative">
                    {/* Spine Node Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[27px] sm:-left-[35px] top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full transition-all duration-200 ${
                        isActive ? `${theme.node} ring-4 scale-110` : 'bg-indigo-200/90 scale-90'
                      }`}
                    />

                    {/* Active Vertical Sliding Indicator */}
                    {isActive && (
                      <motion.span
                        layoutId="spine-active-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute -left-[2px] top-2 bottom-2 w-[3px] rounded-full"
                        style={{ backgroundColor: theme.color }}
                      />
                    )}

                    <motion.button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => setSelectedTenseId(tense.id)}
                      whileHover={{ x: 4 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                      className="group w-full text-left py-2.5 sm:py-4 pl-3 sm:pl-4 pr-1 flex items-center justify-between gap-3 focus:outline-none"
                    >
                      <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                        <span
                          className={`font-display text-xs font-extrabold tracking-widest tabular-nums transition-colors ${
                            isActive ? theme.text : 'text-indigoDeep/30 group-hover:text-indigoDeep/55'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`font-display text-xl sm:text-[1.7rem] font-extrabold tracking-tight leading-tight transition-colors ${
                              isActive ? 'text-indigoDeep' : 'text-indigoDeep/38 group-hover:text-indigoDeep/75'
                            }`}
                          >
                            {shortName}
                          </div>
                          <div
                            className={`text-xs font-medium mt-0.5 transition-opacity ${
                              isActive ? 'opacity-100 text-indigoDeep/55' : 'opacity-0 group-hover:opacity-70 text-indigoDeep/45'
                            }`}
                          >
                            {tense.formula}
                          </div>
                        </div>
                      </div>

                      <ArrowRight
                        className={`h-5 w-5 shrink-0 transition-all ${
                          isActive
                            ? `${theme.text} opacity-100 translate-x-0`
                            : 'opacity-0 -translate-x-2 text-indigoDeep'
                        }`}
                      />
                    </motion.button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* RIGHT: Open, Borderless Keynote Canvas (ZERO Card Box!) */}
          <div data-tour="preview-stage" className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTense.id}-${language}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`font-display text-xs font-extrabold uppercase tracking-[0.2em] ${theme.text}`}>
                        Tense {activeTense.number} / 12
                      </span>
                      <span className="h-1 w-1 rounded-full bg-indigoDeep/25" />
                      <code className="text-xs font-bold text-indigoDeep/65 tracking-wide">
                        {activeTense.formula}
                      </code>
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-indigoDeep leading-[1.08]">
                      {activeTense.name}
                    </h1>

                    <p className="text-base sm:text-lg text-indigoDeep/65 max-w-xl leading-relaxed">
                      {activeTense.shortDescription[language]}
                    </p>
                  </div>

                  <div className="hidden sm:block pt-2">
                    <MozhiMascot mood="excited" size="md" accentColor={theme.color} />
                  </div>
                </div>

                {/* Live Animated Ribbon Timeline */}
                <div className="py-1">
                  <StageTimeline tense={activeTense} />
                </div>

                {/* Open Typography Example (Left Accent Hairline — NO Box!) */}
                {sampleSentence && (
                  <div
                    className="pl-5 border-l-[3px] space-y-1.5 max-w-xl"
                    style={{ borderColor: theme.color }}
                  >
                    <p
                      className={
                        isTanglish
                          ? 'font-display text-lg font-bold text-indigoDeep'
                          : 'font-tamil text-lg font-semibold text-indigoDeep'
                      }
                    >
                      {isTanglish ? sampleSentence.tanglish : sampleSentence.tamil}
                    </p>
                    <p className="text-sm sm:text-base font-medium text-indigoDeep/55 italic">
                      → “{sampleSentence.englishRef}”
                    </p>
                  </div>
                )}

                {/* Launch CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 pt-2">
                  <motion.button
                    data-tour="start-practice"
                    type="button"
                    onClick={() => setPendingTense(activeTense)}
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-display text-base font-bold text-white transition-colors ${theme.btn}`}
                  >
                    <span>{isTanglish ? 'Start Practice' : 'Start Practice'}</span>
                    <ArrowRight className="h-5 w-5" />
                  </motion.button>

                  <span className="text-xs font-semibold text-indigoDeep/40 uppercase tracking-widest">
                    10 {isTanglish ? 'sentences' : 'sentences'} · AI feedback
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Level Picker Modal — Shown right after clicking Start Practice */}
      <AnimatePresence>
        {pendingTense && (
          <motion.div
            key="level-picker-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setPendingTense(null)}
            className="fixed inset-0 z-50 bg-indigoDeep/40 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="level-picker-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[2rem] bg-white border border-indigo-100 shadow-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className={`font-display text-[11px] font-extrabold uppercase tracking-[0.18em] ${TIME_META[pendingTense.category].text}`}>
                    {pendingTense.name}
                  </span>
                  <h2 id="level-picker-title" className="font-display text-2xl font-extrabold text-indigoDeep">
                    {isTanglish ? 'Level Select Pannunga' : 'Choose Your Level'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingTense(null)}
                  aria-label="Close level picker"
                  className="h-9 w-9 rounded-full grid place-items-center text-indigoDeep/50 hover:text-indigoDeep hover:bg-surfaceLav transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {levelOptions.map((opt) => {
                  const Icon = opt.icon;
                  const count = getSentencesForTense(pendingTense.id, opt.id).length;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        const target = pendingTense;
                        setPendingTense(null);
                        onSelectTense(target, opt.id);
                      }}
                      className={`group w-full flex items-center justify-between gap-3 p-4 rounded-2xl border-2 border-indigo-100/90 bg-white text-left transition-all ${opt.ring}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`h-11 w-11 rounded-2xl grid place-items-center shrink-0 ${opt.accent}`}>
                          <Icon className="h-5 w-5" strokeWidth={2.3} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-base font-extrabold text-indigoDeep">
                            {opt.label}
                          </div>
                          <p className="text-xs text-indigoDeep/60 truncate">
                            {opt.desc[language]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold text-indigoDeep/45 tabular-nums">
                          {count} Qs
                        </span>
                        <ArrowRight className="h-4 w-4 text-indigoDeep/35 group-hover:text-indigoDeep group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
