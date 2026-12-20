import { toRouteError } from '../../../../lib/backend.js';
import { readJson } from '../../../../lib/validate.js';
import { loyaltyCall, punchSchema } from '../../../../lib/loyalty.js';

/** The punch itself. A POST from the /p page's script, so a link preview fetching the page never spends the code. */
export async function POST(request) {
  try {
    // Name and mobile ride along on a first punch; the API checks them and asks for them when it needs them.
    const { token, name, phone } = await readJson(request, punchSchema);
    return Response.json({ success: true, data: await loyaltyCall('/punch', { method: 'POST', body: { token, name, phone } }) });
  } catch (error) {
    return toRouteError(error);
  }
}
