import 'server-only';
import { cookies, headers } from 'next/headers';
import { z } from 'zod';
import QRCode from 'qrcode';
import { callBackend, clientIpFromRequest } from './backend.js';
import { siteUrl } from './site.js';
import { LANG_COOKIE, pickLang } from './loyaltyText.js';

/**
 * Punch cards on storeflick.in (docs/PRD/LOYALTY_PUNCH_CARDS.md).
 *
 * The browser is known by a random device secret in an httpOnly cookie. The API keeps only its hash; this server
 * passes the secret along in X-Loyalty-Device and sets the cookie whenever the API hands back a new one (a first
 * punch, or cards recovered by email).
 */
const COOKIE = 'sf_loyalty';
const MAX_AGE = 2 * 365 * 24 * 60 * 60;

const secretShape = /^[A-Za-z0-9_-]{43}$/;
export const punchToken = z.string().regex(secretShape);
export const cardId = z.string().regex(/^[0-9A-HJKMNP-TV-Z]{26}$/);
export const shopSlug = z.string().regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/);
// Name and mobile are checked fully by the API; this only bounds what is relayed.
export const punchSchema = z.object({
  token: punchToken,
  name: z.string().max(80).optional(),
  phone: z.string().max(17).optional(),
}).strict();
export const emailRequestSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254) }).strict();
export const emailVerifySchema = emailRequestSchema.extend({ code: z.string().trim().regex(/^\d{6}$/) }).strict();

export const readDevice = async () => {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && secretShape.test(value) ? value : null;
};

export const saveDevice = async (secret) => {
  if (!secret || !secretShape.test(secret)) return;
  (await cookies()).set(COOKIE, secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
};

export const clearDevice = async () => (await cookies()).delete(COOKIE);

/** The customer's language: their pick on the page, else Telugu or Hindi if the browser asks for it first, else English. */
export const readLang = async () => {
  const picked = (await cookies()).get(LANG_COOKIE)?.value;
  if (picked) return pickLang(picked);
  const accept = (await headers()).get('accept-language') ?? '';
  return pickLang(accept.split(',')[0]?.trim().slice(0, 2).toLowerCase());
};

/** A backend call as this browser. A new device secret in the answer is stored and never passed on to the page. */
export const loyaltyCall = async (path, init = {}) => {
  const device = await readDevice();
  const data = await callBackend(`/public/loyalty${path}`, {
    ...init,
    // The API believes this only behind Cloudflare with its edge secret (backend context.js); until then its
    // public loyalty limits are platform-wide ceilings, set with that in mind.
    clientIp: clientIpFromRequest({ headers: await headers() }),
    headers: device ? { 'X-Loyalty-Device': device } : undefined,
  });
  if (data?.deviceSecret) {
    await saveDevice(data.deviceSecret);
    const { deviceSecret, ...rest } = data;
    return rest;
  }
  return data;
};

/** The redeem QR: the card's own address, which staff scan in the app. Opening it elsewhere shows nothing. */
export const redeemQrSvg = (id) =>
  QRCode.toString(`${siteUrl().replace(/\/+$/, '')}/c/${id}`, {
    type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#101014', light: '#ffffff' },
  });
