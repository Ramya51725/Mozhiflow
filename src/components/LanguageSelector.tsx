import { useId } from 'react';
import { motion } from 'framer-motion';
import type { Language } from '../types';

interface LanguageSelectorProps {
  language: Language;
  onChange: (lang: Language) => void;
  size?: 'sm' | 'md';
}

const OPTIONS: { id: Language; label: string; hint: string }[] = [
  { id: 'english', label: 'English', hint: 'Tamil + English tips' },
  { id: 'tanglish', label: 'Tanglish', hint: 'Tanglish prompts & tips' }
];

export function LanguageSelector({ language, onChange, size = 'md' }: LanguageSelectorProps) {
  const pad = size === 'sm' ? 'px-3.5 py-1.5 text-xs' : 'px-5 py-2.5 text-sm';
  const pillId = useId();

  return (
    <div
      role="radiogroup"
      aria-label="Select explanation language"
      className="inline-flex items-center p-1 rounded-2xl bg-white/90 border border-indigo-100 shadow-soft backdrop-blur"
    >
      {OPTIONS.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`relative rounded-xl font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violetBrand ${pad} ${
              active ? 'text-white' : 'text-indigoDeep/70 hover:text-indigoDeep'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`lang-pill-${pillId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-sm"
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
