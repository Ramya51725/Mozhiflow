import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, Sparkles, Sprout, X, Zap } from 'lucide-react';
import { CelebrationBurst } from './CelebrationBurst';
import { MozhiMascot, type MascotMood } from './MozhiMascot';
import type { Language } from '../types';

export const TOUR_STORAGE_KEY = 'mozhiflow_tour_seen_v1';

interface WelcomeTourProps {
  isOpen: boolean;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onClose: () => void;
}

interface TourStep {
  id: string;
  mood: MascotMood;
  accent: string;
  title: { english: string; tanglish: string };
  body: { english: string; tanglish: string };
  visual: 'welcome' | 'language' | 'tenses' | 'levels' | 'feedback';
}

const STEPS: TourStep[] = [
  {
    id: 'welcome',
    mood: 'excited',
    accent: '#7C3AED',
    title: {
      english: 'Welcome to MozhiFlow!',
      tanglish: 'MozhiFlow-ku Vanakkam!'
    },
    body: {
      english: 'Think in Tamil, speak in English. Take a 20-second tour to see how easy it is to practice!',
      tanglish: 'Tamil-la yosichu English-la pesalaam. 20 seconds-la indha app eppadi work aagudhu-nu paarkkalaam!'
    },
    visual: 'welcome'
  },
  {
    id: 'language',
    mood: 'idle',
    accent: '#312E81',
    title: {
      english: 'English ↔ Tanglish Anytime',
      tanglish: 'English ↔ Tanglish Eppovum Maathalaam'
    },
    body: {
      english: 'Toggle the language at the top to switch sentence prompts and AI grammar explanations immediately.',
      tanglish: 'Mela irukra toggle click panni prompt & AI explanation-a udane English alladhu Tanglish-ku maathalaam.'
    },
    visual: 'language'
  },
  {
    id: 'tenses',
    mood: 'thinking',
    accent: '#10B981',
    title: {
      english: 'Explore All 12 Tenses',
      tanglish: '12 Tenses-ai Easy-ah Select Pannunga'
    },
    body: {
      english: 'Switch between Past, Present, and Future. Click any tense to preview its timeline & example — then press Start Practice.',
      tanglish: 'Past, Present, Future choose pannunga. Endha tense click pannaalum timeline & example kaatum — aprom Start Practice click pannunga.'
    },
    visual: 'tenses'
  },
  {
    id: 'levels',
    mood: 'excited',
    accent: '#7C3AED',
    title: {
      english: 'Pick Basic, Medium or Hard',
      tanglish: 'Basic, Medium, Hard Level Choose Pannunga'
    },
    body: {
      english: 'When you hit Start Practice, choose your comfort level. You can switch levels anytime during practice!',
      tanglish: 'Start Practice click panna udane unga level choose pannalaam. Practice nadakkumbodhum maathikkalaam!'
    },
    visual: 'levels'
  },
  {
    id: 'feedback',
    mood: 'happy',
    accent: '#10B981',
    title: {
      english: 'Fast, Friendly AI Feedback',
      tanglish: 'Fast & Simple AI Feedback'
    },
    body: {
      english: 'Get a clean celebration when you are right — and a short fix + where-to-use tip only when you make a mistake.',
      tanglish: 'Correct-ah sonna clean celebration! Thappa sonna mattum short fix + enga use pannanum-nu simple Tanglish-la sollum.'
    },
    visual: 'feedback'
  }
];

