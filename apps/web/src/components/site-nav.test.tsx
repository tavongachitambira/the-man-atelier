import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SiteNav } from './site-nav';

describe('SiteNav', () => {
  it('is a labelled navigation landmark with the three public links, in reading order', () => {
    const html = renderToStaticMarkup(<SiteNav />);
    expect(html).toContain('<nav aria-label="Main">');
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(hrefs).toEqual(['/', '/services', '/book']);
  });
});
