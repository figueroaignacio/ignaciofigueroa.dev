'use client';

import { AlertCircleIcon, InfoIcon, MailIcon } from '@/shared/components/icons';
import { buttonVariants } from '@/shared/components/ui/button-variants';
import { Button } from '@/shared/components/ui/button';
import { Callout } from '@/shared/components/ui/callout';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import type { ChatFailure as ChatFailureKind } from '../types';

interface ChatFailureProps {
  kind: ChatFailureKind;
  retryAt?: number;
  onRetry?: () => void;
}

function useSecondsLeft(until?: number) {
  const [now, setNow] = useState(() => Date.now());
  const left = until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;

  useEffect(() => {
    if (!left) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [left]);

  return left;
}

export function ChatFailure({ kind, retryAt, onRetry }: ChatFailureProps) {
  const t = useTranslations('components.chat.messages');
  const secondsLeft = useSecondsLeft(kind === 'rate' ? retryAt : undefined);
  const tCv = useTranslations('components.ctaCv');

  if (kind === 'quota') {
    return (
      <Callout variant="warning" role="status" icon={<InfoIcon className="size-4" />}>
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold">{t('quota.title')}</strong> {t('quota.body')}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <a
            href="mailto:contact@ignaciofigueroa.dev"
            className={cn(buttonVariants({ size: 'sm' }), 'rounded-full')}
          >
            <MailIcon className="size-3.5" />
            {t('quota.email')}
          </a>
          <a
            href={tCv('url')}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'rounded-full')}
          >
            {t('quota.cv')}
          </a>
        </div>
      </Callout>
    );
  }

  const copy = kind === 'rate' ? 'rate' : 'error';

  return (
    <Callout variant="danger" role="alert" icon={<AlertCircleIcon className="size-4" />}>
      <p className="text-sm leading-relaxed">
        <strong className="font-semibold">{t(`${copy}.title`)}</strong> {t(`${copy}.body`)}
      </p>
      {onRetry && (
        <div className="pt-2">
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full"
            disabled={secondsLeft > 0}
            onClick={onRetry}
          >
            {secondsLeft > 0 ? t('rate.retryIn', { seconds: secondsLeft }) : t(`${copy}.retry`)}
          </Button>
        </div>
      )}
    </Callout>
  );
}
