import type { EvaluationResult, Language, PracticeSentence, TenseId, TenseMeta } from '../types';

const TENSE_RULES: Record<TenseId, { english: string; tanglish: string }> = {
  'simple-present': {
    english: 'Use Simple Present (S + V1/V1+s) for daily habits, routines, and universal facts.',
    tanglish: 'Daily habits, routines, universal facts-ku Simple Present (S + V1/V1+s) use pannanum.'
  },
  'present-continuous': {
    english: 'Use Present Continuous (am/is/are + V-ing) for actions happening right now.',
    tanglish: 'Ippo nadakkura action-ku Present Continuous (am/is/are + V-ing) use pannanum.'
  },
  'present-perfect': {
    english: 'Use Present Perfect (have/has + V3) for recently completed actions or life experience.',
    tanglish: 'Ippo dhaan mudinja action illana experience-ku Present Perfect (have/has + V3) use pannanum.'
  },
  'present-perfect-continuous': {
    english: 'Use Present Perfect Continuous (have/has been + V-ing) with "for/since" for ongoing duration.',
    tanglish: 'Munnaadi start aagi innum thodarum action-ku ("for/since") have/has been + V-ing use pannanum.'
  },
  'simple-past': {
    english: 'Use Simple Past (S + V2, or did not + V1) for completed past actions.',
    tanglish: 'Mudinja past action-ku Simple Past (S + V2, negative-ku did not + V1) use pannanum.'
  },
  'past-continuous': {
    english: 'Use Past Continuous (was/were + V-ing) for an action ongoing at a past moment.',
    tanglish: 'Past-la nadandhu kittu irundha action-ku Past Continuous (was/were + V-ing) use pannanum.'
  },
  'past-perfect': {
    english: 'Use Past Perfect (had + V3) for the earlier of two completed past actions.',
    tanglish: 'Rendu past action-la modhala mudinja action-ku Past Perfect (had + V3) use pannanum.'
  },
  'past-perfect-continuous': {
    english: 'Use Past Perfect Continuous (had been + V-ing) for duration before a past event.',
    tanglish: 'Oru past event-ku munnaadi thodarnthu nadandha action-ku had been + V-ing use pannanum.'
  },
  'simple-future': {
    english: 'Use Simple Future (will + V1) for future plans, promises, or predictions.',
    tanglish: 'Future-la nadakka pora action-ku Simple Future (will + V1) use pannanum.'
  },
  'future-continuous': {
    english: 'Use Future Continuous (will be + V-ing) for an action in progress at a future time.',
    tanglish: 'Future-la oru nerathula nadandhu kittu irukkum action-ku will be + V-ing use pannanum.'
  },
  'future-perfect': {
    english: 'Use Future Perfect (will have + V3) for an action finished before a future deadline.',
    tanglish: 'Future-la oru nerathukku munnaadi mudinjirukkum action-ku will have + V3 use pannanum.'
  },
  'future-perfect-continuous': {
    english: 'Use Future Perfect Continuous (will have been + V-ing) for ongoing duration up to a future point.',
    tanglish: 'Future-la oru time varaikkum evlo neram thodarnthu irukkum-nu solla will have been + V-ing use pannanum.'
  }
};

const CORRECT_PRAISE: Record<Language, string[]> = {
  english: [
    'Great job! Keep that flow going.',
    'Spot on! Clean grammar and clear meaning.',
    'Awesome! Your sentence sounds natural.',
    'Perfect! Ready for the next one?'
  ],
  tanglish: [
    'Semma! Exact-ah correct-ah solli irukka!',
    'Super! Grammar & meaning rendume mass!',
    'Kalakitta! Natural English sentence!',
    'Perfect! Next question polaamaa?'
  ]
};

const TRY_AGAIN_MSG: Record<Language, string[]> = {
  english: [
    'Almost there! Check the small fix below.',
    'Good effort! One quick tweak will make it shine.',
    'Nice try! Compare the words below.'
  ],
  tanglish: [
    'Super try! Keezha irukkura chinna fix paarunga.',
    'Konjam dhaan! Oru chinna change panna exact-ah varum.',
    'Paravailla! Easy-ah sari pannidalaam.'
  ]
};

