const TOTAL=40;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,s,d)=>clamp((t-s)/d);
const eo=x=>1-Math.pow(1-x,3);
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eb=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const lerp=(a,b,k)=>a+(b-a)*k;
const $=id=>document.getElementById(id);
function pop(el,t,s,d=.7,dy=50){const k=eo(P(t,s,d));el.style.opacity=k;el.style.transform=`translateY(${(1-k)*dy}px)`}
const scenes=[['s1',0,5],['s2',5,11],['s3',11,17],['s4',17,25],['s5',25,31],['s6',31,36],['s7',36,40]];
function sceneOp(t,a,b){const i=a<=0?clamp(t/.5):clamp((t-(a-.3))/.6),o=b>=TOTAL?1:clamp((b+.3-t)/.6);return eio(Math.min(i,o))}
const mix=(c1,c2,k)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=h(c1),b=h(c2);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],k)).toString(16).padStart(2,'0')).join('')};

// ---------- هندسة إيزومترية ----------
const O=[540,1330],EX=[250,145],EY=[-250,145];
const Pt=(u,v,z)=>[O[0]+u*EX[0]+v*EY[0],O[1]+u*EX[1]+v*EY[1]-z];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const poly=(a,at)=>`<polygon points="${pts(a)}" ${at}/>`;
const lq=(u0,u1,z0,z1)=>[Pt(u0,1,z0),Pt(u1,1,z0),Pt(u1,1,z1),Pt(u0,1,z1)];
const rq=(v0,v1,z0,z1)=>[Pt(1,v0,z0),Pt(1,v1,z0),Pt(1,v1,z1),Pt(1,v0,z1)];
const line=(a,b,at)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${at}/>`;
const ST='stroke="#0A1830" stroke-opacity=".4" stroke-width="3" stroke-linejoin="round"';
const ZS=[0,100,180,260,340,420,500];

function plinth(k){return poly([Pt(0,1,0),Pt(1,1,0),Pt(1,1,-24),Pt(0,1,-24)],`fill="#8A97B5" opacity="${k}" ${ST}`)
  +poly([Pt(1,1,0),Pt(1,0,0),Pt(1,0,-24),Pt(1,1,-24)],`fill="#7A5E1C" opacity="${k}" ${ST}`)}
function groundShadow(k){return `<ellipse cx="${O[0]}" cy="${O[1]+170}" rx="470" ry="150" fill="rgba(0,0,0,.28)" opacity="${k}"/>`}

function building(h,det,hlA,hlS){
  let s=plinth(1);
  s+=poly([Pt(0,1,0),Pt(1,1,0),Pt(1,1,h),Pt(0,1,h)],`fill="#E3EAF6" ${ST}`);
  s+=poly([Pt(1,1,0),Pt(1,0,0),Pt(1,0,h),Pt(1,1,h)],`fill="#BF9630" ${ST}`);
  s+=poly([Pt(0,0,h),Pt(1,0,h),Pt(1,1,h),Pt(0,1,h)],`fill="#F4D983" ${ST}`);
  if(h>100){s+=line(Pt(0,1,100),Pt(1,1,100),'stroke="#0A1830" stroke-opacity=".35" stroke-width="3"')+line(Pt(1,1,100),Pt(1,0,100),'stroke="#0A1830" stroke-opacity=".35" stroke-width="3"');}
  if(det>0){
    // شقق: 5 أدوار × واجهتان = 10
    for(let i=0;i<5;i++){const z0=100+80*i+17,z1=z0+46;const k=clamp((h-z1)/30)*det;if(k<=0)continue;
      const col=mix('#1B3A70','#F4D983',hlA);
      s+=poly(lq(.2,.8,z0,z1),`fill="${col}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);
      s+=poly(rq(.2,.8,z0,z1),`fill="${col}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);
      s+=line(Pt(.5,1,z0),Pt(.5,1,z1),`stroke="#0A1830" stroke-width="3" opacity="${k}"`)+line(Pt(1,.5,z0),Pt(1,.5,z1),`stroke="#0A1830" stroke-width="3" opacity="${k}"`);}
    // محلات: ناحيتان × واجهتان = 4
    const k=clamp((h-90)/20)*det;
    if(k>0){const sc=mix('#2C5AA8','#FFF3C4',hlS);
      for(const [a,b] of [[.07,.46],[.54,.93]]){
        s+=poly(lq(a,b,12,68),`fill="${sc}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);
        s+=poly(lq(a,b,68,86),`fill="${mix('#F4D983','#FFFFFF',hlS*.5)}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);
        s+=poly(rq(a,b,12,68),`fill="${sc}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);
        s+=poly(rq(a,b,68,86),`fill="${mix('#F4D983','#FFFFFF',hlS*.5)}" opacity="${k}" stroke="#0A1830" stroke-width="3"`);}}
  }
  return s;
}

