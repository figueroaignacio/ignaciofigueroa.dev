import { PeekBot } from '@/features/assistant/ui/assistant-scenes';
import { Section } from '@/shared/components/ui/section';
import { getTranslations } from 'next-intl/server';
import { BASE_URL } from '@/shared/lib/constants';
import { AskAiComposer } from './ask-ai-composer';

export async function AskAiSection() {
  const t = await getTranslations('sections.askAi');

  return (
    <Section
      id="ask-ai"
      title={t('title')}
      tone="brand"
      className="bot-floor board-island"
      accessory={<PeekBot />}
    >
      <div className="flex flex-col gap-8" data-reveal>
        <p className="max-w-[52ch] text-lg leading-snug font-medium tracking-[-0.015em] text-pretty">
          {t('description')}
        </p>
        <AskAiComposer prompt={t('prompt', { url: `${BASE_URL}/llms.txt` })} />
      </div>
    </Section>
  );
}
