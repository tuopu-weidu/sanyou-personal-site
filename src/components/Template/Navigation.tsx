'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import profile from '@/data/profile.json';
import routes, { ENGLISH_DISPLAY_NAME } from '@/data/routes';
import { isActiveRoute } from '@/lib/routes';
import { smartQuotes } from '@/lib/typography';
import { DISPLAY_NAME_ZH, withBasePath } from '@/lib/utils';

/** Intrinsic size of `public/images/brand/sanyou-logo.png`. */
const SITE_LOGO = { width: 1024, height: 341 } as const;

import Hamburger from './Hamburger';
import { LanguageToggle, useEnglish } from './Language';
import ThemeToggle from './ThemeToggle';

export default function Navigation() {
  const pathname = usePathname();
  const english = useEnglish();
  const name = english ? ENGLISH_DISPLAY_NAME : smartQuotes(DISPLAY_NAME_ZH);

  return (
    <header className="site-header">
      <div className="site-brand">
        <Link
          href="/"
          className="site-logo"
          aria-label={`${profile.brand} — ${name} — ${english ? 'Home' : '首頁'}`}
        >
          <img
            className="logo-image"
            src={withBasePath('/images/brand/sanyou-logo.png')}
            alt={profile.brand}
            width={SITE_LOGO.width}
            height={SITE_LOGO.height}
            decoding="async"
          />
          <span className="logo-name">{name}</span>
        </Link>
      </div>

      <nav
        className="nav-links"
        aria-label={english ? 'Main navigation' : '主要導覽'}
      >
        {routes
          .filter((l) => !l.index && l.primary !== false)
          .map((l) => {
            const active = isActiveRoute(pathname, l.path);

            return (
              <Link
                key={l.path}
                href={l.path}
                className={`nav-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {english ? l.en : l.label}
              </Link>
            );
          })}
      </nav>

      <div className="nav-actions">
        <LanguageToggle />
        <ThemeToggle />
        <Hamburger />
      </div>
    </header>
  );
}
