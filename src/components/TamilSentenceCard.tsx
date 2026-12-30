import { motion } from 'framer-motion';
import type { Language, PracticeSentence } from '../types';

interface TamilSentenceCardProps {
  sentence: PracticeSentence;
  language: Language;
  tenseName: string;
}

const DIFFICULTY_STYLES: Record<PracticeSentence['difficulty'], { label: string; cls: string }> = {
  easy: { label: 'Easy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  medium: { label: 'Medium', cls: 'bg-violet-50 text-violet-700 border-violet-200' },
  hard: { label: 'Challenge', cls: 'bg-indigo-50 text-indigoMid border-indigo-200' }
};

export function TamilSentenceCard({ sentence, language, tenseName }: TamilSentenceCardProps) {
  const diff = DIFFICULTY_STYLES[sentence.difficulty];
  const isTanglish = language === 'tanglish';

  return (
    <motion.div
      key={sentence.id + language}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/70 border border-indigo-100/90 px-6 py-8 sm:px-10 sm:py-10 text-center"
    >
      <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-violetSoft/20 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-emerald-200/30 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-center flex-wrap gap-2 mb-5">
        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigoDeep text-white">
          {tenseName}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${diff.cls}`}>
          {diff.label}
        </span>
      </div>

      <p className="relative z-10 text-xs font-semibold uppercase tracking-[0.14em] text-violetBrand/80 mb-3">
        {isTanglish
          ? 'Indha sentence-a English-la translate pannunga'
          : 'Translate this Tamil sentence into English'}
      </p>

      {isTanglish ? (
        <>
          <h2 className="relative z-10 font-display text-2xl sm:text-3xl font-bold text-indigoDeep leading-snug tracking-tight">
            {sentence.tanglish}
          </h2>
          <p className="relative z-10 font-tamil text-sm sm:text-base text-indigoDeep/55 mt-3">
            {sentence.tamil}
          </p>
        </>
      ) : (
        <h2 className="relative z-10 font-tamil text-2xl sm:text-3xl md:text-[2rem] font-semibold text-indigoDeep leading-relaxed">
          {sentence.tamil}
        </h2>
      )}
    </motion.div>
  );
}
