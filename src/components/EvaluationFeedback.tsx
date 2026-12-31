import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import type { EvaluationResult, Language } from '../types';

interface EvaluationFeedbackProps {
  result: EvaluationResult;
  language: Language;
  onNext: () => void;
  nextLabel?: string;
  isUpdatingLanguage?: boolean;
}

export function EvaluationFeedback({
  result,
  language,
  onNext,
  nextLabel = 'Next Question',
  isUpdatingLanguage = false
}: EvaluationFeedbackProps) {
  const ok = result.is_correct;
  const isTanglish = language === 'tanglish';
  const hasWrongExplanation = !ok && Boolean(result.explanation || result.tense_feedback);

  const containerStyle = ok
    ? 'bg-emerald-50/90 border-emerald-200 shadow-[0_14px_38px_rgba(16,185,129,0.14)]'
    : 'bg-amber-50/90 border-amber-200 shadow-[0_14px_38px_rgba(245,158,11,0.14)]';

  const headerTitle = ok
    ? isTanglish
      ? 'Super! Correct sentence.'
      : 'Excellent! Your sentence is correct.'
    : isTanglish
      ? 'Nalla try! Sari panni paakkalam.'
      : "Good attempt! Let's fix it.";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`w-full min-w-0 overflow-hidden rounded-3xl border-2 p-4 sm:p-6 space-y-4 ${containerStyle}`}
      aria-live="polite"
    >
      {/* Status Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <motion.div
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            className={`h-11 w-11 shrink-0 rounded-2xl grid place-items-center text-white shadow-sm ${
              ok ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-amber-500 to-orange-500'
            }`}
          >
            {ok ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </motion.div>

          <div className="min-w-0 flex-1">
            <h3 className={`font-display text-base sm:text-lg font-extrabold leading-tight break-words [overflow-wrap:anywhere] ${ok ? 'text-emerald-900' : 'text-amber-950'}`}>
              {headerTitle}
            </h3>
            <p className={`text-sm mt-0.5 break-words [overflow-wrap:anywhere] ${ok ? 'text-emerald-800/80' : 'text-amber-900/75'}`}>
              {result.encouragement}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 max-w-full shrink-0">
          {!ok && result.mistake_type && result.mistake_type !== 'None' && (
            <span className="max-w-full text-xs font-bold px-3 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 break-words [overflow-wrap:anywhere]">
              {result.mistake_type}
            </span>
          )}
          <span
            className={`text-sm font-extrabold px-3 py-1 rounded-full border whitespace-nowrap ${
              ok ? 'bg-white text-emerald-700 border-emerald-200' : 'bg-white text-amber-800 border-amber-200'
            }`}
          >
            {result.score}/100
          </span>
        </div>
      </div>

      {/* Answer Display */}
      {ok ? (
        <div className="min-w-0 overflow-hidden rounded-2xl bg-white/90 border border-emerald-200/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-base font-bold text-emerald-950 break-words [overflow-wrap:anywhere]">
            “{result.correct_answer}”
          </p>
          <button
            type="button"
            onClick={onNext}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-display text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all shrink-0"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="min-w-0 overflow-hidden rounded-2xl bg-white/90 border border-black/5 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigoDeep/45 mb-1">
                {isTanglish ? 'Unga answer' : 'Your answer'}
              </div>
              <p className="text-sm sm:text-base font-semibold text-rose-700 break-words [overflow-wrap:anywhere]">
                {result.submitted_answer}
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                {isTanglish ? 'Correct sentence' : 'Correct sentence'}
              </div>
              <p className="text-sm sm:text-base font-bold text-emerald-900 break-words [overflow-wrap:anywhere]">
                {result.correct_answer}
              </p>
            </div>
          </div>

          {hasWrongExplanation && (
            <div className="relative min-w-0 overflow-hidden rounded-2xl bg-white/85 border border-black/5 p-4 space-y-2.5 text-sm text-indigoDeep/85 leading-relaxed">
              {isUpdatingLanguage && (
                <div className="absolute inset-0 z-10 rounded-2xl bg-white/75 backdrop-blur-[2px] flex items-center justify-center gap-2 text-xs font-semibold text-violetBrand">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isTanglish ? 'Tanglish-ku maathudhu…' : 'Switching to English…'}</span>
                </div>
              )}
              {result.explanation && (
                <div className="min-w-0 break-words [overflow-wrap:anywhere]">
                  <span className="font-bold text-violetBrand">
                    {isTanglish ? 'Sari pannanum: ' : 'Why: '}
                  </span>
                  <span>{result.explanation}</span>
                </div>
              )}
              {result.tense_feedback && (
                <div className="flex items-start gap-1.5 pt-2 border-t border-indigo-50 min-w-0">
                  <Sparkles className="h-4 w-4 text-indigoMid shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <span className="font-bold text-indigoMid">
                      {isTanglish ? 'Enga use pannanum: ' : 'When to use: '}
                    </span>
                    <span>{result.tense_feedback}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-display text-sm font-bold text-white bg-indigoDeep hover:bg-indigoMid shadow-soft active:scale-[0.985] transition-all"
            >
              <span>{nextLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </motion.section>
  );
}
