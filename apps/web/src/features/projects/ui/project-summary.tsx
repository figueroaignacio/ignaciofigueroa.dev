'use client';

import { Response as AiResponse } from '@/shared/components/ai/response';
import { Shimmer } from '@/shared/components/ai/shimmer';
import { AlertCircleIcon, InfoIcon, WandIcon } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui/button';
import { Callout } from '@/shared/components/ui/callout';
import { Card } from '@/shared/components/ui/card';
import { ASSISTANT_API_URL } from '@/shared/lib/constants';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

interface ProjectSummaryProps {
  body: string;
  locale: string;
}

type Status = 'idle' | 'loading' | 'done' | 'error' | 'rate' | 'quota';

async function failureFor(res: Response): Promise<Status> {
  if (res.status !== 429) return 'error';
  const data = (await res.json().catch(() => null)) as { code?: string } | null;
  return data?.code === 'quota' ? 'quota' : 'rate';
}

export function ProjectSummary({ body, locale }: ProjectSummaryProps) {
  const t = useTranslations('components.projectSummary');
  const [status, setStatus] = useState<Status>('idle');
  const [summary, setSummary] = useState<string>('');

  async function handleSummarize() {
    setStatus('loading');
    setSummary('');

    try {
      const res = await fetch(`${ASSISTANT_API_URL}/portfolio/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body, locale }),
      });

      if (!res.ok) {
        setStatus(await failureFor(res));
        return;
      }

      const data = (await res.json()) as { summary: string };
      setSummary(data.summary);
      setStatus('done');
    } catch (error) {
      console.error('Project summary failed:', error);
      setStatus('error');
    }
  }

  if (status === 'loading') {
    return (
      <Card className="w-full max-w-2xl" aria-live="polite">
        <Card.Content compact>
          <Shimmer className="text-sm font-medium">{t('loading')}</Shimmer>
        </Card.Content>
      </Card>
    );
  }

  if (status === 'done' && summary) {
    return (
      <Card className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both">
        <Card.Header compact className="flex-row items-center justify-between space-y-0">
          <Card.Title as="h2" className="type-label text-muted-foreground">
            {t('title')}
          </Card.Title>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStatus('idle')}
            aria-label={t('dismissLabel')}
            className="rounded-full text-muted-foreground hover:text-foreground"
          >
            {t('dismiss')}
          </Button>
        </Card.Header>
        <Card.Content compact>
          <AiResponse>
            <p>{summary}</p>
          </AiResponse>
        </Card.Content>
      </Card>
    );
  }

  if (status === 'quota') {
    return (
      <Callout
        variant="warning"
        role="status"
        icon={<InfoIcon className="size-4" />}
        className="max-w-2xl"
      >
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold">{t('quota.title')}</strong> {t('quota.body')}
        </p>
      </Callout>
    );
  }

  if (status === 'error' || status === 'rate') {
    return (
      <Callout
        variant="danger"
        role="alert"
        icon={<AlertCircleIcon className="size-4" />}
        className="max-w-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-relaxed">{t(status === 'rate' ? 'rate' : 'error')}</p>
          <Button variant="outline" size="sm" className="rounded-full" onClick={handleSummarize}>
            {t('retry')}
          </Button>
        </div>
      </Callout>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleSummarize}
      className="text-muted-foreground hover:text-foreground"
      leftIcon={<WandIcon className="size-3.5" strokeWidth={1.5} />}
    >
      {t('button')}
    </Button>
  );
}
