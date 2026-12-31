import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown, Volume2, VolumeX, X } from 'lucide-react';
import { MozhiMascot, type MascotMood } from './MozhiMascot';

export const TOUR_STORAGE_KEY = 'mozhiflow_spotlight_tour_v1';

type TourVoiceLang = 'english' | 'tamil';

interface WelcomeTourProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SpotlightStep {
  id: string;
  selector: string;
  mood: MascotMood;
  accent: string;
  title: { english: string; tamil: string };
  text: { english: string; tamil: string };
  speech: { english: string; tamil: string };
}

const STEPS: SpotlightStep[] = [
  {
    id: 'time-rail',
    selector: '[data-tour="time-rail"]',
    mood: 'excited',
    accent: '#7C3AED',
    title: {
      english: '1. Pick Past, Present, or Future',
      tamil: '1. காலம் தேர்வு செய்யுங்கள்'
    },
    text: {
      english: 'Click Past, Present, or Future to explore its 4 tenses with a fresh color mood.',
      tamil: 'கடந்த காலம் (Past), நிகழ்காலம் (Present), அல்லது எதிர்காலம் (Future) என்பதை கிளிக் செய்யுங்கள்.'
    },
    speech: {
      english: 'Hey there! Welcome to MozhiFlow! First, just tap Past, Present, or Future up here to pick the time you want to practice.',
      tamil: 'ஹாய்! MozhiFlow-க்கு அன்புடன் வரவேற்கிறோம்! முதலில் மேலே உள்ள பட்டியில் Past, Present, அல்லது Future என்பதைத் தேர்வு செய்யுங்கள்.'
    }
  },
  {
    id: 'tense-list',
    selector: '[data-tour="tense-list"]',
    mood: 'thinking',
    accent: '#10B981',
    title: {
      english: '2. Click Any Tense to Preview',
      tamil: '2. எந்த Tense-ஐயும் கிளிக் செய்யுங்கள்'
    },
    text: {
      english: 'Click a tense here to preview its rule & example — it stays on this screen until you press Start Practice.',
      tamil: 'இங்கு எந்த Tense-ஐயும் கிளிக் செய்து அதன் விதி மற்றும் உதாரணத்தைப் பாருங்கள்.'
    },
    speech: {
      english: 'Great! Now click any tense on the left side. It will gently show you the rule right here without rushing you.',
      tamil: 'அருமை! இப்போது இடதுபுறத்தில் உள்ள எந்த டென்ஸையும் கிளிக் செய்யுங்கள். அதன் விதி மற்றும் உதாரணம் இங்கே உடனே தெரியும்.'
    }
  },
  {
    id: 'preview-stage',
    selector: '[data-tour="preview-stage"]',
    mood: 'idle',
    accent: '#312E81',
    title: {
      english: '3. Timeline & Sample Sentence',
      tamil: '3. காலக்கோடு & உதாரணம்'
    },
    text: {
      english: 'See where the action sits in time, the grammar formula, and a real Tamil ↔ English example.',
      tamil: 'வாக்கியத்தின் இலக்கண விதியையும், காலக்கோட்டையும், தமிழ் மற்றும் ஆங்கில உதாரணத்தையும் இங்கே காணலாம்.'
    },
    speech: {
      english: 'Look how simple this is! You can see the timeline, the easy formula, and a real example sentence before you start.',
      tamil: 'இதோ பாருங்கள்! பயிற்சி தொடங்குவதற்கு முன்பே காலக்கோடு, எளிமையான சூத்திரம், மற்றும் ஒரு நல்ல உதாரண வாக்கியத்தைப் பார்க்கலாம்.'
    }
  },
  {
    id: 'start-practice',
    selector: '[data-tour="start-practice"]',
    mood: 'happy',
    accent: '#10B981',
    title: {
      english: '4. Start Practice & Pick Level',
      tamil: '4. பயிற்சியைத் தொடங்குங்கள்'
    },
    text: {
      english: 'Press Start Practice to choose Basic, Medium, or Hard questions with instant AI feedback.',
      tamil: 'Start Practice அழுத்தி Basic, Medium, அல்லது Hard நிலையைத் தேர்வு செய்து பயிற்சி தொடங்குங்கள்.'
    },
    speech: {
      english: 'Whenever you feel ready, tap Start Practice! Pick Basic, Medium, or Hard, and I will cheer you on with friendly feedback.',
      tamil: 'நீங்கள் தயாரானதும் Start Practice பட்டனை அழுத்துங்கள்! Basic, Medium, அல்லது Hard தேர்வு செய்து ஜாலியா பயிற்சி செய்யலாம்.'
    }
  },
  {
    id: 'lang-toggle',
    selector: '[data-tour="lang-toggle"]',
    mood: 'excited',
    accent: '#7C3AED',
    title: {
      english: '5. Switch English or Tanglish',
      tamil: '5. English / Tanglish மாற்றுங்கள்'
    },
    text: {
      english: 'Use this toggle anytime to switch practice prompts and AI explanations without losing your question.',
      tamil: 'எப்போது வேண்டுமானாலும் இந்தப் பட்டன் மூலம் English அல்லது Tanglish விளக்கத்திற்கு மாறலாம்.'
    },
    speech: {
      english: 'And anytime you want, flip this little toggle to switch between English and Tanglish explanations. You are going to do amazing! Let us begin!',
      tamil: 'எப்போது வேண்டுமானாலும் இந்தப் பட்டனை கிளிக் செய்து English அல்லது Tanglish விளக்கத்திற்கு மாறலாம். உங்களால் நிச்சயம் முடியும்! வாங்க ஆரம்பிக்கலாம்!'
    }
  }
];

