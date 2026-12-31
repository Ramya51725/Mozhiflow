import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import dotenv from 'dotenv';
import {
  evaluateWithOpenRouter,
  getOpenRouterModel,
  isOpenRouterConfigured
} from './openRouterService.js';
import { synthesizeSpeechBuffer } from './ttsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const envPath = path.join(ROOT_DIR, '.env');
const envExists = fs.existsSync(envPath);
dotenv.config({ path: envPath });

const app = express();
const PORT = Number.parseInt(process.env.PORT || '3001', 10);

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '64kb' }));

// Lightweight in-memory rate limit (30 evaluations/minute per IP)
const ipHits = new Map();
function allowRequest(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 30) return false;
  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}

// Health check (exposes boolean status only, NEVER the API key!)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'MozhiFlow',
    provider: 'openrouter',
    configured: isOpenRouterConfigured(),
    model: getOpenRouterModel()
  });
});

// Friendly female voice TTS endpoint for both Tamil & Indian English (works on all browsers!)
app.get('/api/tts', async (req, res) => {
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
    console.error('[MozhiFlow TTS]', err.message);
    return res.status(err.status || 502).json({ error: 'TTS_FAILED', message: 'Could not generate audio.' });
  }
});

// Secure OpenRouter evaluation endpoint
app.post('/api/evaluate', async (req, res) => {
  const ip = req.ip || 'local';
  if (!allowRequest(ip)) {
    return res.status(429).json({
      error: 'RATE_LIMITED',
      message: 'Please wait a few seconds before submitting another sentence.'
    });
  }

  const tamilSentence = String(req.body?.tamilSentence || '').trim();
  const tanglishSentence = String(req.body?.tanglishSentence || '').trim();
  const englishReference = String(req.body?.englishReference || '').trim();
  const tenseName = String(req.body?.tenseName || '').trim();
  const userAnswer = String(req.body?.userAnswer || '').trim();
  const explanationLanguage = req.body?.explanationLanguage === 'tanglish' ? 'tanglish' : 'english';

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
    return res.json(result);
  } catch (err) {
    console.error('[MozhiFlow API:openrouter]', err.code || 'ERROR', err.message);
    return res.status(err.status || 502).json({
      error: err.code || 'EVALUATION_FAILED',
      message: err.message || 'Could not evaluate your answer right now. Please try again.'
    });
  }
});

// Unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: 'API endpoint not found.' });
});

// Serve production Vite build when dist/ exists
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\nMozhiFlow server running at http://localhost:${PORT}`);
  console.log(`Env file  : ${envPath} (${envExists ? 'found' : 'NOT FOUND — copy .env.example to .env'})`);
  console.log(`AI Engine : OpenRouter (${isOpenRouterConfigured() ? getOpenRouterModel() : 'ADD OPENROUTER_API_KEY in .env'})\n`);
});
