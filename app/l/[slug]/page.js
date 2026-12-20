import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackendError } from '../../../lib/backend.js';
import { loyaltyCall, readLang, shopSlug } from '../../../lib/loyalty.js';
import { tr } from '../../../lib/loyaltyText.js';
import { LoyaltyShell, PunchCard } from '../../../components/loyalty/LoyaltyCard.jsx';
import { ReviewHelper } from '../../../components/loyalty/LoyaltyClient.jsx';

export const metadata = { title: 'Punch card', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** The Shop QR on the counter poster: what the shop offers, and this browser's card there. It never gives a punch. */
export default async function ShopCardPage({ params }) {
  const { slug } = await params;
  if (!shopSlug.safeParse(slug).success) notFound();

  let data;
  try {
    data = await loyaltyCall(`/shops/${slug}`);
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) notFound();
    throw error;
  }
  const { shop, program, card, reviewUrl } = data;
  const lang = await readLang();
  const cardLink = card ? ({
    COMPLETED: tr(lang, 'Your reward is ready'),
    ACTIVE: tr(lang, 'Your card: {count} of {target}', { count: card.count, target: card.terms.target }),
  }[card.status] ?? tr(lang, 'See your last card')) : null;

  if (!program) {
    return (
      <LoyaltyShell lang={lang}>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900">{shop.name}</h1>
        <p className="mt-2 text-ink-700">{tr(lang, 'This shop is not running a punch card right now.')}</p>
        {card ? <Link href={`/c/${card.cardId}`} className="btn btn-secondary mt-5 inline-block">{cardLink}</Link> : null}
      </LoyaltyShell>
    );
  }

  const paused = program.status === 'PAUSED';
  return (
    <LoyaltyShell lang={lang}>
      <p className="mb-5 text-balance font-display text-2xl font-bold leading-snug tracking-tight text-ink-900">
        {tr(lang, 'Collect {target} punches, get {reward}.', { target: program.target, reward: program.rewardText })}
      </p>
      <PunchCard shop={shop} terms={program} count={0} spent={paused} lang={lang} />
      <div className="mt-5 space-y-2 px-1 text-ink-700">
        {program.ruleText ? <p className="text-sm text-ink-600">{program.ruleText}</p> : null}
        <p>{tr(lang, paused
          ? 'This shop has paused its punch card for now.'
          : 'Ask the staff for your punch QR when you pay, and scan it with your phone camera. No app, no sign-up.')}</p>
      </div>
      {card ? (
        <Link href={`/c/${card.cardId}`} className="btn btn-primary mt-6 block text-center">{cardLink}</Link>
      ) : null}
      {card && !['ACTIVE', 'COMPLETED'].includes(card.status) ? (
        <p className="mt-2 text-center text-sm text-ink-600">{tr(lang, 'Your next punch at this shop starts a new card.')}</p>
      ) : null}
      {reviewUrl ? <div className="mt-6"><ReviewHelper reviewUrl={reviewUrl} lang={lang} /></div> : null}
    </LoyaltyShell>
  );
}
