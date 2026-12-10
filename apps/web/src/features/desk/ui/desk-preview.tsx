'use client';

import { BoxIcon } from '@/shared/components/icons';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import preview from '../assets/preview.webp';
import { deskStore, useDesk } from '../lib/desk-store';

const warm = () => void import('../scene/desk-scene').catch(() => undefined);

export function DeskPreview() {
  const desk = useDesk();
  const t = useTranslations('ui.desk');

  if (!desk.available) return null;

  return (
    <button
      type="button"
      className="desk-preview hero-rise"
      style={{ '--d': '380ms' } as React.CSSProperties}
      onClick={deskStore.enter}
      onPointerEnter={warm}
      onFocus={warm}
    >
      <Image
        src={preview}
        alt=""
        sizes="(min-width: 64rem) 27rem, (min-width: 40rem) 40rem, 100vw"
        loading="eager"
      />
      <span className="desk-preview-label">
        <BoxIcon size={16} aria-hidden="true" className="size-4 shrink-0" />
        {t('enter')}
      </span>
    </button>
  );
}
