'use client';

import { useAutoplay } from '@/shared/hooks/use-autoplay';
import { useRef, useState } from 'react';
import { Deck } from './deck';

const EVERY = 5000;
const LONG = 90;

export function AboutKeys({
  label,
  facts,
}: {
  label: string;
  facts: { label: string; value: string }[];
}) {
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const stop = useAutoplay(host, () => setAt((current) => (current + 1) % facts.length), EVERY);

  return (
    <div ref={host} className="flex flex-col gap-8">
      <Deck
        at={at}
        items={facts.map((fact) => ({
          key: fact.label,
          content: (
            <p className="about-fact" data-long={fact.value.length > LONG || undefined}>
              {fact.value}
            </p>
          ),
        }))}
      />
      <div role="group" aria-label={label} className="about-keys">
        {facts.map((fact, index) => (
          <button
            key={fact.label}
            type="button"
            className="cap"
            aria-pressed={index === at}
            onClick={() => {
              stop();
              setAt(index);
            }}
          >
            {fact.label}
          </button>
        ))}
      </div>
    </div>
  );
}
