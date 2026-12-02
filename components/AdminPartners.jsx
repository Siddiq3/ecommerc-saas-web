'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatMoney } from '@storeflick/shared';

/** Partner programme admin: review applications, give codes, and record commission payouts. */

const api = async (url, init) => {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!body.success) {
    const error = new Error(body.error?.message ?? 'Something went wrong.');
    error.status = res.status;
    throw error;
  }
  return body.data;
};

const short = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—');

const LABELS = {
  student: 'Student', homemaker: 'Homemaker', job_seeker: 'Job seeker', working: 'Working', business_owner: 'Business owner', other: 'Other',
  under_5: '<5 h/wk', '5_to_10': '5–10 h/wk', '10_to_20': '10–20 h/wk', over_20: '20+ h/wk',
  yes: 'Yes', maybe: 'Maybe', no: 'No',
  visit_shops: 'Visits shops', social_status: 'WhatsApp/Insta status', social_posts: 'Reels/posts',
  phone_calls: 'Phone calls', friends_family: 'Friends & family',
};
const label = (v) => (v ? LABELS[v] ?? v : '—');

const PARTNER_TABS = [['pending', 'Applications'], ['approved', 'Approved'], ['suspended', 'Suspended'], ['rejected', 'Rejected']];
const COMMISSION_TABS = [['pending', 'To pay'], ['paid', 'Paid'], ['reversed', 'Reversed']];

