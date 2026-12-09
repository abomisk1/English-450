import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, eb, eio, eo, fmt, P, rise} from './lib/anim';
import {blueprintToModel, building, construction, groundShadow, Pt} from './lib/iso';
import {timeline} from './lib/timeline';
import {docContract, docPower} from './lib/docs';
import {A, Card, Fonts, GOLD, GOLDL, Hdr, IC, icon, L, NAVY, Num, Scene, Svg, Tag} from './ui';

export const FPS30 = 30;
export const DURATION_102 = 102;
const BAYS6 = [[0.05, 0.33], [0.36, 0.64], [0.67, 0.95]]; // 3 محلات لكل واجهة × واجهتان = 6
const STARTS2 = [63, 69, 75, 82, 88];
const note = (t: number, s: number): React.CSSProperties => rise(t, s, 0.7, 30);

// ---------- 1: التعريف ----------
const S1: React.FC<{t: number}> = ({t}) => {
  const d = eio(P(t, 0.5, 1.0)), e = eio(P(t, 1.3, 2.2)), det = P(t, 3.2, 0.8);
  const base = [Pt(0, 0, 0), Pt(1, 0, 0), Pt(1, 1, 0), Pt(0, 1, 0), Pt(0, 0, 0)];
  let g = groundShadow(eo(P(t, 0.3, 1)));
  if (e <= 0) g += `<path d="M${base.map((p) => p[0] + ' ' + p[1]).join(' L')}" fill="rgba(226,185,75,${0.12 * d})" stroke="${GOLDL}" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - d}" stroke-linejoin="round"/>`;
  else g += building(500 * e, det, 0, 0, BAYS6);
  const k1 = eo(P(t, 4.3, 0.7)), k2 = eo(P(t, 5.0, 0.7)), k3 = eb(P(t, 5.9, 0.7));
  const pill: React.CSSProperties = {padding: '12px 32px', borderRadius: 50, background: 'rgba(10,24,48,.92)', border: `3px solid ${GOLD}`, fontSize: 46, fontWeight: 900};
  return <>
    <L top={230} size={124} w={900} color={GOLD} lh={1.25} style={{whiteSpace: 'nowrap', ...rise(t, 0.0, 0.9, 30)}}>المهدية ريزيدنس</L>
    <L top={410} size={52} lh={1.4} style={rise(t, 0.8, 0.8, 30)}>مشروع سكني وتجاري يجمع بين<br />السكن والاستثمار</L>
    <Svg html={g} />
    <div style={A({left: 0, right: 0, top: 1655, display: 'flex', justifyContent: 'center', gap: 22})}>
      <div style={{...pill, opacity: k1, transform: `translateY(${(1 - k1) * 40}px)`}}><Num style={{color: GOLD}}>{Math.round(10 * k1)}</Num> شقق سكنية</div>
      <div style={{...pill, opacity: k2, transform: `translateY(${(1 - k2) * 40}px)`}}><Num style={{color: GOLD}}>{Math.round(6 * k2)}</Num> محلات تجارية</div>
    </div>
    <div style={A({left: 0, right: 0, top: 1765, textAlign: 'center', opacity: clamp(k3), transform: `scale(${0.7 + 0.3 * k3})`})}>
      <span style={{display: 'inline-block', padding: '8px 44px', borderRadius: 50, background: `linear-gradient(90deg,${GOLDL},${GOLD})`, color: NAVY, fontSize: 52, fontWeight: 900}}>إجمالي <Num>16</Num> وحدة</span>
    </div>
    <L top={1872} size={24} w={400} color="rgba(255,255,255,.6)">تصوّر توضيحي</L>
  </>;
};

