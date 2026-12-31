import { useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { WelcomeTour } from './components/WelcomeTour';
import { HomePage } from './pages/HomePage';
import { PracticePage } from './pages/PracticePage';
import { TenseSelectPage } from './pages/TenseSelectPage';
import type { Difficulty, Language, Screen, TenseMeta } from './types';

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [language, setLanguage] = useState<Language>('english');
  const [selectedTense, setSelectedTense] = useState<TenseMeta | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [isTourOpen, setIsTourOpen] = useState(false);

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

  const handleGoHome = () => {
    setIsTourOpen(false);
    setScreen('home');
    window.scrollTo(0, 0);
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
              onStart={() => handleGoTenses(true)}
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
            />
          </motion.div>
        )}

        {/* Animated Spotlight Coachmark Tour (only inside app, with independent EN/தமிழ் voice!) */}
        <WelcomeTour
          isOpen={isTourOpen}
          onClose={handleCloseTour}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
