'use client';

import { Link } from '@/i18n/navigation';
import { useQueryTab } from '@/shared/hooks/use-query-tab';
import type { Project } from '@/shared/lib/content-types';
import { useTranslations } from 'next-intl';
import { type CSSProperties, useMemo } from 'react';
import {
  buildProjectMap,
  isNear,
  type ProjectMapLink,
  type ProjectMapNode,
} from '../lib/project-map';
import { ProjectMedia } from './project-media';

const action =
  'inline-flex min-h-11 items-center text-[15px] font-medium underline decoration-border underline-offset-4 transition-colors hover:text-brand-text hover:decoration-brand';

function linkStyle({ col, row, cols, rows }: ProjectMapLink) {
  return { '--col': col, '--row': row, '--cols': cols, '--rows': rows } as CSSProperties;
}

function nodeStyle({ col, row, depth, span }: ProjectMapNode) {
  return { '--col': col, '--row': row, '--depth': depth, '--span': span } as CSSProperties;
}

export function ProjectMap({
  projects,
  viewAllLabel,
}: {
  projects: Project[];
  viewAllLabel?: string;
}) {
  const t = useTranslations('sections.projects.map');
  const actions = useTranslations('components.projectItem.actions');
  const map = useMemo(() => buildProjectMap(projects), [projects]);
  const keys = map.nodes.map((node) => node.key);
  const [selectedKey, select] = useQueryTab('project', keys, keys[0] ?? '');
  const selected = map.nodes.find((node) => node.key === selectedKey) ?? map.nodes[0];

  if (!selected) return null;

  const { project } = selected;
  const kindOf = (node: ProjectMapNode) =>
    node.id ? t(`kinds.${node.id}`) : (node.project.labels?.[0]?.label ?? null);

  return (
    <div className="board-wide">
      <ul className="project-map" aria-label={t('label')}>
        {map.links.map((link) => (
          <li
            key={`${link.from}-${link.to}`}
            aria-hidden="true"
            className="map-link"
            data-shape={link.shape}
            data-lit={link.from === selected.id || link.to === selected.id || undefined}
            style={linkStyle(link)}
          />
        ))}
        {map.nodes.map((node) => {
          const active = node.key === selected.key;
          const kind = kindOf(node);
          return (
            <li
              key={node.key}
              className="map-cell"
              data-child={node.depth > 0 || undefined}
              style={nodeStyle(node)}
            >
              <button
                type="button"
                className="map-node"
                aria-pressed={active}
                data-near={isNear(map, selected, node) || undefined}
                onClick={() => select(node.key)}
              >
                <span className="map-node-name">{node.project.title}</span>
                {kind && <span className="map-node-kind">{kind}</span>}
              </button>
            </li>
          );
        })}
        {map.showsYou && (
          <li className="map-cell map-you" style={{ '--col': 3, '--row': 0 } as CSSProperties}>
            <div className="map-node">
              <span className="map-node-name">{t('you.title')}</span>
              <span className="map-node-kind">{t('you.hint')}</span>
            </div>
          </li>
        )}
      </ul>

      <div className="project-sheet" aria-live="polite">
        <div key={selected.key} className="project-sheet-in">
          <h3 className="project-sheet-name">{project.title}</h3>
          {project.subtitle && (
            <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-pretty sm:text-[19px]">
              {project.subtitle}
            </p>
          )}
          {selected.id && (
            <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-pretty text-muted-foreground">
              {t(`links.${selected.id}`)}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-6">
            <Link href={`/projects/${project.slug}`} className={action}>
              {actions('details')} →
            </Link>
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className={action}>
                {actions('preview')} ↗
              </a>
            )}
            {project.repository && (
              <a
                href={project.repository}
                target="_blank"
                rel="noopener noreferrer"
                className={action}
              >
                {actions('source')} ↗
              </a>
            )}
          </div>
        </div>
        <ProjectMedia key={`media-${selected.key}`} id={selected.id} project={project} />
      </div>

      {viewAllLabel && (
        <Link
          href="/projects"
          className="group mt-6 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium transition-colors hover:text-brand-text"
        >
          {viewAllLabel}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      )}
    </div>
  );
}
