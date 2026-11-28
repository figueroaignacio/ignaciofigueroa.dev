import type { ToolName } from './lib/parse-stream';

export type ChatFailure = 'error' | 'quota' | 'rate';

export type ChatEmailStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'denied';

export interface ChatEmail {
  name: string;
  email: string;
  message: string;
  status: ChatEmailStatus;
  error?: string;
}

export interface Message {
  id?: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp?: string | number;
  tools?: ToolName[];
  failure?: ChatFailure;
  retryAt?: number;
  stopped?: boolean;
  email?: ChatEmail;
}
