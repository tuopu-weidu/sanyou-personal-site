import { describe, expect, it } from 'vitest';

import { postFilenameForObjectKey, r2Endpoint } from '../lib/r2-writing.mjs';

describe('R2 writing keys', () => {
  it('maps dated markdown under the prefix', () => {
    expect(postFilenameForObjectKey('Writing/2026-12-16.md', 'Writing/')).toBe(
      '2026-12-16.md',
    );
    expect(postFilenameForObjectKey('Writing/2026-12-16.MD', 'Writing/')).toBe(
      '2026-12-16.md',
    );
    expect(postFilenameForObjectKey('writing/2026-12-16.md', 'Writing/')).toBe(
      '2026-12-16.md',
    );
    expect(
      postFilenameForObjectKey('Writing/README.md', 'Writing/'),
    ).toBeNull();
    expect(
      postFilenameForObjectKey('Writing/2026/2026-12-16.md', 'Writing/'),
    ).toBe('2026-12-16.md');
    expect(
      postFilenameForObjectKey('Writing/notes/2026-12-16.md', 'Writing/'),
    ).toBe('2026-12-16.md');
  });

  it('builds the account endpoint', () => {
    expect(r2Endpoint('ac74dc852efc9e05d2587c5230e56273')).toBe(
      'https://ac74dc852efc9e05d2587c5230e56273.r2.cloudflarestorage.com',
    );
  });
});
