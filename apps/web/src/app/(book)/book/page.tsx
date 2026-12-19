import type { Metadata } from 'next';
import { connection } from 'next/server';
import { AvailabilityResults } from '@/components/availability-results';
import { priceLabel } from '@/components/price-label';
import { formatDuration } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { parseAvailabilityQuery, type RawSearchParams } from '@/lib/availability-query';
import { listPublicCatalogue } from '@/modules/catalog-services';
import { getAvailability, type AvailabilityResult } from '@/modules/scheduling';

export const metadata: Metadata = { title: messages.book.heading };

/** Two weeks at a time; the use case adds "earlier" and "later" links. */
const DAYS_SHOWN = 14;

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

  return (
    <>
      <h1>{messages.book.heading}</h1>
      <p>{messages.book.intro}</p>

      {catalogue.length === 0 ? (
        <p>{messages.book.noServices}</p>
      ) : (
        <form method="get" action="/book#results">
          <fieldset>
            <legend>{messages.book.servicesLegend}</legend>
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

      {query.kind !== 'empty' && (
        <section id="results" className="results" tabIndex={-1} aria-labelledby="results-heading">
          {problem ? (
            <>
              <h2 id="results-heading">{messages.book.problemHeading}</h2>
              <p className="notice">{problem}</p>
            </>
          ) : availability?.status === 'ok' ? (
            <AvailabilityResults result={availability} />
          ) : null}
        </section>
      )}
    </>
  );
}
