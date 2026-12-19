import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, eb, eio, eo, fmt, lerp, P, rise} from './lib/anim';
import {building, groundShadow, poly, Pt, line} from './lib/iso';
import {A, Card, Fonts, GOLD, GOLDL, icon, NAVY, Num} from './ui';

export const FPS16 = 30;
export const DURATION_16 = 113;
const W = 1920, H = 1080;
const BAYS6 = [[0.05, 0.33], [0.36, 0.64], [0.67, 0.95]];
const DIM = 'rgba(255,255,255,.82)';

// ---------- أدوات ----------
const Svg16: React.FC<{html: string; style?: React.CSSProperties}> = ({html, style}) =>
  <svg style={A({left: 0, top: 0, ...style})} width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{__html: html}} />;
const G = (cx: number, cy: number, s: number, inner: string) =>
  `<g transform="translate(${cx - 540 * s} ${cy - 1225 * s}) scale(${s})">${inner}</g>`;
const T: React.FC<{x?: number; r?: number; top: number; size: number; w?: number; color?: string; align?: 'right' | 'center' | 'left'; width?: number; lh?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({r, x, top, size, w = 700, color = '#fff', align = 'right', width, lh = 1.35, style, children}) =>
    <div style={A({top, ...(r !== undefined ? {right: r} : {}), ...(x !== undefined ? {left: x} : {}), width, fontSize: size, fontWeight: w, color, textAlign: align, lineHeight: lh, ...style})}>{children}</div>;
const Slot: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => {
  const i = a <= 0 ? clamp(t / 0.5) : clamp((t - (a - 0.3)) / 0.6);
  const o = b >= DURATION_16 ? 1 : clamp((b + 0.3 - t) / 0.6);
  const op = eio(Math.min(i, o));
  if (op <= 0) return null;
  const out = b < DURATION_16 ? P(t, b - 0.3, 0.6) : 0, inn = a > 0 ? 1 - P(t, a - 0.3, 0.9) : 0;
  return <div style={A({inset: 0, opacity: op, transform: `translateX(${-40 * eio(out) + 40 * eio(inn)}px)`})}>{children}</div>;
};
const Head: React.FC<{t: number; a: number; title: string; sub?: string}> = ({t, a, title, sub}) => <>
  <T r={110} top={56} size={74} w={900} color={GOLD} style={rise(t, a + 0.2, 0.7, 30)}>{title}</T>
  {sub && <T r={110} top={146} size={38} w={700} color={DIM} style={rise(t, a + 0.6, 0.7, 24)}>{sub}</T>}
  <div style={A({right: 110, top: 204, height: 5, borderRadius: 3, width: 520 * eo(P(t, a + 0.5, 0.8)), background: `linear-gradient(270deg,${GOLD},transparent)`})} />
</>;
const IN = {
  land: '<path d="M8 74 L50 54 L92 74"/><path d="M8 74 L50 94 L92 74"/><path d="M50 54 V20"/><path d="M50 20 L72 30 L50 40"/>',
  build: '<path d="M14 92 H86"/><path d="M26 92 V30 H54 V92"/><path d="M26 18 H92"/><path d="M40 18 V30"/><path d="M84 18 V32"/><path d="M34 44 H46 M34 58 H46 M34 72 H46"/>',
  doc: '<rect x="22" y="12" width="56" height="76" rx="8"/><path d="M34 34 H66 M34 50 H66 M34 66 H54"/>',
  tag: '<path d="M14 14 H52 L88 50 L52 86 L14 50 Z"/><circle cx="32" cy="32" r="5"/>',
  coin: '<circle cx="50" cy="50" r="34"/><path d="M50 30 V70 M38 40 C38 32 62 32 62 42 C62 54 38 46 38 58 C38 68 62 68 62 60"/>',
  key: '<circle cx="30" cy="50" r="18"/><path d="M48 50 H92"/><path d="M76 50 V64 M88 50 V60"/>',
  check: '<circle cx="50" cy="50" r="38"/><path d="M32 52 L45 65 L70 36"/>',
  lock: '<rect x="24" y="44" width="52" height="40" rx="8"/><path d="M34 44 V32 a16 16 0 0 1 32 0 V44"/>',
  clock: '<circle cx="50" cy="50" r="38"/><path d="M50 26 V50 L68 62"/>',
  scale: '<path d="M50 14 V86 M26 86 H74"/><path d="M16 34 H84"/><path d="M16 34 L6 62 H26 Z"/><path d="M84 34 L74 62 H94 Z"/>',
  swap: '<path d="M14 36 H80 M66 22 L82 36 L66 50"/><path d="M86 66 H20 M34 52 L18 66 L34 80"/>',
  dice: '<rect x="16" y="16" width="68" height="68" rx="14"/><circle cx="36" cy="36" r="5"/><circle cx="64" cy="36" r="5"/><circle cx="50" cy="50" r="5"/><circle cx="36" cy="64" r="5"/><circle cx="64" cy="64" r="5"/>',
  crane: '<path d="M14 92 H86"/><path d="M30 92 V24"/><path d="M14 24 H88"/><path d="M70 24 V52"/><rect x="62" y="52" width="16" height="12"/>',
  flag: '<path d="M26 90 V14"/><path d="M26 16 H80 L68 34 L80 52 H26"/>',
};
const ic = (k: keyof typeof IN, s = 80) => `<div style="display:flex">${icon(IN[k], s)}</div>`;
const Ic: React.FC<{k: keyof typeof IN; s?: number; style?: React.CSSProperties}> = ({k, s = 80, style}) =>
  <div style={{display: 'flex', ...style}} dangerouslySetInnerHTML={{__html: icon(IN[k], s)}} />;
const Chip: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) =>
  <div style={{display: 'inline-block', padding: '10px 28px', borderRadius: 40, background: 'rgba(10,24,48,.9)', border: `3px solid ${GOLD}`, fontSize: 36, fontWeight: 700, ...style}}>{children}</div>;
const Gold: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: GOLD, fontWeight: 900}}>{children}</span>;
const eo2 = (t: number, s: number, d = 0.7) => eo(P(t, s, d));
const fade = (k: number, dy = 30): React.CSSProperties => ({opacity: k, transform: `translateY(${(1 - k) * dy}px)`});

