'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BILLING_PLANS, TRIAL_DAYS, PLAN_STATUS_LABELS,
  priceFor, formatMoney,
} from '@storeflick/shared';
import { Logo } from './Logo.jsx';
import { handoffCode, confirmCheckoutSchema, planSelectionSchema } from '@storeflick/validation';
import { openCheckout } from '../lib/cashfree.js';
import { PlanFeatureList } from './PlanFeatureList.jsx';
import { readRef, normaliseRef } from '../lib/referral.js';

const Spinner = ({ label }) => (
  <div className="flex flex-col items-center gap-4 py-24" role="status">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="animate-spin text-accent-600">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <p className="text-sm text-ink-500">{label}</p>
  </div>
);

const Notice = ({ tone = 'error', title, children, action }) => {
  const tones = {
    error: 'border-danger/25 bg-red-50',
    warn: 'border-warning/25 bg-amber-50',
    info: 'border-line bg-canvas',
  };
  return (
    <div role="alert" className={`rounded-lg border p-5 ${tones[tone]}`}>
      <p className={`font-semibold ${tone === 'error' ? 'text-danger' : 'text-ink-900'}`}>{title}</p>
      {children && <div className="mt-1.5 text-sm leading-relaxed text-ink-600">{children}</div>}
      {action}
    </div>
  );
};

/**
 * The billing page.
 *
 * It is reached only from the app, which opens it in the device's real browser with a
 * single-use, opaque code in the URL. That code is exchanged for an httpOnly session
 * cookie and wiped from the address bar, so it cannot be re-shared from browser history.
 * It is not a login credential and carries no identity: it is a lookup key the server
 * spends on first use.
 */
