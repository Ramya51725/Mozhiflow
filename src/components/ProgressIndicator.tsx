import { motion } from 'framer-motion';

interface ProgressIndicatorProps {
  questionNumber: number;
  totalInTense: number;
  language: 'english' | 'tanglish';
  labelOverride?: string;
}

export function ProgressIndicator({
  questionNumber,
  totalInTense,
  language,
  labelOverride
}: ProgressIndicatorProps) {
  const safeCurrent = Math.min(questionNumber, totalInTense);
  const pct = totalInTense > 0 ? Math.min(100, Math.round((safeCurrent / totalInTense) * 100)) : 0;

  return (
    <div className="flex items-center gap-3 min-w-[160px]">
      <div className="text-xs font-bold text-indigoDeep/70 whitespace-nowrap">
        {labelOverride ?? (language === 'tanglish' ? `Kelvi ${safeCurrent}/${totalInTense}` : `Question ${safeCurrent}/${totalInTense}`)}
      </div>
      <div className="flex-1 h-2 rounded-full bg-indigo-100 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violetBrand to-mintAccent"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <span className="text-[11px] font-semibold text-indigoDeep/45 tabular-nums">
        {pct}%
      </span>
    </div>
  );
}