// ---------- تتبّع مراحل المشروع ----------
const STAGES = ['الأرض', 'البناء', 'الإتمام', 'التوزيع', 'التسوية'];
function stageAt(t: number) {
  if (t < 59) return 0;
  if (t < 82) return 1;
  if (t < 91) return 2;
  if (t < 102) return 3;
  return 4;
}
const Tracker: React.FC<{t: number}> = ({t}) => {
  const op = clamp((t - 10.2) / 0.6) * clamp((DURATION_16 - 3.6 - t) / 0.5);
  if (op <= 0) return null;
  const cur = stageAt(t);
  const x = (k: number) => 960 + (2 - k) * 190;
  const prog = [0, 59, 72, 91, 102];
  let F = 0;
  for (let i = 1; i < 5; i++) F += 0.25 * eio(P(t, prog[i] - 0.1, 0.9));
  let s = `<line x1="${x(4)}" y1="1000" x2="${x(0)}" y2="1000" stroke="rgba(226,185,75,.28)" stroke-width="8" stroke-linecap="round"/>
   <line x1="${x(0)}" y1="1000" x2="${x(0) - 840 * F}" y2="1000" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>`;
  for (let k = 0; k < 5; k++) {
    const act = k <= cur;
    s += `<circle cx="${x(k)}" cy="1000" r="${k === cur ? 19 + 3 * Math.sin(t * 5) : 15}" fill="${act ? GOLD : NAVY}" stroke="${GOLD}" stroke-width="4"/>
      <text x="${x(k)}" y="1050" text-anchor="middle" font-size="26" font-weight="700" fill="${act ? '#fff' : 'rgba(255,255,255,.55)'}">${STAGES[k]}</text>`;
  }
  return <Svg16 html={s} style={{opacity: op}} />;
};

