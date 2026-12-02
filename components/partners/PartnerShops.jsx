'use client';

import { useMemo, useState } from 'react';
import { partnerClaimSchema, partnerClaimUpdateSchema } from '@storeflick/validation';
import { partnerApi } from '../../lib/partnerApi.js';

/**
 * "My shops": the partner's follow-up list. Every shop they talk to goes in here, which
 * also secures it as theirs for 120 days if it subscribes later.
 */

export const STAGES = {
  new: { label: 'New', tone: 'bg-slate-100 text-slate-700' },
  interested: { label: 'Interested', tone: 'bg-blue-50 text-blue-700' },
  call_back: { label: 'Call back', tone: 'bg-amber-50 text-amber-700' },
  not_interested: { label: 'Not interested', tone: 'bg-slate-100 text-slate-500' },
  subscribed: { label: 'Subscribed ✓', tone: 'bg-green-50 text-green-700' },
};
const EDITABLE = ['new', 'interested', 'call_back', 'not_interested'];
const FILTERS = [['all', 'All'], ['today', 'Call today'], ...Object.entries(STAGES).map(([k, v]) => [k, v.label])];

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const dueToday = (claims) => claims.filter((c) => c.stage === 'call_back' && c.callBackOn && c.callBackOn <= todayIso());

const firstErrors = (issues) => {
  const out = {};
  for (const issue of issues) out[issue.path[0]] ??= issue.message;
  return out;
};

