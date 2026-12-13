import Link from 'next/link';
import { messages } from '@/i18n/messages';

export default function HomePage() {
  return (
    <>
      <h1>{messages.home.heading}</h1>
      <p>{messages.home.body}</p>
      <p>
        <Link href="/book">{messages.home.bookLink}</Link>
      </p>
    </>
  );
}
