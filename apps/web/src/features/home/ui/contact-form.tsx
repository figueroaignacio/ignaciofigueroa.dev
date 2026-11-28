'use client';

import { AlertCircleIcon, MailIcon, SendIcon } from '@/shared/components/icons';
import { AssistantStroll } from '@/features/assistant/ui/assistant-stroll';
import { Button } from '@/shared/components/ui/button';
import { buttonVariants } from '@/shared/components/ui/button-variants';
import { Callout } from '@/shared/components/ui/callout';
import { Input, inputVariants } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { sendContactEmailAction } from '../actions/send-email';

const CONTACT = 'contact@ignaciofigueroa.dev';

const field =
  'rounded-none border-0 border-b border-foreground/15 bg-transparent px-0 shadow-none inset-shadow-none transition-colors focus-visible:border-foreground/60 focus-visible:ring-0 dark:bg-transparent';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [attempt, setAttempt] = useState(0);

  return (
    <ContactFormFields key={attempt} compact={compact} onReset={() => setAttempt((n) => n + 1)} />
  );
}

function ContactFormFields({ compact, onReset }: { compact: boolean; onReset: () => void }) {
  const uid = useId();
  const t = useTranslations('components.contactForm');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isPending = status === 'sending';
  const sent = status === 'sent';
  const locked = isPending || sent;

  useEffect(() => {
    const stage = document.getElementById('contact');
    if (!stage) return;
    stage.toggleAttribute('data-sent', sent);
    return () => stage.removeAttribute('data-sent');
  }, [sent]);

  const handleInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const data = new FormData(event.currentTarget);
    setStatus('sending');
    try {
      const result = await sendContactEmailAction({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        message: String(data.get('message') ?? ''),
      });
      if (!result.success) console.error('Contact email failed:', result.error);
      setStatus(result.success ? 'sent' : 'failed');
    } catch (error) {
      console.error('Contact email failed:', error);
      setStatus('failed');
    }
  };

  const mailto = `mailto:${CONTACT}?body=${encodeURIComponent(message)}`;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={cn('grid grid-cols-1 gap-x-6 gap-y-5', !compact && 'md:grid-cols-2')}>
          <Input
            id={`${uid}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            disabled={locked}
            label={t('nameLabel')}
            placeholder={t('namePlaceholder')}
            className={field}
          />
          <Input
            id={`${uid}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={locked}
            label={t('emailLabel')}
            placeholder={t('emailPlaceholder')}
            className={field}
          />
        </div>

        <Input.Wrapper>
          <Input.Label htmlFor={`${uid}-message`}>{t('messageLabel')}</Input.Label>
          <textarea
            ref={textareaRef}
            id={`${uid}-message`}
            name="message"
            required
            disabled={locked}
            placeholder={t('messagePlaceholder')}
            rows={3}
            onInput={handleInput}
            onChange={(event) => setMessage(event.target.value)}
            className={cn(
              inputVariants(),
              field,
              'h-auto min-h-20 py-2 resize-none overflow-hidden',
            )}
          />
        </Input.Wrapper>

        {sent && (
          <div className="courier-track" aria-hidden="true">
            <AssistantStroll className="courier" carrying />
          </div>
        )}

        <div
          className={cn(
            'flex flex-col justify-between gap-4',
            !compact && status !== 'failed' && 'sm:flex-row sm:items-center',
          )}
        >
          <div className="flex-1" aria-live="polite">
            {status === 'failed' && (
              <Callout
                variant="danger"
                role="alert"
                icon={<AlertCircleIcon className="size-4" />}
                className="animate-in fade-in slide-in-from-top-1"
              >
                <p className="text-sm leading-relaxed">
                  <strong className="font-semibold">{t('failed.title')}</strong>{' '}
                  {t('failed.body', { email: CONTACT })}
                </p>
              </Callout>
            )}
            {sent && (
              <Callout variant="success" className="animate-in fade-in slide-in-from-top-1">
                <Callout.Content className="text-current">{t('success')}</Callout.Content>
              </Callout>
            )}
          </div>
          {sent ? (
            <Button type="button" variant="outline" onClick={onReset}>
              {t('sendAnother')}
            </Button>
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {status === 'failed' && (
                <a href={mailto} className={buttonVariants({ variant: 'outline' })}>
                  <MailIcon className="size-4" />
                  {t('failed.openMail')}
                </a>
              )}
              <Button type="submit" loading={isPending} rightIcon={<SendIcon className="size-4" />}>
                {isPending ? t('sending') : status === 'failed' ? t('failed.retry') : t('submit')}
              </Button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
