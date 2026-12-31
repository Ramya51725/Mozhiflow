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

export interface AuthUser {
  user_id: number;
  name: string;
  email: string;
  created_at: string | null;
}

export interface UserStreak {
  current_streak: number;
  longest_streak: number;
  total_practice_seconds: number;
  last_activity_date: string | null;
  active_today: boolean;
  updated_at: string | null;
}

export type LeaderboardSort = 'streak' | 'time';

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  name: string;
  current_streak: number;
  longest_streak: number;
  total_practice_seconds: number;
  last_activity_date: string | null;
  active_today: boolean;
  is_you: boolean;
}

export interface LeaderboardResponse {
  sort: LeaderboardSort;
  total_learners: number;
  entries: LeaderboardEntry[];
  my_entry: LeaderboardEntry | null;
}
