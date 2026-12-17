// ADR-0011: money is stored and computed as integer paise; formatting happens only here, for display.

const indianGrouping = new Intl.NumberFormat('en-IN');

/**
 * Whole rupees without decimals ("₹1,500"), or with paise only when there are some ("₹1,500.50").
 * Uses Indian digit grouping ("₹1,00,000").
 */
export function formatRupees(paise: number): string {
  if (!Number.isSafeInteger(paise) || paise < 0) {
    throw new RangeError('An amount must be a whole number of paise, 0 or more.');
  }
  const rupees = Math.trunc(paise / 100);
  const rest = paise % 100;
  const decimals = rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`;
  return `₹${indianGrouping.format(rupees)}${decimals}`;
}
