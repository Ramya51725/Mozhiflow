import { Loader2, Send } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import type { Language } from '../types';

interface AnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  disabled: boolean;
  language: Language;
}

export function AnswerInput({ value, onChange, onSubmit, isSubmitting, disabled, language }: AnswerInputProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !disabled && !isSubmitting && value.trim().length >= 2) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="english-answer" className="text-sm font-semibold text-indigoDeep">
            {language === 'tanglish' ? 'Unga English Answer' : 'Your English Translation'}
          </label>
          <span className="text-xs text-indigoDeep/45 hidden sm:inline">
            Ctrl + Enter to submit
          </span>
        </div>

        <textarea
          id="english-answer"
          rows={3}
          maxLength={400}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSubmitting}
          placeholder={
            language === 'tanglish'
              ? 'Inga unga English sentence type pannunga…'
              : 'Type your English sentence here…'
          }
          className="w-full rounded-2xl border-2 border-indigo-100 bg-white px-5 py-4 text-base sm:text-lg text-indigoDeep placeholder:text-indigoDeep/35 shadow-sm transition-all duration-200 resize-none focus:outline-none focus:border-violetBrand focus:ring-4 focus:ring-violetBrand/15 disabled:bg-surfaceLav/70 disabled:text-indigoDeep/70"
        />
      </div>

      {!disabled && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || value.trim().length < 2}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-display font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-glow hover:brightness-110 active:scale-[0.985] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{language === 'tanglish' ? 'Check pannudhu…' : 'Evaluating…'}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>{language === 'tanglish' ? 'Submit Answer' : 'Submit Answer'}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
