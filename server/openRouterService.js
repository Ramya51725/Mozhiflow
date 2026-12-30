function readCleanKey(name) {
  return (process.env[name] || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function isOpenRouterConfigured() {
  const key = readCleanKey('OPENROUTER_API_KEY');
  return Boolean(key && key.length >= 16 && key !== 'your_openrouter_api_key_here');
}

export function getOpenRouterModel() {
  return (process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini').trim();
}

function buildEvaluationPrompt({ tamilSentence, tanglishSentence, englishReference, tenseName, userAnswer, explanationLanguage }) {
  const isTanglish = explanationLanguage === 'tanglish';
  const langRule = isTanglish
    ? `LANGUAGE: STRICT TANGLISH ONLY (Tamil sentence structure written in English letters). Keep ONLY the quoted English words/corrections and tense name in English; every other word MUST be Tanglish!
Good examples:
- explanation: "'student' plural, adhanala 'were' podanum; 'is arriver' badhila 'came' use pannanum."
- tense_feedback: "Past-la oru seyal nadandhutu irukkumbodhu innoru seyal nadandhaa Past Continuous use pannanum."
- encouragement: "Nalla try! Adutha question-la correct pannalaam."`
    : 'LANGUAGE: Very simple, short English (1 line each).';

  return `You are an expert Tamil-to-English grammar checker. Be concise and fast.

Tamil: "${tamilSentence}"
Tanglish: "${tanglishSentence}"
Tense: "${tenseName}"
Ref: "${englishReference}"
Student: "${userAnswer}"

Rules:
- Accept valid alternative translations. Ignore minor case/punctuation.
- Check meaning, tense ("${tenseName}"), grammar, subject-verb agreement, verb form, spelling.
- If is_correct is true: set mistake_type="None", explanation="", tense_feedback="". encouragement must praise them (e.g. "Semma! Correct-ah solli irukka!" or "Great job!").
- If is_correct is false: keep explanation to 1 SHORT sentence (what to fix). Keep tense_feedback to 1 SHORT line (where to use "${tenseName}").
- ${langRule}
- Never copy the wrong-answer encouragement when is_correct is true!
- Echo submitted_answer exactly.

Return ONLY valid JSON with these exact keys:
{
  "is_correct": true,
  "score": 100,
  "submitted_answer": "...",
  "correct_answer": "...",
  "mistake_type": "None",
  "explanation": "",
  "tense_feedback": "",
  "encouragement": "..."
}`;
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

function safeParseJson(rawText) {
  const trimmed = String(rawText || '').trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const cleaned = trimmed.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Invalid JSON');
  }
}

export async function evaluateWithOpenRouter(input) {
  if (!isOpenRouterConfigured()) {
    const err = new Error(
      'OPENROUTER_API_KEY is not configured in .env. Add OPENROUTER_API_KEY=sk-or-... to .env and restart the server.'
    );
    err.status = 503;
    err.code = 'OPENROUTER_NOT_CONFIGURED';
    throw err;
  }

  const apiKey = readCleanKey('OPENROUTER_API_KEY');
  const model = getOpenRouterModel();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  let response;
  try {
    response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'MozhiFlow'
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 240,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You respond ONLY with a single valid JSON object. No markdown fences, no extra prose.'
          },
          {
            role: 'user',
            content: buildEvaluationPrompt(input)
          }
        ]
      })
    });
  } catch (netErr) {
    const isAbort = netErr && netErr.name === 'AbortError';
    const err = new Error(isAbort ? 'OpenRouter timed out. Please try again.' : 'Could not reach OpenRouter API.');
    err.status = 502;
    err.code = isAbort ? 'OPENROUTER_TIMEOUT' : 'OPENROUTER_NETWORK_ERROR';
    throw err;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    let providerMessage = '';
    try {
      const errBody = await response.json();
      providerMessage = errBody?.error?.message || '';
    } catch {
      // ignore non-JSON body
    }
    const err = new Error(
      `OpenRouter error (${response.status}): ${providerMessage || 'Check your OPENROUTER_API_KEY and OPENROUTER_MODEL.'}`
    );
    err.status = response.status === 429 ? 429 : 502;
    err.code = response.status === 429 ? 'OPENROUTER_RATE_LIMIT' : 'OPENROUTER_API_ERROR';
    throw err;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    const err = new Error('OpenRouter returned an empty response. Please try again.');
    err.status = 502;
    err.code = 'OPENROUTER_EMPTY_RESPONSE';
    throw err;
  }

  let parsed;
  try {
    parsed = safeParseJson(content);
  } catch {
    const err = new Error('Could not parse OpenRouter JSON response. Please try again.');
    err.status = 502;
    err.code = 'OPENROUTER_INVALID_JSON';
    throw err;
  }

  return normalizeResult(parsed, input);
}
