import { partnerProfileUpdateSchema } from '@storeflick/validation';
import { toRouteError } from '../../../../lib/backend.js';
import { readJson } from '../../../../lib/validate.js';
import { partnerCall } from '../../../../lib/partner.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return Response.json({ success: true, data: await partnerCall('/partners/me') });
  } catch (error) {
    return toRouteError(error);
  }
}

export async function PATCH(request) {
  try {
    const input = await readJson(request, partnerProfileUpdateSchema);
    return Response.json({ success: true, data: await partnerCall('/partners/me', { method: 'PATCH', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
