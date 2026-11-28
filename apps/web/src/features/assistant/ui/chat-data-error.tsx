'use client';

import { Link } from '@/i18n/navigation';
import { Tool } from '@/shared/components/ai/tool';
import { buttonVariants } from '@/shared/components/ui/button-variants';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';

interface ChatDataErrorProps {
  name: string;
  message: string;
  onRetry: () => void;
  fallback?: { label: string; href: string };
}

export function ChatDataError({ name, message, onRetry, fallback }: ChatDataErrorProps) {
  const t = useTranslations('components.chat.messages.data');

  return (
    <Tool status="error" defaultOpen>
      <Tool.Header
        name={name}
        description={t('loadFailed')}
        statusLabels={{ error: t('loadFailed') }}
      />
      <Tool.Content>
        <Tool.Output label={t('output')} error>
          {message}
        </Tool.Output>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" className="rounded-full" onClick={onRetry}>
            {t('retry')}
          </Button>
          {fallback && (
            <Link
              href={fallback.href}
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'rounded-full')}
            >
              {fallback.label}
            </Link>
          )}
        </div>
      </Tool.Content>
    </Tool>
  );
}
