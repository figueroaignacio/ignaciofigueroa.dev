import { type Locale } from 'next-intl';

const SIZE = { width: 1200, height: 630 };

function lang(locale: Locale) {
  return locale === 'es' ? 'es' : 'en';
}

export function ogImages(locale: Locale, alt: string) {
  return [
    { url: `/images/og/og-${lang(locale)}.gif`, type: 'image/gif', alt, ...SIZE },
    { url: `/images/og/og-${lang(locale)}.png`, type: 'image/png', alt, ...SIZE },
  ];
}

export function twitterImages(locale: Locale, alt: string) {
  return [{ url: `/images/og/og-${lang(locale)}.png`, alt, ...SIZE }];
}
