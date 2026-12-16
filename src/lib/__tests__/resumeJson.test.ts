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
        network: 'Bilibili',
        username: '1768993108',
        url: 'https://space.bilibili.com/1768993108',
      },
      {
        network: 'Top-Dimension',
        username: 'Top-Dimension',
        url: 'https://github.com/Top-Dimension',
      },
      {
        network: 'CoreNym',
        username: 'CoreNym',
        url: 'https://github.com/CoreNym',
      },
      {
        network: 'X',
        username: 'wnghoshui3',
        url: 'https://x.com/wnghoshui3',
      },
      {
        network: '网易云音乐',
        username: '8882184409',
        url: 'https://music.163.com/user/home?id=8882184409',
      },
      {
        network: '微博',
        username: '9013731726',
        url: 'https://weibo.com/u/9013731726',
      },
      {
        network: '小红书',
        username: 'AGIyzISoyAT',
        url: 'https://xhslink.cn/o/AGIyzISoyAT',
      },
    ]);
    expect(resume.work).toEqual([]);
    expect(resume.education).toEqual([]);
  });
});
