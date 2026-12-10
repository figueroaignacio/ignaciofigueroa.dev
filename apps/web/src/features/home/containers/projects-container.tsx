import { getProjects } from '@/features/projects/api/projects';
import { getLocale, getTranslations } from 'next-intl/server';
import { ProjectsWidget } from '../widgets/projects-widget';

export async function ProjectsContainer() {
  const [t, locale] = await Promise.all([getTranslations('sections.projects'), getLocale()]);
  const projects = await getProjects(locale);

  return (
    <ProjectsWidget
      id="projects"
      title={t('title')}
      viewAllLabel={t('viewAll')}
      projects={projects}
    />
  );
}
