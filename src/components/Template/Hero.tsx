'use client';

import Link from 'next/link';

import ContactIcons from '@/components/Contact/ContactIcons';
import { profiles } from '@/data/contact';
import profile from '@/data/profile.json';
import { ENGLISH_NAME, ENGLISH_ROLE } from '@/data/routes';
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
          {english ? ENGLISH_NAME : smartQuotes(profile.name)}
        </span>
      </h1>
      <p className="hero-tagline">
        {english
          ? 'I build websites and explore AI tools and game development.'
          : '我做網站，也探索 AI 工具與遊戲開發。'}
      </p>
      <p className="hero-summary">
        {english
          ? 'I want my AI assistants to share a knowledge base so I can switch tools and pick up where I left off. In games, I’m drawn to puzzles that tell stories and maps that turn real cities into places to explore.'
          : '我想讓不同的 AI 助手共用一套知識庫，換個工具也能接著上次的進度工作。在遊戲設計上，我對用解謎講故事、把真實城市變成可探索的地圖特別感興趣。'}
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
