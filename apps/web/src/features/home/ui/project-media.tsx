'use client';

import type { Project } from '@/shared/lib/content-types';
import { videoPoster } from '@/shared/lib/video-poster';
import { useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import type { ProjectNodeId } from '../lib/project-map';

const CAPTURES: Partial<Record<ProjectNodeId, (locale: string) => string>> = {
  nachui: (locale) => `/images/projects/nachui-${locale}.webp`,
  cli: (locale) => `/images/projects/cli-${locale}.webp`,
  support: (locale) => `/images/projects/support-${locale}.webp`,
  assistant: (locale) => `/images/projects/assistant-${locale}.webp`,
};

function RegistryAnswer() {
  return (
    <code className="project-code">
      <span data-tone="strong">GET /registry/button</span>
      <span>{'{'}</span>
      <span>
        {'  "slug": '}
        <span data-tone="brand">&quot;ui/button&quot;</span>,
      </span>
      <span>{'  "dependencies": [ … ],'}</span>
      <span>
        {'  "code": '}
        <span data-tone="brand">&quot;&apos;use client&apos;; …&quot;</span>
      </span>
      <span>{'}'}</span>
    </code>
  );
}

function AssistantAnswer() {
  const t = useTranslations('sections.projects.map.chat');

  return (
    <code className="project-code">
      <span data-tone="strong">POST /chat</span>
      <span>{t('vector')}</span>
      <span>{t('search')}</span>
      <span>{t('prompt')}</span>
      <span data-tone="brand">{t('stream')}</span>
    </code>
  );
}

export function ProjectMedia({ id, project }: { id: ProjectNodeId | null; project: Project }) {
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);
  const capture = id ? CAPTURES[id]?.(locale) : undefined;

  if (project.videoUrl && !videoFailed) {
    return (
      <div className="project-media">
        <video
          ref={(video) => {
            if (video?.error) setVideoFailed(true);
          }}
          src={project.videoUrl}
          poster={capture ?? videoPoster(project.videoUrl)}
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={project.title}
          onError={() => setVideoFailed(true)}
        />
      </div>
    );
  }

  if (id === 'registry' || id === 'assistantApi') {
    return (
      <div className="project-media">
        {id === 'registry' ? <RegistryAnswer /> : <AssistantAnswer />}
      </div>
    );
  }

  const image = project.image?.url ?? capture;
  if (!image) return null;

  return (
    <div className="project-media">
      <Image
        src={image}
        alt={project.image?.alt || project.title}
        width={1200}
        height={675}
        sizes="(min-width: 64rem) 28rem, 100vw"
        unoptimized={Boolean(project.image)}
      />
    </div>
  );
}
