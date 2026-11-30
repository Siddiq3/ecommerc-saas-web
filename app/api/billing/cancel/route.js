import { cookies } from 'next/headers';
import { emptyBody } from '@storeflick/validation';
import { callBackend, toRouteError, SESSION_COOKIE } from '../../../../lib/backend.js';
import { readJson } from '../../../../lib/validate.js';

/**
 * Cancels the plan. A JSON body is required even though it is empty: every store is served on a storeflick.in
 * subdomain, which the SameSite cookie treats as the same site, and only the JSON content type (which another
 * origin cannot send without this site's CORS approval) keeps a page there from cancelling an owner's plan.
 */
export async function POST(request) {
  try {
    await readJson(request, emptyBody);
    const jar = await cookies();
    const sessionToken = jar.get(SESSION_COOKIE)?.value;
    if (!sessionToken) {
      return Response.json(
        { success: false, error: { code: 'UNAUTHENTICATED', message: 'Your billing session has ended.' } },
        { status: 401 },
      );
    }

    return Response.json({ success: true, data: await callBackend('/billing/cancel', { method: 'POST', sessionToken }) });
  } catch (error) {
    return toRouteError(error);
  }
}
