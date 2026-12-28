// Factual catalog references for the modeled U11 23iX positions.
// Each quantity is per drawing position. Numbers on the same row can
// vary by build or side. Dates are catalog production limits.
export interface Variant {
  number: string;
  spec?: string;
  from?: string;
  until?: string;
  ended?: boolean;
}

export function item(title: string, quantity: number, ...variants: (string | Variant)[]) {
  return { title, quantity, variants: variants.map((v) => (typeof v === 'string' ? { number: v } : v)) };
}
