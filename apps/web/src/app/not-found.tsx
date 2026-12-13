import Link from 'next/link';
import { messages } from '@/i18n/messages';

export default function NotFound() {
  return (
    <main id="main">
      <h1>{messages.notFound.heading}</h1>
      <p>{messages.notFound.body}</p>
      <p>
        <Link href="/">{messages.notFound.homeLink}</Link>
      </p>
    </main>
  );
}
