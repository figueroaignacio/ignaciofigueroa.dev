'use client';

import { MessageCircleIcon } from '@/shared/components/icons';
import { cn } from '@/shared/lib/cn';

interface HeroAskButtonProps {
  label: string;
  className?: string;
}

export function HeroAskButton({ label, className }: HeroAskButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('open-chat'))}
      className={cn('cursor-pointer', className)}
    >
      <MessageCircleIcon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </button>
  );
}