const VOICE_PREF_KEY = 'mozhiflow_tour_voice_v1';

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const FEMALE_EN_HINTS = [
  'neerja', 'aria', 'ava', 'jenny', 'emma', 'sonia', 'samantha', 'karen', 'moira',
  'tessa', 'veena', 'heera', 'zira', 'hazel', 'susan', 'linda', 'natasha', 'libby',
  'clara', 'victoria', 'allison', 'female'
];

const FEMALE_TA_HINTS = ['pallavi', 'kani', 'venba', 'female', 'woman', 'priya', 'ananya'];

const MALE_HINTS = [
  'david', 'mark', 'george', 'ravi', 'prabhat', 'valluvar', 'kumar', 'arjun',
  'daniel', 'richard', 'james', 'guy', 'ryan', 'andrew', 'brian', 'christopher',
  'eric', 'roger', 'steffan', 'william', 'connor', 'liam', 'male'
];

/**
 * Strongly prioritize warm, natural FEMALE human-like voices for BOTH English & Tamil.
 */
function scoreVoice(v: SpeechSynthesisVoice, lang: TourVoiceLang): number {
  const name = v.name.toLowerCase();
  const code = v.lang.toLowerCase();
  const matchesLang = lang === 'tamil' ? code.startsWith('ta') : code.startsWith('en');
  if (!matchesLang) return -1;

  let score = 0;
  const isNatural = name.includes('natural') || name.includes('online') || name.includes('neural');
  if (isNatural) score += 80;
  if (name.includes('google')) score += 45;
  if (name.includes('google uk english female')) score += 40;

  const isKnownMale = MALE_HINTS.some((m) => new RegExp(`\\b${m}\\b`, 'i').test(name));
  if (isKnownMale) score -= 90;

  if (lang === 'english') {
    if (FEMALE_EN_HINTS.some((f) => new RegExp(`\\b${f}\\b`, 'i').test(name))) score += 55;
    if (code === 'en-in') score += 26;
    else if (code === 'en-gb') score += 16;
    else if (code === 'en-us') score += 12;
  } else {
    if (FEMALE_TA_HINTS.some((f) => new RegExp(`\\b${f}\\b`, 'i').test(name))) score += 70;
    if (code === 'ta-in') score += 24;
  }

  return score;
}

