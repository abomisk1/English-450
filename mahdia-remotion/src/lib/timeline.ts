import {clamp, eb, eio, lerp, P} from './anim';

/** بدايات مراحل خارطة الطريق الخمس (ثوانٍ) */
export const STARTS = [30, 35, 40, 47, 52];
const NAMES = [['توقيع', 'العقد'], ['إصدار', 'الوكالة'], ['مكتب هندسي', 'ورخصة'], ['بدء', 'التنفيذ'], ['فرز واستلام', 'الوحدات']];

/** الخط الزمني الذهبي: يظهر وسط الشاشة في المشهد 4 ثم يصعد إلى أعلى الشاشة ويتقدم مع كل مرحلة */
export function timeline(t: number, b = 25, starts: number[] = STARTS): {html: string; op: number} {
  const op = clamp((t - (b + 0.2)) / 0.5);
  if (op <= 0) return {html: '', op: 0};
  const m = eio(P(t, b + 4.5, 0.9));
  const cy = lerp(960, 135, m), sp = lerp(220, 200, m), r = lerp(44, 34, m);
  const x = (k: number) => 540 + (2 - k) * sp;
  const draw = eio(P(t, b + 1.4, 1.6));
  let F = 0;
  for (let i = 1; i < 5; i++) F += 0.25 * eio(P(t, starts[i] - 0.1, 0.9));
  let cur = -1;
  for (let i = 0; i < 5; i++) if (t >= starts[i] + 0.3) cur = i;
  const x0 = x(0), x4 = x(4);
  const ex0 = 540 + (x0 - 540) * draw, ex4 = 540 + (x4 - 540) * draw;
  let s = `<defs><linearGradient id="tg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#E2B94B"/><stop offset="1" stop-color="#F4D983"/></linearGradient></defs>
   <line x1="${ex4}" y1="${cy}" x2="${ex0}" y2="${cy}" stroke="rgba(226,185,75,.3)" stroke-width="10" stroke-linecap="round"/>`;
  if (F > 0 || cur >= 0) s += `<line x1="${x0}" y1="${cy}" x2="${x0 - (x0 - x4) * F}" y2="${cy}" stroke="url(#tg)" stroke-width="10" stroke-linecap="round"/>`;
  else if (draw > 0) s += `<line x1="${ex4}" y1="${cy}" x2="${ex0}" y2="${cy}" stroke="url(#tg)" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
  const lab = 1 - clamp(m * 3);
  for (let k = 0; k < 5; k++) {
    const pop = t < b + 5 ? eb(P(t, b + 1.6 + 0.12 * Math.abs(k - 2), 0.5)) : 1;
    const act = k <= cur, isC = k === cur;
    s += `<g transform="translate(${x(k)} ${cy}) scale(${pop})">`;
    if (isC) s += `<circle r="${r + 6 + 8 * Math.sin(t * 5)}" fill="none" stroke="#F4D983" stroke-opacity=".5" stroke-width="3"/>`;
    s += `<circle r="${r}" fill="${act ? '#E2B94B' : '#0A1830'}" stroke="#E2B94B" stroke-width="5"/>
      <text y="${r * 0.38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="900" fill="${act ? '#0A1830' : '#E2B94B'}">${k + 1}</text></g>`;
    if (lab > 0) s += `<g opacity="${lab * pop}" font-size="30" font-weight="700" fill="#fff" text-anchor="middle"><text x="${x(k)}" y="${cy + r + 52}">${NAMES[k][0]}</text><text x="${x(k)}" y="${cy + r + 90}">${NAMES[k][1]}</text></g>`;
  }
  return {html: s, op};
}
