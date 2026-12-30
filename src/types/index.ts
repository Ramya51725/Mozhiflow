export type Language = 'english' | 'tanglish';

export type TenseCategory = 'present' | 'past' | 'future';

export type TenseId =
  | 'simple-present'
  | 'present-continuous'
  | 'present-perfect'
  | 'present-perfect-continuous'
  | 'simple-past'
  | 'past-continuous'
  | 'past-perfect'
  | 'past-perfect-continuous'
  | 'simple-future'
  | 'future-continuous'
  | 'future-perfect'
  | 'future-perfect-continuous';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type TenseAspect = 'simple' | 'continuous' | 'perfect' | 'perfect-continuous';

export interface TenseMeta {
  id: TenseId;
  number: string;
  category: TenseCategory;
  aspect: TenseAspect;
  name: string;
  formula: string;
  example: string;
  shortDescription: {
    english: string;
    tanglish: string;
  };
  icon: string;
}

export interface PracticeSentence {
  id: string;
  tenseId: TenseId;
  tamil: string;
  tanglish: string;
  englishRef: string;
  difficulty: Difficulty;
}

export interface EvaluationResult {
  is_correct: boolean;
  score: number;
  submitted_answer: string;
  correct_answer: string;
  mistake_type: string;
  explanation: string;
  tense_feedback: string;
  encouragement: string;
}

export type Screen = 'home' | 'tenses' | 'practice';
