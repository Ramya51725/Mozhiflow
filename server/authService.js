import crypto from 'node:crypto';
import { isPostgresConfigured, queryDb } from './db.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';

export const SESSION_COOKIE_NAME = 'mozhiflow_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const DEV_FALLBACK_SECRET = crypto
  .createHash('sha256')
  .update('mozhiflow-local-dev-secret-change-in-production')
  .digest('hex');

export function isDatabaseConfigured() {
  return isPostgresConfigured() || isSupabaseConfigured();
}

export function getDatabaseMode() {
  if (isPostgresConfigured()) return 'postgres';
  if (isSupabaseConfigured()) return 'supabase-api';
  return 'none';
}

function getAuthSecret() {
  const envSecret = String(process.env.AUTH_SECRET || '').trim();
  if (envSecret && !envSecret.includes('replace_with_')) {
    return envSecret;
  }
  return DEV_FALLBACK_SECRET;
}

function createAuthError(code, message, status = 400) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

function mapDbError(error, fallbackMessage) {
  if (error?.status && error?.code && !String(error.code).match(/^[0-9]{2}/)) {
    // Already mapped app error (e.g. DATABASE_NOT_CONFIGURED)
    return error;
  }
  const msg = String(error?.message || '');
  const code = String(error?.code || '');
  if (code === '23505' || /duplicate key/i.test(msg)) {
    return createAuthError('EMAIL_EXISTS', 'An account with this email already exists.', 409);
  }
  if (code === '28P01' || /password authentication failed/i.test(msg)) {
    return createAuthError(
      'DB_AUTH_FAILED',
      'Database password in DATABASE_URL is incorrect. Please check your Supabase DB password in .env.',
      500
    );
  }
  if (code === '42501' || /row-level security|permission denied/i.test(msg)) {
    return createAuthError(
      'SUPABASE_RLS_BLOCKED',
      'Supabase blocked this request due to Row Level Security. Use DATABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.',
      500
    );
  }
  if (code === '42P01' || /relation .* does not exist/i.test(msg)) {
    return createAuthError(
      'TABLE_MISSING',
      'Database table not found. Please ensure both "users" and "user_streaks" tables exist in Supabase.',
      500
    );
  }
  if (code === 'ENOTFOUND' || code === 'ECONNREFUSED' || code === 'ENETUNREACH' || code === 'ETIMEDOUT' || /ENETUNREACH|ECONNREFUSED|ENOTFOUND/i.test(msg)) {
    return createAuthError(
      'DB_CONNECTION_FAILED',
      'Could not reach Supabase Postgres. If using db.*.supabase.co on IPv4 Wi-Fi, switch DATABASE_URL to the Session Pooler URI from Supabase → Connect.',
      503
    );
  }
  console.error('[MozhiFlow DB]', code, msg);
  return createAuthError('DATABASE_ERROR', fallbackMessage, 500);
}

// ---------- Password Hashing (Node built-in scrypt — zero extra deps) ----------
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

// ---------- Stateless Signed Session Token (HMAC-SHA256) ----------
function toBase64Url(input) {
  return Buffer.from(input).toString('base64url');
}

