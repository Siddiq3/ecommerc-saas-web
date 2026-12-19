import { notFound } from 'next/navigation';
import { LoyaltyShell } from '../../../components/loyalty/LoyaltyCard.jsx';
import { PunchClaim } from '../../../components/loyalty/LoyaltyClient.jsx';
import { punchToken, readLang } from '../../../lib/loyalty.js';

export const metadata = { title: 'Collect your punch', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

/** What the staff's one-time QR opens. Loading this page spends nothing; the punch is posted from the browser. */
export default async function PunchPage({ params }) {
  const { token } = await params;
  if (!punchToken.safeParse(token).success) notFound();
  const lang = await readLang();
  return (
    <LoyaltyShell lang={lang}>
      <PunchClaim token={token} lang={lang} />
    </LoyaltyShell>
  );
}
