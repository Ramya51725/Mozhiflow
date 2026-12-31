import { createClient } from '@supabase/supabase-js';

let cachedClient = null;
let cachedSignature = '';

function readSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim();
  const key = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
  ).trim();
  return { url, key };
}

export function isSupabaseConfigured() {
  const { url, key } = readSupabaseConfig();
  return (
    Boolean(url) &&
    Boolean(key) &&
    !url.includes('your-project-id') &&
    !key.includes('your_supabase_')
  );
}

export function getSupabaseClient() {
  const { url, key } = readSupabaseConfig();
  if (!isSupabaseConfigured()) {
    const err = new Error(
      'Supabase is not configured on the server. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env and restart the server.'
    );
    err.code = 'SUPABASE_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const signature = `${url}|${key}`;
  if (cachedClient && cachedSignature === signature) {
    return cachedClient;
  }

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
  cachedSignature = signature;
  return cachedClient;
}
