import { describe, expect, it } from 'vitest';

import { createHeadingId, createUniqueHeadingIds } from '../anchors';

describe('createHeadingId', () => {
  it.each([
    ['Research & Development', 'research-and-development'],
    ["Michael's Notes", 'michaels-notes'],
    ['Café Crème', 'cafe-creme'],
    ['專案與構想', '專案與構想'],
    ['AI 工具：入門', 'ai-工具-入門'],
    ['!!!', 'section'],
  ])('creates a stable id for %s', (title, expected) => {
    expect(createHeadingId(title)).toBe(expected);
  });
});

describe('createUniqueHeadingIds', () => {
  it('does not collide with an explicit numeric suffix or fallback id', () => {
    const titles = 'Repeat|Repeat|Repeat 2|Repeat|!!!|Section|!!!'.split('|');

    expect(createUniqueHeadingIds(titles).join(' ')).toBe(
      'repeat repeat-2 repeat-2-2 repeat-3 section section-2 section-3',
    );
  });
});
