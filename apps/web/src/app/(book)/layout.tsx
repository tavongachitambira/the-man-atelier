import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteNav } from '@/components/site-nav';

// Request flow and manage links: never indexed (frontend-architecture.md §1).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BookLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main id="main">{children}</main>
    </>
  );
}