// ---------- 2: الملخص المالي ----------
const S2: React.FC<{t: number}> = ({t}) => {
  const a = 8;
  const rows = [
    {ic: IC.land, label: 'القيمة السوقية للأرض', v: 4050000, s: 0.9},
    {ic: IC.build, label: 'تكاليف البناء وأتعاب التطوير', v: 3899531, s: 2.3},
    {ic: IC.fees, label: 'تكاليف الخدمات والرسوم والتوصيلات', v: 280544, s: 3.7},
  ];
  const tot = eo(P(t, a + 5.6, 0.9)), nt = fmt(8230075 * eo(P(t, a + 5.9, 1.8)));
  const bar = eio(P(t, a + 8.4, 1.4)), leg = eo(P(t, a + 9.6, 0.7));
  const seg = [[49.2, '#fff'], [47.4, GOLD], [3.4, GOLDL]] as const;
  return <div style={A({left: 0, right: 0, top: 70, bottom: 0})}>
    <L top={170} size={86} w={900} color={GOLD} style={rise(t, a + 0.3, 0.7, 30)}>الملخص المالي للمشروع</L>
    {rows.map((r, i) => {
      const k = eo(P(t, a + r.s, 0.8));
      return <Card key={i} style={{left: 60, right: 60, top: 330 + i * 230, height: 200, opacity: k, transform: `translateX(${(1 - k) * 140}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', textAlign: 'right'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, flex: 1}}>
          <div dangerouslySetInnerHTML={{__html: icon(r.ic, 84)}} />
          <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.3}}>{r.label}</div>
        </div>
        <div style={{textAlign: 'center', minWidth: 330}}>
          <div style={{fontSize: 68, fontWeight: 900, color: GOLD, lineHeight: 1.1}}><Num>{fmt(r.v * eo(P(t, a + r.s + 0.3, 1.3)))}</Num></div>
          <div style={{fontSize: 34, fontWeight: 700}}>ريال</div>
        </div>
      </Card>;
    })}
    <Card style={{left: 60, right: 60, top: 1060, height: 270, opacity: tot, transform: `scale(${0.94 + 0.06 * tot})`, borderColor: GOLD, background: 'linear-gradient(160deg,rgba(226,185,75,.24),rgba(226,185,75,.06))', boxShadow: `0 0 ${50 + 20 * Math.sin(t * 3)}px rgba(226,185,75,.35)`}}>
      <div style={{fontSize: 50, fontWeight: 700, marginTop: 28}}>إجمالي تكلفة المشروع</div>
      <div style={{fontSize: 124, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>{nt}</Num> <span style={{fontSize: 48, color: '#fff'}}>ريال</span></div>
    </Card>
    <div style={A({left: 60, right: 60, top: 1440, height: 74, borderRadius: 37, overflow: 'hidden', display: 'flex', background: 'rgba(255,255,255,.08)'})}>
      {seg.map(([w, c], i) => <div key={i} style={{width: `${w * bar}%`, background: c, borderLeft: i > 0 ? `3px solid ${NAVY}` : undefined}} />)}
    </div>
    <div style={A({left: 60, right: 60, top: 1545, display: 'flex', justifyContent: 'space-between', opacity: leg, fontSize: 34, fontWeight: 700})}>
      {[['الأرض', '49.2%', '#fff'], ['البناء والأتعاب', '47.4%', GOLD], ['الخدمات', '3.4%', GOLDL]].map(([n, p, c]) =>
        <div key={n} style={{display: 'flex', alignItems: 'center', gap: 10}}><span style={{width: 24, height: 24, borderRadius: 12, background: c}} />{n} <Num style={{color: c, fontWeight: 900}}>{p}</Num></div>)}
    </div>
  </div>;
};

// ---------- 3: مساهمات الأطراف ----------
const S3: React.FC<{t: number}> = ({t}) => {
  const a = 20;
  const c1 = eo(P(t, a + 0.8, 0.8)), c2 = eo(P(t, a + 1.3, 0.8));
  const W = 920, w1 = W * 4050000 / 4180075;
  const bo = eo(P(t, a + 4.4, 1.0)), kx = eo(P(t, a + 5.6, 0.9));
  const g = eo(P(t, a + 7.0, 0.8));
  const card = (side: 'right' | 'left', k: number, n: string, who: string, sub: string, v: number, pct: string, delay: number) =>
    <Card style={{[side]: 40, top: 270, width: 480, height: 470, opacity: k, transform: `translateX(${(side === 'right' ? 1 : -1) * (1 - k) * 160}px)`, paddingTop: 28} as React.CSSProperties}>
      <div style={{fontSize: 52, fontWeight: 900}}>{who}</div>
      <div style={{fontSize: 30, fontWeight: 400, color: 'rgba(255,255,255,.8)', height: 40}}>{sub}</div>
      <div style={{fontSize: 70, fontWeight: 900, color: GOLD, lineHeight: 1.2, marginTop: 8}}><Num>{fmt(v * eo(P(t, a + delay, 1.4)))}</Num></div>
      <div style={{fontSize: 36, fontWeight: 700}}>ريال</div>
      <div style={{marginTop: 14}}><span style={{display: 'inline-block', padding: '0 34px', borderRadius: 40, border: `3px solid ${GOLD}`, fontSize: 64, fontWeight: 900, color: GOLD}}><Num>{pct}</Num></span></div>
    </Card>;
  return <div style={A({left: 0, right: 0, top: 150, bottom: 0})}>
    <L top={140} size={86} w={900} color={GOLD} style={rise(t, a + 0.3, 0.7, 30)}>مساهمات الأطراف</L>
    {card('right', c1, '', 'مالك الأرض', 'قيمة الأرض', 4050000, '49.2%', 1.1)}
    {card('left', c2, '', 'المطور والمستثمر', 'البناء والخدمات والرسوم', 4180075, '50.8%', 1.6)}
    <div style={A({right: 80, width: 920, top: 840, height: 220, opacity: clamp(bo * 3)})}>
      <div style={A({right: 0, top: 0, height: 64, width: w1 * bo, borderRadius: 14, background: '#fff'})} />
      <div style={A({right: 0, top: 110, height: 64, width: w1 * bo, borderRadius: '0 14px 14px 0', background: '#9C7A24'})} />
      <div style={A({right: w1, top: 110, height: 64, width: (W - w1) * kx, borderRadius: '14px 0 0 14px', background: `linear-gradient(90deg,${GOLDL},${GOLD})`, boxShadow: `0 0 30px rgba(244,217,131,${0.6 + 0.3 * Math.sin(t * 6)})`})} />
      <div style={A({right: w1, top: -14, height: 200, width: 0, borderRight: '4px dashed rgba(255,255,255,.7)', opacity: kx})} />
    </div>
    <div style={A({left: 0, right: 0, top: 1160, textAlign: 'center', opacity: g, transform: `translateY(${(1 - g) * 40}px)`})}>
      <div style={{fontSize: 62, fontWeight: 700}}>فرق المساهمات</div>
      <div style={{fontSize: 150, fontWeight: 900, color: GOLD, lineHeight: 1.15}}><Num>130,075</Num></div>
      <div style={{fontSize: 52, fontWeight: 700}}>ريال</div>
    </div>
  </div>;
};

// ---------- 4: خياران للتسوية ----------
const S4: React.FC<{t: number}> = ({t}) => {
  const a = 30;
  const k1 = eo(P(t, a + 0.7, 0.8)), k2 = eo(P(t, a + 1.1, 0.8));
  const R = [2.0, 3.0, 5.0, 7.5].map((s) => eo(P(t, a + s, 0.7)));
  const row = (k: number): React.CSSProperties => ({opacity: k, transform: `translateY(${(1 - k) * 30}px)`});
  const pct = (p: string, who: string, k: number) => <div style={{...row(k), display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 12, marginTop: 14}}>
    <Num style={{fontSize: 64, fontWeight: 900, color: GOLD}}>{p}</Num><span style={{fontSize: 35, fontWeight: 700, whiteSpace: 'nowrap'}}>{who}</span></div>;
  const txt = (s: React.ReactNode, k: number) => <div style={{...row(k), fontSize: 38, fontWeight: 700, lineHeight: 1.35, color: 'rgba(255,255,255,.92)', padding: '0 20px', marginTop: 28}}>{s}</div>;
  const nt = eo(P(t, a + 10.2, 0.8));
  const sep = <div style={{height: 4, width: 160, margin: '20px auto 0', background: GOLD, borderRadius: 2}} />;
  const box = (side: 'right' | 'left', k: number, tag: string, title: string, children: React.ReactNode) =>
    <Card style={{[side]: 40, top: 230, width: 480, height: 1010, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, paddingTop: 26} as React.CSSProperties}>
      <Tag style={{fontSize: 36}}>{tag}</Tag>
      <div style={{fontSize: 54, fontWeight: 900, lineHeight: 1.25, marginTop: 8, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px'}}>{title}</div>
      {sep}
      {children}
    </Card>;
  return <div style={A({left: 0, right: 0, top: 90, bottom: 0})}>
    <L top={100} size={80} w={900} color={GOLD} lh={1.2} style={rise(t, a + 0.3, 0.7, 30)}>خياران للتسوية</L>
    {box('right', k1, 'الخيار الأول', 'المناصفة', <>
      {pct('50%', 'لمالك الأرض', R[0])}{pct('50%', 'للمطور والمستثمر', R[1])}
      <div style={{...row(R[2]), marginTop: 26}}>
        <div style={{fontSize: 38, fontWeight: 700, color: 'rgba(255,255,255,.92)', lineHeight: 1.3}}>تسوية مبدئية لفرق المساهمات</div>
        <div style={{fontSize: 68, fontWeight: 900, color: GOLD, lineHeight: 1.2}}><Num>65,037.50</Num> <span style={{fontSize: 36, color: '#fff'}}>ريال</span></div>
        <div style={{fontSize: 32, fontWeight: 400, color: 'rgba(255,255,255,.8)'}}>نصف فرق المساهمات (<Num>130,075</Num>)</div>
      </div>
      {txt(<>تُحتسب فروقات القيم السوقية للوحدات <span style={{color: GOLD, fontWeight: 900}}>بشكل مستقل</span></>, R[3])}
    </>)}
    {box('left', k2, 'الخيار الثاني', 'التوزيع وفق المساهمات', <>
      {pct('49.2%', 'لمالك الأرض', R[0])}{pct('50.8%', 'للمطور والمستثمر', R[1])}
      {txt(<>توزيع الوحدات وفق نسب المساهمة والقيم السوقية</>, R[2])}
      {txt(<>تسوية فروقات قيم الوحدات <span style={{color: GOLD, fontWeight: 900}}>عند الحاجة</span></>, R[3])}
    </>)}
    <div style={A({left: 50, right: 50, top: 1320, padding: '34px 36px', borderRadius: 36, background: 'rgba(255,255,255,.07)', border: '3px solid rgba(226,185,75,.5)', textAlign: 'center', fontSize: 48, fontWeight: 700, lineHeight: 1.55, ...row(nt)})}>
      «يعتمد التوزيع النهائي في كلا الخيارين على <span style={{color: GOLD, fontWeight: 900}}>القيمة السوقية الفعلية</span> للشقق والمحلات.»
    </div>
  </div>;
};

// ---------- 5: مرونة التسوية النقدية ----------
const S5: React.FC<{t: number}> = ({t}) => {
  const a = 44;
  const lk = eio(P(t, a + 3.4, 1.4));
  const nodes = [[900, 'توقيع الاتفاق', 'والعقد'], [540, 'اكتمال', 'المشروع'], [180, 'سداد الفروقات', 'باتفاق الأطراف']];
  let g = `<line x1="900" y1="880" x2="${900 - 720 * lk}" y2="880" stroke="${GOLD}" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 0"/>`;
  g += `<line x1="540" y1="880" x2="180" y2="880" stroke="${GOLD}" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round" opacity="${P(t, a + 4.2, 0.4) * 0.9}"/>`;
  nodes.forEach(([x, l1, l2], i) => {
    const k = eb(P(t, a + 3.4 + i * 0.7, 0.5));
    g += `<g transform="translate(${x} 880) scale(${k})"><circle r="30" fill="${i === 2 ? NAVY : GOLD}" stroke="${GOLD}" stroke-width="6" ${i === 2 ? 'stroke-dasharray="8 8"' : ''}/><circle r="10" fill="${i === 2 ? GOLD : NAVY}"/></g>
      <g opacity="${clamp(k)}" font-size="34" font-weight="700" fill="#fff" text-anchor="middle"><text x="${x}" y="958">${l1}</text><text x="${x}" y="1000" fill="${i === 2 ? GOLDL : '#fff'}">${l2}</text></g>`;
  });
  const k1 = eo(P(t, a + 6.0, 0.8)), k2 = eo(P(t, a + 6.7, 0.8));
  const opt = (side: 'right' | 'left', k: number, ic: string, title: string, cap: string) =>
    <Card style={{[side]: 40, top: 1090, width: 480, height: 310, opacity: k, transform: `translateY(${(1 - k) * 50}px)`, paddingTop: 22} as React.CSSProperties}>
      <div style={{display: 'flex', justifyContent: 'center'}} dangerouslySetInnerHTML={{__html: icon(ic, 100)}} />
      <div style={{fontSize: 56, fontWeight: 900, lineHeight: 1.3}}>{title}</div>
      <div style={{fontSize: 36, fontWeight: 700, color: GOLDL, lineHeight: 1.3}}>«{cap}»</div>
    </Card>;
  return <>
    <L top={120} size={92} w={900} color={GOLD} lh={1.25} style={rise(t, a + 0.4, 0.8, 40)}>التسوية لا تستلزم<br />الدفع الآن</L>
    <L top={440} size={48} lh={1.45} style={note(t, a + 1.8)}>«يمكن الاتفاق على <span style={{color: GOLD, fontWeight: 900}}>تأجيل سداد</span><br />فروقات التسوية إلى ما بعد<br />اكتمال المشروع.»</L>
    <Svg html={g} />
    {opt('right', k1, IC.sell, 'بيع الوحدات', 'السداد من حصيلة البيع')}
    {opt('left', k2, IC.rent, 'تأجير الوحدات', 'السداد من عوائد الإيجار')}
    <L top={1450} size={58} w={900} color={GOLD} lh={1.35} style={note(t, a + 8.6)}>مرونة في السداد…<br />دون الحاجة إلى تسوية نقدية فورية</L>
    <L top={1720} size={32} w={400} color="rgba(255,255,255,.8)" lh={1.5} style={note(t, a + 10.4)}>تخضع آلية السداد ومواعيده لاتفاق الأطراف<br />وتوثيقها في العقد.</L>
  </>;
};

// ---------- 6: من الاتفاق إلى التنفيذ ----------
const S6: React.FC<{t: number}> = ({t}) => {
  const a = 57;
  const m = eio(P(t, a + 0.9, 1.0));
  const cardOp = clamp(P(t, a + 0.2, 0.5)) * (1 - clamp((m - 0.6) / 0.4));
  const cw = 420 * (1 - 0.75 * m), ch = 230 * (1 - 0.75 * m), dx = 250 * (1 - m);
  const card = (cx: number, label: string) => `<g opacity="${cardOp}"><rect x="${cx - cw / 2}" y="${960 - ch / 2}" width="${cw}" height="${ch}" rx="${36 * (1 - 0.6 * m)}" fill="rgba(255,255,255,.08)" stroke="#E2B94B" stroke-width="4"/>
     <text x="${cx}" y="${960 + 16}" text-anchor="middle" font-size="${54 * (1 - m)}" font-weight="900" fill="#E2B94B">${label}</text></g>`;
  return <>
    <L top={190} size={58} lh={1.45} style={rise(t, a + 0.3, 0.8, 30)}>بعد الاتفاق على آلية<br />الشراكة والتسوية…</L>
    <L top={450} size={84} w={900} color={GOLD} lh={1.3} style={rise(t, a + 1.1, 0.8, 30)}>تبدأ خطوات<br />المشروع</L>
    <Svg html={card(540 + dx, 'الشراكة') + card(540 - dx, 'التسوية')} />
  </>;
};

const S7: React.FC<{t: number}> = ({t}) => {
  const a = 63, k = eo(P(t, a + 0.9, 0.9));
  return <>
    <Hdr t={t} a={a} n="01" title="توقيع العقد" sub="اعتماد الاتفاق وتحديد الالتزامات" pill="مرحلة قادمة" />
    <div style={A({left: 220, top: 790, width: 640, height: 840, opacity: k, transform: `translateY(${(1 - k) * 140}px) rotate(${-1.5 * k}deg)`})} dangerouslySetInnerHTML={{__html: docContract(t, a)}} />
  </>;
};
const S8: React.FC<{t: number}> = ({t}) => {
  const a = 69, k = eo(P(t, a + 0.9, 0.9));
  return <>
    <Hdr t={t} a={a} n="02" title="إصدار الوكالة" sub="استكمال التفويضات اللازمة للمشروع" pill="مرحلة قادمة" />
    <div style={A({left: 220, top: 790, width: 640, height: 840, opacity: k, transform: `translateY(${(1 - k) * 140}px) rotate(${1.5 * k}deg)`})} dangerouslySetInnerHTML={{__html: docPower(t, a)}} />
  </>;
};
const S9: React.FC<{t: number}> = ({t}) => {
  const a = 75;
  return <>
    <Hdr t={t} a={a} n="03" title="التعاقد مع مكتب هندسي" sub={<>إعداد التصاميم والمخططات<br />واستخراج رخصة البناء</>} pill="مرحلة قادمة" />
    <Svg html={blueprintToModel(t, a, {draw: 1.0, rooms: 2.3, extrude: 3.7, extrudeDur: 2.4, details: 5.7})} />
  </>;
};
const S10: React.FC<{t: number}> = ({t}) => {
  const a = 82;
  return <>
    <Hdr t={t} a={a} n="04" title="البدء في التنفيذ" sub="الانتقال من التخطيط إلى أعمال البناء" pill="مرحلة قادمة" />
    <Svg html={construction(t, a)} />
  </>;
};
const S11: React.FC<{t: number}> = ({t}) => {
  const a = 88;
  const e = eio(P(t, a + 0.3, 1.1)), det = P(t, a + 0.9, 0.5);
  const hA = eio(P(t, a + 1.6, 0.6)), hS = eio(P(t, a + 2.5, 0.6));
  let s = groundShadow(1) + building(500 * e, det, hA, hS, BAYS6);
  const lab = (y: number, txt: string, num: string, k: number, xl: number) => `<g opacity="${k}" transform="translate(${(1 - k) * 40},0)"><line x1="${xl}" y1="${y}" x2="880" y2="${y}" stroke="#E2B94B" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
     <circle cx="${xl}" cy="${y}" r="9" fill="#F4D983"/><rect x="880" y="${y - 52}" width="170" height="104" rx="26" fill="rgba(10,24,48,.92)" stroke="#E2B94B" stroke-width="4"/>
     <text x="965" y="${y + 4}" text-anchor="middle" font-size="64" font-weight="900" fill="#F4D983">${num}</text>
     <text x="965" y="${y + 40}" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">${txt}</text></g>`;
  s += lab(1130, 'شقق', '10', hA, Pt(1, 0.25, 300)[0]) + lab(1445, 'محلات', '6', hS, Pt(1, 0.25, 45)[0]);
  return <>
    <Hdr t={t} a={a} n="05" title="فرز الوحدات واستلامها" sub={<>تحديد الوحدات واستكمال<br />إجراءات التسليم</>} pill="مرحلة مستقبلية بعد اكتمال المشروع" />
    <Svg html={s} />
    <L top={1700} size={34} w={700} color={GOLDL} style={rise(t, a + 3.2, 0.6, 20)}>تأتي بعد اكتمال المشروع والمتطلبات اللازمة</L>
  </>;
};

// ---------- 12: الخاتمة ----------
const S12: React.FC<{t: number}> = ({t}) => {
  const a = 94;
  const e = eio(P(t, a + 0.0, 1.4)), gk = eo(P(t, a + 0.5, 1.8));
  let s = `<defs><radialGradient id="rgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F4D983" stop-opacity=".5"/><stop offset="1" stop-color="#F4D983" stop-opacity="0"/></radialGradient></defs>
    <circle cx="540" cy="1150" r="${250 + 450 * gk}" fill="url(#rgl)" opacity="${gk}"/>`;
  for (let i = 0; i < 14; i++) {
    const ang = (i * Math.PI) / 7 + t * 0.1, r1 = 300, r2 = 300 + 450 * gk;
    s += `<line x1="${540 + Math.cos(ang) * r1}" y1="${1150 + Math.sin(ang) * r1}" x2="${540 + Math.cos(ang) * r2}" y2="${1150 + Math.sin(ang) * r2}" stroke="#E2B94B" stroke-opacity="${0.16 * gk}" stroke-width="3"/>`;
  }
  s += groundShadow(1) + building(500 * e, P(t, a + 0.6, 0.6), 0, 0, BAYS6);
  const kb = eo(P(t, a + 4.6, 0.8)), kc = eo(P(t, a + 5.8, 0.8));
  return <>
    <Svg html={s} />
    <L top={190} size={88} w={900} lh={1.25} style={rise(t, a + 0.3, 0.8, 40)}>وضوح الاتفاق…</L>
    <L top={320} size={124} w={900} color={GOLD} lh={1.2} style={{opacity: clamp(P(t, a + 1.0, 0.4)), transform: `scale(${0.75 + 0.25 * eb(P(t, a + 1.0, 0.8))})`}}>بداية الإنجاز</L>
    <L top={500} size={50} lh={1.45} style={rise(t, a + 2.6, 0.8, 30)}>خيارات تسوية مرنة،<br />وخطوات تنفيذ واضحة.</L>
    <div style={A({left: 0, right: 0, top: 1625, textAlign: 'center', opacity: kb, transform: `translateY(${(1 - kb) * 40}px)`})}>
      <div style={{fontSize: 88, fontWeight: 900, color: GOLD, lineHeight: 1.3}}>المهدية ريزيدنس</div>
      <div style={{height: 6, width: 520 * kb, borderRadius: 3, margin: '2px auto 8px', background: `linear-gradient(270deg,transparent,${GOLD},transparent)`}} />
    </div>
    <L top={1760} size={56} w={700} lh={1.3} style={{opacity: kc, transform: `translateY(${(1 - kc) * 30}px)`}}>القرار اليوم… <span style={{color: GOLD, fontWeight: 900}}>خطوة نحو الإنجاز</span></L>
    <L top={1872} size={24} w={400} color="rgba(255,255,255,.6)">تصوّر توضيحي</L>
  </>;
};

// ---------- التجميع ----------
export const Video102: React.FC = () => {
  const t = useCurrentFrame() / FPS30;
  const T = DURATION_102;
  const tl = timeline(t, 57, STARTS2);
  const sc: [number, number, React.FC<{t: number}>][] = [[0, 8, S1], [8, 20, S2], [20, 30, S3], [30, 44, S4], [44, 57, S5], [57, 63, S6], [63, 69, S7], [69, 75, S8], [75, 82, S9], [82, 88, S10], [88, 94, S11], [94, 102, S12]];
  return (
    <div style={{width: 1080, height: 1920, position: 'relative', overflow: 'hidden', direction: 'rtl', fontFamily: "Cairo,'DejaVu Sans',sans-serif", color: '#fff',
      background: `radial-gradient(ellipse 900px 1100px at 50% 35%,#16315F 0%,${NAVY} 70%)`}}>
      <Fonts />
      <div style={A({width: 700, height: 700, borderRadius: '50%', filter: 'blur(90px)', background: 'rgba(226,185,75,.16)', transform: `translate(${300 + 160 * Math.sin(t / 4)}px,${200 + 120 * Math.cos(t / 5)}px)`})} />
      <div style={A({width: 600, height: 600, borderRadius: '50%', filter: 'blur(90px)', background: 'rgba(60,110,200,.20)', transform: `translate(${-100 + 140 * Math.cos(t / 6)}px,${1100 + 160 * Math.sin(t / 3.5)}px)`})} />
      <div style={A({inset: 0, opacity: 0.07, backgroundImage: `linear-gradient(${GOLD} 1px,transparent 1px),linear-gradient(90deg,${GOLD} 1px,transparent 1px)`, backgroundSize: '90px 90px', transform: `translateY(${(t * 6) % 90}px)`})} />
      {sc.map(([a, b, C], i) => <Scene key={i} t={t} a={a} b={b} total={T}><C t={t} /></Scene>)}
      <Svg html={tl.html} style={{opacity: tl.op, pointerEvents: 'none'}} />
    </div>
  );
};
