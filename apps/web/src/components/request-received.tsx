import Link from 'next/link';
import { messages } from '@/i18n/messages';
import type { Confirmation } from '@/lib/confirmation';

const text = messages.received;

/**
 * The end of the flow: what happened, what happens next and the way back to the request (peak-end-rule). With
 * nothing to show (an old or direct visit) it says so and points to the e-mail.
 */
export function RequestReceived({ confirmation }: { confirmation: Confirmation | null }) {
  if (!confirmation) {
    return (
      <>
        <h1>{text.missingHeading}</h1>
        <p>{text.missingBody}</p>
        <p>
          <Link href="/book">{text.again}</Link>
        </p>
      </>
    );
  }

  const { reference, replyBy, managePath, services, times, estimate, zone } = confirmation;
  return (
    <>
      <h1>{text.heading}</h1>
      <p>{text.thanks}</p>
      <p className="reference">
        <span>{text.reference}</span> <strong>{reference}</strong>
      </p>

      <section className="step" aria-labelledby="next-heading">
        <h2 id="next-heading">{text.nextHeading}</h2>
        <p className="notice">{text.replyBy(replyBy)}</p>
        <p>{text.email}</p>
        {managePath ? (
          <p>
            {/* A plain link: the manage page is private and is never prefetched. */}
            <a href={managePath}>{text.open}</a>
          </p>
        ) : null}
      </section>

      <section className="step" aria-labelledby="times-heading">
        <h2 id="times-heading">{text.times}</h2>
        <ol className="plain-list">
          {times.map((time) => (
            <li key={time}>{time}</li>
          ))}
        </ol>
        <p className="muted">{zone}</p>
      </section>

      <section className="step" aria-labelledby="services-heading">
        <h2 id="services-heading">{text.services}</h2>
        <ul className="plain-list">
          {services.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>
        <p>
          {text.estimate}: {estimate}
        </p>
      </section>

      <p className="step">
        <Link href="/">{text.home}</Link>
      </p>
    </>
  );
}
