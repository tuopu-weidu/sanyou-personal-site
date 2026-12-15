import type { Metadata } from 'next';
import Link from 'next/link';
import { SchemaGraph } from '@/components/Schema';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import SectionNav from '@/components/Template/SectionNav';
import { ArticleDate, EmptyWriting } from '@/components/Writing/ArticleLabels';
import { createPageMetadata } from '@/lib/metadata';
import {
  blogNode,
  collectionPageNode,
  sectionPageNodes,
  WRITING_DESCRIPTION,
} from '@/lib/schema';
import { smartQuotes } from '@/lib/typography';
import { withBasePath } from '@/lib/utils';
import routes from '@/data/routes';
import { getWritingItems, type WritingItem as Item } from '@/lib/writing';

function routeForWriting() {
  const route = routes.find((entry) => entry.path === '/writing');
  if (!route) throw new Error('Missing /writing route');
  return route;
}
const writingRoute = routeForWriting();

const writingMetadata = createPageMetadata({
  title: writingRoute.label,
  description: WRITING_DESCRIPTION,
  path: '/writing/',
});

export const metadata: Metadata = {
  ...writingMetadata,
  // Spread rather than replace: `alternates` also carries the canonical,
  // which a new object would drop from this page.
  alternates: {
    ...writingMetadata.alternates,
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
};

/**
 * One row of the writing register: the same row as /projects and /speaking,
 * with the date and source in the gutter and the title in the reading face.
 */
function WritingItem({ item }: { item: Item }) {
  const content = (
    <>
      <div className="project-entry-meta">
        {item.date && (
          <ArticleDate className="project-dates" date={item.date} />
        )}
        {item.isExternal && (
          <span className="project-entry-role">{item.source}</span>
        )}
      </div>
      <div className="project-entry-body">
        <h3 className="project-entry-title">
          {smartQuotes(item.title)}
          {item.isExternal && (
            <span className="project-entry-external" aria-hidden="true">
              ↗
            </span>
          )}
        </h3>
        <p className="project-entry-desc">{smartQuotes(item.description)}</p>
        {item.isExternal && (
          // The arrow is decorative, so the warning has to be spoken.
          <span className="sr-only">
            <Localized en=" (opens in a new tab)">（於新分頁開啟）</Localized>
          </span>
        )}
      </div>
    </>
  );

  if (item.isExternal) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="project-entry"
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={item.url} className="project-entry">
      {content}
    </Link>
  );
}

export default async function WritingIndex() {
  const allItems = await getWritingItems();
  const latestDatedItem = allItems.find((item) => item.date);
  const [page, breadcrumb] = sectionPageNodes(
    collectionPageNode,
    '/writing/',
    writingRoute.label,
    WRITING_DESCRIPTION,
  );
  const sections = [
    {
      id: 'writing-here',
      label: '每日日誌',
      short: '日誌',
      en: 'Daily log',
      items: allItems.filter((item) => !item.isExternal),
    },
    {
      id: 'writing-elsewhere',
      label: '其他平台的文章',
      short: '其他平台',
      en: 'Elsewhere',
      items: allItems.filter((item) => item.isExternal && item.date),
    },
    {
      id: 'writing-guides',
      label: '教學指南',
      short: '指南',
      en: 'Guides',
      items: allItems.filter((item) => item.isExternal && !item.date),
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[page, blogNode(latestDatedItem?.date), breadcrumb]}
      />
      <article className="writing-page">
        <header className="page-header">
          <h1 className="page-title">
            <Localized en={writingRoute.en}>{writingRoute.label}</Localized>
          </h1>
          <a
            href={withBasePath('/feed.xml')}
            className="button button-secondary button-compact writing-rss-link"
          >
            RSS
          </a>
        </header>

        {/* The guides start a long scroll down on a phone, so each list is
            one plain link away, with or without scripts. */}
        {sections.length > 1 ? (
          <Localized
            en={
              <SectionNav
                label="Daily log sections"
                className="writing-nav"
                sections={sections.map(({ id, en }) => ({ id, title: en }))}
              />
            }
          >
            <SectionNav
              label="日誌章節"
              className="writing-nav"
              sections={sections.map(({ id, short }) => ({ id, title: short }))}
            />
          </Localized>
        ) : null}

        {sections.length === 0 && <EmptyWriting />}

        {sections.map(({ id, label, en, items }) => (
          <section className="projects-group" aria-labelledby={id} key={id}>
            <div className="section-header">
              <h2 id={id} className="section-heading">
                <Localized en={en}>{label}</Localized>
              </h2>
            </div>
            <ol className="projects-register">
              {items.map((item) => (
                <li key={item.url}>
                  <WritingItem item={item} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </article>
    </PageWrapper>
  );
}
