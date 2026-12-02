import 'server-only';
import { cookies } from 'next/headers';
import { BackendError, callBackend } from './backend.js';

/**
 * Partner session for /partners. The API's partner token (7 days) lives in an httpOnly
 * cookie on this site and never reaches browser JavaScript, the same way the admin and
 * billing sessions do. It is a different cookie and a different token audience from
 * those, so a partner session can never act as a shop owner or the reverse.
 */
const COOKIE = 'sk_partner';
const MAX_AGE = 7 * 24 * 60 * 60;

export const savePartnerSession = async (session) => {
  (await cookies()).set(COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
};

export const clearPartnerSession = async () => (await cookies()).delete(COOKIE);

export const hasPartnerSession = async () => Boolean((await cookies()).get(COOKIE)?.value);

export const partnerCall = async (path, init = {}) => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) throw new BackendError('UNAUTHENTICATED', 'Please sign in.', 401);
  try {
    return await callBackend(path, { ...init, sessionToken: token });
  } catch (error) {
    if (error instanceof BackendError && error.status === 401) await clearPartnerSession();
    throw error;
  }
};
