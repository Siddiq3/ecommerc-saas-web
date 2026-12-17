'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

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

const timeIn = (iso) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

/**
 * Collects the punch as soon as the page opens. The punch is a POST from here rather than part of loading the page,
 * so a link preview or a prefetch never spends the code. A ref keeps React's development double-run from posting
 * twice.
 */
export function PunchClaim({ token }) {
  const router = useRouter();
  const sent = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    post('/punch', { token })
      .then((data) => router.replace(`/c/${data.cardId}?new=1`))
      .catch((e) => setError(e.code === 'LOYALTY_COOLDOWN' && e.details?.nextPunchAt
        ? `You already got a punch here recently. Your next one can be from ${timeIn(e.details.nextPunchAt)}.`
        : e.message));
  }, [token, router]);

  if (error) {
    return (
      <div>
        <p className="font-display text-2xl font-bold tracking-tight text-ink-900">No punch this time</p>
        <p className="mt-2 text-ink-700">{error}</p>
        <a href="/cards" className="btn btn-secondary mt-6 inline-block">See my cards</a>
      </div>
    );
  }
  return (
    <div role="status">
      <p className="mb-5 font-display text-2xl font-bold tracking-tight text-ink-900">Adding your punch…</p>
      <div className="aspect-[1.6] animate-pulse rounded-[1.25rem] bg-tint-peach/60" aria-hidden="true" />
    </div>
  );
}

/**
 * Email + code. `mode` "save" puts this browser's cards on the email; "recover" brings the email's cards here.
 * The server does the same thing in both cases; only the words differ.
 */
export function SaveCards({ mode = 'save', prominent = false }) {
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
      setError(e.message);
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
    return <p className="rounded-2xl bg-tint-mint p-4 text-sm font-semibold text-ink-900">Saved. Your cards are safe with {email}.</p>;
  }
  if (skipped) {
    return (
      <p className="rounded-2xl bg-tint-butter p-4 text-sm text-ink-900">
        Without an email, clearing this browser or changing phones loses your card. You can save it any time from <a href="/cards" className="font-semibold underline">My cards</a>.
      </p>
    );
  }

  const title = mode === 'recover' ? 'Have cards on another phone?' : 'Save your card so you don’t lose it';
  const hint = mode === 'recover'
    ? 'Enter the email you saved them with and we’ll bring them here.'
    : 'Enter your email. We’ll send a code. No password, no spam.';

  return (
    <section className={`rounded-2xl border p-5 ${prominent ? 'border-accent-200 bg-accent-50' : 'border-line bg-surface'}`}>
      <h2 className="font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-600">{hint}</p>
      {step === 'email' ? (
        <form onSubmit={sendCode} className="mt-4 flex gap-2">
          <input
            type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com"
            className="field min-w-0 flex-1" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email"
          />
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-4 flex gap-2">
          <input
            required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="6-digit code"
            className="field min-w-0 flex-1 tracking-widest" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label="Code from the email"
          />
          <button type="submit" className="btn btn-primary" disabled={busy || code.length !== 6}>{busy ? 'Checking…' : 'Verify'}</button>
        </form>
      )}
      {step === 'code' ? <p className="mt-2 text-xs text-ink-600">Sent to {email}. <button type="button" className="underline" onClick={() => setStep('email')}>Change</button></p> : null}
      {error ? <p className="mt-2 text-sm text-danger" role="alert">{error}</p> : null}
      {mode === 'save' && prominent && step === 'email' ? (
        <button type="button" className="mt-3 text-sm text-ink-600 underline" onClick={() => setSkipped(true)}>Later</button>
      ) : null}
    </section>
  );
}

export function ForgetMe() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const forget = async () => {
    if (!window.confirm('Remove your email and forget this browser? Your cards will no longer show here.')) return;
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
      Delete my data
    </button>
  );
}
