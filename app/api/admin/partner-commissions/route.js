import { adminCommissionListQuery } from '@storeflick/validation';
import { toRouteError } from '../../../../lib/backend.js';
import { readQuery, RequestError } from '../../../../lib/validate.js';
import { adminCall } from '../../../../lib/admin.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const query = readQuery(new URL(request.url).searchParams, adminCommissionListQuery);
    if (!query) throw new RequestError('Unknown status');
    return Response.json({ success: true, data: await adminCall(`/admin/partner-commissions?status=${query.status}`) });
  } catch (error) {
    return toRouteError(error);
  }
}