function StepPreviewVisual({ visual, language }: { visual: TourStep['visual']; language: Language }) {
  const isTanglish = language === 'tanglish';

  if (visual === 'welcome') {
    return (
      <div className="flex items-center justify-center gap-3 py-3">
        <motion.span
          initial={{ x: -12, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="font-tamil text-sm font-semibold px-3.5 py-2 rounded-2xl bg-violet-50 text-violetBrand border border-violet-200/80"
        >
          தமிழ்
        </motion.span>
        <motion.span
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="text-indigoDeep/40 font-bold"
        >
          →
        </motion.span>
        <motion.span
          initial={{ x: 12, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="font-display text-sm font-bold px-3.5 py-2 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/80"
        >
          English
        </motion.span>
      </div>
    );
  }

  if (visual === 'language') {
    return (
      <div className="flex flex-col items-center gap-2.5 py-2">
        <div className="inline-flex items-center p-1 rounded-2xl bg-surfaceLav border border-indigo-100">
          {['English', 'Tanglish'].map((label, i) => (
            <motion.span
              key={label}
              animate={{
                backgroundColor: i === (isTanglish ? 1 : 0) ? '#312E81' : 'transparent',
                color: i === (isTanglish ? 1 : 0) ? '#FFFFFF' : '#4338CA'
              }}
              className="px-4 py-1.5 rounded-xl text-xs font-bold"
            >
              {label}
            </motion.span>
          ))}
        </div>
        <span className="text-[11px] font-medium text-indigoDeep/55">
          {isTanglish ? '“Naan thinamum pallikku selgiren.”' : '“நான் தினமும் பள்ளிக்குச் செல்கிறேன்.”'}
        </span>
      </div>
    );
  }

  if (visual === 'tenses') {
    return (
      <div className="flex items-center justify-center gap-2 py-3">
        {[
          { label: 'PAST', cls: 'bg-violet-100 text-violetBrand' },
          { label: 'PRESENT', cls: 'bg-emerald-100 text-emerald-700' },
          { label: 'FUTURE', cls: 'bg-indigo-100 text-indigoMid' }
        ].map((item, i) => (
          <motion.span
            key={item.label}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.25 }}
            className={`text-[11px] font-extrabold tracking-wider px-3 py-1.5 rounded-full ${item.cls}`}
          >
            {item.label}
          </motion.span>
        ))}
      </div>
    );
  }

  if (visual === 'levels') {
    return (
      <div className="flex items-center justify-center gap-2 py-3 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Sprout className="h-3.5 w-3.5" /> Basic
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-violet-50 text-violetBrand border border-violet-200">
          <Zap className="h-3.5 w-3.5" /> Medium
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigoMid border border-indigo-200">
          <Flame className="h-3.5 w-3.5" /> Hard
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-2">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        <span>100/100</span>
      </div>
      <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{isTanglish ? 'Short fix!' : 'Short tip!'}</span>
      </div>
    </div>
  );
}

export function WelcomeTour({ isOpen, language, onLanguageChange, onClose }: WelcomeTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;
  const isTanglish = language === 'tanglish';

  useEffect(() => {
    if (isOpen) setStepIdx(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && stepIdx < STEPS.length - 1) setStepIdx((s) => s + 1);
      if (e.key === 'ArrowLeft' && stepIdx > 0) setStepIdx((s) => s - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, stepIdx, onClose]);

  const handleNext = () => {
    if (isLast) onClose();
    else setStepIdx((s) => s + 1);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="welcome-tour-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-indigoDeep/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-step-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[2rem] bg-white border border-indigo-100 shadow-2xl p-6 sm:p-7 overflow-hidden"
          >
            {/* Subtle celebration burst on final step */}
            {isLast && <CelebrationBurst />}

            {/* Top Bar: Step counter + quick language switch + close */}
            <div className="flex items-center justify-between gap-2 mb-5">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-violetBrand bg-violet-50 px-2.5 py-1 rounded-full">
                {stepIdx + 1} / {STEPS.length}
              </span>

              <div className="flex items-center gap-2">
                <div className="inline-flex p-0.5 rounded-xl bg-surfaceLav border border-indigo-100">
                  {(['english', 'tanglish'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onLanguageChange(lang)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        language === lang
                          ? 'bg-indigoDeep text-white'
                          : 'text-indigoDeep/55 hover:text-indigoDeep'
                      }`}
                    >
                      {lang === 'english' ? 'EN' : 'Tanglish'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Skip tour"
                  className="h-8 w-8 rounded-full grid place-items-center text-indigoDeep/45 hover:text-indigoDeep hover:bg-surfaceLav transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Animated Step Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${step.id}-${language}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="text-center space-y-3"
              >
                <div className="flex justify-center">
                  <MozhiMascot mood={step.mood} size="lg" accentColor={step.accent} />
                </div>

                <h2 id="tour-step-title" className="font-display text-2xl font-extrabold text-indigoDeep leading-tight">
                  {step.title[language]}
                </h2>

                <p className="text-sm text-indigoDeep/68 leading-relaxed px-1">
                  {step.body[language]}
                </p>

                <StepPreviewVisual visual={step.visual} language={language} />
              </motion.div>
            </AnimatePresence>

            {/* Progress Dots */}
            <div className="flex items-center justify-center gap-1.5 my-5">
              {STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to step ${i + 1}`}
                  onClick={() => setStepIdx(i)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    i === stepIdx ? 'w-6 bg-violetBrand' : 'w-2 bg-indigo-200 hover:bg-indigo-300'
                  }`}
                />
              ))}
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between gap-3">
              {isFirst ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-indigoDeep/45 hover:text-indigoDeep px-2 py-2 transition-colors"
                >
                  {isTanglish ? 'Skip pannu' : 'Skip tour'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStepIdx((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigoDeep/65 hover:text-indigoDeep px-3 py-2 rounded-xl hover:bg-surfaceLav transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              )}

              <motion.button
                type="button"
                onClick={handleNext}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-display text-sm font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-glow"
              >
                <span>{isLast ? (isTanglish ? 'Start Pannalam!' : "Let's Start!") : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
