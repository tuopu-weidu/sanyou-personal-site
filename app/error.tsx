'use client';

import { useEffect } from 'react';

import { useEnglish } from '@/components/Template/Language';
import { MAIN_CONTENT_ID } from '@/lib/page-ids';
import { claimReload, isMissingScript } from '@/lib/staleScript';
import { withBasePath } from '@/lib/utils';

/**
 * A page that failed while rendering in the browser. The usual cause on a
 * static host is a deploy: GitHub Pages cannot send the headers Next uses to
 * detect a new release, so a page opened before it follows a prefetched link
 * into scripts that no longer exist. One full reload picks up the new release.
 */
export default function ErrorPage({ error }: { error: Error }) {
  const english = useEnglish();
  useEffect(() => {
    if (isMissingScript(error) && claimReload(window.location.href)) {
      window.location.reload();
    }
  }, [error]);

  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="not-found-page">
      <div className="not-found-content">
        <h1 className="not-found-title">
          {english ? 'Unable to load this page' : '頁面無法載入'}
        </h1>
        <p className="not-found-message">
          {english
            ? 'The site may have just been updated. Please reload the page.'
            : '網站可能剛完成更新，請重新載入頁面。'}
        </p>
        <div className="not-found-actions">
          <button
            type="button"
            className="button"
            onClick={() => window.location.reload()}
          >
            {english ? 'Reload' : '重新載入'}
          </button>
          <a href={withBasePath('/')} className="button button-secondary">
            {english ? 'Back home' : '返回首頁'}
          </a>
        </div>
      </div>
    </main>
  );
}
