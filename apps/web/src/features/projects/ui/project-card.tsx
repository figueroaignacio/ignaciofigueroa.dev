'use client';

import { Link } from '@/i18n/navigation';
import type { Project } from '@/shared/lib/content-types';
import { Badge } from '@/shared/components/ui/badge';
import { Frame } from '@/shared/components/ui/frame';
import { TechChip, TechChipGroup } from '@/shared/components/ui/tech-chip';
import { useTilt } from '@/shared/hooks/use-tilt';
import { normalizeSvg } from '@/shared/lib/normalize-svg';
import { useTranslations } from 'next-intl';
import { labelName, type LabelNames } from '../lib/label-name';

export function ProjectCard({
  slug,
  subtitle,
  title,
  demo,
  repository,
  technologies,
  labels,
}: Partial<Project>) {
  const t = useTranslations('components.projectItem.actions');
  const tItem = useTranslations('components.projectItem');
  const names = tItem.raw('labelNames') as LabelNames;
  const tilt = useTilt<HTMLDivElement>();

  const techList = technologies ?? [];
  const labelList = labels ?? [];

  return (
    <Frame className="tilt-card bg-card" {...tilt}>
      <Frame.Header className="px-2.5 py-2 flex-row flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
          <h2 className="type-item-title text-foreground">
            <Link href={`/projects/${slug}`} className="hover:text-brand-text transition-colors">
              {title}
            </Link>
          </h2>
          {labelList.length > 0 && (
            <span className="flex flex-wrap items-center gap-1.5">
              {labelList.map((label) => (
                <Badge
                  key={label.id}
                  variant="outline"
                  className="rounded-full font-mono text-[11px] font-normal text-muted-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-current opacity-50"
                  />
                  {labelName(label.label, names)}
                </Badge>
              ))}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono">
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center text-muted-foreground hover:text-brand-text transition-colors"
            >
              {t('preview')}
            </a>
          )}
          {repository && (
            <a
              href={repository}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center text-muted-foreground hover:text-brand-text transition-colors"
            >
              {t('source')}
            </a>
          )}
          <Link
            href={`/projects/${slug}`}
            aria-label={t('detailsLabel', { title: title ?? '' })}
            className="inline-flex min-h-6 items-center text-muted-foreground hover:text-brand-text transition-colors"
          >
            {t('details')}
          </Link>
        </div>
      </Frame.Header>

      <Frame.Panel className="bg-background">
        {subtitle && <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}

        {techList.length > 0 && (
          <TechChipGroup className="mt-2.5 first:mt-0">
            {techList.map((tech) => {
              const techIcon = tech.icon;
              return (
                <TechChip
                  key={tech.id}
                  icon={
                    techIcon?.svg ? (
                      <span
                        className="flex size-full items-center justify-center [&>svg]:size-full"
                        dangerouslySetInnerHTML={{ __html: normalizeSvg(techIcon.svg) }}
                      />
                    ) : undefined
                  }
                >
                  {tech.name}
                </TechChip>
              );
            })}
          </TechChipGroup>
        )}
      </Frame.Panel>
    </Frame>
  );
}
