'use client';

import { useEnglish } from '@/components/Template/Language';
import profile from '@/data/profile.json';

/** Only a confirmed public address can produce an email action. */
export default function EmailLink() {
  const english = useEnglish();
  if (!profile.email) return null;

  const [localPart, domain] = profile.email.split('@');
  const mailto = `mailto:${encodeURIComponent(localPart)}@${domain}`;

  return (
    <div className="contact-email-container">
      <a
        href={mailto}
        className="contact-email-link"
        aria-label={`${english ? 'Email' : '電子郵件'} ${profile.email}`}
      >
        <span className="contact-email-prefix">
          <span dir="ltr">{localPart}</span>
        </span>
        <span className="contact-email-domain">@{domain}</span>
      </a>
    </div>
  );
}
