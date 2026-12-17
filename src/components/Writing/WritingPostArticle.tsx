import { notFound } from 'next/navigation';

import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import { ArticleDate } from '@/components/Writing/ArticleLabels';
import PostContent from '@/components/Writing/PostContent';
import PostPager from '@/components/Writing/PostPager';
import ReadingProgress from '@/components/Writing/ReadingProgress';
import { writingRoute } from '@/data/routes';
import {
  leadImageSource,
  readImageSize,
  readImageSizeIfExists,
  readPostImageSizes,
} from '@/lib/imageSize';
import { getPostBySlug, type Post } from '@/lib/posts';
import {
  blogPostingNode,
  breadcrumbNode,
  HOME_URL,
  webPageNode,
} from '@/lib/schema';
import { HOME_CARD_PATH, postCardPath } from '@/lib/share-cards.mjs';
import { smartQuotes } from '@/lib/typography';
import { AUTHOR_NAME, canonicalPostUrl, SITE_URL } from '@/lib/utils';
import { getAdjacentPosts } from '@/lib/writing';
import { writingFromR2 } from '@/lib/writing-storage.mjs';

const writingLabel = writingRoute.label;

function measureImage(path: string, alt: string) {
  return { ...readImageSize(path), alt, url: `${SITE_URL}${path}` };
}

function shareImage(post: Post) {
  const card = postCardPath(post.slug);
  const path = readImageSizeIfExists(card) ? card : HOME_CARD_PATH;
  return measureImage(path, `${post.title} — ${AUTHOR_NAME}`);
}

export default async function WritingPostArticle({ slug }: { slug: string }) {
  const post = (await getPostBySlug(slug)) ?? notFound();
  const url = canonicalPostUrl(post.slug);
  const allowMissingLocalImages = post.draft === true || writingFromR2();
  const imageSizes = readPostImageSizes(post.content, {
    allowMissingLocalImages,
  });
  const articleImage = post.draft
    ? undefined
    : post.image && post.imageAlt
      ? measureImage(post.image, post.imageAlt)
      : shareImage(post);

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[
          webPageNode({
            url,
            name: post.title,
            description: post.description,
            hasBreadcrumb: true,
          }),
          blogPostingNode(post, articleImage),
          breadcrumbNode(url, [
            { name: '首頁', url: HOME_URL },
            { name: writingLabel, url: `${SITE_URL}/writing/` },
            { name: post.title, url },
          ]),
        ]}
      />
      <article className="post-page">
        <ReadingProgress />
        <header className="post-header">
          <ArticleDate className="post-date" date={post.date} />
          <h1 className="post-title">{smartQuotes(post.title)}</h1>
          <p className="post-description">{smartQuotes(post.description)}</p>
        </header>
        <div className="post-content prose">
          <PostContent
            content={post.content}
            imageSizes={imageSizes}
            leadImage={leadImageSource(post.content)}
            allowMissingLocalImages={allowMissingLocalImages}
          />
        </div>
      </article>
      <PostPager {...(await getAdjacentPosts(post.slug))} />
    </PageWrapper>
  );
}
