import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Lenis from 'lenis';

interface SmoothScrollContextValue {
  scrollToTop: (immediate?: boolean) => void;
  scrollToId: (id: string) => void;
  pause: () => void;
  resume: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  scrollToId: (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
  pause: () => {},
  resume: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [api] = useState<SmoothScrollContextValue>(() => ({
    scrollToTop: (immediate = false) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, {
          immediate,
          duration: immediate ? 0 : 1.0,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
      } else {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    scrollToId: (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, {
          offset: -88,
          duration: 1.25,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    pause: () => {
      lenisRef.current?.stop();
    },
    resume: () => {
      lenisRef.current?.start();
    },
  }));

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={api}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
