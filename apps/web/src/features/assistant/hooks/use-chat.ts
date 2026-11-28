'use client';

import { sendContactEmailAction } from '@/features/home/actions/send-email';
import { ASSISTANT_API_URL } from '@/shared/lib/constants';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createEventParser, type StreamEvent, type ToolName } from '../lib/parse-stream';
import type { ChatEmail, ChatFailure, Message } from '../types';

export type { ToolName };

const STORAGE_KEY = 'chat-messages';

const HISTORY_LIMIT = 20;

const EMAIL_TRIGGER = /\[SEND_EMAIL_TRIGGER\](\{[\s\S]*?\})/;

function loadMessages(): Message[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistMessages(messages: Message[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {}
}

function toHistory(messages: Message[]) {
  return messages
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.failure && m.content.trim())
    .slice(-HISTORY_LIMIT)
    .map(({ role, content }) => ({ role, content }));
}

const BLOCKED_KEY = 'chat-blocked-until';

const RATE_WAIT_S = 60;

function loadBlockedUntil(): number {
  if (typeof window === 'undefined') return 0;
  return Number(localStorage.getItem(BLOCKED_KEY)) || 0;
}

function nextMidnight(): number {
  const date = new Date();
  date.setHours(24, 0, 0, 0);
  return date.getTime();
}

export function useChat() {
  const locale = useLocale();
  const [messages, setMessagesState] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolName | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [blockedUntil, setBlockedUntil] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const resetSnapshot = useRef<Message[] | null>(null);

  const setMessages = useCallback((update: (prev: Message[]) => Message[]) => {
    const next = update(messagesRef.current);
    messagesRef.current = next;
    setMessagesState(next);
    return next;
  }, []);

  const updateLast = useCallback(
    (patch: (message: Message) => Message) =>
      setMessages((prev) => {
        if (!prev.length) return prev;
        const next = [...prev];
        next[next.length - 1] = patch(next[next.length - 1]);
        return next;
      }),
    [setMessages],
  );

  useEffect(() => {
    const stored = loadMessages();
    messagesRef.current = stored;
    setMessagesState(stored);
    setBlockedUntil(loadBlockedUntil());
    setIsMounted(true);
  }, []);

  const stream = useCallback(
    async (question: string, history: Message[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '', tools: [], timestamp: Date.now() },
      ]);
      setIsLoading(true);

      let streamedText = '';
      let failure: ChatFailure | undefined;
      let retryAt: number | undefined;
      let stopped = false;

      try {
        const response = await fetch(`${ASSISTANT_API_URL}/chat?stream=events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question, history: toHistory(history), locale }),
          signal: controller.signal,
        });

        if (response.status === 429) {
          const wait = Number(response.headers.get('retry-after')) || RATE_WAIT_S;
          retryAt = Date.now() + wait * 1000;
          throw Object.assign(new Error('rate'), { failure: 'rate' });
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        if (!response.body) throw new Error('No response body');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        const appendText = (delta: string) => {
          // The first answer token means the tool work is done and the model is
          // writing. Clearing here rather than on the tool's "end" event avoids
          // flashing back to the generic loader during the gap between them.
          if (!streamedText) setActiveTool(null);

          streamedText += delta;
          const text = streamedText.replace(/\[SEND_EMAIL_TRIGGER\][\s\S]*$/, '');
          updateLast((message) => ({ ...message, content: text }));
        };

        // The backend keeps the bare token stream as its default and only emits
        // NDJSON when asked. Branching on the content type means a rolled-back
        // backend still renders correctly instead of printing raw JSON.
        const isEventStream = response.headers
          .get('content-type')
          ?.includes('application/x-ndjson');

        const parser = createEventParser();

        const applyEvent = (event: StreamEvent) => {
          if (event.type === 'text') appendText(event.delta);
          else if (event.type === 'error') failure = event.code === 'quota' ? 'quota' : 'error';
          else if (event.type === 'tool' && event.status === 'start') {
            setActiveTool(event.name);
            updateLast((message) => ({
              ...message,
              tools: message.tools?.includes(event.name)
                ? message.tools
                : [...(message.tools ?? []), event.name],
            }));
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const decoded = decoder.decode(value, { stream: true });

          if (!isEventStream) {
            appendText(decoded);
            continue;
          }

          parser.push(decoded).forEach(applyEvent);
        }

        if (isEventStream) parser.flush().forEach(applyEvent);
        if (!failure && !streamedText.trim()) failure = 'error';
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          stopped = true;
        } else {
          console.error('Chat error:', error);
          failure = (error as { failure?: ChatFailure }).failure ?? 'error';
        }
      } finally {
        const match = streamedText.match(EMAIL_TRIGGER);
        let email: ChatEmail | undefined;
        if (match) {
          try {
            const { name, email: address, message } = JSON.parse(match[1]);
            email = { name, email: address, message, status: 'pending' };
          } catch (e) {
            console.error('Failed to parse email trigger:', e);
          }
        }

        const next = setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (!last || last.role !== 'assistant') return prev;
          if (!failure && !last.content.trim() && !email && !last.tools?.length) {
            return prev.slice(0, -1);
          }
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            ...(failure ? { failure } : {}),
            ...(retryAt ? { retryAt } : {}),
            ...(stopped && last.content.trim() ? { stopped: true } : {}),
            ...(email ? { email } : {}),
          };
          return updated;
        });
        persistMessages(next);
        if (failure === 'quota') {
          const until = nextMidnight();
          localStorage.setItem(BLOCKED_KEY, String(until));
          setBlockedUntil(until);
        }
        setIsLoading(false);
        setActiveTool(null);
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [locale, setMessages, updateLast],
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isLoading || Date.now() < blockedUntil) return;

      const history = messagesRef.current;
      setMessages((prev) => [...prev, { role: 'user', content: trimmed, timestamp: Date.now() }]);
      resetSnapshot.current = null;
      await stream(trimmed, history);
    },
    [isLoading, blockedUntil, setMessages, stream],
  );

  const retry = useCallback(async () => {
    if (isLoading) return;
    const current = messagesRef.current;
    let userIndex = -1;
    for (let i = current.length - 1; i >= 0; i--) {
      if (current[i].role === 'user') {
        userIndex = i;
        break;
      }
    }
    if (userIndex === -1) return;

    setMessages((prev) => prev.slice(0, userIndex + 1));
    await stream(current[userIndex].content, current.slice(0, userIndex));
  }, [isLoading, setMessages, stream]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const setEmail = useCallback(
    (index: number, patch: Partial<ChatEmail>) => {
      const next = setMessages((prev) => {
        const target = prev[index];
        if (!target?.email) return prev;
        const updated = [...prev];
        updated[index] = { ...target, email: { ...target.email, ...patch } };
        return updated;
      });
      persistMessages(next);
    },
    [setMessages],
  );

  const approveEmail = useCallback(
    async (index: number) => {
      const draft = messagesRef.current[index]?.email;
      if (!draft || (draft.status !== 'pending' && draft.status !== 'failed')) return;

      setEmail(index, { status: 'sending', error: undefined });
      const result = await sendContactEmailAction({
        name: draft.name,
        email: draft.email,
        message: draft.message,
      });
      if (!result.success) console.error('Contact email failed:', result.error);
      setEmail(
        index,
        result.success
          ? { status: 'sent' }
          : { status: 'failed', error: result.error || 'Unknown error' },
      );
    },
    [setEmail],
  );

  const denyEmail = useCallback(
    (index: number) => setEmail(index, { status: 'denied' }),
    [setEmail],
  );

  const resetChat = useCallback(() => {
    abortRef.current?.abort();
    resetSnapshot.current = messagesRef.current;
    setMessages(() => []);
    setActiveTool(null);
    localStorage.removeItem(STORAGE_KEY);
  }, [setMessages]);

  const undoReset = useCallback(() => {
    const snapshot = resetSnapshot.current;
    if (!snapshot) return;
    resetSnapshot.current = null;
    setMessages(() => snapshot);
    persistMessages(snapshot);
  }, [setMessages]);

  const isBlocked = isMounted && Date.now() < blockedUntil;

  return {
    messages,
    isLoading,
    isBlocked,
    activeTool,
    sendMessage,
    retry,
    stop,
    approveEmail,
    denyEmail,
    resetChat,
    undoReset,
    isMounted,
  } as const;
}
