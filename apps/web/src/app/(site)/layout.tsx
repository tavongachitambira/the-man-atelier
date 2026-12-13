import type { ReactNode } from 'react';

// Public site group: indexable once launched (the root layout still says noindex until then).
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <main id="main">{children}</main>;
}
