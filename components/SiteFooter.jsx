import Link from 'next/link';
import { Logo } from './Logo.jsx';
import { SITE } from '../lib/site.js';
import { WhatsAppButton } from './WhatsAppButton.jsx';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/#features', label: 'Features' },
      { href: '/#how', label: 'How it works' },
      { href: '/#pricing', label: 'Pricing' },
      { href: '/partners', label: 'Become a partner' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/legal/terms', label: 'Terms' },
      { href: '/legal/privacy', label: 'Privacy policy' },
      { href: '/legal/refunds', label: 'Refunds & cancellation' },
      { href: '/contact', label: 'Contact us' },
      { href: '/account/delete', label: 'Delete your account' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface">
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-[0.28em] right-0 select-none font-display text-[clamp(7rem,24vw,22rem)] font-semibold italic leading-none text-ink-900/[0.035]">
        StoreFlick
      </span>
      <WhatsAppButton />
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">{SITE.description}</p>
          <a
            href={`mailto:${SITE.supportEmail}`}
            className="mt-4 inline-block text-sm font-medium text-brand-900 hover:text-brand-700"
          >
            {SITE.supportEmail}
          </a>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="font-sans text-sm font-bold tracking-wide text-brand-900">{column.title}</h2>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-ink-600 transition-colors hover:text-ink-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-col gap-2 py-6 text-xs font-bold text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {SITE.name}. Made with <span role="img" aria-label="love">❤️</span> in India. By ssiddiq</p>
          <p>Prices in Indian rupees, inclusive of applicable taxes.</p>
        </div>
      </div>
    </footer>
  );
}
