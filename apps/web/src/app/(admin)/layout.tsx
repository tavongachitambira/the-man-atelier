import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Owner console: never indexed, never shared-cached, no referrer. Authentication and authorization in the
// data layer arrive in Slice 3 (ADR-0007); until then this group shows a static placeholder and no data.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <main id="main">{children}</main>;
}
