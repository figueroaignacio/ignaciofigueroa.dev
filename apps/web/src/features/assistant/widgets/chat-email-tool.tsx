'use client';

import { Confirmation } from '@/shared/components/ai/confirmation';
import { Tool, type ToolStatus } from '@/shared/components/ai/tool';
import { Button } from '@/shared/components/ui/button';
import { buttonVariants } from '@/shared/components/ui/button-variants';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';
import type { ChatEmail } from '../types';

const TOOL_STATUS: Record<ChatEmail['status'], ToolStatus> = {
  pending: 'awaiting-approval',
  sending: 'running',
  sent: 'complete',
  failed: 'error',
  denied: 'denied',
};

const CONTACT = 'contact@ignaciofigueroa.dev';

interface ChatEmailToolProps {
  email: ChatEmail;
  onApprove: () => void;
  onDeny: () => void;
}

export function ChatEmailTool({ email, onApprove, onDeny }: ChatEmailToolProps) {
  const t = useTranslations('components.chat.messages.email');
  const status = TOOL_STATUS[email.status];
  const open = email.status === 'pending' || email.status === 'failed';
  const draft = `${t('replyTo')}: ${email.email}\n\n${email.message}`;
  const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent(t('subject'))}&body=${encodeURIComponent(email.message)}`;

  return (
    <Tool key={open ? 'open' : 'closed'} status={status} defaultOpen={open}>
      <Tool.Header
        name={t('name')}
        description={t(`describe.${email.status}`, { email: email.email })}
        statusLabels={{
          'awaiting-approval': t('status.pending'),
          running: t('status.sending'),
          complete: t('status.sent'),
          error: t('status.failed'),
          denied: t('status.denied'),
        }}
      />
      <Tool.Content>
        <Tool.Input label={t('label')}>{draft}</Tool.Input>
        {email.status === 'pending' && (
          <Confirmation approvedLabel={t('approved')} deniedLabel={t('denied')}>
            <Confirmation.Title>{t('confirmTitle')}</Confirmation.Title>
            <Confirmation.Description>{t('confirmBody')}</Confirmation.Description>
            <Confirmation.Actions>
              <Confirmation.Deny onClick={onDeny}>{t('deny')}</Confirmation.Deny>
              <Confirmation.Approve onClick={onApprove}>{t('approve')}</Confirmation.Approve>
            </Confirmation.Actions>
          </Confirmation>
        )}
        {email.status === 'failed' && (
          <>
            <Tool.Output label={t('output')} error>
              {t('failed')}
            </Tool.Output>
            <div className="flex flex-wrap justify-end gap-2">
              <a
                href={mailto}
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'rounded-full')}
              >
                {t('openMail')}
              </a>
              <Button size="sm" className="rounded-full" onClick={onApprove}>
                {t('retry')}
              </Button>
            </div>
          </>
        )}
      </Tool.Content>
    </Tool>
  );
}
