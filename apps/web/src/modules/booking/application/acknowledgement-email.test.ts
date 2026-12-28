import { describe, expect, it } from 'vitest';
import { composeAcknowledgement, type AcknowledgementFacts } from './acknowledgement-email';

const facts: AcknowledgementFacts = {
  reference: 'ABCD-EFGH',
  replyBy: 'Wednesday 16 December, 10:00 am',
  times: [{ label: 'First choice', when: 'Wednesday 16 December, 10:00 am' }],
  services: [{ name: 'Cut & <Colour> "Special"', duration: '1 hr', price: '₹1,000' }],
  estimate: '₹1,000',
  zone: 'All times are in India Standard Time.',
  link: 'https://example.com/manage/TOKEN_abc-123',
};

describe('composeAcknowledgement', () => {
  const email = composeAcknowledgement(facts);

  it('has a subject with the reference and both bodies with the same facts', () => {
    expect(email.subject).toBe('Your appointment request ABCD-EFGH');
    for (const body of [email.text, email.html]) {
      expect(body).toContain('ABCD-EFGH');
      expect(body).toContain('Wednesday 16 December');
      expect(body).toContain('Nothing is booked until then');
      expect(body).toContain(facts.link);
      expect(body).toContain('ignore this email');
    }
    expect(email.text).toContain('- Cut & <Colour> "Special", 1 hr, ₹1,000');
  });

  it('escapes everything it puts into HTML', () => {
    expect(email.html).toContain('Cut &amp; &lt;Colour&gt; &quot;Special&quot;');
    expect(email.html).not.toContain('<Colour>');
  });

  it('has no tracking: one link (the manage link), no images and no scripts', () => {
    expect(email.html.match(/<a /g)).toHaveLength(1);
    expect(email.html).not.toMatch(/<img|<script|<iframe|<link/);
    expect(email.html.match(/https?:\/\//g)).toHaveLength(2); // the link and its visible text
  });
});
