'use client';

import { DeskScreenBar } from '@/features/desk/ui/desk-screen-bar';
import {
  BookIcon,
  BoxIcon,
  BriefcaseIcon,
  FolderIcon,
  HigoIcon,
  MailIcon,
  MessageCircleIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
} from '@/shared/components/icons';
import { deskStore, useDesk, type DeskPanel } from '@/features/desk/lib/desk-store';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { locales } from '@/i18n/routing';
import { Dock as DockBar, useDockAutoHide } from '@/shared/components/ui/dock';
import { cn } from '@/shared/lib/cn';

import { AnimatePresence, motion } from 'motion/react';
import { type Locale, useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'nach-themes';
import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';

const loadFloatingChat = () =>
  import('@/features/assistant/widgets/floating-chat').then((mod) => mod.FloatingChat);

const FloatingChat = dynamic(loadFloatingChat, { ssr: false });

const SECTION_IDS = ['experience', 'projects', 'about', 'contact'] as const;

const SECTION_ICONS: Record<string, ReactNode> = {
  experience: <BriefcaseIcon strokeWidth={1.5} />,
  projects: <FolderIcon strokeWidth={1.5} />,
  about: <UserIcon strokeWidth={1.5} />,
  contact: <MailIcon strokeWidth={1.5} />,
};

interface DockItem {
  key: string;
  label: string;
  icon: ReactNode;
  href?: string;
  sectionId?: string;
}

function capitalize(label: string, locale: string) {
  return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
}

export function Dock() {
  const pathname = usePathname();
  const t = useTranslations('ui');
  const tChat = useTranslations('components.chat.header');
  const router = useRouter();
  const locale = useLocale();
  const [isLocalePending, startLocaleTransition] = useTransition();
  const { setTheme, resolvedTheme } = useTheme();
  const desk = useDesk();
  const deskOn = desk.mode === 'on';
  const sectionLabels = useMemo(() => t.raw('sectionIndex') as Record<string, string>, [t]);
  const navigation = useMemo(
    () => t.raw('navigation') as Array<{ label: string; href: string }>,
    [t],
  );

  const items = useMemo<DockItem[]>(() => {
    const home = navigation[0];
    return [
      {
        key: 'home',
        label: home?.label ?? 'home',
        href: '/',
        icon: <HigoIcon />,
      },
      ...SECTION_IDS.map((id) => ({
        key: id,
        label: capitalize(sectionLabels[id] ?? id, locale),
        href: `/#${id}`,
        sectionId: id,
        icon: SECTION_ICONS[id],
      })),
    ];
  }, [navigation, sectionLabels, locale]);

  const assistantLabel =
    navigation.find((item) => item.href === '/assistant')?.label ?? 'assistant';

  const [activeSection, setActiveSection] = useState<string>('/');
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const preload = () => void loadFloatingChat();
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preload, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(preload, 2000);
    return () => clearTimeout(timer);
  }, []);
  const [mounted, setMounted] = useState(false);
  const nextLocale = (locales.find((option) => option !== locale) ?? locale) as Locale;
  const isDark = mounted && resolvedTheme === 'dark';
  const themeLabel = isDark ? t('dock.themeLight') : t('dock.themeDark');
  const autoHidden = useDockAutoHide();
  // Matches the breakpoint that opens up --chat-inset in globals.css.
  const [isDesktop, setIsDesktop] = useState(false);
  const [isCompact, setIsCompact] = useState<boolean | null>(null);
  const assistantButtonRef = useRef<HTMLButtonElement>(null);
  const chatPanelRef = useRef<HTMLDivElement>(null);
  const chatWasOpen = useRef(false);
  const urlSynced = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 39.999rem)');
    const sync = () => setIsCompact(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)');
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setIsChatOpen(params.get('chat') === 'open');
    urlSynced.current = true;
  }, [pathname]);

  useEffect(() => {
    if (!urlSynced.current) return;
    const url = new URL(window.location.href);
    if (isChatOpen) {
      url.searchParams.set('chat', 'open');
    } else {
      url.searchParams.delete('chat');
    }
    window.history.replaceState(window.history.state, '', url);
  }, [isChatOpen]);

  useEffect(() => {
    const handleOpenChat = () => {
      setIsChatOpen(true);
    };
    const handleCloseChat = () => {
      setIsChatOpen(false);
    };
    window.addEventListener('open-chat', handleOpenChat);
    window.addEventListener('close-chat', handleCloseChat);
    return () => {
      window.removeEventListener('open-chat', handleOpenChat);
      window.removeEventListener('close-chat', handleCloseChat);
    };
  }, []);

  useEffect(() => {
    // Docked, the page stays scrollable next to the rail; only the mobile
    // sheet, which covers everything, locks the body.
    const lockScroll = isChatOpen && !isDesktop;
    const shell = document.getElementById('app-shell');
    document.body.style.overflow = lockScroll ? 'hidden' : '';
    shell?.toggleAttribute('inert', lockScroll);
    return () => {
      document.body.style.overflow = '';
      shell?.removeAttribute('inert');
    };
  }, [isChatOpen, isDesktop]);

  useEffect(() => {
    if (!isChatOpen) {
      if (chatWasOpen.current) {
        chatWasOpen.current = false;
        assistantButtonRef.current?.focus();
      }
      return;
    }

    chatWasOpen.current = true;

    const frame = requestAnimationFrame(() => {
      if (!isDesktop) chatPanelRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs[dialogs.length - 1] !== chatPanelRef.current) return;
      setIsChatOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isChatOpen, isDesktop]);

  useEffect(() => {
    deskStore.setChat(isChatOpen);
  }, [isChatOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (isChatOpen) {
      root.dataset.chatDocked = 'true';
    } else {
      delete root.dataset.chatDocked;
    }
    return () => {
      delete root.dataset.chatDocked;
    };
  }, [isChatOpen]);

  useEffect(() => {
    if (pathname !== '/') {
      setActiveSection(pathname);
      return;
    }

    const cover = document.querySelector<HTMLElement>('.reveal-cover');
    let frame = 0;

    const measure = () => {
      frame = 0;
      if (window.scrollY < 80) {
        setActiveSection('/');
        return;
      }
      if (cover && cover.getBoundingClientRect().bottom < window.innerHeight * 0.55) {
        setActiveSection('/#contact');
        return;
      }
      const line = window.innerHeight * 0.4;
      let current = '/';
      for (const id of SECTION_IDS) {
        if (id === 'contact') continue;
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = `/#${id}`;
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const chatPanel = mounted
    ? createPortal(
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              key="chat-panel"
              ref={chatPanelRef}
              role="dialog"
              aria-modal={!isDesktop}
              aria-label={tChat('panelLabel')}
              tabIndex={-1}
              initial={deskOn ? { opacity: 0 } : isDesktop ? { x: '115%' } : { opacity: 0, y: 24 }}
              animate={
                deskOn
                  ? { opacity: 1, transition: { duration: 0.3, delay: 0.15 } }
                  : isDesktop
                    ? { x: 0 }
                    : { opacity: 1, y: 0 }
              }
              exit={
                deskOn
                  ? { opacity: 0, transition: { duration: 0.15 } }
                  : isDesktop
                    ? { x: '115%' }
                    : { opacity: 0, y: 24 }
              }
              transition={{
                type: 'spring',
                damping: 30,
                stiffness: 320,
                delay: isDesktop ? 0.12 : 0,
              }}
              style={{ zIndex: 11000000 }}
              className={cn(
                'chat-rail fixed inset-0 flex flex-col overflow-hidden focus:outline-none',
                // Docked: the same floating panel as the hero, mirrored.
                'lg:inset-y-4 lg:right-4 lg:left-auto',
                'lg:w-[calc(var(--chat-panel-width)-2rem)]',
              )}
            >
              <DeskScreenBar surface="chat" />
              <FloatingChat onClose={() => setIsChatOpen(false)} autoFocusInput={isDesktop} />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )
    : null;

  return (
    <>
      {chatPanel}
      <div className="dock-nav">
        {isCompact !== null && (
          <>
            <DockBar
              floating={false}
              hidden={autoHidden && !isChatOpen && desk.mode === 'reading'}
              label={t('dock.sections')}
              itemSize={isCompact ? 34 : 40}
              className={cn(isCompact && 'gap-0.5')}
            >
              {items.map((item) =>
                deskOn ? (
                  <DockBar.Item
                    key={item.key}
                    label={item.label}
                    active={!isChatOpen && (item.sectionId ?? null) === desk.panel}
                    onClick={() => {
                      setIsChatOpen(false);
                      if (item.sectionId) deskStore.openPanel(item.sectionId as DeskPanel);
                      else deskStore.closePanel();
                    }}
                  >
                    {item.icon}
                  </DockBar.Item>
                ) : (
                  <DockBar.Item
                    key={item.key}
                    label={item.label}
                    active={activeSection === item.href}
                    asChild
                  >
                    <Link href={item.href ?? '/'}>{item.icon}</Link>
                  </DockBar.Item>
                ),
              )}
            </DockBar>
            <DockBar
              floating={false}
              hidden={autoHidden && !isChatOpen && desk.mode === 'reading'}
              label={t('dock.preferences')}
              itemSize={isCompact ? 34 : 40}
              className={cn(isCompact && 'gap-0.5')}
            >
              {desk.available && pathname === '/' && (
                <DockBar.Item
                  label={desk.mode === 'reading' ? t('desk.deskMode') : t('desk.readingMode')}
                  onClick={() => (desk.mode === 'reading' ? deskStore.enter() : deskStore.leave())}
                >
                  {desk.mode === 'reading' ? (
                    <BoxIcon strokeWidth={1.5} />
                  ) : (
                    <BookIcon strokeWidth={1.5} />
                  )}
                </DockBar.Item>
              )}
              <DockBar.Item
                label={themeLabel}
                onClick={(e) => setTheme(isDark ? 'light' : 'dark', e)}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </DockBar.Item>
              <DockBar.Item
                label={t('dock.locale')}
                disabled={isLocalePending}
                onClick={() =>
                  startLocaleTransition(() => {
                    router.replace({ pathname }, { locale: nextLocale });
                  })
                }
                className="text-[0.8125rem] font-medium"
              >
                {nextLocale.toUpperCase()}
              </DockBar.Item>
              <DockBar.Item
                ref={assistantButtonRef}
                label={assistantLabel}
                active={isChatOpen}
                onClick={() => setIsChatOpen((prev) => !prev)}
              >
                <MessageCircleIcon />
              </DockBar.Item>
            </DockBar>
          </>
        )}
      </div>
    </>
  );
}
