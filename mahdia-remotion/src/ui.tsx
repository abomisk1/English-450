import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {clamp, eio, P, rise} from './lib/anim';

export const GOLD = '#E2B94B', GOLDL = '#F4D983', NAVY = '#0A1830';

const ar = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
const la = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const fontCss = () => [400, 700, 900].map((w) =>
  `@font-face{font-family:Cairo;font-weight:${w};src:url(${staticFile(`fonts/ar${w}.woff2`)});unicode-range:${ar}}
   @font-face{font-family:Cairo;font-weight:${w};src:url(${staticFile(`fonts/la${w}.woff2`)});unicode-range:${la}}`).join('\n');

export const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([400, 700, 900].map((w) => document.fonts.load(`${w} 40px Cairo`, 'مشروع 123'))).then(() => continueRender(h));
  }, [h]);
  return <style>{fontCss()}</style>;
};

export const A = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
export const Num: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>;
export const L: React.FC<{top: number; size: number; w?: number; color?: string; lh?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({top, size, w = 700, color = '#fff', lh = 1.3, style, children}) =>
    <div style={A({left: 0, right: 0, top, textAlign: 'center', fontSize: size, fontWeight: w, color, lineHeight: lh, ...style})}>{children}</div>;

export const Scene: React.FC<{t: number; a: number; b: number; total: number; children: React.ReactNode}> = ({t, a, b, total, children}) => {
  const i = a <= 0 ? clamp(t / 0.5) : clamp((t - (a - 0.3)) / 0.6);
  const o = b >= total ? 1 : clamp((b + 0.3 - t) / 0.6);
  const op = eio(Math.min(i, o));
  if (op <= 0) return null;
  const out = b < total ? P(t, b - 0.3, 0.6) : 0;
  const inn = a > 0 ? 1 - P(t, a - 0.3, 0.9) : 0;
  return <div style={A({inset: 0, opacity: op, transform: `translateY(${-30 * eio(out) + 24 * eio(inn)}px) scale(${1 + 0.012 * eio(inn)})`})}>{children}</div>;
};

export const Svg: React.FC<{html: string; style?: React.CSSProperties}> = ({html, style}) =>
  <svg style={A({left: 0, top: 0, ...style})} width={1080} height={1920} viewBox="0 0 1080 1920" dangerouslySetInnerHTML={{__html: html}} />;

export const Card: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) =>
  <div style={A({borderRadius: 40, background: 'linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03))', border: '3px solid rgba(226,185,75,.55)', boxShadow: '0 24px 60px rgba(0,0,0,.35)', textAlign: 'center', ...style})}>{children}</div>;
export const Tag: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <div style={{display: 'inline-block', padding: '4px 34px', border: `3px solid ${GOLD}`, borderRadius: 40, fontSize: 34, fontWeight: 700, color: GOLDL, ...style}}>{children}</div>;

export const Hdr: React.FC<{t: number; a: number; n: string; title: string; sub: React.ReactNode; pill: string}> = ({t, a, n, title, sub, pill}) => {
  const it = (d: number): React.CSSProperties => rise(t, a + 0.4 + d, 0.6, 32);
  return <div style={A({left: 0, right: 0, top: 215, textAlign: 'center'})}>
    <div style={it(0)}><Tag>{pill}</Tag></div>
    <div style={{...it(0.25), fontSize: 130, fontWeight: 900, color: GOLD, lineHeight: 1.1}}>{n}</div>
    <div style={{...it(0.5), fontSize: 78, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{title}</div>
    <div style={{...it(0.75), fontSize: 46, fontWeight: 700, lineHeight: 1.4, color: 'rgba(255,255,255,.85)'}}>{sub}</div>
  </div>;
};

export const icon = (inner: string, size = 90) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" stroke="#E2B94B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
export const IC = {
  land: '<path d="M8 74 L50 54 L92 74"/><path d="M8 74 L50 94 L92 74"/><path d="M50 54 V20"/><path d="M50 20 L72 30 L50 40"/>',
  build: '<path d="M14 92 H86"/><path d="M26 92 V30 H54 V92"/><path d="M26 18 H92"/><path d="M40 18 V30"/><path d="M84 18 V32"/><path d="M34 44 H46 M34 58 H46 M34 72 H46"/>',
  fees: '<rect x="22" y="12" width="56" height="76" rx="8"/><path d="M34 34 H66 M34 50 H66 M34 66 H54"/>',
  sell: '<path d="M10 52 L40 26 L70 52"/><path d="M18 46 V86 H62 V46"/><path d="M80 20 L94 34 L74 66 L58 50 Z"/><circle cx="80" cy="30" r="3"/>',
  rent: '<circle cx="30" cy="50" r="18"/><path d="M48 50 H92"/><path d="M76 50 V64 M88 50 V60"/>',
};
