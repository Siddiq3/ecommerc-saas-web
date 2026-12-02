'use client';

import { BILLING_PLANS, TRIAL_DAYS, formatMoney, yearlySavingPercent } from '@storeflick/shared';

/**
 * Help for partners: how to talk to a shop, answers to common questions, and current
 * prices (read from the same plan table the billing page uses, so they never drift).
 */

const SCRIPT = [
  ['Say hello', 'Introduce yourself: "Hi, I am {name}. I help local shops get their own website and a free bill book with StoreFlick. Do you have 2 minutes?"'],
  ['Ask about the shop', 'How do they take orders now? Do they keep bills and khata in a paper book? Do customers ask "what do you have?" on WhatsApp?'],
  ['Show, don\'t tell', 'Open a StoreFlick store on your phone and show it. Then show how fast it is to add a product. Seeing it works better than explaining.'],
  ['Start free', 'Help them install the StoreFlick app and start with the free bill book. No payment needed for that.'],
  ['Add the shop to "My shops"', 'Right after the visit, add the owner\'s number in My shops so the shop is yours for 120 days.'],
  ['Follow up', 'Mark them Interested or Call back with a date. Call back on that day and help them take the online store.'],
  ['Give your code', 'When they subscribe on the website, they enter your code (or open your link first). That is when you earn.'],
];

const FAQ = [
  ['Is the bill book really free?', 'Yes. Daily bills, khata (who owes you), the day book and expenses are free. The online store is the paid part.'],
  ['Do I need a website or a domain already?', 'No. The store gets its own StoreFlick link the moment it is created. The Business and Pro plans can connect their own domain.'],
  ['How do customers pay the shop?', 'Cash on delivery and UPI, paid directly to the shop. StoreFlick takes no cut of their sales.'],
  ['Where do they pay for StoreFlick?', 'On the StoreFlick website. The app takes them there. Ask them to enter your partner code on that page.'],
  ['I already sell on WhatsApp and Instagram.', 'Keep doing that. Share the store link instead of a price list, and orders arrive with the address and items already on them.'],
  ['Will money be auto-debited?', 'No. Nothing renews automatically. They pay for a month or a year, and pay again only if they want to continue. They can cancel at any time.'],
];

const PARTNER_FAQ = [
  ['When do I earn?', 'When a shop you brought pays for its online store for the first time. Renewals do not earn again.'],
  ['How does a shop count as mine?', 'Either it enters your code when it subscribes (or opened your link first on that phone), or you added its owner\'s number in My shops before it paid. The first of these to happen wins.'],
  ['When am I paid?', 'StoreFlick sends your commission by UPI to the UPI id on your dashboard. Your Earnings show "To be paid" until it is sent.'],
  ['What if the shop gets a refund?', 'If the first payment is refunded before your commission is paid out, that commission is cancelled.'],
];

export function PartnerHelp({ name, commissionPercent }) {
  const plans = [...BILLING_PLANS].sort((a, b) => a.monthlyPaise - b.monthlyPaise);

  return (
    <div className="space-y-8">
      <section className="card p-6">
        <h2 className="text-lg font-bold text-ink-900">How to talk to a shop</h2>
        <ol className="mt-4 space-y-4">
          {SCRIPT.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-50 text-sm font-bold text-accent-700">{i + 1}</span>
              <div>
                <p className="font-medium text-ink-900">{title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-600">{text.replace('{name}', name.split(' ')[0])}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold text-ink-900">Prices to tell shops</h2>
        <p className="mt-1 text-sm text-ink-500">
          Bill book: free. Online store: {TRIAL_DAYS} days free, then one of these. Yearly = pay for 10 months, get 12 (save {yearlySavingPercent()}%).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {plans.map((p) => (
            <div key={p.planId} className="rounded-lg border border-line p-4">
              <p className="font-semibold text-ink-900">{p.name}</p>
              <p className="mt-1 text-xl font-bold text-ink-900">{formatMoney(p.monthlyPaise)}<span className="text-sm font-normal text-ink-500">/month</span></p>
              <p className="mt-2 text-sm text-ink-600">{p.tagline}</p>
              <p className="mt-2 text-xs text-accent-700">You earn {formatMoney(Math.floor((p.monthlyPaise * commissionPercent) / 100))} on monthly, {formatMoney(Math.floor((p.monthlyPaise * 10 * commissionPercent) / 100))} on yearly</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold text-ink-900">Questions shop owners ask</h2>
        <dl className="mt-4 space-y-4">
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium text-ink-900">{q}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-ink-600">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold text-ink-900">About your earnings</h2>
        <dl className="mt-4 space-y-4">
          {PARTNER_FAQ.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium text-ink-900">{q}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-ink-600">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
