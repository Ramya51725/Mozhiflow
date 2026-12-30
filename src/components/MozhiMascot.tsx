import { motion } from 'framer-motion';

export type MascotMood = 'idle' | 'thinking' | 'happy' | 'oops' | 'excited';

interface MozhiMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  accentColor?: string;
}

const SIZE_MAP = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-28 h-28'
};

/**
 * Playful animated speech-bubble mascot ("Mozhi") in pure SVG + Framer Motion.
 * Lightweight, zero external assets, respects reduced-motion automatically.
 */
export function MozhiMascot({
  mood = 'idle',
  size = 'md',
  accentColor = '#7C3AED'
}: MozhiMascotProps) {
  const bodyAnim =
    mood === 'happy'
      ? { y: [0, -10, 0, -5, 0], rotate: [0, -5, 5, -2, 0] }
      : mood === 'oops'
        ? { rotate: [0, -7, 7, -4, 0], x: [0, -2, 2, 0] }
        : mood === 'thinking'
          ? { y: [0, -3, 0], rotate: [0, 3, -3, 0] }
          : mood === 'excited'
            ? { y: [0, -6, 0], rotate: [-2, 2, -2] }
            : { y: [0, -4, 0] };

  const bodyTransition =
    mood === 'happy'
      ? { duration: 0.9, ease: 'easeInOut' }
      : mood === 'oops'
        ? { duration: 0.7, ease: 'easeInOut' }
        : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' };

  const fillColor =
    mood === 'happy' ? '#10B981' : mood === 'oops' ? '#F59E0B' : accentColor;

  return (
    <div className={`relative inline-flex items-center justify-center select-none shrink-0 ${SIZE_MAP[size]}`} aria-hidden="true">
      {/* Soft breathing glow behind mascot */}
      <motion.span
        className="absolute inset-1 rounded-full blur-xl opacity-30"
        style={{ backgroundColor: fillColor }}
        animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.22, 0.4, 0.22] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Orbiting Thinking Dots */}
      {mood === 'thinking' && (
        <div className="absolute -top-2 flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-violetBrand"
              animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.14 }}
            />
          ))}
        </div>
      )}

      {/* Happy Mini Sparkles */}
      {mood === 'happy' && (
        <>
          <motion.span
            className="absolute -top-1 -left-1 text-emerald-500 font-bold text-sm"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: [0, 1.2, 0.9], y: [4, -6], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.6 }}
          >
            ✦
          </motion.span>
          <motion.span
            className="absolute -top-1 -right-1 text-violetBrand font-bold text-xs"
            initial={{ scale: 0, rotate: 20 }}
            animate={{ scale: [0, 1.3, 0.8], y: [4, -8], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, delay: 0.25, repeat: Infinity, repeatDelay: 0.6 }}
          >
            ★
          </motion.span>
        </>
      )}

      <motion.svg
        viewBox="0 0 100 100"
        className="relative z-10 w-full h-full drop-shadow-[0_10px_18px_rgba(30,27,75,0.16)]"
        animate={bodyAnim}
        transition={bodyTransition}
      >
        {/* Little bobbing antenna */}
        <motion.g
          animate={{ rotate: mood === 'happy' ? [-10, 12, -10] : [-4, 4, -4] }}
          transition={{ duration: mood === 'happy' ? 0.55 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50px 22px' }}
        >
          <line x1="50" y1="22" x2="50" y2="10" stroke={fillColor} strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="9" r="5" fill="#A7F3D0" stroke={fillColor} strokeWidth="2.5" />
        </motion.g>

        {/* Speech-bubble rounded body */}
        <path
          d="M22 24 C22 20, 78 20, 78 24 C86 24, 90 34, 90 50 C90 66, 84 76, 70 76 L46 76 L32 88 L34 76 L26 76 C14 76, 10 66, 10 50 C10 34, 14 24, 22 24 Z"
          fill={fillColor}
        />

        {/* Glossy forehead highlight */}
        <ellipse cx="36" cy="34" rx="14" ry="5" fill="white" opacity="0.22" transform="rotate(-12 36 34)" />

        {/* Friendly inner cream face screen */}
        <rect x="20" y="34" width="60" height="33" rx="16" fill="#FFFFFF" />

        {/* Rosy cheeks */}
        <ellipse cx="29" cy="56" rx="4.5" ry="2.6" fill="#FDA4AF" opacity={mood === 'happy' || mood === 'excited' ? 0.8 : 0.45} />
        <ellipse cx="71" cy="56" rx="4.5" ry="2.6" fill="#FDA4AF" opacity={mood === 'happy' || mood === 'excited' ? 0.8 : 0.45} />

        {/* Eyes based on mood */}
        {mood === 'happy' ? (
          <>
            <path d="M32 49 Q37 42 42 49" fill="none" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M58 49 Q63 42 68 49" fill="none" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : mood === 'oops' ? (
          <>
            <circle cx="37" cy="48" r="4.2" fill="#1E1B4B" />
            <circle cx="35.6" cy="46.6" r="1.4" fill="#FFFFFF" />
            <circle cx="63" cy="48" r="4.2" fill="#1E1B4B" />
            <circle cx="61.6" cy="46.6" r="1.4" fill="#FFFFFF" />
            {/* Cute empathetic raised eyebrow */}
            <path d="M58 40 Q63 37.5 68 40" fill="none" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }}
            style={{ transformOrigin: '50px 48px' }}
          >
            <motion.circle
              cx={mood === 'thinking' ? 39 : 37}
              cy={mood === 'thinking' ? 46 : 48}
              r="4.5"
              fill="#1E1B4B"
            />
            <circle cx={mood === 'thinking' ? 37.8 : 35.6} cy={mood === 'thinking' ? 44.5 : 46.5} r="1.6" fill="#FFFFFF" />
            <motion.circle
              cx={mood === 'thinking' ? 65 : 63}
              cy={mood === 'thinking' ? 46 : 48}
              r="4.5"
              fill="#1E1B4B"
            />
            <circle cx={mood === 'thinking' ? 63.8 : 61.6} cy={mood === 'thinking' ? 44.5 : 46.5} r="1.6" fill="#FFFFFF" />
          </motion.g>
        )}

        {/* Mouth based on mood */}
        {mood === 'happy' || mood === 'excited' ? (
          <path d="M41 55 Q50 65 59 55" fill="none" stroke="#1E1B4B" strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'oops' ? (
          <path d="M44 58 Q50 55 56 58" fill="none" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
        ) : mood === 'thinking' ? (
          <circle cx="51" cy="57" r="3" fill="#1E1B4B" />
        ) : (
          <path d="M43 56 Q50 61.5 57 56" fill="none" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
        )}
      </motion.svg>
    </div>
  );
}
