import { describe, expect, it, vi } from 'vitest';

import { getAdjacentPosts } from '../writing';

vi.mock('@/lib/posts', () => ({
  getAllPosts: () =>
    [
      ['newest', '2026-07-01'],
      ['middle', '2026-05-01'],
      ['oldest', '2026-01-01'],
    ].map(([slug, date]) => ({
      slug,
      date,
      title: slug,
      description: '',
      content: '',
    })),
}));

// Dated between `newest` and `middle`, so it would be a neighbour if writing
// elsewhere were not left out.
vi.mock('@/data/writing', () => ({
  default: [
    {
      title: 'Elsewhere',
      url: 'https://example.com/elsewhere',
      date: '2026-06-01',
      description: '',
    },
  ],
}));

const neighbours = async (slug: string) => {
  const { newer, older } = await getAdjacentPosts(slug);
  return [newer?.url, older?.url];
};

describe('getAdjacentPosts', () => {
  it('pairs the next newer post with the next older, skipping writing elsewhere', async () => {
    await expect(neighbours('middle')).resolves.toEqual([
      '/writing/newest/',
      '/writing/oldest/',
    ]);
  });

  it('leaves a side empty at either end, and both for an unknown post', async () => {
    await expect(neighbours('newest')).resolves.toEqual([
      undefined,
      '/writing/middle/',
    ]);
    await expect(neighbours('oldest')).resolves.toEqual([
      '/writing/middle/',
      undefined,
    ]);
    await expect(neighbours('missing')).resolves.toEqual([
      undefined,
      undefined,
    ]);
  });
});
