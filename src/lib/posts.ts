import path from 'node:path';
import { cache } from 'react';

import { listPostFiles, readPostFile } from './post-files.mjs';
import { publishedMarkdown } from './published-markdown.mjs';
import { loadPostFromR2, loadPostsFromR2 } from './r2-posts.mjs';
import { writingFromR2 } from './writing-storage.mjs';

interface PostFrontmatter {
  title: string;
  date: string;
  updated?: string;
  description: string;
  draft?: boolean;
  image?: string;
  imageAlt?: string;
}

export interface Post extends PostFrontmatter {
  slug: string;
  content: string;
}

const postsDirectory = path.join(process.cwd(), 'content/writing');

function isPublished(post: Post): boolean {
  return !post.draft || process.env.NODE_ENV === 'development';
}

function readPost(file: { slug: string; path: string }): Post {
  const { slug, frontmatter, content } = readPostFile(file);
  return {
    ...(frontmatter as PostFrontmatter),
    slug,
    content: publishedMarkdown(content),
  };
}

function readPublishedPostsFromDisk(): Post[] {
  return listPostFiles(postsDirectory)
    .map(readPost)
    .filter(isPublished)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

const loadPublishedFromR2 = cache(
  async (): Promise<Post[]> =>
    (await loadPostsFromR2()).filter(
      (post): post is Post => post !== null && isPublished(post),
    ),
);

let cachedDiskPosts: Post[] | undefined;

async function readPublishedPosts(): Promise<Post[]> {
  if (writingFromR2()) {
    return loadPublishedFromR2();
  }
  if (process.env.NODE_ENV === 'development') {
    return readPublishedPostsFromDisk();
  }
  cachedDiskPosts ??= readPublishedPostsFromDisk();
  return cachedDiskPosts;
}

export async function getAllPosts(): Promise<Post[]> {
  return [...(await readPublishedPosts())];
}

export async function getPostSlugs(): Promise<string[]> {
  return (await getAllPosts()).map((post) => post.slug);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (writingFromR2()) {
    const post = await loadPostFromR2(slug);
    return post && isPublished(post) ? post : null;
  }
  return (await getAllPosts()).find((post) => post.slug === slug) ?? null;
}
