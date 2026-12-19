import type { ReactNode } from 'react';
import { SiteNav } from '@/components/site-nav';

// Public site group: indexable once launched (the root layout still says noindex until then).
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main id="main">{children}</main>
    </>
  );
}
