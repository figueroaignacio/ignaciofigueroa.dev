import { Section } from '@/shared/components/ui/section';
import { useTranslations } from 'next-intl';
import { StackKeyboard } from '../widgets/stack-keyboard';

export function TechStack() {
  const t = useTranslations('sections.stack');

  return (
    <Section id="stack" title={t('title')} className="stack-island">
      <StackKeyboard />
    </Section>
  );
}
