import {clamp, eio, eo, lerp, P} from './anim';

export function docContract(t: number, a: number) {
  const w = [440, 520, 380, 500, 460, 300], ys = [165, 210, 255, 300, 345, 390];
  let s = `<svg width="640" height="840" viewBox="0 0 640 840"><defs><filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".45"/></filter></defs>
   <g filter="url(#sh)"><rect x="20" y="10" width="600" height="810" rx="28" fill="#fff"/></g>
   <path d="M20 38a28 28 0 0 1 28-28h544a28 28 0 0 1 28 28v72H20z" fill="#E2B94B"/>
   <text x="320" y="82" text-anchor="middle" font-size="54" font-weight="900" fill="#0A1830">عقد اتفاق</text>`;
  ys.forEach((y, i) => { s += `<rect x="${580 - w[i]}" y="${y}" width="${w[i]}" height="16" rx="8" fill="#D5DBEA"/>`; });
  [470, 515, 560].forEach((y, i) => { const ww = [480, 400, 430][i]; s += `<rect x="${580 - ww}" y="${y}" width="${ww}" height="16" rx="8" fill="#D5DBEA"/>`; });
  s += `<rect x="540" y="438" width="40" height="8" rx="4" fill="#E2B94B"/>
   <line x1="360" y1="715" x2="590" y2="715" stroke="#8A94AD" stroke-width="3"/><line x1="50" y1="715" x2="280" y2="715" stroke="#8A94AD" stroke-width="3"/>
   <text x="475" y="768" text-anchor="middle" font-size="36" font-weight="700" fill="#42507A">المالك</text><text x="165" y="768" text-anchor="middle" font-size="36" font-weight="700" fill="#42507A">المطور</text>`;
  const s1 = eio(P(t, a + 2.0, 1.1)), s2 = eio(P(t, a + 3.1, 1.1));
  s += `<path d="M 385 700 C 405 640, 425 745, 445 672 S 480 650, 490 700 S 530 650, 545 690 C 556 708, 575 650, 582 668" fill="none" stroke="#17357A" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - s1}"/>
   <path d="M 70 690 C 92 648, 112 735, 132 682 S 172 640, 182 696 S 222 660, 252 690 C 264 702, 272 660, 282 672" fill="none" stroke="#17357A" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - s2}"/></svg>`;
  return s;
}

export function docPower(t: number, a: number) {
  const sa = a + 2.8;
  const ks = P(t, sa, 0.55), sc = ks <= 0 ? 0 : lerp(2.4, 1, eo(ks)), ro = lerp(-24, -8, eo(ks));
  const burst = P(t, sa + 0.45, 0.7);
  const w = [440, 500, 360, 470, 420];
  let s = `<svg width="640" height="840" viewBox="0 0 640 840"><defs><filter id="sh2"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".45"/></filter></defs>
   <g filter="url(#sh2)"><rect x="20" y="10" width="600" height="810" rx="28" fill="#FFFBEF"/></g>
   <rect x="46" y="36" width="548" height="758" rx="18" fill="none" stroke="#C9A23F" stroke-width="6"/>
   <rect x="62" y="52" width="516" height="726" rx="10" fill="none" stroke="#C9A23F" stroke-width="2"/>
   <circle cx="320" cy="140" r="52" fill="#0A1830"/><circle cx="320" cy="140" r="40" fill="none" stroke="#E2B94B" stroke-width="4"/>
   <path d="M320 112 l9 20 22 2 -17 15 5 22 -19 -12 -19 12 5 -22 -17 -15 22 -2z" fill="#E2B94B"/>
   <text x="320" y="262" text-anchor="middle" font-size="76" font-weight="900" fill="#0A1830">وكالة</text>
   <rect x="250" y="285" width="140" height="6" rx="3" fill="#E2B94B"/>`;
  w.forEach((ww, i) => { s += `<rect x="${560 - ww}" y="${345 + i * 48}" width="${ww}" height="16" rx="8" fill="#D9DDE8"/>`; });
  s += `<line x1="360" y1="705" x2="545" y2="705" stroke="#8A94AD" stroke-width="3"/><text x="452" y="752" text-anchor="middle" font-size="34" font-weight="700" fill="#42507A">التوقيع</text>`;
  if (ks > 0) {
    s += `<g transform="translate(190 640) rotate(${ro}) scale(${sc})" opacity="${clamp(ks * 3)}">
     <path d="M-30 50 l-16 60 34 -16 18 28 14 -66z" fill="#B88F2C"/>
     <circle r="78" fill="#E2B94B"/><circle r="64" fill="none" stroke="#0A1830" stroke-width="3" stroke-dasharray="6 6"/><circle r="52" fill="#F4D983"/>
     <path d="M-24 2 L-6 22 L28 -18" fill="none" stroke="#0A1830" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>
     <circle cx="190" cy="640" r="${80 + 120 * burst}" fill="none" stroke="#E2B94B" stroke-width="${6 * (1 - burst)}" opacity="${burst > 0 ? 1 - burst : 0}"/>`;
  }
  return s + `</svg>`;
}
