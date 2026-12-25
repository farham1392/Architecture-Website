import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { SafeImage } from './SafeImage';
import type { Lang } from '../data/sarengData';

/** Weighted architectural cubic-bezier settling curve */
export const ARCH_EASE = [0.16, 1, 0.3, 1] as const;

interface ArchRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/** Staggered architectural upward reveal on viewport entry */
export function ArchReveal({
  children,
  className = '',
  delay = 0,
  y = 28,
  duration = 0.85,
}: ArchRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: ARCH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface CurtainFrameProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  containerClassName?: string;
  imgClassName?: string;
  delay?: number;
  parallaxAmount?: number;
  eager?: boolean;
}

/**
 * Architectural plate frame combining a crisp clip-path curtain reveal
 * on enter with subtle GPU-composited vertical scroll parallax.
 */
export function CurtainFrame({
  src,
  alt,
  fallbackLabel,
  containerClassName = '',
  imgClassName = '',
  delay = 0.08,
  parallaxAmount = 26,
  eager = false,
}: CurtainFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-parallaxAmount, parallaxAmount]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0.25, clipPath: 'inset(8% 0% 0% 0% round 4px)' }}
      animate={eager ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 4px)' } : undefined}
      whileInView={eager ? undefined : { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 4px)' }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 1.05, delay, ease: ARCH_EASE }}
      className={`relative overflow-hidden ${containerClassName}`}
    >
      <motion.div
        style={{ y: parallaxY }}
        initial={{ scale: 1.12 }}
        animate={eager ? { scale: 1.06 } : undefined}
        whileInView={eager ? undefined : { scale: 1.06 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 1.3, delay, ease: ARCH_EASE }}
        className="w-full h-full will-change-transform"
      >
        <SafeImage
          src={src}
          alt={alt}
          fallbackLabel={fallbackLabel}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </motion.div>
    </motion.div>
  );
}

interface HairlineRuleProps {
  lang: Lang;
  className?: string;
  delay?: number;
}

/** Draws an architectural hairline divider horizontally as it enters the viewport */
export function HairlineRule({ lang, className = 'bg-light-border', delay = 0 }: HairlineRuleProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.95, delay, ease: ARCH_EASE }}
      className={`h-px w-full ${lang === 'fa' ? 'origin-right' : 'origin-left'} ${className}`}
    />
  );
}

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  formatComma?: boolean;
  lang: Lang;
  className?: string;
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function formatLocalizedNumber(num: number, lang: Lang, formatComma: boolean): string {
  const formatted = formatComma ? Math.round(num).toLocaleString('en-US') : String(Math.round(num));
  if (lang === 'en') return formatted;
  return formatted.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** Smooth count-up metric preserving Persian/English numerals and tabular stability */
export function AnimatedCounter({
  value,
  suffix = '',
  formatComma = false,
  lang,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const duration = 1200;
    let start: number | null = null;
    let frameId = 0;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Quintic ease-out for calm luxury deceleration
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(value * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatLocalizedNumber(displayValue, lang, formatComma)}
      {suffix}
    </span>
  );
}
