'use client';

import { useEnglish } from '@/components/Template/Language';
import data, { profiles } from '@/data/contact';

interface ContactIconsProps {
  includeEmail?: boolean;
  /** Name each profile beside its mark, for a page where they are the content. */
  labelled?: boolean;
}

export default function ContactIcons({
  includeEmail = true,
  labelled = false,
}: ContactIconsProps) {
  const english = useEnglish();
  const warning = english ? ' (opens in a new tab)' : '（在新分頁開啟）';
  return (
    <ul className={labelled ? 'icons icons--labelled' : 'icons'}>
      {(includeEmail ? data : profiles).map((s) => {
        // A mailto: hands off to a mail client, so it neither opens a tab nor
        // needs the warning.
        const isMailto = s.link.startsWith('mailto:');
        const label = isMailto && english ? 'Email' : s.label;

        return (
          <li key={s.label}>
            <a
              href={s.link}
              aria-label={
                labelled ? undefined : isMailto ? label : label + warning
              }
              {...(isMailto
                ? {}
                : { target: '_blank', rel: 'noopener noreferrer' })}
            >
              <svg
                viewBox={s.icon.viewBox}
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d={s.icon.path} />
              </svg>
              {labelled && (
                <>
                  {label}
                  {!isMailto && <span className="sr-only">{warning}</span>}
                </>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
