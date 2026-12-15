import { describe, expect, it } from 'vitest';

import routes from '@/data/routes';
import { SITE_URL } from '@/lib/utils';

import { metadata as about } from '../../about/page';
import { GET } from '../route';

describe('llms.txt route', () => {
  it("describes each page with that page's own metadata", async () => {
    const text = await (await GET()).text();

    expect(text).toContain(
      `- [關於](${SITE_URL}/about/): ${about.description}`,
    );
  });

  it('fails the build for a route it has no description for', async () => {
    routes.push({ label: '新頁面', en: 'New page', path: '/new-page' });
    try {
      await expect(GET()).rejects.toThrow(
        'llms.txt has no description for /new-page',
      );
    } finally {
      routes.pop();
    }
  });
});