// ---------- 1: التعريف ----------
const S1: React.FC<{t: number}> = ({t}) => {
  const d = eio(P(t, 0.4, 1.4)), e = eio(P(t, 3.2, 2.4)), det = P(t, 5.2, 0.8);
  const m = 0.32;
  let g = poly([Pt(-m, -m, 0), Pt(1 + m, -m, 0), Pt(1 + m, 1 + m, 0), Pt(-m, 1 + m, 0)], `fill="#1A3560" opacity="${eo(P(t, 0.1, 0.9))}"`);
  g += poly([Pt(0, 0, 0), Pt(1, 0, 0), Pt(1, 1, 0), Pt(0, 1, 0)], `fill="rgba(201,166,107,${0.3 * d})" stroke="${GOLDL}" stroke-width="5" stroke-dasharray="20 12" stroke-opacity="${d}"`);
  const dm = P(t, 1.8, 0.8);
  const l1 = Pt(0.5, 1, 0), l2 = Pt(1, 0.5, 0);
  g += `<g opacity="${dm * (1 - e)}" font-size="46" font-weight="900" fill="${GOLDL}" text-anchor="middle"><text x="${l1[0] - 90}" y="${l1[1] + 70}">30 م</text><text x="${l2[0] + 90}" y="${l2[1] + 70}">30 م</text></g>`;
  g += `<g opacity="${dm * (1 - e)}" text-anchor="middle" fill="#fff" font-weight="900"><text x="${Pt(.5, .5, 0)[0]}" y="${Pt(.5, .5, 0)[1] + 12}" font-size="62">900 م²</text></g>`;
  if (e > 0) g += groundShadow(1) + building(500 * e, det, 0, 0, BAYS6);
  const c1 = eo2(t, 6.4), c2 = eo2(t, 6.9), c3 = eb(P(t, 7.5, 0.6));
  return <>
    <Svg16 html={G(520, 560, 0.86, g)} />
    <T r={110} top={140} size={50} w={700} color={DIM} style={rise(t, 0.2, 0.8, 30)}>عقد شراكة في مشروع تطوير عقاري</T>
    <T r={110} top={215} size={100} w={900} color={GOLD} lh={1.2} style={rise(t, 0.5, 0.9, 40)}>«المهدية ريزيدنس»</T>
    <T r={110} top={380} size={46} w={700} lh={1.4} style={rise(t, 1.3, 0.8, 30)}>أرض في مدينة الرياض بمساحة <Num>900</Num> م² تقريبًا</T>
    <div style={A({right: 110, top: 520, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-end'})}>
      <Chip style={{...fade(c1), fontSize: 54}}><Num style={{color: GOLD, fontWeight: 900}}>{Math.round(10 * c1)}</Num> شقق سكنية</Chip>
      <Chip style={{...fade(c2), fontSize: 54}}><Num style={{color: GOLD, fontWeight: 900}}>{Math.round(6 * c2)}</Num> محلات تجارية</Chip>
      <div style={{padding: '8px 44px', borderRadius: 50, background: `linear-gradient(90deg,${GOLDL},${GOLD})`, color: NAVY, fontSize: 56, fontWeight: 900, opacity: clamp(c3), transform: `scale(${0.7 + 0.3 * c3})`, transformOrigin: 'right'}}>إجمالي <Num>16</Num> وحدة</div>
    </div>
    <T r={110} top={900} size={36} w={700} color={GOLDL} style={rise(t, 8.2, 0.7, 20)}>الإصدار السادس من العقد</T>
  </>;
};

// ---------- 2: ما هي الشراكة ----------
const S2: React.FC<{t: number}> = ({t}) => {
  const a = 10;
  const k1 = eo2(t, a + 1.0, 0.9), k2 = eo2(t, a + 1.8, 0.9);
  const ar = eio(P(t, a + 3.4, 1.0)), bn = eo2(t, a + 4.6, 0.9);
  const card = (side: 'right' | 'left', k: number, ik: keyof typeof IN, who: string, what: React.ReactNode) =>
    <Card style={{[side]: 100, top: 270, width: 820, height: 380, opacity: k, transform: `translateX(${(side === 'right' ? 1 : -1) * (1 - k) * 160}px)`, padding: '34px 30px'} as React.CSSProperties}>
      <div style={{display: 'flex', justifyContent: 'center'}}><Ic k={ik} s={110} /></div>
      <div style={{fontSize: 62, fontWeight: 900, color: GOLD, marginTop: 8}}>{who}</div>
      <div style={{fontSize: 46, fontWeight: 700, lineHeight: 1.4, marginTop: 4}}>{what}</div>
    </Card>;
  const arrows = `<g fill="none" stroke="${GOLD}" stroke-width="8" stroke-linecap="round" pathLength="1">
     <path d="M1510 650 C 1510 760, 1230 740, 1190 820" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - ar}"/>
     <path d="M510 650 C 510 760, 690 740, 730 820" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - ar}"/></g>`;
  return <>
    <Head t={t} a={a} title="ما هي الشراكة؟" sub="شراكة في مشروع محدد" />
    {card('right', k1, 'land', 'مالك الأرض', <>يقدّم <Gold>الأرض</Gold> حصةً عينية</>)}
    {card('left', k2, 'build', 'المطور', <>يقدّم <Gold>تنفيذ المشروع</Gold> وتمويله وإدارته</>)}
    <Svg16 html={arrows} />
    <div style={A({left: 360, right: 360, top: 830, height: 150, borderRadius: 40, background: 'linear-gradient(160deg,rgba(226,185,75,.22),rgba(226,185,75,.06))', border: `3px solid ${GOLD}`, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 700, lineHeight: 1.35, ...fade(bn, 40)})}>
      <div>يقتسمان ما ينشأ عن المشروع من <Gold>ربح أو خسارة</Gold> مناصفة</div>
    </div>
  </>;
};

// ---------- 3: الحصص والقيم ----------
const S3: React.FC<{t: number}> = ({t}) => {
  const a = 21;
  const k1 = eo2(t, a + 0.9, 0.8), k2 = eo2(t, a + 1.6, 0.8);
  const v1 = 4075882.55 * eo(P(t, a + 1.2, 1.6)), v2 = 4180075 * eo(P(t, a + 1.9, 1.6));
  const ch = eo2(t, a + 4.0, 0.8);
  const phA = 1 - clamp(P(t, a + 8.6, 0.6)), phB = eo2(t, a + 9.4, 0.8);
  const bw = eo(P(t, a + 5.2, 1.2)), BW = 1500, w1 = BW * 4075882.55 / 4180075;
  const dn = eio(P(t, a + 9.8, 1.4));
  const C = 2 * Math.PI * 130;
  const donut = `<g transform="translate(960 790) rotate(-90)"><circle r="130" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="50"/>
    <circle r="130" fill="none" stroke="#fff" stroke-width="50" stroke-dasharray="${C * 0.5 * dn} ${C}"/>
    <circle r="130" fill="none" stroke="${GOLD}" stroke-width="50" stroke-dasharray="${C * 0.5 * dn} ${C}" stroke-dashoffset="${-C * 0.5}"/></g>`;
  const val = (v: number, d: number) => <div style={{fontSize: 68, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{fmt(v, d)}</Num> <span style={{fontSize: 36, color: '#fff'}}>ريال</span></div>;
  return <>
    <Head t={t} a={a} title="الحصص والقيم" />
    <Card style={{right: 100, top: 250, width: 820, height: 270, opacity: k1, transform: `translateX(${(1 - k1) * 160}px)`, paddingTop: 22}}>
      <div style={{fontSize: 50, fontWeight: 900}}>حصة مالك الأرض</div>{val(v1, 2)}
      <div style={{fontSize: 34, fontWeight: 400, color: DIM}}>قيمة الأرض وفق تقرير التقييم المعتمد</div>
    </Card>
    <Card style={{left: 100, top: 250, width: 820, height: 270, opacity: k2, transform: `translateX(${-(1 - k2) * 160}px)`, paddingTop: 22}}>
      <div style={{fontSize: 50, fontWeight: 900}}>حصة المطور</div>{val(v2, 0)}
      <div style={{fontSize: 34, fontWeight: 400, color: DIM}}>تنفيذ المشروع وتمويله وإدارته</div>
    </Card>
    <div style={A({left: 100, top: 555, width: 820, display: 'flex', gap: 16, ...fade(ch * phA, 20)})}>
      <Chip style={{fontSize: 32, flex: 1, textAlign: 'center', padding: '8px 14px'}}><Num style={{color: GOLD, fontWeight: 900}}>3,899,531</Num> بناء وأتعاب تطوير</Chip>
      <Chip style={{fontSize: 32, flex: 1, textAlign: 'center', padding: '8px 14px'}}><Num style={{color: GOLD, fontWeight: 900}}>280,544</Num> خدمات ورسوم وتوصيلات</Chip>
    </div>
    <div style={A({right: 210, top: 780, width: BW, height: 160, opacity: phA * clamp(bw * 3)})}>
      <div style={A({right: 0, top: 0, height: 56, width: w1 * bw, borderRadius: 14, background: '#fff'})} />
      <div style={A({right: 0, top: 80, height: 56, width: w1 * bw, borderRadius: '0 14px 14px 0', background: '#9C7A24'})} />
      <div style={A({right: w1, top: 80, height: 56, width: (BW - w1) * bw, borderRadius: '14px 0 0 14px', background: `linear-gradient(90deg,${GOLDL},${GOLD})`, boxShadow: '0 0 26px rgba(244,217,131,.7)'})} />
    </div>
    <div style={{opacity: phB}}>
      <Svg16 html={donut} />
      <T x={430} top={730} size={64} w={900} width={300} align="center"><Num>50%</Num><div style={{fontSize: 38, fontWeight: 700}}>المطور</div></T>
      <T x={1190} top={730} size={64} w={900} width={300} align="center"><Num>50%</Num><div style={{fontSize: 38, fontWeight: 700}}>مالك الأرض</div></T>
      <T x={0} top={545} size={50} w={900} width={W} align="center" color={GOLD} style={fade(phB, 20)}>نسبة كل طرف في الشراكة: <Num>50%</Num> — ثابتة</T>
      <T x={0} top={615} size={34} w={700} width={W} align="center" color={DIM} style={fade(phB, 20)}>لا تُعدَّل إلا باتفاق مكتوب موقّع من الطرفين</T>
      <div style={A({left: 360, right: 360, top: 915, textAlign: 'center', fontSize: 32, fontWeight: 700, color: DIM, ...fade(eo2(t, a + 11.2, 0.8), 20)})}>لا تتغير بتغيّر قيمة الأرض أو تكاليف التنفيذ أو القيمة السوقية للمشروع</div>
    </div>
  </>;
};

// ---------- 4: المسؤوليات ----------
const S4: React.FC<{t: number}> = ({t}) => {
  const a = 36;
  const col = (side: 'right' | 'left', title: string, ik: keyof typeof IN, rows: string[], s0: number) =>
    <Card style={{[side]: 100, top: 250, width: 820, height: 500, padding: '20px 24px'} as React.CSSProperties}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, justifyContent: 'center'}}><Ic k={ik} s={76} /><div style={{fontSize: 56, fontWeight: 900, color: GOLD}}>{title}</div></div>
      <div style={{marginTop: 12, textAlign: 'right'}}>
        {rows.map((r, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 33, fontWeight: 700, margin: '10px 4px', ...fade(eo2(t, a + s0 + i * 0.9, 0.7), 24)}}>
          <span style={{width: 14, height: 14, borderRadius: 7, background: GOLD, flex: 'none'}} />{r}</div>)}
      </div>
    </Card>;
  const bn = eo2(t, a + 6.2, 0.9);
  const chips = ['مصروفات هندسية وإدارية', 'التنفيذ والبناء', 'الرسوم والتراخيص', 'فرز الوحدات وإصدار الصكوك'];
  return <>
    <Head t={t} a={a} title="مسؤوليات الطرفين" />
    <div style={{opacity: eo2(t, a + 0.8, 0.7), transform: `translateX(${(1 - eo2(t, a + 0.8, 0.7)) * 120}px)`}}>
      {col('right', 'مالك الأرض', 'land', ['تسليم الأرض وصكّ الملكية ومستنداته', 'تمكين المطور من الانتفاع بالأرض', 'إصدار الوكالات اللازمة', 'الموافقة على عدد الوحدات السكنية والتجارية'], 1.2)}
    </div>
    <div style={{opacity: eo2(t, a + 1.0, 0.7), transform: `translateX(${-(1 - eo2(t, a + 1.0, 0.7)) * 120}px)`}}>
      {col('left', 'المطور', 'build', ['تنفيذ المشروع وتمويله وإدارته', 'التعاقد مع مكتب هندسي مرخّص ومقاولين', 'المسؤولية الهندسية والفنية', 'عدم الاقتراض أو التعاقد باسم المالك'], 1.4)}
    </div>
    <div style={A({left: 100, right: 100, top: 780, height: 195, borderRadius: 40, background: 'linear-gradient(160deg,rgba(226,185,75,.24),rgba(226,185,75,.06))', border: `3px solid ${GOLD}`, textAlign: 'center', ...fade(bn, 40)})}>
      <div style={{fontSize: 52, fontWeight: 900, marginTop: 16}}>المطور يتحمّل <Gold>جميع تكاليف المشروع</Gold></div>
      <div style={{fontSize: 36, fontWeight: 700, color: DIM}}>ولا يُطلب من مالك الأرض أي مساهمة مالية في التكاليف</div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 14, marginTop: 10}}>
        {chips.map((c, i) => <span key={i} style={{padding: '2px 18px', borderRadius: 30, border: `2px solid ${GOLD}`, fontSize: 28, fontWeight: 700, color: GOLDL, ...fade(eo2(t, a + 7.2 + i * 0.3, 0.6), 16)}}>{c}</span>)}
      </div>
    </div>
  </>;
};

