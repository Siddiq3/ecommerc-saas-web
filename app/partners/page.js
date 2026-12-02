import { Logo } from '../../components/Logo.jsx';
import { PartnerPortal } from '../../components/PartnerPortal.jsx';
import { hasPartnerSession } from '../../lib/partner.js';

export const metadata = {
  title: 'Partners — earn by helping shops go online',
  description: 'Join the StoreFlick partner programme: part-time, from anywhere, commission on every shop you bring.',
};

export const dynamic = 'force-dynamic';

export default async function PartnersPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="shell flex h-16 items-center">
          <Logo />
          <span className="ml-auto text-sm text-ink-500">Partners</span>
        </div>
      </header>
      <main id="main" className="shell py-10 sm:py-16">
        <PartnerPortal signedIn={await hasPartnerSession()} />
      </main>
    </div>
  );
}
