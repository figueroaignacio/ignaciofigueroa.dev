'use client';

import { Tabs } from '@/shared/components/ui/tabs';
import { useCountUp } from '@/shared/hooks/use-count-up';
import { useQueryTab } from '@/shared/hooks/use-query-tab';
import { useTranslations } from 'next-intl';
import { GithubContributionCalendar } from './github-contribution-calendar';
import { GithubStatsCard } from './github-stats-card';
import { GithubStatsClientProps } from './github-stats-types';
import { GithubYearTabs } from './github-year-tabs';

export function GithubStatsClient({
  initialYear,
  availableYears,
  topLanguages,
  years,
}: GithubStatsClientProps) {
  const t = useTranslations('sections.github');
  const [activeYear, setActiveYear] = useQueryTab('year', availableYears.map(String), initialYear);
  const currentYearData = years[Number(activeYear)] || { totalContributions: 0, contributions: [] };
  const [totalRef, total] = useCountUp<HTMLDivElement>(currentYearData.totalContributions);

  return (
    <Tabs
      value={activeYear}
      onValueChange={setActiveYear}
      variant="ghost"
      size="sm"
      className="flex flex-col gap-8"
      data-reveal
    >
      <p className="max-w-[52ch] text-[15px] leading-relaxed">{t('description')}</p>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div ref={totalRef}>
          <GithubStatsCard
            title={`${t('stats.contributions')} (${activeYear})`}
            value={total.toLocaleString()}
          />
        </div>
        <GithubYearTabs availableYears={availableYears} />
      </div>
      <Tabs.Content value={activeYear} className="mt-0 rounded-md">
        <GithubContributionCalendar
          activeYear={activeYear}
          contributions={currentYearData.contributions}
          topLanguages={topLanguages}
          titleText={t('title')}
          topLanguagesLabel={t('stats.topLanguages')}
          lessLabel={t('grid.less')}
          moreLabel={t('grid.more')}
        />
      </Tabs.Content>
    </Tabs>
  );
}
