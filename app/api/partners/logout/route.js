import { clearPartnerSession } from '../../../../lib/partner.js';

export async function POST() {
  await clearPartnerSession();
  return Response.json({ success: true, data: {} });
}
