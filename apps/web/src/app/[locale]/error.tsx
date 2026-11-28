'use client';

import { Link } from '@/i18n/navigation';
import { HigoSplit } from '@/shared/components/higo-split';
import { HigoIcon, RedoIcon } from '@/shared/components/icons';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations('pages.error');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <main id="main-content" className="page-frame flex flex-1 flex-col" tabIndex={-1}>
        <div className="hero-island flex flex-1 flex-col">
          <div className="hero-sheet frame-column flex-1">
            <div className="my-auto flex flex-col">
              <HigoSplit className="mb-7 h-9 w-auto self-start" />
              <p className="type-label mb-4 text-muted-foreground">
                {t('label')}
                {error.digest ? ` · ${error.digest}` : ''}
              </p>
              <h1 className="type-hero">
                {t('titleLead')}
                <br />
                {t('titleRest')}
                <span
                  aria-hidden="true"
                  className="ml-[0.06em] inline-block size-[0.16em] bg-brand"
                />
              </h1>
              <p className="mt-8 max-w-[34ch] text-lg leading-snug font-medium tracking-[-0.015em] text-pretty">
                {t('description')}
              </p>

              <nav
                aria-label={t('actionsLabel')}
                className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3"
              >
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-foreground ps-4 pe-5 text-[15px] font-medium text-background transition-[translate,background-color] hover:bg-brand hover:text-brand-foreground active:translate-y-px"
                >
                  <RedoIcon className="size-[18px]" />
                  {t('retry')}
                </button>
                <Link
                  href="/"
                  className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-medium underline-offset-4 transition-colors hover:text-brand-text"
                >
                  <HigoIcon className="size-4 shrink-0" />
                  {t('home')}
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
