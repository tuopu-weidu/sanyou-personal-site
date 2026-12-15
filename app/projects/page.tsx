import type { Metadata } from 'next';

import Entry from '@/components/Projects/Entry';
import { SchemaGraph } from '@/components/Schema';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import { archive, exploring, shipped } from '@/data/projects';
import { createPageMetadata } from '@/lib/metadata';
import { collectionPageNode, sectionPageNodes } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const PAGE_TITLE = '專案探索';
const PROJECTS_DESCRIPTION = `${AUTHOR_NAME}的專案與學習方向，涵蓋 Web 開發、AI 工具與互動創作。`;

export const metadata: Metadata = createPageMetadata({
  title: PAGE_TITLE,
  description: PROJECTS_DESCRIPTION,
  path: '/projects/',
});

export default function ProjectsPage() {
  const groups = [
    {
      id: 'projects-exploring',
      title: '探索方向',
      englishTitle: 'Exploring',
      items: exploring,
    },
    {
      id: 'projects-selected',
      title: '已完成專案',
      englishTitle: 'Completed projects',
      items: shipped,
    },
    {
      id: 'projects-archive',
      title: '過往紀錄',
      englishTitle: 'Archive',
      items: archive,
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={sectionPageNodes(
          collectionPageNode,
          '/projects/',
          PAGE_TITLE,
          PROJECTS_DESCRIPTION,
        )}
      />
      <div className="projects-page">
        <header className="projects-header">
          <h1 className="page-title">
            <Localized en="Projects">{PAGE_TITLE}</Localized>
          </h1>
          <p className="page-subtitle">
            <Localized en="My game and software projects. The exploring section also includes early ideas, and a listing does not imply that a project has launched.">
              這裡收錄我的遊戲與軟體專案。探索方向也包含早期構想，列出不代表已經發布。
            </Localized>
          </p>
        </header>
        {groups.length === 0 && (
          <p className="page-prose">
            <Localized en="No public project records yet.">
              目前尚無公開專案紀錄。
            </Localized>
          </p>
        )}
        {groups.map(({ id, title, englishTitle, items }) => (
          <section key={id} className="projects-group" aria-labelledby={id}>
            <div className="section-header">
              <h2 id={id} className="section-heading">
                <Localized en={englishTitle}>{title}</Localized>
              </h2>
              <p className="section-header-meta">
                <Localized
                  en={`${items.length} ${items.length === 1 ? 'item' : 'items'}`}
                >
                  {items.length} 個項目
                </Localized>
              </p>
            </div>
            <ol className="projects-register">
              {items.map((project) => (
                <li key={project.title}>
                  <Entry data={project} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </PageWrapper>
  );
}