function AddShop({ onAdded }) {
  const [values, setValues] = useState({ shopName: '', shopPhone: '', stage: 'new', note: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setMessage(null);
    const result = partnerClaimSchema.safeParse({ ...values, note: values.note.trim() || undefined });
    if (!result.success) {
      setErrors(firstErrors(result.error.issues));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await partnerApi('/api/partners/me/claims', { method: 'POST', body: JSON.stringify(result.data) });
      setValues({ shopName: '', shopPhone: '', stage: 'new', note: '' });
      setMessage({ ok: true, text: 'Shop added. It is yours if it subscribes within 120 days.' });
      onAdded();
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-4 p-6">
      <div>
        <p className="font-semibold text-ink-900">Add a shop you talked to</p>
        <p className="mt-1 text-sm text-ink-500">
          Use the owner&apos;s mobile number (the one they will sign up to StoreFlick with). The first partner to add a shop gets it.
        </p>
      </div>
      {message && (
        <p role="status" className={`rounded-lg p-3 text-sm ${message.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-danger'}`}>{message.text}</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="shopName" className="mb-1.5 block text-sm font-medium text-ink-800">Shop name</label>
          <input id="shopName" className="field" value={values.shopName} onChange={set('shopName')} />
          {errors.shopName && <p className="mt-1.5 text-sm text-danger">{errors.shopName}</p>}
        </div>
        <div>
          <label htmlFor="shopPhone" className="mb-1.5 block text-sm font-medium text-ink-800">Owner&apos;s mobile</label>
          <input id="shopPhone" type="tel" inputMode="numeric" className="field" value={values.shopPhone} onChange={set('shopPhone')} />
          {errors.shopPhone && <p className="mt-1.5 text-sm text-danger">{errors.shopPhone}</p>}
        </div>
        <div>
          <label htmlFor="stage" className="mb-1.5 block text-sm font-medium text-ink-800">How did it go?</label>
          <select id="stage" className="field" value={values.stage} onChange={set('stage')}>
            {EDITABLE.map((k) => <option key={k} value={k}>{STAGES[k].label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="note" className="mb-1.5 block text-sm font-medium text-ink-800">Note (optional)</label>
          <input id="note" className="field" placeholder="e.g. wants to see a demo" value={values.note} onChange={set('note')} />
          {errors.note && <p className="mt-1.5 text-sm text-danger">{errors.note}</p>}
        </div>
      </div>
      <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Adding…' : 'Add shop'}</button>
    </form>
  );
}

function ShopRow({ claim, code, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ stage: claim.stage, note: claim.note ?? '', callBackOn: claim.callBackOn ?? '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const stage = STAGES[claim.stage] ?? STAGES.new;
  const overdue = claim.stage === 'call_back' && claim.callBackOn && claim.callBackOn <= todayIso();

  const whatsapp = `https://wa.me/91${claim.shopPhone}?text=${encodeURIComponent(
    `Hi${claim.shopName ? ` ${claim.shopName}` : ''}, this is about StoreFlick: your shop's own website in 60 seconds, plus a free bill book. `
    + `When you subscribe, please use my partner code ${code}. ${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${code}`,
  )}`;

  async function save() {
    const input = {
      stage: values.stage,
      note: values.note.trim() ? values.note.trim() : null,
      callBackOn: values.stage === 'call_back' && values.callBackOn ? values.callBackOn : null,
    };
    const result = partnerClaimUpdateSchema.safeParse(input);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await partnerApi(`/api/partners/me/claims/${claim.shopPhone}`, { method: 'PATCH', body: JSON.stringify(result.data) });
      setEditing(false);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`border-t border-line py-4 ${overdue ? 'bg-amber-50/40' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium text-ink-900">{claim.shopName}</p>
          <p className="text-sm text-ink-500">{claim.shopPhone}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stage.tone}`}>{stage.label}</span>
            {claim.stage === 'call_back' && claim.callBackOn && (
              <span className={`text-xs ${overdue ? 'font-semibold text-amber-700' : 'text-ink-500'}`}>
                Call {overdue ? 'today' : `on ${new Date(`${claim.callBackOn}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
              </span>
            )}
          </div>
          {claim.note && !editing && <p className="mt-1.5 text-sm text-ink-600">“{claim.note}”</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:+91${claim.shopPhone}`} className="btn-secondary px-3 py-1.5 text-sm">Call</a>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5 text-sm">WhatsApp</a>
          {claim.stage !== 'subscribed' && (
            <button type="button" onClick={() => setEditing((v) => !v)} className="btn-ghost px-3 py-1.5 text-sm">
              {editing ? 'Cancel' : 'Update'}
            </button>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-3 grid gap-3 rounded-lg bg-canvas p-4 sm:grid-cols-3">
          <select className="field" aria-label="Stage" value={values.stage} onChange={(e) => setValues((v) => ({ ...v, stage: e.target.value }))}>
            {EDITABLE.map((k) => <option key={k} value={k}>{STAGES[k].label}</option>)}
          </select>
          {values.stage === 'call_back' ? (
            <input type="date" className="field" aria-label="Call back on" min={todayIso()} value={values.callBackOn} onChange={(e) => setValues((v) => ({ ...v, callBackOn: e.target.value }))} />
          ) : <span className="hidden sm:block" />}
          <input className="field sm:col-span-3" aria-label="Note" placeholder="Note" maxLength={300} value={values.note} onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))} />
          {error && <p className="text-sm text-danger sm:col-span-3">{error}</p>}
          <button type="button" disabled={busy} onClick={save} className="btn-primary sm:col-span-1">{busy ? 'Saving…' : 'Save'}</button>
        </div>
      )}
    </li>
  );
}

export function PartnerShops({ claims, code, reload }) {
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const out = { all: claims.length, today: dueToday(claims).length };
    for (const c of claims) out[c.stage] = (out[c.stage] ?? 0) + 1;
    return out;
  }, [claims]);

  const shown = filter === 'all' ? claims : filter === 'today' ? dueToday(claims) : claims.filter((c) => c.stage === filter);

  return (
    <div className="space-y-6">
      <AddShop onAdded={reload} />
      <div className="card p-6">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3 py-1 text-sm ${filter === key ? 'bg-ink-900 text-white' : 'bg-canvas text-ink-600'}`}
            >
              {label} {counts[key] ? `(${counts[key]})` : ''}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="mt-6 text-sm text-ink-500">{claims.length === 0 ? 'No shops yet. Add every shop you talk to.' : 'No shops here.'}</p>
        ) : (
          <ul className="mt-2">
            {shown.map((c) => <ShopRow key={c.shopPhone} claim={c} code={code} onChanged={reload} />)}
          </ul>
        )}
      </div>
    </div>
  );
}
