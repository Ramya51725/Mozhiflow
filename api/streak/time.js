import { extractSessionFromRequest, recordPracticeTime } from '../../server/authService.js';

function parseBody(req) {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  return req.body && typeof req.body === 'object' ? req.body : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use POST for /api/streak/time.' });
  }

  const session = extractSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Please log in to track practice time.' });
  }

  let body;
  try {
    body = parseBody(req);
  } catch {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Invalid JSON request body.' });
  }

  try {
    const result = await recordPracticeTime(session.uid, body.seconds, body.activityDate);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.code || 'TIME_UPDATE_FAILED',
      message: err.message || 'Could not save your practice time.'
    });
  }
}
