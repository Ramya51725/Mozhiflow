import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { AnswerInput } from '../components/AnswerInput';
import { CelebrationBurst } from '../components/CelebrationBurst';
import { EvaluationFeedback } from '../components/EvaluationFeedback';
import { FillBlanksGame } from '../components/FillBlanksGame';
import { LanguageSelector } from '../components/LanguageSelector';
import { MozhiFlowLogo } from '../components/MozhiFlowLogo';
import { MozhiMascot, type MascotMood } from '../components/MozhiMascot';
import { ProgressIndicator } from '../components/ProgressIndicator';
import { StreakBadge } from '../components/StreakBadge';
import { TamilSentenceCard } from '../components/TamilSentenceCard';
import { getSentencesForTense } from '../data/sentences';
import { evaluateSentence } from '../services/evaluationApi';
import { buildUniqueDeck, markQuestionSeen } from '../services/questionHistory';
import type { AuthUser, Difficulty, EvaluationResult, Language, PracticeSentence, TenseMeta, UserStreak } from '../types';

interface PracticePageProps {
  tense: TenseMeta;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onBackToTenses: () => void;
  onGoHome: () => void;
  onActivity: () => void;
  user: AuthUser | null;
  streak: UserStreak | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
}

const LEVEL_TABS: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Basic' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' }
];

const ROUND_SIZE = 4;

