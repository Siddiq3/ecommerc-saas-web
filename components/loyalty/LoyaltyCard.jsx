import Link from 'next/link';
import { Logo } from '../Logo.jsx';
import { dateIn, tr } from '../../lib/loyaltyText.js';
import { LanguagePicker } from './LoyaltyClient.jsx';

/** Punch cards on storeflick.in: the page frame, the card itself and the reward ticket. Server components, no state. */

export function LoyaltyShell({ children, lang = 'en' }) {
  return (
    <div className="min-h-dvh bg-canvas" lang={lang}>
      <header className="border-b border-line bg-surface">
        <div className="shell flex h-16 max-w-xl items-center justify-between gap-3">
          <Link href="/cards" aria-label={tr(lang, 'My cards')}><Logo /></Link>
          <div className="flex items-center gap-3">
            <LanguagePicker lang={lang} />
            <Link href="/cards" className="text-sm font-semibold text-ink-700 underline-offset-4 hover:underline">{tr(lang, 'My cards')}</Link>
          </div>
        </div>
      </header>
      <main id="main" className="shell max-w-xl py-6">{children}</main>
    </div>
  );
}

const DAY = 86_400_000;
const FALLBACK = '#e2511e';

export function GiftIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
      <path d="M5.5 12.5v7a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-7M12 8.5v12" />
      <path d="M12 8.5S10.8 4 8.3 4a2.2 2.2 0 0 0 0 4.5H12Zm0 0S13.2 4 15.7 4a2.2 2.2 0 0 1 0 4.5H12Z" />
    </svg>
  );
}

/**
 * The card as the customer would hold it. A punch is a hole through the card; the last slot is the reward.
 * `fresh` plays the punch on the newest hole once. `count` 0 shows a blank card (the shop page).
 */
export function PunchCard({ shop, terms, count, fresh = false, spent = false, footer, lang = 'en' }) {
  const target = terms.target;
  const cols = target <= 5 ? target : target <= 8 ? 4 : 5;
  return (
    <article
      className={`punch-card rounded-[1.25rem] p-5 ${spent ? 'punch-card--spent' : ''}`}
      style={{ '--card': terms.colour ?? FALLBACK }}
      aria-label={tr(lang, '{shop}: {count} of {target} punches', { shop: shop.name, count, target })}
    >
      <header className="flex items-center gap-3">
        {shop.logoUrl ? <img src={shop.logoUrl} alt="" className="h-11 w-11 shrink-0 rounded-full bg-white object-cover ring-2 ring-white/30" /> : null}
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl font-bold leading-tight tracking-tight text-white">{shop.name}</h1>
          <p className="truncate text-sm text-white/80">{terms.name}</p>
        </div>
      </header>

      <ol className="mt-6 grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: target }, (_, i) => {
          const punched = i < count;
          const reward = i === target - 1;
          const cls = punched
            ? `punch-slot punch-slot--hole ${fresh && i === count - 1 ? 'punch-slot--new' : ''}`
            : `punch-slot ${reward ? 'punch-slot--reward' : ''}`;
          return (
            <li key={i} className={cls}>
              {punched ? null : reward ? <GiftIcon /> : i + 1}
            </li>
          );
        })}
      </ol>

      <footer className="punch-rule mt-6 flex items-end justify-between gap-4 pt-4 text-sm">
        <p className="min-w-0">
          <span className="block text-white/75">{tr(lang, 'Reward')}</span>
          <span className="block font-semibold text-white">{terms.rewardText}</span>
        </p>
        {footer ? <p className="shrink-0 text-right text-white/80">{footer}</p> : null}
      </footer>
    </article>
  );
}

/** The reward, ready to hand over: what it is, the QR the staff scan, and the code if their camera fails. */
function RewardTicket({ card, qrSvg, lang }) {
  return (
    <section className="reward-ticket mt-5" aria-labelledby="reward-heading">
      <div className="reward-ticket__top px-6 pb-6 pt-6 text-center">
        <p className="flex items-center justify-center gap-2 text-sm font-semibold text-success">
          <GiftIcon className="h-4 w-4" /> {tr(lang, 'Reward ready')}
        </p>
        <h2 id="reward-heading" className="mt-2 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-ink-900">
          {card.terms.rewardText}
        </h2>
        <p className="mt-2 text-sm text-ink-600">{tr(lang, 'Use by {date}', { date: dateIn(card.rewardExpiresAt, lang) })}</p>
      </div>
      <div className="reward-ticket__bottom px-6 pb-6 pt-6 text-center">
        {qrSvg ? <div className="mx-auto w-52" dangerouslySetInnerHTML={{ __html: qrSvg }} /> : null}
        <p className="mt-3 text-sm text-ink-600">{tr(lang, 'Show this to the staff, or tell them the code')}</p>
        <p className="mt-1 text-4xl font-bold tracking-[0.18em] text-ink-900 tabular-nums">{card.redeemCode}</p>
      </div>
    </section>
  );
}