// ---------- الخط الزمني العلوي ----------
const STARTS=[5,11,17,25,31];
function renderTL(t){
  const op=clamp((t-4.9)/.6)*clamp((35.9-t)/.5);
  const el=$('tl');el.style.opacity=op;if(op<=0)return;
  let F=0;for(let i=1;i<5;i++)F+=.25*eio(P(t,STARTS[i]-.1,.9));
  let cur=0;for(let i=0;i<5;i++)if(t>=STARTS[i]+.3)cur=i;
  const x=k=>940-k*200;
  let s=`<line x1="${x(4)}" y1="55" x2="${x(0)}" y2="55" stroke="rgba(226,185,75,.28)" stroke-width="10" stroke-linecap="round"/>
   <line x1="${x(0)}" y1="55" x2="${x(0)-800*F}" y2="55" stroke="url(#tg)" stroke-width="10" stroke-linecap="round"/>
   <defs><linearGradient id="tg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#E2B94B"/><stop offset="1" stop-color="#F4D983"/></linearGradient></defs>`;
  for(let k=0;k<5;k++){const act=k<=cur,isC=k===cur;
    if(isC)s+=`<circle cx="${x(k)}" cy="55" r="${40+8*Math.sin(t*5)}" fill="none" stroke="#F4D983" stroke-opacity=".5" stroke-width="3"/>`;
    s+=`<circle cx="${x(k)}" cy="55" r="34" fill="${act?'#E2B94B':'#0A1830'}" stroke="#E2B94B" stroke-width="5"/>
        <text x="${x(k)}" y="68" text-anchor="middle" font-size="36" font-weight="900" fill="${act?'#0A1830':'#E2B94B'}">${k+1}</text>`;}
  el.innerHTML=s;
}

// ---------- م1: خريطة الطريق ----------
const RM=['توقيع العقد','إصدار الوكالة','التعاقد مع مكتب هندسي','البدء في التنفيذ','فرز الوحدات واستلامها'];
function initRoad(){
  $('a1rows').innerHTML=RM.map((n,i)=>`<div class="abs rrow" id="rr${i}" style="right:150px;left:50px;top:${910+i*190}px;height:100px"><span class="xb gold" style="font-size:64px;margin-left:22px"><span class="num">0${i+1}</span></span><span class="b" style="font-size:52px">${n}</span></div>`).join('');
}
function renderRoad(t){
  const y0=960,gap=190,xn=990;
  const prog=eio(P(t,1.3,2.6));const yEnd=y0+gap*4*prog;
  let s=`<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4D983"/><stop offset="1" stop-color="#E2B94B"/></linearGradient></defs>
   <line x1="${xn}" y1="${y0}" x2="${xn}" y2="${y0+gap*4}" stroke="rgba(226,185,75,.25)" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/>
   <line x1="${xn}" y1="${y0}" x2="${xn}" y2="${yEnd}" stroke="url(#rg)" stroke-width="10" stroke-linecap="round"/>`;
  for(let i=0;i<5;i++){const y=y0+gap*i;const k=eb(P(t,1.3+.65*i,.5));
    s+=`<g transform="translate(${xn},${y}) scale(${k})"><circle r="34" fill="#0A1830" stroke="#E2B94B" stroke-width="6"/><circle r="14" fill="#E2B94B"/></g>`;
    const r=$('rr'+i);const kk=eo(P(t,1.45+.65*i,.6));r.style.opacity=kk;r.style.transform=`translateX(${(1-kk)*-70}px)`;}
  // نقطة متحركة
  s+=`<circle cx="${xn}" cy="${yEnd}" r="${18+4*Math.sin(t*8)}" fill="#F4D983" opacity="${P(t,1.3,.3)*(1-P(t,4.0,.4))}"/>`;
  $('a1svg').innerHTML=s;
  pop($('a1t'),t,.1,.8,40);pop($('a1s'),t,.9,.7,30);
}

