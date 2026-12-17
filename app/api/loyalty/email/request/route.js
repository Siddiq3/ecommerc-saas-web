import { toRouteError } from '../../../../../lib/backend.js';
import { readJson } from '../../../../../lib/validate.js';
import { emailRequestSchema, loyaltyCall } from '../../../../../lib/loyalty.js';

export async function POST(request) {
  try {
    const input = await readJson(request, emailRequestSchema);
    return Response.json({ success: true, data: await loyaltyCall('/email/request-otp', { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
