import { toRouteError } from '../../../../lib/backend.js';
import { clearDevice, loyaltyCall } from '../../../../lib/loyalty.js';

/** Forget me: the email and this browser are unlinked, and the cookie goes. */
export async function DELETE() {
  try {
    await loyaltyCall('/me', { method: 'DELETE' });
    await clearDevice();
    return Response.json({ success: true, data: { deleted: true } });
  } catch (error) {
    return toRouteError(error);
  }
}
