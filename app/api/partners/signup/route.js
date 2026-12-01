import { partnerSignupSchema } from '@storeflick/validation';
import { callBackend, toRouteError, clientIpFromRequest } from '../../../../lib/backend.js';
import { readJson } from '../../../../lib/validate.js';
import { savePartnerSession } from '../../../../lib/partner.js';

export async function POST(request) {
  try {
    const input = await readJson(request, partnerSignupSchema);
    const data = await callBackend('/partners/signup', { method: 'POST', body: input, clientIp: clientIpFromRequest(request) });
    await savePartnerSession(data.session);
    return Response.json({ success: true, data: { partner: data.partner } });
  } catch (error) {
    return toRouteError(error);
  }
}
