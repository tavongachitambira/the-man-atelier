'use server';

import { refresh } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';
import {
  formatInstant,
  formatShortInstant,
  formatZoneName,
  localDateOfInstant,
} from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { failureMessage } from '@/lib/action-result';
import {
  CONFIRMATION_COOKIE,
  CONFIRMATION_MAX_AGE_SECONDS,
  CONFIRMATION_PATH,
  encodeConfirmation,
  type Confirmation,
} from '@/lib/confirmation';
import {
  chosenPositions,
  inPageOrder,
  nearestStarts,
  timeField,
  validationErrors,
  type FormError,
  type RequestFormValues,
  type SubmitActionState,
} from '@/lib/request-form';
import { requestFormValues, submitInputFromFormData } from '@/lib/submit-form';
import {
  createGuestDeps,
  estimateText,
  handleSubmitRequest,
  type GuestDeps,
  type GuestFailure,
  type SubmitData,
} from '@/modules/booking';
import { findBookableServices } from '@/modules/catalog-services';
import { clientIpFrom, getServerEnv, log } from '@/modules/platform';
import { getAvailability, getBusinessTimeZone } from '@/modules/scheduling';

/**
 * The request form posts here. A refusal comes back with what was typed and a message beside each problem;
 * a success redirects to the confirmation page, which reads what to show from a short-lived cookie. Works
 * without JavaScript: the browser posts the form and the page is rendered again with this state.
 */
export async function submitRequestAction(
  previous: SubmitActionState,
  formData: FormData,
): Promise<SubmitActionState> {
  const values = requestFormValues(formData);
  const attempt = (previous?.attempt ?? 0) + 1;
  const serviceSlugs = formData.getAll('service').filter((slug) => typeof slug === 'string');
  let confirmation: Confirmation;

  try {
    const deps = createGuestDeps();
    const outcome = await handleSubmitRequest(
      submitInputFromFormData(formData),
      { ip: clientIpFrom(await headers()) },
      deps,
    );
    if (!outcome.ok) {
      return { ...(await refusal(outcome, values, serviceSlugs, deps)), attempt };
    }
    confirmation = await confirmationFor(outcome.data, serviceSlugs, deps);
  } catch (error) {
    unstable_rethrow(error);
    // Retrying is safe: the form keeps its idempotency key, so a request that was stored is not stored twice.
    log('error', 'booking.submit_failed', {
      errorName: error instanceof Error ? error.name : 'unknown',
    });
    return {
      code: 'UNEXPECTED',
      errors: [{ field: null, message: messages.actionErrors.unexpected }],
      values,
      attempt,
      startAgain: false,
    };
  }

  (await cookies()).set(CONFIRMATION_COOKIE, encodeConfirmation(confirmation), {
    path: CONFIRMATION_PATH,
    maxAge: CONFIRMATION_MAX_AGE_SECONDS,
    httpOnly: true,
    sameSite: 'strict',
    secure: getServerEnv().APP_ENV !== 'local',
  });
  redirect(CONFIRMATION_PATH);
}

async function confirmationFor(
  data: SubmitData,
  serviceSlugs: readonly string[],
  deps: GuestDeps,
): Promise<Confirmation> {
  const timeZone = await getBusinessTimeZone({ db: deps.db });
  const lookup = await findBookableServices(serviceSlugs, { db: deps.db });
  const bySlug = new Map(
    lookup.ok ? lookup.services.map((service) => [service.slug, service.name] as const) : [],
  );
  const { request, manageToken } = data;
  return {
    reference: request.publicRef,
    replyBy: formatInstant(request.replyByMs, timeZone),
    managePath: manageToken === null ? null : `/manage/${manageToken}`,
    // In the order chosen. A service withdrawn in the moment since is left out of this summary only.
    services: serviceSlugs.flatMap((slug) => bySlug.get(slug) ?? []),
    times: request.preferredStartsMs.map((startMs) => formatShortInstant(startMs, timeZone)),
    estimate: estimateText(request.estimate),
    zone: messages.request.zone(formatZoneName(timeZone, request.replyByMs)),
  };
}

type Refusal = Omit<Exclude<SubmitActionState, null>, 'attempt'>;

async function refusal(
  failure: GuestFailure,
  values: RequestFormValues,
  serviceSlugs: readonly string[],
  deps: GuestDeps,
): Promise<Refusal> {
  const base = { code: failure.code, values, startAgain: false };

  if (failure.code === 'VALIDATION') {
    return {
      ...base,
      errors: validationErrors(failure.fieldErrors, values),
      startAgain: failure.fieldErrors.some((issue) => issue.field === 'idempotencyKey'),
    };
  }
  if (failure.code === 'UNPROCESSABLE' && failure.reason === 'slot-unavailable') {
    const gone = failure.unavailableIndexes.flatMap(
      (index) => chosenPositions(values.starts)[index] ?? [],
    );
    const errors = await goneTimeErrors(gone, values, serviceSlugs, deps);
    // The list of times on screen is out of date: fetch it again.
    refresh();
    const [first, second, third] = values.starts.map((start, position) =>
      gone.includes(position) ? '' : start,
    );
    return {
      ...base,
      errors,
      values: { ...values, starts: [first ?? '', second ?? '', third ?? ''] },
    };
  }

  const message = failureMessage(failure);
  const onServices = failure.code === 'UNPROCESSABLE' && failure.reason === 'services-unavailable';
  return {
    ...base,
    errors: [{ field: onServices ? 'services' : null, message }],
    startAgain: failure.code === 'UNPROCESSABLE' && failure.reason === 'idempotency-conflict',
  };
}

const MS_PER_DAY = 86_400_000;

/** Which time has gone, and the closest ones still offered (UC-01 A1). Never why (BR-BKG-012). */
async function goneTimeErrors(
  gone: readonly number[],
  values: RequestFormValues,
  serviceSlugs: readonly string[],
  deps: GuestDeps,
): Promise<FormError[]> {
  const timeZone = await getBusinessTimeZone({ db: deps.db });
  const chosen = values.starts.filter((start) => start !== '').map(Number);
  const errors = await Promise.all(
    gone.map(async (position): Promise<FormError> => {
      const taken = Number(values.starts[position]);
      const availability = await getAvailability(
        {
          serviceSlugs,
          fromDate: localDateOfInstant(taken - MS_PER_DAY, timeZone),
          days: 3,
        },
        { db: deps.db, now: deps.now },
      );
      const offered =
        availability.status === 'ok'
          ? availability.days.flatMap((day) => day.starts.map((start) => start.startMs))
          : [];
      const nearby = nearestStarts(offered, taken, chosen).map((start) =>
        formatShortInstant(start, timeZone),
      );
      const sentence = messages.request.timeGone(formatShortInstant(taken, timeZone));
      return {
        field: timeField(position),
        message:
          nearby.length > 0
            ? `${sentence} ${messages.request.nearby(nearby.join('; '))}`
            : sentence,
      };
    }),
  );
  return inPageOrder(errors);
}
