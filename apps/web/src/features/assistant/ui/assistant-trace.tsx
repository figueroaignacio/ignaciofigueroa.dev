'use client';

import { ChainOfThought, type ChainOfThoughtStatus } from '@/shared/components/ai/chain-of-thought';
import { Shimmer } from '@/shared/components/ai/shimmer';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ToolName } from '../lib/parse-stream';

type TraceStep = 'reading' | 'writing' | ToolName;

interface AssistantTraceProps {
  tools: ToolName[];
  isStreaming: boolean;
  hasAnswer: boolean;
}

export function AssistantTrace({ tools, isStreaming, hasAnswer }: AssistantTraceProps) {
  const t = useTranslations('components.chat.messages');
  const [userOpen, setUserOpen] = useState(false);

  const working = isStreaming && !hasAnswer;
  const steps: TraceStep[] = ['reading', ...tools];
  if (hasAnswer) steps.push('writing');

  const statusOf = (index: number): ChainOfThoughtStatus =>
    isStreaming && index === steps.length - 1 ? 'active' : 'complete';

  const header = working ? (
    <Shimmer as="span">{t('thinking')}</Shimmer>
  ) : isStreaming ? (
    t('answering')
  ) : (
    t('steps', { count: tools.length })
  );

  return (
    <ChainOfThought open={working || userOpen} onOpenChange={setUserOpen}>
      <ChainOfThought.Header>{header}</ChainOfThought.Header>
      <ChainOfThought.Content>
        {steps.map((step, index) => {
          const status = statusOf(index);
          return (
            <ChainOfThought.Step
              key={step}
              status={status}
              statusLabels={{
                complete: t('stepStatus.complete'),
                active: t('stepStatus.active'),
                pending: t('stepStatus.pending'),
              }}
              label={
                status === 'active' ? (
                  <Shimmer as="span">{t(`traceNow.${step}`)}</Shimmer>
                ) : (
                  t(`trace.${step}`)
                )
              }
            />
          );
        })}
      </ChainOfThought.Content>
    </ChainOfThought>
  );
}