export function PracticePage({
  tense,
  difficulty,
  onDifficultyChange,
  language,
  onLanguageChange,
  onBackToTenses,
  onGoHome,
  onActivity,
  user,
  streak,
  onOpenLogin,
  onOpenSignup,
  onOpenLeaderboard,
  onLogout
}: PracticePageProps) {
  const userKey = user ? String(user.user_id) : 'guest';
  const lastSeenIdRef = useRef<string | null>(null);

  // Strictly unique deck: serves UNSEEN questions across rounds & page reloads!
  const [deckState, setDeckState] = useState<{ deck: PracticeSentence[]; startedFreshCycle: boolean }>(() =>
    buildUniqueDeck(getSentencesForTense(tense.id, difficulty), userKey, tense.id, difficulty, ROUND_SIZE)
  );
  const deck = deckState.deck;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [translationCorrect, setTranslationCorrect] = useState(0);
  const [showBonusGame, setShowBonusGame] = useState(false);

  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [evalCache, setEvalCache] = useState<Partial<Record<Language, EvaluationResult>>>({});
  const [isUpdatingLanguage, setIsUpdatingLanguage] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const switchReqIdRef = useRef(0);

  const currentSentence = deck[currentIndex] ?? deck[0];
  const totalInDeck = deck.length;
  const isLastQuestion = currentIndex + 1 >= totalInDeck;

  // Immediately switch Fix / Enga use pannanum / encouragement when user toggles English ↔ Tanglish
  useEffect(() => {
    if (!evaluation || evaluation.is_correct || showBonusGame) return;
    const cached = evalCache[language];
    if (cached) {
      setEvaluation(cached);
      return;
    }

    const reqId = ++switchReqIdRef.current;
    let cancelled = false;
    setIsUpdatingLanguage(true);

    evaluateSentence({
      sentence: currentSentence,
      tense,
      userAnswer: evaluation.submitted_answer,
      explanationLanguage: language
    })
      .then((updated) => {
        if (cancelled || reqId !== switchReqIdRef.current) return;
        setEvalCache((prev) => ({ ...prev, [language]: updated }));
        setEvaluation(updated);
      })
      .catch(() => {
        // Keep existing feedback visible if live language refresh fails
      })
      .finally(() => {
        if (!cancelled && reqId === switchReqIdRef.current) {
          setIsUpdatingLanguage(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleSubmit = async () => {
    const trimmed = answer.trim();
    if (isSubmitting || evaluation || !currentSentence) return;
    if (trimmed.length < 2) {
      setErrorMessage(
        language === 'tanglish'
          ? 'Submit pannuradhukku munnaadi unga English sentence type pannunga.'
          : 'Please type your English translation before submitting.'
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await evaluateSentence({
        sentence: currentSentence,
        tense,
        userAnswer: trimmed,
        explanationLanguage: language
      });
      setEvalCache({ [language]: result });
      setEvaluation(result);
      markQuestionSeen(userKey, tense.id, difficulty, currentSentence.id);
      lastSeenIdRef.current = currentSentence.id;
      if (result.is_correct) setTranslationCorrect((c) => c + 1);
      onActivity();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Something went wrong while checking your answer. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    switchReqIdRef.current += 1;
    if (isLastQuestion) {
      setShowBonusGame(true);
      setIsUpdatingLanguage(false);
      setErrorMessage(null);
      window.scrollTo(0, 0);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setAnswer('');
    setEvaluation(null);
    setEvalCache({});
    setIsUpdatingLanguage(false);
    setErrorMessage(null);
  };

  const handlePlayAgain = () => {
    switchReqIdRef.current += 1;
    setDeckState(
      buildUniqueDeck(
        getSentencesForTense(tense.id, difficulty),
        userKey,
        tense.id,
        difficulty,
        ROUND_SIZE,
        lastSeenIdRef.current
      )
    );
    setCurrentIndex(0);
    setTranslationCorrect(0);
    setShowBonusGame(false);
    setAnswer('');
    setEvaluation(null);
    setEvalCache({});
    setIsUpdatingLanguage(false);
    setErrorMessage(null);
    window.scrollTo(0, 0);
  };

  const nextDifficulty: Difficulty | undefined =
    difficulty === 'easy' ? 'medium' : difficulty === 'medium' ? 'hard' : undefined;
  const nextLevelLabel =
    nextDifficulty === 'medium' ? 'Next: Medium →' : nextDifficulty === 'hard' ? 'Next: Hard →' : undefined;

  const mascotMood: MascotMood = isSubmitting || isUpdatingLanguage
    ? 'thinking'
    : evaluation
      ? evaluation.is_correct
        ? 'happy'
        : 'oops'
      : 'idle';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal Focused Header */}
      <header className="sticky top-0 z-20 bg-surfaceLav/85 backdrop-blur-md border-b border-indigo-100/70">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 h-14 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          <MozhiFlowLogo onClick={onGoHome} size="sm" />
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
        </div>
      </header>

      {/* Distraction-Free Centered Practice Column */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-8 py-5 sm:py-12 space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToTenses}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigoDeep/65 hover:text-indigoDeep transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Tenses</span>
          </button>

          {/* Quick Level Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-indigo-100 shadow-sm">
            {LEVEL_TABS.map((lvl) => {
              const active = difficulty === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    if (lvl.id !== difficulty) onDifficultyChange(lvl.id);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    active
                      ? lvl.id === 'easy'
                        ? 'bg-emerald-600 text-white'
                        : lvl.id === 'medium'
                          ? 'bg-violetBrand text-white'
                          : 'bg-indigoDeep text-white'
                      : 'text-indigoDeep/55 hover:text-indigoDeep'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>

          <ProgressIndicator
            questionNumber={showBonusGame ? totalInDeck : currentIndex + 1}
            totalInTense={totalInDeck}
            language={language}
            labelOverride={showBonusGame ? (language === 'tanglish' ? 'Bonus Game' : 'Bonus Game') : undefined}
          />
        </div>

        {showBonusGame ? (
          <FillBlanksGame
            tense={tense}
            difficulty={difficulty}
            language={language}
            translationCount={totalInDeck}
            translationCorrect={translationCorrect}
            onPlayAgain={handlePlayAgain}
            onBackToTenses={onBackToTenses}
            onNextLevel={nextDifficulty ? () => onDifficultyChange(nextDifficulty) : undefined}
            nextLevelLabel={nextLevelLabel}
            onActivity={onActivity}
          />
        ) : (
          <>
            {/* Focused Practice Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="relative rounded-3xl sm:rounded-[2rem] bg-white border border-indigo-100/90 shadow-card p-4 sm:p-8 space-y-5 sm:space-y-6"
            >
              {/* Floating Confetti Burst on Correct Answer */}
              {evaluation?.is_correct && <CelebrationBurst key={currentSentence.id} />}

              {/* Live Reactive Cartoon Buddy */}
              <div className="flex items-center justify-center gap-3 -mt-2 -mb-2">
                <MozhiMascot mood={mascotMood} size="sm" />
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-surfaceLav border border-indigo-100 text-indigoDeep/70">
                  {mascotMood === 'thinking'
                    ? language === 'tanglish' ? 'Hmm, check pandren…' : 'Checking your answer…'
                    : mascotMood === 'happy'
                      ? language === 'tanglish' ? 'Semma! Mass!' : 'Woohoo! Nailed it!'
                      : mascotMood === 'oops'
                        ? language === 'tanglish' ? 'Paravailla, paakkalam!' : 'Almost! Look below!'
                        : language === 'tanglish' ? 'Try pannunga!' : 'You got this!'}
                </span>
              </div>

              <TamilSentenceCard
                sentence={currentSentence}
                language={language}
                tenseName={tense.name}
              />

              <div className="text-center text-xs font-medium text-indigoDeep/50">
                <code className="px-2.5 py-1 rounded-lg bg-surfaceLav text-violetBrand font-semibold">
                  {tense.formula}
                </code>
              </div>

              <AnswerInput
                value={answer}
                onChange={(val) => {
                  setAnswer(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                disabled={Boolean(evaluation)}
                language={language}
              />

              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </motion.div>

            {/* AI Evaluation Feedback */}
            {evaluation && (
              <EvaluationFeedback
                result={evaluation}
                language={language}
                onNext={handleNext}
                nextLabel={isLastQuestion ? (language === 'tanglish' ? 'Bonus Game!' : 'Bonus Game!') : 'Next Question'}
                isUpdatingLanguage={isUpdatingLanguage}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
