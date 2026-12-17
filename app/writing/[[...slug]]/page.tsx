import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import PostPageLoading from '@/components/Writing/PostPageLoading';
import WritingPostArticle from '@/components/Writing/WritingPostArticle';
import { readImageSize, readImageSizeIfExists } from '@/lib/imageSize';
import { sharedOpenGraph, sharedTwitter } from '@/lib/metadata';
import { getPostBySlug, getPostSlugs, type Post } from '@/lib/posts';
import { HOME_CARD_PATH, postCardPath } from '@/lib/share-cards.mjs';
import { AUTHOR_NAME, canonicalPostUrl, SITE_URL } from '@/lib/utils';
import { writingFromR2 } from '@/lib/writing-storage.mjs';
import WritingIndex, { metadata as indexMetadata } from '../WritingIndex';

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

export const dynamic = 'force-static';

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
  const card = postCardPath(post.slug);
  const path = readImageSizeIfExists(card) ? card : HOME_CARD_PATH;
  return measureImage(path, `${post.title} — ${AUTHOR_NAME}`);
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
  const slug = (await params).slug;
  if (!slug?.length) return <WritingIndex />;
  if (slug.length !== 1) notFound();

  return (
    <Suspense fallback={<PostPageLoading />}>
      <WritingPostArticle slug={slug[0]} />
    </Suspense>
  );
}
