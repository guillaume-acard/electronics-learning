// ===== p16: breadboard layout + demo =====
BBL.p16={"power": 6, "parts": [{"s": 1, "t": "npn", "c": "c10", "b": "c11", "e": "c12"}, {"s": 1, "t": "npn", "c": "c30", "b": "c31", "e": "c32"}, {"s": 1, "t": "wire", "a": "a12", "b": "tn13", "c": "#111"}, {"s": 1, "t": "wire", "a": "a32", "b": "tn33", "c": "#111"}, {"s": 2, "t": "res", "a": "tp7", "b": "a7", "v": 470}, {"s": 2, "t": "led", "a": "b7", "b": "b10", "blink": 1}, {"s": 2, "t": "res", "a": "tp27", "b": "a27", "v": 470}, {"s": 2, "t": "led", "a": "b27", "b": "b30", "rgb": "34,197,94", "blink": 2}, {"s": 3, "t": "res", "a": "tp11", "b": "a11", "v": 47000}, {"s": 3, "t": "res", "a": "tp31", "b": "a31", "v": 47000}, {"s": 4, "t": "ecap", "a": "e10", "b": "e14", "lab": "10\u00b5"}, {"s": 4, "t": "wire", "a": "d14", "b": "d31", "c": PAL.orangeDark}, {"s": 5, "t": "ecap", "a": "e30", "b": "e26", "lab": "10\u00b5"}, {"s": 5, "t": "wire", "a": "d26", "b": "d11", "c": PAL.blueDark}, {"s": 6, "t": "batt", "at": [40, 30], "plus": "tp1", "minus": "tn2"}]};
(function(){
// ---------- p16: flip-flop ----------
const FF={on:1,t:0,vb:[0.65,-7.8],h1:[],h2:[],acc:0};
function drawFF(dt){const c1=+$('m16c1').value*1e-6,c2=+$('m16c2').value*1e-6,R=47e3,Vb=9,ctx=cv('m16');
  // on=1 → Q1 on, Q2 off (its base recovers through 47k via C1)
  const n=4;for(let k=0;k<n;k++){const d=dt/n;if(FF.on===1){FF.vb[1]=Vb-(Vb-FF.vb[1])*Math.exp(-d/(R*c1));FF.vb[0]=0.65;if(FF.vb[1]>=0.65){FF.on=2;FF.vb[0]=0.65-(Vb-0.2);FF.vb[1]=0.65;}}
    else{FF.vb[0]=Vb-(Vb-FF.vb[0])*Math.exp(-d/(R*c2));FF.vb[1]=0.65;if(FF.vb[0]>=0.65){FF.on=1;FF.vb[1]=0.65-(Vb-0.2);FF.vb[0]=0.65;}}}
  FF.acc+=dt;if(FF.acc>0.02){FF.acc=0;FF.h1.push(FF.vb[0]);FF.h2.push(FF.vb[1]);if(FF.h1.length>180){FF.h1.shift();FF.h2.shift();}}
  const q1=FF.on===1,q2=!q1;
  // schematic
  W(ctx,[[30,30],[430,30]],PAL.bad,3);txt(ctx,'+9 V',30,22,PAL.bad,12,'left');W(ctx,[[30,280],[430,280]],PAL.muted2,3);txt(ctx,'0 V',30,296,PAL.muted,12,'left');
  [[90,q1,'239,68,68','LED 1'],[370,q2,'34,197,94','LED 2']].forEach(([x,on,rgb,l])=>{mRes(ctx,x,30,x,80,'470 Ω');W(ctx,[[x,96],[x,100]]);mLed(ctx,x,110,on,rgb);txt(ctx,l,x+(x<200?-16:16),114,PAL.ink2,11,x<200?'right':'left');W(ctx,[[x,120],[x,180]]);W(ctx,[[x,248],[x,280]]);});
  const npnM=(x,y,on)=>{ctx.save();ctx.translate(2*x,0);ctx.scale(-1,1);npnQ(ctx,x,y,on);ctx.restore();};
  npnM(100,214,q1);npnQ(ctx,360,214,q2);
  mRes(ctx,170,30,170,110,'47 kΩ');W(ctx,[[170,110],[170,214],[134,214]]);mRes(ctx,290,30,290,110,'47 kΩ');W(ctx,[[290,110],[290,214],[326,214]]);
  const cap=(x,y,lab)=>{ctx.fillStyle=PAL.canvas;ctx.fillRect(x-10,y-14,20,28);W(ctx,[[x-4,y-13],[x-4,y+13]],WIRE,3);W(ctx,[[x+4,y-13],[x+4,y+13]],WIRE,3);txt(ctx,lab,x,y-18,PAL.muted,11);};
  W(ctx,[[90,140],[290,140]]);cap(225,140,'C1');W(ctx,[[370,190],[170,190]]);cap(235,190,'C2');
  [[90,140],[290,140],[370,190],[170,190]].forEach(([x,y])=>{ctx.fillStyle=WIRE;ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();});
  const vt=v=>(v>=0?'+':'')+v.toFixed(1)+' V';txt(ctx,vt(FF.vb[0]),150,232,FF.vb[0]<0?PAL.bad:PAL.good,12);txt(ctx,vt(FF.vb[1]),310,232,FF.vb[1]<0?PAL.bad:PAL.good,12);
  txt(ctx,q1?'Q1 ON':'Q1 off',36,266,q1?PAL.good:PAL.muted2,12,'left');txt(ctx,q2?'Q2 ON':'Q2 off',430,266,q2?PAL.good:PAL.muted2,12,'right');
  // graphs
  mGraph(ctx,460,20,320,120,[[FF.h1,PAL.bad],[FF.h1.map(()=>0.65),PAL.muted2,[4,4]]],-9,9,'Q1 base voltage (−8 … +0.6 V)');
  mGraph(ctx,460,160,320,120,[[FF.h2,PAL.green],[FF.h2.map(()=>0.65),PAL.muted2,[4,4]]],-9,9,'Q2 base voltage');
  const t1=0.69*R*c1,t2=0.69*R*c2;txt(ctx,`LED 1 on ≈ ${t1.toFixed(2)} s · LED 2 on ≈ ${t2.toFixed(2)} s`,620,298,PAL.yellow,12);}
loop((dt,now)=>{if(vis('m16'))drawFF(dt);});
})();

