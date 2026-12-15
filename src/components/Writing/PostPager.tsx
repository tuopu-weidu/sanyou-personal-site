import Link from 'next/link';

import { Localized } from '@/components/Template/Language';
import { smartQuotes } from '@/lib/typography';
import type { WritingItem } from '@/lib/writing';

interface PostPagerProps {
  newer?: WritingItem;
  older?: WritingItem;
}

/** The older and newer post, as the last thing a reader reaches. */
export default function PostPager({ newer, older }: PostPagerProps) {
  if (!newer && !older) return null;

  return (
    <nav className="post-pager" aria-labelledby="post-pager-title">
      <span className="sr-only" id="post-pager-title">
        <Localized en="Log navigation">日誌導覽</Localized>
      </span>
      {older && (
        <Link href={older.url} className="post-pager-older">
          <span className="post-pager-label">
            <Localized en="Older entry">較早日誌</Localized>
          </span>
          <span className="post-pager-title">{smartQuotes(older.title)}</span>
        </Link>
      )}
      {newer && (
        <Link href={newer.url} className="post-pager-newer">
          <span className="post-pager-label">
            <Localized en="Newer entry">較新的日誌</Localized>
          </span>
          <span className="post-pager-title">{smartQuotes(newer.title)}</span>
        </Link>
      )}
    </nav>
  );
}
