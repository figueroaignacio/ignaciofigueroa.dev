'use client';

import { SendIcon } from '@/shared/components/icons';
import { AssistantStroll } from '@/features/assistant/ui/assistant-stroll';
import { Button } from '@/shared/components/ui/button';
import { Callout } from '@/shared/components/ui/callout';
import { Input, inputVariants } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/cn';
import { useTranslations } from 'next-intl';
import { useActionState, useEffect, useId, useRef, useState } from 'react';
import { sendEmail } from '../actions/send-email';

const field =
  'rounded-none border-0 border-b border-foreground/15 bg-transparent px-0 shadow-none inset-shadow-none transition-colors focus-visible:border-foreground/60 focus-visible:ring-0 dark:bg-transparent';

type ContactFormState = {
  error: string | null;
  success: boolean;
};

const initialState: ContactFormState = {
  error: null,
  success: false,
};

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [attempt, setAttempt] = useState(0);

  return (
    <ContactFormFields key={attempt} compact={compact} onReset={() => setAttempt((n) => n + 1)} />
  );
}

function ContactFormFields({ compact, onReset }: { compact: boolean; onReset: () => void }) {
  const uid = useId();
  const t = useTranslations('components.contactForm');
  const [state, formAction, isPending] = useActionState(sendEmail, initialState);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const locked = isPending || state.success;

  useEffect(() => {
    const stage = document.getElementById('contact');
    if (!stage) return;
    stage.toggleAttribute('data-sent', state.success);
    return () => stage.removeAttribute('data-sent');
  }, [state.success]);

  const handleInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const errorMessage =
    state.error === 'Missing fields' || state.error === 'Internal Server Error'
      ? t('error')
      : state.error;

  return (
    <div className="w-full">
      <form action={formAction} className="space-y-6">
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
            className={cn(
              inputVariants(),
              field,
              'h-auto min-h-20 py-2 resize-none overflow-hidden',
            )}
          />
        </Input.Wrapper>

        {state.success && (
          <div className="courier-track" aria-hidden="true">
            <AssistantStroll className="courier" carrying />
          </div>
        )}

        <div
          className={cn(
            'flex flex-col justify-between gap-4',
            !compact && 'sm:flex-row sm:items-center',
          )}
        >
          <div className="flex-1" aria-live="polite">
            {state.error && (
              <Callout variant="danger" className="animate-in fade-in slide-in-from-top-1">
                <Callout.Content className="text-current">{errorMessage}</Callout.Content>
              </Callout>
            )}
            {state.success && (
              <Callout variant="success" className="animate-in fade-in slide-in-from-top-1">
                <Callout.Content className="text-current">{t('success')}</Callout.Content>
              </Callout>
            )}
          </div>
          {state.success ? (
            <Button type="button" variant="outline" onClick={onReset}>
              {t('sendAnother')}
            </Button>
          ) : (
            <Button type="submit" loading={isPending} rightIcon={<SendIcon className="size-4" />}>
              {isPending ? t('sending') : t('submit')}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
