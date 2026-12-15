import { Localized } from '@/components/Template/Language';
import { formatDate } from '@/lib/utils';

export function ArticleDate({
  date,
  className,
}: {
  date: string;
  className?: string;
}) {
  const english = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    dateStyle: 'long',
  });
  return (
    <time className={className} dateTime={date}>
      <Localized en={english}>{formatDate(date)}</Localized>
    </time>
  );
}

export function EmptyWriting() {
  return (
    <p className="page-prose">
      <Localized en="No entries yet. Daily notes will appear here by date.">
        目前尚無日誌。之後會在這裡按日期整理每日紀錄。
      </Localized>
    </p>
  );
}
