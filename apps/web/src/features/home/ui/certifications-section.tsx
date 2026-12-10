import { Section } from '@/shared/components/ui/section';
import { getTranslations } from 'next-intl/server';
import { CertificationsPassport, type CertificationItem } from './certifications-passport';

export async function CertificationsSection() {
  const t = await getTranslations('sections.certifications');
  const items = t.raw('items') as CertificationItem[];

  if (!items || items.length === 0) return null;

  return (
    <Section id="certifications" title={t('title')} className="board-island">
      <CertificationsPassport items={items} />
    </Section>
  );
}
