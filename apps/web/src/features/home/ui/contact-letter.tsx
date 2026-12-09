'use client';

import { AssistantBot } from '@/features/assistant/ui/assistant-bot';
import { AssistantStroll } from '@/features/assistant/ui/assistant-stroll';
import { AlertCircleIcon, MailIcon } from '@/shared/components/icons';
import { buttonVariants } from '@/shared/components/ui/button-variants';
import { Callout } from '@/shared/components/ui/callout';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { sendContactEmailAction } from '../actions/send-email';

const CONTACT = 'contact@ignaciofigueroa.dev';

const blank =
  'mx-1 min-w-0 rounded-t-sm border-0 border-b-2 border-dashed border-foreground/30 bg-transparent px-1 font-[inherit] text-foreground transition-colors placeholder:text-muted-foreground focus:border-solid focus:border-foreground focus:bg-brand focus:text-brand-foreground focus:outline-none disabled:opacity-60';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

export function ContactLetter() {
  const [attempt, setAttempt] = useState(0);
  return <Letter key={attempt} onReset={() => setAttempt((n) => n + 1)} />;
}

function Letter({ onReset }: { onReset: () => void }) {
  const uid = useId();
  const t = useTranslations('components.contactLetter');
  const tForm = useTranslations('components.contactForm');
  const [status, setStatus] = useState<Status>('idle');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isPending = status === 'sending';
  const sent = status === 'sent';
  const written = Boolean(name || email || message);

  useEffect(() => {
    const stage = document.getElementById('contact');
    if (!stage) return;
    stage.toggleAttribute('data-sent', sent);
    return () => stage.removeAttribute('data-sent');
  }, [sent]);

  const grow = () => {
    const area = textareaRef.current;
    if (!area) return;
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight}px`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    setStatus('sending');
    try {
      const result = await sendContactEmailAction({ name, email, message });
      if (!result.success) console.error('Contact email failed:', result.error);
      setStatus(result.success ? 'sent' : 'failed');
    } catch (error) {
      console.error('Contact email failed:', error);
      setStatus('failed');
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col gap-8" aria-live="polite">
        <p className="contact-letter-text">
          {t.rich('done', {
            name: name.trim() || t('doneName'),
            email: () => (
              <span className="bg-brand px-2 text-brand-foreground">{email.trim()}</span>
            ),
          })}
        </p>
        <div className="courier-track" aria-hidden="true">
          <AssistantStroll className="courier" carrying />
        </div>
        <button
          type="button"
          onClick={onReset}
          className={cn(buttonVariants({ variant: 'outline' }), 'self-start')}
        >
          {t('another')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-10">
      <div className="contact-letter-text">
        <span>{t('greeting')}</span>
        <label htmlFor={`${uid}-name`} className="sr-only">
          {t('nameLabel')}
        </label>
        <input
          id={`${uid}-name`}
          name="name"
          type="text"
          required
          autoComplete="name"
          disabled={isPending}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t('namePlaceholder')}
          className={cn(
            blank,
            'not-supports-[field-sizing:content]:w-[min(7.5em,100%)] max-w-full min-w-[4.5em] [field-sizing:content]',
          )}
        />
        <span>{t('from')}</span>
        <label htmlFor={`${uid}-email`} className="sr-only">
          {t('emailLabel')}
        </label>
        <input
          id={`${uid}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={isPending}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t('emailPlaceholder')}
          className={cn(
            blank,
            'not-supports-[field-sizing:content]:w-[min(10em,100%)] max-w-full min-w-[5em] [field-sizing:content]',
          )}
        />
        <span>.</span>
        <span className="block">{t('tell')}</span>
        <label htmlFor={`${uid}-message`} className="sr-only">
          {t('messageLabel')}
        </label>
        <textarea
          ref={textareaRef}
          id={`${uid}-message`}
          name="message"
          required
          rows={2}
          disabled={isPending}
          value={message}
          onInput={grow}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t('messagePlaceholder')}
          className={cn(blank, 'mt-2 block w-full resize-none overflow-hidden leading-[1.45]')}
        />
      </div>

      {status === 'failed' && (
        <Callout
          variant="danger"
          role="alert"
          icon={<AlertCircleIcon className="size-4" />}
          className="animate-in fade-in slide-in-from-top-1"
        >
          <p className="text-sm leading-relaxed">
            <strong className="font-semibold">{tForm('failed.title')}</strong>{' '}
            {tForm('failed.body', { email: CONTACT })}
          </p>
        </Callout>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="relative">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-14 cursor-pointer items-center gap-3 rounded-full bg-foreground px-7 text-[17px] font-semibold text-background inset-shadow-xs transition-[translate,opacity] active:translate-y-px disabled:opacity-60"
          >
            {isPending ? t('sending') : status === 'failed' ? tForm('failed.retry') : t('submit')}
            <span aria-hidden="true" className="size-2.5 bg-brand" />
          </button>
          <AssistantBot pose="sit" reading={written} className="bot-on-button" />
        </div>
        {status === 'failed' && (
          <a
            href={`mailto:${CONTACT}?body=${encodeURIComponent(message)}`}
            className={buttonVariants({ variant: 'outline' })}
          >
            <MailIcon className="size-4" />
            {tForm('failed.openMail')}
          </a>
        )}
      </div>
    </form>
  );
}
