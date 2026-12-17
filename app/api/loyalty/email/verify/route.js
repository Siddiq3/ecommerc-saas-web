import { toRouteError } from '../../../../../lib/backend.js';
import { readJson } from '../../../../../lib/validate.js';
import { emailVerifySchema, loyaltyCall } from '../../../../../lib/loyalty.js';

/** Saves this browser's cards to the email, or brings that email's cards to this browser (the cookie may change). */
export async function POST(request) {
  try {
    const input = await readJson(request, emailVerifySchema);
    return Response.json({ success: true, data: await loyaltyCall('/email/verify', { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
