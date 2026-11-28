'use client';

import { Actions } from '@/shared/components/ai/actions';
import { Response } from '@/shared/components/ai/response';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Bubble } from '@/shared/components/ui/bubble';
import { Button } from '@/shared/components/ui/button';
import { Message as MessageRow } from '@/shared/components/ui/message';
import { useTranslations } from 'next-intl';
import { parseMessageContent } from '../lib/parse-message';
import type { ChatEmail, Message } from '../types';
import { AssistantTrace } from '../ui/assistant-trace';
import { ChatFailure } from '../ui/chat-failure';
import { ChatMarkdownContent } from '../ui/chat-markdown-content';
import { ChatContactCards } from './cards/chat-contact-cards';
import { ChatExperienceCards } from './cards/chat-experience-cards';
import { ChatPitchCard } from './cards/chat-pitch-card';
import { ChatProjectCards } from './cards/chat-project-cards';
import { ChatEmailTool } from './chat-email-tool';

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
  isLast?: boolean;
  onRetry?: () => void;
  onApproveEmail?: () => void;
  onDenyEmail?: () => void;
}

export function ChatMessage({
  message,
  isStreaming = false,
  isLast = false,
  onRetry,
  onApproveEmail,
  onDenyEmail,
}: ChatMessageProps) {
  const t = useTranslations('components.chat.messages');
  const parsed = parseMessageContent(message.content);

  if (message.role === 'user') {
    return (
      <MessageRow align="end">
        <MessageRow.Content className="max-w-[85%]">
          <Bubble variant="muted" align="end" className="rounded-2xl rounded-br-md">
            <Bubble.Content className="text-sm">{parsed.cleanContent}</Bubble.Content>
          </Bubble>
        </MessageRow.Content>
      </MessageRow>
    );
  }

  const tools = message.tools ?? [];
  const email: ChatEmail | undefined =
    message.email ??
    (parsed.emailSuccess && parsed.emailSuccessData
      ? { ...parsed.emailSuccessData, status: 'sent' }
      : undefined);
  const text =
    email && email.status !== 'pending' ? t(`email.lead.${email.status}`) : parsed.cleanContent;
  const showTrace = isStreaming || tools.length > 0;
  const finished = !isStreaming && !message.failure && !email && Boolean(text);

  return (
    <MessageRow align="start" className="items-start">
      <MessageRow.Content className="flex w-full max-w-full min-w-0 flex-col gap-4">
        {showTrace && (
          <AssistantTrace tools={tools} isStreaming={isStreaming} hasAnswer={Boolean(text)} />
        )}

        {isStreaming && !text && (
          <div aria-hidden="true" className="flex w-full flex-col gap-2.5 pt-1">
            <Skeleton className="h-2.5 w-11/12 rounded-full" />
            <Skeleton className="h-2.5 w-4/5 rounded-full" />
            <Skeleton className="h-2.5 w-1/2 rounded-full" />
          </div>
        )}

        {text && (
          <Response aria-busy={isStreaming || undefined}>
            <ChatMarkdownContent content={text} streaming={isStreaming} />
          </Response>
        )}

        {!isStreaming && parsed.showProjects && <ChatProjectCards />}
        {!isStreaming && parsed.showExperience && <ChatExperienceCards />}
        {!isStreaming && parsed.showContact && <ChatContactCards />}
        {!isStreaming && parsed.showPitch && parsed.pitchData && (
          <ChatPitchCard data={parsed.pitchData} />
        )}

        {email && (
          <ChatEmailTool
            email={email}
            onApprove={() => onApproveEmail?.()}
            onDeny={() => onDenyEmail?.()}
          />
        )}

        {message.failure && (
          <ChatFailure
            kind={message.failure}
            retryAt={message.retryAt}
            onRetry={isLast && message.failure !== 'quota' ? onRetry : undefined}
          />
        )}

        {message.stopped && !isStreaming && (
          <p className="text-muted-foreground flex items-center gap-1.5 text-[0.8125rem]">
            <span aria-hidden="true" className="bg-muted-foreground size-2 rounded-xs" />
            {t('stopped')}
          </p>
        )}

        {finished && (
          <Actions>
            <Actions.Copy
              text={text}
              label={t('copy')}
              copiedLabel={t('copied')}
              failedLabel={t('copyFailed')}
            />
            {isLast && onRetry && message.stopped && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 gap-1.5 rounded-md px-2 text-xs"
                onClick={onRetry}
                leftIcon={<Actions.Icons.retry className="size-3.5" />}
              >
                {t('retryFull')}
              </Button>
            )}
            {isLast && onRetry && !message.stopped && (
              <Actions.Button label={t('retry')} onClick={onRetry}>
                <Actions.Icons.retry />
              </Actions.Button>
            )}
          </Actions>
        )}
      </MessageRow.Content>
    </MessageRow>
  );
}
