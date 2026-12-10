import { KeyboardBot } from '@/features/assistant/ui/assistant-scenes';
import { useTranslations } from 'next-intl';

export function CTACurriculum() {
  const t = useTranslations('components.ctaCv');

  return (
    <section
      id="cv"
      className="section-island board-island scroll-mt-20 bg-inverse py-14 text-inverse-foreground lg:py-16"
    >
      <div className="frame-column" data-reveal>
        <h2 className="type-section">{t('cta.title')}</h2>
        <div className="pb-4">
          <a
            href={t('url')}
            target="_blank"
            rel="noopener noreferrer"
            className="resume-key board-wide"
          >
            <KeyboardBot />
            <span className="board-name">{t('cta.text')}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              aria-hidden="true"
              className="size-14 shrink-0 sm:size-19"
            >
              <path d="M20 5v8H5M10 8l-5 5 5 5" />
            </svg>
          </a>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed sm:text-[17px]">{t('cta.description')}</p>
      </div>
    </section>
  );
}
