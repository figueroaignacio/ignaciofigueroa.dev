import { CodeBlock } from '@/shared/components/ai/code-block';
import { useTranslations } from 'next-intl';
import { type ComponentProps, type ReactNode, isValidElement } from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownContentProps {
  content: string;
  streaming?: boolean;
}

export function ChatMarkdownContent({ content, streaming = false }: MarkdownContentProps) {
  const t = useTranslations('components.chat.messages.code');
  const labels = {
    copy: t('copy'),
    copied: t('copied'),
    copyFailed: t('copyFailed'),
    collapse: t('collapse'),
    expand: (hidden: number) => t('expand', { count: hidden }),
  };

  return (
    <div className={streaming ? 'chat-streaming' : undefined}>
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-semibold mt-5 mb-2 text-foreground tracking-tight border-b border-rule pb-1.5">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-semibold mt-4 mb-2 text-foreground tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-medium mt-3 mb-1.5 text-foreground/90 tracking-tight">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-3 last:mb-0 text-sm text-foreground/90 leading-relaxed">{children}</p>
          ),
          /* Lists mirror the experience timeline's bullets — real markers with a
           hairline color, not hand-built dots on a flex row. */
          ul: ({ children }) => (
            <ul className="mb-3.5 ml-4 list-disc space-y-1.5 marker:text-border">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-3.5 ml-4 list-outside list-decimal space-y-1.5 marker:text-xs marker:text-muted-foreground/50">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-sm leading-relaxed text-foreground/90">{children}</li>
          ),
          pre: ({ children }) => {
            const child = isValidElement<{ className?: string; children?: ReactNode }>(children)
              ? children
              : null;
            const language = /language-(\w+)/.exec(child?.props.className ?? '')?.[1];
            const code = String(child?.props.children ?? '').replace(/\n$/, '');
            return (
              <CodeBlock code={code} language={language} collapsible maxLines={14} className="my-3">
                <CodeBlock.CopyButton
                  copyLabel={labels.copy}
                  copiedLabel={labels.copied}
                  failedLabel={labels.copyFailed}
                />
                <CodeBlock.Content />
                <CodeBlock.Expand
                  expandLabel={(hidden) => labels.expand(hidden)}
                  collapseLabel={labels.collapse}
                />
              </CodeBlock>
            );
          },
          code: ({ children, ...props }: ComponentProps<'code'>) => (
            <code
              className="bg-secondary rounded-sm px-1 py-0.5 font-mono text-[0.85em] text-foreground"
              {...props}
            >
              {children}
            </code>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline decoration-border underline-offset-3 transition-colors hover:text-brand-text hover:decoration-brand"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-muted-foreground/30 pl-3.5 py-0.5 my-3 text-[13px] text-muted-foreground italic">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-4 border-rule" />,
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-foreground/75">{children}</em>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
