import { buildSessionCookie, signupUser } from '../../server/authService.js';

function parseBody(req) {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  return req.body && typeof req.body === 'object' ? req.body : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use POST for /api/auth/signup.' });
  }

  let body;
  try {
    body = parseBody(req);
  } catch {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Invalid JSON request body.' });
  }

  try {
    const result = await signupUser({
      name: body.name,
      email: body.email,
      password: body.password,
      clientDate: body.activityDate
    });
    res.setHeader('Set-Cookie', buildSessionCookie(result.token));
    return res.status(201).json({ user: result.user, streak: result.streak });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.code || 'SIGNUP_FAILED',
      message: err.message || 'Could not create your account.'
    });
  }
}
