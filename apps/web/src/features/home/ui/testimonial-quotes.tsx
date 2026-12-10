'use client';

import { useAutoplay } from '@/shared/hooks/use-autoplay';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useId, useRef, useState } from 'react';

export interface TestimonialItem {
  id: string;
  testimonial: string;
  name: string;
  role: string;
  avatar: string | null;
  url: string | null;
}

const EVERY = 6000;
const MIN_QUOTE = 45;
const LONG = 90;

function pullQuote(testimonial: string) {
  const sentences = testimonial.split(/(?<=[.!?])\s+/);
  const long = sentences.filter((sentence) => sentence.length >= MIN_QUOTE);
  return long.sort((a, b) => a.length - b.length)[0] ?? testimonial;
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function hostname(url: string) {
  return new URL(url).hostname.replace(/^www\./, '');
}

export function TestimonialQuotes({ items }: { items: TestimonialItem[] }) {
  const t = useTranslations('sections.testimonials');
  const id = useId();
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [full, setFull] = useState(false);
  const stop = useAutoplay(host, () => setAt((current) => (current + 1) % items.length), EVERY);

  return (
    <div
      ref={host}
      role="group"
      aria-label={t('title')}
      className="piano board-wide"
      style={{ '--n': items.length } as React.CSSProperties}
    >
      {items.map((item, index) => {
        const open = index === at;
        const quote = pullQuote(item.testimonial);

        return (
          <div key={item.id} className="piano-key" data-open={open || undefined}>
            <button
              type="button"
              className="piano-cap"
              aria-label={item.name}
              aria-expanded={open}
              aria-controls={`${id}-${item.id}`}
              onClick={() => {
                stop();
                setAt(index);
                setFull(false);
              }}
            >
              {item.avatar ? (
                <Image src={item.avatar} alt="" width={128} height={128} className="face" />
              ) : (
                <span aria-hidden="true" className="face">
                  {initials(item.name)}
                </span>
              )}
              {open ? item.name : item.name.split(' ')[0]}
            </button>

            <figure id={`${id}-${item.id}`} className="piano-panel">
              <blockquote
                className={full ? 'piano-full' : 'piano-quote'}
                data-long={quote.length > LONG || undefined}
              >
                {full ? item.testimonial : quote}
              </blockquote>
              <figcaption className="piano-foot">
                <span>{item.role}</span>
                <span className="flex gap-x-5">
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.name}, ${hostname(item.url)}`}
                      className="board-link"
                    >
                      {hostname(item.url)} ↗
                    </a>
                  )}
                  <button
                    type="button"
                    className="board-link"
                    onClick={() => {
                      stop();
                      setFull(!full);
                    }}
                  >
                    {full ? t('showLess') : t('showFull')}
                  </button>
                </span>
              </figcaption>
            </figure>
          </div>
        );
      })}
    </div>
  );
}
