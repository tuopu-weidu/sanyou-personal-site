import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import WritingIndexLists from '@/components/Writing/WritingIndexLists';
import WritingPostArticle from '@/components/Writing/WritingPostArticle';
import { getPostSlugs } from '@/lib/posts';
import { SITE_URL } from '@/lib/utils';
import WritingPage, { generateMetadata, generateStaticParams } from './page';

const note = vi.hoisted(() => ({
  slug: 'note',
  title: '學習筆記',
  description: '專案摘要',
  date: '2026-01-15',
  content: '正文',
}));
vi.mock('@/lib/posts', () => ({
  getPostSlugs: vi.fn(async () => []),
  getAllPosts: async () => [],
  getPostBySlug: async (slug: string) => (slug === note.slug ? note : null),
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('404');
  },
}));
vi.mock(import('@/lib/imageSize'), async (original) => ({
  ...(await original()),
  readImageSize: () => ({ width: 1200, height: 630 }),
}));

const request = (slug?: string[]) => ({ params: Promise.resolve({ slug }) });

describe('writing export', () => {
  it('keeps an index and feed with no posts', async () => {
    await expect(generateStaticParams()).resolves.toEqual([{ slug: [] }]);
    const metadata = await generateMetadata(request());
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/writing/`);
    expect(metadata.alternates?.types).toEqual({
      'application/rss+xml': '/feed.xml',
    });
    expect(renderToStaticMarkup(await WritingIndexLists())).toContain(
      '目前尚無日誌',
    );
  });

  it('renders an article at its own address, not the index', async () => {
    vi.mocked(getPostSlugs).mockResolvedValueOnce([note.slug]);
    await expect(generateStaticParams()).resolves.toContainEqual({
      slug: [note.slug],
    });
    const props = request([note.slug]);
    const metadata = await generateMetadata(props);
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/writing/note/`);
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      locale: 'zh_TW',
      authors: [`${SITE_URL}/about/`],
    });
    expect(metadata.openGraph?.images).toMatchObject([
      { url: `${SITE_URL}/og/writing/note.png` },
    ]);
    expect(metadata.twitter?.images).toEqual(metadata.openGraph?.images);
    expect(
      renderToStaticMarkup(await WritingPostArticle({ slug: note.slug })),
    ).toContain('正文');
  });

  it('does not resolve nested or unknown article paths', async () => {
    await expect(WritingPage(request(['note', 'extra']))).rejects.toThrow(
      '404',
    );
    await expect(WritingPostArticle({ slug: 'missing' })).rejects.toThrow(
      '404',
    );
  });
});
