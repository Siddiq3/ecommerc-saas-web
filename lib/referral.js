/**
 * The partner referral code from a `?ref=CODE` link, remembered in this browser for 30
 * days so it is still there when the shop owner later opens billing to subscribe.
 * Browser-only, best effort: storage can be missing or blocked, and then it is simply gone.
 */
const KEY = 'sf_ref';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CODE = /^[A-Z0-9]{4,12}$/;

export const normaliseRef = (value) => String(value ?? '').trim().toUpperCase();

export const saveRef = (value) => {
  const code = normaliseRef(value);
  if (!CODE.test(code)) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {
    // Storage blocked (private mode, settings): nothing to do.
  }
};

export const readRef = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    if (!saved || !CODE.test(saved.code) || Date.now() - saved.at > TTL_MS) return '';
    return saved.code;
  } catch {
    return '';
  }
};
