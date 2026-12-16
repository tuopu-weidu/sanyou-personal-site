'use client';

import { usePathname } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useState,
} from 'react';

import routes, { ENGLISH_DISPLAY_NAME } from '@/data/routes';

const English = createContext(false);
const SetEnglish = createContext<((english: boolean) => void) | null>(null);
const STORAGE_KEY = 'language';

export function useEnglish(): boolean {
  return useContext(English);
}

export function Localized({
  children,
  en,
}: {
  children: ReactNode;
  en: ReactNode;
}) {
  return useEnglish() ? en : children;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Match the static Chinese HTML until hydration, even for returning readers.
  const [english, setEnglish] = useState(false);
  const pathname = usePathname();
  useLayoutEffect(() => {
    try {
      setEnglish(window.localStorage.getItem(STORAGE_KEY) === 'en');
    } catch {
      // Site storage can be blocked; the current tab can still switch.
    }
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = english ? 'en' : 'zh-Hant';
  }, [english]);

  // Next owns the Chinese metadata. Save the current title for a round trip,
  // and never restore over a title a subsequent navigation has installed.
  useLayoutEffect(() => {
    if (!english || !pathname) return;
    const original = document.title;
    const path =
      pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
    const route = routes.find((item) => item.path === path);
    const page =
      route?.en ??
      (path.startsWith('/writing/')
        ? original.split(' | ')[0]
        : 'Page not found');
    const title = route?.index
      ? ENGLISH_DISPLAY_NAME
      : `${page} | ${ENGLISH_DISPLAY_NAME}`;
    document.title = title;
    return () => {
      if (document.title === title) document.title = original;
    };
  }, [english, pathname]);

  return (
    <English value={english}>
      <SetEnglish value={setEnglish}>{children}</SetEnglish>
    </English>
  );
}

export function LanguageToggle() {
  const english = useEnglish();
  const setEnglish = useContext(SetEnglish);
  if (!setEnglish) return null;
  const label = english ? '切換至繁體中文' : 'Switch to English';

  function toggle() {
    setEnglish?.(!english);
    try {
      window.localStorage.setItem(STORAGE_KEY, english ? 'zh-Hant' : 'en');
    } catch {
      // Keep the in-memory choice if persistence is unavailable.
    }
  }

  return (
    <button
      type="button"
      className="language-toggle"
      lang={english ? 'zh-Hant' : 'en'}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {english ? '中文' : 'EN'}
    </button>
  );
}
