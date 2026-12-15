'use client';

import { useEnglish } from '@/components/Template/Language';
import type { Project } from '@/data/projects';
import { formatMonthYear } from '@/lib/utils';

type DateRangeProps = Pick<Project, 'date' | 'endDate' | 'ongoing'>;

/**
 * The dates themselves, shared with the résumé's date line, to the month
 * because several archive entries share a year.
 *
 * One-off entries render a single date. Ranges render both ends, and an
 * explicitly ongoing entry renders `至今`. Undated entries render no date.
 */
export function DateSpan({ date, endDate, ongoing }: DateRangeProps) {
  const english = useEnglish();
  if (!date) return null;
  const isRange = ongoing === true || Boolean(endDate);

  return (
    <>
      <time dateTime={date}>
        {english
          ? new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })
          : formatMonthYear(date)}
      </time>
      {isRange && (
        <>
          {/* The dash is decorative. The spoken separator joins the dates. */}
          <span className="daterange-sep" aria-hidden="true">
            –
          </span>
          <span className="sr-only">{english ? ' to ' : ' 至 '}</span>
          {endDate ? (
            <time dateTime={endDate}>
              {english
                ? new Date(`${endDate}T12:00:00`).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })
                : formatMonthYear(endDate)}
            </time>
          ) : (
            <span className="daterange-present">
              {english ? 'Present' : '至今'}
            </span>
          )}
        </>
      )}
    </>
  );
}

/** A project's dates, as one reading in the gutter. */
export default function DateRange(props: DateRangeProps) {
  if (!props.date) return null;
  return (
    <span className="project-dates">
      <DateSpan {...props} />
    </span>
  );
}
