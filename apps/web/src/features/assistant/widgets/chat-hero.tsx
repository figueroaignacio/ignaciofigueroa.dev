'use client';

import { useTranslations } from 'next-intl';
import { ChatSuggestions } from '../ui/chat-suggestions';

interface ChatHeroProps {
  onQuickAction: (text: string) => void;
}

export function ChatHero({ onQuickAction }: ChatHeroProps) {
  const t = useTranslations('components.chat.empty');

  return (
    <div className="flex flex-col items-center gap-5 px-3 text-center">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-semibold tracking-tight text-balance">{t('title')}</h2>
        <p className="text-muted-foreground mx-auto max-w-xs text-sm leading-relaxed text-balance">
          {t('subtitle')}
        </p>
      </div>
      <ChatSuggestions onSuggestionClick={onQuickAction} className="max-w-sm justify-center" />
    </div>
  );
}
