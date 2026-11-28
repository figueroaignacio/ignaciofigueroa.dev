import { ASSISTANT_API_URL } from '@/shared/lib/constants';
import type { Experience, Project } from '@/shared/lib/content-types';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

interface ChatDataState<T> {
  data: T[] | null;
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
}

function useChatList<T>(path: string): ChatDataState<T> {
  const locale = useLocale();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<ChatDataState<T>, 'reload'>>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;
    setState({ data: null, isLoading: true, error: null });

    fetch(`${ASSISTANT_API_URL}${path}?locale=${locale}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body: unknown = await res.json();
        if (!Array.isArray(body)) throw new Error('Unexpected response');
        return body as T[];
      })
      .then((data) => {
        if (isMounted) setState({ data, isLoading: false, error: null });
      })
      .catch((error: Error) => {
        console.error(`Chat data ${path} failed:`, error);
        if (isMounted) setState({ data: null, isLoading: false, error });
      });

    return () => {
      isMounted = false;
    };
  }, [path, locale, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}

export function useChatProjects() {
  return useChatList<Project>('/portfolio/projects');
}

export function useChatExperience() {
  return useChatList<Experience>('/portfolio/experience');
}