function fromBase64Url(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(user) {
  const payload = {
    uid: Number(user.user_id),
    email: String(user.email),
    name: String(user.name || ''),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const signature = token.slice(dotIdx + 1);
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(fromBase64Url(encodedPayload));
    if (!payload || typeof payload.uid !== 'number' || !Number.isFinite(payload.uid)) return null;
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return result;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function extractSessionFromRequest(req) {
  const authHeader = String(req?.headers?.authorization || '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    const verified = verifySessionToken(bearerToken);
    if (verified) return verified;
  }
  const cookies = parseCookies(req?.headers?.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(cookieToken);
}

export function buildSessionCookie(token) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (isProd) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookie() {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (isProd) parts.push('Secure');
  return parts.join('; ');
}

// ---------- Date & Streak Helpers ----------
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatUtcDate(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

function normalizeDateColumn(val) {
  if (!val) return null;
  if (val instanceof Date) {
    // node-pg constructs DATE objects at local midnight, so use local Y/M/D (never UTC!)
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(val).slice(0, 10);
  return DATE_RE.test(str) ? str : null;
}

function parseDateToUtcMidnightMs(dateStr) {
  if (!DATE_RE.test(String(dateStr || ''))) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return ms;
}

function diffDays(fromDateStr, toDateStr) {
  const fromMs = parseDateToUtcMidnightMs(fromDateStr);
  const toMs = parseDateToUtcMidnightMs(toDateStr);
  if (fromMs === null || toMs === null) return null;
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function getSafeTodayDate(clientDate) {
  const serverToday = formatUtcDate(new Date());
  if (typeof clientDate === 'string' && DATE_RE.test(clientDate)) {
    const delta = diffDays(serverToday, clientDate);
    if (delta !== null && Math.abs(delta) <= 1) {
      return clientDate;
    }
  }
  return serverToday;
}

function formatStreakResponse(row, todayStr) {
  const rawCurrent = Number(row?.current_streak || 0);
  const rawLongest = Number(row?.longest_streak || 0);
  const lastDate = normalizeDateColumn(row?.last_activity_date);

  let effectiveCurrent = rawCurrent;
  let activeToday = false;
  if (lastDate) {
    const gap = diffDays(lastDate, todayStr);
    if (gap === 0) {
      activeToday = rawCurrent > 0;
    } else if (gap !== null && gap > 1) {
      effectiveCurrent = 0;
    }
  } else {
    effectiveCurrent = 0;
  }

  return {
    current_streak: effectiveCurrent,
    longest_streak: rawLongest,
    total_practice_seconds: Math.max(0, Math.round(Number(row?.total_practice_seconds || 0))),
    last_activity_date: lastDate,
    active_today: activeToday,
    updated_at: row?.updated_at ? new Date(row.updated_at).toISOString() : null
  };
}

function sanitizeUser(row) {
  return {
    user_id: Number(row.user_id),
    name: String(row.name || ''),
    email: String(row.email),
    created_at: row.created_at ? new Date(row.created_at).toISOString() : null
  };
}

// ---------- Repository Adapter (PostgreSQL DATABASE_URL OR Supabase REST API) ----------
function ensureConfiguredMode() {
  if (isPostgresConfigured()) return 'postgres';
  if (isSupabaseConfigured()) return 'supabase-api';
  throw createAuthError(
    'DATABASE_NOT_CONFIGURED',
    'Database is not configured. Add DATABASE_URL=postgresql://... to C:\\english_speaking\\.env and restart the server.',
    503
  );
}

async function dbFindUserByEmail(email, includePassword = false) {
  const mode = ensureConfiguredMode();
  const cols = includePassword
    ? 'user_id, name, email, password, created_at'
    : 'user_id, name, email, created_at';

  if (mode === 'postgres') {
    const { rows } = await queryDb(`SELECT ${cols} FROM users WHERE email = $1 LIMIT 1`, [email]);
    return rows[0] || null;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('users').select(cols).eq('email', email).maybeSingle();
  if (error) throw error;
  return data;
}

async function dbFindUserById(userId) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    const { rows } = await queryDb(
      'SELECT user_id, name, email, created_at FROM users WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    return rows[0] || null;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('users')
    .select('user_id, name, email, created_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function dbInsertUser({ name, email, password }) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    const { rows } = await queryDb(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING user_id, name, email, created_at',
      [name, email, password]
    );
    return rows[0];
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('users')
    .insert({ name, email, password })
    .select('user_id, name, email, created_at')
    .single();
  if (error) throw error;
  return data;
}

async function dbGetLatestStreak(userId) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    const { rows } = await queryDb(
      `SELECT streak_id, user_id, current_streak, longest_streak, total_practice_seconds,
              last_activity_date::text AS last_activity_date, updated_at
       FROM user_streaks
       WHERE user_id = $1
       ORDER BY streak_id DESC
       LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('user_streaks')
    .select('streak_id, user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date, updated_at')
    .eq('user_id', userId)
    .order('streak_id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function dbInsertStreak({ userId, currentStreak, longestStreak, totalPracticeSeconds = 0, lastActivityDate, updatedAt }) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    const { rows } = await queryDb(
      `INSERT INTO user_streaks (user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date, updated_at)
       VALUES ($1, $2, $3, $4, $5::date, $6)
       RETURNING streak_id, user_id, current_streak, longest_streak, total_practice_seconds,
                 last_activity_date::text AS last_activity_date, updated_at`,
      [userId, currentStreak, longestStreak, totalPracticeSeconds, lastActivityDate, updatedAt]
    );
    return rows[0];
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('user_streaks')
    .insert({
      user_id: userId,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      total_practice_seconds: totalPracticeSeconds,
      last_activity_date: lastActivityDate,
      updated_at: updatedAt
    })
    .select('streak_id, user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date, updated_at')
    .single();
  if (error) throw error;
  return data;
}

async function dbUpdateStreak({ streakId, currentStreak, longestStreak, lastActivityDate, updatedAt }) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    const { rows } = await queryDb(
      `UPDATE user_streaks
       SET current_streak = $2, longest_streak = $3, last_activity_date = $4::date, updated_at = $5
       WHERE streak_id = $1
       RETURNING streak_id, user_id, current_streak, longest_streak, total_practice_seconds,
                 last_activity_date::text AS last_activity_date, updated_at`,
      [streakId, currentStreak, longestStreak, lastActivityDate, updatedAt]
    );
    return rows[0];
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('user_streaks')
    .update({
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_activity_date: lastActivityDate,
      updated_at: updatedAt
    })
    .eq('streak_id', streakId)
    .select('streak_id, user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date, updated_at')
    .single();
  if (error) throw error;
  return data;
}

async function dbAddPracticeSeconds({ streakId, userId, addSeconds, updatedAt }) {
  const mode = ensureConfiguredMode();
  if (mode === 'postgres') {
    if (streakId) {
      const { rows } = await queryDb(
        `UPDATE user_streaks
         SET total_practice_seconds = COALESCE(total_practice_seconds, 0) + $2,
             updated_at = $3
         WHERE streak_id = $1
         RETURNING streak_id, user_id, current_streak, longest_streak, total_practice_seconds,
                   last_activity_date::text AS last_activity_date, updated_at`,
        [streakId, addSeconds, updatedAt]
      );
      return rows[0];
    }
    return dbInsertStreak({
      userId,
      currentStreak: 0,
      longestStreak: 0,
      totalPracticeSeconds: addSeconds,
      lastActivityDate: null,
      updatedAt
    });
  }

  const supabase = getSupabaseClient();
  if (streakId) {
    const existing = await dbGetLatestStreak(userId);
    const nextSeconds = Math.max(0, Number(existing?.total_practice_seconds || 0)) + addSeconds;
    const { data, error } = await supabase
      .from('user_streaks')
      .update({ total_practice_seconds: nextSeconds, updated_at: updatedAt })
      .eq('streak_id', streakId)
      .select('streak_id, user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date, updated_at')
      .single();
    if (error) throw error;
    return data;
  }
  return dbInsertStreak({
    userId,
    currentStreak: 0,
    longestStreak: 0,
    totalPracticeSeconds: addSeconds,
    lastActivityDate: null,
    updatedAt
  });
}

// ---------- Auth & Streak Public Operations ----------
export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
}

export async function signupUser({ name, email, password, clientDate }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = normalizeEmail(email);
  const rawPassword = String(password || '');

  if (cleanName.length < 2 || cleanName.length > 100) {
    throw createAuthError('VALIDATION_ERROR', 'Please enter your name (2–100 characters).', 400);
  }
  if (!validateEmail(cleanEmail)) {
    throw createAuthError('VALIDATION_ERROR', 'Please enter a valid email address.', 400);
  }
  if (rawPassword.length < 6 || rawPassword.length > 128) {
    throw createAuthError('VALIDATION_ERROR', 'Password must be at least 6 characters long.', 400);
  }

  try {
    const existing = await dbFindUserByEmail(cleanEmail, false);
    if (existing) {
      throw createAuthError('EMAIL_EXISTS', 'An account with this email already exists. Please log in instead.', 409);
    }

    const passwordHash = hashPassword(rawPassword);
    const insertedUser = await dbInsertUser({
      name: cleanName,
      email: cleanEmail,
      password: passwordHash
    });

    const safeToday = getSafeTodayDate(clientDate);
    let insertedStreak = null;
    try {
      // Signup day itself counts as Day 1 streak; subsequent days increment by calendar day
      insertedStreak = await dbInsertStreak({
        userId: insertedUser.user_id,
        currentStreak: 1,
        longestStreak: 1,
        lastActivityDate: safeToday,
        updatedAt: new Date().toISOString()
      });
    } catch (streakErr) {
      console.error('[MozhiFlow DB] Initial streak insert failed:', streakErr?.message || streakErr);
    }

    const user = sanitizeUser(insertedUser);
    const token = signSessionToken(user);

    return {
      user,
      token,
      streak: formatStreakResponse(insertedStreak, safeToday)
    };
  } catch (err) {
    throw mapDbError(err, 'Could not create your account. Please try again.');
  }
}

export async function loginUser({ email, password, clientDate }) {
  const cleanEmail = normalizeEmail(email);
  const rawPassword = String(password || '');

  if (!validateEmail(cleanEmail) || !rawPassword) {
    throw createAuthError('VALIDATION_ERROR', 'Please enter a valid email and password.', 400);
  }

  try {
    const userRow = await dbFindUserByEmail(cleanEmail, true);
    if (!userRow || !verifyPassword(rawPassword, userRow.password)) {
      throw createAuthError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
    }

    const safeToday = getSafeTodayDate(clientDate);
    const { streak } = await recordUserActivity(userRow.user_id, safeToday);
    const user = sanitizeUser(userRow);
    const token = signSessionToken(user);

    return {
      user,
      token,
      streak
    };
  } catch (err) {
    throw mapDbError(err, 'Could not sign you in right now. Please try again.');
  }
}

export async function getUserProfileWithStreak(userId, clientDate) {
  try {
    const userRow = await dbFindUserById(userId);
    if (!userRow) {
      throw createAuthError('USER_NOT_FOUND', 'User session is no longer valid.', 401);
    }

    const safeToday = getSafeTodayDate(clientDate);
    const { streak } = await recordUserActivity(userId, safeToday);

    return {
      user: sanitizeUser(userRow),
      streak
    };
  } catch (err) {
    throw mapDbError(err, 'Could not load your profile.');
  }
}

export async function recordUserActivity(userId, clientDate) {
  try {
    const todayStr = getSafeTodayDate(clientDate);
    const nowIso = new Date().toISOString();

    const existing = await dbGetLatestStreak(userId);
    const prevCurrent = Number(existing?.current_streak || 0);
    const prevLongest = Number(existing?.longest_streak || 0);
    const lastDate = normalizeDateColumn(existing?.last_activity_date);

    let nextCurrent = 1;
    let incremented = false;

    if (lastDate) {
      const gap = diffDays(lastDate, todayStr);
      if (gap === 0) {
        nextCurrent = Math.max(1, prevCurrent);
        incremented = prevCurrent === 0;
      } else if (gap === 1) {
        nextCurrent = prevCurrent + 1;
        incremented = true;
      } else if (gap !== null && gap < 0) {
        return {
          streak: formatStreakResponse(existing, todayStr),
          incremented: false
        };
      } else {
        nextCurrent = 1;
        incremented = true;
      }
    } else {
      nextCurrent = 1;
      incremented = true;
    }

    const nextLongest = Math.max(prevLongest, nextCurrent);

    const savedRow = existing?.streak_id
      ? await dbUpdateStreak({
          streakId: existing.streak_id,
          currentStreak: nextCurrent,
          longestStreak: nextLongest,
          lastActivityDate: todayStr,
          updatedAt: nowIso
        })
      : await dbInsertStreak({
          userId,
          currentStreak: nextCurrent,
          longestStreak: nextLongest,
          lastActivityDate: todayStr,
          updatedAt: nowIso
        });

    return {
      streak: formatStreakResponse(savedRow, todayStr),
      incremented
    };
  } catch (err) {
    throw mapDbError(err, 'Could not update your daily streak.');
  }
}

export async function recordPracticeTime(userId, rawSeconds, clientDate) {
  const addSeconds = Math.floor(Number(rawSeconds));
  if (!Number.isFinite(addSeconds) || addSeconds < 1) {
    throw createAuthError('VALIDATION_ERROR', 'Valid practice duration (seconds) is required.', 400);
  }
  const safeSeconds = Math.min(120, addSeconds); // clamp per heartbeat to prevent spoofing

  try {
    const todayStr = getSafeTodayDate(clientDate);
    const existing = await dbGetLatestStreak(userId);
    const savedRow = await dbAddPracticeSeconds({
      streakId: existing?.streak_id || null,
      userId,
      addSeconds: safeSeconds,
      updatedAt: new Date().toISOString()
    });
    return {
      streak: formatStreakResponse(savedRow, todayStr)
    };
  } catch (err) {
    throw mapDbError(err, 'Could not save practice time.');
  }
}

export async function getLeaderboard({ sortBy = 'streak', currentUserId = null, clientDate, limit = 50 } = {}) {
  const sort = sortBy === 'time' ? 'time' : 'streak';
  const safeLimit = Math.max(5, Math.min(100, Math.floor(Number(limit) || 50)));
  const todayStr = getSafeTodayDate(clientDate);

  try {
    const mode = ensureConfiguredMode();
    let rawRows = [];

    if (mode === 'postgres') {
      const { rows } = await queryDb(
        `SELECT
           u.user_id,
           u.name,
           u.email,
           s.current_streak,
           s.longest_streak,
           s.total_practice_seconds,
           s.last_activity_date
         FROM users u
         LEFT JOIN (
           SELECT DISTINCT ON (user_id)
             user_id, current_streak, longest_streak, total_practice_seconds,
             last_activity_date::text AS last_activity_date
           FROM user_streaks
           ORDER BY user_id, streak_id DESC
         ) s ON s.user_id = u.user_id`
      );
      rawRows = rows;
    } else {
      const supabase = getSupabaseClient();
      const { data: users, error: uErr } = await supabase.from('users').select('user_id, name, email');
      if (uErr) throw uErr;
      const { data: streaks, error: sErr } = await supabase
        .from('user_streaks')
        .select('streak_id, user_id, current_streak, longest_streak, total_practice_seconds, last_activity_date')
        .order('streak_id', { ascending: false });
      if (sErr) throw sErr;

      const latestByUser = new Map();
      for (const s of streaks || []) {
        if (!latestByUser.has(Number(s.user_id))) latestByUser.set(Number(s.user_id), s);
      }
      rawRows = (users || []).map((u) => {
        const s = latestByUser.get(Number(u.user_id));
        return {
          user_id: u.user_id,
          name: u.name,
          email: u.email,
          current_streak: s?.current_streak ?? 0,
          longest_streak: s?.longest_streak ?? 0,
          total_practice_seconds: s?.total_practice_seconds ?? 0,
          last_activity_date: s?.last_activity_date ?? null
        };
      });
    }

    const mapped = rawRows.map((row) => {
      const st = formatStreakResponse(row, todayStr);
      const fallbackName = String(row.email || 'Learner').split('@')[0];
      const displayName = String(row.name || '').trim() || fallbackName;
      return {
        user_id: Number(row.user_id),
        name: displayName,
        current_streak: st.current_streak,
        longest_streak: st.longest_streak,
        total_practice_seconds: st.total_practice_seconds,
        last_activity_date: st.last_activity_date,
        active_today: st.active_today,
        is_you: currentUserId !== null && Number(row.user_id) === Number(currentUserId)
      };
    });

    mapped.sort((a, b) => {
      if (sort === 'time') {
        if (b.total_practice_seconds !== a.total_practice_seconds) return b.total_practice_seconds - a.total_practice_seconds;
        if (b.current_streak !== a.current_streak) return b.current_streak - a.current_streak;
        if (b.longest_streak !== a.longest_streak) return b.longest_streak - a.longest_streak;
      } else {
        if (b.current_streak !== a.current_streak) return b.current_streak - a.current_streak;
        if (b.longest_streak !== a.longest_streak) return b.longest_streak - a.longest_streak;
        if (b.total_practice_seconds !== a.total_practice_seconds) return b.total_practice_seconds - a.total_practice_seconds;
      }
      return a.name.localeCompare(b.name);
    });

    const ranked = mapped.map((entry, idx) => ({
      rank: idx + 1,
      ...entry
    }));

    const myEntry = currentUserId !== null ? ranked.find((r) => r.is_you) || null : null;

    return {
      sort,
      total_learners: ranked.length,
      entries: ranked.slice(0, safeLimit),
      my_entry: myEntry
    };
  } catch (err) {
    throw mapDbError(err, 'Could not load the leaderboard right now.');
  }
}
