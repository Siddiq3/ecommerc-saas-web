import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  /**
   * Pin the repository root.
   *
   * Next walks up looking for a lockfile to decide what to trace into the build output.
   * There is an unrelated package-lock.json in the home directory above this repo, which
   * it was picking instead — so the root is stated rather than inferred.
   */
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
          {
            /**
             * The Cashfree checkout SDK is loaded from their CDN and opens its own iframe,
             * so its origins are allowed explicitly rather than by loosening the policy.
             * Both the production and sandbox hosts are listed because the environment is
             * chosen per deployment. Nothing else third-party is permitted.
             */
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Next's development runtime evaluates its source maps. Keep this
              // allowance local to development; production retains the strict policy.
              `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://sdk.cashfree.com`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "connect-src 'self' https://api.cashfree.com https://sandbox.cashfree.com https://*.cashfree.com",
              "frame-src https://payments.cashfree.com https://sandbox.cashfree.com https://*.cashfree.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              // Cashfree's checkout posts a form from our page to api.cashfree.com to open its window.
              "form-action 'self' https://api.cashfree.com https://sandbox.cashfree.com https://*.cashfree.com",
            ].join('; '),
          },
        ],
      },
      {
        // The punch card and shop pages may use the microphone, for the Google review box's speech button.
        // Later rules win, so this overrides the site-wide microphone=() for these paths only.
        source: '/:dir(c|l)/:id',
        headers: [{ key: 'Permissions-Policy', value: 'geolocation=(), microphone=(self), camera=()' }],
      },
      {
        // The billing page carries account context; it must never be cached anywhere. Its
        // URL holds the one-time handoff code until the client clears it, so it also
        // sends no Referer at all.
        source: '/billing',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ];
  },
};

export default nextConfig;
