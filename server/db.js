import pg from 'pg';

const { Pool, types } = pg;

// Return PostgreSQL DATE (OID 1082) as raw 'YYYY-MM-DD' string so local timezones (e.g. IST +05:30)
// never shift today's date back to yesterday at 18:30Z!
types.setTypeParser(1082, (val) => val);

let cachedPool = null;
let cachedConnString = '';

function readDatabaseUrl() {
  const direct = String(process.env.DATABASE_URL || '').trim();
  if (direct) return direct;

  // Friendly fallback if a postgres:// URI was placed in SUPABASE_URL
  const supaUrl = String(process.env.SUPABASE_URL || '').trim();
  if (/^postgres(ql)?:\/\//i.test(supaUrl)) {
    return supaUrl;
  }
  return '';
}

export function isPostgresConfigured() {
  const url = readDatabaseUrl();
  return (
    Boolean(url) &&
    /^postgres(ql)?:\/\//i.test(url) &&
    !url.includes('[YOUR-PASSWORD]') &&
    !url.includes('your_password')
  );
}

export function hasUnreplacedPasswordPlaceholder() {
  const url = readDatabaseUrl();
  return Boolean(url) && (url.includes('[YOUR-PASSWORD]') || url.includes('your_password'));
}

export function getDbPool() {
  const connString = readDatabaseUrl();
  if (!connString || !/^postgres(ql)?:\/\//i.test(connString)) {
    const err = new Error(
      'Database is not configured. Add DATABASE_URL=postgresql://... to C:\\english_speaking\\.env and restart the server.'
    );
    err.code = 'DATABASE_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  if (hasUnreplacedPasswordPlaceholder()) {
    const err = new Error(
      'Replace [YOUR-PASSWORD] in DATABASE_URL with your real Supabase database password in .env and restart the server.'
    );
    err.code = 'DATABASE_PASSWORD_PLACEHOLDER';
    err.status = 503;
    throw err;
  }

  if (cachedPool && cachedConnString === connString) {
    return cachedPool;
  }

  const isLocal = /localhost|127\.0\.0\.1/i.test(connString);
  cachedPool = new Pool({
    connectionString: connString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000
  });
  cachedConnString = connString;
  return cachedPool;
}

export async function queryDb(text, params = []) {
  const pool = getDbPool();
  return pool.query(text, params);
}
