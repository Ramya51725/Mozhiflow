import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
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
      tamil: 'வணக்கம்! MozhiFlow-க்கு அன்புடன் வரவேற்கிறோம்! முதலில் மேலே உள்ள பட்டியில் Past, Present, அல்லது Future என்பதைத் தேர்வு செய்யுங்கள்.'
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
      tamil: 'இதோ பாருங்கள்! பயிற்சி தொடங்குவதற்கு முன்பே காலக்கோடு, எளிமையான சூத்திரம், மற்றும் ஒரு உதாரண வாக்கியத்தைப் பார்க்கலாம்.'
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
      tamil: 'நீங்கள் தயாரானதும் Start Practice பட்டனை அழுத்துங்கள்! Basic, Medium, அல்லது Hard தேர்வு செய்து ஜாலியாக பயிற்சி செய்யலாம்.'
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

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

// Shared audio controller + preloaded clip cache for instant 0ms step & language switching
let activeAudio: HTMLAudioElement | null = null;
let playTicket = 0;
const preloadedAudio = new Map<string, HTMLAudioElement>();

function buildTtsUrl(text: string, lang: TourVoiceLang) {
  return `/api/tts?v=3&lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`;
}

function getOrPreloadAudio(text: string, lang: TourVoiceLang): HTMLAudioElement {
  const url = buildTtsUrl(text, lang);
  let audio = preloadedAudio.get(url);
  if (!audio) {
    audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    audio.load();
    preloadedAudio.set(url, audio);
  }
  return audio;
}

function preloadAllTourClips() {
  if (typeof window === 'undefined') return;
  // Preload active language first (English), then Tamil in background
  for (const lang of ['english', 'tamil'] as TourVoiceLang[]) {
    for (const s of STEPS) {
      getOrPreloadAudio(s.speech[lang], lang);
    }
  }
}

function stopSpeech() {
  playTicket += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function fallbackBrowserSpeak(text: string, lang: TourVoiceLang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) =>
      lang === 'tamil'
        ? v.lang.toLowerCase().startsWith('ta')
        : v.lang.toLowerCase().startsWith('en') && /\b(neerja|aria|jenny|female|samantha)\b/i.test(v.name)
    );
    if (match) {
      utter.voice = match;
      utter.lang = match.lang;
    } else {
      utter.lang = lang === 'tamil' ? 'ta-IN' : 'en-IN';
    }
    utter.rate = 0.95;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore
  }
}

async function speakText(text: string, lang: TourVoiceLang) {
  stopSpeech();
  const ticket = playTicket;

  try {
    const audio = getOrPreloadAudio(text, lang);
    audio.currentTime = 0;
    audio.playbackRate = 1.04;
    activeAudio = audio;
    audio.onerror = () => {
      if (ticket !== playTicket) return;
      activeAudio = null;
      fallbackBrowserSpeak(text, lang);
    };
    await audio.play();
  } catch {
    if (ticket !== playTicket) return;
    activeAudio = null;
    fallbackBrowserSpeak(text, lang);
  }
}

