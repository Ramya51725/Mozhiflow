import { extractSessionFromRequest, getUserProfileWithStreak } from '../../server/authService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use GET for /api/streak.' });
  }

  const session = extractSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Please log in to view your streak.' });
  }

  try {
    const profile = await getUserProfileWithStreak(session.uid, req.query?.date);
    return res.status(200).json({ streak: profile.streak });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.code || 'STREAK_FAILED',
      message: err.message || 'Could not load your streak.'
    });
  }
}
