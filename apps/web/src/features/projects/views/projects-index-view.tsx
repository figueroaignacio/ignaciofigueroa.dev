import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { ProjectsIndexContainer } from '../containers/projects-index-container';
import { ProjectsIndexSkeleton } from '../ui/projects-index-skeleton';

export async function ProjectsIndexView() {
  const [t, tHome] = await Promise.all([
    getTranslations('metadata.projects'),
    getTranslations('sections.home'),
  ]);

  return (
    <div className="frame-column pb-10">
      <div className="flex items-center py-6">
        <Link
          href="/"
          className="text-[15px] font-medium tracking-[-0.015em] text-foreground/70 transition-colors hover:text-foreground"
        >
          {tHome('name')}
        </Link>
      </div>
      <header className="mt-6 mb-8 md:mt-10">
        <h1 className="type-display text-foreground">{t('heading')}</h1>
        <div className="prose-reading mt-4">
          <p>{t('intro')}</p>
        </div>
      </header>
      <Suspense fallback={<ProjectsIndexSkeleton />}>
        <ProjectsIndexContainer />
      </Suspense>
    </div>
  );
}
