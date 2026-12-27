'use client';

import { useActionState, useEffect, useRef } from 'react';
import { messages } from '@/i18n/messages';
import type { ManageView } from '@/lib/manage-view';
import { openRequestAction, type OpenRequestState } from './actions';

/** The request, once the guest has asked to see it. Focus moves to it so the change is announced. */
export function RequestDetails({ view }: { view: ManageView }) {
  const text = messages.manage;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section aria-labelledby="request-heading">
      <h2 id="request-heading" ref={heading} tabIndex={-1}>
        {text.reference} {view.reference}
      </h2>
      <dl>
        <dt>{text.status}</dt>
        <dd>{view.status}</dd>
        <dt>{text.sent}</dt>
        <dd>{view.sent}</dd>
        {view.replyBy ? (
          <>
            <dt>{text.replyBy}</dt>
            <dd>{view.replyBy}</dd>
          </>
        ) : null}
      </dl>

      <h3>{text.times}</h3>
      <dl>
        {view.times.map((time) => (
          <div key={time.label}>
            <dt>{time.label}</dt>
            <dd>{time.when}</dd>
          </div>
        ))}
      </dl>

      <h3>{text.services}</h3>
      <ul>
        {view.services.map((service) => (
          <li key={service.name}>
            {service.name}, {service.duration}, {service.price}
          </li>
        ))}
      </ul>
      <p>
        {text.estimate}: {view.estimate}
      </p>
      <p>{view.zone}</p>
    </section>
  );
}

export function OpenRequest({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<OpenRequestState, FormData>(
    openRequestAction,
    null,
  );
  if (state?.ok) return <RequestDetails view={state.data} />;

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      {state ? <p role="alert">{state.message}</p> : <p>{messages.manage.intro}</p>}
      <button type="submit" disabled={pending}>
        {pending ? messages.manage.opening : messages.manage.open}
      </button>
    </form>
  );
}
