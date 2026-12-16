import { describe, expect, it } from 'vitest';
import { markdownBasenameForObjectKey } from '../../src/lib/r2-writing.mjs';
import { validateSpeakingFrontmatterData } from '../../src/lib/speaking-frontmatter.mjs';

describe('speaking frontmatter', () => {
  it('accepts a complete entry', () => {
    expect(
      validateSpeakingFrontmatterData(
        {
          title: 'Example panel',
          format: 'Panel',
          date: '2026-06-15',
          place: 'Toronto',
          desc: 'A short list description.',
          link: 'https://example.com/session',
        },
        'fixture',
      ),
    ).toEqual({
      title: 'Example panel',
      format: 'Panel',
      date: '2026-06-15',
      place: 'Toronto',
      desc: 'A short list description.',
      link: 'https://example.com/session',
    });
  });

  it('rejects unknown keys', () => {
    expect(() =>
      validateSpeakingFrontmatterData({ Title: 'X' }, 'fixture'),
    ).toThrow(/must be spelled "title"/);
  });
});

describe('markdownBasenameForObjectKey', () => {
  it('matches markdown under Speaking', () => {
    expect(markdownBasenameForObjectKey('Speaking/demo.md', 'Speaking/')).toBe(
      'demo.md',
    );
    expect(
      markdownBasenameForObjectKey('speaking/2026/event.md', 'Speaking/'),
    ).toBe('event.md');
    expect(
      markdownBasenameForObjectKey('Speaking/README', 'Speaking/'),
    ).toBeNull();
  });
});
