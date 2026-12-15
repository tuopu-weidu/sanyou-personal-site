import type { Metadata } from 'next';
import Link from 'next/link';
import { Localized } from '@/components/Template/Language';
import { createPageMetadata } from '@/lib/metadata';
import { MAIN_CONTENT_ID } from '@/lib/page-ids';

export const metadata: Metadata = createPageMetadata({
  title: '找不到頁面',
  description: '找不到您要瀏覽的頁面。',
});

export default function NotFound() {
  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="not-found-page">
      <div className="not-found-content">
        <span className="not-found-code">404</span>
        <h1 className="not-found-title">
          <Localized en="Page not found">找不到頁面</Localized>
        </h1>
        <p className="not-found-message">
          <Localized en="This page doesn’t exist or has moved.">
            您要瀏覽的頁面不存在，或已經移至其他位置。
          </Localized>
        </p>
        <div className="not-found-actions">
          <Link href="/" className="button">
            <Localized en="Back home">返回首頁</Localized>
          </Link>
          <Link href="/writing/" className="button button-secondary">
            <Localized en="Browse daily log">瀏覽每日日誌</Localized>
          </Link>
          <Link href="/contact" className="button button-secondary">
            <Localized en="Contact">聯絡資訊</Localized>
          </Link>
        </div>
      </div>
    </main>
  );
}
