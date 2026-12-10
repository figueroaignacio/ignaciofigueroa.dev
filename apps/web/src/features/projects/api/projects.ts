import { apiPublic, toQuery } from '@/shared/lib/api-server';
import type { Project } from '@/shared/lib/content-types';
import type { Locale } from 'next-intl';

const RETIRED_SLUGS = ['services-ai-assistant', 'asistente-de-ia-de-servicios'];

function isRetired(slug: string) {
  return RETIRED_SLUGS.includes(slug.replace(/-(es|en)$/, ''));
}

export async function getProjects(locale: Locale): Promise<Project[]> {
  const projects = await apiPublic<Project[]>(`/projects${toQuery({ locale })}`, {
    tags: ['projects'],
  });
  return projects.filter((project) => !isRetired(project.slug));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (isRetired(slug)) return null;
  try {
    return await apiPublic<Project>(`/projects/${slug}`, { tags: ['projects', `project-${slug}`] });
  } catch {
    return null;
  }
}

/**
 * Slugs are unique across locales and the English and Spanish records of the
 * same project do not share one, so an alternate link can only be claimed after
 * checking that the counterpart actually exists.
 */
export async function getProjectSlugs(locale: Locale): Promise<string[]> {
  const slugs = await apiPublic<string[]>(`/projects/slugs/${locale}`, { tags: ['projects'] });
  return slugs.filter((slug) => !isRetired(slug));
}
