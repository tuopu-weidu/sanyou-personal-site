import type { Metadata } from 'next';

import AboutContent from '@/components/About/Sections';
import { SchemaGraph } from '@/components/Schema';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import { aboutEnglishMarkdown, aboutMarkdown } from '@/data/about';
import profile from '@/data/profile.json';
import { createPageMetadata } from '@/lib/metadata';
import { publishedMarkdown } from '@/lib/published-markdown.mjs';
import { profilePageNode, sectionPageNodes } from '@/lib/schema';
import { DISPLAY_NAME_ZH } from '@/lib/utils';

const ABOUT_DESCRIPTION = `關於${DISPLAY_NAME_ZH}，${profile.role}，探索 Web 開發、AI 工具與互動創作。`;

const pageMetadata = createPageMetadata({
  title: '關於我',
  description: ABOUT_DESCRIPTION,
  path: '/about/',
});

// The page posts name as their author, so it is a profile, as Open Graph's
// `article:author` expects.
export const metadata: Metadata = {
  ...pageMetadata,
  openGraph: {
    ...pageMetadata.openGraph,
    type: 'profile',
  },
};

export default function AboutPage() {
  return (
    <PageWrapper>
      <SchemaGraph
        nodes={sectionPageNodes(
          profilePageNode,
          '/about/',
          '關於我',
          ABOUT_DESCRIPTION,
        )}
      />
      <section className="about-page">
        <header className="about-header">
          <h1 className="page-title">
            <Localized en="About me">關於我</Localized>
          </h1>
        </header>
        <AboutContent
          markdown={publishedMarkdown(aboutMarkdown)}
          englishMarkdown={publishedMarkdown(aboutEnglishMarkdown)}
        />
      </section>
    </PageWrapper>
  );
}
