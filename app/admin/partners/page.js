import Link from 'next/link';
import { Logo } from '../../../components/Logo.jsx';
import { AdminPartners } from '../../../components/AdminPartners.jsx';
import { hasAdminSession } from '../../../lib/admin.js';

export const metadata = {
  title: 'Admin · Partners',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
};

export const dynamic = 'force-dynamic';

/** Internal: partner applications, codes and commission payouts. Not linked from the public site. */
export default async function AdminPartnersPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="shell flex h-16 items-center gap-6">
          <Logo />
          <nav className="ml-auto flex gap-4 text-sm">
            <Link href="/admin" className="text-ink-500 hover:text-ink-900">Sellers</Link>
            <span className="font-medium text-ink-900">Partners</span>
          </nav>
        </div>
      </header>
      <main id="main" className="shell py-8">
        <AdminPartners signedIn={await hasAdminSession()} />
      </main>
    </div>
  );
}