// ---------- 5: التسوية الأولية ----------
const S5: React.FC<{t: number}> = ({t}) => {
  const a = 48;
  const bg = eo(P(t, a + 1.0, 1.3)), df = eo2(t, a + 3.0, 0.8), hv = eio(P(t, a + 4.6, 1.0));
  const base = 900, hO = 380 * bg, hD = 470 * bg;
  const x0 = 1480, x1 = 1130; // أعمدة: المالك (يمين) والمطور
  let s = `<line x1="1000" y1="${base}" x2="1700" y2="${base}" stroke="rgba(255,255,255,.4)" stroke-width="4"/>
   <rect x="${x0 - 100}" y="${base - hO}" width="200" height="${hO}" rx="14" fill="#fff"/>
   <rect x="${x1 - 100}" y="${base - hD}" width="200" height="${hD}" rx="14" fill="#9C7A24"/>
   <rect x="${x1 - 100}" y="${base - 470 * bg}" width="200" height="${90 * df * bg}" rx="10" fill="${GOLD}" opacity="${df}"/>
   <line x1="${x0 - 110}" y1="${base - 380}" x2="${x1 + 110}" y2="${base - 380}" stroke="#fff" stroke-width="3" stroke-dasharray="10 10" opacity="${df}"/>
   <path d="M${x1 - 120} ${base - 20} l14 -18 l14 18 l14 -18 l14 18" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="4" opacity="${bg}"/>
   <text x="${x0}" y="${base + 52}" text-anchor="middle" font-size="40" font-weight="700" fill="#fff">مالك الأرض</text>
   <text x="${x1}" y="${base + 52}" text-anchor="middle" font-size="40" font-weight="700" fill="#fff">المطور</text>`;
  // نصف الفرق
  s += `<g opacity="${hv}"><line x1="${x1 - 100}" x2="${x1 + 100}" y1="${base - 470 + 45}" y2="${base - 470 + 45}" stroke="${NAVY}" stroke-width="4" stroke-dasharray="12 8"/>
    <text x="${x1 - 130}" y="${base - 470 + 32}" text-anchor="end" font-size="34" font-weight="900" fill="${GOLDL}">÷ 2</text></g>`;
  return <>
    <Head t={t} a={a} title="التسوية الأولية" sub="مقابل تعديل الحصتين لتحقيق المناصفة" />
    <Svg16 html={s} />
    <div style={A({right: 880, top: 330, width: 260, textAlign: 'center', fontSize: 34, fontWeight: 700, color: GOLDL, ...fade(df, 20)})}>الفرق بين الحصتين<div style={{fontSize: 40, fontWeight: 900}}><Num>104,192.45</Num></div></div>
    <Card style={{left: 100, top: 300, width: 760, height: 330, opacity: eo2(t, a + 5.8, 0.9), transform: `scale(${0.92 + 0.08 * eo2(t, a + 5.8, 0.9)})`, borderColor: GOLD, background: 'linear-gradient(160deg,rgba(226,185,75,.24),rgba(226,185,75,.06))', paddingTop: 30}}>
      <div style={{fontSize: 44, fontWeight: 700}}>مبلغ التسوية الأولية</div>
      <div style={{fontSize: 108, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{fmt(52096.23 * eo(P(t, a + 6.0, 1.4)), 2)}</Num></div>
      <div style={{fontSize: 44, fontWeight: 700}}>ريال <span style={{color: GOLD}}>للمطور</span></div>
    </Card>
    <div style={A({left: 100, top: 680, width: 760, display: 'flex', flexDirection: 'column', gap: 18})}>
      <Chip style={{fontSize: 38, ...fade(eo2(t, a + 7.4, 0.7), 24)}}>هو <Gold>نصف الفرق</Gold> بين قيمتي الحصتين</Chip>
      <Chip style={{fontSize: 38, ...fade(eo2(t, a + 8.6, 0.7), 24)}}>لا يُستحق سداده إلا عند <Gold>التسوية النهائية</Gold></Chip>
    </div>
  </>;
};

// ---------- 6: مدة المشروع ----------
const S6: React.FC<{t: number}> = ({t}) => {
  const a = 59;
  const X0 = 1720, PX = 40; // 36 شهرًا = 1440px
  const x = (m: number) => X0 - m * PX;
  const base = eio(P(t, a + 1.6, 2.2)), ext = eio(P(t, a + 5.4, 2.2));
  const mk = P(t, a + 1.8, 2.4);
  let s = `<line x1="${X0}" y1="640" x2="${x(36)}" y2="640" stroke="rgba(255,255,255,.12)" stroke-width="14" stroke-linecap="round"/>
   <line x1="${X0}" y1="640" x2="${X0 - 18 * PX * base}" y2="640" stroke="${GOLD}" stroke-width="14" stroke-linecap="round"/>
   <line x1="${x(18)}" y1="640" x2="${x(18) - 18 * PX * ext}" y2="640" stroke="${GOLDL}" stroke-width="10" stroke-dasharray="4 20" stroke-linecap="round" opacity="${ext > 0 ? 1 : 0}"/>`;
  for (let m = 0; m <= 36; m += 6) {
    const on = (m <= 18 && base * 18 >= m) || (m > 18 && ext * 18 + 18 >= m);
    s += `<line x1="${x(m)}" y1="620" x2="${x(m)}" y2="660" stroke="${on ? '#fff' : 'rgba(255,255,255,.3)'}" stroke-width="4"/>
     <text x="${x(m)}" y="712" text-anchor="middle" font-size="34" font-weight="700" fill="${on ? '#fff' : 'rgba(255,255,255,.4)'}">${m}</text>`;
  }
  s += `<text x="${X0 + 6}" y="750" text-anchor="middle" font-size="26" fill="rgba(255,255,255,.7)">شهرًا</text>`;
  const n0 = eb(P(t, a + 1.2, 0.5));
  s += `<g transform="translate(${X0} 640) scale(${n0})"><circle r="34" fill="${GOLD}" stroke="${NAVY}" stroke-width="6"/><circle r="12" fill="${NAVY}"/></g>`;
  const k18 = eb(P(t, a + 3.6, 0.5)), k36 = eb(P(t, a + 7.4, 0.5));
  s += `<g transform="translate(${x(18)} 640) scale(${k18})"><circle r="30" fill="${NAVY}" stroke="${GOLD}" stroke-width="6"/><circle r="10" fill="${GOLD}"/></g>
        <g transform="translate(${x(36)} 640) scale(${k36})"><circle r="30" fill="${NAVY}" stroke="${GOLDL}" stroke-width="6"/><circle r="10" fill="${GOLDL}"/></g>`;
  // علامة متحركة (رافعة) على الخط
  const mx = X0 - 18 * PX * eio(mk);
  s += `<g transform="translate(${mx - 45} 520)" opacity="${clamp(mk * 4) * (1 - P(t, a + 5.0, 0.5))}">${icon(IN.crane, 90)}</g>`;
  // أقواس
  s += `<g opacity="${eo2(t, a + 3.8, 0.7)}" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"><path d="M${X0} 560 V545 H${x(18)} V560"/></g>
        <g opacity="${eo2(t, a + 7.6, 0.7)}" fill="none" stroke="${GOLDL}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"><path d="M${x(18) - 6} 560 V545 H${x(36)} V560"/></g>`;
  return <>
    <Head t={t} a={a} title="مدة المشروع" sub="تبدأ المدة من تسليم الأرض" />
    <Svg16 html={s} />
    <T r={100} top={270} size={38} w={700} width={560} lh={1.4} style={fade(eo2(t, a + 1.2, 0.7), 20)}>بدء المدة: تسليم الأرض<br /><span style={{color: GOLDL}}>خلال <Num>15</Num> يومًا من صدور رخصة البناء</span></T>
    <T x={x(18) - 40} top={420} size={52} w={900} color={GOLD} width={x(0) - x(18) + 80} align="center" style={fade(eo2(t, a + 4.0, 0.7), 20)}>المدة الأساسية: <Num>18</Num> شهرًا</T>
    <T x={x(36) - 40} top={420} size={52} w={900} color={GOLDL} width={x(18) - x(36) + 80} align="center" style={fade(eo2(t, a + 7.8, 0.7), 20)}>الحد الأقصى: <Num>36</Num> شهرًا</T>
    <div style={A({left: 140, right: 140, top: 800, display: 'flex', gap: 24, justifyContent: 'center'})}>
      <Chip style={{fontSize: 34, ...fade(eo2(t, a + 8.8, 0.7), 24)}}>لا يُمدَّد إلا <Gold>باتفاق مكتوب موقّع</Gold> من الطرفين أو بحكم قضائي</Chip>
      <Chip style={{fontSize: 34, ...fade(eo2(t, a + 10.2, 0.7), 24)}}>لا تُحتسب مدة <Gold>التأخر الثابت</Gold> المنسوب لمالك الأرض</Chip>
    </div>
  </>;
};

// ---------- 7: البيع قبل الإتمام ----------
const S7: React.FC<{t: number}> = ({t}) => {
  const a = 72;
  const cards: {ik: keyof typeof IN; ttl: string; txt: React.ReactNode; s: number}[] = [
    {ik: 'tag', ttl: 'لا بيع قبل الإتمام', txt: <>إلا بـ<Gold>موافقة خطية من الطرفين</Gold> على البيع وقيمته وشروطه</>, s: 1.0},
    {ik: 'coin', ttl: 'حصيلة البيع', txt: <>تُوزَّع <Gold>بالتساوي</Gold> بين الطرفين عند إتمام المشروع</>, s: 3.6},
    {ik: 'scale', ttl: 'الوحدات المبيعة', txt: <>خارج تقييم الوحدات وتوزيعها <Gold>وحصيلتها كذلك</Gold></>, s: 6.0},
  ];
  const ar = [eio(P(t, a + 3.0, 0.7)), eio(P(t, a + 5.4, 0.7))];
  const bn = eo2(t, a + 7.6, 0.8);
  const xs = [1250, 680, 110];
  return <>
    <Head t={t} a={a} title="البيع قبل إتمام المشروع" />
    {cards.map((c, i) => {
      const k = eo2(t, a + c.s, 0.8);
      return <Card key={i} style={{left: xs[i], top: 270, width: 560, height: 450, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, padding: '28px 24px'}}>
        <div style={{display: 'flex', justifyContent: 'center'}}><Ic k={c.ik} s={100} /></div>
        <div style={{fontSize: 48, fontWeight: 900, color: GOLD, marginTop: 8}}>{c.ttl}</div>
        <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.45, marginTop: 8}}>{c.txt}</div>
      </Card>;
    })}
    <Svg16 html={ar.map((p, i) => `<path d="M${xs[i] - 6} 495 H${xs[i] - 82}" stroke="${GOLD}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1" pathLength="1" stroke-dashoffset="${1 - p}" opacity="${p > 0 ? 1 : 0}"/><polygon points="${xs[i] - 90},495 ${xs[i] - 60},470 ${xs[i] - 60},520" fill="${GOLD}" opacity="${p > 0.95 ? 1 : 0}"/>`).join('')} />
    <div style={A({left: 110, right: 110, top: 780, padding: '26px 34px', borderRadius: 36, background: 'rgba(255,255,255,.07)', border: '3px solid rgba(226,185,75,.5)', textAlign: 'center', fontSize: 42, fontWeight: 700, lineHeight: 1.5, ...fade(bn, 30)})}>
      لا يغيّر البيع <Gold>التزامات الطرفين</Gold> ولا <Gold>نسبة الشراكة</Gold> ولا قيمة حصة أي منهما، ويبقى المطور ملتزمًا بتمويل المشروع وإتمامه
    </div>
  </>;
};

