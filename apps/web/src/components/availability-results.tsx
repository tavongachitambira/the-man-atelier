import Link from 'next/link';
import { formatClock, formatDay, formatDuration, formatZoneName, joinList } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { bookHref } from '@/lib/availability-query';
import type { AvailabilityResult } from '@/modules/scheduling';

type OkResult = Extract<AvailabilityResult, { status: 'ok' }>;

/**
 * The offered start times, grouped by local date. Honest wording (BR-BKG-013): "available to request",
 * never a promise and never scarcity. Times are plain text for now; the request form (Slice 2) will make
 * them choosable.
 */
export function AvailabilityResults({ result }: { result: OkResult }) {
  const { timeZone, range, days, services } = result;
  const slugs = services.map((service) => service.slug);
  // The zone's name at noon UTC on the first date shown: no clock is read while rendering.
  const zoneName = formatZoneName(timeZone, Date.parse(`${range.fromDate}T12:00:00Z`));
  const names = joinList(services.map((service) => service.name));

  return (
    <>
      <h2 id="results-heading">{messages.book.results.heading}</h2>
      <p>{messages.book.results.chosen(names, formatDuration(result.totalDurationMinutes))}</p>
      <p className="notice">{messages.book.results.note}</p>
      <p className="muted">{messages.book.results.zone(zoneName)}</p>
      <p className="muted">
        {messages.book.results.range(formatDay(range.fromDate), formatDay(range.toDate))}
      </p>

      {days.length === 0 ? (
        <p>{messages.book.results.empty}</p>
      ) : (
        days.map((day) => (
          <section key={day.localDate} className="day" aria-labelledby={`day-${day.localDate}`}>
            <h3 id={`day-${day.localDate}`}>{formatDay(day.localDate)}</h3>
            <ul className="times">
              {day.starts.map((start) => (
                <li key={start.startMs}>
                  <time dateTime={new Date(start.startMs).toISOString()}>
                    {formatClock(start.startMs, timeZone)}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {(range.previousFromDate || range.nextFromDate) && (
        <nav className="pager" aria-label={messages.book.results.pagesLabel}>
          {range.previousFromDate && (
            <Link href={bookHref(slugs, range.previousFromDate)}>
              {messages.book.results.previous}
            </Link>
          )}
          {range.nextFromDate && (
            <Link href={bookHref(slugs, range.nextFromDate)}>{messages.book.results.next}</Link>
          )}
        </nav>
      )}
    </>
  );
}
