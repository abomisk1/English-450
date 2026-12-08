export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const P = (t: number, s: number, d: number) => clamp((t - s) / d);
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eb = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const fmt = (n: number, d = 0) =>
  n.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
export const mix = (c1: string, c2: string, k: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = h(c1), b = h(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join('');
};
/** ظهور مع صعود خفيف */
export const rise = (t: number, s: number, d = 0.7, dy = 50): React.CSSProperties => {
  const k = eo(P(t, s, d));
  return {opacity: k, transform: `translateY(${(1 - k) * dy}px)`};
};
import type React from 'react';
