import { afterEach, expect, it, vi } from 'vitest';

import type { WritingEntry } from '@/data/writing';
import { SITE_URL } from '@/lib/utils';
import { getWritingItems } from '../writing';

vi.mock('@/lib/posts', () => ({
  getAllPosts: () => [
    {
      slug: 'note',
      title: '筆記',
      date: '2026-01-15',
      description: '學習筆記',
    },
  ],
}));

const data = vi.hoisted(() => ({ entries: [] as WritingEntry[] }));
vi.mock('@/data/writing', () => ({
  get default() {
    return data.entries;
  },
}));

const entry = (url: string, date = '2026-01-15'): WritingEntry => ({
  title: `Entry at ${url}`,
  url,
  date,
  description: 'A description.',
});

afterEach(() => {
  data.entries = [];
});

// Each would publish wrong: a date rolled into March, or two feed items with
// one guid.
it.each([
  [
    'an impossible date',
    () => [entry('https://a.example/', '2026-02-30')],
    /real YYYY-MM-DD/,
  ],
  [
    'one address twice',
    () => [
      entry('https://a.example/'),
      entry('https://a.example/', '2025-01-01'),
    ],
    /lists https:\/\/a\.example\/ twice/,
  ],
  ["a post's own address", () => [entry(`${SITE_URL}/writing/note/`)], /twice/],
])('stops the build on %s', async (_, entries, message) => {
  data.entries = entries();

  await expect(getWritingItems()).rejects.toThrow(message);
});