function getRankedVoices(lang: TourVoiceLang): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const scored = window.speechSynthesis
    .getVoices()
    .map((v) => ({ v, s: scoreVoice(v, lang) }))
    .filter((x) => x.s > -100 && (lang === 'tamil' ? x.v.lang.toLowerCase().startsWith('ta') : x.v.lang.toLowerCase().startsWith('en')))
    .sort((a, b) => b.s - a.s);
  return scored.map((x) => x.v);
}

function loadSavedVoiceUri(lang: TourVoiceLang): string {
  try {
    const raw = localStorage.getItem(VOICE_PREF_KEY);
    if (!raw) return '';
    const obj = JSON.parse(raw) as Partial<Record<TourVoiceLang, string>>;
    return obj[lang] || '';
  } catch {
    return '';
  }
}

function saveVoiceUri(lang: TourVoiceLang, uri: string) {
  try {
    const raw = localStorage.getItem(VOICE_PREF_KEY);
    const obj = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    obj[lang] = uri;
    localStorage.setItem(VOICE_PREF_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

function speakText(text: string, lang: TourVoiceLang, preferredUri = '') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const ranked = getRankedVoices(lang);
    const chosen = (preferredUri && ranked.find((v) => v.voiceURI === preferredUri)) || ranked[0];

    utter.lang = lang === 'tamil' ? 'ta-IN' : 'en-IN';
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    }
    // Warm, friendly, human female speaking cadence
    utter.rate = lang === 'tamil' ? 0.94 : 0.96;
    utter.pitch = lang === 'tamil' ? 1.12 : 1.09;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors in unsupported browsers
  }
}