function Partners({ onAuthLost }) {
  const [tab, setTab] = useState('pending');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setRows(null);
    try {
      setRows((await api(`/api/admin/partners?status=${tab}`)).partners);
    } catch (e) {
      if (e.status === 401 || e.status === 404) onAuthLost();
      else setError(e.message);
    }
  }, [tab, onAuthLost]);

  useEffect(() => { load(); }, [load]);

  const act = async (fn) => {
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const approve = (p) => act(async () => {
    const code = window.prompt(`Referral code for ${p.name} (leave empty to generate one)`, '') ?? null;
    if (code === null) return;
    const percent = window.prompt('Commission % (leave empty for the default)', '');
    if (percent === null) return;
    const body = {
      ...(code.trim() ? { code: code.trim().toUpperCase() } : {}),
      ...(percent.trim() ? { commissionPercent: Number(percent) } : {}),
    };
    await api(`/api/admin/partners/${p.partnerId}/approve`, { method: 'POST', body: JSON.stringify(body) });
  });

  const setStatus = (p, status) => act(() =>
    api(`/api/admin/partners/${p.partnerId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }));

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-4 text-lg font-bold text-ink-900">Partners</h2>
        {PARTNER_TABS.map(([key, label]) => (
          <button key={key} type="button" onClick={() => setTab(key)}
            className={`rounded-full px-3 py-1 text-sm ${tab === key ? 'bg-ink-900 text-white' : 'bg-canvas text-ink-600'}`}>
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {!rows ? <p className="mt-4 text-sm text-ink-500">Loading…</p> : rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-500">Nobody here.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-ink-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Name</th><th className="py-2 pr-4 font-medium">Phone</th>
                <th className="py-2 pr-4 font-medium">City</th><th className="py-2 pr-4 font-medium">Profile</th>
                <th className="py-2 pr-4 font-medium">Talking</th><th className="py-2 pr-4 font-medium">Marketing</th>
                <th className="py-2 pr-4 font-medium">About</th>
                <th className="py-2 pr-4 font-medium">Code</th><th className="py-2 pr-4 font-medium">%</th>
                <th className="py-2 pr-4 font-medium">Applied</th><th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.partnerId} className="border-t border-line align-top">
                  <td className="py-2 pr-4 text-ink-900">{p.name}<div className="text-xs text-ink-500">{p.email ?? ''}</div></td>
                  <td className="py-2 pr-4"><a className="text-accent-700" href={`tel:${p.phone}`}>{p.phone}</a></td>
                  <td className="py-2 pr-4">{p.city ?? '—'}</td>
                  <td className="py-2 pr-4">{label(p.occupation)}<div className="text-xs text-ink-500">{label(p.hoursPerWeek)}{p.languages ? ` · ${p.languages}` : ''}</div></td>
                  <td className="py-2 pr-4">{label(p.communicationInterest)}</td>
                  <td className="py-2 pr-4">
                    {label(p.marketingInterest)}
                    {p.promotionMethods?.length > 0 && (
                      <div className="text-xs text-ink-500">{p.promotionMethods.map(label).join(', ')}</div>
                    )}
                  </td>
                  <td className="max-w-xs py-2 pr-4 text-ink-600">{p.about ?? '—'}</td>
                  <td className="py-2 pr-4 font-mono">{p.code ?? '—'}</td>
                  <td className="py-2 pr-4">{p.commissionPercent}</td>
                  <td className="py-2 pr-4">{short(p.createdAt)}</td>
                  <td className="space-x-2 whitespace-nowrap py-2">
                    {tab === 'pending' && <>
                      <button type="button" className="btn-primary px-3 py-1 text-xs" onClick={() => approve(p)}>Approve</button>
                      <button type="button" className="btn-ghost px-3 py-1 text-xs" onClick={() => setStatus(p, 'rejected')}>Reject</button>
                    </>}
                    {tab === 'approved' && <button type="button" className="btn-ghost px-3 py-1 text-xs" onClick={() => setStatus(p, 'suspended')}>Suspend</button>}
                    {tab === 'suspended' && <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={() => setStatus(p, 'approved')}>Reactivate</button>}
                    {tab === 'rejected' && <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={() => approve(p)}>Approve</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Commissions({ onAuthLost }) {
  const [tab, setTab] = useState('pending');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setRows(null);
    try {
      setRows((await api(`/api/admin/partner-commissions?status=${tab}`)).commissions);
    } catch (e) {
      if (e.status === 401 || e.status === 404) onAuthLost();
      else setError(e.message);
    }
  }, [tab, onAuthLost]);

  useEffect(() => { load(); }, [load]);

  const markPaid = async (c) => {
    const ref = window.prompt(`Paid ${formatMoney(c.commissionPaise)} to ${c.partner?.name} (${c.partner?.upiId ?? 'no UPI id'})?\nUPI reference (optional):`, '');
    if (ref === null) return;
    setError(null);
    try {
      await api(`/api/admin/partner-commissions/${c.businessId}/paid`, {
        method: 'POST', body: JSON.stringify(ref.trim() ? { payoutRef: ref.trim() } : {}),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const total = (rows ?? []).reduce((t, c) => t + c.commissionPaise, 0);

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-4 text-lg font-bold text-ink-900">Commissions</h2>
        {COMMISSION_TABS.map(([key, label]) => (
          <button key={key} type="button" onClick={() => setTab(key)}
            className={`rounded-full px-3 py-1 text-sm ${tab === key ? 'bg-ink-900 text-white' : 'bg-canvas text-ink-600'}`}>
            {label}
          </button>
        ))}
        {rows?.length > 0 && <span className="ml-auto text-sm text-ink-500">Total {formatMoney(total)}</span>}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {!rows ? <p className="mt-4 text-sm text-ink-500">Loading…</p> : rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-500">Nothing here.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-ink-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Store</th><th className="py-2 pr-4 font-medium">Partner</th>
                <th className="py-2 pr-4 font-medium">UPI</th><th className="py-2 pr-4 font-medium">Store paid</th>
                <th className="py-2 pr-4 font-medium">Commission</th><th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.businessId} className="border-t border-line">
                  <td className="py-2 pr-4 text-ink-900">{c.storeName ?? c.businessId}</td>
                  <td className="py-2 pr-4">{c.partner?.name ?? '—'} <span className="font-mono text-xs text-ink-500">{c.partner?.code}</span></td>
                  <td className="py-2 pr-4">{c.partner?.upiId ?? <span className="text-danger">missing</span>}</td>
                  <td className="py-2 pr-4">{formatMoney(c.amountPaise)}</td>
                  <td className="py-2 pr-4 font-semibold">{formatMoney(c.commissionPaise)} <span className="text-xs text-ink-500">({c.percent}%)</span></td>
                  <td className="py-2 pr-4">{short(c.paidAt ?? c.createdAt)}{c.payoutRef ? <div className="text-xs text-ink-500">{c.payoutRef}</div> : null}</td>
                  <td className="py-2">
                    {tab === 'pending' && <button type="button" className="btn-primary px-3 py-1 text-xs" onClick={() => markPaid(c)}>Mark paid</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function AdminPartners({ signedIn: initiallySignedIn }) {
  const [signedIn, setSignedIn] = useState(initiallySignedIn);
  const lost = useCallback(() => setSignedIn(false), []);

  if (!signedIn) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-sm text-ink-600">Sign in on the admin page first.</p>
        <a href="/admin" className="btn-primary mt-4 inline-flex">Go to admin sign-in</a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Partners onAuthLost={lost} />
      <Commissions onAuthLost={lost} />
    </div>
  );
}
