import { synthesizeSpeechBuffer } from '../server/ttsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  const text = String(req.query?.text || '').trim();
  const lang = req.query?.lang === 'tamil' ? 'tamil' : 'english';

  if (!text) {
    return res.status(400).json({ error: 'MISSING_TEXT', message: 'Query param "text" is required.' });
  }

  try {
    const audioBuffer = await synthesizeSpeechBuffer(text, lang);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    console.error('[MozhiFlow TTS Vercel]', err.message);
    return res.status(err.status || 502).json({ error: 'TTS_FAILED', message: 'Could not generate audio.' });
  }
}
