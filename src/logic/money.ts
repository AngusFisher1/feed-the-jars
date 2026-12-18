/** Integer number of cents. Never a fractional value. */
export type Cents = number;

export function isCents(n: unknown): n is Cents {
  return typeof n === 'number' && Number.isSafeInteger(n);
}

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 123456 -> "$1,234.56"; -50 -> "-$0.50". Pure integer math, no floats. */
export function formatCents(c: Cents): string {
  const neg = c < 0;
  const abs = Math.abs(c);
  const dollars = Math.floor(abs / 100);
  const cents = abs % 100;
  return `${neg ? '-' : ''}$${groupThousands(String(dollars))}.${String(cents).padStart(2, '0')}`;
}

/** Short form for jar labels: drops ".00" on whole dollars. */
export function formatCentsShort(c: Cents): string {
  return c % 100 === 0 ? formatCents(c).slice(0, -3) : formatCents(c);
}

/**
 * Parse a user-typed dollar amount into cents without float math.
 * Accepts "5000", "$5,000.5", "5000.05". Returns null for anything else
 * (negative, more than 2 decimals, garbage, absurdly large).
 */
export function parseDollars(input: string): Cents | null {
  const s = input.trim().replace(/^\$/, '').replace(/,/g, '').trim();
  const m = /^(\d+)(?:\.(\d{0,2}))?$/.exec(s);
  if (!m) return null;
  const whole = m[1] ?? '0';
  const frac = (m[2] ?? '').padEnd(2, '0');
  if (whole.length > 10) return null;
  return Number(whole) * 100 + Number(frac);
}

/** Cents -> editable string, e.g. 500000 -> "5000.00". */
export function centsToInput(c: Cents): string {
  return `${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}`;
}
