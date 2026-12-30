import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Fails with the rule and the element for any accessibility violation axe can find in this DOM. Colour
 * contrast needs a real layout engine: the end-to-end test checks it in a browser.
 */
export async function expectNoAxeViolations(element: Element): Promise<void> {
  const { violations } = await axe.run(element, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(
    violations.map(
      (violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' ')}`,
    ),
  ).toEqual([]);
}
