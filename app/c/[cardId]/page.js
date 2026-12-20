import { notFound } from 'next/navigation';
import { BackendError } from '../../../lib/backend.js';
import { cardId as cardIdSchema, loyaltyCall, readLang, redeemQrSvg } from '../../../lib/loyalty.js';
import { CardView, LoyaltyShell } from '../../../components/loyalty/LoyaltyCard.jsx';
import { ReviewHelper, SaveCards } from '../../../components/loyalty/LoyaltyClient.jsx';

export const metadata = { title: 'Your card', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

/** One card, only for the browser that holds it. Anyone else (staff scanning the redeem QR with a phone camera) gets a 404. */
export default async function CardPage({ params, searchParams }) {
  const { cardId } = await params;
  const { new: fresh } = await searchParams;
  if (!cardIdSchema.safeParse(cardId).success) notFound();

  let data;
  try {
    data = await loyaltyCall(`/cards/${cardId}`);
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) notFound();
    throw error;
  }
  const { card, emailSaved, reviewUrl } = data;
  const qrSvg = card.status === 'COMPLETED' ? await redeemQrSvg(card.cardId) : null;
  const lang = await readLang();

  return (
    <LoyaltyShell lang={lang}>
      <CardView card={card} shop={card.shop} qrSvg={qrSvg} fresh={Boolean(fresh)} lang={lang} />
      {!emailSaved ? <div className="mt-5"><SaveCards mode="save" prominent={Boolean(fresh)} lang={lang} /></div> : null}
      {reviewUrl ? <div className="mt-5"><ReviewHelper reviewUrl={reviewUrl} lang={lang} /></div> : null}
    </LoyaltyShell>
  );
}
