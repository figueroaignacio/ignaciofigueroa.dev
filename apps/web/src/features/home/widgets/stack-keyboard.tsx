'use client';

import { KeyboardBot } from '@/features/assistant/ui/assistant-scenes';
import { Icon } from '@/shared/components/tech-icons/index';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STACK, type StackKey } from '../lib/stack';

const KEYS = STACK.flatMap(({ key: group, core, rest }) => [
  ...core.map((tech) => ({ ...tech, group, core: true })),
  ...rest.map((tech) => ({ ...tech, group, core: false })),
]).map((tech, index) => ({ ...tech, index }));

const ROWS = [
  { from: 0, to: 12 },
  { from: 12, to: 24, indent: 0.5 },
  { from: 24, to: 35, indent: 0.6 },
  { from: 35, to: KEYS.length, indent: 1.4 },
].map(({ from, to, indent }) => ({ indent, keys: KEYS.slice(from, to) }));

const TICK = 1300;
const STRIDE = 5;
const REST = 4000;

const ARROWS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -12,
  ArrowDown: 12,
};

type Group = StackKey | null;

function nextKey(at: number, group: Group) {
  const pool = group ? KEYS.filter((key) => key.group === group) : KEYS;
  const here = Math.max(
    0,
    pool.findIndex((key) => key.index === at),
  );
  return pool[(here + (group ? 1 : STRIDE)) % pool.length]?.index ?? 0;
}

function gazeAt(index: number) {
  const row = ROWS.find(({ keys }) => keys.some((key) => key.index === index));
  if (!row) return 0;
  const column = index - (row.keys[0]?.index ?? 0);
  return (column / (row.keys.length - 1)) * 1.6 - 1;
}

export function StackKeyboard() {
  const t = useTranslations('sections.stack');
  const board = useRef<HTMLDivElement>(null);
  const restUntil = useRef(0);
  const greeted = useRef(false);
  const [at, setAt] = useState(0);
  const [group, setGroup] = useState<Group>(null);

  const ripple = useCallback((only: Group) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const keys = board.current?.querySelectorAll<HTMLElement>(
      only ? `[data-group='${only}']` : '[data-group]',
    );
    keys?.forEach((key, index) => {
      key.animate([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 0' }], {
        duration: 260,
        delay: index * (only ? 45 : 18),
        easing: 'ease-out',
      });
    });
  }, []);

  useEffect(() => {
    const element = board.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry?.isIntersecting) return;
        if (!greeted.current) {
          greeted.current = true;
          ripple(null);
        }
        timer = window.setInterval(() => {
          const held = element.matches(':hover, :has(:focus-visible)');
          if (document.hidden || held || Date.now() < restUntil.current) return;
          setAt((current) => nextKey(current, group));
        }, TICK);
      },
      { threshold: 0.35 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [group, ripple]);

  const press = (index: number) => {
    restUntil.current = Date.now() + REST;
    setAt(index);
  };

  const filter = (next: Group) => {
    restUntil.current = Date.now() + TICK;
    setGroup(next);
    setAt(KEYS.find((key) => !next || key.group === next)?.index ?? 0);
    ripple(next);
  };

  const handleArrows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const target = Math.min(KEYS.length - 1, Math.max(0, at + step));
    board.current?.querySelector<HTMLElement>(`[data-key='${target}']`)?.focus();
  };

  const active = KEYS[at];

  return (
    <div className="flex flex-col">
      <p key={at} className="stack-name">
        {active?.name}
      </p>
      <p className="mt-2.5 text-[15px] text-muted-foreground sm:text-[17px]">
        {active && t(`categories.${active.group}`)}
        {active?.core && `, ${t('daily')}`}
      </p>

      <div
        ref={board}
        className="stack-board"
        style={{ '--gaze-x': gazeAt(at), '--gaze-y': 1 } as React.CSSProperties}
      >
        <KeyboardBot />
        <div role="group" aria-label={t('title')} className="contents" onKeyDown={handleArrows}>
          {ROWS.map(({ indent, keys }) => (
            <div key={keys[0]?.name} className="stack-row">
              {indent && <span className="stack-blank" style={{ flexGrow: indent }} />}
              {keys.map((tech) => (
                <button
                  key={tech.name}
                  type="button"
                  className="stack-key"
                  data-key={tech.index}
                  data-group={tech.group}
                  data-core={tech.core || undefined}
                  data-pressed={tech.index === at || undefined}
                  data-off={(group && tech.group !== group) || undefined}
                  tabIndex={tech.index === at ? 0 : -1}
                  onClick={() => press(tech.index)}
                  onFocus={() => press(tech.index)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') press(tech.index);
                  }}
                >
                  {tech.icon ? (
                    <span aria-hidden="true">
                      <Icon name={tech.icon} width={30} height={30} />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="stack-letter">
                      {tech.name[0]}
                    </span>
                  )}
                  <span className="sr-only">{tech.name}</span>
                </button>
              ))}
              <span className="stack-blank" />
            </div>
          ))}
        </div>
        <div role="group" aria-label={t('filter')} className="stack-mods">
          <button
            type="button"
            className="stack-mod"
            aria-pressed={group === null}
            onClick={() => filter(null)}
          >
            {t('all')}
          </button>
          {STACK.map(({ key }) => (
            <button
              key={key}
              type="button"
              className="stack-mod"
              aria-pressed={group === key}
              aria-label={t(`categories.${key}`)}
              onClick={() => filter(key)}
            >
              <span className="stack-mod-long">{t(`categories.${key}`)}</span>
              <span className="stack-mod-short">{t(`short.${key}`)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
