import type { Metadata } from 'next';
import Link from 'next/link';
import { messages } from '@/i18n/messages';

export const metadata: Metadata = { title: messages.book.heading };

export default function BookPage() {
  return (
    <>
      <h1>{messages.book.heading}</h1>
      <p>{messages.book.body}</p>
      <p>
        <Link href="/">{messages.book.homeLink}</Link>
      </p>
    </>
  );
}
