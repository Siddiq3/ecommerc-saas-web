'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LANG_COOKIE, LANG_NAMES, LANGS, timeIn, tr } from '../../lib/loyaltyText.js';

/** The interactive bits of the punch-card pages. They talk only to this site's /api/loyalty routes. */

const post = async (path, body, method = 'POST') => {
  const res = await fetch(`/api/loyalty${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const error = new Error(json.error?.message ?? 'Something went wrong. Please try again.');
    error.code = json.error?.code;
    error.details = json.error?.details;
    throw error;
  }
  return json.data;
};

/** English, Telugu or Hindi for the punch-card pages. Kept in a plain cookie the server reads on the next render. */
export function LanguagePicker({ lang }) {
  const router = useRouter();
  const choose = (e) => {
    document.cookie = `${LANG_COOKIE}=${e.target.value}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  return (
    <select value={lang} onChange={choose} aria-label={tr(lang, 'Language')} className="rounded-lg border border-line bg-surface px-2 py-1 text-sm text-ink-700">
      {LANGS.map((code) => <option key={code} value={code}>{LANG_NAMES[code]}</option>)}
    </select>
  );
}

/**
 * Collects the punch as soon as the page opens. The punch is a POST from here rather than part of loading the page,
 * so a link preview or a prefetch never spends the code. A ref keeps React's development double-run from posting
 * twice.
 */
export function PunchClaim({ token, lang = 'en' }) {
  const router = useRouter();
  const sent = useRef(false);
  const [error, setError] = useState(null);
  // A new customer (or one from before names were asked) gets a form; the code stays unused until they send it.
  const [asking, setAsking] = useState(false);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const claim = useCallback(async (details) => {
    try {
      const data = await post('/punch', { token, ...details });
      router.replace(`/c/${data.cardId}?new=1`);
    } catch (e) {
      if (e.code === 'LOYALTY_DETAILS_REQUIRED') return setAsking(true);
      if (e.code === 'VALIDATION_ERROR') return setFormError(tr(lang, e.details?.[0]?.message ?? e.message));
      setAsking(false);
      setError(e.code === 'LOYALTY_COOLDOWN' && e.details?.nextPunchAt
        ? tr(lang, 'You already got a punch here recently. Your next one can be from {time}.', { time: timeIn(e.details.nextPunchAt, lang) })
        : tr(lang, e.message));
    }
    return undefined;
  }, [token, router, lang]);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    claim({});
  }, [claim]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    await claim({ name: name.trim(), phone: phone.trim() });
    setBusy(false);
  };

  if (asking && !error) {
    return (
      <form onSubmit={submit}>
        <p className="font-display text-2xl font-bold tracking-tight text-ink-900">{tr(lang, 'Get your punch card')}</p>
        <p className="mt-2 text-ink-700">{tr(lang, 'Tell the shop who you are. You only do this once.')}</p>
        <label className="mt-5 block text-sm font-semibold text-ink-900" htmlFor="punch-name">{tr(lang, 'Your name')}</label>
        <input
          id="punch-name" required autoComplete="name" minLength={2} maxLength={80}
          className="field mt-1 w-full" value={name} onChange={(e) => setName(e.target.value)}
        />
        <label className="mt-4 block text-sm font-semibold text-ink-900" htmlFor="punch-phone">{tr(lang, 'Mobile number')}</label>
        <input
          id="punch-phone" required type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={17} placeholder="98765 43210"
          className="field mt-1 w-full" value={phone} onChange={(e) => setPhone(e.target.value)}
        />
        {formError ? <p className="mt-2 text-sm text-danger" role="alert">{formError}</p> : null}
        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>{busy ? tr(lang, 'Adding…') : tr(lang, 'Get my punch')}</button>
        <p className="mt-3 text-xs text-ink-600">{tr(lang, 'The shop sees your name and number.')} <a href="/legal/privacy" className="underline">{tr(lang, 'Privacy')}</a></p>
      </form>
    );
  }

  if (error) {
    return (
      <div>
        <p className="font-display text-2xl font-bold tracking-tight text-ink-900">{tr(lang, 'No punch this time')}</p>
        <p className="mt-2 text-ink-700">{error}</p>
        <a href="/cards" className="btn btn-secondary mt-6 inline-block">{tr(lang, 'See my cards')}</a>
      </div>
    );
  }
  return (
    <div role="status">
      <p className="mb-5 font-display text-2xl font-bold tracking-tight text-ink-900">{tr(lang, 'Adding your punch…')}</p>
      <div className="aspect-[1.6] animate-pulse rounded-[1.25rem] bg-tint-peach/60" aria-hidden="true" />
    </div>
  );
}

/**
 * Email + code. `mode` "save" puts this browser's cards on the email; "recover" brings the email's cards here.
 * The server does the same thing in both cases; only the words differ.
 */
