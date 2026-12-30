import type { EvaluationResult, Language, PracticeSentence, TenseMeta } from '../types';

export interface EvaluateRequestPayload {
  sentence: PracticeSentence;
  tense: TenseMeta;
  userAnswer: string;
  explanationLanguage: Language;
}

export async function evaluateSentence(payload: EvaluateRequestPayload): Promise<EvaluationResult> {
  let response: Response;
  try {
    response = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tamilSentence: payload.sentence.tamil,
        tanglishSentence: payload.sentence.tanglish,
        englishReference: payload.sentence.englishRef,
        tenseName: payload.tense.name,
        userAnswer: payload.userAnswer.trim(),
        explanationLanguage: payload.explanationLanguage
      })
    });
  } catch {
    throw new Error('Could not connect to the evaluation server. Please make sure the MozhiFlow backend is running.');
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = typeof data?.message === 'string'
      ? data.message
      : `Evaluation failed (${response.status}). Please try again.`;
    throw new Error(message);
  }

  // Safely parse & validate fields returned from the backend
  const isCorrect = Boolean(data?.is_correct);
  const rawScore = Number(data?.score);
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : isCorrect ? 100 : 40;

  return {
    is_correct: isCorrect,
    score,
    submitted_answer: typeof data?.submitted_answer === 'string' ? data.submitted_answer : payload.userAnswer.trim(),
    correct_answer: typeof data?.correct_answer === 'string' ? data.correct_answer : payload.sentence.englishRef,
    mistake_type: typeof data?.mistake_type === 'string' ? data.mistake_type : isCorrect ? 'None' : 'Grammar Mistake',
    explanation: typeof data?.explanation === 'string' ? data.explanation : '',
    tense_feedback: typeof data?.tense_feedback === 'string' ? data.tense_feedback : '',
    encouragement: typeof data?.encouragement === 'string' ? data.encouragement : 'Keep practicing — you are doing great!'
  };
}
