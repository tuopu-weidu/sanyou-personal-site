import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SchemaGraph } from '@/components/Schema';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import RegisterLoading from '@/components/Template/RegisterLoading';
import WritingIndexLists from '@/components/Writing/WritingIndexLists';
import { writingRoute } from '@/data/routes';
import { createPageMetadata } from '@/lib/metadata';
import {
  collectionPageNode,
  sectionPageNodes,
  WRITING_DESCRIPTION,
} from '@/lib/schema';
import { withBasePath } from '@/lib/utils';

const writingMetadata = createPageMetadata({
  title: writingRoute.label,
  description: WRITING_DESCRIPTION,
  path: '/writing/',
});

export const metadata: Metadata = {
  ...writingMetadata,
  alternates: {
    ...writingMetadata.alternates,
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
};

export default function WritingIndex() {
  const [page, breadcrumb] = sectionPageNodes(
    collectionPageNode,
    '/writing/',
    writingRoute.label,
    WRITING_DESCRIPTION,
  );

  return (
    <PageWrapper>
      <SchemaGraph nodes={[page, breadcrumb]} />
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

        <Suspense fallback={<RegisterLoading />}>
          <WritingIndexLists />
        </Suspense>
      </article>
    </PageWrapper>
  );
}
