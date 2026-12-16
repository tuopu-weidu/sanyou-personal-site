import Link from 'next/link';

import { SchemaGraph } from '@/components/Schema';
import { Localized } from '@/components/Template/Language';
import SectionNav from '@/components/Template/SectionNav';
import { ArticleDate, EmptyWriting } from '@/components/Writing/ArticleLabels';
import { blogNode } from '@/lib/schema';
import { smartQuotes } from '@/lib/typography';
import { getWritingItems, type WritingItem as Item } from '@/lib/writing';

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

export default async function WritingIndexLists() {
  const allItems = await getWritingItems();
  const latestDatedItem = allItems.find((item) => item.date);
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
    <>
      <SchemaGraph nodes={[blogNode(latestDatedItem?.date)]} />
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
    </>
  );
}
