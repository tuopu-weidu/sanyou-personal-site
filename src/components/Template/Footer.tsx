'use client';

import Link from 'next/link';

import ContactIcons from '@/components/Contact/ContactIcons';
import { profiles } from '@/data/contact';
import profile from '@/data/profile.json';
import routes, { ENGLISH_DISPLAY_NAME, ENGLISH_ROLE } from '@/data/routes';
import { smartQuotes } from '@/lib/typography';
import { DISPLAY_NAME_ZH } from '@/lib/utils';
import { useEnglish } from './Language';

interface FooterProps {
  /** Only the site's routes: for a page that already shows the rest. */
  linksOnly?: boolean;
}

export default function Footer({ linksOnly = false }: FooterProps) {
  const english = useEnglish();
  const siteLinks = (
    <nav
      className="footer-links"
      aria-label={english ? 'Site navigation' : '網站導覽'}
    >
      {routes
        .filter((route) => !route.index)
        .map((route) => (
          <Link key={route.path} href={route.path}>
            {english ? route.en : route.label}
          </Link>
        ))}
    </nav>
  );

  if (linksOnly) {
    return (
      <footer className="site-footer-new">
        <div className="footer-content">{siteLinks}</div>
      </footer>
    );
  }

  return (
    <footer className="site-footer-new">
      <div className="footer-content">
        <div className="footer-identity">
          <div className="footer-info">
            <span className="footer-name">
              {english ? ENGLISH_DISPLAY_NAME : smartQuotes(DISPLAY_NAME_ZH)} ·{' '}
              {profile.brand}
            </span>
            <p className="footer-role">
              {english ? ENGLISH_ROLE : profile.role}
            </p>
            <p className="footer-copyright">
              &copy; {new Date().getFullYear()} ·{' '}
              <a
                href="https://github.com/mldangelo/personal-site"
                target="_blank"
                rel="noopener noreferrer"
              >
                {english ? 'Website template' : '網站範本來源'}
                <span className="sr-only">
                  {english ? ' (opens in a new tab)' : '（於新分頁開啟）'}
                </span>
              </a>
            </p>
          </div>
        </div>
        <div className="footer-right">
          {siteLinks}
          {profiles.length > 0 && <ContactIcons includeEmail={false} />}
        </div>
      </div>
    </footer>
  );
}
