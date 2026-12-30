import { evaluateWithOpenRouter } from '../server/openRouterService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use POST for /api/evaluate.' });
  }

  let body = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body || '{}');
    } catch {
      return res.status(400).json({ error: 'INVALID_JSON', message: 'Invalid JSON request body.' });
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body;
  }
  const tamilSentence = String(body.tamilSentence || '').trim();
  const tanglishSentence = String(body.tanglishSentence || '').trim();
  const englishReference = String(body.englishReference || '').trim();
  const tenseName = String(body.tenseName || '').trim();
  const userAnswer = String(body.userAnswer || '').trim();
  const explanationLanguage = body.explanationLanguage === 'tanglish' ? 'tanglish' : 'english';

  if (!tamilSentence || !tenseName) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Original Tamil sentence and tense name are required.'
    });
  }
  if (userAnswer.length < 2) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Please type your English sentence before submitting.'
    });
  }
  if (userAnswer.length > 400) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Please keep your sentence under 400 characters.'
    });
  }

  try {
    const result = await evaluateWithOpenRouter({
      tamilSentence,
      tanglishSentence,
      englishReference,
      tenseName,
      userAnswer,
      explanationLanguage
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error('[MozhiFlow Vercel API]', err.code || 'ERROR', err.message);
    return res.status(err.status || 502).json({
      error: err.code || 'EVALUATION_FAILED',
      message: err.message || 'Could not evaluate your answer right now. Please try again.'
    });
  }
}