/** One card. `qrSvg` is only passed for a reward that is ready, and is SVG this server generated from the card's URL. */
export function CardView({ card, shop, qrSvg, fresh = false, lang = 'en' }) {
  const { terms, count, status } = card;
  const left = terms.target - count;
  const expiringSoon = status === 'ACTIVE' && new Date(card.expiresAt).getTime() - Date.now() < 14 * DAY;

  const heading = {
    ACTIVE: fresh ? tr(lang, 'Punch added') : left === 1 ? tr(lang, '1 more punch to go') : tr(lang, '{n} more punches to go', { n: left }),
    COMPLETED: fresh ? tr(lang, 'Card full!') : null,
    REDEEMED: tr(lang, 'Reward used'),
    EXPIRED: tr(lang, 'This card has expired'),
  }[status];
  const sub = status === 'ACTIVE' && fresh
    ? tr(lang, '{count} of {target}. {left} more for {reward}.', { count, target: terms.target, left, reward: terms.rewardText })
    : status === 'REDEEMED' ? tr(lang, 'On {date}. Your next punch at this shop starts a new card.', { date: dateIn(card.redeemedAt, lang) })
      : status === 'EXPIRED' ? tr(lang, 'Your next punch at this shop starts a new card.') : null;

  return (
    <>
      {heading ? (
        <div className="mb-5">
          <p className={`font-display text-2xl font-bold tracking-tight ${status === 'EXPIRED' ? 'text-ink-700' : 'text-ink-900'}`} role={fresh ? 'status' : undefined}>
            {heading}
          </p>
          {sub ? <p className="mt-1 text-ink-600">{sub}</p> : null}
        </div>
      ) : null}

      <PunchCard
        shop={shop}
        terms={terms}
        count={count}
        fresh={fresh}
        lang={lang}
        spent={status === 'REDEEMED' || status === 'EXPIRED'}
        footer={status === 'ACTIVE' ? (
          <span className={expiringSoon ? 'font-semibold text-white' : undefined}>{tr(lang, 'Valid till {date}', { date: dateIn(card.expiresAt, lang) })}</span>
        ) : null}
      />
      {terms.ruleText ? <p className="mt-3 px-1 text-sm text-ink-600">{terms.ruleText}</p> : null}
      {expiringSoon ? <p className="mt-2 px-1 text-sm font-semibold text-warning">{tr(lang, 'This card runs out soon. Fill it by {date}.', { date: dateIn(card.expiresAt, lang) })}</p> : null}

      {status === 'COMPLETED' ? <RewardTicket card={card} qrSvg={qrSvg} lang={lang} /> : null}
    </>
  );
}

/** A row on the My cards list: a small copy of the card, then the shop and where the card stands. */
export function CardRow({ card, lang = 'en' }) {
  const { terms, status, count } = card;
  const spent = status === 'REDEEMED' || status === 'EXPIRED';
  const state = {
    COMPLETED: <span className="font-semibold text-success">{tr(lang, 'Reward ready')}</span>,
    ACTIVE: <span className="text-ink-700">{tr(lang, '{n} more to go', { n: terms.target - count })}</span>,
    REDEEMED: <span className="text-ink-500">{tr(lang, 'Reward used')}</span>,
    EXPIRED: <span className="text-ink-500">{tr(lang, 'Expired')}</span>,
  }[status];
  return (
    <Link
      href={`/c/${card.cardId}`}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 pr-4 transition-colors hover:border-line-strong"
    >
      <span
        className={`punch-card grid h-12 w-[4.5rem] shrink-0 place-items-center rounded-[0.5rem] text-sm font-bold tabular-nums ${spent ? 'punch-card--spent' : ''}`}
        style={{ '--card': terms.colour ?? FALLBACK, boxShadow: '0 1px 2px rgb(16 16 20 / 0.18)' }}
        aria-hidden="true"
      >
        {status === 'COMPLETED' ? <GiftIcon /> : `${count}/${terms.target}`}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink-900">{card.shop.name}</span>
        <span className="block truncate text-sm text-ink-600">{terms.rewardText}</span>
      </span>
      <span className="shrink-0 text-right text-sm">{state}</span>
    </Link>
  );
}
