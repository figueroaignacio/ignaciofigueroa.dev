'use client';

import { useChat } from '@/features/assistant/hooks/use-chat';
import { useEffect, useRef, useState } from 'react';
import { ChatPanel } from './chat-panel';

interface FloatingChatProps {
  onClose: () => void;
  autoFocusInput?: boolean;
}

const UNDO_MS = 6000;

export function FloatingChat({ onClose, autoFocusInput = false }: FloatingChatProps) {
  const {
    messages,
    isLoading,
    isBlocked,
    sendMessage,
    retry,
    stop,
    approveEmail,
    denyEmail,
    resetChat,
    undoReset,
    isMounted,
  } = useChat();
  const [showUndo, setShowUndo] = useState(false);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    [],
  );

  if (!isMounted) return null;

  return (
    <ChatPanel
      messages={messages}
      isLoading={isLoading}
      isBlocked={isBlocked}
      showUndo={showUndo}
      autoFocus={autoFocusInput}
      onSend={(text) => {
        setShowUndo(false);
        void sendMessage(text);
      }}
      onRetry={() => void retry()}
      onStop={stop}
      onApproveEmail={(index) => void approveEmail(index)}
      onDenyEmail={denyEmail}
      onReset={() => {
        resetChat();
        setShowUndo(true);
        if (undoTimer.current) clearTimeout(undoTimer.current);
        undoTimer.current = setTimeout(() => setShowUndo(false), UNDO_MS);
      }}
      onUndo={() => {
        undoReset();
        setShowUndo(false);
      }}
      onClose={onClose}
    />
  );
}
