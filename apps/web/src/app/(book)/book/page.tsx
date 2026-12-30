import { randomUUID } from 'node:crypto';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { priceLabel } from '@/components/price-label';
import { RequestForm } from '@/components/request-form';
import { formatDuration } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { parseAvailabilityQuery, type RawSearchParams } from '@/lib/availability-query';
import { toRequestFormView } from '@/lib/request-view';
import { listPublicCatalogue } from '@/modules/catalog-services';
import { replyWindowHours } from '@/modules/platform';
import { getAvailability, type AvailabilityResult } from '@/modules/scheduling';
import { submitRequestAction } from './actions';

export const metadata: Metadata = { title: messages.book.heading };

/** Four weeks of times at once, so choosing does not mean paging back and forth and losing choices. */
const DAYS_SHOWN = 28;

function problemText(
  query: ReturnType<typeof parseAvailabilityQuery>,
  availability: AvailabilityResult | null,
): string | null {
  const errors = messages.book.errors;
  if (query.kind === 'invalid') {
    return {
      none: errors.none,
      'too-many': errors.tooMany,
      'bad-service': errors.badService,
      'bad-date': errors.badDate,
    }[query.reason];
  }
  if (availability?.status === 'invalid-selection') {
    return availability.reason === 'unknown' ? errors.unknown : errors.none;
  }
  if (availability?.status === 'not-configured') return errors.notConfigured;
  return null;
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  // Reads the database per request, never at build time (there is no database then).
  await connection();
  const query = parseAvailabilityQuery(await searchParams);
  const catalogue = await listPublicCatalogue();
  const availability =
    query.kind === 'valid'
      ? await getAvailability({
          serviceSlugs: query.services,
          fromDate: query.from,
          days: DAYS_SHOWN,
        })
      : null;
  const selected = new Set(query.kind === 'valid' ? query.services : []);
  const problem = problemText(query, availability);

  const requestSection = () => {
    if (query.kind !== 'valid' || availability?.status !== 'ok') return null;
    // Unset outside local development until the owner decides it (Q-020): requests would be refused.
    const hours = replyWindowHours();
    if (hours === null) {
      return (
        <>
          <h2 id="request-heading">{messages.book.closedHeading}</h2>
          <p className="notice">{messages.actionErrors.unavailable}</p>
        </>
      );
    }
    const bySlug = new Map(
      catalogue.flatMap((category) => category.services).map((service) => [service.slug, service]),
    );
    const services = query.services.flatMap((slug) => bySlug.get(slug) ?? []);
    return (
      <RequestForm
        // A different selection of services is a different form.
        key={query.services.join()}
        action={submitRequestAction}
        idempotencyKey={randomUUID()}
        view={toRequestFormView(availability, services, hours)}
      />
    );
  };

  return (
    <>
      <h1>{messages.book.heading}</h1>
      <p>{messages.book.intro}</p>

      {catalogue.length === 0 ? (
        <p>{messages.book.noServices}</p>
      ) : (
        <form method="get" action="/book#request">
          <fieldset id="services">
            <legend>
              <h2>{messages.book.servicesLegend}</h2>
            </legend>
            {catalogue.map((category) => (
              <div
                key={category.id}
                className="field-group"
                role="group"
                aria-labelledby={`pick-${category.slug}`}
              >
                <p id={`pick-${category.slug}`}>{category.name}</p>
                {category.services.map((service) => (
                  <label key={service.id} className="choice">
                    <input
                      type="checkbox"
                      name="service"
                      value={service.slug}
                      defaultChecked={selected.has(service.slug)}
                    />
                    <span>{service.name}</span>
                    <span className="muted">
                      {formatDuration(service.durationMinutes)} · {priceLabel(service)}
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="from">{messages.book.fromLabel}</label>
            <input
              id="from"
              name="from"
              type="date"
              defaultValue={query.kind === 'valid' ? query.from : undefined}
            />
          </div>
          <button type="submit">{messages.book.submit}</button>
        </form>
      )}

      {/* Where the form's address points. Not focusable: a ring round the whole form says nothing, and the
          browser already continues tabbing from here. */}
      {query.kind !== 'empty' && (
        <div id="request" className="step">
          {problem ? (
            <>
              <h2 id="request-heading">{messages.book.problemHeading}</h2>
              <p className="notice">{problem}</p>
            </>
          ) : (
            requestSection()
          )}
        </div>
      )}
    </>
  );
}