// ---------- أوراق ----------
function docContract(t,a){
  const k=eo(P(t,a+.9,.8));
  const w=[440,520,380,500,460,300],ys=[165,210,255,300,345,390];
  let s=`<svg width="640" height="840" viewBox="0 0 640 840"><defs><filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".45"/></filter></defs>
   <g filter="url(#sh)"><rect x="20" y="10" width="600" height="810" rx="28" fill="#fff"/></g>
   <path d="M20 38a28 28 0 0 1 28-28h544a28 28 0 0 1 28 28v72H20z" fill="#E2B94B"/>
   <text x="320" y="82" text-anchor="middle" font-size="54" font-weight="900" fill="#0A1830">عقد اتفاق</text>`;
  ys.forEach((y,i)=>{s+=`<rect x="${580-w[i]}" y="${y}" width="${w[i]}" height="16" rx="8" fill="#D5DBEA"/>`});
  [470,515,560].forEach((y,i)=>{s+=`<rect x="${580-[480,400,430][i]}" y="${y}" width="${[480,400,430][i]}" height="16" rx="8" fill="#D5DBEA"/>`});
  s+=`<rect x="540" y="438" width="40" height="8" rx="4" fill="#E2B94B"/>`;
  s+=`<line x1="360" y1="715" x2="590" y2="715" stroke="#8A94AD" stroke-width="3"/><line x1="50" y1="715" x2="280" y2="715" stroke="#8A94AD" stroke-width="3"/>
   <text x="475" y="768" text-anchor="middle" font-size="36" font-weight="700" fill="#42507A">المالك</text><text x="165" y="768" text-anchor="middle" font-size="36" font-weight="700" fill="#42507A">المطور</text>`;
  const s1=eio(P(t,a+3.0,1.3)),s2=eio(P(t,a+4.4,1.3));
  s+=`<path d="M 385 700 C 405 640, 425 745, 445 672 S 480 650, 490 700 S 530 650, 545 690 C 556 708, 575 650, 582 668" fill="none" stroke="#17357A" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-s1}"/>
   <path d="M 70 690 C 92 648, 112 735, 132 682 S 172 640, 182 696 S 222 660, 252 690 C 264 702, 272 660, 282 672" fill="none" stroke="#17357A" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-s2}"/></svg>`;
  return s;
}
function docPower(t,a){
  const sa=a+3.4; // لحظة الختم
  const ks=P(t,sa,.55),sc=ks<=0?0:lerp(2.4,1,eo(ks)),ro=lerp(-24,-8,eo(ks));
  const burst=P(t,sa+.45,.7);
  const w=[440,500,360,470,420];
  let s=`<svg width="640" height="840" viewBox="0 0 640 840"><defs><filter id="sh2"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".45"/></filter></defs>
   <g filter="url(#sh2)"><rect x="20" y="10" width="600" height="810" rx="28" fill="#FFFBEF"/></g>
   <rect x="46" y="36" width="548" height="758" rx="18" fill="none" stroke="#C9A23F" stroke-width="6"/>
   <rect x="62" y="52" width="516" height="726" rx="10" fill="none" stroke="#C9A23F" stroke-width="2"/>
   <circle cx="320" cy="140" r="52" fill="#0A1830"/><circle cx="320" cy="140" r="40" fill="none" stroke="#E2B94B" stroke-width="4"/>
   <path d="M320 112 l9 20 22 2 -17 15 5 22 -19 -12 -19 12 5 -22 -17 -15 22 -2z" fill="#E2B94B"/>
   <text x="320" y="262" text-anchor="middle" font-size="76" font-weight="900" fill="#0A1830">وكالة</text>
   <rect x="250" y="285" width="140" height="6" rx="3" fill="#E2B94B"/>`;
  w.forEach((ww,i)=>{s+=`<rect x="${560-ww}" y="${345+i*48}" width="${ww}" height="16" rx="8" fill="#D9DDE8"/>`});
  s+=`<line x1="360" y1="705" x2="545" y2="705" stroke="#8A94AD" stroke-width="3"/><text x="452" y="752" text-anchor="middle" font-size="34" font-weight="700" fill="#42507A">التوقيع</text>`;
  if(ks>0){s+=`<g transform="translate(190 640) rotate(${ro}) scale(${sc})" opacity="${clamp(ks*3)}">
     <path d="M-30 50 l-16 60 34 -16 18 28 14 -66z" fill="#B88F2C"/><path d="M30 50 l16 60 -34 -16 -18 28 -14 -66z" fill="#E2B94B" opacity=".0"/>
     <circle r="78" fill="#E2B94B"/><circle r="64" fill="none" stroke="#0A1830" stroke-width="3" stroke-dasharray="6 6"/><circle r="52" fill="#F4D983"/>
     <path d="M-24 2 L-6 22 L28 -18" fill="none" stroke="#0A1830" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>
     <circle cx="190" cy="640" r="${80+120*burst}" fill="none" stroke="#E2B94B" stroke-width="${6*(1-burst)}" opacity="${burst>0?1-burst:0}"/>`;}
  return s+`</svg>`;
}

