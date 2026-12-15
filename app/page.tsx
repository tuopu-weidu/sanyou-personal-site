import type { Metadata } from 'next';
import Link from 'next/link';

import { SchemaGraph } from '@/components/Schema';
import Hero from '@/components/Template/Hero';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import { ArticleDate, EmptyWriting } from '@/components/Writing/ArticleLabels';
import { HOME_URL, profilePageNode } from '@/lib/schema';
import { smartQuotes } from '@/lib/typography';
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_URL } from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  // The homepage builds its openGraph in the root layout, so it only needs
  // the canonical here. `trailingSlash: true` makes `/` the canonical form.
  alternates: { canonical: `${SITE_URL}/` },
};

export default async function HomePage() {
  const recentWriting = (await getWritingItems())
    .filter((item) => item.date)
    .slice(0, 3);

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[profilePageNode({ url: HOME_URL, name: AUTHOR_NAME })]}
      />
      <Hero />
      <section className="home-writing" aria-labelledby="home-writing-title">
        <div className="home-writing-header">
          <h2 id="home-writing-title" className="section-heading">
            <Localized en="Daily log">每日日誌</Localized>
          </h2>
          <Link href="/writing/" className="home-writing-all">
            <Localized en="All entries">所有日誌</Localized>{' '}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="home-writing-list">
          {recentWriting.length === 0 && <EmptyWriting />}
          {recentWriting.map((item) => {
            const content = (
              <>
                <span className="home-writing-meta">
                  <ArticleDate date={item.date} /> ·{' '}
                  {item.isExternal ? (
                    item.source
                  ) : (
                    <Localized en="This site">{item.source}</Localized>
                  )}
                </span>
                <div className="home-writing-copy">
                  <h3>{smartQuotes(item.title)}</h3>
                </div>
                <span className="home-writing-arrow" aria-hidden="true">
                  {item.isExternal ? '↗' : '→'}
                </span>
              </>
            );

            return item.isExternal ? (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="home-writing-item"
              >
                {content}
                <span className="sr-only">
                  <Localized en=" (opens in a new tab)">
                    （於新分頁開啟）
                  </Localized>
                </span>
              </a>
            ) : (
              <Link
                key={item.url}
                href={item.url}
                className="home-writing-item"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </section>
    </PageWrapper>
  );
}
