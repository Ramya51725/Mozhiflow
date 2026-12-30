import { motion } from 'framer-motion';

const PARTICLES = [
  { x: -110, y: -95, r: -140, color: '#10B981', size: 10, shape: 'circle' },
  { x: -75, y: -120, r: 120, color: '#7C3AED', size: 12, shape: 'star' },
  { x: -35, y: -135, r: -90, color: '#F59E0B', size: 9, shape: 'rect' },
  { x: 10, y: -128, r: 160, color: '#312E81', size: 10, shape: 'circle' },
  { x: 58, y: -118, r: -110, color: '#10B981', size: 12, shape: 'star' },
  { x: 105, y: -88, r: 145, color: '#A78BFA', size: 10, shape: 'rect' },
  { x: -130, y: -45, r: -80, color: '#F472B6', size: 9, shape: 'circle' },
  { x: 126, y: -38, r: 95, color: '#34D399', size: 10, shape: 'rect' },
  { x: -90, y: -70, r: 200, color: '#FBBF24', size: 8, shape: 'circle' },
  { x: 88, y: -66, r: -180, color: '#7C3AED', size: 9, shape: 'circle' },
  { x: -18, y: -102, r: 130, color: '#34D399', size: 10, shape: 'rect' },
  { x: 34, y: -96, r: -125, color: '#F472B6', size: 11, shape: 'star' }
];

/**
 * Lightweight zero-dependency celebration confetti/sparkle burst for correct answers.
 */
export function CelebrationBurst() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-10 flex justify-center overflow-visible z-30"
      aria-hidden="true"
    >
      <div className="relative">
        {PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{
              x: p.x,
              y: [0, p.y, p.y + 70],
              scale: [0, 1.25, 0.85],
              rotate: p.r,
              opacity: [1, 1, 0]
            }}
            transition={{
              duration: 1.15,
              delay: idx * 0.025,
              ease: [0.16, 1, 0.3, 1]
            }}
            style={{
              position: 'absolute',
              color: p.color,
              fontSize: p.size + 4,
              width: p.shape === 'star' ? 'auto' : p.size,
              height: p.shape === 'star' ? 'auto' : p.shape === 'rect' ? p.size * 0.6 : p.size,
              borderRadius: p.shape === 'circle' ? '9999px' : '2px',
              backgroundColor: p.shape === 'star' ? 'transparent' : p.color
            }}
          >
            {p.shape === 'star' ? '✦' : null}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
