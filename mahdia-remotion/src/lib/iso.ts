import {clamp, eo, lerp, mix, P} from './anim';

// ---------- هندسة إيزومترية موحّدة لجميع مشاهد المبنى ----------
export const O: [number, number] = [540, 1330];
export const EX: [number, number] = [250, 145];
export const EY: [number, number] = [-250, 145];
export type V2 = [number, number];
export const Pt = (u: number, v: number, z: number): V2 => [
  O[0] + u * EX[0] + v * EY[0],
  O[1] + u * EX[1] + v * EY[1] - z,
];
const pts = (a: V2[]) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
export const poly = (a: V2[], at: string) => `<polygon points="${pts(a)}" ${at}/>`;
export const lq = (u0: number, u1: number, z0: number, z1: number): V2[] =>
  [Pt(u0, 1, z0), Pt(u1, 1, z0), Pt(u1, 1, z1), Pt(u0, 1, z1)];
export const rq = (v0: number, v1: number, z0: number, z1: number): V2[] =>
  [Pt(1, v0, z0), Pt(1, v1, z0), Pt(1, v1, z1), Pt(1, v0, z1)];
export const line = (a: V2, b: V2, at: string) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${at}/>`;
const ST = 'stroke="#0A1830" stroke-opacity=".4" stroke-width="3" stroke-linejoin="round"';
export const ZS = [0, 100, 180, 260, 340, 420, 500];

export const plinth = (k: number) =>
  poly([Pt(0, 1, 0), Pt(1, 1, 0), Pt(1, 1, -24), Pt(0, 1, -24)], `fill="#8A97B5" opacity="${k}" ${ST}`) +
  poly([Pt(1, 1, 0), Pt(1, 0, 0), Pt(1, 0, -24), Pt(1, 1, -24)], `fill="#7A5E1C" opacity="${k}" ${ST}`);
export const groundShadow = (k: number) =>
  `<ellipse cx="${O[0]}" cy="${O[1] + 170}" rx="470" ry="150" fill="rgba(0,0,0,.28)" opacity="${k}"/>`;

/** مبنى مصمت: h الارتفاع، det ظهور التفاصيل، hlA إبراز الشقق، hlS إبراز المحلات */
export function building(h: number, det: number, hlA: number, hlS: number, bays: number[][] = [[0.07, 0.46], [0.54, 0.93]]) {
  let s = plinth(1);
  s += poly([Pt(0, 1, 0), Pt(1, 1, 0), Pt(1, 1, h), Pt(0, 1, h)], `fill="#E3EAF6" ${ST}`);
  s += poly([Pt(1, 1, 0), Pt(1, 0, 0), Pt(1, 0, h), Pt(1, 1, h)], `fill="#BF9630" ${ST}`);
  s += poly([Pt(0, 0, h), Pt(1, 0, h), Pt(1, 1, h), Pt(0, 1, h)], `fill="#F4D983" ${ST}`);
  if (h > 100) {
    const l = 'stroke="#0A1830" stroke-opacity=".35" stroke-width="3"';
    s += line(Pt(0, 1, 100), Pt(1, 1, 100), l) + line(Pt(1, 1, 100), Pt(1, 0, 100), l);
  }
  if (det > 0) {
    for (let i = 0; i < 5; i++) { // 5 أدوار × واجهتان = 10 شقق
      const z0 = 100 + 80 * i + 17, z1 = z0 + 46;
      const k = clamp((h - z1) / 30) * det;
      if (k <= 0) continue;
      const col = mix('#1B3A70', '#F4D983', hlA);
      const w = `stroke="#0A1830" stroke-width="3"`;
      s += poly(lq(0.2, 0.8, z0, z1), `fill="${col}" opacity="${k}" ${w}`);
      s += poly(rq(0.2, 0.8, z0, z1), `fill="${col}" opacity="${k}" ${w}`);
      s += line(Pt(0.5, 1, z0), Pt(0.5, 1, z1), `${w} opacity="${k}"`) + line(Pt(1, 0.5, z0), Pt(1, 0.5, z1), `${w} opacity="${k}"`);
    }
    const k = clamp((h - 90) / 20) * det; // 4 محلات: ناحيتان × واجهتان
    if (k > 0) {
      const sc = mix('#2C5AA8', '#FFF3C4', hlS);
      const aw = mix('#F4D983', '#FFFFFF', hlS * 0.5);
      const w = `stroke="#0A1830" stroke-width="3"`;
      for (const [a, b] of bays) {
        s += poly(lq(a, b, 12, 68), `fill="${sc}" opacity="${k}" ${w}`);
        s += poly(lq(a, b, 68, 86), `fill="${aw}" opacity="${k}" ${w}`);
        s += poly(rq(a, b, 12, 68), `fill="${sc}" opacity="${k}" ${w}`);
        s += poly(rq(a, b, 68, 86), `fill="${aw}" opacity="${k}" ${w}`);
      }
    }
  }
  return s;
}

/** مخطط أرضي (يُرسم) ثم يتحول إلى نموذج ثلاثي الأبعاد. a = بداية المشهد، وكل التوقيتات نسبية */
export function blueprintToModel(t: number, a: number, T: {draw: number; rooms: number; extrude: number; extrudeDur: number; details: number}) {
  const pk = eo(P(t, a + 0.4, 0.7));
  let s = `<defs><pattern id="bp" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="2"/></pattern></defs>`;
  s += `<rect x="50" y="740" width="980" height="960" rx="40" fill="rgba(20,50,100,.45)" stroke="rgba(226,185,75,.45)" stroke-width="3" opacity="${pk}"/>
        <rect x="50" y="740" width="980" height="960" rx="40" fill="url(#bp)" opacity="${pk}"/>`;
  const e = eio01(P(t, a + T.extrude, T.extrudeDur));
  const base = [Pt(0, 0, 0), Pt(1, 0, 0), Pt(1, 1, 0), Pt(0, 1, 0), Pt(0, 0, 0)];
  const d1 = eio01(P(t, a + T.draw, 1.3));
  const d = 'M' + base.map((p) => p[0] + ' ' + p[1]).join(' L');
  const rooms: V2[][] = [[Pt(0.5, 0, 0), Pt(0.5, 1, 0)], [Pt(0, 0.5, 0), Pt(1, 0.5, 0)], [Pt(0.5, 0.25, 0), Pt(1, 0.25, 0)], [Pt(0.25, 0.5, 0), Pt(0.25, 1, 0)]];
  if (e <= 0) {
    s += `<path d="${d}" fill="rgba(226,185,75,${0.12 * d1})" stroke="#F4D983" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - d1}" stroke-linejoin="round"/>`;
    rooms.forEach((r, i) => {
      const k = eio01(P(t, a + T.rooms + i * 0.2, 0.7));
      s += line(r[0], r[1], `stroke="#fff" stroke-width="3.5" stroke-opacity=".85" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - k}"`);
    });
  } else {
    s += groundShadow(1) + building(500 * e, P(t, a + T.details, 1.0), 0, 0);
    s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity="${0.9 * (1 - e)}"/>`;
  }
  return s;
}
const eio01 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** هيكل إنشائي يرتفع دورًا فوق دور + رافعة */
export function construction(t: number, a: number) {
  let s = groundShadow(eo(P(t, a + 0.1, 0.6)));
  const fk = eo(P(t, a + 0.2, 0.6));
  s += plinth(fk) + poly([Pt(0, 0, 0), Pt(1, 0, 0), Pt(1, 1, 0), Pt(0, 1, 0)], `fill="rgba(226,185,75,.35)" opacity="${fk}" stroke="#E2B94B" stroke-width="4" stroke-linejoin="round"`);
  const col = (u: number, v: number, z0: number, z1: number, op: number) =>
    line(Pt(u, v, z0), Pt(u, v, z1), `stroke="#E2B94B" stroke-width="9" stroke-linecap="round" opacity="${op}"`);
  let top = 0;
  for (let i = 1; i <= 6; i++) {
    const st = a + 0.8 + (i - 1) * 0.6, ck = eo(P(t, st, 0.4)), sk = eo(P(t, st + 0.3, 0.25));
    const z0 = ZS[i - 1], z1 = lerp(z0, ZS[i], ck);
    if (ck <= 0) continue;
    s += col(0, 0, z0, z1, 0.5);
    if (sk > 0)
      s += poly([Pt(0, 0, ZS[i]), Pt(1, 0, ZS[i]), Pt(1, 1, ZS[i]), Pt(0, 1, ZS[i])], `fill="rgba(226,185,75,${0.32 * sk})" stroke="#E2B94B" stroke-width="4" stroke-opacity="${sk}" stroke-linejoin="round"`) +
        poly([Pt(0, 1, ZS[i]), Pt(1, 1, ZS[i]), Pt(1, 1, ZS[i] - 14), Pt(0, 1, ZS[i] - 14)], `fill="#B88F2C" opacity="${sk}"`) +
        poly([Pt(1, 1, ZS[i]), Pt(1, 0, ZS[i]), Pt(1, 0, ZS[i] - 14), Pt(1, 1, ZS[i] - 14)], `fill="#8A6A1F" opacity="${sk}"`);
    s += col(0, 1, z0, z1, 1) + col(1, 1, z0, z1, 1) + col(1, 0, z0, z1, 1);
    top = Math.max(top, z1);
  }
  const mx = 925, topY = 760, botY = 1650;
  let c = `<g stroke="#E2B94B" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${eo(P(t, a + 0.1, 0.8))}">
    <line x1="${mx - 24}" y1="${topY}" x2="${mx - 24}" y2="${botY}" stroke-width="6"/><line x1="${mx + 24}" y1="${topY}" x2="${mx + 24}" y2="${botY}" stroke-width="6"/>`;
  for (let y = topY; y < botY - 60; y += 60)
    c += `<line x1="${mx - 24}" y1="${y}" x2="${mx + 24}" y2="${y + 60}" stroke-width="3"/><line x1="${mx + 24}" y1="${y}" x2="${mx - 24}" y2="${y + 60}" stroke-width="3"/>`;
  c += `<line x1="${mx + 110}" y1="${topY}" x2="480" y2="${topY}" stroke-width="12"/><line x1="${mx - 24}" y1="${topY - 70}" x2="${mx - 24}" y2="${topY}" stroke-width="6"/><line x1="${mx - 24}" y1="${topY - 70}" x2="480" y2="${topY}" stroke-width="3"/><line x1="${mx - 24}" y1="${topY - 70}" x2="${mx + 110}" y2="${topY}" stroke-width="3"/>
    <rect x="${mx + 60}" y="${topY}" width="60" height="50" fill="#B88F2C" stroke-width="3"/>`;
  const hx = 640 + 30 * Math.sin(t * 0.9);
  const L = Math.max(90, 1330 - top - 230 - topY + 110 + 20 * Math.sin(t * 2));
  c += `<rect x="${hx - 14}" y="${topY - 8}" width="28" height="16" fill="#E2B94B" stroke="none"/><line x1="${hx}" y1="${topY + 8}" x2="${hx}" y2="${topY + L}" stroke-width="3"/>
    <polygon points="${hx - 34},${topY + L} ${hx + 34},${topY + L} ${hx + 22},${topY + L + 30} ${hx - 22},${topY + L + 30}" fill="#F4D983" stroke="none"/></g>`;
  return s + c;
}
