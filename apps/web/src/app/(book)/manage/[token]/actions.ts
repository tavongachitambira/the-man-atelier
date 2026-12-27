'use server';

import { headers } from 'next/headers';
import { toActionResult, type ActionResult } from '@/lib/action-result';
import { toManageView, type ManageView } from '@/lib/manage-view';
import { createGuestDeps, handleOpenManageLink } from '@/modules/booking';
import { clientIpFrom } from '@/modules/platform';
import { getBusinessTimeZone } from '@/modules/scheduling';

export type OpenRequestState = ActionResult<ManageView> | null;

/** The POST behind a manage link (SEC-004): a GET of the page reads nothing and changes nothing. */
export async function openRequestAction(
  _previous: OpenRequestState,
  formData: FormData,
): Promise<OpenRequestState> {
  const deps = createGuestDeps();
  const outcome = await handleOpenManageLink(
    formData.get('token'),
    { ip: clientIpFrom(await headers()) },
    deps,
  );
  const timeZone = await getBusinessTimeZone({ db: deps.db });
  return toActionResult(outcome, (data) => toManageView(data.appointment, timeZone));
}