export function BillingClient({ deepLink }) {
  const router = useRouter();
  const [phase, setPhase] = useState('authenticating');
  const [account, setAccount] = useState(null);
  const [status, setStatus] = useState(null);
  // Monthly only: there is no yearly plan.
  const cycle = 'monthly';
  const [selected, setSelected] = useState('growth');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  // Partner referral code: prefilled from a ?ref= link this browser saw, or typed in.
  const [refCode, setRefCode] = useState('');
  const [showRef, setShowRef] = useState(false);
  const [refCheck, setRefCheck] = useState(null);
  const exchanged = useRef(false);

  /* ── Code exchange, once per page load ── */
  useEffect(() => {
    if (exchanged.current) return;
    exchanged.current = true;

    const savedRef = readRef();
    if (savedRef) setRefCode(savedRef);

    const params = new URLSearchParams(window.location.search);
    const requestedPlan = params.get('plan');
    if (BILLING_PLANS.some((plan) => plan.planId === requestedPlan)) setSelected(requestedPlan);
    // The URL is attacker-controllable, so the code is checked against the shape the API
    // mints before it is sent anywhere. A malformed one is treated as no code.
    const codeParam = handoffCode.safeParse(params.get('code') ?? '');
    const code = codeParam.success ? codeParam.data : null;
    const view = params.get('view') === 'manage' ? 'manage' : null;

    // Clear the code from the URL before anything else can read or persist it — whether or
    // not it was well formed, since a malformed one is still not something to keep around.
    if (params.has('code')) {
      const clean = new URL(window.location.href);
      clean.searchParams.delete('code');
      window.history.replaceState({}, '', clean.pathname + (clean.search || ''));
    }

    const start = async () => {
      // No code: the customer may already hold a valid session cookie from earlier.
      const endpoint = code ? '/api/billing/session' : '/api/billing/status';
      try {
        const response = await fetch(endpoint, {
          method: code ? 'POST' : 'GET',
          headers: code ? { 'Content-Type': 'application/json' } : undefined,
          body: code ? JSON.stringify({ code }) : undefined,
        });
        const payload = await response.json();

        if (!response.ok || payload.success === false) {
          setError(payload.error ?? { code: 'UNAUTHENTICATED', message: 'This billing link is no longer valid.' });
          setPhase('locked');
          return;
        }

        if (code) {
          setAccount(payload.data.account);
          setStatus(payload.data.status);
        } else {
          setStatus(payload.data);
        }

        if (view === 'manage') setPhase('manage');
        else setPhase('ready');
      } catch {
        setError({ code: 'SERVICE_UNAVAILABLE', message: 'We could not reach the billing service.' });
        setPhase('locked');
      }
    };

    start();
  }, []);

  /* ── Checkout ── */
  /** Tells the owner whose code it is (or that it is wrong) before they pay. */
  const checkRef = async () => {
    const code = normaliseRef(refCode);
    if (!code) return setRefCheck(null);
    try {
      const res = await fetch(`/api/partners/codes/${encodeURIComponent(code)}`);
      const payload = await res.json();
      setRefCheck(payload.success ? payload.data : null);
    } catch {
      setRefCheck(null);
    }
  };

  useEffect(() => {
    if (refCode && !refCheck) checkRef();
    // Only for a code prefilled from a saved link; typed codes are checked on blur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const startCheckout = async () => {
    setBusy(true);
    setError(null);

    try {
      // Validated in the browser with the same schema the route and the API apply, so a
      // corrupted selection never becomes a request at all.
      const code = normaliseRef(refCode);
      const selection = planSelectionSchema.safeParse({ planId: selected, cycle, ...(code ? { referralCode: code } : {}) });
      if (!selection.success) {
        setError({ code: 'VALIDATION_ERROR', message: selection.error.issues[0].message });
        setBusy(false);
        return;
      }

      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selection.data),
      });
      const payload = await response.json();

      if (!payload.success) {
        setError(payload.error);
        setBusy(false);
        return;
      }

      const result = await openCheckout(payload.data);

      // Customer closed the sheet without paying. Nothing to report.
      if (!result) {
        setBusy(false);
        return;
      }

      /*
       * Only the order id is relayed, and it is checked against the shape this system
       * mints. Whether that order was paid is decided by the backend asking Cashfree —
       * nothing the browser says here can grant a plan.
       */
      const checkoutResult = confirmCheckoutSchema.safeParse(result);
      if (!checkoutResult.success) {
        setError({
          code: 'VALIDATION_ERROR',
          message: 'The payment response could not be read. If money has left your account, contact support with your order id.',
        });
        setBusy(false);
        return;
      }

      const confirmation = await fetch('/api/billing/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkoutResult.data),
      });
      const confirmed = await confirmation.json();

      if (!confirmed.success) {
        setError({
          code: confirmed.error?.code,
          message:
            'Your payment went through but we could not confirm it here. It will update shortly. Contact us if it does not.',
        });
        setBusy(false);
        return;
      }

      /*
       * Cashfree has not marked the order paid. That is the normal answer for a payment
       * that is still settling — a bank page finished a moment ago, or the method is a
       * slow one — so it is not framed as a failure, and the webhook will land shortly.
       */
      if (confirmed.data?.paid === false) {
        setError({
          tone: 'info',
          code: 'PAYMENT_PENDING',
          message:
            'We have not seen that payment complete yet. If it was charged, your plan will update within a few minutes.',
        });
        setBusy(false);
        return;
      }

      window.location.href = `/payment-success?plan=${encodeURIComponent(selected)}`;
    } catch (checkoutError) {
      setError({
        code: 'CHECKOUT_FAILED',
        message:
          checkoutError?.message === 'checkout_unavailable'
            ? 'We could not open the payment window. Check your connection and try again.'
            : checkoutError?.message ?? 'Your payment could not be completed.',
      });
      setBusy(false);
    }
  };

  const cancelSubscription = async () => {
    if (!window.confirm('Cancel your subscription? Your store stays live until the end of the period you have paid for.')) return;
    setBusy(true);
    try {
      const response = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const payload = await response.json();
      if (payload.success) setStatus(payload.data.status);
      else setError(payload.error);
    } finally {
      setBusy(false);
    }
  };

  /**
   * Only relevant to a direct website sign-in: the app-handoff visit ends when the tab is
   * closed anyway. Clears the httpOnly cookie server-side and returns to the login page.
   */
  const signOut = async () => {
    await fetch('/api/billing/session', { method: 'DELETE' }).catch(() => undefined);
    router.replace('/login');
  };

  /* ── Render ── */

  if (phase === 'authenticating') return <Spinner label="Signing you in…" />;

  if (phase === 'locked') {
    return (
      <div className="mx-auto max-w-md py-16">
        <Notice title={error?.message ?? 'This billing link is no longer valid.'}>
          <p>
            Billing links are single-use and expire after a couple of minutes, which keeps your account
            safe if a link is ever shared.
          </p>
          <p className="mt-3">Open the StoreFlick app and tap Upgrade again to get a fresh link.</p>
        </Notice>
        <a href={deepLink} className="btn-secondary mt-5 w-full">
          Return to the app
        </a>
      </div>
    );
  }

  const currentPlan = BILLING_PLANS.find((p) => p.planId === status?.planId);

  return (
    <div className="mx-auto max-w-5xl pb-20">
      {/* Account bar */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <Logo showWord={false} />
          <div>
            <p className="font-semibold text-ink-900">{account?.storeName ?? status?.storeName ?? 'Your store'}</p>
            <p className="text-sm text-ink-500">{account?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {status && (
            <div className="text-right">
              <span
                className={`pill ${
                  status.entitled ? 'bg-accent-50 text-accent-700' : 'bg-amber-50 text-warning'
                }`}
              >
                {PLAN_STATUS_LABELS[status.plan_status] ?? status.plan_status}
              </span>
              {status.plan_status === 'trial_active' && (
                <p className="mt-1.5 text-sm text-ink-500">
                  {status.trialDaysRemaining} {status.trialDaysRemaining === 1 ? 'day' : 'days'} left
                </p>
              )}
              {status.plan_status === 'subscribed' && currentPlan && (
                <p className="mt-1.5 text-sm text-ink-500">
                  {currentPlan.name}, renews{' '}
                  {new Date(status.currentPeriodEnd).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              )}
            </div>
          )}
          <button type="button" onClick={signOut} className="text-sm font-medium text-ink-500 hover:text-ink-900">
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <Notice tone={error.tone ?? 'error'} title={error.message} />
        </div>
      )}

      {/* Manage view for an existing subscriber */}
      {phase === 'manage' && status?.hasSubscription && !status?.cancelledAt && (
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-semibold">Manage your subscription</h2>
          <p className="mt-2 text-ink-600">
            You are on the {currentPlan?.name} plan, billed {status.billingCycle ?? 'monthly'}.
          </p>
          <button type="button" onClick={cancelSubscription} disabled={busy} className="btn-secondary mt-5 text-danger">
            Cancel subscription
          </button>
        </div>
      )}

      {status?.cancelledAt && (
        <div className="mt-6">
          <Notice tone="warn" title="Your subscription is set to end">
            Your store stays live until{' '}
            {new Date(status.currentPeriodEnd).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}. Pick a
            plan below to continue after that.
          </Notice>
        </div>
      )}

      {/* Plan selection */}
      <div className="mt-10">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {status?.hasSubscription ? 'Change your plan' : 'Choose your plan'}
        </h1>
        <p className="mt-2 text-ink-600">
          {status?.plan_status === 'trial_active'
            ? `Your trial has ${status.trialDaysRemaining} ${status.trialDaysRemaining === 1 ? 'day' : 'days'} left. Pick a plan to keep selling after it ends.`
            : 'Pick a plan to unlock your store.'}
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {BILLING_PLANS.map((plan) => {
            const active = selected === plan.planId;
            const isCurrent = status?.plan_status === 'subscribed' && status?.planId === plan.planId;

            return (
              <button
                key={plan.planId}
                type="button"
                onClick={() => setSelected(plan.planId)}
                aria-pressed={active}
                className={`card p-6 text-left transition-all ${
                  active ? 'ring-2 ring-accent-600' : 'hover:border-line-strong'
                }`}
              >
                {plan.badge && <span className="pill mb-3 bg-accent-600 text-white">{plan.badge}</span>}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-ink-900">{plan.name}</h3>
                    <p className="mt-0.5 text-sm text-ink-500">{plan.tagline}</p>
                  </div>
                  {isCurrent && <span className="pill bg-accent-50 text-accent-700">Current</span>}
                </div>

                <p className="mt-5">
                  <span className="text-3xl font-bold text-ink-900">
                    {formatMoney(priceFor(plan.planId, cycle))}
                  </span>
                  <span className="text-sm text-ink-500"> / month</span>
                </p>

                <PlanFeatureList features={plan.featureList} className="mt-5 space-y-2.5" />
              </button>
            );
          })}
        </div>

        {status?.plan_status !== 'subscribed' && status?.plan_status !== 'cancelled' && (
          <div className="mt-8">
            {showRef || refCode ? (
              <div className="max-w-xs">
                <label htmlFor="ref-code" className="mb-1.5 block text-sm font-medium text-ink-800">
                  Partner code <span className="font-normal text-ink-500">(optional)</span>
                </label>
                <input
                  id="ref-code"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  maxLength={12}
                  className="field uppercase"
                  value={refCode}
                  onChange={(event) => { setRefCode(event.target.value.replace(/[^A-Za-z0-9]/g, '')); setRefCheck(null); }}
                  onBlur={checkRef}
                />
                {refCheck?.valid ? (
                  <p className="mt-1.5 text-xs text-green-700">Partner: {refCheck.partnerName} ✓</p>
                ) : refCheck && !refCheck.valid ? (
                  <p className="mt-1.5 text-xs text-danger">This code was not found. Check it, or leave it empty.</p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-500">The StoreFlick partner who helped you set up.</p>
                )}
              </div>
            ) : (
              <button type="button" onClick={() => setShowRef(true)} className="text-sm font-medium text-accent-700 hover:underline">
                Have a partner code?
              </button>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="button" onClick={startCheckout} disabled={busy} className="btn-primary px-8 py-3.5 text-base">
            {busy ? 'Opening payment…' : `Pay ${formatMoney(priceFor(selected, cycle))}`}
          </button>
          <p className="text-sm text-ink-500">
            Secure payment by Cashfree. {TRIAL_DAYS}-day trial applies before your first charge.
          </p>
        </div>

        {(() => {
          // Unused paid time on the current plan is not lost: it becomes extra days of the plan bought now.
          const change = status?.planChange;
          const endsAt = change?.options?.[selected]?.[cycle];
          if (!change || !endsAt || change.unusedPaise <= 0) return null;
          return (
            <p className="mt-4 rounded-lg border border-line bg-canvas p-4 text-sm leading-relaxed text-ink-600">
              The unused time on your {currentPlan?.name ?? 'current'} plan is worth {formatMoney(change.unusedPaise)}.
              It is added as extra days, so {BILLING_PLANS.find((p) => p.planId === selected)?.name ?? 'the new plan'} runs
              until{' '}
              <strong className="text-ink-900">
                {new Date(endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </strong>
              .
            </p>
          );
        })()}

        <p className="mt-8 text-sm text-ink-500">
          Finished here?{' '}
          <a href={deepLink} className="font-medium text-accent-700 hover:text-accent-900">
            Return to the app
          </a>
          .
        </p>
      </div>
    </div>
  );
}
