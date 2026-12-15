import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SchemaGraph } from '@/components/Schema';
import PageWrapper from '@/components/Template/PageWrapper';
import { ArticleDate } from '@/components/Writing/ArticleLabels';
import PostContent from '@/components/Writing/PostContent';
import PostPager from '@/components/Writing/PostPager';
import ReadingProgress from '@/components/Writing/ReadingProgress';
import {
  leadImageSource,
  readImageSize,
  readPostImageSizes,
} from '@/lib/imageSize';
import { sharedOpenGraph, sharedTwitter } from '@/lib/metadata';
import { getPostBySlug, getPostSlugs, type Post } from '@/lib/posts';
import { writingFromR2 } from '@/lib/writing-storage.mjs';
import {
  blogPostingNode,
  breadcrumbNode,
  HOME_URL,
  webPageNode,
} from '@/lib/schema';
import { postCardPath } from '@/lib/share-cards.mjs';
import { smartQuotes } from '@/lib/typography';
import { AUTHOR_NAME, canonicalPostUrl, SITE_URL } from '@/lib/utils';
import routes from '@/data/routes';
import { getAdjacentPosts } from '@/lib/writing';

const writingLabel =
  routes.find((route) => route.path === '/writing')?.label ?? '每日日誌';
import WritingIndex, { metadata as indexMetadata } from '../WritingIndex';

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

export const dynamic = writingFromR2() ? 'force-dynamic' : 'force-static';

export async function generateStaticParams() {
  if (writingFromR2()) {
    return [{ slug: [] }];
  }
  const slugs = await getPostSlugs();
  return [{ slug: [] }, ...slugs.map((slug) => ({ slug: [slug] }))];
}

async function resolvePost(slug?: string[]) {
  if (!slug?.length) return null;
  if (slug.length !== 1) notFound();
  return (await getPostBySlug(slug[0])) ?? notFound();
}

function measureImage(path: string, alt: string) {
  return { ...readImageSize(path), alt, url: `${SITE_URL}${path}` };
}

function shareImage(post: Post) {
  return measureImage(
    postCardPath(post.slug),
    `${post.title} — ${AUTHOR_NAME}`,
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const post = await resolvePost((await params).slug);
  if (!post) return indexMetadata;

  const url = canonicalPostUrl(post.slug);
  const share = {
    title: post.title,
    description: post.description,
    ...(post.draft ? {} : { images: [shareImage(post)] }),
  };
  return {
    title: post.title,
    description: post.description,
    ...(post.draft
      ? { robots: { index: false, follow: false } }
      : { alternates: { canonical: url } }),
    openGraph: {
      ...sharedOpenGraph,
      ...share,
      type: 'article',
      ...(post.draft
        ? {}
        : {
            url,
            publishedTime: post.date,
            ...(post.updated ? { modifiedTime: post.updated } : {}),
            authors: [`${SITE_URL}/about/`],
          }),
    },
    twitter: { ...sharedTwitter, ...share },
  };
}

export default async function WritingPage({ params }: PageProps) {
  const post = await resolvePost((await params).slug);
  if (!post) return await WritingIndex();

  const url = canonicalPostUrl(post.slug);
  const allowMissingLocalImages = post.draft === true;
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
