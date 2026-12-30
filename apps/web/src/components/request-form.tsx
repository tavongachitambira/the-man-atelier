'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, type Ref } from 'react';
import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, PHONE_MAX_LENGTH } from '@repo/validators/limits';
import { messages } from '@/i18n/messages';
import {
  timeField,
  type FormError,
  type SubmitAction,
  type RequestFieldId,
} from '@/lib/request-form';
import type { RequestFormView } from '@/lib/request-view';
import { TextField, TimeSelect } from './form-fields';

const text = messages.request;

// The server's own rules, fetched only when a guest first leaves a field: zod is the largest thing this form
// uses, and the page must not wait for it (NFR-PERF-002).
const checkWith =
  (field: 'name' | 'email' | 'phone') =>
  async (value: string): Promise<string | null> => {
    const { appointmentRequestSchema } = await import('@repo/validators');
    const result = appointmentRequestSchema.shape[field].safeParse(value);
    return result.success ? null : (result.error.issues[0]?.message ?? null);
  };
const checkName = checkWith('name');
const checkEmail = checkWith('email');
const checkPhone = checkWith('phone');

function ErrorSummary({
  errors,
  startAgain,
  ref,
}: {
  errors: readonly FormError[];
  startAgain: boolean;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} className="error-summary" role="alert" tabIndex={-1}>
      <h2>{messages.book.problemHeading}</h2>
      <ul>
        {errors.map((error) => (
          <li key={`${error.field}:${error.message}`}>
            {error.field ? <a href={`#${error.field}`}>{error.message}</a> : error.message}
          </li>
        ))}
      </ul>
      {startAgain ? (
        <p>
          <Link href="/book">{text.startAgain}</Link>
        </p>
      ) : null}
    </div>
  );
}

function Review({ review }: { review: RequestFormView['review'] }) {
  const labels = text.review;
  return (
    <section className="step" aria-labelledby="review-heading">
      <h2 id="review-heading">{text.reviewHeading}</h2>
      <dl className="facts">
        <div>
          <dt>{labels.services}</dt>
          <dd>
            <ul className="plain-list">
              {review.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>{labels.duration}</dt>
          <dd>{review.duration}</dd>
        </div>
        <div>
          <dt>{labels.estimate}</dt>
          <dd>{review.estimate}</dd>
        </div>
        {review.priceFactors.length > 0 ? (
          <div>
            <dt>{labels.factors}</dt>
            <dd>{review.priceFactors.join('; ')}</dd>
          </div>
        ) : null}
        <div>
          <dt>{labels.reply}</dt>
          <dd>{review.replyWindow}</dd>
        </div>
        <div>
          <dt>{labels.cancellation}</dt>
          <dd>{labels.cancellationUndecided}</dd>
        </div>
      </dl>
      <p className="notice">{text.notBooked}</p>
    </section>
  );
}

interface RequestFormProps {
  readonly action: SubmitAction;
  /** Made once per rendered page; a refused form keeps the one it was sent with. */
  readonly idempotencyKey: string;
  readonly view: RequestFormView;
}

/**
 * Times, details and a last look, sent as one ordinary POST. Without JavaScript the browser posts it and the
 * page comes back with the answer; with it, the same answer arrives in place.
 */
export function RequestForm({ action, idempotencyKey, view }: RequestFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const summary = useRef<HTMLDivElement>(null);
  // Each refusal moves focus to the summary, so it is seen and read out.
  useEffect(() => summary.current?.focus(), [state]);

  const errorFor = (field: RequestFieldId) =>
    state?.errors.find((error) => error.field === field)?.message;
  const errors = state ? (
    <ErrorSummary ref={summary} errors={state.errors} startAgain={state.startAgain} />
  ) : null;

  const times = (
    <>
      <p className="muted">{view.zoneNote}</p>
      <p className="muted">{view.rangeNote}</p>
    </>
  );

  if (view.days.length === 0) {
    return (
      <>
        {errors}
        <h2 id="request-heading">{text.timesHeading}</h2>
        {times}
        <p>{text.noTimes}</p>
      </>
    );
  }

  return (
    // The server says what is wrong, for every field at once, the same with and without JavaScript.
    <form action={formAction} noValidate>
      {view.serviceSlugs.map((slug) => (
        <input key={slug} type="hidden" name="service" value={slug} />
      ))}
      <input
        type="hidden"
        name="idempotencyKey"
        value={state?.values.idempotencyKey || idempotencyKey}
      />
      {/* A new answer rebuilds the fields from what was sent, so nothing typed is lost. */}
      <div key={state?.attempt ?? 0}>
        {errors}

        <section className="step" aria-labelledby="request-heading">
          <h2 id="request-heading">{text.timesHeading}</h2>
          {times}
          {[0, 1, 2].map((position) => (
            <TimeSelect
              key={position}
              id={timeField(position)}
              label={position === 0 ? text.firstChoice : text.alternative(position)}
              emptyLabel={position === 0 ? text.chooseTime : text.noAlternative}
              required={position === 0}
              days={view.days}
              defaultValue={state?.values.starts[position] ?? ''}
              serverError={errorFor(timeField(position))}
            />
          ))}
          <p className="hint">{text.alternativesHint}</p>
        </section>

        <section className="step" aria-labelledby="details-heading">
          <h2 id="details-heading">{text.detailsHeading}</h2>
          <TextField
            name="name"
            label={text.name}
            hint={text.nameHint}
            autoComplete="name"
            maxLength={NAME_MAX_LENGTH}
            defaultValue={state?.values.name ?? ''}
            serverError={errorFor('name')}
            check={checkName}
          />
          <TextField
            name="email"
            type="email"
            label={text.email}
            hint={text.emailHint}
            autoComplete="email"
            inputMode="email"
            maxLength={EMAIL_MAX_LENGTH}
            defaultValue={state?.values.email ?? ''}
            serverError={errorFor('email')}
            check={checkEmail}
          />
          <TextField
            name="phone"
            type="tel"
            label={text.phone}
            hint={text.phoneHint}
            autoComplete="tel"
            inputMode="tel"
            maxLength={PHONE_MAX_LENGTH}
            defaultValue={state?.values.phone ?? ''}
            serverError={errorFor('phone')}
            check={checkPhone}
          />
        </section>
      </div>

      <Review review={view.review} />

      <button
        type="submit"
        className="primary"
        disabled={pending}
        // Pressing must not blur the field being left: its on-blur message would push this button away from
        // the pointer before the press ended, and the tap would be lost.
        onMouseDown={(event) => event.preventDefault()}
      >
        {pending ? <span className="spinner" aria-hidden="true" /> : null}
        {pending ? text.sending : text.send}
      </button>
    </form>
  );
}
