import { GoogleGenAI, Type } from '@google/genai';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    is_correct: {
      type: Type.BOOLEAN,
      description: 'True if meaning, tense, and grammar are correct (ignore minor punctuation/capitalization).'
    },
    score: {
      type: Type.INTEGER,
      description: 'Score from 0 to 100.'
    },
    submitted_answer: { type: Type.STRING },
    correct_answer: { type: Type.STRING },
    mistake_type: {
      type: Type.STRING,
      description: 'None if correct; otherwise short tag (e.g. Tense, Verb Form, Spelling, Word Order).'
    },
    explanation: {
      type: Type.STRING,
      description: 'EMPTY STRING "" if is_correct is true. If false, max 1 short crisp sentence explaining the fix.'
    },
    tense_feedback: {
      type: Type.STRING,
      description: 'EMPTY STRING "" if is_correct is true. If false, max 1 short line telling where/when to use this tense.'
    },
    encouragement: {
      type: Type.STRING,
      description: 'Short motivating phrase (max 6 words).'
    }
  },
  required: [
    'is_correct',
    'score',
    'submitted_answer',
    'correct_answer',
    'mistake_type',
    'explanation',
    'tense_feedback',
    'encouragement'
  ]
};

function buildEvaluationPrompt({ tamilSentence, tanglishSentence, englishReference, tenseName, userAnswer, explanationLanguage }) {
  const isTanglish = explanationLanguage === 'tanglish';
  const langRule = isTanglish
    ? `LANGUAGE: STRICT TANGLISH ONLY (Tamil sentence structure written in English letters). Keep ONLY the quoted English words/corrections and tense name in English; every other word MUST be Tanglish!
Good examples:
- explanation: "'student' plural, adhanala 'were' podanum; 'is arriver' badhila 'came' use pannanum."
- tense_feedback: "Past-la oru seyal nadandhutu irukkumbodhu innoru seyal nadandhaa Past Continuous use pannanum."
- encouragement: "Nalla try! Adutha question-la correct pannalaam."`
    : 'LANGUAGE: Very simple, short English (1 line each).';

  return `Expert Tamil-to-English grammar checker. Be concise and fast.

Tamil: "${tamilSentence}"
Tanglish: "${tanglishSentence}"
Tense: "${tenseName}"
Ref: "${englishReference}"
Student: "${userAnswer}"

Rules:
- Accept valid alternative translations. Ignore minor case/punctuation.
- Check meaning, tense ("${tenseName}"), grammar, subject-verb agreement, verb form, spelling.
- If is_correct is true: set mistake_type="None", explanation="", tense_feedback="". Keep encouragement under 6 words.
- If is_correct is false: keep explanation to 1 SHORT sentence (what to fix). Keep tense_feedback to 1 SHORT line (where to use "${tenseName}").
- ${langRule}
- Echo submitted_answer exactly.
Return JSON only.`;
}

function normalizeResult(parsed, { userAnswer, englishReference }) {
  const isCorrect = Boolean(parsed?.is_correct);
  const rawScore = Number(parsed?.score);
  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : isCorrect ? 100 : 45;

  return {
    is_correct: isCorrect,
    score,
    submitted_answer: userAnswer,
    correct_answer: String(parsed?.correct_answer || englishReference).trim(),
    mistake_type: isCorrect ? 'None' : String(parsed?.mistake_type || 'Grammar').trim(),
    explanation: isCorrect ? '' : String(parsed?.explanation || '').trim(),
    tense_feedback: isCorrect ? '' : String(parsed?.tense_feedback || '').trim(),
    encouragement: String(parsed?.encouragement || (isCorrect ? 'Super! Keep going!' : 'Nice try! Try the next one.')).trim()
  };
}

function readCleanApiKey() {
  return (process.env.GEMINI_API_KEY || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function isGeminiConfigured() {
  const key = readCleanApiKey();
  return Boolean(key && key.length >= 12 && key !== 'your_gemini_api_key_here');
}

export async function evaluateTranslation(input) {
  if (!isGeminiConfigured()) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Make sure the file is named ".env" (NOT ".env.example") in your project root, add GEMINI_API_KEY=..., and restart the server.'
    );
    err.status = 503;
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey: readCleanApiKey() });
  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const prompt = buildEvaluationPrompt(input);

  let response;
  try {
    response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 220,
        // Disable hidden thinking tokens on Gemini 2.5 Flash for much faster responses
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA
      }
    });
  } catch (sdkErr) {
    const msg = sdkErr?.message || 'Unable to reach Google Gemini API.';
    const err = new Error(msg);
    err.status = msg.includes('429') ? 429 : 502;
    err.code = msg.includes('429') ? 'GEMINI_RATE_LIMIT' : 'GEMINI_API_ERROR';
    throw err;
  }

  const text = (response?.text || '').trim();
  if (!text) {
    const err = new Error('Gemini returned an empty response. Please try again.');
    err.status = 502;
    err.code = 'GEMINI_EMPTY_RESPONSE';
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    const stripped = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    try {
      parsed = JSON.parse(stripped);
    } catch {
      const err = new Error('Unable to parse Gemini evaluation response. Please try again.');
      err.status = 502;
      err.code = 'GEMINI_INVALID_JSON';
      throw err;
    }
  }

  return normalizeResult(parsed, input);
}