export function SaveCards({ mode = 'save', prominent = false, lang = 'en' }) {
  const router = useRouter();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [skipped, setSkipped] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(tr(lang, e.message));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (e) => {
    e.preventDefault();
    run(async () => {
      await post('/email/request', { email });
      setStep('code');
    });
  };

  const verify = (e) => {
    e.preventDefault();
    run(async () => {
      await post('/email/verify', { email, code });
      setStep('done');
      router.refresh();
    });
  };

  if (step === 'done') {
    return <p className="rounded-2xl bg-tint-mint p-4 text-sm font-semibold text-ink-900">{tr(lang, 'Saved. Your cards are safe with {email}.', { email })}</p>;
  }
  if (skipped) {
    return (
      <p className="rounded-2xl bg-tint-butter p-4 text-sm text-ink-900">
        {tr(lang, 'Without an email, clearing this browser or changing phones loses your card. You can save it any time from')}{' '}
        <a href="/cards" className="font-semibold underline">{tr(lang, 'My cards')}</a>.
      </p>
    );
  }

  const title = tr(lang, mode === 'recover' ? 'Have cards on another phone?' : 'Save your card so you don’t lose it');
  const hint = tr(lang, mode === 'recover'
    ? 'Enter the email you saved them with and we’ll bring them here.'
    : 'Enter your email. We’ll send a code. No password, no spam.');

  return (
    <section className={`rounded-2xl border p-5 ${prominent ? 'border-accent-200 bg-accent-50' : 'border-line bg-surface'}`}>
      <h2 className="font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-600">{hint}</p>
      {step === 'email' ? (
        <form onSubmit={sendCode} className="mt-4 flex gap-2">
          <input
            type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com"
            className="field min-w-0 flex-1" value={email} onChange={(e) => setEmail(e.target.value)} aria-label={tr(lang, 'Email')}
          />
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? tr(lang, 'Sending…') : tr(lang, 'Send code')}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-4 flex gap-2">
          <input
            required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder={tr(lang, '6-digit code')}
            className="field min-w-0 flex-1 tracking-widest" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label={tr(lang, 'Code from the email')}
          />
          <button type="submit" className="btn btn-primary" disabled={busy || code.length !== 6}>{busy ? tr(lang, 'Checking…') : tr(lang, 'Verify')}</button>
        </form>
      )}
      {step === 'code' ? <p className="mt-2 text-xs text-ink-600">{tr(lang, 'Sent to {email}.', { email })} <button type="button" className="underline" onClick={() => setStep('email')}>{tr(lang, 'Change')}</button></p> : null}
      {error ? <p className="mt-2 text-sm text-danger" role="alert">{error}</p> : null}
      {mode === 'save' && prominent && step === 'email' ? (
        <button type="button" className="mt-3 text-sm text-ink-600 underline" onClick={() => setSkipped(true)}>{tr(lang, 'Later')}</button>
      ) : null}
    </section>
  );
}

const SPEECH_LOCALES = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };

/**
 * "Review us on Google": the customer types or speaks what they liked, then copies it and opens the shop's Google
 * review page to paste it and pick their stars (Google lets no site fill the review in). Speech uses the phone's own
 * recogniser (Google on Android Chrome), so there is no server and no cost; where the browser has none, the mic
 * simply does not show. Nothing here is tied to punches or rewards.
 */
export function ReviewHelper({ reviewUrl, lang = 'en' }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [copied, setCopied] = useState(false);
  const recogniser = useRef(null);

  useEffect(() => {
    setCanSpeak(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    return () => recogniser.current?.abort();
  }, []);

  const toggleMic = () => {
    if (listening) { recogniser.current?.stop(); return; }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new Recognition();
    r.lang = SPEECH_LOCALES[lang] ?? 'en-IN';
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => {
      const said = Array.from(e.results).map((res) => res[0].transcript).join(' ').trim();
      if (said) setText((t) => (t ? `${t.trim()} ${said}` : said));
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogniser.current = r;
    setListening(true);
    r.start();
  };

  const open = () => {
    const review = text.trim();
    if (review) {
      // Not awaited: the window has to open inside the tap, or the browser blocks it.
      window.navigator.clipboard?.writeText(review).then(() => setCopied(true), () => setCopied(false));
    }
    window.open(reviewUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-semibold text-ink-900">{tr(lang, 'Liked your visit? Review us on Google')}</h2>
      <p className="mt-1 text-sm text-ink-600">{tr(lang, 'Say or type what you liked. We copy it so you can paste it on Google.')}</p>
      <div className="mt-4 flex items-start gap-2">
        <textarea
          rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={tr(lang, 'The food was tasty and the staff were friendly…')}
          aria-label={tr(lang, 'Your review')} className="field min-w-0 flex-1 resize-y"
        />
        {canSpeak ? (
          <button
            type="button" onClick={toggleMic} aria-pressed={listening}
            aria-label={tr(lang, listening ? 'Stop listening' : 'Speak your review')}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${listening ? 'animate-pulse border-accent-600 bg-accent-600 text-white' : 'border-line text-ink-700'}`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
            </svg>
          </button>
        ) : null}
      </div>
      {listening ? <p className="mt-2 text-sm text-ink-600" role="status">{tr(lang, 'Listening… speak now')}</p> : null}
      <button type="button" onClick={open} className="btn btn-primary mt-4 w-full">
        {tr(lang, text.trim() ? 'Copy and open Google' : 'Open Google reviews')}
      </button>
      {copied ? <p className="mt-2 text-sm text-ink-600" role="status">{tr(lang, 'Copied. On Google, pick your stars and paste it.')}</p> : null}
    </section>
  );
}

export function ForgetMe({ lang = 'en' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const forget = async () => {
    if (!window.confirm(tr(lang, 'Remove your name, number and email, and forget this browser? Your cards will no longer show here.'))) return;
    setBusy(true);
    try {
      await post('/me', null, 'DELETE');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={forget} disabled={busy} className="text-sm text-ink-600 underline">
      {tr(lang, 'Delete my data')}
    </button>
  );
}