// Equivalent phrase replacements (lowercased)
const PHRASE_EQUIVALENTS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'],
  [/\bit'll\b/g, 'it will'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'd\b/g, 'i had'],
  [/\byou'd\b/g, 'you had'],
  [/\bwe'd\b/g, 'we had'],
  [/\bthey'd\b/g, 'they had'],
  [/\bhe'd\b/g, 'he had'],
  [/\bshe'd\b/g, 'she had'],
  [/\b(he|she|it)'s\s+been\b/g, '$1 has been'],
  [/\b(he|she|it)'s\s+(got|eaten|gone|done|made|left|lost|seen|watched|finished|taken|written|read|come|run|worked|played|studied|prepared|started|opened|changed|replied|visited|bought|sold|given)\b/g, '$1 has $2'],
  [/\b(he|she|it)'s\b/g, '$1 is'],
  [/\b(\d+)\s*(am|pm)\b/g, '$1 $2'],
  [/\beveryday\b/g, 'every day'],
  [/\bdaily\b/g, 'every day'],
  [/\bright now\b/g, 'now'],
  [/\bat the moment\b/g, 'now'],
  [/\bhalf an hour\b/g, 'half hour'],
  [/\b30 minutes\b/g, 'half hour'],
  [/\bthirty minutes\b/g, 'half hour'],
  [/\bnext week's\b/g, 'next week'],
  [/\bclient's\b/g, 'client'],
  [/\bgot to\b/g, 'reached'],
  [/\barrived at\b/g, 'reached'],
  [/\bby the time\b/g, 'when'],
  [/\btelevision\b/g, 'tv'],
  [/\btheatre\b/g, 'theater'],
  [/\banalysing\b/g, 'analyzing'],
  [/\banalyse\b/g, 'analyze'],
  [/\bpractising\b/g, 'practicing'],
  [/\btravelling\b/g, 'traveling'],
  [/\bcolour\b/g, 'color'],
  [/\bfavourite\b/g, 'favorite'],
  [/\bprogramme\b/g, 'program'],
  [/\bcentre\b/g, 'center'],
  [/\bcancelled\b/g, 'canceled'],
  [/\blearnt\b/g, 'learned'],
  [/\bfilm\b/g, 'movie'],
  [/\bfilms\b/g, 'movies'],
  [/\bkids\b/g, 'children'],
  [/\bmother\b/g, 'mom'],
  [/\bmummy\b/g, 'mom'],
  [/\bfather\b/g, 'dad'],
  [/\bdaddy\b/g, 'dad'],
  [/\bexamination\b/g, 'exam'],
  [/\bexaminations\b/g, 'exams'],
  [/\bworkplace\b/g, 'office'],
  [/\btill\b/g, 'until'],
  [/\bphoto\b/g, 'picture'],
  [/\bphotos\b/g, 'pictures'],
  [/\bbicycle\b/g, 'bike'],
  [/\bresume\b/g, 'application'],
  [/\bcv\b/g, 'application'],
  [/\bzero\b/g, '0'],
  [/\bone\b/g, '1'],
  [/\btwo\b/g, '2'],
  [/\bthree\b/g, '3'],
  [/\bfour\b/g, '4'],
  [/\bfive\b/g, '5'],
  [/\bsix\b/g, '6'],
  [/\bseven\b/g, '7'],
  [/\beight\b/g, '8'],
  [/\bnine\b/g, '9'],
  [/\bten\b/g, '10']
];

const OPTIONAL_FILLER_WORDS = new Set(['a', 'an', 'the', 'very', 'really', 'please']);

function rawClean(input: string): string {
  return String(input || '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”"]/g, '')
    .toLowerCase()
    .replace(/[.!?,;:()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeText(input: string): string {
  let text = rawClean(input);
  for (const [pattern, replacement] of PHRASE_EQUIVALENTS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/'s\b/g, '').replace(/\s+/g, ' ').trim();
}

function tokenize(text: string): string[] {
  return text ? text.split(' ').filter(Boolean) : [];
}

function pick<T>(arr: T[], seed: string): T {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return arr[sum % arr.length];
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;
  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
  }
  return prev[n];
}

function lcsLength(a: string[], b: string[]): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}

function moveTimePhraseMatches(userNorm: string, refNorm: string): boolean {
  const timePhrases = [
    'every morning', 'every evening', 'every night', 'every day', 'every week',
    'yesterday evening', 'yesterday morning', 'yesterday night', 'yesterday',
    'last night', 'last week', 'last month', 'last year', 'next week', 'next month',
    'on weekends', 'these days', 'in recent years', 'since morning', 'since last year',
    'since 2020', 'since 9 am', 'for two hours', 'for 2 hours', 'for an hour',
    'for half hour', 'for six months', 'for 6 months', 'for a week', 'now',
    'at 8 am', 'at 10 am yesterday', 'tomorrow', 'before last year'
  ];
  for (const tp of timePhrases) {
    // ref ends with tp, user starts with tp
    if (refNorm.endsWith(` ${tp}`) && userNorm.startsWith(`${tp} `)) {
      const rCore = refNorm.slice(0, -(tp.length + 1)).trim();
      const uCore = userNorm.slice(tp.length + 1).trim();
      if (rCore === uCore) return true;
    }
    // ref starts with tp, user ends with tp
    if (refNorm.startsWith(`${tp} `) && userNorm.endsWith(` ${tp}`)) {
      const rCore = refNorm.slice(tp.length + 1).trim();
      const uCore = userNorm.slice(0, -(tp.length + 1)).trim();
      if (rCore === uCore) return true;
    }
  }
  return false;
}

// Check if two sentences are identical after swapping clauses around when/while/before/after
function clausesMatchReordered(userNorm: string, refNorm: string): boolean {
  const splitters = [' when ', ' while ', ' before ', ' after '];
  for (const sp of splitters) {
    if (refNorm.includes(sp) && userNorm.includes(sp)) {
      const refParts = refNorm.split(sp).map((s) => s.trim());
      const userParts = userNorm.split(sp).map((s) => s.trim());
      if (refParts.length === 2 && userParts.length === 2) {
        if (refParts[0] === userParts[1] && refParts[1] === userParts[0]) return true;
        // Also handle "before X, Y" vs "Y before X"
      }
    }
    const lead = sp.trim() + ' ';
    if (refNorm.startsWith(lead) && userNorm.includes(sp)) {
      const refBody = refNorm.slice(lead.length).trim();
      const [uMain, uSub] = userNorm.split(sp).map((s) => s.trim());
      if (uMain && uSub && refBody === `${uSub} ${uMain}`) return true;
    }
    if (userNorm.startsWith(lead) && refNorm.includes(sp)) {
      const userBody = userNorm.slice(lead.length).trim();
      const [rMain, rSub] = refNorm.split(sp).map((s) => s.trim());
      if (rMain && rSub && userBody === `${rSub} ${rMain}`) return true;
    }
  }
  return false;
}

// Checks tense verb structure strictly so reordered words with wrong tense never falsely pass
function hasTenseSignature(norm: string, tenseId: TenseId): boolean {
  switch (tenseId) {
    case 'simple-present':
      return !/\b(am|is|are|was|were)\s+\w+ing\b/.test(norm) && !/\b(will|had)\b/.test(norm);
    case 'present-continuous':
      return /\b(am|is|are)\b/.test(norm) && /\b\w+ing\b/.test(norm);
    case 'present-perfect':
      return /\b(have|has)\b/.test(norm) && !/\b(been|will|had)\b/.test(norm);
    case 'present-perfect-continuous':
      return /\b(have|has)\s+(?:not\s+)?been\b/.test(norm) && /\b\w+ing\b/.test(norm);
    case 'simple-past':
      return !/\b(am|is|are|will|have|has)\b/.test(norm);
    case 'past-continuous':
      return /\b(was|were)\b/.test(norm) && /\b\w+ing\b/.test(norm);
    case 'past-perfect':
      return /\bhad\b/.test(norm) && !/\bhad\s+(?:not\s+)?been\s+\w+ing\b/.test(norm);
    case 'past-perfect-continuous':
      return /\bhad\s+(?:not\s+)?been\b/.test(norm) && /\b\w+ing\b/.test(norm);
    case 'simple-future':
      return /\b(will|shall|going to)\b/.test(norm);
    case 'future-continuous':
      return /\bwill\s+(?:not\s+)?be\b/.test(norm) && /\b\w+ing\b/.test(norm);
    case 'future-perfect':
      return /\bwill\s+(?:not\s+)?have\b/.test(norm) && !/\bbeen\s+\w+ing\b/.test(norm);
    case 'future-perfect-continuous':
      return /\bwill\s+(?:not\s+)?have\s+been\b/.test(norm) && /\b\w+ing\b/.test(norm);
    default:
      return true;
  }
}

function diagnoseMistake(
  userTokens: string[],
  refTokens: string[],
  userNorm: string,
  tenseId: TenseId,
  lang: Language
): { mistakeType: string; explanation: string; score: number } {
  const isTa = lang === 'tanglish';
  const lcs = lcsLength(userTokens, refTokens);
  const ratio = refTokens.length > 0 ? lcs / Math.max(userTokens.length, refTokens.length) : 0;
  const baseScore = Math.max(15, Math.min(88, Math.round(ratio * 85 + (hasTenseSignature(userNorm, tenseId) ? 10 : 0))));

  // 1. Check tense auxiliary / structure first
  if (!hasTenseSignature(userNorm, tenseId)) {
    const auxHint: Record<TenseId, { en: string; ta: string; type: string }> = {
      'simple-present': {
        type: 'Tense Mistake',
        en: 'Avoid continuous/future helpers here; use the simple present verb form.',
        ta: 'Inga is/are+ing illana will venaam; simple present verb (V1/V1+s) use pannunga.'
      },
      'present-continuous': {
        type: 'Tense Mistake',
        en: 'Use "am / is / are + verb-ing" to show an action happening now.',
        ta: '"am / is / are + verb-ing" use pannunga.'
      },
      'present-perfect': {
        type: 'Tense Mistake',
        en: 'Use "have / has + V3 (past participle)" here.',
        ta: '"have / has + V3" form inga use pannunga.'
      },
      'present-perfect-continuous': {
        type: 'Tense Mistake',
        en: 'Use "have / has been + verb-ing" for ongoing duration.',
        ta: '"have / has been + verb-ing" use pannunga.'
      },
      'simple-past': {
        type: 'Tense Mistake',
        en: 'Use the past tense verb (V2), or "did not + V1" for negatives.',
        ta: 'Past tense verb (V2) use pannunga; negative-na "did not + V1".'
      },
      'past-continuous': {
        type: 'Tense Mistake',
        en: 'Use "was / were + verb-ing" for an ongoing past action.',
        ta: '"was / were + verb-ing" use pannunga.'
      },
      'past-perfect': {
        type: 'Tense Mistake',
        en: 'Use "had + V3" for the action that finished earlier.',
        ta: 'Modhala mudinja action-ku "had + V3" use pannunga.'
      },
      'past-perfect-continuous': {
        type: 'Tense Mistake',
        en: 'Use "had been + verb-ing" for duration before a past event.',
        ta: '"had been + verb-ing" use pannunga.'
      },
      'simple-future': {
        type: 'Tense Mistake',
        en: 'Use "will + base verb (V1)" for the future action.',
        ta: '"will + base verb (V1)" use pannunga.'
      },
      'future-continuous': {
        type: 'Tense Mistake',
        en: 'Use "will be + verb-ing" here.',
        ta: '"will be + verb-ing" use pannunga.'
      },
      'future-perfect': {
        type: 'Tense Mistake',
        en: 'Use "will have + V3" for an action finished before a future time.',
        ta: '"will have + V3" use pannunga.'
      },
      'future-perfect-continuous': {
        type: 'Tense Mistake',
        en: 'Use "will have been + verb-ing" here.',
        ta: '"will have been + verb-ing" use pannunga.'
      }
    };
    const h = auxHint[tenseId];
    return { mistakeType: h.type, explanation: isTa ? h.ta : h.en, score: Math.min(72, baseScore) };
  }

  // 2. Find exact missing & extra words to spot S-V agreement, typos, or wrong verb forms
  const refSet = [...refTokens];
  const unmatchedUser: string[] = [];
  for (const w of userTokens) {
    const idx = refSet.indexOf(w);
    if (idx !== -1) refSet.splice(idx, 1);
    else unmatchedUser.push(w);
  }
  const missingRef = refSet;

  // Single word replaced (likely spelling, verb form, or subject-verb agreement!)
  if (unmatchedUser.length === 1 && missingRef.length === 1) {
    const u = unmatchedUser[0];
    const r = missingRef[0];
    const dist = levenshtein(u, r);

    // Subject-verb / helper pair mismatch
    const svPairs = new Set([
      'is:are', 'are:is', 'was:were', 'were:was', 'have:has', 'has:have',
      'do:does', 'does:do', 'am:is', 'is:am', 'am:are', 'are:am'
    ]);
    if (svPairs.has(`${u}:${r}`)) {
      return {
        mistakeType: 'Subject-Verb Agreement',
        explanation: isTa
          ? `Inga '${u}'-ku pathila '${r}' use pannunga.`
          : `Use '${r}' instead of '${u}' to match the subject.`,
        score: Math.max(76, baseScore)
      };
    }

    // Close spelling typo
    if (dist <= 2 && Math.max(u.length, r.length) >= 4) {
      // Verb ending check (e.g., go -> goes, work -> worked)
      if (r === `${u}s` || r === `${u}es` || u === `${r}s` || u === `${r}es`) {
        return {
          mistakeType: 'Subject-Verb Agreement',
          explanation: isTa
            ? `Verb form-ah '${u}'-lendhu '${r}'-ah maathunga.`
            : `Change '${u}' to '${r}' to match the subject.`,
          score: Math.max(78, baseScore)
        };
      }
      return {
        mistakeType: 'Spelling',
        explanation: isTa
          ? `Spelling fix: '${u}' illa, '${r}' nu ezhudhunga.`
          : `Spelling fix: write '${r}' instead of '${u}'.`,
        score: Math.max(82, baseScore)
      };
    }

    return {
      mistakeType: 'Word Choice',
      explanation: isTa
        ? `'${u}'-ku pathila '${r}' use pannunga.`
        : `Replace '${u}' with '${r}'.`,
      score: Math.max(70, baseScore)
    };
  }

  // Exact same words, wrong order (e.g. unnatural word order)
  if (unmatchedUser.length === 0 && missingRef.length === 0) {
    return {
      mistakeType: 'Word Order',
      explanation: isTa
        ? 'Words ellam correct, aana order konjam maathunga — correct sentence paarunga.'
        : 'All the right words are there — adjust the word order to match the sentence below.',
      score: Math.max(80, baseScore)
    };
  }

  // Missing 1–2 words
  if (unmatchedUser.length === 0 && missingRef.length >= 1 && missingRef.length <= 2) {
    const missStr = missingRef.map((w) => `'${w}'`).join(', ');
    return {
      mistakeType: 'Missing Word',
      explanation: isTa
        ? `${missStr} inga miss aagirukku — adha add pannunga.`
        : `Add the missing word${missingRef.length > 1 ? 's' : ''}: ${missStr}.`,
      score: Math.max(68, baseScore)
    };
  }

  // Extra 1–2 words
  if (missingRef.length === 0 && unmatchedUser.length >= 1 && unmatchedUser.length <= 2) {
    const extraStr = unmatchedUser.map((w) => `'${w}'`).join(', ');
    return {
      mistakeType: 'Extra Word',
      explanation: isTa
        ? `Extra word ${extraStr} remove pannunga.`
        : `Remove the extra word${unmatchedUser.length > 1 ? 's' : ''}: ${extraStr}.`,
      score: Math.max(72, baseScore)
    };
  }

  // Multiple differences — show top concise fix
  const keyChanges: string[] = [];
  if (missingRef.length > 0) {
    const preview = missingRef.slice(0, 3).map((w) => `'${w}'`).join(', ');
    keyChanges.push(isTa ? `${preview} add pannunga` : `include ${preview}`);
  }
  if (unmatchedUser.length > 0 && keyChanges.length === 0) {
    const preview = unmatchedUser.slice(0, 2).map((w) => `'${w}'`).join(', ');
    keyChanges.push(isTa ? `${preview} check pannunga` : `check ${preview}`);
  } else if (unmatchedUser.length > 0) {
    const preview = unmatchedUser.slice(0, 2).map((w) => `'${w}'`).join(', ');
    keyChanges.push(isTa ? `${preview} maathunga` : `replace ${preview}`);
  }

  return {
    mistakeType: ratio < 0.35 ? 'Meaning / Structure' : 'Grammar & Wording',
    explanation: keyChanges.join(' · ') + '.',
    score: baseScore
  };
}

export function evaluateLocally(params: {
  sentence: PracticeSentence;
  tense: TenseMeta;
  userAnswer: string;
  explanationLanguage: Language;
}): EvaluationResult {
  const { sentence, tense, userAnswer, explanationLanguage } = params;
  const trimmed = userAnswer.trim();
  const isTa = explanationLanguage === 'tanglish';

  const userNorm = normalizeText(trimmed);
  const refNorm = normalizeText(sentence.englishRef);

  const userTokens = tokenize(userNorm);
  const refTokens = tokenize(refNorm);

  // 1. Exact normalized match (handles case, punctuation, contractions, UK/US, common synonyms!)
  if (userNorm === refNorm) {
    return {
      is_correct: true,
      score: 100,
      submitted_answer: trimmed,
      correct_answer: sentence.englishRef,
      mistake_type: 'None',
      explanation: '',
      tense_feedback: '',
      encouragement: pick(CORRECT_PRAISE[explanationLanguage], sentence.id)
    };
  }

  // 2. Same meaning with natural clause / time-phrase reordering + valid tense structure
  const coreUser = userTokens.filter((w) => !OPTIONAL_FILLER_WORDS.has(w));
  const coreRef = refTokens.filter((w) => !OPTIONAL_FILLER_WORDS.has(w));
  const isValidReordered =
    hasTenseSignature(userNorm, tense.id) &&
    (clausesMatchReordered(userNorm, refNorm) || moveTimePhraseMatches(userNorm, refNorm));

  if (isValidReordered) {
    return {
      is_correct: true,
      score: 98,
      submitted_answer: trimmed,
      correct_answer: trimmed.endsWith('.') || trimmed.endsWith('?') ? trimmed : `${trimmed}.`,
      mistake_type: 'None',
      explanation: '',
      tense_feedback: '',
      encouragement: pick(CORRECT_PRAISE[explanationLanguage], trimmed)
    };
  }

  // 3. Only optional article/filler difference (e.g. "very delicious" vs "delicious") with valid tense
  if (
    hasTenseSignature(userNorm, tense.id) &&
    coreUser.length >= 3 &&
    coreUser.join(' ') === coreRef.join(' ')
  ) {
    // Wait: still catch missing essential "the/a" for short beginner sentences if user skipped "a" completely?
    // Keeping it forgiving for natural equivalents like "very delicious" vs "delicious".
    const diffWords = [
      ...userTokens.filter((w) => !refTokens.includes(w)),
      ...refTokens.filter((w) => !userTokens.includes(w))
    ];
    if (diffWords.every((w) => w === 'very' || w === 'really' || w === 'please')) {
      return {
        is_correct: true,
        score: 96,
        submitted_answer: trimmed,
        correct_answer: sentence.englishRef,
        mistake_type: 'None',
        explanation: '',
        tense_feedback: '',
        encouragement: pick(CORRECT_PRAISE[explanationLanguage], trimmed)
      };
    }
  }

  // 4. Diagnose mistake cleanly in English or Tanglish
  const diagnosis = diagnoseMistake(userTokens, refTokens, userNorm, tense.id, explanationLanguage);
  const rule = TENSE_RULES[tense.id];

  return {
    is_correct: false,
    score: diagnosis.score,
    submitted_answer: trimmed,
    correct_answer: sentence.englishRef,
    mistake_type: diagnosis.mistakeType,
    explanation: diagnosis.explanation,
    tense_feedback: isTa ? rule.tanglish : rule.english,
    encouragement: pick(TRY_AGAIN_MSG[explanationLanguage], trimmed)
  };
}
