import type { Difficulty, PracticeSentence, TenseId } from '../types';

const STORAGE_PREFIX = 'mozhiflow_seen_q_v1_';

function storageKey(userKey: string): string {
  return `${STORAGE_PREFIX}${userKey}`;
}

function readSeenMap(userKey: string): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(storageKey(userKey));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function writeSeenMap(userKey: string, map: Record<string, string[]>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(userKey), JSON.stringify(map));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function bucketKey(tenseId: TenseId, difficulty: Difficulty): string {
  return `${tenseId}:${difficulty}`;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function markQuestionSeen(
  userKey: string,
  tenseId: TenseId,
  difficulty: Difficulty,
  sentenceId: string
): void {
  const map = readSeenMap(userKey);
  const key = bucketKey(tenseId, difficulty);
  const seen = new Set(map[key] || []);
  seen.add(sentenceId);
  map[key] = Array.from(seen);
  writeSeenMap(userKey, map);
}

export function getUnseenCount(
  pool: PracticeSentence[],
  userKey: string,
  tenseId: TenseId,
  difficulty: Difficulty
): number {
  const map = readSeenMap(userKey);
  const seen = new Set(map[bucketKey(tenseId, difficulty)] || []);
  return pool.filter((s) => !seen.has(s.id)).length;
}

/**
 * Builds a unique non-repeating deck for a tense + level:
 * - Strictly serves unseen questions FIRST across rounds & reloads.
 * - Only resets the bucket once EVERY unique question in that tense + level has been completed.
 * - Never puts the immediately previous question in slot 1 even across a fresh cycle.
 */
export function buildUniqueDeck(
  pool: PracticeSentence[],
  userKey: string,
  tenseId: TenseId,
  difficulty: Difficulty,
  roundSize = 4,
  avoidFirstId?: string | null
): { deck: PracticeSentence[]; startedFreshCycle: boolean } {
  if (pool.length === 0) return { deck: [], startedFreshCycle: false };

  const map = readSeenMap(userKey);
  const key = bucketKey(tenseId, difficulty);
  const seenSet = new Set(map[key] || []);

  let unseen = pool.filter((s) => !seenSet.has(s.id));
  let startedFreshCycle = false;

  if (unseen.length === 0) {
    // All unique questions completed! Reset ONLY this tense+level bucket cleanly.
    delete map[key];
    writeSeenMap(userKey, map);
    unseen = [...pool];
    startedFreshCycle = true;
  }

  let shuffled = shuffle(unseen);
  if (avoidFirstId && shuffled.length > 1 && shuffled[0].id === avoidFirstId) {
    const swapIdx = shuffled.findIndex((s) => s.id !== avoidFirstId);
    if (swapIdx > 0) [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }

  const size = Math.min(roundSize, shuffled.length);
  return { deck: shuffled.slice(0, size), startedFreshCycle };
}
