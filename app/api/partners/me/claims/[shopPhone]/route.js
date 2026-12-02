import { mobile, partnerClaimUpdateSchema } from '@storeflick/validation';
import { toRouteError } from '../../../../../../lib/backend.js';
import { readJson, RequestError } from '../../../../../../lib/validate.js';
import { partnerCall } from '../../../../../../lib/partner.js';

/** A partner updating follow-up (stage, note, call-back day) on a shop they added. */
export async function PATCH(request, { params }) {
  try {
    const phone = mobile.safeParse((await params).shopPhone);
    if (!phone.success) throw new RequestError('Invalid shop');
    const input = await readJson(request, partnerClaimUpdateSchema);
    return Response.json({
      success: true,
      data: await partnerCall(`/partners/me/claims/${phone.data}`, { method: 'PATCH', body: input }),
    });
  } catch (error) {
    return toRouteError(error);
  }
}
