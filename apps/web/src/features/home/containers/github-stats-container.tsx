import { Section } from '@/shared/components/ui/section';
import { getTranslations } from 'next-intl/server';
import { getGithubStats } from '../api/github-stats';
import { GithubYearBoard } from '../ui/github-year-board';

export async function GithubStatsContainer() {
  const t = await getTranslations('sections.github');
  const stats = await getGithubStats();

  if (!stats) return null;

  const availableYears = Object.keys(stats.years)
    .map(Number)
    .sort((a, b) => b - a);

  const currentYear = new Date().getFullYear();
  const initialYear = availableYears.includes(currentYear)
    ? String(currentYear)
    : String(availableYears[0]);

  return (
    <Section id="github" title={t('title')} className="board-island">
      <GithubYearBoard
        initialYear={initialYear}
        availableYears={availableYears}
        topLanguages={stats.topLanguages}
        years={stats.years}
      />
    </Section>
  );
}
