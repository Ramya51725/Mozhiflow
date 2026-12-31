import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const audioCache = new Map();
const MAX_CACHE_ENTRIES = 50;

const NEURAL_VOICES = {
  english: 'en-IN-NeerjaExpressiveNeural',
  tamil: 'ta-IN-PallaviNeural'
};

const FALLBACK_VOICES = {
  english: 'en-IN-NeerjaNeural',
  tamil: 'ta-IN-PallaviNeural'
};

function chunkText(input, maxLen = 170) {
  const clean = String(input || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const parts = clean.split(/(?<=[.!?।])\s+/);
  const chunks = [];
  let current = '';

  for (const part of parts) {
    if ((current ? `${current} ${part}` : part).length <= maxLen) {
      current = current ? `${current} ${part}` : part;
    } else {
      if (current) chunks.push(current);
      current = part.length <= maxLen ? part : part.slice(0, maxLen);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeWithEdgeNeural(text, voice, rate) {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate });
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const buf = Buffer.concat(chunks);
    if (buf.byteLength === 0) throw new Error('Empty Edge TTS audio buffer');
    return buf;
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeWithGoogleFallback(text, lang) {
  const targetLang = lang === 'tamil' ? 'ta' : 'en-IN';
  const chunks = chunkText(text, 170);
  const buffers = [];
  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(targetLang)}&q=${encodeURIComponent(chunk)}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    if (!response.ok) throw new Error(`Fallback TTS returned ${response.status}`);
    buffers.push(Buffer.from(await response.arrayBuffer()));
  }
  return Buffer.concat(buffers);
}

export async function synthesizeSpeechBuffer(text, lang = 'english') {
  const safeLang = lang === 'tamil' ? 'tamil' : 'english';
  const cleanText = String(text || '').trim().slice(0, 500);
  if (!cleanText) {
    const err = new Error('Text is required for TTS.');
    err.status = 400;
    throw err;
  }

  const cacheKey = `${safeLang}::${cleanText}`;
  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  // Upbeat, natural friendly female speaking pace (never slow/dragging!)
  const rate = safeLang === 'tamil' ? '+12%' : '+10%';
  let combined;

  try {
    combined = await synthesizeWithEdgeNeural(cleanText, NEURAL_VOICES[safeLang], rate);
  } catch (err1) {
    try {
      combined = await synthesizeWithEdgeNeural(cleanText, FALLBACK_VOICES[safeLang], rate);
    } catch (err2) {
      console.warn('[MozhiFlow TTS] Edge Neural fallback triggered:', err1.message, err2.message);
      combined = await synthesizeWithGoogleFallback(cleanText, safeLang);
    }
  }

  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    audioCache.delete(oldestKey);
  }
  audioCache.set(cacheKey, combined);
  return combined;
}
