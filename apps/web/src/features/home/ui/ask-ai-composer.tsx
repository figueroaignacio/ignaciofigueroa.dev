'use client';

import { ClaudeIcon } from '@/shared/components/tech-icons/claude-icon';
import { OpenAIIcon } from '@/shared/components/tech-icons/openai-icon';
import { PerplexityIcon } from '@/shared/components/tech-icons/perplexity-icon';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

const TARGETS = [
  { label: 'ChatGPT', base: 'https://chatgpt.com/?q=', Icon: OpenAIIcon },
  { label: 'Claude', base: 'https://claude.ai/new?q=', Icon: ClaudeIcon },
  { label: 'Perplexity', base: 'https://www.perplexity.ai/search?q=', Icon: PerplexityIcon },
] as const;

const KEYSTROKE = 32;

export function AskAiComposer({ prompt }: { prompt: string }) {
  const t = useTranslations('sections.askAi');
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState(prompt.length);
  const target = TARGETS[at] ?? TARGETS[0];

  useEffect(() => {
    const element = host.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let length = 0;
        setTyped(0);
        timer = window.setInterval(() => {
          length += 1;
          setTyped(length);
          if (length >= prompt.length) window.clearInterval(timer);
        }, KEYSTROKE);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [prompt]);

  return (
    <div ref={host} className="ask-card">
      <div className="ask-prompt">
        <p className="opacity-0">
          {prompt}
          <span className="ask-caret" />
        </p>
        <p aria-hidden="true">
          {prompt.slice(0, typed)}
          <span className="ask-caret" />
        </p>
      </div>
      <div role="group" aria-label={t('title')} className="mt-6 flex flex-wrap gap-2.5">
        {TARGETS.map(({ label, Icon }, index) => (
          <button
            key={label}
            type="button"
            className="ask-key"
            aria-pressed={index === at}
            onClick={() => setAt(index)}
          >
            <span aria-hidden="true">
              <Icon className="size-5" />
            </span>
            {label}
          </button>
        ))}
        <a
          href={`${target.base}${encodeURIComponent(prompt)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ask-key ask-send"
        >
          {t('send', { name: target.label })}
        </a>
      </div>
    </div>
  );
}
