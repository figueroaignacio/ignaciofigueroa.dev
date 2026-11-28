'use client';

import { formatDate } from '@/shared/lib/format-date';
import { useLocale, useTranslations } from 'next-intl';
import { useChatExperience } from '../../hooks/use-chat-data';
import { ChatDataError } from '../../ui/chat-data-error';
import { ChatDataList, ChatDataListSkeleton } from '../../ui/chat-data-list';

export function ChatExperienceCards() {
  const locale = useLocale();
  const { data: experiences, isLoading, error, reload } = useChatExperience();
  const t = useTranslations('components.chat.messages.data');

  if (isLoading) return <ChatDataListSkeleton rows={2} />;

  if (error) {
    return (
      <ChatDataError name={t('experienceName')} message={t('experienceFailed')} onRetry={reload} />
    );
  }

  if (!experiences?.length) {
    return <p className="text-muted-foreground text-sm">{t('experienceEmpty')}</p>;
  }

  return (
    <ChatDataList
      rows={experiences.map((experience) => {
        const start = formatDate(experience.startDate, locale);
        const end = experience.endDate ? formatDate(experience.endDate, locale) : t('present');
        return {
          id: experience.id,
          title: `${experience.title} · ${experience.company}`,
          detail: `${start} – ${end}`,
        };
      })}
    />
  );
}
