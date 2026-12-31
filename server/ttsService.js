const audioCache = new Map();
const MAX_CACHE_ENTRIES = 40;

/**
 * Split text safely into chunks <= maxLen characters at punctuation or word boundaries.
 */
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
      if (part.length <= maxLen) {
        current = part;
      } else {
        // Hard wrap long clauses by word
        let line = '';
        for (const word of part.split(' ')) {
          if ((line ? `${line} ${word}` : word).length <= maxLen) {
            line = line ? `${line} ${word}` : word;
          } else {
            if (line) chunks.push(line);
            line = word.slice(0, maxLen);
          }
        }
        current = line;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export async function synthesizeSpeechBuffer(text, lang = 'english') {
  const targetLang = lang === 'tamil' ? 'ta' : 'en-IN';
  const cleanText = String(text || '').trim().slice(0, 500);
  if (!cleanText) {
    const err = new Error('Text is required for TTS.');
    err.status = 400;
    throw err;
  }

  const cacheKey = `${targetLang}::${cleanText}`;
  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  const chunks = chunkText(cleanText, 170);
  const buffers = [];

  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(targetLang)}&q=${encodeURIComponent(chunk)}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    if (!response.ok) {
      const err = new Error(`TTS provider returned ${response.status}`);
      err.status = 502;
      throw err;
    }
    buffers.push(Buffer.from(await response.arrayBuffer()));
  }

  const combined = Buffer.concat(buffers);
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    audioCache.delete(oldestKey);
  }
  audioCache.set(cacheKey, combined);
  return combined;
}
