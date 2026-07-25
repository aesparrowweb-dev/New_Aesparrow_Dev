'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'none';

/**
 * Scroll-reveal animation wrapper — parity with the legacy site's AOS effects
 * (fade-up / fade-down / fade-right / fade-left / zoom-in), built on
 * framer-motion's whileInView so it works with Server Component pages.
 *
 * Direction names follow AOS semantics: `right` slides in towards the right
 * (starts offset left), `left` slides in towards the left.
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.7,
  className,
  once = true,
}: {
  children: ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}) {
  const initial: Record<string, number> = { opacity: 0 };
  if (direction === 'up') initial.y = 40;
  if (direction === 'down') initial.y = -40;
  if (direction === 'right') initial.x = -40;
  if (direction === 'left') initial.x = 40;
  if (direction === 'zoom') initial.scale = 0.92;

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once, amount: 0.15 }}
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
