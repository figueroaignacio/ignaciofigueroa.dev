'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';

export function useAutoplay(ref: RefObject<HTMLElement | null>, tick: () => void, every: number) {
  const stopped = useRef(false);
  const latest = useRef(tick);

  useEffect(() => {
    latest.current = tick;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry?.isIntersecting || stopped.current) return;
        timer = window.setInterval(() => {
          const held = element.matches(':hover, :has(:focus-visible)');
          if (document.hidden || held || stopped.current) return;
          latest.current();
        }, every);
      },
      { threshold: 0.35 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [ref, every]);

  return useCallback(() => {
    stopped.current = true;
  }, []);
}
