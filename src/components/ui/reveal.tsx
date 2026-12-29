import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/** Shared deceleration curve matching `--ease-app` in `index.css`. */
export const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

/**
 * Quiet scroll-triggered fade + rise using GPU-composited `transform` and `opacity` only.
 * Triggers once per visit and respects `<MotionConfig reducedMotion="user">`.
 */
export function Reveal({
  children,
  delay = 0,
  y = 12,
  duration = 0.36,
  className = '',
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{ duration, delay, ease: APP_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
