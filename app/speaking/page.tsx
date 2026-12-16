import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SchemaGraph } from '@/components/Schema';
import SpeakingRegister from '@/components/Speaking/SpeakingRegister';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import RegisterLoading from '@/components/Template/RegisterLoading';
import { createPageMetadata } from '@/lib/metadata';
import { collectionPageNode, sectionPageNodes } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const PAGE_TITLE = '分享與活動';
const SPEAKING_DESCRIPTION = `${AUTHOR_NAME}的公開分享與活動紀錄，目前尚無已確認的公開場次。`;

export const dynamic = 'force-static';

export const metadata: Metadata = createPageMetadata({
  title: PAGE_TITLE,
  description: SPEAKING_DESCRIPTION,
  path: '/speaking/',
});

export default function SpeakingPage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={sectionPageNodes(
          collectionPageNode,
          '/speaking/',
          PAGE_TITLE,
          SPEAKING_DESCRIPTION,
        )}
      />
      <div className="projects-page">
        <header className="projects-header">
          <h1 className="page-title">
            <Localized en="Speaking and events">{PAGE_TITLE}</Localized>
          </h1>
          <p className="page-subtitle page-prose">
            <Localized en="A record of my public talks and events.">
              公開分享與活動的紀錄。
            </Localized>
          </p>
        </header>
        <section className="projects-group" aria-labelledby="speaking-public">
          <div className="section-header">
            <h2 id="speaking-public" className="section-heading">
              <Localized en="Public appearances">公開場次</Localized>
            </h2>
          </div>
          <Suspense fallback={<RegisterLoading />}>
            <SpeakingRegister />
          </Suspense>
        </section>
      </div>
    </PageWrapper>
  );
}
