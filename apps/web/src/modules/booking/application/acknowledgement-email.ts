import { messages } from '@/i18n/messages';

// The "request received" e-mail (notification-integration.md): the reply window, a summary and the manage
// link; no marketing, no tracking, a plain-text alternative. It deliberately carries none of the guest's own
// text (not even the name): anyone can submit anyone's address, so free text would let a stranger write to
// that person in the business's name.

export interface AcknowledgementFacts {
  readonly reference: string;
  readonly replyBy: string;
  readonly times: readonly { readonly label: string; readonly when: string }[];
  readonly services: readonly {
    readonly name: string;
    readonly duration: string;
    readonly price: string;
  }[];
  readonly estimate: string;
  readonly zone: string;
  readonly link: string;
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export function composeAcknowledgement(facts: AcknowledgementFacts) {
  const copy = messages.email.acknowledgement;
  const times = facts.times.map((time) => `${time.label}: ${time.when}`);
  const services = facts.services.map((s) => `${s.name}, ${s.duration}, ${s.price}`);
  const text = [
    copy.greeting,
    '',
    copy.received(facts.reference),
    copy.replyBy(facts.replyBy),
    '',
    copy.times,
    ...times.map((line) => `- ${line}`),
    '',
    copy.services,
    ...services.map((line) => `- ${line}`),
    '',
    copy.estimate(facts.estimate),
    facts.zone,
    '',
    `${copy.manage}: ${facts.link}`,
    '',
    copy.ignore,
    '',
  ].join('\n');
  const p = (line: string) => `<p>${escapeHtml(line)}</p>`;
  const list = (lines: readonly string[]) =>
    `<ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`;
  const html = [
    '<!doctype html><html lang="en"><body>',
    p(copy.greeting),
    p(copy.received(facts.reference)),
    p(copy.replyBy(facts.replyBy)),
    p(copy.times),
    list(times),
    p(copy.services),
    list(services),
    p(copy.estimate(facts.estimate)),
    p(facts.zone),
    `<p><a href="${escapeHtml(facts.link)}">${escapeHtml(copy.manage)}</a><br>${escapeHtml(facts.link)}</p>`,
    p(copy.ignore),
    '</body></html>',
  ].join('');
  return { subject: copy.subject(facts.reference), text, html };
}
