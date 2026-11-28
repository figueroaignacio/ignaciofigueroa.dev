'use client';

import { Sources } from '@/shared/components/ai/sources';
import { useTranslations } from 'next-intl';

const SITE = 'https://ignaciofigueroa.dev';

export function ChatContactCards() {
  const t = useTranslations('components.chat.messages.data');
  const tCv = useTranslations('components.ctaCv');

  const links = [
    {
      id: 'email',
      title: 'contact@ignaciofigueroa.dev',
      href: 'mailto:contact@ignaciofigueroa.dev',
    },
    { id: 'github', title: 'GitHub', href: 'https://github.com/figueroaignacio' },
    { id: 'linkedin', title: 'LinkedIn', href: 'https://www.linkedin.com/in/figueroa-ignacio' },
    { id: 'cv', title: t('cv'), href: `${SITE}${tCv('url')}` },
  ];

  return (
    <Sources defaultOpen>
      <Sources.Trigger label={(count) => t('links', { count })} />
      <Sources.Content>
        {links.map((link) => (
          <Sources.Item key={link.id} href={link.href} title={link.title} />
        ))}
      </Sources.Content>
    </Sources>
  );
}
