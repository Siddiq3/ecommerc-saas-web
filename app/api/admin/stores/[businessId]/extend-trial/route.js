import { adminExtendTrialSchema, objectId } from '@storeflick/validation';
import { toRouteError } from '../../../../../../lib/backend.js';
import { readJson, RequestError } from '../../../../../../lib/validate.js';
import { adminCall } from '../../../../../../lib/admin.js';

export async function POST(request, { params }) {
  try {
    const id = objectId.safeParse((await params).businessId);
    if (!id.success) throw new RequestError('Invalid store');
    const input = await readJson(request, adminExtendTrialSchema);
    return Response.json({ success: true, data: await adminCall(`/admin/stores/${id.data}/extend-trial`, { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
