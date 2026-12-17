import { toRouteError } from '../../../../lib/backend.js';
import { readJson } from '../../../../lib/validate.js';
import { loyaltyCall, punchSchema } from '../../../../lib/loyalty.js';

/** The punch itself. A POST from the /p page's script, so a link preview fetching the page never spends the code. */
export async function POST(request) {
  try {
    const { token } = await readJson(request, punchSchema);
    return Response.json({ success: true, data: await loyaltyCall('/punch', { method: 'POST', body: { token } }) });
  } catch (error) {
    return toRouteError(error);
  }
}