export function WelcomeTour({ isOpen, onClose }: WelcomeTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [voiceLang, setVoiceLang] = useState<TourVoiceLang>('english');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [tooltipH, setTooltipH] = useState(220);

  // Track real natural tooltip height so placement picks a side that truly fits without overlapping
  useLayoutEffect(() => {
    if (!isOpen || !tooltipRef.current) return;
    const h = Math.min(tooltipRef.current.scrollHeight + 2, window.innerHeight - 24);
    if (h > 80 && Math.abs(h - tooltipH) > 4) setTooltipH(h);
  }, [isOpen, stepIdx, voiceLang, tooltipH]);

  const step = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;

  // Lock background page interaction & scrolling while tour is active
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Reset to step 0 when opened & preload all EN & Tamil clips for instant 0ms switching!
  useEffect(() => {
    if (isOpen) {
      setStepIdx(0);
      preloadAllTourClips();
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
      const r = el.getBoundingClientRect();
      const offscreen = r.top < 12 || r.bottom > window.innerHeight - 12;
      if (offscreen) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }
    const raf = requestAnimationFrame(measureTarget);
    const t1 = setTimeout(measureTarget, 220);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, step.selector, measureTarget]);

  // Narrate current step immediately (0ms from preloaded cache, independent of app language!)
  useEffect(() => {
    if (!isOpen) return;
    if (voiceEnabled) {
      const timer = setTimeout(() => {
        speakText(step.speech[voiceLang], voiceLang);
      }, 60);
      return () => clearTimeout(timer);
    }
    stopSpeech();
  }, [isOpen, stepIdx, voiceLang, voiceEnabled, step.speech]);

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

  // Compute strictly NON-OVERLAPPING numeric { x, y, width, maxHeight } on all 4 sides (below / above / right / left).
  const margin = 12;
  const gap = 18;
  const tooltipW = Math.min(340, Math.max(256, viewport.w - margin * 2));
  const estH = Math.min(tooltipH, viewport.h - margin * 2);
  const clampX = (val: number) => Math.max(margin, Math.min(viewport.w - tooltipW - margin, val));
  const clampY = (val: number, h: number) => Math.max(margin, Math.min(viewport.h - h - margin, val));

  let tooltipX = clampX((viewport.w - tooltipW) / 2);
  let tooltipY = clampY(viewport.h - estH - margin, estH);
  let maxTooltipH = viewport.h - margin * 2;

  if (rect) {
    const rTop = rect.top;
    const rBottom = rect.top + rect.height;
    const rLeft = rect.left;
    const rRight = rect.left + rect.width;

    const spaceBelow = viewport.h - rBottom - gap - margin;
    const spaceAbove = rTop - gap - margin;
    const spaceRight = viewport.w - rRight - gap - margin;
    const spaceLeft = rLeft - gap - margin;

    const candidates: { side: 'below' | 'above' | 'right' | 'left'; score: number; x: number; y: number; maxH: number }[] = [];

    if (spaceBelow >= estH) {
      candidates.push({
        side: 'below',
        score: spaceBelow,
        x: clampX(rLeft + rect.width / 2 - tooltipW / 2),
        y: rBottom + gap,
        maxH: spaceBelow
      });
    }
    if (spaceAbove >= estH) {
      candidates.push({
        side: 'above',
        score: spaceAbove,
        x: clampX(rLeft + rect.width / 2 - tooltipW / 2),
        y: rTop - estH - gap,
        maxH: spaceAbove
      });
    }
    if (spaceRight >= tooltipW) {
      candidates.push({
        side: 'right',
        score: spaceRight + 100, // prefer clean side-by-side placement for tall blocks
        x: rRight + gap,
        y: clampY(rTop + rect.height / 2 - estH / 2, estH),
        maxH: viewport.h - margin * 2
      });
    }
    if (spaceLeft >= tooltipW) {
      candidates.push({
        side: 'left',
        score: spaceLeft + 100,
        x: rLeft - tooltipW - gap,
        y: clampY(rTop + rect.height / 2 - estH / 2, estH),
        maxH: viewport.h - margin * 2
      });
    }

    if (candidates.length > 0) {
      // Pick best non-overlapping side
      const preferOrder = rect.height > viewport.h * 0.28
        ? ['left', 'right', 'below', 'above']
        : ['below', 'above', 'left', 'right'];
      const chosen =
        preferOrder.map((s) => candidates.find((c) => c.side === s)).find(Boolean) ||
        candidates.sort((a, b) => b.score - a.score)[0];

      tooltipX = chosen.x;
      tooltipY = clampY(chosen.y, Math.min(estH, chosen.maxH));
      maxTooltipH = Math.max(88, chosen.maxH);
    } else {
      // Ultra-tight screen (small mobile): place STRICTLY in the bigger free area above OR below — zero overlap!
      if (spaceBelow >= spaceAbove) {
        maxTooltipH = Math.max(0, spaceBelow);
        tooltipY = rBottom + gap;
      } else {
        maxTooltipH = Math.max(0, spaceAbove);
        tooltipY = margin;
      }
      tooltipX = clampX((viewport.w - tooltipW) / 2);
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
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spotlight-tour-title"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Solid click-blocking shield: prevents interacting with the app or accidentally dismissing until Skip / Finish */}
      <div
        className="fixed inset-0 cursor-not-allowed"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onPointerDown={(e) => e.stopPropagation()}
      />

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

      {/* Gliding Mozhi Coachmark Tooltip (GPU transform x/y ONLY — never collapses!) */}
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, scale: 0.94, x: tooltipX, y: tooltipY }}
        animate={{ opacity: 1, scale: 1, x: tooltipX, y: tooltipY }}
        transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
        style={{ top: 0, left: 0, width: tooltipW, maxHeight: maxTooltipH }}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-10 overflow-y-auto rounded-[1.75rem] bg-white border border-indigo-100 shadow-2xl p-4 space-y-3"
      >
        {/* Top Row: Step Badge + Independent EN/தமிழ் Voice Toggle + Replay + Mute + Close */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-violetBrand bg-violet-50 px-2.5 py-1 rounded-full">
            {stepIdx + 1} / {STEPS.length}
          </span>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex p-0.5 rounded-xl bg-surfaceLav border border-indigo-100">
              {(['english', 'tamil'] as TourVoiceLang[]).map((vl) => (
                <button
                  key={vl}
                  type="button"
                  onClick={() => {
                    setVoiceEnabled(true);
                    setVoiceLang(vl);
                  }}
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
                setVoiceEnabled(true);
                speakText(step.speech[voiceLang], voiceLang);
              }}
              title="Replay voice"
              aria-label="Replay tour voice"
              className="h-7 w-7 rounded-full grid place-items-center bg-surfaceLav text-indigoDeep/65 hover:text-violetBrand transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (voiceEnabled) {
                  stopSpeech();
                  setVoiceEnabled(false);
                } else {
                  setVoiceEnabled(true);
                  speakText(step.speech[voiceLang], voiceLang);
                }
              }}
              title={voiceEnabled ? 'Mute voice' : 'Play voice'}
              aria-label={voiceEnabled ? 'Mute tour voice' : 'Unmute tour voice'}
              className="h-7 w-7 rounded-full grid place-items-center bg-surfaceLav text-indigoDeep/70 hover:text-violetBrand transition-colors"
            >
              {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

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

        {/* Mascot + Message (instant swap — never stalls on rapid Next clicks!) */}
        <motion.div
          key={`${step.id}-${voiceLang}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="flex items-start gap-3 min-h-[76px]"
        >
          <MozhiMascot mood={step.mood} size="sm" accentColor={step.accent} />
          <div className="min-w-0 flex-1 space-y-1">
            <h3
              id="spotlight-tour-title"
              className={`font-display text-base font-extrabold text-indigoDeep leading-snug break-words ${
                voiceLang === 'tamil' ? 'font-tamil' : ''
              }`}
            >
              {step.title[voiceLang]}
            </h3>
            <p
              className={`text-xs sm:text-[13px] text-indigoDeep/70 leading-relaxed break-words ${
                voiceLang === 'tamil' ? 'font-tamil' : ''
              }`}
            >
              {step.text[voiceLang]}
            </p>
          </div>
        </motion.div>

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