// ---------- م4 ----------
function renderS4(t){
  const a=17;
  let s=`<defs><pattern id="bp" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="2"/></pattern></defs>`;
  const pk=eo(P(t,a+.7,.7));
  s+=`<rect x="50" y="740" width="980" height="960" rx="40" fill="rgba(20,50,100,.45)" stroke="rgba(226,185,75,.45)" stroke-width="3" opacity="${pk}"/>
      <rect x="50" y="740" width="980" height="960" rx="40" fill="url(#bp)" opacity="${pk}"/>`;
  const e=eio(P(t,a+4.1,2.6));
  const base=[Pt(0,0,0),Pt(1,0,0),Pt(1,1,0),Pt(0,1,0),Pt(0,0,0)];
  const d1=eio(P(t,a+1.1,1.5));
  const d='M'+base.map(p=>p[0]+' '+p[1]).join(' L');
  const rooms=[[Pt(.5,0,0),Pt(.5,1,0)],[Pt(0,.5,0),Pt(1,.5,0)],[Pt(.5,.25,0),Pt(1,.25,0)],[Pt(.25,.5,0),Pt(.25,1,0)]];
  if(e<=0){
    s+=`<path d="${d}" fill="rgba(226,185,75,${.12*d1})" stroke="#F4D983" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-d1}" stroke-linejoin="round"/>`;
    rooms.forEach((r,i)=>{const k=eio(P(t,a+2.4+i*.2,.7));s+=line(r[0],r[1],`stroke="#fff" stroke-width="3.5" stroke-opacity=".85" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-k}"`)});
  }else{
    s+=groundShadow(1);
    s+=building(500*e,P(t,a+6.3,1.0),0,0);
    s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity="${.9*(1-e)}"/>`;
  }
  $('v4').innerHTML=s;
}

// ---------- م5 ----------
function renderS5(t){
  const a=25;
  let s=groundShadow(eo(P(t,a+.3,.6)));
  const fk=eo(P(t,a+.4,.7));
  s+=plinth(fk)+poly([Pt(0,0,0),Pt(1,0,0),Pt(1,1,0),Pt(0,1,0)],`fill="rgba(226,185,75,.35)" opacity="${fk}" stroke="#E2B94B" stroke-width="4" stroke-linejoin="round"`);
  const col=(u,v,z0,z1,op)=>line(Pt(u,v,z0),Pt(u,v,z1),`stroke="#E2B94B" stroke-width="9" stroke-linecap="round" opacity="${op}"`);
  let top=0;
  for(let i=1;i<=6;i++){
    const st=a+1.1+(i-1)*.7,ck=eo(P(t,st,.45)),sk=eo(P(t,st+.35,.3));
    const z0=ZS[i-1],z1=lerp(z0,ZS[i],ck);if(ck<=0)continue;
    s+=col(0,0,z0,z1,.5);
    if(sk>0)s+=poly([Pt(0,0,ZS[i]),Pt(1,0,ZS[i]),Pt(1,1,ZS[i]),Pt(0,1,ZS[i])],`fill="rgba(226,185,75,${.32*sk})" stroke="#E2B94B" stroke-width="4" stroke-opacity="${sk}" stroke-linejoin="round"`)
      +poly([Pt(0,1,ZS[i]),Pt(1,1,ZS[i]),Pt(1,1,ZS[i]-14),Pt(0,1,ZS[i]-14)],`fill="#B88F2C" opacity="${sk}"`)
      +poly([Pt(1,1,ZS[i]),Pt(1,0,ZS[i]),Pt(1,0,ZS[i]-14),Pt(1,1,ZS[i]-14)],`fill="#8A6A1F" opacity="${sk}"`);
    s+=col(0,1,z0,z1,1)+col(1,1,z0,z1,1)+col(1,0,z0,z1,1);
    top=Math.max(top,z1);
  }
  // رافعة
  const mx=925,topY=760,botY=1650;
  let c=`<g stroke="#E2B94B" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${eo(P(t,a+.2,.8))}">
    <line x1="${mx-24}" y1="${topY}" x2="${mx-24}" y2="${botY}" stroke-width="6"/><line x1="${mx+24}" y1="${topY}" x2="${mx+24}" y2="${botY}" stroke-width="6"/>`;
  for(let y=topY;y<botY-60;y+=60){c+=`<line x1="${mx-24}" y1="${y}" x2="${mx+24}" y2="${y+60}" stroke-width="3"/><line x1="${mx+24}" y1="${y}" x2="${mx-24}" y2="${y+60}" stroke-width="3"/>`;}
  c+=`<line x1="${mx+110}" y1="${topY}" x2="480" y2="${topY}" stroke-width="12"/><line x1="${mx-24}" y1="${topY-70}" x2="${mx-24}" y2="${topY}" stroke-width="6"/><line x1="${mx-24}" y1="${topY-70}" x2="480" y2="${topY}" stroke-width="3"/><line x1="${mx-24}" y1="${topY-70}" x2="${mx+110}" y2="${topY}" stroke-width="3"/>
    <rect x="${mx+60}" y="${topY}" width="60" height="50" fill="#B88F2C" stroke-width="3"/>`;
  const hx=640+30*Math.sin(t*.9),L=Math.max(120,(O[1]-top-80)-topY)*0.0+ (1330-top-230)-topY+ 110 + 20*Math.sin(t*2);
  c+=`<rect x="${hx-14}" y="${topY-8}" width="28" height="16" fill="#E2B94B" stroke="none"/><line x1="${hx}" y1="${topY+8}" x2="${hx}" y2="${topY+Math.max(90,L)}" stroke-width="3"/>
    <polygon points="${hx-34},${topY+Math.max(90,L)} ${hx+34},${topY+Math.max(90,L)} ${hx+22},${topY+Math.max(90,L)+30} ${hx-22},${topY+Math.max(90,L)+30}" fill="#F4D983" stroke="none"/></g>`;
  $('v5').innerHTML=s+c;
}

// ---------- م6 ----------
function renderS6(t){
  const a=31;
  const e=eio(P(t,a+.5,1.6));
  const hA=eio(P(t,a+2.2,.7)),hS=eio(P(t,a+3.5,.7));
  let s=groundShadow(1)+building(500*e,P(t,a+1.7,.6),hA,hS);
  const lab=(y,txt,num,k,xl)=>`<g opacity="${k}" transform="translate(${(1-k)*40},0)"><line x1="${xl}" y1="${y}" x2="880" y2="${y}" stroke="#E2B94B" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
     <circle cx="${xl}" cy="${y}" r="9" fill="#F4D983"/>
     <rect x="880" y="${y-52}" width="170" height="104" rx="26" fill="rgba(10,24,48,.92)" stroke="#E2B94B" stroke-width="4"/>
     <text x="965" y="${y+4}" text-anchor="middle" font-size="64" font-weight="900" fill="#F4D983">${num}</text>
     <text x="965" y="${y+40}" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">${txt}</text></g>`;
  s+=lab(1130,'شقق','10',hA,Pt(1,.25,300)[0]+0);
  s+=lab(1445,'محلات','4',hS,Pt(1,.25,45)[0]);
  $('v6').innerHTML=s;
}

// ---------- م7 ----------
function renderS7(t){
  const a=36;
  let s=`<defs><radialGradient id="rgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F4D983" stop-opacity=".55"/><stop offset="1" stop-color="#F4D983" stop-opacity="0"/></radialGradient></defs>`;
  const gk=eo(P(t,a+.6,1.4));
  s+=`<circle cx="540" cy="760" r="${300+500*gk}" fill="url(#rgl)" opacity="${.9*gk}"/>`;
  for(let i=0;i<16;i++){const ang=i*Math.PI/8+t*.1;const r1=260,r2=260+520*gk;
    s+=`<line x1="${540+Math.cos(ang)*r1}" y1="${760+Math.sin(ang)*r1}" x2="${540+Math.cos(ang)*r2}" y2="${760+Math.sin(ang)*r2}" stroke="#E2B94B" stroke-opacity="${.18*gk}" stroke-width="3"/>`;}
  // أفق مباني
  const sk=eio(P(t,a+1.6,1.6));
  const bl=[[90,1700,130,130],[240,1700,110,200],[370,1700,140,160],[530,1700,150,270],[700,1700,120,180],[840,1700,130,140],[990,1700,70,100]];
  s+=`<line x1="60" y1="1700" x2="1020" y2="1700" stroke="#E2B94B" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-sk}"/>`;
  bl.forEach(([x,y,w,h],i)=>{const k=eio(P(t,a+1.8+i*.12,1.0));
    s+=`<path d="M${x} ${y} V${y-h} H${x+w} V${y}" fill="rgba(226,185,75,${.12*k})" stroke="#E2B94B" stroke-width="5" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-k}"/>`;});
  $('v7').innerHTML=s;
  pop($('f1'),t,a+.3,.7,40);
  const k2=eb(P(t,a+1.0,.8));$('f2').style.opacity=clamp(P(t,a+1.0,.4));$('f2').style.transform=`scale(${.7+.3*k2})`;
  pop($('f3'),t,a+2.0,.8,40);$('f3l').style.width=(520*eo(P(t,a+2.3,.8)))+'px';
}

function setHdr(id,t,a){const h=$(id);const k=eo(P(t,a+.4,.6));h.style.opacity=k;h.style.transform=`translateY(${(1-k)*40}px)`;
  const ch=h.children;for(let i=1;i<ch.length;i++){const kk=eo(P(t,a+.5+.25*i,.6));ch[i].style.opacity=kk;ch[i].style.transform=`translateY(${(1-kk)*30}px)`;}}

function render(t){
  $('glow1').style.transform=`translate(${300+160*Math.sin(t/4)}px,${200+120*Math.cos(t/5)}px)`;
  $('glow2').style.transform=`translate(${-100+140*Math.cos(t/6)}px,${1100+160*Math.sin(t/3.5)}px)`;
  $('grid').style.transform=`translateY(${(t*6)%90}px)`;
  for(const [id,a,b] of scenes){const o=sceneOp(t,a,b),el=$(id);el.style.opacity=o;el.style.display=o<=0?'none':'block';
    const out=b<TOTAL?P(t,b-.3,.6):0;el.style.transform=`translateY(${-30*eio(out)}px)`;}
  renderTL(t);
  renderRoad(t);
  // م2
  setHdr('h2',t,5);
  {const k=eo(P(t,5.9,.9));const d=$('doc2');d.style.opacity=k;d.style.transform=`translateY(${(1-k)*140}px) rotate(${-1.5*k}deg)`;d.innerHTML=docContract(t,5);}
  // م3
  setHdr('h3',t,11);
  {const k=eo(P(t,11.9,.9));const d=$('doc3');d.style.opacity=k;d.style.transform=`translateY(${(1-k)*140}px) rotate(${1.5*k}deg)`;d.innerHTML=docPower(t,11);}
  setHdr('h4',t,17);renderS4(t);
  setHdr('h5',t,25);renderS5(t);
  setHdr('h6',t,31);renderS6(t);
  renderS7(t);
}
window.render=render;
document.addEventListener('DOMContentLoaded',()=>{initRoad();render(0)});
