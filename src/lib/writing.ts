import externalWriting, { type WritingEntry } from '@/data/writing';
import { isCalendarDate } from '@/lib/post-frontmatter.mjs';
import { getAllPosts } from '@/lib/posts';
import { SITE_URL } from '@/lib/utils';

export interface WritingItem extends WritingEntry {
  isExternal: boolean;
  source: string;
}

/** Stable newest-first order; undated guides sort by title at the end. */
export function compareWritingItems(a: WritingItem, b: WritingItem): number {
  return (
    Number(!a.date) - Number(!b.date) ||
    b.date.localeCompare(a.date) ||
    a.title.localeCompare(b.title) ||
    a.url.localeCompare(b.url)
  );
}

function postPath(slug: string): string {
  return `/writing/${slug}/`;
}

function externalSource(url: string): string {
  const hostname = new URL(url).hostname.replace(/^www\./, '');

  if (hostname === 'promptfoo.dev') return 'Promptfoo';
  if (hostname === 'linkedin.com') return 'LinkedIn';

  return hostname;
}

/** Published on-site posts and selected external writing, newest first. */
export async function getWritingItems(): Promise<WritingItem[]> {
  const internal: WritingItem[] = (await getAllPosts()).map((post) => ({
    title: post.title,
    url: postPath(post.slug),
    date: post.date,
    description: post.description,
    isExternal: false,
    source: '本站日誌',
  }));
  const external: WritingItem[] = externalWriting.map((item) => ({
    ...item,
    isExternal: true,
    source: externalSource(item.url),
  }));

  const items = [...internal, ...external];
  assertDistinctDatedItems(items);
  return items.sort(compareWritingItems);
}

function assertDistinctDatedItems(items: WritingItem[]): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (item.date && !isCalendarDate(item.date)) {
      throw new Error(
        `src/data/writing.ts: "${item.title}" has date "${item.date}"; use a real YYYY-MM-DD date`,
      );
    }
    const address = item.isExternal ? item.url : `${SITE_URL}${item.url}`;
    if (seen.has(address)) {
      throw new Error(`Writing lists ${address} twice`);
    }
    seen.add(address);
  }
}

/** The posts either side of one, in the order /writing lists them. */
export async function getAdjacentPosts(slug: string): Promise<{
  newer?: WritingItem;
  older?: WritingItem;
}> {
  const posts = (await getWritingItems()).filter((item) => !item.isExternal);
  const index = posts.findIndex((item) => item.url === postPath(slug));

  if (index === -1) return {};

  return { newer: posts[index - 1], older: posts[index + 1] };
}
