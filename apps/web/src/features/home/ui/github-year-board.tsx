'use client';

import { AssistantStroll } from '@/features/assistant/ui/assistant-stroll';
import { useCountUp } from '@/shared/hooks/use-count-up';
import { useQueryTab } from '@/shared/hooks/use-query-tab';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import type { GithubContributionDay, TopLanguage, YearContributionData } from '../api/github-stats';

interface GithubYearBoardProps {
  initialYear: string;
  availableYears: number[];
  topLanguages: TopLanguage[];
  years: Record<number, YearContributionData>;
}

const YEAR_WEEKS = 53;
const PHONE_WEEKS = 22;

function bestOf(weeks: GithubContributionDay[][]) {
  return weeks
    .flat()
    .reduce<GithubContributionDay | null>(
      (best, day) => (!best || day.contributionCount > best.contributionCount ? day : best),
      null,
    );
}

export function GithubYearBoard({
  initialYear,
  availableYears,
  topLanguages,
  years,
}: GithubYearBoardProps) {
  const t = useTranslations('sections.github');
  const locale = useLocale();
  const [year, setYear] = useQueryTab('year', availableYears.map(String), initialYear);
  const [day, setDay] = useState<GithubContributionDay | null>(null);

  const data = years[Number(year)];
  const [totalRef, total] = useCountUp<HTMLParagraphElement>(data?.totalContributions ?? 0);

  const weeks = useMemo(() => {
    const filled = (data?.contributions ?? []).map((week) =>
      Array.from({ length: 7 }, (_, row) =>
        week.find(({ date }) => new Date(date).getUTCDay() === row),
      ),
    );
    const blank = Array.from({ length: 7 }, () => undefined);
    const missing = Math.max(0, YEAR_WEEKS - filled.length);
    return [...filled, ...Array.from({ length: missing }, () => blank)];
  }, [data]);
  const lastWeek = data?.contributions.length ?? 0;
  const phoneFrom = Math.max(0, lastWeek - PHONE_WEEKS);

  const best = useMemo(() => bestOf(data?.contributions ?? []), [data]);

  const showDay = (event: React.PointerEvent<HTMLDivElement>) => {
    const date = (event.target as HTMLElement).dataset.date;
    const found = date && data?.contributions.flat().find((entry) => entry.date === date);
    if (found && found !== day) setDay(found);
  };

  const label = day
    ? t('day', {
        count: day.contributionCount,
        date: new Date(day.date).toLocaleDateString(locale, {
          day: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        }),
      })
    : t('total', { year });

  return (
    <>
      <p ref={totalRef} className="board-name tabular-nums">
        {(day ? day.contributionCount : total).toLocaleString(locale, { useGrouping: true })}
      </p>
      <p className="mt-2.5 text-[15px] text-muted-foreground sm:text-[17px]">{label}</p>

      <div className="board board-wide">
        <div className="year-field">
          <div className="year-track" aria-hidden="true">
            <AssistantStroll className="year-walker" />
          </div>
          <div
            role="img"
            aria-label={`${(data?.totalContributions ?? 0).toLocaleString(locale, { useGrouping: true })} ${t('total', { year })}`}
            className="year"
            style={{ '--cols': weeks.length } as React.CSSProperties}
            onPointerOver={showDay}
            onPointerDown={showDay}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') setDay(null);
            }}
          >
            {weeks.map((week, column) => (
              <div
                key={`${year}-${column}`}
                className="year-week"
                style={{ '--col': column } as React.CSSProperties}
                data-old={column < phoneFrom || column >= phoneFrom + PHONE_WEEKS || undefined}
              >
                {week.map((entry, row) => (
                  <span
                    key={row}
                    className="year-day"
                    data-level={entry?.contributionLevel ?? (column === 0 ? undefined : 'OFF')}
                    data-date={entry?.date}
                    data-active={(entry && entry.date === day?.date) || undefined}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div role="group" aria-label={t('title')} className="board-row year-keys mt-2">
          {availableYears.map((option) => (
            <button
              key={option}
              type="button"
              className="board-key"
              aria-pressed={String(option) === year}
              onClick={() => {
                setDay(null);
                setYear(String(option));
              }}
            >
              {option}
            </button>
          ))}
          {best && (
            <button type="button" className="board-key year-best" onClick={() => setDay(best)}>
              {t('best')}
            </button>
          )}
        </div>

        <ul aria-label={t('languages')} className="year-languages">
          {topLanguages.map(({ language, count }) => (
            <li
              key={language}
              className="board-key"
              style={{ '--count': count } as React.CSSProperties}
            >
              {language} <span className="text-white/65">{count}</span>
            </li>
          ))}
        </ul>
      </div>

      <a
        href="https://github.com/figueroaignacio"
        target="_blank"
        rel="noopener noreferrer"
        className="board-link mt-4"
      >
        github.com/figueroaignacio ↗
      </a>
    </>
  );
}
