import { describe, expect, it } from 'vitest';

import { sharedOpenGraph } from '@/lib/metadata';
import { HOME_CARD_PATH } from '@/lib/share-cards.mjs';
import { DISPLAY_NAME_ZH, SITE_URL } from '@/lib/utils';
import { metadata as aboutMetadata } from '../about/page';
import { metadata as contactMetadata } from '../contact/page';
import { metadata as notFoundMetadata } from '../not-found';
import { metadata as projectsMetadata } from '../projects/page';
import { metadata as resumeMetadata } from '../resume/page';
import { metadata as speakingMetadata } from '../speaking/page';
import { metadata as statsMetadata } from '../stats/page';
import { metadata as writingMetadata } from '../writing/WritingIndex';

/**
 * Next replaces a route's `openGraph`, `twitter`, and `alternates` objects
 * rather than merging them, so anything a route omits vanishes from that page.
 */
const sharedFields = { siteName: sharedOpenGraph?.siteName, locale: 'zh_TW' };
const sharedTwitterFields = { card: 'summary_large_image' };

describe('page metadata', () => {
  it.each([
    ['about', aboutMetadata, '/about/'],
    ['contact', contactMetadata, '/contact/'],
    ['projects', projectsMetadata, '/projects/'],
    ['resume', resumeMetadata, '/resume/'],
    ['speaking', speakingMetadata, '/speaking/'],
    ['stats', statsMetadata, '/stats/'],
    ['writing', writingMetadata, '/writing/'],
    ['404', notFoundMetadata, undefined],
  ])('%s restates what a replacing object drops', (_, metadata, path) => {
    const url = path && `${SITE_URL}${path}`;
    const share = {
      title: `${metadata.title} | ${DISPLAY_NAME_ZH}`,
      description: metadata.description,
    };

    // The 404 has no stable canonical URL in a static export.
    expect(metadata.alternates?.canonical).toBe(url);
    expect(metadata.openGraph?.url).toBe(url);
    expect(metadata.openGraph).toMatchObject({ ...sharedFields, ...share });
    expect(metadata.twitter).toMatchObject({
      ...sharedTwitterFields,
      ...share,
    });
    expect(metadata.twitter).not.toHaveProperty('site');
    expect(metadata.twitter).not.toHaveProperty('creator');
    expect(JSON.stringify(metadata.openGraph?.images)).toContain(
      HOME_CARD_PATH,
    );
    expect(JSON.stringify(metadata.twitter?.images)).toContain(HOME_CARD_PATH);
  });

  it('writing advertises its feed', () => {
    expect(writingMetadata.alternates?.types).toEqual({
      'application/rss+xml': '/feed.xml',
    });
  });
});
