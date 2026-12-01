import { adminCommissionPaidSchema, objectId } from '@storeflick/validation';
import { toRouteError } from '../../../../../../lib/backend.js';
import { readJson, RequestError } from '../../../../../../lib/validate.js';
import { adminCall } from '../../../../../../lib/admin.js';

export async function POST(request, { params }) {
  try {
    const id = objectId.safeParse((await params).businessId);
    if (!id.success) throw new RequestError('Invalid store');
    const input = await readJson(request, adminCommissionPaidSchema);
    return Response.json({ success: true, data: await adminCall(`/admin/partner-commissions/${id.data}/paid`, { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
