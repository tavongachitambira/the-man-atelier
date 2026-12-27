'use server';

import { headers } from 'next/headers';
import { toActionResult, type ActionResult } from '@/lib/action-result';
import { formatInstant } from '@/lib/instant';
import { submitInputFromFormData } from '@/lib/submit-form';
import { createGuestDeps, handleSubmitRequest } from '@/modules/booking';
import { clientIpFrom } from '@/modules/platform';
import { getBusinessTimeZone } from '@/modules/scheduling';

export interface SubmittedView {
  readonly reference: string;
  /** When the owner will have replied by. */
  readonly replyBy: string;
  /** The manage link; null when a repeated submission is no longer waiting. */
  readonly managePath: string | null;
}

export type SubmitActionState = ActionResult<SubmittedView> | null;

/** The request form posts here (the form itself arrives with part 4 of this slice). */
export async function submitRequestAction(
  _previous: SubmitActionState,
  formData: FormData,
): Promise<SubmitActionState> {
  const deps = createGuestDeps();
  const outcome = await handleSubmitRequest(
    submitInputFromFormData(formData),
    { ip: clientIpFrom(await headers()) },
    deps,
  );
  const timeZone = await getBusinessTimeZone({ db: deps.db });
  return toActionResult(outcome, (data) => ({
    reference: data.request.publicRef,
    replyBy: formatInstant(data.request.replyByMs, timeZone),
    managePath: data.manageToken === null ? null : `/manage/${data.manageToken}`,
  }));
}
