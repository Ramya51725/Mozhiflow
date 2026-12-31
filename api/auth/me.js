import {
  buildClearSessionCookie,
  extractSessionFromRequest,
  getUserProfileWithStreak
} from '../../server/authService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use GET for /api/auth/me.' });
  }

  const session = extractSessionFromRequest(req);
  if (!session) {
    return res.status(200).json({ user: null, streak: null });
  }

  try {
    const profile = await getUserProfileWithStreak(session.uid, req.query?.date);
    return res.status(200).json(profile);
  } catch (err) {
    if (err.status === 401) {
      res.setHeader('Set-Cookie', buildClearSessionCookie());
      return res.status(200).json({ user: null, streak: null });
    }
    return res.status(err.status || 500).json({
      error: err.code || 'PROFILE_FAILED',
      message: err.message || 'Could not load your profile.'
    });
  }
}
