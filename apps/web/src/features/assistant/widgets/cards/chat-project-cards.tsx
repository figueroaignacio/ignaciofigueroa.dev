'use client';

import { useTranslations } from 'next-intl';
import { useChatProjects } from '../../hooks/use-chat-data';
import { ChatDataError } from '../../ui/chat-data-error';
import { ChatDataList, ChatDataListSkeleton } from '../../ui/chat-data-list';

const VISIBLE = 3;

export function ChatProjectCards() {
  const { data: projects, isLoading, error, reload } = useChatProjects();
  const t = useTranslations('components.chat.messages.data');

  if (isLoading) return <ChatDataListSkeleton />;

  if (error) {
    return (
      <ChatDataError
        name={t('projectsName')}
        message={t('projectsFailed')}
        onRetry={reload}
        fallback={{ label: t('openProjects'), href: '/projects' }}
      />
    );
  }

  if (!projects?.length) {
    return <p className="text-muted-foreground text-sm">{t('projectsEmpty')}</p>;
  }

  return (
    <ChatDataList
      rows={projects.slice(0, VISIBLE).map((project) => ({
        id: project.id,
        title: project.title,
        detail: project.description,
        href: `/projects/${project.slug}`,
      }))}
      more={
        projects.length > VISIBLE
          ? { label: t('seeAllProjects', { count: projects.length }), href: '/projects' }
          : undefined
      }
    />
  );
}