// ===== p16 part by part: four small circuits (a transistor switch, the capacitor kick, the full flip-flop, its timing), simulated =====
(function(){
const c=$('c16s');if(!c)return;const ctx=c.getContext('2d');
// models: LED = Vf + 470 Ω; base-emitter = 0.62 V + 150 Ω; transistor = β × base current (with a 0.1 ms delay), saturating at 8 Ω
const VCC=9,H=2e-5,VF=[1.9,2.1],RL=470,RSAT=8,BETA=[220,200],CTOL=[1,1.04],TAU=1e-4,REC=0.002;
const S={step:0,t:0,acc:0,hist:[],cur:null,btn:false,off:0,paused:false,spd:1,q:[0,0],ib:[0,0],D:[0,0],C:[10e-6,10e-6],R:47e3,presses:0,pk:[0,0],nr:0,sw:[],last:-1};
const ibf=v=>v>0.62?(v-0.62)/150:0,iLf=(i,v,vcc)=>Math.max(0,vcc-v-VF[i])/(RL+15);
function bis(f){let lo=-20,hi=20;for(let k=0;k<34;k++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m;}return (lo+hi)/2;}   // f decreasing
function reset(){S.q=[0,0];S.ib=[0,0];S.D=[0,0];S.hist=[];S.cur=null;S.btn=false;S.presses=0;S.sw=[];S.last=-1;S.off=0;}
function show(){document.querySelectorAll('#s16b [data-steps]').forEach(el=>{if(el.dataset.disp===undefined)el.dataset.disp=el.style.display;
    el.style.display=el.dataset.steps.split(' ').includes(''+S.step)?el.dataset.disp:'none';});
  document.querySelectorAll('#s16b .f16step').forEach(el=>{el.style.display=+el.dataset.step===S.step?'':'none';});}
choices('f16Steps',['0 · One transistor = a switch','1 · The capacitor kick','2 · Close the loop','3 · Timing: C and R'],0,i=>{S.step=i;if(i<3){S.C=[10e-6,10e-6];S.R=47e3;}else{S.C=[CV[S.ci[0]],CV[S.ci[1]]];S.R=RV[S.ri];}reset();show();if(S.paused)pause(false);});
const CV=[1e-6,10e-6,100e-6],RV=[22e3,47e3,100e3];S.ci=[1,1];S.ri=1;
choices('f16C1',['1 µF','10 µF','100 µF'],1,i=>{S.ci[0]=i;S.C[0]=CV[i];S.sw=[];});
choices('f16C2',['1 µF','10 µF','100 µF'],1,i=>{S.ci[1]=i;S.C[1]=CV[i];S.sw=[];});
choices('f16R',['22 kΩ','47 kΩ','100 kΩ'],1,i=>{S.ri=i;S.R=RV[i];S.sw=[];});
hold('f16Btn',on=>{if(on&&!S.btn)S.presses++;S.btn=on;});
$('f16Pow').onclick=()=>{S.off=0.5;};
function pause(on){S.paused=on;$('f16Pause').textContent=on?'▶ Resume':'⏸ Pause';}
$('f16Pause').onclick=()=>pause(!S.paused);
const SPD=[[1,'1×'],[0.25,'¼×'],[0.05,'1/20×'],[0.005,'1/200×']];
choices('f16Spd',SPD.map(x=>x[1]),0,i=>{S.spd=SPD[i][0];});

// one step of h seconds. Each capacitor joins a collector to the other base: that pair moves together (a "super node"), solved by bisection
function sim(h){const st=S.step;let vcc=VCC;if(S.off>0){S.off-=h;vcc=0;S.q=[0,0];S.D=[0,0];}
  const Rb=S.R,C=[S.C[0]*CTOL[0],S.C[1]*CTOL[1]],ic=(i,x)=>x>0?Math.min(x/RSAT,S.D[i]):0;
  const cv=[0,0],b=[0,0],il=[0,0],icv=[0,0];
  if(st<2)b[0]=S.btn&&vcc>0?bis(v=>(vcc-v)/Rb-ibf(v)):0;                 // Q1's base: only the button and its 47 kΩ
  if(st>=1){cv[0]=bis(x=>iLf(0,x,vcc)+(vcc-(x-S.q[0]))/Rb-ic(0,x)-ibf(x-S.q[0]));b[1]=cv[0]-S.q[0];}   // C1: Q1 collector ↔ Q2 base
  else cv[0]=bis(x=>iLf(0,x,vcc)-ic(0,x));
  il[0]=iLf(0,cv[0],vcc);icv[0]=ic(0,cv[0]);
  if(st>=1){if(st>=2){cv[1]=bis(x=>iLf(1,x,vcc)+(vcc-(x-S.q[1]))/Rb-ic(1,x)-ibf(x-S.q[1]));b[0]=cv[1]-S.q[1];}   // C2: Q2 collector ↔ Q1 base
    else cv[1]=bis(x=>iLf(1,x,vcc)-ic(1,x));
    il[1]=iLf(1,cv[1],vcc);icv[1]=ic(1,cv[1]);}
  const icap=[st>=1?il[0]-icv[0]:0,st>=2?il[1]-icv[1]:0];
  if(st>=1)S.q[0]+=icap[0]/C[0]*h;if(st>=2)S.q[1]+=icap[1]/C[1]*h;
  const ib=[ibf(b[0]),st>=1?ibf(b[1]):0];S.ib=ib;for(let i=0;i<2;i++)S.D[i]+=(BETA[i]*ib[i]-S.D[i])*Math.min(1,h/TAU);
  return {t:S.t,vcc,c:cv,b,il,ic:icv,ib,q:[...S.q],icap};}

// ----- drawing helpers: wires coloured by voltage, red above 0 V, blue below
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C0=hx(PAL.slate),CP=hx(PAL.bad),CN=hx(PAL.blue);
const vcol=v=>{const k=Math.min(1,Math.abs(v)/VCC),T=v<0?CN:CP;return 'rgb('+C0.map((a,i)=>Math.round(a+(T[i]-a)*k)).join(',')+')';};
const fV=v=>(v<-0.05?'−':'')+Math.abs(v).toFixed(Math.abs(v)<1?2:1)+' V',fmA=a=>{const m=a*1000;return m<1&&m>0.0005?(+m.toFixed(2))+' mA':(+m.toFixed(1))+' mA';};
const fmt=(v,u)=>u==='mA'?fmA(v/1000):fV(v);
const nd=(x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();};
const SC=0.75;
function pt(k,ax,ay,bx,by,o={}){const mx=(ax+bx)/2,my=(ay+by)/2,{label,left,lc,...r}=o;
  ctx.save();ctx.translate(mx,my);ctx.scale(SC,SC);part(ctx,k,(ax-mx)/SC,(ay-my)/SC,(bx-mx)/SC,(by-my)/SC,r);ctx.restore();
  if(label){if(Math.abs(bx-ax)>Math.abs(by-ay))txt(ctx,label,mx,my-14,lc||PAL.ink,10);else txt(ctx,label,mx+(left?-12:12),my+4,lc||PAL.ink,10,left?'right':'left');}}
const gnd=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(SC,SC);gndSym(ctx,0,0);ctx.restore();};
const npnM=(x,y,on)=>{ctx.save();ctx.translate(2*x,0);ctx.scale(-1,1);npnQ(ctx,x,y,on);ctx.restore();};
const lab=(t,x,y,col,a='center',s=10)=>txt(ctx,t,x,y,col,s,a);

// layout: Q1 (mirrored, base on its right) at x 120, Q2 at x 370; LEDs above the collectors; base resistors at x 200 and 290; C1 and C2 make the "X"
function drawSchem(s){const st=S.step,on=[s.ic[0]>0.002,s.ic[1]>0.002],hasQ2=st>=1,btn=st<2;
  W(ctx,[[40,40],[hasQ2?440:230,40]],vcol(s.vcc));lab('+9 V',40,32,PAL.redSoft,'left',11);
  W(ctx,[[40,400],[hasQ2?440:230,400]],vcol(0));lab('0 V',40,416,PAL.muted,'left',11);
  // side 1: LED 1 + 470 Ω, Q1
  pt('res',110,40,110,104,{label:'470 Ω',left:true,col:vcol(s.vcc)});W(ctx,[[110,104],[110,118]],vcol(s.vcc));
  pt('led',110,118,110,168,{glow:Math.min(1,s.il[0]/0.012),col:vcol(s.c[0])});lab('LED 1',86,148,PAL.ink2,'right');
  W(ctx,[[110,168],[110,266]],vcol(s.c[0]));npnM(120,300,on[0]);W(ctx,[[110,334],[110,400]],vcol(0));lab(on[0]?'Q1 ON':'Q1 off',76,304,on[0]?PAL.good:PAL.muted2,'right',11);
  // Q1's base resistor (with the button in steps 0-1)
  const vb1=s.b[0];
  if(btn){pt('switch',200,40,200,84,{closed:S.btn,col:vcol(S.btn?s.vcc:vb1)});lab('BUTTON',210,66,S.btn?PAL.yellow:PAL.ink,'left');
    pt('res',200,84,200,150,{label:'47 kΩ',col:vcol(vb1)});}
  else pt('res',200,40,200,130,{label:fR(S.R),col:vcol(s.vcc)});
  W(ctx,[[200,btn?150:130],[200,300],[154,300]],vcol(vb1));nd(200,300);
  lab(fV(vb1),160,322,vb1<0?PAL.blue:vb1>0.5?PAL.good:PAL.muted2,'left',11);lab('base',160,334,PAL.muted2,'left',9);
  lab(fV(s.c[0]),104,236,PAL.ink2,'right',11);lab('collector',104,248,PAL.muted2,'right',9);
  if(st===0){lab(fmA(s.ib[0])+' into the base',166,284,PAL.cyan,'left',10);lab(fmA(s.ic[0])+' through the LED',118,200,PAL.pink,'left',10);
    if(s.ib[0]>1e-5)lab('× '+Math.round(s.ic[0]/s.ib[0]),300,240,PAL.yellow,'center',22),lab('the small current controls',300,262,PAL.muted,'center',10),lab('one ~80 times bigger',300,276,PAL.muted,'center',10);}
  if(!hasQ2)return;
  // side 2: LED 2 + 470 Ω, Q2, its 47 kΩ base resistor
  pt('res',380,40,380,104,{label:'470 Ω',col:vcol(s.vcc)});W(ctx,[[380,104],[380,118]],vcol(s.vcc));
  pt('led',380,118,380,168,{glow:Math.min(1,s.il[1]/0.012),col:vcol(s.c[1]),rgb:'34,197,94'});lab('LED 2',404,148,PAL.ink2,'left');
  W(ctx,[[380,168],[380,266]],vcol(s.c[1]));npnQ(ctx,370,300,on[1]);W(ctx,[[380,334],[380,400]],vcol(0));lab(on[1]?'Q2 ON':'Q2 off',414,304,on[1]?PAL.good:PAL.muted2,'left',11);
  const vb2=s.b[1];pt('res',290,40,290,130,{label:st===3?fR(S.R):'47 kΩ',left:true,col:vcol(s.vcc)});W(ctx,[[290,130],[290,300],[336,300]],vcol(vb2));nd(290,300);
  lab(fV(vb2),330,322,vb2<0?PAL.blue:vb2>0.5?PAL.good:PAL.muted2,'right',11);lab('base',330,334,PAL.muted2,'right',9);
  lab(fV(s.c[1]),386,236,PAL.ink2,'left',11);lab('collector',386,248,PAL.muted2,'left',9);
  // C1: Q1 collector → Q2 base (+ on the collector side)
  W(ctx,[[110,200],[232,200]],vcol(s.c[0]));W(ctx,[[258,200],[290,200]],vcol(vb2));nd(110,200);nd(290,200);
  pt('cap',232,200,258,200,{col:PAL.ink2});lab('+',230,192,PAL.redSoft,'right',10);lab('C1 '+fCap(S.C[0]),245,184,PAL.ink,'center',10);lab(fV(s.q[0]),245,220,PAL.muted,'center',9);
  // C2: Q2 collector → Q1 base
  if(st>=2){W(ctx,[[380,256],[258,256]],vcol(s.c[1]));W(ctx,[[232,256],[200,256]],vcol(vb1));nd(380,256);nd(200,256);
    pt('cap',258,256,232,256,{col:PAL.ink2});lab('+',260,248,PAL.redSoft,'left',10);lab('C2 '+fCap(S.C[1]),245,276,PAL.ink,'center',10);lab(fV(s.q[1]),245,288,PAL.muted,'center',9);}
  else lab('(no C2 yet)',245,262,PAL.muted2,'center',9);}
const fR=r=>Math.round(r/1000)+' kΩ',fCap=f=>Math.round(f*1e6)+' µF';

function halfTimes(){const w=S.sw.slice(-5);if(w.length<3)return null;const d=[];for(let i=1;i<w.length;i++)d.push([w[i][1],w[i][0]-w[i-1][0]]);
  const t=[null,null];d.forEach(([side,dt])=>{t[side]=dt;});return t;}   // t[0]: how long Q1 (LED 1) stayed on
function status(s){const st=S.step,y1=436,y2=456;let a='',b='',col=PAL.ink;
  if(!s.vcc){a='Power off: the capacitors empty, everything is dark.';b='Power back: both transistors start to switch on, the faster one wins.';col=PAL.muted;}
  else if(st===0){if(S.btn){a='Button pressed: '+fmA(s.ib[0])+' into the base lets '+fmA(s.ic[0])+' through the LED';col=PAL.good;b='The base sits at about 0.65 V: like a diode, it never goes much higher.';}
    else{a='Button released: no base current → Q1 is an open valve, LED 1 is off';col=PAL.muted;b='Press and hold the button.';}}
  else if(st===1){const neg=s.b[1]<0;
    if(neg){a='Q2\'s base pushed down to '+fV(s.b[1])+': Q2 is OFF, LED 2 dark';col=PAL.blue;b='It climbs back through 47 kΩ: at 0.65 V Q2 is on again, even if you hold.';}
    else if(S.btn){a='Still holding: Q2 came back on by itself, both LEDs lit';col=PAL.good;b='Release and press again: one press = one dark blink of LED 2.';}
    else{a='At rest: Q2 is ON (its 47 kΩ feeds its base), Q1 is off';col=PAL.good;b='Press: Q1\'s collector drops ~7 V and C1 passes the drop to Q2\'s base.';}}
  else{const t=halfTimes();col=PAL.yellow;
    if(t&&t[0]!=null&&t[1]!=null){a='LED 1 on '+t[0].toFixed(2)+' s · LED 2 on '+t[1].toFixed(2)+' s · '+(1/(t[0]+t[1])).toFixed(2)+' blinks per second';}
    else a='Starting… (each side waits for its base to climb back to 0.65 V)';
    b=st===2?'Each transistor that turns on slams the other off through a capacitor.':'Each side ≈ 0.7 × R × C: C1 sets LED 1, C2 sets LED 2.';}
  txt(ctx,a,10,y1,col,13,'left');txt(ctx,b,10,y2,PAL.muted,12,'left');}

function chart(lanes){const span=S.step===3&&(S.ci[0]===2||S.ci[1]===2)?16:S.step<2?6:4;
  const x0=500,x1=792,top=10,bot=440,n=lanes.length,gap=10,lh=(bot-top-gap*(n-1))/n,X=t=>x1-(S.t-t)/span*(x1-x0),s=S.cur;
  lanes.forEach((L,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(L.lo,Math.min(L.hi,v))-L.lo)/(L.hi-L.lo)*(yb-yt);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    txt(ctx,L.lab+(s?': '+fmt(L.get(s),L.u):''),x0+5,y0+13,L.col,11,'left');
    [L.lo,L.hi].forEach(v=>txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    ctx.setLineDash([4,4]);ctx.lineWidth=1;
    (L.refs||[]).forEach(([v,lb,cl])=>{ctx.strokeStyle=cl||PAL.amber;ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();if(lb)txt(ctx,lb,x1-4,Y(v)-3,cl||PAL.amber,9,'right');});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=L.col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    S.hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(L.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();ctx.restore();});
  txt(ctx,'← '+span+' s ago',x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}
const BASE=(lab,col,i)=>({lab,col,get:h=>h.b[i],lo:-8,hi:9,u:'V',refs:[[0.65,'switches on at 0.65 V'],[0,'',PAL.muted2]]});
const LEDI=(lab,col,i)=>({lab,col,get:h=>h.il[i]*1000,lo:0,hi:16,u:'mA'});
function lanes(){const st=S.step;
  if(st===0)return [{lab:'Q1 base',col:PAL.cyan,get:h=>h.b[0],lo:0,hi:1,u:'V',refs:[[0.65,'≈ 0.65 V']]},{lab:'base current',col:PAL.sky,get:h=>h.ib[0]*1000,lo:0,hi:0.3,u:'mA'},
    {lab:'Q1 collector',col:PAL.orange,get:h=>h.c[0],lo:0,hi:9,u:'V'},LEDI('LED 1 current',PAL.pink,0)];
  if(st===1)return [{lab:'Q1 collector',col:PAL.orange,get:h=>h.c[0],lo:0,hi:9,u:'V'},BASE('Q2 base',PAL.green,1),LEDI('LED 2 current',PAL.green,1),LEDI('LED 1 current',PAL.bad,0)];
  return [BASE('Q1 base',PAL.bad,0),BASE('Q2 base',PAL.green,1),LEDI('LED 1 current',PAL.bad,0),LEDI('LED 2 current',PAL.green,1)];}

loop(dt=>{if(!vis('c16s'))return;
  if(!S.paused){S.acc+=Math.min(dt,0.05)*S.spd;let pk=null;
    while(S.acc>=H){S.acc-=H;S.t+=H;S.cur=sim(H);const s=S.cur;
      const side=s.ic[0]>s.ic[1]?0:1;if(S.step>=2&&s.vcc&&side!==S.last){if(S.last>=0)S.sw.push([S.t,S.last]);S.last=side;if(S.sw.length>12)S.sw.shift();}
      pk=pk?{...s,il:[Math.max(pk.il[0],s.il[0]),Math.max(pk.il[1],s.il[1])],b:[Math.min(pk.b[0],s.b[0]),Math.min(pk.b[1],s.b[1])]}:s;   // keep short peaks visible on the chart
      if(S.t-(S.hist.length?S.hist[S.hist.length-1].t:-1)>=REC){S.hist.push({...pk,t:S.t});pk=null;}}}
  while(S.hist.length&&S.hist[0].t<S.t-17)S.hist.shift();
  if(!S.cur)S.cur=sim(0);
  ctx.clearRect(0,0,c.width,c.height);drawSchem(S.cur);status(S.cur);chart(lanes());
  if(S.paused)txt(ctx,'⏸ PAUSED: read the values, then Resume',10,22,PAL.amber,12,'left');
  else if(S.spd<1)txt(ctx,'🐢 slow motion: '+SPD.find(x=>x[0]===S.spd)[1]+' speed (the chart shows real circuit time)',10,22,PAL.amber,12,'left');});
show();
})();
