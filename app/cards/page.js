import { loyaltyCall, readLang } from '../../lib/loyalty.js';
import { tr } from '../../lib/loyaltyText.js';
import { CardRow, LoyaltyShell } from '../../components/loyalty/LoyaltyCard.jsx';
import { ForgetMe, SaveCards } from '../../components/loyalty/LoyaltyClient.jsx';

export const metadata = { title: 'My cards', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** Every punch card this browser holds, across StoreFlick shops: rewards ready first. */
export default async function MyCardsPage() {
  const { cards, emailSaved, email } = await loyaltyCall('/cards');
  const lang = await readLang();
  return (
    <LoyaltyShell lang={lang}>
      <h1 className="text-2xl font-bold text-ink-900">{tr(lang, 'My cards')}</h1>
      {cards.length ? (
        <div className="mt-5 space-y-3">{cards.map((card) => <CardRow key={card.cardId} card={card} lang={lang} />)}</div>
      ) : (
        <p className="mt-3 text-ink-700">{tr(lang, 'No cards yet. Scan the QR at a StoreFlick shop when you pay to start one.')}</p>
      )}
      <div className="mt-6 space-y-4">
        {emailSaved ? (
          <p className="text-sm text-ink-600">{tr(lang, 'Saved to {email}. Sign in with it on any phone to see these cards.', { email })}</p>
        ) : (
          <>
            {cards.length ? <SaveCards mode="save" lang={lang} /> : null}
            <SaveCards mode="recover" lang={lang} />
          </>
        )}
        {cards.length || emailSaved ? <ForgetMe lang={lang} /> : null}
      </div>
    </LoyaltyShell>
  );
}
