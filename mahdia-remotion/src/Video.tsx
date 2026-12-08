import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {clamp, eb, eio, eo, fmt, lerp, P, rise} from './lib/anim';
import {blueprintToModel, building, construction, groundShadow, line, Pt, ZS} from './lib/iso';
import {timeline} from './lib/timeline';
import {docContract, docPower} from './lib/docs';

export const FPS = 30;
export const DURATION_SEC = 60;
const GOLD = '#E2B94B', GOLDL = '#F4D983', NAVY = '#0A1830';

const ar = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
const la = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const fontCss = () => [400, 700, 900].map((w) =>
  `@font-face{font-family:Cairo;font-weight:${w};src:url(${staticFile(`fonts/ar${w}.woff2`)});unicode-range:${ar}}
   @font-face{font-family:Cairo;font-weight:${w};src:url(${staticFile(`fonts/la${w}.woff2`)});unicode-range:${la}}`).join('\n');

const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([400, 700, 900].map((w) => document.fonts.load(`${w} 40px Cairo`, 'مشروع 123'))).then(() => continueRender(h));
  }, [h]);
  return <style>{fontCss()}</style>;
};

const A = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
const Num: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>;
/** سطر نص مركزي */
const L: React.FC<{top: number; size: number; w?: number; color?: string; lh?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({top, size, w = 700, color = '#fff', lh = 1.3, style, children}) =>
    <div style={A({left: 0, right: 0, top, textAlign: 'center', fontSize: size, fontWeight: w, color, lineHeight: lh, ...style})}>{children}</div>;

const Scene: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => {
  const i = a <= 0 ? clamp(t / 0.5) : clamp((t - (a - 0.3)) / 0.6);
  const o = b >= DURATION_SEC ? 1 : clamp((b + 0.3 - t) / 0.6);
  const op = eio(Math.min(i, o));
  if (op <= 0) return null;
  const out = b < DURATION_SEC ? P(t, b - 0.3, 0.6) : 0;
  const inn = a > 0 ? 1 - P(t, a - 0.3, 0.9) : 0;
  return <div style={A({inset: 0, opacity: op, transform: `translateY(${-30 * eio(out) + 24 * eio(inn)}px) scale(${1 + 0.012 * eio(inn)})`})}>{children}</div>;
};

const Svg: React.FC<{html: string; style?: React.CSSProperties}> = ({html, style}) =>
  <svg style={A({left: 0, top: 0, ...style})} width={1080} height={1920} viewBox="0 0 1080 1920" dangerouslySetInnerHTML={{__html: html}} />;

const Card: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) =>
  <div style={A({borderRadius: 40, background: 'linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03))', border: '3px solid rgba(226,185,75,.55)', boxShadow: '0 24px 60px rgba(0,0,0,.35)', textAlign: 'center', ...style})}>{children}</div>;
const Tag: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <div style={{display: 'inline-block', padding: '4px 34px', border: `3px solid ${GOLD}`, borderRadius: 40, fontSize: 34, fontWeight: 700, color: GOLDL, ...style}}>{children}</div>;

