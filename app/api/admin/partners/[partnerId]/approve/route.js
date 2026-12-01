import { adminPartnerApproveSchema, objectId } from '@storeflick/validation';
import { toRouteError } from '../../../../../../lib/backend.js';
import { readJson, RequestError } from '../../../../../../lib/validate.js';
import { adminCall } from '../../../../../../lib/admin.js';

export async function POST(request, { params }) {
  try {
    const id = objectId.safeParse((await params).partnerId);
    if (!id.success) throw new RequestError('Invalid partner');
    const input = await readJson(request, adminPartnerApproveSchema);
    return Response.json({ success: true, data: await adminCall(`/admin/partners/${id.data}/approve`, { method: 'POST', body: input }) });
  } catch (error) {
    return toRouteError(error);
  }
}
