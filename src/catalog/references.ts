import type { Plate } from './catalogueSources.ts';
export type { Plate };

// German ETK groups the European left-hand-drive U11 23iX under model
// 62969. March 2025 is a browsing preset, not a VIN-based build date.
export const germanCatalog =
  'https://www.bmw-etk.info/teile-katalog/BMW/A/cat/VT/U11/SAV/X1%2023iX/ECE/L/N/2025/03/62969/';
const diagrams =
  'https://www.bmw-etk.info/teile-katalog/prd/BMW/VT/P/U11/SAV/X1%2023iX/ECE/L/N/2025/03/62969/';
// This ETK edition returns empty tables for these exact plates. Preserve
// the callout and diagram ID on RealOEM's German-language route instead.
const realOemOnly = new Set<Plate>([
  '11_7898',
  '12_3513',
  '12_3493',
  '11_9084',
  '27_0279',
  '27_0280',
  '28_0105',
  '28_0159',
  '31_0395',
  '33_3325',
  '61_9871',
]);

export function references(plates: readonly Plate[], callout = '') {
  return plates.map((code, i) => {
    const realOEM =
      'https://www.realoem.com/bmw/de/showparts?diagId=' + code + '&id=61EE-EUR---U11-BMW-X1+23iX';
    const drawing = realOemOnly.has(code) ? realOEM : diagrams + code.slice(0, 2) + '/' + code + '/';
    return { code, position: i === 0 ? callout : '', realOEM, drawing };
  });
}