/** ترويسة مراحل الطريق: وسم + رقم + عنوان + وصف */
const Hdr: React.FC<{t: number; a: number; n: string; title: string; sub: React.ReactNode; pill: string}> = ({t, a, n, title, sub, pill}) => {
  const it = (d: number): React.CSSProperties => rise(t, a + 0.4 + d, 0.6, 32);
  return <div style={A({left: 0, right: 0, top: 215, textAlign: 'center'})}>
    <div style={it(0)}><Tag>{pill}</Tag></div>
    <div style={{...it(0.25), fontSize: 130, fontWeight: 900, color: GOLD, lineHeight: 1.1}}>{n}</div>
    <div style={{...it(0.5), fontSize: 78, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{title}</div>
    <div style={{...it(0.75), fontSize: 46, fontWeight: 700, lineHeight: 1.4, color: 'rgba(255,255,255,.85)'}}>{sub}</div>
  </div>;
};

const houseIcon = `<svg width="90" height="90" viewBox="0 0 100 100" fill="none" stroke="#E2B94B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M10 48 L50 14 L90 48"/><path d="M20 42 V86 H80 V42"/><path d="M42 86 V62 H58 V86"/></svg>`;
const craneIcon = `<svg width="90" height="90" viewBox="0 0 100 100" fill="none" stroke="#E2B94B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M14 92 H86"/><path d="M26 92 V30 H54 V92"/><path d="M26 18 H92"/><path d="M40 18 V30"/><path d="M84 18 V32"/><path d="M34 44 H46 M34 58 H46 M34 72 H46"/></svg>`;

// ===================== المشاهد =====================
const S1: React.FC<{t: number}> = ({t}) => {
  const d = eio(P(t, 0.5, 1.0)), e = eio(P(t, 1.3, 2.0)), det = P(t, 3.0, 0.8);
  const base = [Pt(0, 0, 0), Pt(1, 0, 0), Pt(1, 1, 0), Pt(0, 1, 0), Pt(0, 0, 0)];
  let g = groundShadow(eo(P(t, 0.3, 1)));
  if (e <= 0) g += `<path d="M${base.map((p) => p[0] + ' ' + p[1]).join(' L')}" fill="rgba(226,185,75,${0.12 * d})" stroke="${GOLDL}" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - d}" stroke-linejoin="round"/>`;
  else g += building(500 * e, det, 0, 0);
  const k2 = eo(P(t, 3.9, 0.7));
  return <>
    <L top={250} size={124} w={900} color={GOLD} lh={1.25} style={{whiteSpace: 'nowrap', ...rise(t, 0.0, 0.9, 30)}}>المهدية ريزيدنس</L>
    <L top={430} size={54} lh={1.4} style={rise(t, 0.7, 0.8, 30)}>مشروع عقاري يجمع بين<br />السكن والاستثمار</L>
    <Svg html={g} />
    <div style={A({left: 0, right: 0, top: 1690, display: 'flex', justifyContent: 'center', gap: 24, opacity: k2, transform: `translateY(${(1 - k2) * 40}px)`})}>
      <div style={{padding: '14px 36px', borderRadius: 50, background: 'rgba(10,24,48,.9)', border: `3px solid ${GOLD}`, fontSize: 50, fontWeight: 900}}><Num style={{color: GOLD}}>10</Num> شقق سكنية</div>
      <div style={{padding: '14px 36px', borderRadius: 50, background: 'rgba(10,24,48,.9)', border: `3px solid ${GOLD}`, fontSize: 50, fontWeight: 900}}><Num style={{color: GOLD}}>4</Num> محلات تجارية</div>
    </div>
    <L top={1835} size={28} w={400} color="rgba(255,255,255,.6)">تصوّر توضيحي</L>
  </>;
};

const S2: React.FC<{t: number}> = ({t}) => {
  const a = 6;
  const c1 = eo(P(t, a + 1.0, 0.8)), c2 = eo(P(t, a + 1.5, 0.8));
  const n1 = fmt(4050000 * eo(P(t, a + 1.3, 1.4))), n2 = fmt(4180075 * eo(P(t, a + 1.8, 1.4)));
  const plus = eb(P(t, a + 2.9, 0.5));
  const tot = eo(P(t, a + 3.4, 0.8)), nt = fmt(8230075 * eo(P(t, a + 3.6, 1.6)));
  const dk = eo(P(t, a + 5.8, 1.8));
  const C = 2 * Math.PI * 170, o = 0.492 * C * dk, dv = 0.508 * C * dk;
  const pcO = (49.2 * dk).toFixed(1), pcD = (50.8 * dk).toFixed(1);
  const donut = `<g transform="rotate(-90 220 220)"><circle cx="220" cy="220" r="170" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="56"/>
    <circle cx="220" cy="220" r="170" fill="none" stroke="#fff" stroke-width="56" stroke-dasharray="${o} ${C - o}"/>
    <circle cx="220" cy="220" r="170" fill="none" stroke="${GOLD}" stroke-width="56" stroke-dasharray="${dv} ${C - dv}" stroke-dashoffset="${-o}"/></g>`;
  return <>
    <L top={150} size={86} w={900} color={GOLD} style={rise(t, a + 0.3, 0.7, 30)}>الملخص المالي للمشروع</L>
    <Card style={{right: 40, top: 300, width: 480, height: 340, opacity: c1, transform: `translateX(${(1 - c1) * 160}px)`, paddingTop: 22}}>
      <div style={{display: 'flex', justifyContent: 'center', height: 90}} dangerouslySetInnerHTML={{__html: houseIcon}} />
      <div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.3, marginTop: 6}}>القيمة السوقية للأرض</div>
      <div style={{fontSize: 74, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{n1}</Num></div>
      <div style={{fontSize: 38, fontWeight: 700}}>ريال</div>
    </Card>
    <Card style={{left: 40, top: 300, width: 480, height: 340, opacity: c2, transform: `translateX(${-(1 - c2) * 160}px)`, paddingTop: 22}}>
      <div style={{display: 'flex', justifyContent: 'center', height: 90}} dangerouslySetInnerHTML={{__html: craneIcon}} />
      <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.2, marginTop: 6}}>تكاليف البناء والتطوير<div style={{fontSize: 27, fontWeight: 400, color: 'rgba(255,255,255,.8)'}}>تشمل الخدمات والرسوم والتوصيلات</div></div>
      <div style={{fontSize: 74, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{n2}</Num></div>
      <div style={{fontSize: 36, fontWeight: 700}}>ريال</div>
    </Card>
    <div style={A({left: 508, top: 438, width: 64, height: 64, borderRadius: 32, background: GOLD, color: NAVY, fontSize: 50, fontWeight: 900, textAlign: 'center', lineHeight: '58px', transform: `scale(${plus})`, opacity: clamp(plus)})}>+</div>
    <Card style={{left: 60, right: 60, top: 690, height: 215, opacity: tot, transform: `translateY(${(1 - tot) * 40}px)`, borderColor: GOLD, background: 'linear-gradient(160deg,rgba(226,185,75,.20),rgba(226,185,75,.05))'}}>
      <div style={{fontSize: 46, fontWeight: 700, marginTop: 18}}>إجمالي تكلفة المشروع</div>
      <div style={{fontSize: 108, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{nt}</Num> <span style={{fontSize: 46, color: '#fff'}}>ريال</span></div>
    </Card>
    <L top={950} size={46} w={700} color="rgba(255,255,255,.85)" style={rise(t, a + 5.2, 0.6, 30)}>نسب المساهمة</L>
    <div style={A({left: 320, top: 1030, width: 440, height: 440, opacity: clamp(dk * 4)})}>
      <svg width="440" height="440" viewBox="0 0 440 440" dangerouslySetInnerHTML={{__html: donut}} />
      <div style={A({left: 0, right: 0, top: 160, textAlign: 'center', fontSize: 100, fontWeight: 900, color: '#fff'})}>100<span style={{fontSize: 56}}>%</span></div>
    </div>
    <div style={A({left: 70, right: 70, top: 1520, display: 'flex', gap: 24, opacity: eo(P(t, a + 7.2, 0.7))})}>
      <div style={{flex: 1, borderRadius: 30, padding: '18px 10px', background: 'rgba(255,255,255,.08)', border: '3px solid #fff', textAlign: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 700}}>مالك الأرض</div>
        <div style={{fontSize: 86, fontWeight: 900, lineHeight: 1.1}}><Num>{pcO}%</Num></div>
      </div>
      <div style={{flex: 1, borderRadius: 30, padding: '18px 10px', background: 'rgba(226,185,75,.14)', border: `3px solid ${GOLD}`, textAlign: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 700}}>المطور والمستثمر</div>
        <div style={{fontSize: 86, fontWeight: 900, lineHeight: 1.1, color: GOLD}}><Num>{pcD}%</Num></div>
      </div>
    </div>
  </>;
};

const S3: React.FC<{t: number}> = ({t}) => {
  const a = 16;
  const k1 = eo(P(t, a + 0.7, 0.8)), k2 = eo(P(t, a + 1.1, 0.8));
  const box = (k: number, side: 'right' | 'left', tag: string, title: string, children: React.ReactNode) =>
    <Card style={{[side]: 40, top: 250, width: 480, height: 850, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, paddingTop: 24} as React.CSSProperties}>
      <Tag style={{fontSize: 36}}>{tag}</Tag>
      <div style={{fontSize: 62, fontWeight: 900, lineHeight: 1.3, marginTop: 6, whiteSpace: 'nowrap'}}>{title}</div>
      {children}
    </Card>;
  const strip = eo(P(t, a + 4.4, 0.8)), note = eo(P(t, a + 6.0, 0.8));
  return <>
    <L top={120} size={80} w={900} color={GOLD} lh={1.2} style={rise(t, a + 0.3, 0.7, 30)}>خياران واضحان للتسوية</L>
    {box(k1, 'right', 'الخيار الأول', 'المناصفة', <>
      <div style={{fontSize: 118, fontWeight: 900, color: GOLD, lineHeight: 1.1, marginTop: 6}}><Num>50%</Num></div>
      <div style={{fontSize: 46, fontWeight: 700}}>لكل طرف</div>
      <div style={{height: 4, width: 200, margin: '22px auto', background: GOLD, borderRadius: 2}} />
      <div style={{fontSize: 36, fontWeight: 700, color: 'rgba(255,255,255,.85)', lineHeight: 1.3}}>تسوية مبدئية لفرق المساهمات</div>
      <div style={{fontSize: 64, fontWeight: 900, color: GOLD, lineHeight: 1.2}}><Num>65,037.50</Num></div>
      <div style={{fontSize: 36, fontWeight: 700}}>ريال</div>
      <div style={{fontSize: 33, fontWeight: 700, color: 'rgba(255,255,255,.9)', lineHeight: 1.3, marginTop: 2}}>يدفعها مالك الأرض للمطور</div>
    </>)}
    {box(k2, 'left', 'الخيار الثاني', 'وفق المساهمة', <>
      <div style={{fontSize: 118, fontWeight: 900, color: GOLD, lineHeight: 1.1, marginTop: 6}}><Num>49.2%</Num></div>
      <div style={{fontSize: 44, fontWeight: 700}}>لمالك الأرض</div>
      <div style={{height: 4, width: 200, margin: '22px auto', background: GOLD, borderRadius: 2}} />
      <div style={{fontSize: 118, fontWeight: 900, color: GOLD, lineHeight: 1.1}}><Num>50.8%</Num></div>
      <div style={{fontSize: 44, fontWeight: 700}}>للمطور والمستثمر</div>
    </>)}
    <div style={A({left: 40, right: 40, top: 1135, opacity: strip, transform: `translateY(${(1 - strip) * 30}px)`})}>
      <div style={{textAlign: 'center', fontSize: 38, fontWeight: 700, color: GOLDL, marginBottom: 12}}>مساران منفصلان في الحساب</div>
      <div style={{display: 'flex', gap: 20}}>
        <div style={{flex: 1, borderRadius: 28, padding: '14px 12px', textAlign: 'center', background: 'rgba(226,185,75,.18)', border: `3px solid ${GOLD}`}}>
          <div style={{fontSize: 36, fontWeight: 700, lineHeight: 1.3}}>تسوية فرق المساهمات</div>
          <div style={{fontSize: 52, fontWeight: 900, color: GOLD}}><Num>65,037.50</Num> <span style={{fontSize: 32, color: '#fff'}}>ريال</span></div>
        </div>
        <div style={{flex: 1, borderRadius: 28, padding: '14px 12px', textAlign: 'center', background: 'rgba(255,255,255,.07)', border: '3px dashed rgba(255,255,255,.7)'}}>
          <div style={{fontSize: 36, fontWeight: 700, lineHeight: 1.3}}>فروقات القيم السوقية للوحدات</div>
          <div style={{fontSize: 40, fontWeight: 900, lineHeight: 1.5}}>تُحتسب بصورة مستقلة</div>
        </div>
      </div>
    </div>
    <div style={A({left: 50, right: 50, top: 1520, padding: '26px 34px', borderRadius: 36, background: 'rgba(255,255,255,.07)', border: '3px solid rgba(226,185,75,.5)', textAlign: 'center', fontSize: 46, fontWeight: 700, lineHeight: 1.5, opacity: note, transform: `translateY(${(1 - note) * 30}px)`})}>
      «في كلا الخيارين، يعتمد التوزيع النهائي على <span style={{color: GOLD, fontWeight: 900}}>القيمة السوقية الفعلية</span> للشقق والمحلات.»
    </div>
  </>;
};

const S4: React.FC<{t: number}> = ({t}) => {
  const a = 25;
  // بطاقتان ماليتان تلتقيان وتتحولان إلى الخط الزمني
  const m = eio(P(t, a + 0.9, 1.0));
  const cardOp = clamp(P(t, a + 0.2, 0.5)) * (1 - clamp((m - 0.6) / 0.4));
  const cw = 420 * (1 - 0.75 * m), ch = 230 * (1 - 0.75 * m);
  const dx = 250 * (1 - m);
  const card = (cx: number, label: string) => `<g opacity="${cardOp}"><rect x="${cx - cw / 2}" y="${960 - ch / 2}" width="${cw}" height="${ch}" rx="${36 * (1 - 0.6 * m)}" fill="rgba(255,255,255,.08)" stroke="#E2B94B" stroke-width="4"/>
     <text x="${cx}" y="${960 + 14}" text-anchor="middle" font-size="${46 * (1 - m)}" font-weight="900" fill="#E2B94B">${label}</text></g>`;
  return <>
    <L top={250} size={64} lh={1.4} style={rise(t, a + 0.3, 0.8, 30)}>بعد الاتفاق على آلية التسوية…</L>
    <L top={380} size={78} w={900} color={GOLD} lh={1.35} style={rise(t, a + 1.0, 0.8, 30)}>تبدأ الخطوات العملية<br />للمشروع</L>
    <Svg html={card(540 + dx, 'الخيار') + card(540 - dx, 'الخيار')} />
  </>;
};

const S5: React.FC<{t: number}> = ({t}) => {
  const a = 30, k = eo(P(t, a + 0.9, 0.9));
  return <>
    <Hdr t={t} a={a} n="01" title="توقيع العقد" sub="اعتماد الاتفاق وتحديد التزامات الأطراف" pill="مرحلة قادمة" />
    <div style={A({left: 220, top: 790, width: 640, height: 840, opacity: k, transform: `translateY(${(1 - k) * 140}px) rotate(${-1.5 * k}deg)`})} dangerouslySetInnerHTML={{__html: docContract(t, a)}} />
  </>;
};
const S6: React.FC<{t: number}> = ({t}) => {
  const a = 35, k = eo(P(t, a + 0.9, 0.9));
  return <>
    <Hdr t={t} a={a} n="02" title="إصدار الوكالة" sub="استكمال التفويضات اللازمة للمشروع" pill="مرحلة قادمة" />
    <div style={A({left: 220, top: 790, width: 640, height: 840, opacity: k, transform: `translateY(${(1 - k) * 140}px) rotate(${1.5 * k}deg)`})} dangerouslySetInnerHTML={{__html: docPower(t, a)}} />
  </>;
};
const S7: React.FC<{t: number}> = ({t}) => {
  const a = 40;
  return <>
    <Hdr t={t} a={a} n="03" title="التعاقد مع مكتب هندسي" sub={<>إعداد التصاميم والمخططات<br />واستخراج رخصة البناء</>} pill="مرحلة قادمة" />
    <Svg html={blueprintToModel(t, a, {draw: 1.0, rooms: 2.3, extrude: 3.7, extrudeDur: 2.4, details: 5.7})} />
  </>;
};
const S8: React.FC<{t: number}> = ({t}) => {
  const a = 47;
  return <>
    <Hdr t={t} a={a} n="04" title="البدء في التنفيذ" sub="الانتقال من المخططات إلى أعمال البناء" pill="مرحلة قادمة" />
    <Svg html={construction(t, a)} />
  </>;
};
const S9: React.FC<{t: number}> = ({t}) => {
  const a = 52;
  const e = eio(P(t, a + 0.3, 1.1)), det = P(t, a + 0.9, 0.5);
  const hA = eio(P(t, a + 1.4, 0.6)), hS = eio(P(t, a + 2.2, 0.6));
  let s = groundShadow(1) + building(500 * e, det, hA, hS);
  const lab = (y: number, txt: string, num: string, k: number, xl: number) => `<g opacity="${k}" transform="translate(${(1 - k) * 40},0)"><line x1="${xl}" y1="${y}" x2="880" y2="${y}" stroke="#E2B94B" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
     <circle cx="${xl}" cy="${y}" r="9" fill="#F4D983"/><rect x="880" y="${y - 52}" width="170" height="104" rx="26" fill="rgba(10,24,48,.92)" stroke="#E2B94B" stroke-width="4"/>
     <text x="965" y="${y + 4}" text-anchor="middle" font-size="64" font-weight="900" fill="#F4D983">${num}</text>
     <text x="965" y="${y + 40}" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">${txt}</text></g>`;
  s += lab(1130, 'شقق', '10', hA, Pt(1, 0.25, 300)[0]) + lab(1445, 'محلات', '4', hS, Pt(1, 0.25, 45)[0]);
  return <>
    <Hdr t={t} a={a} n="05" title="فرز الوحدات واستلامها" sub={<>استكمال الإجراءات وتوزيع<br />الوحدات وفق الاتفاق</>} pill="مرحلة مستقبلية بعد اكتمال الأعمال" />
    <Svg html={s} />
    <L top={1700} size={34} w={700} color={GOLDL} style={rise(t, a + 2.6, 0.6, 20)}>تأتي بعد اكتمال الأعمال والمتطلبات اللازمة</L>
  </>;
};
const S10: React.FC<{t: number}> = ({t}) => {
  const a = 56;
  const e = eio(P(t, a + 0.0, 1.3));
  const gk = eo(P(t, a + 0.5, 1.5));
  let s = `<defs><radialGradient id="rgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F4D983" stop-opacity=".5"/><stop offset="1" stop-color="#F4D983" stop-opacity="0"/></radialGradient></defs>
    <circle cx="540" cy="1150" r="${250 + 450 * gk}" fill="url(#rgl)" opacity="${gk}"/>`;
  for (let i = 0; i < 14; i++) {
    const ang = (i * Math.PI) / 7 + t * 0.1, r1 = 300, r2 = 300 + 450 * gk;
    s += `<line x1="${540 + Math.cos(ang) * r1}" y1="${1150 + Math.sin(ang) * r1}" x2="${540 + Math.cos(ang) * r2}" y2="${1150 + Math.sin(ang) * r2}" stroke="#E2B94B" stroke-opacity="${0.16 * gk}" stroke-width="3"/>`;
  }
  s += groundShadow(1) + building(500 * e, P(t, a + 0.6, 0.6), 0, 0);
  const kb = eo(P(t, a + 2.2, 0.7));
  return <>
    <Svg html={s} />
    <L top={235} size={100} w={900} lh={1.2} style={rise(t, a + 0.3, 0.7, 40)}>القرار اليوم…</L>
    <L top={355} size={132} w={900} color={GOLD} lh={1.2} style={{opacity: clamp(P(t, a + 0.9, 0.4)), transform: `scale(${0.75 + 0.25 * eb(P(t, a + 0.9, 0.8))})`}}>بداية الإنجاز</L>
    <L top={540} size={52} lh={1.4} style={rise(t, a + 1.6, 0.7, 30)}>خطوات واضحة، وشراكة نحو التنفيذ.</L>
    <div style={A({left: 0, right: 0, top: 1635, textAlign: 'center', opacity: kb, transform: `translateY(${(1 - kb) * 40}px)`})}>
      <div style={{fontSize: 84, fontWeight: 900, color: GOLD, lineHeight: 1.3}}>المهدية ريزيدنس</div>
      <div style={{height: 6, width: 520 * kb, borderRadius: 3, margin: '4px auto 10px', background: `linear-gradient(270deg,transparent,${GOLD},transparent)`}} />
      <div style={{fontSize: 54, fontWeight: 700, lineHeight: 1.3}}>من الاتفاق إلى الإنجاز</div>
    </div>
    <L top={1868} size={24} w={400} color="rgba(255,255,255,.55)">تصوّر توضيحي</L>
  </>;
};

// ===================== التجميع =====================
export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tl = timeline(t);
  return (
    <div style={{width: 1080, height: 1920, position: 'relative', overflow: 'hidden', direction: 'rtl', fontFamily: "Cairo,'DejaVu Sans',sans-serif", color: '#fff',
      background: `radial-gradient(ellipse 900px 1100px at 50% 35%,#16315F 0%,${NAVY} 70%)`}}>
    <Fonts />
      <div style={A({width: 700, height: 700, borderRadius: '50%', filter: 'blur(90px)', background: 'rgba(226,185,75,.16)', transform: `translate(${300 + 160 * Math.sin(t / 4)}px,${200 + 120 * Math.cos(t / 5)}px)`})} />
      <div style={A({width: 600, height: 600, borderRadius: '50%', filter: 'blur(90px)', background: 'rgba(60,110,200,.20)', transform: `translate(${-100 + 140 * Math.cos(t / 6)}px,${1100 + 160 * Math.sin(t / 3.5)}px)`})} />
      <div style={A({inset: 0, opacity: 0.07, backgroundImage: `linear-gradient(${GOLD} 1px,transparent 1px),linear-gradient(90deg,${GOLD} 1px,transparent 1px)`, backgroundSize: '90px 90px', transform: `translateY(${(t * 6) % 90}px)`})} />
      <Scene t={t} a={0} b={6}><S1 t={t} /></Scene>
      <Scene t={t} a={6} b={16}><S2 t={t} /></Scene>
      <Scene t={t} a={16} b={25}><S3 t={t} /></Scene>
      <Scene t={t} a={25} b={30}><S4 t={t} /></Scene>
      <Scene t={t} a={30} b={35}><S5 t={t} /></Scene>
      <Scene t={t} a={35} b={40}><S6 t={t} /></Scene>
      <Scene t={t} a={40} b={47}><S7 t={t} /></Scene>
      <Scene t={t} a={47} b={52}><S8 t={t} /></Scene>
      <Scene t={t} a={52} b={56}><S9 t={t} /></Scene>
      <Scene t={t} a={56} b={60}><S10 t={t} /></Scene>
      <Svg html={tl.html} style={{opacity: tl.op, pointerEvents: 'none'}} />
    </div>
  );
};
