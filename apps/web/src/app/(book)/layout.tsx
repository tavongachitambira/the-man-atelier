import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Request flow and manage links: never indexed (frontend-architecture.md §1).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BookLayout({ children }: { children: ReactNode }) {
  return <main id="main">{children}</main>;
}
