import type { Metadata } from 'next';
import Link from 'next/link';

import ContactIcons from '@/components/Contact/ContactIcons';
import EmailLink from '@/components/Contact/EmailLink';
import { Localized } from '@/components/Template/Language';
import PageWrapper from '@/components/Template/PageWrapper';
import { profiles } from '@/data/contact';
import profile from '@/data/profile.json';
import { createPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = createPageMetadata({
  title: '聯絡',
  description: `${profile.name}的聯絡資訊與個人網站導覽。`,
  path: '/contact/',
});

export default function ContactPage() {
  return (
    <PageWrapper footer="links">
      <section className="contact-page">
        <h1 className="page-title">
          <Localized en="Contact">聯絡</Localized>
        </h1>
        <EmailLink />
        {profiles.length > 0 && <ContactIcons includeEmail={false} labelled />}
        {!profile.email && profiles.length === 0 && (
          <p className="contact-hint page-prose">
            <Localized en="I haven’t listed a public email address or social profiles yet.">
              目前尚未提供公開電子郵件或社群帳號。
            </Localized>
          </p>
        )}
        <p className="page-prose">
          <Localized
            en={
              <>
                You can <Link href="/about/">read about me</Link> or{' '}
                <Link href="/projects/">explore my projects</Link>.
              </>
            }
          >
            想先了解我的學習與創作，可以閱讀<Link href="/about/">關於我</Link>
            ，或看看<Link href="/projects/">專案探索</Link>。
          </Localized>
        </p>
      </section>
    </PageWrapper>
  );
}
