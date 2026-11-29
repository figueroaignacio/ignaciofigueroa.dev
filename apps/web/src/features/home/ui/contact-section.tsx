'use client';

import { Link } from '@/i18n/navigation';
import { SOCIAL_LINKS } from '@/shared/lib/social-links';
import { useTranslations } from 'next-intl';
import { ContactLetter } from './contact-letter';

const SITE_LINKS = [
  { label: 'pics', href: 'https://pics.ignaciofigueroa.dev' },
  { label: 'links', href: 'https://links.ignaciofigueroa.dev' },
];

const minorLink =
  'inline-flex min-h-11 items-center text-foreground underline-offset-4 transition-colors hover:text-brand-text hover:underline';

export function ContactSection() {
  const t = useTranslations('components.contactForm');
  const tLetter = useTranslations('components.contactLetter');
  const tPages = useTranslations('pages.contact');
  const tUi = useTranslations('ui');
  const email = SOCIAL_LINKS[0];
  const socials = SOCIAL_LINKS.slice(1);

  return (
    <section id="contact" className="contact-stage scroll-mt-12" aria-labelledby="contact-title">
      <div
        className="relative mx-auto flex w-full max-w-[68rem] flex-col gap-10 lg:gap-12"
        data-reveal
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10">
          <h2 id="contact-title" className="font-mono text-[13px] text-muted-foreground">
            <span aria-hidden="true">./{tUi('sectionIndex.contact')}</span>
            <span className="sr-only">{t('title')}</span>
          </h2>
          <p className="max-w-[30rem] text-[15px] leading-relaxed text-muted-foreground sm:text-right">
            {tPages('description')}
          </p>
        </div>

        <ContactLetter />

        <div className="flex flex-col text-[15px] text-muted-foreground">
          <ul className="flex flex-wrap items-center gap-x-5">
            <li className="inline-flex min-h-11 items-center gap-2">
              {tLetter('direct')}
              <a
                href={email.href}
                className="font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-brand"
              >
                {email.handle}
              </a>
            </li>
            {socials.map((link) => (
              <li key={link.id}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className={minorLink}>
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap items-center gap-x-5">
            <li>
              <Link href="/projects" className={minorLink}>
                projects
              </Link>
            </li>
            {SITE_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className={minorLink}>
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
