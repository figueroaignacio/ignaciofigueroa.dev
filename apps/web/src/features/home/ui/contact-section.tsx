'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { SOCIAL_LINKS } from '@/shared/lib/social-links';
import { ContactForm } from './contact-form';

const SITE_LINKS = [
  { label: 'pics', href: 'https://pics.ignaciofigueroa.dev' },
  { label: 'links', href: 'https://links.ignaciofigueroa.dev' },
];

const minorLink =
  'inline-flex min-h-11 items-center text-[15px] text-foreground underline-offset-4 transition-colors hover:text-brand-text hover:underline';

export function ContactSection() {
  const t = useTranslations('components.contactForm');
  const tPages = useTranslations('pages.contact');
  const email = SOCIAL_LINKS[0];
  const socials = SOCIAL_LINKS.slice(1);

  return (
    <section id="contact" className="contact-stage scroll-mt-12">
      <div className="relative flex w-full flex-col gap-10 lg:gap-14" data-reveal>
        <h2 className="type-hero">{t('title')}</h2>

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="flex max-w-[36rem] flex-col">
            <p className="text-lg leading-snug font-medium tracking-[-0.015em] text-pretty text-foreground">
              {tPages('description')}
            </p>

            <a
              href={email.href}
              className="mt-6 w-fit text-lg font-medium text-foreground underline decoration-border underline-offset-8 transition-colors hover:text-brand-text hover:decoration-brand"
            >
              {email.handle}
            </a>

            <ul className="mt-6 flex flex-wrap items-center gap-x-6">
              {socials.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className={minorLink}
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>

            <ul className="flex flex-wrap items-center gap-x-6">
              <li>
                <Link href="/projects" className={minorLink}>
                  projects
                </Link>
              </li>
              {SITE_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={minorLink}
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full max-w-lg shrink-0 rounded-lg bg-card p-6 text-left shadow-sm sm:p-8">
            <h3 className="mb-6 text-lg font-medium tracking-[-0.02em]">{tPages('formTitle')}</h3>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
