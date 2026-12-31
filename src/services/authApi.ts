import type { AuthUser, LeaderboardResponse, LeaderboardSort, UserStreak } from '../types';

export interface AuthResponse {
  user: AuthUser | null;
  streak: UserStreak | null;
}

export interface StreakActivityResponse {
  streak: UserStreak;
  incremented: boolean;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  if (safe < 60) return `${safe}s`;
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${mins}m`;
}

/**
 * Returns local calendar date in YYYY-MM-DD (so IST users get their real day).
 */
export function getLocalDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {})
      },
      ...options
    });
  } catch {
    throw new Error('Could not connect to the server. Please make sure MozhiFlow backend is running.');
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      typeof data?.message === 'string'
        ? data.message
        : `Request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }

  return data as unknown as T;
}

export async function fetchSession(): Promise<AuthResponse> {
  const date = encodeURIComponent(getLocalDateString());
  return requestJson<AuthResponse>(`/api/auth/me?date=${date}`, { method: 'GET' });
}

export async function signup(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: AuthUser; streak: UserStreak }> {
  return requestJson<{ user: AuthUser; streak: UserStreak }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      activityDate: getLocalDateString()
    })
  });
}

export async function login(payload: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser; streak: UserStreak }> {
  return requestJson<{ user: AuthUser; streak: UserStreak }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      activityDate: getLocalDateString()
    })
  });
}

export async function logout(): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function recordDailyActivity(): Promise<StreakActivityResponse> {
  return requestJson<StreakActivityResponse>('/api/streak/activity', {
    method: 'POST',
    body: JSON.stringify({
      activityDate: getLocalDateString()
    })
  });
}

export async function recordPracticeTime(
  seconds: number,
  keepalive = false
): Promise<{ streak: UserStreak }> {
  return requestJson<{ streak: UserStreak }>('/api/streak/time', {
    method: 'POST',
    keepalive,
    body: JSON.stringify({
      seconds: Math.max(1, Math.min(120, Math.round(seconds))),
      activityDate: getLocalDateString()
    })
  });
}

export async function fetchLeaderboard(sort: LeaderboardSort = 'streak'): Promise<LeaderboardResponse> {
  const date = encodeURIComponent(getLocalDateString());
  return requestJson<LeaderboardResponse>(`/api/leaderboard?sort=${sort}&date=${date}`, {
    method: 'GET'
  });
}
