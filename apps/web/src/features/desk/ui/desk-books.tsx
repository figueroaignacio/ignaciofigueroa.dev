'use client';

import { STACK } from '@/features/home/ui/tech-stack';
import { ArrowLeftIcon } from '@/shared/components/icons';
import { useTranslations } from 'next-intl';
import { deskStore } from '../lib/desk-store';

export function DeskBooks() {
  const t = useTranslations('sections.stack');
  const tDesk = useTranslations('ui.desk');

  return (
    <section
      aria-label={t('title')}
      className="desk-object desk-spread dark"
      onClick={(event) => {
        if (event.target === event.currentTarget) deskStore.closePanel();
      }}
    >
      <header className="desk-spread-bar">
        <h2 className="desk-object-title">
          {t('title')}
          <span aria-hidden="true" />
        </h2>
        <button type="button" className="desk-return" onClick={deskStore.closePanel}>
          <ArrowLeftIcon strokeWidth={1.5} />
          <span>{tDesk('back')}</span>
        </button>
      </header>
      <div className="desk-volumes">
        {STACK.map((group) => (
          <article key={group.key}>
            <div className="desk-volume" aria-hidden="true" />
            <div className="desk-volume-notes">
              <h3 className="sr-only">{t(`categories.${group.key}`)}</h3>
              <ul className="desk-volume-core">
                {group.core.map((tech) => (
                  <li key={tech.name}>{tech.name}</li>
                ))}
              </ul>
              <p>{group.rest.map((tech) => tech.name).join(', ')}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
