import type { IconName } from '@/shared/components/tech-icons/index';

export type Tech = { name: string; icon?: IconName };

export type StackKey = 'frontend' | 'backend' | 'ai' | 'testing' | 'others';

export const STACK: { key: StackKey; core: Tech[]; rest: Tech[] }[] = [
  {
    key: 'frontend',
    core: [
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Tailwind CSS', icon: 'tailwind' },
    ],
    rest: [
      { name: 'shadcn/ui', icon: 'shadcn' },
      { name: 'Base UI', icon: 'baseUi' },
      { name: 'Motion', icon: 'motion' },
      { name: 'TanStack', icon: 'tanstack' },
      { name: 'React Hook Form', icon: 'reactHookForm' },
      { name: 'Three.js', icon: 'three' },
      { name: 'React Flow', icon: 'reactFlow' },
      { name: 'Zustand' },
      { name: 'Tiptap' },
      { name: 'next-intl' },
      { name: 'MDX', icon: 'mdx' },
      { name: 'Vite', icon: 'vite' },
    ],
  },
  {
    key: 'backend',
    core: [
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'PostgreSQL', icon: 'postgres' },
      { name: 'Supabase', icon: 'supabase' },
    ],
    rest: [
      { name: 'Nest.js', icon: 'nestjs' },
      { name: 'Drizzle ORM', icon: 'drizzle' },
      { name: 'Zod', icon: 'zod' },
      { name: 'Resend', icon: 'resend' },
    ],
  },
  {
    key: 'ai',
    core: [
      { name: 'Claude Code', icon: 'claudeCode' },
      { name: 'Vercel AI SDK', icon: 'aiSdk' },
      { name: 'MCP', icon: 'mcp' },
    ],
    rest: [
      { name: 'pgvector', icon: 'pgvector' },
      { name: 'OpenRouter', icon: 'openRouter' },
      { name: 'Gemini', icon: 'gemini' },
      { name: 'Groq', icon: 'groq' },
      { name: 'Open Code', icon: 'openCode' },
    ],
  },
  {
    key: 'testing',
    core: [
      { name: 'Vitest', icon: 'vitest' },
      { name: 'Playwright', icon: 'playwright' },
    ],
    rest: [
      { name: 'Storybook', icon: 'storybook' },
      { name: 'Jest', icon: 'jest' },
      { name: 'Testing Library', icon: 'testingLibrary' },
      { name: 'axe-core' },
      { name: 'ESLint', icon: 'eslint' },
    ],
  },
  {
    key: 'others',
    core: [
      { name: 'Git', icon: 'git' },
      { name: 'Vercel', icon: 'vercel' },
      { name: 'Linux', icon: 'linux' },
    ],
    rest: [
      { name: 'GitHub Actions', icon: 'githubActions' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Turborepo', icon: 'turborepo' },
      { name: 'pnpm', icon: 'pnpm' },
      { name: 'Sentry', icon: 'sentry' },
      { name: 'Linear', icon: 'linear' },
    ],
  },
];
