import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Flag,
  History,
  Hourglass,
  Layers,
  Orbit,
  Sun,
  Timer,
  Waves,
  type LucideIcon
} from 'lucide-react';
import type { TenseMeta } from '../types';

const ICON_MAP: Record<string, LucideIcon> = {
  Sun,
  Activity,
  CheckCircle2,
  Timer,
  History,
  Waves,
  Layers,
  Hourglass,
  ArrowUpRight,
  Orbit,
  Flag,
  CalendarClock
};

const THEME_MAP: Record<
  TenseMeta['category'],
  {
    dot: string;
    iconBg: string;
    activeRing: string;
    formula: string;
    spotlight: string;
    line: string;
    badgeText: string;
  }
> = {
  present: {
    dot: 'bg-emerald-500',
    iconBg: 'bg-emerald-100/90 text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white',
    activeRing: 'border-emerald-400 shadow-[0_10px_28px_rgba(16,185,129,0.18)]',
    formula: 'text-emerald-700 bg-emerald-50 border-emerald-200/70',
    spotlight: 'rgba(16, 185, 129, 0.14)',
    line: 'from-emerald-400 to-teal-500',
    badgeText: 'text-emerald-700'
  },
  past: {
    dot: 'bg-violetBrand',
    iconBg: 'bg-violet-100/90 text-violet-700 group-hover:bg-violetBrand group-hover:text-white',
    activeRing: 'border-violet-400 shadow-[0_10px_28px_rgba(124,58,237,0.18)]',
    formula: 'text-violet-700 bg-violet-50 border-violet-200/70',
    spotlight: 'rgba(124, 58, 237, 0.14)',
    line: 'from-violet-400 to-purple-600',
    badgeText: 'text-violet-700'
  },
  future: {
    dot: 'bg-indigoMid',
    iconBg: 'bg-indigo-100/90 text-indigoMid group-hover:bg-indigoDeep group-hover:text-white',
    activeRing: 'border-indigo-400 shadow-[0_10px_28px_rgba(49,46,129,0.18)]',
    formula: 'text-indigoMid bg-indigo-50 border-indigo-200/70',
    spotlight: 'rgba(49, 46, 129, 0.12)',
    line: 'from-indigo-400 to-blue-600',
    badgeText: 'text-indigoMid'
  }
};

interface TenseCardProps {
  tense: TenseMeta;
  sentenceCount: number;
  isActive: boolean;
  onHover: (tense: TenseMeta) => void;
  onSelect: (tense: TenseMeta) => void;
  index: number;
}

export function TenseCard({
  tense,
  sentenceCount,
  isActive,
  onHover,
  onSelect,
  index
}: TenseCardProps) {
  const Icon = ICON_MAP[tense.icon] || Sun;
  const theme = THEME_MAP[tense.category];
  const [spot, setSpot] = useState({ x: 50, y: 50, visible: false });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, visible: true });
  };

  return (
    <motion.button
      layout
      type="button"
      onClick={() => onSelect(tense)}
      onMouseEnter={() => {
        onHover(tense);
        setSpot((s) => ({ ...s, visible: true }));
      }}
      onFocus={() => onHover(tense)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, visible: false }))}
      initial={{ opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{
        layout: { type: 'spring', stiffness: 360, damping: 28 },
        opacity: { duration: 0.25, delay: index * 0.025 },
        scale: { type: 'spring', stiffness: 380, damping: 24, delay: index * 0.025 },
        y: { type: 'spring', stiffness: 380, damping: 26, delay: index * 0.025 }
      }}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.97 }}
      className={`group relative overflow-hidden flex flex-col justify-between text-left h-[132px] sm:h-[138px] p-4 rounded-2xl bg-white/95 border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violetBrand ${
        isActive ? theme.activeRing : 'border-indigo-100/90 shadow-soft hover:border-indigo-200'
      }`}
    >
      {/* Interactive Cursor Spotlight Glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.visible ? 1 : 0,
          background: `radial-gradient(170px circle at ${spot.x}% ${spot.y}%, ${theme.spotlight}, transparent 70%)`
        }}
      />

      {/* Animated Bottom Accent Rail */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r origin-left transition-transform duration-300 ${theme.line} ${
          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />

      {/* Top Row: Icon + Number + Category Dot */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.4 }}
            className={`h-9 w-9 shrink-0 rounded-xl grid place-items-center transition-colors duration-200 ${theme.iconBg}`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </motion.div>
          <span className={`font-display text-[11px] font-extrabold tracking-wider ${theme.badgeText}`}>
            {tense.number}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
          <ChevronRight className="h-4 w-4 text-indigoDeep/30 group-hover:text-indigoDeep group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      {/* Middle: Crisp Tense Name */}
      <div className="relative z-10">
        <h3 className="font-display text-[15px] sm:text-base font-extrabold text-indigoDeep leading-snug tracking-tight truncate">
          {tense.name}
        </h3>
      </div>

      {/* Bottom: Compact Formula + Count */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <code className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-lg border truncate max-w-[76%] ${theme.formula}`}>
          {tense.formula}
        </code>
        <span className="text-[11px] font-bold text-indigoDeep/40 tabular-nums shrink-0">
          {sentenceCount}Q
        </span>
      </div>
    </motion.button>
  );
}
