import { evaluateLocally } from './localEvaluator';
import type { EvaluationResult, Language, PracticeSentence, TenseMeta } from '../types';

export interface EvaluateRequestPayload {
  sentence: PracticeSentence;
  tense: TenseMeta;
  userAnswer: string;
  explanationLanguage: Language;
}

/**
 * Evaluates translations 100% locally in code (0ms instant, zero OpenRouter / API key required).
 */
export async function evaluateSentence(payload: EvaluateRequestPayload): Promise<EvaluationResult> {
  return evaluateLocally({
    sentence: payload.sentence,
    tense: payload.tense,
    userAnswer: payload.userAnswer,
    explanationLanguage: payload.explanationLanguage
  });
}