// ---------- 8: الإتمام وانتقال الملكية ----------
const S8: React.FC<{t: number}> = ({t}) => {
  const a = 82;
  const e = eio(P(t, a + 0.5, 1.8)), det = P(t, a + 1.8, 0.8);
  const hl = eio(P(t, a + 4.8, 0.8));
  const g = groundShadow(1) + building(500 * e, det, hl * 0.0, 0, BAYS6);
  const rows = ['الأعمال منتهية والخدمات موصّلة', 'الوحدات جاهزة للبيع أو التأجير فعليًا ونظاميًا', 'فرز الوحدات وإصدار صكوكها'];
  const nt = eo2(t, a + 5.0, 0.8), ow = eo2(t, a + 5.9, 0.8), fn = eo2(t, a + 7.2, 0.8);
  return <>
    <Head t={t} a={a} title="إتمام المشروع وانتقال الملكية" sub="يُعدّ المشروع مكتملًا متى…" />
    <Svg16 html={G(430, 600, 0.82, g)} />
    <div style={A({right: 110, top: 270, width: 880})}>
      {rows.map((r, i) => {
        const k = eo2(t, a + 2.0 + i * 0.9, 0.7);
        return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, fontSize: 42, fontWeight: 700, margin: '18px 0', ...fade(k, 24)}}>
          <Ic k="check" s={70} style={{flex: 'none'}} />{r}</div>;
      })}
      <div style={{marginTop: 26, fontSize: 38, fontWeight: 700, color: GOLDL, ...fade(nt, 24)}}>يُشعر المطور مالك الأرض <Gold>كتابةً</Gold> بإتمام المشروع</div>
      <div style={{marginTop: 20, padding: '20px 26px', borderRadius: 30, border: `3px solid ${GOLD}`, background: 'rgba(226,185,75,.12)', fontSize: 40, fontWeight: 700, lineHeight: 1.45, ...fade(ow, 30)}}>
        تنتقل إلى كل طرف <Gold>ملكية نصيبه</Gold> بإفراغ الوحدات المخصصة له</div>
      <div style={{marginTop: 18, fontSize: 31, fontWeight: 400, color: DIM, ...fade(fn, 20)}}>وإذا انتهى العقد قبل الإتمام لم ينتقل إلى المطور شيء من ملكية الأرض</div>
    </div>
  </>;
};

