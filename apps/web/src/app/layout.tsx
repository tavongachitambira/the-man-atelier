import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { messages } from '@/i18n/messages';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: messages.site.title, template: `%s | ${messages.site.title}` },
  description: messages.site.description,
  // Development build: keep every page out of search engines until the launch checklist (Slice 5)
  // removes this line. Personal and owner pages stay noindex permanently (their own layouts).
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          {messages.a11y.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
