'use client';

import Link from 'next/link';

import ContactIcons from '@/components/Contact/ContactIcons';
import { profiles } from '@/data/contact';
import profile from '@/data/profile.json';
import { ENGLISH_DISPLAY_NAME, ENGLISH_ROLE } from '@/data/routes';
import { smartQuotes } from '@/lib/typography';
import { useEnglish } from './Language';

export default function Hero() {
  const english = useEnglish();
  return (
    <section className="hero">
      <p className="hero-kicker">
        {profile.brand} · {english ? ENGLISH_ROLE : profile.role}
      </p>
      <h1 className="hero-title">
        <span className="hero-name">
          {english ? ENGLISH_DISPLAY_NAME : smartQuotes(profile.displayName.zh)}
        </span>
        <span className="hero-name-context">
          {english
            ? smartQuotes(profile.heroNameContext.en)
            : smartQuotes(profile.heroNameContext.zh)}
        </span>
      </h1>
      <p className="hero-tagline">
        {english ? profile.heroTagline.en : profile.heroTagline.zh}
      </p>
      <p className="hero-summary">
        {english ? profile.heroSummary.en : profile.heroSummary.zh}
      </p>
      <div className="hero-cta">
        <Link href="/projects/" className="button">
          {english ? 'Explore projects' : '探索專案'}
        </Link>
        <Link href="/about/" className="hero-resume-link">
          {english ? 'About me' : '關於我'}
        </Link>
      </div>
      {profiles.length > 0 && (
        <div className="hero-profiles">
          <ContactIcons includeEmail={false} />
        </div>
      )}
    </section>
  );
}
