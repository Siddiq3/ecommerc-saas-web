import { referralCode } from '@storeflick/validation';
import { callBackend, toRouteError, clientIpFromRequest } from '../../../../../lib/backend.js';

/** Public: checks a partner code for the billing page. */
export async function GET(request, { params }) {
  try {
    const parsed = referralCode.safeParse((await params).code);
    if (!parsed.success) return Response.json({ success: true, data: { valid: false } });
    const data = await callBackend(`/partners/codes/${parsed.data}`, { clientIp: clientIpFromRequest(request) });
    return Response.json({ success: true, data });
  } catch (error) {
    return toRouteError(error);
  }
}
