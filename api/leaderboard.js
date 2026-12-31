import { extractSessionFromRequest, getLeaderboard } from '../server/authService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use GET for /api/leaderboard.' });
  }

  const session = extractSessionFromRequest(req);
  const sortBy = req.query?.sort === 'time' ? 'time' : 'streak';

  try {
    const data = await getLeaderboard({
      sortBy,
      currentUserId: session ? session.uid : null,
      clientDate: req.query?.date
    });
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.code || 'LEADERBOARD_FAILED',
      message: err.message || 'Could not load the leaderboard.'
    });
  }
}
