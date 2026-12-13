import type { Metadata } from 'next';
import { messages } from '@/i18n/messages';

export const metadata: Metadata = { title: messages.admin.heading };

export default function AdminPage() {
  return (
    <>
      <h1>{messages.admin.heading}</h1>
      <p>{messages.admin.body}</p>
    </>
  );
}
