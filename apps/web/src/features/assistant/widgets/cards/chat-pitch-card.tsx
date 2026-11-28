'use client';

import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';

interface PitchData {
  match_score: number;
  role: string;
  company: string;
  pitch: string;
}

interface ChatPitchCardProps {
  data: PitchData;
}

const LOW_MATCH = 65;

export function ChatPitchCard({ data }: ChatPitchCardProps) {
  const t = useTranslations('components.chat.messages.data');
  const { match_score, role, company, pitch } = data;
  const low = match_score < LOW_MATCH;

  return (
    <div className="bg-card flex w-full flex-col gap-2.5 rounded-lg p-4 shadow-sm">
      <span className="text-muted-foreground truncate font-mono text-[0.6875rem]">
        {[role, company].filter(Boolean).join(' · ')}
      </span>
      <div className="flex items-baseline gap-2">
        <span
          className={cn(
            'text-3xl font-semibold tracking-tight tabular-nums',
            low && 'text-warning-text',
          )}
        >
          {match_score} %
        </span>
        <span className="text-muted-foreground text-sm">{t('match')}</span>
      </div>
      <p className="text-sm leading-relaxed">{pitch}</p>
    </div>
  );
}
