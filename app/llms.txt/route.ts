import type { Metadata } from 'next';

import routes from '@/data/routes';
import { RESUME_JSON_URL } from '@/lib/resumeJson';
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_URL } from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';
import { writingFromR2 } from '@/lib/writing-storage.mjs';
import { metadata as about } from '../about/page';
import { metadata as contact } from '../contact/page';
import { metadata as projects } from '../projects/page';
import { metadata as resume } from '../resume/page';
import { metadata as speaking } from '../speaking/page';
import { metadata as stats } from '../stats/page';
import { metadata as writing } from '../writing/WritingIndex';

export const dynamic = writingFromR2() ? 'force-dynamic' : 'force-static';

/** Each page's own description, so this file says what the page says. */
const PAGES: Record<string, Metadata> = {
  '/about': about,
  '/contact': contact,
  '/projects': projects,
  '/resume': resume,
  '/speaking': speaking,
  '/stats': stats,
  '/writing': writing,
};

/** Link text in Markdown: brackets would end it early. */
function linkText(text: string): string {
  return text.replace(/[[\]]/g, '\\$&');
}

function entry(title: string, url: string, description?: string | null) {
  const note = description?.replace(/\s+/g, ' ').trim();
  return `- [${linkText(title)}](${url})${note ? `: ${note}` : ''}`;
}

/**
 * The site as Markdown for language models, in the llms.txt format
 * (https://llmstxt.org): a title, a summary, then sections of links. Built
 * from the routes, the pages' metadata, and the writing list, like the feed.
 */
export async function GET() {
  const pages = routes
    .filter((route) => !route.index)
    .map((route) => {
      const description = PAGES[route.path]?.description;
      // A new route needs its metadata above, or it would be listed bare.
      if (!description) {
        throw new Error(`llms.txt has no description for ${route.path}`);
      }
      return entry(route.label, `${SITE_URL}${route.path}/`, description);
    });

  const items = await getWritingItems();
  const posts = items
    .filter((item) => !item.isExternal)
    .map((item) =>
      entry(item.title, `${SITE_URL}${item.url}`, item.description),
    );
  const elsewhere = items
    .filter((item) => item.isExternal)
    .map((item) => entry(item.title, item.url, item.description));

  const body = `# ${AUTHOR_NAME}

> ${SITE_DESCRIPTION}

所有頁面皆為靜態 HTML。履歷另提供 JSON Resume 格式，每日日誌提供 RSS 訂閱。

## 頁面

${pages.join('\n')}

## 每日日誌

${posts.join('\n')}

## 資料

${entry('JSON 履歷', RESUME_JSON_URL, 'JSON Resume v1.0.0 格式的履歷')}
${entry('RSS 訂閱', `${SITE_URL}/feed.xml`, '依時間排序的每日日誌')}
${entry('網站地圖', `${SITE_URL}/sitemap.xml`)}

## 站外文章

${elsewhere.join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
