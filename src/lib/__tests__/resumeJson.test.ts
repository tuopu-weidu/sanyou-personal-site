import { describe, expect, it } from 'vitest';

import { buildJsonResume, toPlainText } from '@/lib/resumeJson';

const resume = buildJsonResume();

describe('toPlainText', () => {
  it.each([
    ['one\n    two\n\n  three ', 'one two three'],
    // A raw anchor whose title holds a `>` that a tag pattern reads as the
    // tag's end.
    ['see <a href="https://example.com" title="a > b">B</a>', 'see B'],
    ['a note<!-- not for readers --> ends', 'a note ends'],
    ['typed as vector<int> here', 'typed as vector<int> here'],
    // Markup goes; the prose around it stays as written.
    ['See [docs](https://example.com).', 'See docs.'],
    ['first  \nsecond', 'first second'],
  ])('flattens %s', (input, expected) => {
    expect(toPlainText(input)).toBe(expected);
  });

  it('leaves comparisons and generics alone', () => {
    // The same literal is the positive case in
    // `scripts/__tests__/verify-export.test.ts`: what this conversion keeps, the
    // export gate has to accept.
    const text = 'latency < 50ms and throughput > 1k with Map<string, number>';

    expect(toPlainText(text)).toBe(text);
  });
});

describe('json resume document', () => {
  it('publishes the learning profile without unverified credentials or contact details', () => {
    expect(resume.basics.name).toBe('王浩洋');
    expect(resume.basics.email).toBe('dannie.nex@hotmail.com');
    expect(resume.basics).not.toHaveProperty('location');
    expect(resume.basics.profiles).toEqual([
      {
        network: 'GitHub',
        username: 'tuopu-weidu',
        url: 'https://github.com/tuopu-weidu',
      },
      {
        network: 'X',
        username: 'wnghoshui3',
        url: 'https://x.com/wnghoshui3',
      },
    ]);
    expect(resume.work).toEqual([]);
    expect(resume.education).toEqual([]);
  });
});
