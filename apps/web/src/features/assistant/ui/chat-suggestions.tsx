import { MailIcon } from '@/shared/components/icons';
import { Suggestion } from '@/shared/components/ai/suggestion';
import { useTranslations } from 'next-intl';

export const SUGGESTION_KEYS = [
  'projects',
  'technologies',
  'work',
  'recruiterMode',
  'contact',
] as const;

export type SuggestionKey = (typeof SUGGESTION_KEYS)[number];

interface ChatSuggestionsProps {
  onSuggestionClick: (text: string) => void;
  keys?: readonly SuggestionKey[];
  exclude?: string[];
  limit?: number;
  className?: string;
}

export function ChatSuggestions({
  onSuggestionClick,
  keys = SUGGESTION_KEYS,
  exclude = [],
  limit = SUGGESTION_KEYS.length,
  className,
}: ChatSuggestionsProps) {
  const t = useTranslations('components.chat.suggestions');

  const items = keys
    .map((key) => ({ key, text: t(key) }))
    .filter((item) => !exclude.includes(item.text))
    .slice(0, limit);

  if (!items.length) return null;

  return (
    <Suggestion.Group wrap className={className}>
      {items.map((item) => (
        <Suggestion key={item.key} suggestion={item.text} onClick={onSuggestionClick}>
          {item.key === 'contact' && <MailIcon />}
          {item.text}
        </Suggestion>
      ))}
    </Suggestion.Group>
  );
}
