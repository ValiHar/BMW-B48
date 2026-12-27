import { icons } from './icons.js';
export const $ = (s) => document.getElementById(s);
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
export const icon = (i, d = 21) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" width="' +
  d +
  '" height="' +
  d +
  '" aria-hidden="true">' +
  icons[i] +
  '</svg>';
export const setButton = (id, ic, title) => {
  let b = $(id);
  b.title = title;
  b.setAttribute('aria-label', title);
  b.innerHTML = icon(ic);
};
