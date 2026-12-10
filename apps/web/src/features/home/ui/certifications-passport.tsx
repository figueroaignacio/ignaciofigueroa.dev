'use client';

import { Icon, type IconName } from '@/shared/components/tech-icons';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Deck } from './deck';

export interface CertificationItem {
  title: string;
  issuer: string;
  icon?: string;
  description: string;
  credentialId: string;
  credentialUrl: string;
  issueDate?: string;
}

const TILTS = [-7, 4, -3, 8, -5, 6, -9, 3, -4];

export function CertificationsPassport({ items }: { items: CertificationItem[] }) {
  const t = useTranslations('sections.certifications');
  const [at, setAt] = useState(0);

  return (
    <>
      <Deck
        at={at}
        items={items.map((item) => ({
          key: item.credentialId,
          content: (
            <>
              <h3 className="board-title">{item.title}</h3>
              <p className="mt-3 text-[15px] text-muted-foreground">
                {[item.issuer, item.issueDate].filter(Boolean).join(', ')}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-pretty sm:text-base">
                {item.description}
              </p>
              <a
                href={item.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t('cta')}: ${item.title}`}
                className="board-link mt-1"
              >
                {t('cta')} ↗
              </a>
            </>
          ),
        }))}
      />
      <div role="group" aria-label={t('title')} className="passport board-wide">
        {items.map((item, index) => (
          <button
            key={item.credentialId}
            type="button"
            className="seal"
            style={{ '--tilt': `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}
            aria-pressed={index === at}
            onClick={() => setAt(index)}
          >
            {item.icon && (
              <span aria-hidden="true">
                <Icon name={item.icon.toLowerCase() as IconName} width={30} height={30} />
              </span>
            )}
            <span className="seal-name">{item.title}</span>
          </button>
        ))}
      </div>
    </>
  );
}
