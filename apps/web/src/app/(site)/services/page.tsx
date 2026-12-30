import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { priceLabel } from '@/components/price-label';
import { formatDuration } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { bookHref } from '@/lib/availability-query';
import { listPublicCatalogue } from '@/modules/catalog-services';

export const metadata: Metadata = { title: messages.services.heading };

export default async function ServicesPage() {
  // The list comes from the database, so render per request: never at build time, when there is no database.
  await connection();
  const catalogue = await listPublicCatalogue();

  return (
    <>
      <h1>{messages.services.heading}</h1>
      {catalogue.length === 0 ? (
        <p>{messages.services.empty}</p>
      ) : (
        catalogue.map((category) => (
          <section
            key={category.id}
            className="group"
            aria-labelledby={`category-${category.slug}`}
          >
            <h2 id={`category-${category.slug}`}>{category.name}</h2>
            <ul className="card-list">
              {category.services.map((service) => (
                <li key={service.id} className="card">
                  <h3>{service.name}</h3>
                  <p>{service.summary}</p>
                  <dl className="facts">
                    <div>
                      <dt>{messages.services.price}</dt>
                      <dd>{priceLabel(service)}</dd>
                    </div>
                    <div>
                      <dt>{messages.services.duration}</dt>
                      <dd>{formatDuration(service.durationMinutes)}</dd>
                    </div>
                  </dl>
                  {service.priceFactors.length > 0 && (
                    <div>
                      <p className="muted">{messages.services.priceFactors}</p>
                      <ul className="plain-list">
                        {service.priceFactors.map((factor) => (
                          <li key={factor}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p>
                    <Link
                      href={bookHref([service.slug])}
                      aria-label={messages.services.checkTimesFor(service.name)}
                    >
                      {messages.services.checkTimes}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
