import { partnerClaimSchema } from '@storeflick/validation';
import { toRouteError } from '../../../../../lib/backend.js';
import { readJson } from '../../../../../lib/validate.js';
import { partnerCall } from '../../../../../lib/partner.js';

export async function POST(request) {
  try {
    const input = await readJson(request, partnerClaimSchema);
    return Response.json({ success: true, data: await partnerCall('/partners/me/claims', { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