function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function WelcomeTour({ isOpen, onClose }: WelcomeTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [voiceLang, setVoiceLang] = useState<TourVoiceLang>('english');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });

  // Refresh ranked browser voices whenever voices finish loading or voice language changes
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const sync = () => {
      const ranked = getRankedVoices(voiceLang);
      setAvailableVoices(ranked);
      const saved = loadSavedVoiceUri(voiceLang);
      if (saved && ranked.some((v) => v.voiceURI === saved)) {
        setSelectedVoiceUri(saved);
      } else {
        setSelectedVoiceUri(ranked[0]?.voiceURI || '');
      }
    };
    sync();
    window.speechSynthesis.addEventListener?.('voiceschanged', sync);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', sync);
  }, [voiceLang]);

  const step = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;

  // Reset to step 0 when opened
  useEffect(() => {
    if (isOpen) {
      setStepIdx(0);
    } else {
      stopSpeech();
    }
  }, [isOpen]);

  // Measure target element rect & scroll it comfortably into view
  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    const el = document.querySelector(step.selector);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 10;
    setRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(window.innerWidth - 16, r.width + pad * 2),
      height: Math.min(window.innerHeight - 16, r.height + pad * 2)
    });
  }, [isOpen, step.selector]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = document.querySelector(step.selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
    const t1 = setTimeout(measureTarget, 80);
    const t2 = setTimeout(measureTarget, 340);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, step.selector, measureTarget]);

  // Narrate current step automatically (uses its own EN / தமிழ் switch — does NOT touch app language!)
  useEffect(() => {
    if (!isOpen) return;
    if (voiceEnabled) {
      const timer = setTimeout(() => {
        speakText(step.speech[voiceLang], voiceLang, selectedVoiceUri);
      }, 220);
      return () => clearTimeout(timer);
    }
    stopSpeech();
  }, [isOpen, stepIdx, voiceLang, voiceEnabled, selectedVoiceUri, step.speech]);

  // Stop voice on unmount
  useEffect(() => () => stopSpeech(), []);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (stepIdx < STEPS.length - 1) setStepIdx((s) => s + 1);
        else {
          stopSpeech();
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        setStepIdx((s) => s - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, stepIdx, onClose]);

  if (!isOpen) return null;

  // Compute smart tooltip coordinates so Mozhi sits right next to the highlighted element without clipping
  const tooltipW = Math.min(360, viewport.w - 24);
  const isMobile = viewport.w < 768;

  let tooltipStyle: { top?: number; bottom?: number; left: number; width: number };
  if (isMobile || !rect) {
    tooltipStyle = {
      bottom: 16,
      left: (viewport.w - tooltipW) / 2,
      width: tooltipW
    };
  } else {
    const spaceBelow = viewport.h - (rect.top + rect.height);
    const spaceAbove = rect.top;
    const spaceRight = viewport.w - (rect.left + rect.width);

    if (rect.height > viewport.h * 0.35 && spaceRight > tooltipW + 30) {
      // Place to the right of tall vertical targets (e.g. tense spine)
      tooltipStyle = {
        top: Math.max(20, Math.min(viewport.h - 290, rect.top + 12)),
        left: rect.left + rect.width + 20,
        width: tooltipW
      };
    } else if (spaceBelow >= 270) {
      tooltipStyle = {
        top: rect.top + rect.height + 16,
        left: Math.max(16, Math.min(viewport.w - tooltipW - 16, rect.left + rect.width / 2 - tooltipW / 2)),
        width: tooltipW
      };
    } else if (spaceAbove >= 270) {
      tooltipStyle = {
        top: Math.max(16, rect.top - 260),
        left: Math.max(16, Math.min(viewport.w - tooltipW - 16, rect.left + rect.width / 2 - tooltipW / 2)),
        width: tooltipW
      };
    } else {
      tooltipStyle = {
        bottom: 20,
        left: (viewport.w - tooltipW) / 2,
        width: tooltipW
      };
    }
  }

  const handleClose = () => {
    stopSpeech();
    onClose();
  };

  const handleNext = () => {
    if (isLast) handleClose();
    else setStepIdx((s) => s + 1);
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="spotlight-tour-title">
      {/* Click-outside catcher (keeps spotlight smoothly visible) */}
      <div className="fixed inset-0" onClick={handleClose} />

      {/* Animated Glowing Spotlight Cutout that Glides to Every Real Element */}
      {rect ? (
        <motion.div
          initial={false}
          animate={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className="fixed rounded-3xl pointer-events-none border-2 border-white/90"
          style={{
            boxShadow: '0 0 0 9999px rgba(15, 13, 42, 0.62), 0 0 0 6px rgba(124, 58, 237, 0.45)'
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-indigoDeep/60 backdrop-blur-[2px] pointer-events-none" />
      )}

      {/* Gliding Mozhi Coachmark Tooltip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{
          opacity: 1,
          scale: 1,
          top: tooltipStyle.top ?? 'auto',
          bottom: tooltipStyle.bottom ?? 'auto',
          left: tooltipStyle.left
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        style={{ width: tooltipStyle.width }}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-10 rounded-[1.75rem] bg-white border border-indigo-100 shadow-2xl p-4 sm:p-5 space-y-3.5"
      >
        {/* Top Row: Step Badge + Independent EN/தமிழ் Voice Toggle + Audio Mute + Close */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-violetBrand bg-violet-50 px-2.5 py-1 rounded-full">
            {stepIdx + 1} / {STEPS.length}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Independent Tour Voice Language (does NOT change app's practice toggle!) */}
            <div className="inline-flex p-0.5 rounded-xl bg-surfaceLav border border-indigo-100">
              {(['english', 'tamil'] as TourVoiceLang[]).map((vl) => (
                <button
                  key={vl}
                  type="button"
                  onClick={() => setVoiceLang(vl)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                    voiceLang === vl
                      ? 'bg-indigoDeep text-white'
                      : 'text-indigoDeep/55 hover:text-indigoDeep'
                  }`}
                >
                  {vl === 'english' ? 'EN' : 'தமிழ்'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (voiceEnabled) {
                  stopSpeech();
                  setVoiceEnabled(false);
                } else {
                  setVoiceEnabled(true);
                  speakText(step.speech[voiceLang], voiceLang, selectedVoiceUri);
                }
              }}
              title={voiceEnabled ? 'Mute voice' : 'Play voice'}
              aria-label={voiceEnabled ? 'Mute tour voice' : 'Unmute tour voice'}
              className="h-7 w-7 rounded-full grid place-items-center bg-surfaceLav text-indigoDeep/70 hover:text-violetBrand transition-colors"
            >
              {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            {availableVoices.length > 1 && (
              <button
                type="button"
                onClick={() => setShowVoiceMenu((s) => !s)}
                title="Change voice"
                aria-label="Change narrator voice"
                className={`h-7 px-1.5 rounded-full inline-flex items-center gap-0.5 text-[10px] font-bold transition-colors ${
                  showVoiceMenu ? 'bg-violet-100 text-violetBrand' : 'bg-surfaceLav text-indigoDeep/65 hover:text-violetBrand'
                }`}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Skip tour"
              className="h-7 w-7 rounded-full grid place-items-center text-indigoDeep/45 hover:text-indigoDeep hover:bg-surfaceLav transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional Compact Voice Selector */}
        {showVoiceMenu && availableVoices.length > 1 && (
          <div className="rounded-xl bg-surfaceLav border border-indigo-100 p-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-indigoDeep/45 mb-1">
              {voiceLang === 'tamil' ? 'தமிழ் குரல் தேர்வு' : 'Pick Narrator Voice'}
            </label>
            <select
              value={selectedVoiceUri}
              onChange={(e) => {
                const uri = e.target.value;
                setSelectedVoiceUri(uri);
                saveVoiceUri(voiceLang, uri);
                setVoiceEnabled(true);
                speakText(step.speech[voiceLang], voiceLang, uri);
              }}
              className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-indigoDeep focus:outline-none focus:ring-2 focus:ring-violetBrand/30"
            >
              {availableVoices.slice(0, 12).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace(/Microsoft |Online \(Natural\) /g, '')} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Mascot + Message */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${step.id}-${voiceLang}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="flex items-start gap-3"
          >
            <MozhiMascot mood={step.mood} size="sm" accentColor={step.accent} />
            <div className="min-w-0 space-y-1">
              <h3
                id="spotlight-tour-title"
                className={`font-display text-base font-extrabold text-indigoDeep leading-snug ${
                  voiceLang === 'tamil' ? 'font-tamil' : ''
                }`}
              >
                {step.title[voiceLang]}
              </h3>
              <p
                className={`text-xs sm:text-[13px] text-indigoDeep/70 leading-relaxed ${
                  voiceLang === 'tamil' ? 'font-tamil' : ''
                }`}
              >
                {step.text[voiceLang]}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {isFirst ? (
            <button
              type="button"
              onClick={handleClose}
              className="text-xs font-semibold text-indigoDeep/45 hover:text-indigoDeep px-2 py-1.5"
            >
              {voiceLang === 'tamil' ? 'தவிர்' : 'Skip'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIdx((s) => s - 1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigoDeep/65 hover:text-indigoDeep px-2.5 py-1.5 rounded-xl hover:bg-surfaceLav"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}

          {/* Tiny step dots */}
          <div className="flex items-center gap-1">
            {STEPS.map((s, i) => (
              <span
                key={s.id}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  i === stepIdx ? 'w-4 bg-violetBrand' : 'w-1.5 bg-indigo-200'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-display text-xs font-bold text-white bg-gradient-to-r from-indigoDeep to-violetBrand shadow-sm hover:brightness-110 active:scale-[0.97] transition-all"
          >
            <span>{isLast ? (voiceLang === 'tamil' ? 'தொடங்கு!' : 'Got it!') : 'Next'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
