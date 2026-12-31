import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Gamepad2, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { CelebrationBurst } from './CelebrationBurst';
import { MozhiMascot } from './MozhiMascot';
import { getFillBlanks } from '../data/fillBlanks';
import type { Difficulty, Language, TenseMeta } from '../types';

interface FillBlanksGameProps {
  tense: TenseMeta;
  difficulty: Difficulty;
  language: Language;
  translationCount: number;
  translationCorrect: number;
  onPlayAgain: () => void;
  onBackToTenses: () => void;
  onNextLevel?: () => void;
  nextLevelLabel?: string;
  onActivity?: () => void;
}

export function FillBlanksGame({
  tense,
  difficulty,
  language,
  translationCount,
  translationCorrect,
  onPlayAgain,
  onBackToTenses,
  onNextLevel,
  nextLevelLabel,
  onActivity
}: FillBlanksGameProps) {
  const isTanglish = language === 'tanglish';
  const items = useMemo(() => getFillBlanks(tense.id, difficulty), [tense.id, difficulty]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [gameScore, setGameScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = items[idx];
  const isRight = selected !== null && selected === current.answer;
  const levelLabel = difficulty === 'easy' ? 'Basic' : difficulty === 'medium' ? 'Medium' : 'Hard';

  const handlePick = (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    if (opt === current.answer) setGameScore((s) => s + 1);
    onActivity?.();
  };

  const handleNext = () => {
    if (idx + 1 < items.length) {
      setIdx((n) => n + 1);
      setSelected(null);
    } else {
      setDone(true);
    }
  };

  if (done) {
    return (
      <motion.section
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative rounded-[2rem] bg-white border border-indigo-100 shadow-card p-6 sm:p-10 text-center space-y-6 overflow-hidden"
      >
        <CelebrationBurst />

        <div className="flex justify-center">
          <MozhiMascot mood="happy" size="lg" accentColor="#10B981" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Trophy className="h-3.5 w-3.5" />
            {tense.name} · {levelLabel} Complete!
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-indigoDeep">
            {isTanglish ? 'Semma Mass! Mudichiteenga!' : 'Awesome Round Completed!'}
          </h2>
          <p className="text-sm text-indigoDeep/65">
            {isTanglish
              ? 'Neenga translation + Fill-in-the-Blanks game rendayum super-ah complete panniteenga!'
              : 'You finished both the translation round and the bonus Fill-in-the-Blanks game!'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="rounded-2xl bg-violet-50 border border-violet-200/80 p-4">
            <div className="font-display text-2xl font-extrabold text-violetBrand">
              {translationCorrect}/{translationCount}
            </div>
            <div className="text-xs font-semibold text-indigoDeep/60 mt-0.5">
              Translations
            </div>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-4">
            <div className="font-display text-2xl font-extrabold text-emerald-700">
              {gameScore}/{items.length}
            </div>
            <div className="text-xs font-semibold text-indigoDeep/60 mt-0.5">
              Fill in Blanks
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {onNextLevel && nextLevelLabel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-display text-sm font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-glow hover:brightness-110 transition-all"
            >
              <span>{nextLevelLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-display text-sm font-bold bg-surfaceLav border border-indigo-100 text-indigoDeep hover:bg-indigo-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onBackToTenses}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-display text-sm font-semibold text-indigoDeep/65 hover:text-indigoDeep transition-colors"
          >
            Back to Tenses
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-[2rem] bg-white border border-indigo-100 shadow-card p-5 sm:p-8 space-y-6 overflow-hidden"
    >
      {selected !== null && isRight && <CelebrationBurst key={current.id} />}

      {/* Mini Game Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 border border-violet-200 text-violetBrand text-xs font-extrabold uppercase tracking-wider">
          <Gamepad2 className="h-3.5 w-3.5" />
          <span>Bonus Game · Fill in the Blank</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-indigoDeep/60">
          <span className="px-2.5 py-1 rounded-full bg-surfaceLav border border-indigo-100">{levelLabel}</span>
          <span>
            {idx + 1}/{items.length}
          </span>
        </div>
      </div>

      {/* Mascot Prompt */}
      <div className="flex items-center justify-center gap-3">
        <MozhiMascot mood={selected === null ? 'excited' : isRight ? 'happy' : 'oops'} size="sm" />
        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-surfaceLav border border-indigo-100 text-indigoDeep/70">
          {selected === null
            ? isTanglish
              ? 'Correct word-a tap pannunga!'
              : 'Tap the right word to fill the blank!'
            : isRight
              ? isTanglish
                ? 'Semma! Exact match!'
                : 'Spot on!'
              : isTanglish
                ? 'Paravailla, adha paakkalaam!'
                : 'Nice try! Check the tip.'}
        </span>
      </div>

      {/* Sentence with Glowing Blank */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
          className="space-y-5"
        >
          <div className="rounded-3xl bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/60 border border-indigo-100 px-4 py-6 sm:px-8 sm:py-7 text-center space-y-2.5 overflow-hidden">
            <p className="text-[11px] font-bold uppercase tracking-widest text-violetBrand/80 break-words">
              {current.clue[language]}
            </p>
            <p className="font-display text-lg sm:text-2xl font-bold text-indigoDeep leading-relaxed break-words [overflow-wrap:anywhere]">
              {current.before}{' '}
              <span
                className={`inline-block max-w-full min-w-[96px] px-3 py-0.5 mx-1 rounded-xl border-b-4 break-words transition-colors ${
                  selected === null
                    ? 'bg-violet-50 border-violetBrand text-violetBrand'
                    : isRight
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                      : 'bg-amber-100 border-amber-500 text-amber-900'
                }`}
              >
                {selected ?? '______'}
              </span>{' '}
              {current.after}
            </p>
          </div>

          {/* 4 Interactive Word Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            {current.options.map((opt) => {
              const isPicked = selected === opt;
              const isAnswer = opt === current.answer;
              let cls = 'bg-white border-indigo-100 text-indigoDeep hover:border-violetBrand hover:bg-violet-50/50';
              if (selected !== null) {
                if (isAnswer) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm';
                else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                else cls = 'bg-surfaceLav/60 border-indigo-50 text-indigoDeep/40';
              }

              return (
                <motion.button
                  key={opt}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handlePick(opt)}
                  whileHover={selected === null ? { scale: 1.02 } : undefined}
                  whileTap={selected === null ? { scale: 0.97 } : undefined}
                  className={`min-w-0 flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border-2 font-display text-sm sm:text-base font-bold text-center break-words [overflow-wrap:anywhere] transition-all disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isAnswer && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                  {selected !== null && isPicked && !isAnswer && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </motion.button>
              );
            })}
          </div>

          {/* Feedback Strip + Next Button */}
          {selected !== null && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isRight
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50/90 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-2 text-sm min-w-0 flex-1">
                <Sparkles className={`h-4 w-4 shrink-0 mt-0.5 ${isRight ? 'text-emerald-600' : 'text-amber-600'}`} />
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  {isRight
                    ? isTanglish
                      ? 'Correct! Super!'
                      : 'Correct! Nice grammar.'
                    : current.tip[language]}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl font-display text-sm font-bold text-white bg-indigoDeep hover:bg-indigoMid shrink-0"
              >
                <span>{idx + 1 < items.length ? 'Next Blank' : 'See Result'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
