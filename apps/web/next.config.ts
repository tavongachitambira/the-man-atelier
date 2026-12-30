import path from 'node:path';
import { loadEnvConfig } from '@next/env';
import type { NextConfig } from 'next';

// One root-level .env.local for the whole monorepo (docs/10-development/environment-setup.md).
// Next.js only reads env files from the app directory by default, so load the root explicitly.
loadEnvConfig(path.resolve(process.cwd(), '../..'));

// Baseline security headers (docs/08-security-and-compliance/security-overview.md, SEC-013).
// The nonce-based Content-Security-Policy is deferred: it forces dynamic rendering and needs the proxy
// file, which conflicts with static generation of public pages (frontend-architecture.md §2, §11).
// See docs/12-maintenance/technical-debt.md.
const baselineHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

// Personal and owner pages: never indexed, never cached, no referrer (frontend-architecture.md §11).
const privatePageHeaders = [
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'Cache-Control', value: 'private, no-store' },
];

// The manage page posts a form. Without JavaScript, a browser posts from a "no-referrer" page with
// "Origin: null", which the cross-site check on Server Actions rightly refuses. "strict-origin" sends a real
// Origin and still never sends the path, so the token in the address goes nowhere (SEC-004).
const managePageHeaders = privatePageHeaders.map((header) =>
  header.key === 'Referrer-Policy' ? { ...header, value: 'strict-origin' } : header,
);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@repo/database', '@repo/validators'],
  // Next.js expects a function that returns a promise; there is nothing to await here.
  headers: () =>
    Promise.resolve([
      { source: '/:path*', headers: baselineHeaders },
      { source: '/admin/:path*', headers: privatePageHeaders },
      { source: '/manage/:path*', headers: managePageHeaders },
      // Shows the reference and the manage link of the request just sent.
      { source: '/book/received', headers: privatePageHeaders },
    ]),
};

export default nextConfig;
