'use client';

import { PlusIcon, XIcon } from '@/shared/components/icons';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Message } from '../types';
import { ChatComposer } from './chat-composer';
import { ChatMessages } from './chat-messages';

export interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  isBlocked: boolean;
  showUndo: boolean;
  autoFocus?: boolean;
  onSend: (text: string) => void;
  onRetry: () => void;
  onStop: () => void;
  onApproveEmail: (index: number) => void;
  onDenyEmail: (index: number) => void;
  onReset: () => void;
  onUndo: () => void;
  onClose: () => void;
}

const headerButton =
  'text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring flex size-8 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:size-11';

export function ChatPanel({
  messages,
  isLoading,
  isBlocked,
  showUndo,
  autoFocus = false,
  onSend,
  onRetry,
  onStop,
  onApproveEmail,
  onDenyEmail,
  onReset,
  onUndo,
  onClose,
}: ChatPanelProps) {
  const t = useTranslations('components.chat');
  const reduceMotion = useReducedMotion();

  return (
    <div className="chat-surface flex h-full w-full flex-col overflow-hidden">
      <header className="safe-top flex h-14 shrink-0 items-center gap-1 ps-5 pe-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-sm leading-tight font-semibold">{t('header.title')}</h2>
          <p className="text-muted-foreground truncate text-xs leading-snug">
            {isBlocked ? t('header.subtitleBlocked') : t('header.subtitle')}
          </p>
        </div>
        {messages.length > 0 && !isBlocked && (
          <button
            type="button"
            onClick={onReset}
            className={headerButton}
            aria-label={t('header.newChat')}
            title={t('header.newChat')}
          >
            <PlusIcon className="size-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className={headerButton}
          aria-label={t('header.close')}
          title={t('header.close')}
        >
          <XIcon className="size-4" />
        </button>
      </header>

      <div className="relative min-h-0 flex-1">
        <ChatMessages
          messages={messages}
          isLoading={isLoading}
          isBlocked={isBlocked}
          onSuggestionClick={onSend}
          onRetry={onRetry}
          onApproveEmail={onApproveEmail}
          onDenyEmail={onDenyEmail}
        />

        <AnimatePresence>
          {showUndo && (
            <motion.div
              role="status"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="bg-popover absolute inset-x-3 bottom-3 z-10 flex items-center gap-3 rounded-md py-2 ps-4 pe-2 text-sm shadow-md"
            >
              <span className="flex-1">{t('reset.done')}</span>
              <button
                type="button"
                onClick={onUndo}
                className="bg-secondary hover:bg-muted focus-visible:ring-ring h-8 rounded-full px-3 text-sm font-medium shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:h-11"
              >
                {t('reset.undo')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="pb-safe shrink-0 px-3 pt-2 pb-3">
        <ChatComposer
          isLoading={isLoading}
          isBlocked={isBlocked}
          autoFocus={autoFocus}
          onSend={onSend}
          onStop={onStop}
        />
      </div>
    </div>
  );
}
