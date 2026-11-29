'use client';

import { useEffect } from 'react';

const ISLAND = '.hero-island, .section-island, .contact-stage, .site-footer';
const HOLD_MS = 1100;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function SectionSpotlight() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let hold: ReturnType<typeof setTimeout> | undefined;
    let lit: Element | null = null;

    const clear = () => {
      clearTimeout(hold);
      root.removeAttribute('data-spotlight');
      lit?.removeAttribute('data-lit');
      lit = null;
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };

    const land = (target: HTMLElement, island: Element | null, reduced: boolean) => {
      stop();
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (reduced || !island) return;
      lit = island;
      island.setAttribute('data-lit', '');
      root.setAttribute('data-spotlight', '');
      hold = setTimeout(clear, HOLD_MS);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (root.hasAttribute('data-desk')) return;
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank') return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const target = id ? document.getElementById(id) : document.getElementById('main-content');
      if (!target) return;

      event.preventDefault();
      stop();
      clear();

      const island = id ? target.closest(ISLAND) : document.querySelector('.hero-island');
      const margin = id ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const from = window.scrollY;
      const to = id
        ? Math.max(0, Math.min(max, target.getBoundingClientRect().top + from - margin))
        : 0;

      if (url.hash !== location.hash)
        history.pushState(history.state, '', url.hash || url.pathname);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const distance = to - from;
      if (reduced || Math.abs(distance) < 2) {
        window.scrollTo({ top: to, behavior: 'instant' });
        land(target, island, reduced);
        return;
      }

      const duration = Math.min(1000, 420 + Math.abs(distance) * 0.2);
      const start = performance.now();
      window.addEventListener('wheel', stop, { passive: true });
      window.addEventListener('touchstart', stop, { passive: true });
      window.addEventListener('keydown', stop);

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        window.scrollTo({ top: from + distance * ease(progress), behavior: 'instant' });
        if (progress < 1) frame = requestAnimationFrame(step);
        else land(target, island, false);
      };
      frame = requestAnimationFrame(step);
    };

    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      stop();
      clear();
    };
  }, []);

  return null;
}
