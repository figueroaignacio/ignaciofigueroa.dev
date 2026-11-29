import { Link } from '@/i18n/navigation';
import { HigoIcon } from '@/shared/components/icons/higo';
import { SOCIAL_LINKS } from '@/shared/lib/social-links';
import { getLocale, getTranslations } from 'next-intl/server';

const REPO = 'https://github.com/figueroaignacio/ignaciofigueroa.dev';
const SECTIONS = ['experience', 'projects', 'about', 'contact'] as const;
const EXTERNAL = SOCIAL_LINKS.filter((link) => link.id === 'github' || link.id === 'linkedin');

const navLink =
  'inline-flex min-h-11 items-center transition-colors hover:text-white focus-visible:text-white';
const metaLink = 'underline-offset-3 hover:underline';

export async function SiteFooter() {
  const locale = await getLocale();
  const t = await getTranslations('components.footer');
  const tUi = await getTranslations('ui');
  const labels = tUi.raw('sectionIndex') as Record<string, string>;
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  const label = (id: string) => {
    const text = labels[id] ?? id;
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-body">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/12 pt-5">
          <Link
            href="/"
            aria-label="Ignacio Figueroa"
            className="inline-flex min-h-11 items-center"
          >
            <HigoIcon size={28} cut="regular" />
          </Link>
          <nav aria-label={t('navLabel')}>
            <ul className="flex flex-wrap items-center gap-x-7 text-[15px] text-white/70">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <Link href={`/#${id}`} className={navLink}>
                    {label(id)}
                  </Link>
                </li>
              ))}
              <li aria-hidden="true" className="h-4 w-px bg-white/20" />
              {EXTERNAL.map((link) => (
                <li key={link.id}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className={navLink}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="site-footer-name">
          <span className="block">Ignacio</span>
          <span className="block">Figueroa</span>
        </p>

        <div className="site-footer-smoke" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="site-footer-meta font-mono">
        <ul className="flex flex-wrap gap-x-7 gap-y-1">
          <li>
            {t('built')} ·{' '}
            <a
              href="https://nachui.tech"
              target="_blank"
              rel="noopener noreferrer"
              className={metaLink}
            >
              NachUI
            </a>
          </li>
          <li>{t('content')}</li>
          <li>{t('type')}</li>
        </ul>
        <ul className="flex flex-wrap gap-x-7 gap-y-1">
          {sha && (
            <li>
              {t('deploy')}{' '}
              <a
                href={`${REPO}/commit/${sha}`}
                target="_blank"
                rel="noopener noreferrer"
                className={metaLink}
              >
                {sha.slice(0, 8)}
              </a>
            </li>
          )}
          <li>{t('place')}</li>
          <li>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className={metaLink}>
              {t('source')}
            </a>
          </li>
          <li>© {new Date().getFullYear()}</li>
        </ul>
      </div>
    </footer>
  );
}
