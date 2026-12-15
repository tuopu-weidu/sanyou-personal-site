import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getWritingItems } from '@/lib/writing';
import HomePage from '../page';

vi.mock('@/lib/writing', () => ({
  getWritingItems: vi.fn(async () => [
    {
      title: 'Local essay',
      url: '/writing/local/',
      date: '2026-07-30',
      description: '',
      isExternal: false,
      source: '本站日誌',
    },
    {
      title: 'Remote article',
      url: 'https://example.com/',
      date: '2026-03-10',
      description: '',
      isExternal: true,
      source: 'Elsewhere',
    },
  ]),
}));

// ↗ means a link leaves the site in a new tab; on-site links carry → or nothing.
describe('homepage arrows', () => {
  it('follow the destination', async () => {
    render(await HomePage());
    const text = (name: RegExp) =>
      screen.getByRole('link', { name }).textContent;

    expect(text(/Local essay/)).toMatch(/→$/);
    expect(text(/Remote article/)).toMatch(/↗（於新分頁開啟）$/);
  });

  it('shows an honest empty state before any writing is published', async () => {
    vi.mocked(getWritingItems).mockResolvedValueOnce([]);
    render(await HomePage());

    expect(screen.getByText(/目前尚無日誌/)).toBeVisible();
    const link = screen.getByRole('link', { name: /所有日誌/ });
    expect(link.getAttribute('href')?.replace(/\/$/, '')).toBe('/writing');
  });
});
