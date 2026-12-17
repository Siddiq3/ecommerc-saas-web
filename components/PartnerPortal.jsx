'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatMoney } from '@storeflick/shared';
import { partnerSignupSchema, partnerLoginSchema, upiId as upiIdSchema } from '@storeflick/validation';
import { PartnerShops, dueToday } from './partners/PartnerShops.jsx';
import { PartnerKit } from './partners/PartnerKit.jsx';
import { PartnerHelp } from './partners/PartnerHelp.jsx';

/**
 * The partner programme page: apply / sign in, then the partner's dashboard with their
 * referral link, the shops they have added, and what they have earned.
 */

const api = async (url, init) => {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!body.success) {
    const error = new Error(body.error?.message ?? 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }
  return body.data;
};

const firstErrors = (issues) => {
  const out = {};
  for (const issue of issues) out[issue.path[0]] ??= issue.message;
  return out;
};

const short = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const Field = ({ id, label, error, hint, ...props }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-800">{label}</label>
    <input
      id={id}
      className="field"
      style={error ? { borderColor: 'var(--color-danger)' } : undefined}
      aria-invalid={Boolean(error)}
      {...props}
    />
    {error ? <p className="mt-1.5 text-sm text-danger">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink-500">{hint}</p> : null}
  </div>
);

const Alert = ({ children, tone = 'error' }) => (
  <div role="alert" className={`rounded-lg border p-4 text-sm ${tone === 'error' ? 'border-danger/25 bg-red-50 text-danger' : 'border-green-200 bg-green-50 text-green-800'}`}>
    {children}
  </div>
);

/* ───────────── Apply / sign in ───────────── */

const OCCUPATIONS = [
  ['student', 'Student'], ['homemaker', 'Homemaker'], ['job_seeker', 'Looking for a job'],
  ['working', 'Working (job)'], ['business_owner', 'Own a business'], ['other', 'Other'],
];
const HOURS = [['under_5', 'Under 5 hours'], ['5_to_10', '5–10 hours'], ['10_to_20', '10–20 hours'], ['over_20', 'More than 20 hours']];
const INTEREST = [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']];
const PROMOTION = [
  ['visit_shops', 'Visit shops near me'],
  ['social_status', 'Post on WhatsApp / Instagram status'],
  ['social_posts', 'Make Instagram reels or posts'],
  ['phone_calls', 'Call local shop owners'],
  ['friends_family', 'Tell friends, family and people I know'],
  ['other', 'Other way'],
];

/** Pick one or more. */
const MultiChoice = ({ label, hint, options, value, onChange, error }) => (
  <fieldset>
    <legend className="mb-1.5 block text-sm font-medium text-ink-800">{label}</legend>
    {hint && <p className="-mt-1 mb-2 text-xs text-ink-500">{hint}</p>}
    <div className="flex flex-wrap gap-2">
      {options.map(([key, text]) => {
        const on = value.includes(key);
        return (
          <label
            key={key}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${on ? 'border-accent-600 bg-accent-50 text-accent-700' : 'border-line text-ink-700'}`}
          >
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? value.filter((k) => k !== key) : [...value, key])}
              className="sr-only"
            />
            {on ? '✓ ' : ''}{text}
          </label>
        );
      })}
    </div>
    {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
  </fieldset>
);

const Choice = ({ name, label, hint, options, value, onChange, error }) => (
  <fieldset>
    <legend className="mb-1.5 block text-sm font-medium text-ink-800">{label}</legend>
    {hint && <p className="-mt-1 mb-2 text-xs text-ink-500">{hint}</p>}
    <div className="flex flex-wrap gap-2">
      {options.map(([key, text]) => (
        <label
          key={key}
          className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${value === key ? 'border-accent-600 bg-accent-50 text-accent-700' : 'border-line text-ink-700'}`}
        >
          <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
          {text}
        </label>
      ))}
    </div>
    {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
  </fieldset>
);

function JoinForm({ onSignedIn }) {
  const [mode, setMode] = useState('signup');
  const [values, setValues] = useState({
    name: '', phone: '', password: '', city: '', email: '', upiId: '', about: '',
    occupation: '', communicationInterest: '', marketingInterest: '', promotionMethods: [], hoursPerWeek: '', languages: '',
  });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [busy, setBusy] = useState(false);

  const setValue = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const set = (field) => (event) => setValue(field, event.target.value);

  async function submit(event) {
    event.preventDefault();
    setFailure(null);
    const input = mode === 'signup'
      ? Object.fromEntries(Object.entries(values).filter(([, v]) => (Array.isArray(v) ? true : v.trim() !== '')))
      : { phone: values.phone, password: values.password };
    const result = (mode === 'signup' ? partnerSignupSchema : partnerLoginSchema).safeParse(input);
    if (!result.success) {
      setErrors(firstErrors(result.error.issues));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await api(`/api/partners/${mode}`, { method: 'POST', body: JSON.stringify(result.data) });
      onSignedIn();
    } catch (error) {
      setFailure(error.message);
      setBusy(false);
    }
  }

  return (
    <div className="card w-full max-w-md p-8">
      <div className="flex gap-2 rounded-lg bg-canvas p-1 text-sm font-medium">
        {[['signup', 'Apply'], ['login', 'Sign in']].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => { setMode(key); setFailure(null); setErrors({}); }}
            className={`flex-1 rounded-md py-2 ${mode === key ? 'bg-surface text-ink-900 shadow-sm' : 'text-ink-500'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {failure && <Alert>{failure}</Alert>}
        {mode === 'signup' && (
          <Field id="name" label="Your name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        )}
        <Field id="phone" label="Mobile number" type="tel" autoComplete="tel" inputMode="numeric" value={values.phone} onChange={set('phone')} error={errors.phone} />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          hint={mode === 'signup' ? 'At least 8 characters, with a letter and a number.' : undefined}
        />
        {mode === 'signup' && (
          <>
            <Field id="city" label="City" autoComplete="address-level2" value={values.city} onChange={set('city')} error={errors.city} />
            <Choice name="occupation" label="What do you do now?" options={OCCUPATIONS} value={values.occupation} onChange={(v) => setValue('occupation', v)} error={errors.occupation} />
            <Choice
              name="communicationInterest"
              label="Are you comfortable talking to shop owners?"
              hint="In person or on the phone, explaining StoreFlick."
              options={INTEREST}
              value={values.communicationInterest}
              onChange={(v) => setValue('communicationInterest', v)}
              error={errors.communicationInterest}
            />
            <Choice
              name="marketingInterest"
              label="Are you interested in marketing?"
              hint="Sharing on WhatsApp and Instagram, visiting shops near you."
              options={INTEREST}
              value={values.marketingInterest}
              onChange={(v) => setValue('marketingInterest', v)}
              error={errors.marketingInterest}
            />
            <MultiChoice
              label="How will you promote StoreFlick?"
              hint="Pick all that you can do."
              options={PROMOTION}
              value={values.promotionMethods}
              onChange={(v) => setValue('promotionMethods', v)}
              error={errors.promotionMethods}
            />
            <Choice name="hoursPerWeek" label="How much time can you give each week?" options={HOURS} value={values.hoursPerWeek} onChange={(v) => setValue('hoursPerWeek', v)} error={errors.hoursPerWeek} />
            <Field id="languages" label="Languages you speak (optional)" placeholder="Telugu, Hindi, English" value={values.languages} onChange={set('languages')} error={errors.languages} />
            <Field id="upiId" label="UPI id (for payouts)" placeholder="name@okaxis" value={values.upiId} onChange={set('upiId')} error={errors.upiId} hint="Optional now; you can add it later." />
            <Field id="email" label="Email (optional)" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
            <div>
              <label htmlFor="about" className="mb-1.5 block text-sm font-medium text-ink-800">Anything else? (optional)</label>
              <textarea
                id="about"
                rows={3}
                className="field"
                placeholder="Any experience in sales, or how you plan to reach shops"
                value={values.about}
                onChange={set('about')}
              />
              {errors.about && <p className="mt-1.5 text-sm text-danger">{errors.about}</p>}
            </div>
          </>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Please wait…' : mode === 'signup' ? 'Apply to be a partner' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

/* ───────────── Dashboard ───────────── */

function ShareLink({ code }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/?ref=${code}`;
  const message = `Make your shop's own website in 60 seconds with StoreFlick, plus a free bill book. Use my partner code ${code} when you subscribe: ${link}`;

  const copy = async () => {
    try {
      await window.navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; the link is visible to copy by hand.
    }
  };

  return (
    <div className="card p-6">
      <p className="eyebrow">Your partner code</p>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-wide text-ink-900">{code}</p>
      <p className="mt-3 break-all rounded-lg bg-canvas p-3 text-sm text-ink-600">{link}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="btn-secondary">{copied ? 'Copied ✓' : 'Copy link'}</button>
        <a className="btn-primary" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
          Share on WhatsApp
        </a>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-500">
        Shops can start with the free bill book. You earn when a shop pays for its online store for the first time,
        using your link or your code, or if you added the shop in My shops before it paid.
      </p>
    </div>
  );
}

function PayoutDetails({ partner, onSaved }) {
  const [upi, setUpi] = useState(partner.upiId ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  // Changing where commission is paid asks for the password again.
  const changing = upi.trim() !== (partner.upiId ?? '');

  async function save(event) {
    event.preventDefault();
    const parsed = upiIdSchema.safeParse(upi);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (changing && !password) {
      setError('Enter your current password to change your payout UPI id');
      return;
    }
    setError(null);
    try {
      await api('/api/partners/me', { method: 'PATCH', body: JSON.stringify({ upiId: parsed.data, currentPassword: password || undefined }) });
      setPassword('');
      setSaved(true);
      onSaved();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form onSubmit={save} noValidate className="card space-y-3 p-6">
      <p className="font-semibold text-ink-900">Payout UPI id</p>
      <Field id="upi" label="UPI id" placeholder="name@okaxis" value={upi} onChange={(e) => { setUpi(e.target.value); setSaved(false); }} error={error} />
      {changing ? (
        <Field id="upi-password" type="password" autoComplete="current-password" label="Current password" value={password}
          onChange={(e) => setPassword(e.target.value)} hint="Needed to change where your commission is paid." />
      ) : null}
      <button type="submit" className="btn-secondary">{saved ? 'Saved ✓' : 'Save'}</button>
    </form>
  );
}

const COMMISSION_LABEL = {
  pending: ['To be paid', 'bg-amber-50 text-amber-700'],
  paid: ['Paid', 'bg-green-50 text-green-700'],
  reversed: ['Refunded', 'bg-slate-100 text-slate-600'],
};


const TABS = [['home', 'Home'], ['shops', 'My shops'], ['kit', 'Marketing kit'], ['help', 'Help']];

function Dashboard({ data, reload, onSignOut }) {
  const { partner, totals, claims, commissions } = data;
  const [tab, setTab] = useState('home');
  const callToday = dueToday(claims).length;

  if (partner.status !== 'approved') {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <p className="eyebrow">Application received</p>
        <h1 className="mt-2 text-2xl font-bold text-ink-900">Thanks, {partner.name.split(' ')[0]}!</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          We are reviewing your application. Once approved, your partner code and link will appear here.
          We may call you on {partner.phone}.
        </p>
        <button type="button" onClick={onSignOut} className="btn-ghost mt-6">Sign out</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Partner dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-ink-900">Hi {partner.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-ink-500">You earn {partner.commissionPercent}% of each shop&apos;s first payment.</p>
        </div>
        <button type="button" onClick={onSignOut} className="btn-ghost">Sign out</button>
      </div>

      <nav className="-mx-1 flex gap-1 overflow-x-auto border-b border-line" aria-label="Partner dashboard">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-current={tab === key ? 'page' : undefined}
            className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === key ? 'border-accent-600 text-ink-900' : 'border-transparent text-ink-500'}`}
          >
            {label}
            {key === 'shops' && callToday > 0 && (
              <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs text-amber-800">{callToday}</span>
            )}
          </button>
        ))}
      </nav>

      {tab === 'shops' && <PartnerShops claims={claims} code={partner.code} reload={reload} />}
      {tab === 'kit' && <PartnerKit code={partner.code} />}
      {tab === 'help' && <PartnerHelp name={partner.name} commissionPercent={partner.commissionPercent} />}

      {tab === 'home' && (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              ['Shops added', claims.length],
              ['Shops converted', totals.shopsConverted],
              ['To be paid', formatMoney(totals.pendingPaise)],
              ['Paid to you', formatMoney(totals.paidPaise)],
            ].map(([label, value]) => (
              <div key={label} className="card p-5">
                <p className="text-sm text-ink-500">{label}</p>
                <p className="mt-1 text-2xl font-bold text-ink-900">{value}</p>
              </div>
            ))}
          </div>

          {callToday > 0 && (
            <button type="button" onClick={() => setTab('shops')} className="w-full rounded-lg border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-800">
              📞 You have {callToday} shop{callToday === 1 ? '' : 's'} to call back today. Open My shops →
            </button>
          )}

          {!partner.upiId && <Alert>Add your UPI id below so we can pay your commission.</Alert>}

          <div className="grid gap-6 lg:grid-cols-2">
            <ShareLink code={partner.code} />
            <div className="card p-6">
              <p className="font-semibold text-ink-900">Get started</p>
              <ul className="mt-3 space-y-3 text-sm text-ink-600">
                <li>📣 <button type="button" className="font-medium text-accent-700 hover:underline" onClick={() => setTab('kit')}>Marketing kit</button>: status images and ready messages with your code.</li>
                <li>🏪 <button type="button" className="font-medium text-accent-700 hover:underline" onClick={() => setTab('shops')}>My shops</button>: add every shop you talk to and track follow-ups.</li>
                <li>💬 <button type="button" className="font-medium text-accent-700 hover:underline" onClick={() => setTab('help')}>Help</button>: what to say, prices and answers to common questions.</li>
              </ul>
            </div>
          </div>

          <div className="card overflow-x-auto p-6">
            <p className="font-semibold text-ink-900">Earnings</p>
            {commissions.length === 0 ? (
              <p className="mt-2 text-sm text-ink-500">No paid shops yet. Share your link to get started.</p>
            ) : (
              <table className="mt-4 w-full text-left text-sm">
                <thead className="text-ink-500">
                  <tr><th className="py-2 pr-4 font-medium">Shop</th><th className="py-2 pr-4 font-medium">Paid</th><th className="py-2 pr-4 font-medium">You earn</th><th className="py-2 pr-4 font-medium">Status</th><th className="py-2 font-medium">Date</th></tr>
                </thead>
                <tbody>
                  {commissions.map((c) => (
                    <tr key={c.businessId} className="border-t border-line">
                      <td className="py-2 pr-4 text-ink-900">{c.storeName ?? 'Shop'}</td>
                      <td className="py-2 pr-4">{formatMoney(c.amountPaise)}</td>
                      <td className="py-2 pr-4 font-semibold">{formatMoney(c.commissionPaise)}</td>
                      <td className="py-2 pr-4">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COMMISSION_LABEL[c.status]?.[1]}`}>{COMMISSION_LABEL[c.status]?.[0]}</span>
                      </td>
                      <td className="py-2">{short(c.paidAt ?? c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <PayoutDetails partner={partner} onSaved={reload} />
        </>
      )}
    </div>
  );
}

export function PartnerPortal({ signedIn: initiallySignedIn }) {
  const [signedIn, setSignedIn] = useState(initiallySignedIn);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await api('/api/partners/me'));
    } catch (e) {
      if (e.status === 401 || e.status === 403) setSignedIn(false);
      else setError(e.message);
    }
  }, []);

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  const signOut = async () => {
    await fetch('/api/partners/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => undefined);
    setData(null);
    setSignedIn(false);
  };

  if (!signedIn) {
    return (
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">StoreFlick Partners</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-ink-900">Earn part-time by helping local shops go online</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-600">
            Students, homemakers, job seekers — anyone with a phone can join. Introduce StoreFlick to shops near you and earn a
            commission when a shop subscribes.
          </p>
          <ul className="mt-6 space-y-3 text-ink-700">
            <li>✅ No investment, work from anywhere, your own hours</li>
            <li>✅ Shops start free with the bill book — an easy first conversation</li>
            <li>✅ Earn a commission on each shop&apos;s first payment for its online store</li>
            <li>✅ Commission-based: there is no fixed salary</li>
          </ul>
        </div>
        <JoinForm onSignedIn={() => setSignedIn(true)} />
      </div>
    );
  }

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <p className="py-24 text-center text-sm text-ink-500">Loading…</p>;
  return <Dashboard data={data} reload={load} onSignOut={signOut} />;
}
