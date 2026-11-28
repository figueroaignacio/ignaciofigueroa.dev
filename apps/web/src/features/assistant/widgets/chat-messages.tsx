'use client';

import { Conversation } from '@/shared/components/ai/conversation';
import { useTranslations } from 'next-intl';
import type { Message } from '../types';
import type { ToolName } from '../lib/parse-stream';
import { ChatSuggestions, type SuggestionKey } from '../ui/chat-suggestions';
import { ChatHero } from './chat-hero';
import { ChatMessage } from './chat-message';

const FOLLOW_UPS: Partial<Record<ToolName, SuggestionKey[]>> = {
  get_experience: ['projects', 'recruiterMode', 'contact'],
  get_projects: ['technologies', 'work', 'contact'],
  analyze_job_description: ['contact', 'projects', 'work'],
};

const DEFAULT_FOLLOW_UPS: SuggestionKey[] = [
  'projects',
  'technologies',
  'work',
  'recruiterMode',
  'contact',
];

function followUpsFor(tools: ToolName[] = []): SuggestionKey[] {
  for (const tool of [...tools].reverse()) {
    const keys = FOLLOW_UPS[tool];
    if (keys) return keys;
  }
  return DEFAULT_FOLLOW_UPS;
}

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
  isBlocked: boolean;
  onSuggestionClick: (text: string) => void;
  onRetry: () => void;
  onApproveEmail: (index: number) => void;
  onDenyEmail: (index: number) => void;
}

export function ChatMessages({
  messages,
  isLoading,
  isBlocked,
  onSuggestionClick,
  onRetry,
  onApproveEmail,
  onDenyEmail,
}: ChatMessagesProps) {
  const t = useTranslations('components.chat.messages');
  const last = messages[messages.length - 1];
  const asked = messages.filter((m) => m.role === 'user').map((m) => m.content.trim());
  const showFollowUps =
    !isLoading &&
    !isBlocked &&
    last?.role === 'assistant' &&
    !last.failure &&
    !last.email &&
    !last.stopped;

  return (
    <Conversation label={t('thread')} className="h-full">
      <Conversation.Content className="flex min-h-full flex-col gap-7 px-4 pt-2 pb-6">
        {messages.length === 0 ? (
          <div className="my-auto py-6">
            <ChatHero onQuickAction={onSuggestionClick} />
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <ChatMessage
                key={`${index}-${message.timestamp ?? ''}`}
                message={message}
                isStreaming={isLoading && index === messages.length - 1}
                isLast={index === messages.length - 1}
                onRetry={onRetry}
                onApproveEmail={() => onApproveEmail(index)}
                onDenyEmail={() => onDenyEmail(index)}
              />
            ))}
            {showFollowUps && (
              <ChatSuggestions
                onSuggestionClick={onSuggestionClick}
                keys={followUpsFor(last?.tools)}
                exclude={asked}
                limit={3}
              />
            )}
          </>
        )}
      </Conversation.Content>
      <Conversation.ScrollButton label={t('scrollToBottom')} />
    </Conversation>
  );
}
