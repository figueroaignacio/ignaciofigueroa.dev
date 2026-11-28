'use client';

import { PromptInput } from '@/shared/components/ai/prompt-input';
import { Kbd } from '@/shared/components/ui/kbd';
import { useTranslations } from 'next-intl';

interface ChatComposerProps {
  isLoading: boolean;
  isBlocked: boolean;
  autoFocus?: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

export function ChatComposer({
  isLoading,
  isBlocked,
  autoFocus = false,
  onSend,
  onStop,
}: ChatComposerProps) {
  const t = useTranslations('components.chat.input');

  return (
    <PromptInput
      disabled={isBlocked}
      status={isLoading ? 'streaming' : 'ready'}
      onSubmit={({ text }) => {
        if (!text.trim() || isLoading) return false;
        onSend(text);
      }}
    >
      <PromptInput.Body>
        <PromptInput.Textarea
          label={t('label')}
          placeholder={isBlocked ? t('placeholderBlocked') : t('placeholder')}
          autoFocus={autoFocus}
          maxRows={6}
        />
      </PromptInput.Body>
      <PromptInput.Footer>
        <PromptInput.Tools className="text-muted-foreground min-w-0 ps-1.5 text-xs">
          {isBlocked ? (
            <span>{t('blockedHint')}</span>
          ) : (
            <span className="flex items-center gap-1.5 whitespace-nowrap pointer-coarse:hidden">
              <Kbd size="sm">↵</Kbd>
              {t('sendHint')}
              <Kbd size="sm" className="ms-2">
                ⇧ ↵
              </Kbd>
              {t('newlineHint')}
            </span>
          )}
        </PromptInput.Tools>
        <PromptInput.Submit
          status={isLoading ? 'streaming' : 'ready'}
          label={t('send')}
          stopLabel={t('stop')}
          onStop={onStop}
          disabled={isBlocked}
        />
      </PromptInput.Footer>
    </PromptInput>
  );
}
