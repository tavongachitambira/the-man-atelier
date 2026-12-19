import Link from 'next/link';
import { messages } from '@/i18n/messages';

/** The same three links on every public and request page; no current-page marker yet (see HANDOFF). */
export function SiteNav() {
  return (
    <header className="site-header">
      <nav aria-label={messages.nav.label}>
        <ul className="nav-list">
          <li>
            <Link href="/">{messages.nav.home}</Link>
          </li>
          <li>
            <Link href="/services">{messages.nav.services}</Link>
          </li>
          <li>
            <Link href="/book">{messages.nav.times}</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