// ---------- 9: التقييم والتوزيع والتسوية النهائية ----------
const GA = [0, 2, 4, 6, 10, 11, 13]; // المجموعة أ (7 وحدات) — المجموعة ب (9 وحدات): التساوي في القيمة لا في العدد
const S9: React.FC<{t: number}> = ({t}) => {
  const a = 91;
  const steps = ['تقييم الوحدات', 'نصيب كل طرف', 'توزيع الوحدات', 'فرق التوزيع والمقاصة', 'سداد المبلغ المستحق'];
  const bounds = [0.3, 4.0, 6.8, 10.8, 14.0, 18.0];
  const cur = bounds.findIndex((b, i) => t - a >= b && t - a < bounds[i + 1]);
  const stepOp = (i: number) => eio(Math.min(clamp((t - a - bounds[i] + 0.1) / 0.5), clamp((a + bounds[i + 1] + 0.1 - t) / 0.5)));
  // مجموعة وحدات
  const tiles = Array.from({length: 16}, (_, i) => i);
  const gridPos = (i: number) => [560 + (i % 4) * 200, 330 + Math.floor(i / 4) * 115];
  const sep = eio(P(t, a + 7.4, 1.2));
  const clusterPos = (i: number) => {
    const inA = GA.includes(i), idx = inA ? GA.indexOf(i) : tiles.filter((j) => !GA.includes(j)).indexOf(i);
    const cols = 3, bx = inA ? 1010 : 160, by = 340;
    return [bx + (idx % cols) * 130 + 60, by + Math.floor(idx / cols) * 100 + 40];
  };
  const tl = eo(P(t, a + 0.8, 0.9));
  let svg = '';
  tiles.forEach((i) => {
    const isShop = i >= 10;
    const [gx, gy] = gridPos(i), [cx, cy] = clusterPos(i);
    const x = lerp(gx, cx, sep), y = lerp(gy, cy, sep);
    const k = clamp(P(t, a + 0.5 + i * 0.07, 0.5)), sc = (0.55 + 0.45 * eb(k)) * lerp(0.9, 0.72, sep);
    const strokeC = sep > 0.6 ? (GA.includes(i) ? GOLD : '#fff') : (isShop ? GOLD : 'rgba(255,255,255,.7)');
    svg += `<g transform="translate(${x} ${y}) scale(${sc})" opacity="${k * (stepOp(0) + stepOp(1) + stepOp(2) > 0 ? 1 : 0)}">
      <rect x="-80" y="-56" width="160" height="112" rx="16" fill="${isShop ? 'rgba(226,185,75,.22)' : 'rgba(20,50,100,.85)'}" stroke="${strokeC}" stroke-width="4"/>
      ${isShop ? `<path d="M-80 -22 H80" stroke="${GOLD}" stroke-width="12"/><path d="M-60 -22 v-12 M-20 -22 v-12 M20 -22 v-12 M60 -22 v-12" stroke="#fff" stroke-width="10"/><rect x="-50" y="2" width="100" height="40" rx="6" fill="#2C5AA8"/>` : `<rect x="-52" y="-30" width="44" height="36" rx="5" fill="#2C5AA8"/><rect x="8" y="-30" width="44" height="36" rx="5" fill="#2C5AA8"/><rect x="-52" y="16" width="104" height="22" rx="5" fill="rgba(255,255,255,.18)"/>`}
      <g opacity="${tl * (1 - sep)}"><circle cx="62" cy="-44" r="22" fill="${GOLD}"/><text x="62" y="-34" text-anchor="middle" font-size="28" font-weight="900" fill="${NAVY}">﷼</text></g></g>`;
  });
  // مقارنة نصيب كل طرف (خطوة 2)
  const s2 = stepOp(1);
  const half = eio(P(t, a + 4.9, 1.0));
  const bar2 = `<g opacity="${s2}"><rect x="160" y="810" width="1100" height="70" rx="20" fill="rgba(255,255,255,.1)"/>
     <rect x="710" y="810" width="${550 * half}" height="70" rx="20" fill="#fff" transform="translate(${550 * (1 - half)} 0)" opacity="1"/>
     <rect x="160" y="810" width="${550 * half}" height="70" rx="20" fill="${GOLD}"/>
     <text x="985" y="860" text-anchor="middle" font-size="40" font-weight="900" fill="${NAVY}" opacity="${half}">½</text>
     <text x="435" y="925" text-anchor="middle" font-size="40" font-weight="700" fill="#fff" opacity="${half}">نصف إجمالي القيمة</text>
     <text x="985" y="925" text-anchor="middle" font-size="40" font-weight="700" fill="#fff" opacity="${half}">نصف إجمالي القيمة</text></g>`;
  // الخطوة 4: مخطط تدفق
  const flow = ['فرق التوزيع', 'تعويض نقدي (قسمة تعديل)', 'مقاصة مع التسوية الأولية', 'بيان تسوية نهائية'];
  const f4 = stepOp(3);
  // الخطوة 5
  const opts = [['tag', 'من حصيلة بيع وحداته'], ['key', 'من إيرادات تأجيرها'], ['coin', 'نقدًا']] as const;
  return <>
    <Head t={t} a={a} title="التقييم والتوزيع والتسوية النهائية" />
    <Svg16 html={svg} />
    {/* خطوة 1 */}
    <div style={{opacity: stepOp(0)}}>
      <T x={160} top={800} size={42} w={700} width={1100} align="center" style={fade(eo2(t, a + 1.8, 0.7), 20)}>تقييم الوحدات غير المباعة بواسطة <Gold>مقيّم معتمد</Gold> يتفق عليه الطرفان — أتعابه على المطور</T>
      <T x={160} top={900} size={32} w={400} color={DIM} width={1100} align="center" style={fade(eo2(t, a + 2.8, 0.7), 20)}>وإن لم يتفقا: يعيّن كل طرف مقيّمًا ويُعتمد متوسط التقييمين</T>
    </div>
    {/* خطوة 2 */}
    <Svg16 html={bar2} />
    <T x={160} top={730} size={44} w={700} width={1100} align="center" style={{opacity: s2}}>يكون نصيب كل طرف <Gold>نصف إجمالي القيمة</Gold></T>
    <T x={160} top={950} size={30} w={400} color={DIM} width={1100} align="center" style={{opacity: s2 * eo2(t, a + 5.8, 0.6)}}>ولا يُشترط تساوي عدد الوحدات بينهما</T>
    {/* خطوة 3 */}
    <div style={{opacity: stepOp(2)}}>
      <T x={0} top={760} size={40} w={700} width={1400} align="center">بالتراضي خلال <Gold>30 يومًا</Gold> — وإلا: مجموعتان متقاربتان في القيمة، والتخصيص <Gold>بالقرعة</Gold></T>
      <div style={A({left: 560, top: 850, width: 500, display: 'flex', justifyContent: 'center', gap: 40, ...fade(eo2(t, a + 8.6, 0.7), 20)})}><Ic k="dice" s={100} /></div>
      <T x={160} top={230} size={40} w={900} color={'#fff'} width={560} align="center" style={{opacity: sep}}>المجموعة ب</T>
      <T x={1010} top={230} size={40} w={900} color={GOLD} width={560} align="center" style={{opacity: sep}}>المجموعة أ</T>
      <T x={0} top={935} size={30} w={400} color={DIM} width={1400} align="center" style={fade(eo2(t, a + 10.0, 0.7), 20)}>ويُثبَّت التخصيص في محضر يوقّعه الطرفان</T>
    </div>
    {/* خطوة 4 */}
    <div style={{opacity: f4}}>
      <div style={A({left: 60, top: 400, width: 1360, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 22})}>
        {flow.map((f, i) => <React.Fragment key={i}>
          <div style={{width: 280, height: 190, borderRadius: 28, background: i === 3 ? 'rgba(226,185,75,.2)' : 'rgba(255,255,255,.08)', border: `3px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 36, fontWeight: 700, lineHeight: 1.35, padding: 12, ...fade(eo2(t, a + 11.2 + i * 0.7, 0.6), 24)}}>{f}</div>
          {i < 3 && <div style={{fontSize: 56, color: GOLD, fontWeight: 900, opacity: eo2(t, a + 11.6 + i * 0.7, 0.5)}}>◂</div>}
        </React.Fragment>)}
      </div>
      <T x={60} top={640} size={38} w={700} width={1360} align="center" style={fade(eo2(t, a + 13.2, 0.7), 20)}>فرق التوزيع = قيمة وحداته − نصيبه من إجمالي القيمة · تُجرى المقاصة مع مبلغ <Gold><Num>52,096.23</Num></Gold> ريال</T>
    </div>
    {/* خطوة 5 */}
    <div style={{opacity: stepOp(4)}}>
      <T x={60} top={300} size={40} w={700} width={1360} align="center">يجوز لمن عليه صافي المبلغ سداده:</T>
      <div style={A({left: 60, top: 390, width: 1360, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', gap: 26})}>
        {opts.map(([k, l], i) => <Card key={i} style={{position: 'relative', width: 420, height: 230, padding: 20, ...fade(eo2(t, a + 14.4 + i * 0.5, 0.6), 26)}}>
          <div style={{display: 'flex', justifyContent: 'center'}}><Ic k={k as keyof typeof IN} s={84} /></div><div style={{fontSize: 38, fontWeight: 700, marginTop: 10}}>{l}</div></Card>)}
      </div>
      <T x={60} top={680} size={38} w={700} width={1360} align="center" style={fade(eo2(t, a + 16.0, 0.6), 20)}>على أن يُستكمل السداد خلال <Gold>12 شهرًا</Gold> من توقيع محضر التخصيص — دون أي زيادة مقابل التأجيل</T>
      <T x={60} top={800} size={40} w={900} color={GOLD} width={1360} align="center" style={fade(eo2(t, a + 16.9, 0.6), 20)}>تنتهي الشراكة بتوقيع بيان التسوية النهائية واستكمال إفراغ الوحدات</T>
    </div>
    {/* قائمة الخطوات */}
    <div style={A({right: 110, top: 270, width: 380})}>
      {steps.map((s, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, margin: '22px 0', opacity: cur === i ? 1 : 0.4, transform: `translateX(${cur === i ? 0 : 14}px)`, fontSize: cur === i ? 38 : 32, fontWeight: cur === i ? 900 : 700, color: cur === i ? GOLD : '#fff'}}>
        <span style={{width: 48, height: 48, borderRadius: 24, border: `3px solid ${GOLD}`, background: cur === i ? GOLD : 'transparent', color: cur === i ? NAVY : GOLD, textAlign: 'center', lineHeight: '42px', fontSize: 30, fontWeight: 900, flex: 'none'}}><Num>{i + 1}</Num></span>{s}</div>)}
    </div>
  </>;
};

// ---------- 10: الختام ----------
const S10: React.FC<{t: number}> = ({t}) => {
  const a = 109;
  const k = eo2(t, a + 0.5, 0.9);
  const items = [['land', 'أرض من المالك'], ['build', 'تنفيذ وتمويل من المطور'], ['scale', 'مناصفة <Num>50%</Num> لكل طرف']] as const;
  return <>
    <T x={0} top={180} size={128} w={900} color={GOLD} width={W} align="center" style={fade(k, 40)}>«المهدية ريزيدنس»</T>
    <T x={0} top={330} size={58} w={700} width={W} align="center" style={fade(eo2(t, a + 1.0, 0.8), 30)}>عقد شراكة — الإصدار السادس</T>
    <div style={A({left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', gap: 60})}>
      {items.map(([ik, l], i) => <div key={i} style={{textAlign: 'center', width: 440, ...fade(eo2(t, a + 1.6 + i * 0.45, 0.7), 30)}}>
        <div style={{display: 'flex', justifyContent: 'center'}}><Ic k={ik as keyof typeof IN} s={130} /></div>
        <div style={{fontSize: 46, fontWeight: 900, marginTop: 10, lineHeight: 1.35}} dangerouslySetInnerHTML={{__html: l.replace('<Num>', '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block;color:#E2B94B">').replace('</Num>', '</span>')}} />
      </div>)}
    </div>
    <div style={A({left: 560, right: 560, top: 840, height: 6, borderRadius: 3, background: `linear-gradient(270deg,transparent,${GOLD},transparent)`, opacity: eo2(t, a + 2.6, 0.6)})} />
  </>;
};

// ---------- التجميع ----------
export const Video16: React.FC = () => {
  const t = useCurrentFrame() / FPS16;
  const slots: [number, number, React.FC<{t: number}>][] = [[0, 10, S1], [10, 21, S2], [21, 36, S3], [36, 48, S4], [48, 59, S5], [59, 72, S6], [72, 82, S7], [82, 91, S8], [91, 109, S9], [109, 113, S10]];
  return (
    <div style={{width: W, height: H, position: 'relative', overflow: 'hidden', direction: 'rtl', fontFamily: "Cairo,'DejaVu Sans',sans-serif", color: '#fff',
      background: `radial-gradient(ellipse 1500px 900px at 50% 40%,#16315F 0%,${NAVY} 72%)`}}>
      <Fonts />
      <div style={A({width: 800, height: 800, borderRadius: '50%', filter: 'blur(110px)', background: 'rgba(226,185,75,.14)', transform: `translate(${500 + 300 * Math.sin(t / 5)}px,${-150 + 120 * Math.cos(t / 6)}px)`})} />
      <div style={A({width: 700, height: 700, borderRadius: '50%', filter: 'blur(110px)', background: 'rgba(60,110,200,.18)', transform: `translate(${-100 + 200 * Math.cos(t / 7)}px,${450 + 120 * Math.sin(t / 4)}px)`})} />
      <div style={A({inset: 0, opacity: 0.06, backgroundImage: `linear-gradient(${GOLD} 1px,transparent 1px),linear-gradient(90deg,${GOLD} 1px,transparent 1px)`, backgroundSize: '90px 90px', transform: `translateY(${(t * 6) % 90}px)`})} />
      {slots.map(([a, b, C], i) => <Slot key={i} t={t} a={a} b={b}><C t={t} /></Slot>)}
      <Tracker t={t} />
      <div style={A({right: 40, bottom: 18, fontSize: 22, color: 'rgba(255,255,255,.55)'})}>رسوم توضيحية — ليست التصاميم الهندسية المعتمدة</div>
    </div>
  );
};
