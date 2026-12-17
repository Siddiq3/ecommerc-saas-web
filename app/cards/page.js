import { loyaltyCall } from '../../lib/loyalty.js';
import { CardRow, LoyaltyShell } from '../../components/loyalty/LoyaltyCard.jsx';
import { ForgetMe, SaveCards } from '../../components/loyalty/LoyaltyClient.jsx';

export const metadata = { title: 'My cards', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** Every punch card this browser holds, across StoreFlick shops: rewards ready first. */
export default async function MyCardsPage() {
  const { cards, emailSaved, email } = await loyaltyCall('/cards');
  return (
    <LoyaltyShell>
      <h1 className="text-2xl font-bold text-ink-900">My cards</h1>
      {cards.length ? (
        <div className="mt-5 space-y-3">{cards.map((card) => <CardRow key={card.cardId} card={card} />)}</div>
      ) : (
        <p className="mt-3 text-ink-700">No cards yet. Scan the QR at a StoreFlick shop when you pay to start one.</p>
      )}
      <div className="mt-6 space-y-4">
        {emailSaved ? (
          <p className="text-sm text-ink-600">Saved to {email}. Sign in with it on any phone to see these cards.</p>
        ) : (
          <>
            {cards.length ? <SaveCards mode="save" /> : null}
            <SaveCards mode="recover" />
          </>
        )}
        {cards.length || emailSaved ? <ForgetMe /> : null}
      </div>
    </LoyaltyShell>
  );
}
