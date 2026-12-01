// ===== 4511: data (pinout, inside, minimal circuit, hero art) + its demo =====
CHIP('4511',{
pinout:{pkg:'dip',title:'CD4511 (DIP-16)',pins:[
 [1,'B','in','Input B: the "2" bit of the number.','From the counter\'s Q2 (or a diode encoder).'],
 [2,'C','in','Input C: the "4" bit.','From the counter\'s Q3.'],
 [3,'LT','ctl','Lamp test, active LOW: low = all 7 segments on (shows 8) to check the wiring.','Tie to + for normal use.'],
 [4,'BI','ctl','Blanking, active LOW: low = all segments off.','Tie to +. Or to a PWM signal to dim the display.'],
 [5,'LE','ctl','Latch enable: low = the display follows the inputs, high = it freezes the last number.','Tie to ground (−) for normal use.'],
 [6,'D','in','Input D: the "8" bit.','From the counter\'s Q4. Tie to − if you only count to 7.'],
 [7,'A','in','Input A: the "1" bit.','From the counter\'s Q1.'],
 [8,'VSS','gnd','Ground.','To the − rail.'],
 [9,'e','out','Segment e output: high (≈ supply − 1 V) when the segment must light. Can supply ~25 mA.','Through a 470 Ω–1 kΩ resistor to the display\'s segment e pin.'],
 [10,'d','out','Segment d output.',''],[11,'c','out','Segment c output.',''],[12,'b','out','Segment b output.',''],[13,'a','out','Segment a output.',''],[14,'g','out','Segment g output.',''],[15,'f','out','Segment f output.',''],
 [16,'VDD','pwr','Supply, 3–15 V.','To the + rail, with 100 nF to ground.']]},
inside:({ln,tx,bx,dot,tp,cmp,res,gnd,arrow})=>{let s='';const ins=[[7,'A'],[1,'B'],[2,'C'],[6,'D']],outs=[13,12,11,10,9,15,14];
  ins.forEach(([n],i)=>{const y=60+i*40;s+=ln(`40,${y} 130,${y}`,n)+tp(40,y,n,'l');});
  s+=bx(130,40,100,140,'Latch\n4-bit memory\n\n(LE high =\nfreeze)');
  for(let i=0;i<4;i++){const y=70+i*30;s+=arrow(230,y,280);}
  s+=bx(280,40,120,200,'Decoder\n(logic gates)\n\n0–9 → which\nsegments?\n\n10–15 → none');
  s+=ln('40,230 180,230 180,180',5)+tp(40,230,5,'l');
  s+=ln('300,300 300,240',3)+tp(300,300,3,'b')+ln('380,300 380,240',4)+tp(380,300,4,'b');
  for(let i=0;i<4;i++){const y=70+i*40;s+=arrow(400,y,440);}
  s+=bx(440,40,70,200,'7 output\ndrivers\n(NPN)',PAL.good);
  outs.forEach((n,i)=>{const y=50+i*30;s+=ln(`510,${y} 545,${y}`,n)+tp(545,y,n,'r');});
  s+=tx(40,20,'16 VDD / 8 VSS power every block',{a:'start',s:11,c:PAL.muted});
  return {vb:'-60 0 680 330',s};},
minimal:{title:'CD4511: show a digit from 4 switches',sub:'one SC39-11SURKWA display (COM to ground)',rows:[
 [1,[[['R:10 kΩ'],'GND'],[['BTN'],'V9']],'Input B (2): pull-down + a switch or wire to + to make it 1.'],
 [2,[[['R:10 kΩ'],'GND'],[['BTN'],'V9']],'Input C (4).'],
 [3,[[[],'V9']],'LT (lamp test): high = normal.'],
 [4,[[[],'V9']],'BI (blanking): high = normal.'],
 [5,[[[],'GND']],'LE (latch): low = follow the inputs.'],
 [6,[[['R:10 kΩ'],'GND'],[['BTN'],'V9']],'Input D (8).'],
 [7,[[['R:10 kΩ'],'GND'],[['BTN'],'V9']],'Input A (1).'],
 [8,[[[],'GND']],'VSS: ground.'],
 [9,[[['R:1 kΩ'],'T:display e (pin 1)']],'Segment e.'],[10,[[['R:1 kΩ'],'T:display d (pin 2)']],'Segment d.'],[11,[[['R:1 kΩ'],'T:display c (pin 4)']],'Segment c.'],
 [12,[[['R:1 kΩ'],'T:display b (pin 6)']],'Segment b.'],[13,[[['R:1 kΩ'],'T:display a (pin 7)']],'Segment a.'],[14,[[['R:1 kΩ'],'T:display g (pin 10)']],'Segment g.'],[15,[[['R:1 kΩ'],'T:display f (pin 9)']],'Segment f.'],
 [16,[[[],'V9'],[['C:100 nF'],'GND']],'VDD: supply, decoupled. (Display COM pins 3/8 → ground.)']]},
art:dipArt('CD4511',16,'BCD → 7-segment decoder',PAL.bad)});

(function(){
const D11={v:6,LT:false,BI:false,LE:false,shown:6};
function draw4511(){const c=document.getElementById('c4511');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  if(!D11.LE)D11.shown=D11.v;const val=D11.shown;let on=val<=9?DIGITS[val]:'';if(D11.BI)on='';if(D11.LT)on='abcdefg';
  ctx.fillStyle=PAL.muted;ctx.font='12px system-ui';ctx.textAlign='left';ctx.fillText('Inputs (click a bit)',40,24);
  bitDots(ctx,60,60,D11.v,['A','B','C','D']);
  ctx.fillStyle=PAL.ink;ctx.font='700 15px system-ui';ctx.fillText('D C B A = '+D11.v.toString(2).padStart(4,'0')+'  →  '+D11.v,40,250);
  // arrows to box
  ctx.fillStyle=PAL.panel;ctx.strokeStyle=PAL.violet;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(260,50,170,150,10);ctx.fill();ctx.stroke();
  ctx.fillStyle=PAL.ink;ctx.font='700 16px system-ui';ctx.textAlign='center';ctx.fillText('CD4511',345,100);ctx.font='12px system-ui';ctx.fillStyle=PAL.muted;
  ctx.fillText(D11.LT?'LT low: all segments on':D11.BI?'BI low: blank':D11.LE?'LE high: frozen at '+D11.shown:val>9?'not a digit → blank':'lights: '+on.split('').join(' '),345,130);
  ctx.fillText('a b c d e f g',345,160);
  'abcdefg'.split('').forEach((k,i)=>{const l=on.includes(k);ctx.fillStyle=l?PAL.green:PAL.slateDark;ctx.beginPath();ctx.arc(290+i*18.3,178,6,0,7);ctx.fill();});
  ctx.strokeStyle=PAL.muted2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(200,125);ctx.lineTo(255,125);ctx.moveTo(435,125);ctx.lineTo(530,125);ctx.stroke();
  drawDigit(ctx,560,30,1.9,on,{pad:12,glow:12});}
document.getElementById('c4511').addEventListener('click',e=>{const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*800/r.width,y=(e.clientY-r.top)*270/r.height;
  for(let i=0;i<4;i++){if(Math.hypot(x-60,y-(60+i*44))<22){D11.v^=(1<<i);draw4511();}}});
const tg=(id,k)=>document.getElementById(id).addEventListener('click',e=>{D11[k]=!D11[k];e.target.classList.toggle('active',D11[k]);draw4511();});
tg('d11LT','LT');tg('d11BI','BI');tg('d11LE','LE');
document.getElementById('d11up').addEventListener('click',()=>{D11.v=(D11.v+1)%16;draw4511();});
draw4511();
})();

// ===== 4511 pin by pin: seven small circuits (one per step), simulated, with a live schematic and a chart =====
(function(){
const c=$('c4511s');if(!c)return;const ctx=c.getContext('2d');
const VCC=9,H=0.0002,SPAN=6,FSPAN=0.04,FP=200,VDROP=0.9,VF=1.9,RSEG=1;   // output ≈ VDD − 0.9 V; red segment ≈ 1.9 V; 1 kΩ per segment (V ÷ kΩ = mA)
const INP=[7,1,2,6],INAME=['A','B','C','D'],SEGP={a:13,b:12,c:11,d:10,e:9,f:15,g:14};   // input bit i is on pin INP[i]; segment k on pin SEGP[k]
const S={step:0,t:0,acc:0,k:0,hist:[],fine:[],cur:null,off:0,val:0,latch:0,pd:true,vf:0,lt:false,bi:false,le:false,pwm:false,duty:0.3,f:2,cnt:0,clkHi:false,iav:0,br:{},paused:false,spd:1};
function syncBtns(){INAME.forEach((n,i)=>$('b11'+n).classList.toggle('active',!!(S.val>>i&1)));}
function reset(){S.hist=[];S.fine=[];S.cur=null;S.off=0;S.lt=S.bi=S.le=false;S.cnt=0;S.clkHi=false;S.vf=0;if(S.step<=1)S.val=0;else if(S.step>=3&&S.val>9)S.val=5;S.latch=S.val;syncBtns();}
function show(){document.querySelectorAll('#s4511b [data-steps]').forEach(el=>{if(el.dataset.disp===undefined)el.dataset.disp=el.style.display;
    const ok=el.dataset.steps.split(' ').includes(''+S.step)&&(el.dataset.pwm===undefined||+el.dataset.pwm===(S.pwm?1:0));
    el.style.display=ok?el.dataset.disp:'none';});
  document.querySelectorAll('#s4511b .q11step').forEach(el=>{el.style.display=+el.dataset.step===S.step?'':'none';});}
choices('b11Steps',['0 · Power + outputs','1 · Pin 7 A','2 · Pins 1 2 6: B C D','3 · Pin 3 LT','4 · Pin 4 BI','5 · Pin 5 LE','6 · With a counter'],0,i=>{S.step=i;reset();show();if(S.paused)pause(false);});
choices('b11Pd',['with 10 kΩ pull-down','no pull-down'],0,i=>{S.pd=!i;});
choices('b11Bm',['button','555 PWM'],0,i=>{S.pwm=!!i;S.bi=false;S.fine=[];show();});
const FS=[1,2,5];choices('b11F',FS.map(f=>f+' Hz'),1,i=>{S.f=FS[i];});
INAME.forEach((n,i)=>{$('b11'+n).onclick=()=>{S.val^=1<<i;syncBtns();};});
$('b11Up').onclick=()=>{S.val=(S.val+1)%16;syncBtns();};
hold('b11Lt',on=>{S.lt=on;});hold('b11Bi',on=>{S.bi=on;});hold('b11Le',on=>{S.le=on;});
$('b11Pow').onclick=()=>{S.off=0.4;};
function pause(on){S.paused=on;$('b11Pause').textContent=on?'▶ Resume':'⏸ Pause';}
$('b11Pause').onclick=()=>pause(!S.paused);
const SPD=[[1,'1×'],[0.5,'½×'],[0.25,'¼×'],[0.1,'⅒×']];
choices('b11Spd',SPD.map(x=>x[1]),0,i=>{S.spd=SPD[i][0];});
const gauss=()=>Math.sqrt(-2*Math.log(Math.random()+1e-12))*Math.cos(6.2832*Math.random());

// one simulation step of h seconds: returns every voltage and current of interest
function sim(h){const st=S.step;
  let vdd=VCC;if(S.off>0){S.off-=h;vdd=0;if(S.off<=0&&st===5&&S.le)S.latch=Math.floor(Math.random()*16);}   // power back with LE high: the memory starts anywhere
  // the 4 inputs (A B C D on pins 7 1 2 6)
  const vin=[0,0,0,0];let vclk=0,float=false;
  if(st===1){const closed=S.val&1;
    if(closed){vin[0]=vdd;S.vf=vdd;}
    else if(S.pd){vin[0]=0;S.vf=0;}
    else{float=true;S.vf+=-(S.vf-4.5)/1.0*h+2.0*Math.sqrt(h)*gauss();S.vf=Math.max(0,Math.min(VCC,S.vf));   // a floating input wanders, plus the 50 Hz hum picked up from the mains
      vin[0]=vdd?Math.max(0,Math.min(vdd,S.vf+0.7*Math.sin(6.2832*50*S.t))):0;}}
  else if(st>=2&&st<=5){for(let i=0;i<4;i++)vin[i]=S.val>>i&1?vdd:0;}
  else if(st===6){vclk=vdd&&((S.t*S.f)%1)<0.5?vdd:0;
    if(!S.clkHi&&vclk>4.5){S.clkHi=true;S.cnt=(S.cnt+1)%10;}else if(S.clkHi&&vclk<4.5)S.clkHi=false;
    if(!vdd)S.cnt=0;for(let i=0;i<4;i++)vin[i]=S.cnt>>i&1?vdd:0;}
  let num=0;vin.forEach((v,i)=>{if(vdd&&v>vdd/2)num+=1<<i;});
  const v3=st===3&&S.lt?0:vdd,v4=st!==4?vdd:S.pwm?(((S.t*FP)%1)<S.duty?vdd:0):S.bi?0:vdd,v5=st===5&&S.le?vdd:0;
  if(vdd&&v5<vdd/2)S.latch=num;                               // LE low: the memory follows the inputs
  const segs=!vdd?'':v3<vdd/2?'abcdefg':v4<vdd/2?'':S.latch<=9?DIGITS[S.latch]:'';
  const vo={};let itot=0;for(const k of 'abcdefg'){const on=segs.includes(k);vo[k]=on?vdd-VDROP:0;if(on)itot+=(vdd-VDROP-VF)/RSEG;
    S.br[k]=(S.br[k]||0)+((on?1:0)-(S.br[k]||0))*Math.min(1,h/0.02);}   // what the eye sees: an average over ~20 ms
  S.iav+=(itot-S.iav)*Math.min(1,h/0.05);
  return {t:S.t,vdd,vin,vclk,float,num,v3,v4,v5,latch:S.latch,segs,vo,itot,iav:S.iav,nlit:segs.length,cnt:S.cnt};}

// ----- drawing helpers
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C0=hx(PAL.slate),C1=hx(PAL.bad);
const vcol=v=>{const k=Math.max(0,Math.min(1,v/VCC));return 'rgb('+C0.map((a,i)=>Math.round(a+(C1[i]-a)*k)).join(',')+')';};
const plus=(x,y)=>{W(ctx,[[x-9,y],[x+9,y]],PAL.redSoft,3);txt(ctx,'+9 V',x,y-6,PAL.redSoft,11);};
const fmt=(v,u)=>u==='#'?''+Math.round(v):u==='mA'?(+v.toFixed(1))+' mA':(+v.toFixed(1))+' V';
const nd=(x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();};
const FOCUS={0:[16,8,9,10,11,12,13,14,15],1:[7],2:[7,1,2,6],3:[3],4:[4],5:[5],6:[7,1,2,6]};
// the pins where they really are on the chip (seen from above, notch at the top): 1-8 down the left, 16-9 down the right
const PY={},NM={1:'B',2:'C',3:'LT',4:'BI',5:'LE',6:'D',7:'A',8:'VSS',9:'e',10:'d',11:'c',12:'b',13:'a',14:'g',15:'f',16:'VDD'};
for(let i=0;i<8;i++){PY[i+1]=60+i*40;PY[16-i]=60+i*40;}
const SC=0.75;
function pt(k,ax,ay,bx,by,o={}){const mx=(ax+bx)/2,my=(ay+by)/2,{label,left,lc,...r}=o;
  ctx.save();ctx.translate(mx,my);ctx.scale(SC,SC);part(ctx,k,(ax-mx)/SC,(ay-my)/SC,(bx-mx)/SC,(by-my)/SC,r);ctx.restore();
  if(label){if(Math.abs(bx-ax)>Math.abs(by-ay))txt(ctx,label,mx,my-14,lc||PAL.ink,10);else txt(ctx,label,mx+(left?-14:14),my+4,lc||PAL.ink,10,left?'right':'left');}}
const gnd=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(SC,SC);gndSym(ctx,0,0);ctx.restore();};
// left-side pin hookups: a short wire to +9 V or to ground, a switch to +9 V with a pull-down, a button to ground with a pull-up
function tieHi(p,v){const y=PY[p];W(ctx,[[160,y],[150,y]],vcol(v));txt(ctx,'+9 V',147,y+4,PAL.redSoft,10,'right');}
function tieLo(p){const y=PY[p];W(ctx,[[160,y],[148,y],[148,y+6]],vcol(0));gnd(148,y+6);}
function swHi(p,closed,v,o={}){const y=PY[p];W(ctx,[[160,y],[140,y]],vcol(v));nd(140,y);
  pt('switch',140,y,90,y,{closed,col:vcol(v)});txt(ctx,'+9 V',86,y+4,PAL.redSoft,10,'right');
  if(o.pd!==false){W(ctx,[[140,y],[140,y+17]],vcol(v));pt('res',140,y+17,96,y+17,{col:vcol(v)});W(ctx,[[96,y+17],[80,y+17],[80,y+21]],vcol(0));gnd(80,y+21);}
  if(o.name)txt(ctx,o.name,6,y+4,o.nc||PAL.ink,10,'left');
  if(o.label){txt(ctx,o.label,115,y-14,o.lc||PAL.ink,10);txt(ctx,'10 kΩ',66,y+29,PAL.ink,10,'right');}}
function btnLo(p,pressed,v,label){const y=PY[p];W(ctx,[[160,y],[140,y]],vcol(v));nd(140,y);
  pt('switch',140,y,100,y,{closed:pressed,col:vcol(v)});W(ctx,[[100,y],[50,y],[50,y+4]],vcol(0));gnd(50,y+4);
  W(ctx,[[140,y],[140,y+17]],vcol(v));pt('res',140,y+17,96,y+17,{col:vcol(VCC)});W(ctx,[[96,y+17],[90,y+17]],vcol(VCC));
  txt(ctx,'+9 V',88,y+21,PAL.redSoft,10,'right');txt(ctx,'10 kΩ',112,y+33,PAL.ink,10,'right');txt(ctx,label,120,y-14,pressed?PAL.yellow:PAL.ink,10);}

function drawSchem(s){const st=S.step,f=FOCUS[st],foc=p=>f.includes(p)&&st>0,fc=p=>foc(p)?PAL.yellow:PAL.muted;
  // the chip: body, notch, pin-1 dot, 16 legs
  ctx.fillStyle=PAL.chip;ctx.fillRect(180,40,120,320);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(180,40,120,320);
  ctx.fillStyle=BG;ctx.beginPath();ctx.arc(240,40,10,0,Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle=PAL.muted;ctx.beginPath();ctx.arc(191,54,3,0,7);ctx.fill();
  txt(ctx,'CD4511',240,124,PAL.ink,13);
  const bits=[3,2,1,0].map(i=>s.vdd&&s.vin[i]>s.vdd/2?'1':'0').join('');
  txt(ctx,'D C B A',240,160,PAL.muted,10);txt(ctx,s.vdd?bits:'––––',240,178,PAL.ink,13);txt(ctx,s.vdd?'= '+s.num:'',240,200,s.num>9?PAL.amber:PAL.good,15);
  const pwm=st===4&&S.pwm,state=!s.vdd?'no power':s.v3<s.vdd/2?'LAMP TEST':pwm?'on '+Math.round(S.duty*100)+' %':s.v4<s.vdd/2?'BLANK':s.v5>s.vdd/2?'FROZEN':s.latch>9?'not BCD':'';
  if(state)txt(ctx,state,240,244,PAL.amber,11);
  if(st===5&&s.vdd)txt(ctx,'memory: '+s.latch,240,264,s.v5>s.vdd/2?PAL.amber:PAL.muted,10);
  for(let p=1;p<=16;p++){const y=PY[p],L=p<=8,on=foc(p);
    W(ctx,L?[[160,y],[180,y]]:[[300,y],[320,y]],on?PAL.yellow:WIRE,on?4:3);
    txt(ctx,L?p+' '+NM[p]:NM[p]+' '+p,L?185:295,y+4,fc(p),10,L?'left':'right');}
  // pins 16 and 8: the supply, with the 100 nF beside pin 16
  W(ctx,[[320,60],[340,60],[340,44]],vcol(s.vdd));plus(340,44);
  W(ctx,[[340,60],[378,60]],vcol(s.vdd));nd(340,60);pt('cap',378,60,410,60,{col:vcol(s.vdd)});txt(ctx,'100 nF',394,42,PAL.ink,10);
  W(ctx,[[410,60],[424,60],[424,64]],vcol(0));gnd(424,64);
  W(ctx,[[160,340],[140,340],[140,350]],vcol(0));gnd(140,350);
  // the 7 outputs: one 1 kΩ each, to the display (common cathode, COM to ground)
  ctx.fillStyle=PAL.chipDark;ctx.fillRect(396,84,74,272);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(396,84,74,272);
  txt(ctx,'SC39-11',433,112,PAL.muted,9);txt(ctx,'display',433,124,PAL.muted,9);
  for(const k in SEGP){const p=SEGP[k],y=PY[p],v=s.vo[k],on=v>0;
    W(ctx,[[320,y],[330,y]],vcol(v));pt('res',330,y,384,y,{label:'1 kΩ',col:vcol(v)});W(ctx,[[384,y],[396,y]],vcol(on?VF:0));
    txt(ctx,k,401,y+4,on?PAL.redSoft:PAL.muted2,10,'left');}
  const lit='abcdefg'.split('').filter(k=>S.br[k]>0.1),a=lit.length?lit.reduce((m,k)=>m+S.br[k],0)/lit.length:0;
  drawDigit(ctx,418,182,0.75,lit.join(''),{pad:6,glow:12*a,col:'rgba(239,68,68,'+Math.max(0.15,Math.sqrt(a)).toFixed(2)+')'});
  txt(ctx,'COM',433,350,PAL.muted,9);W(ctx,[[433,356],[433,366]],vcol(0));gnd(433,366);
  // pins 3, 4, 5 (LT, BI, LE)
  if(st===3)btnLo(3,S.lt,s.v3,'LAMP TEST');else tieHi(3,s.v3);
  if(pwm){W(ctx,[[160,180],[110,180]],vcol(s.v4));ctx.fillStyle=PAL.raised;ctx.fillRect(24,166,86,28);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(24,166,86,28);
    txt(ctx,'555 PWM',67,178,PAL.ink,10);txt(ctx,FP+' Hz · '+Math.round(S.duty*100)+' %',67,190,PAL.muted,9);}
  else if(st===4)btnLo(4,S.bi,s.v4,'BLANK');else tieHi(4,s.v4);
  if(st===5)swHi(5,S.le,s.v5,{label:'HOLD',lc:S.le?PAL.yellow:PAL.ink});else tieLo(5);
  // the 4 inputs
  if(st===1){swHi(7,!!(S.val&1),s.vin[0],{pd:S.pd,name:'A (1)',nc:S.val&1?PAL.yellow:PAL.ink});[1,2,6].forEach(tieLo);
    if(!S.pd&&!(S.val&1))txt(ctx,'floating!',120,PY[7]+24,PAL.bad,11);
    txt(ctx,S.pd?'switch to +9 V, 10 kΩ pull-down to ground':'switch to +9 V, nothing else',10,400,PAL.muted2,10,'left');}
  else if(st===2){INP.forEach((p,i)=>swHi(p,!!(S.val>>i&1),s.vin[i],{name:INAME[i]+' ('+(1<<i)+')',nc:S.val>>i&1?PAL.yellow:PAL.ink}));
    txt(ctx,'each input: switch to +9 V, 10 kΩ pull-down to ground',10,400,PAL.muted2,10,'left');}
  else if(st>=3&&st<=5){INP.forEach((p,i)=>{if(s.vin[i]>0)tieHi(p,s.vin[i]);else tieLo(p);txt(ctx,'switch '+INAME[i],112,PY[p]+4,PAL.muted2,9,'right');});}
  else if(st===6){ctx.fillStyle=PAL.raised;ctx.fillRect(14,40,82,276);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(14,40,82,276);
    txt(ctx,'CD4518',55,140,PAL.ink,11);txt(ctx,'BCD counter',55,154,PAL.muted,9);txt(ctx,'count',55,186,PAL.muted,9);txt(ctx,s.vdd?''+s.cnt:'–',55,208,PAL.good,18);
    txt(ctx,'CLK ← 555',55,240,s.vclk>4.5?PAL.yellow:PAL.muted,9);txt(ctx,S.f+' Hz',55,252,PAL.muted,9);
    INP.forEach((p,i)=>{const y=PY[p];W(ctx,[[96,y],[160,y]],vcol(s.vin[i]));txt(ctx,'Q'+(i+1),92,y+4,s.vin[i]>4.5?PAL.yellow:PAL.muted,10,'right');});}
  else INP.forEach(tieLo);
  // live voltages on the legs
  const vv={8:0,16:s.vdd,3:s.v3,4:s.v4,5:s.v5};INP.forEach((p,i)=>vv[p]=s.vin[i]);for(const k in SEGP)vv[SEGP[k]]=s.vo[k];
  for(let p=1;p<=16;p++){const L=p<=8;txt(ctx,fmt(vv[p],'V'),L?170:310,PY[p]-6,foc(p)?PAL.yellow:PAL.muted2,8);}}

function status(s){const st=S.step,y1=436,y2=456;let a='',b='',col=PAL.ink;
  const hi=i=>s.vin[i]>s.vdd/2,bits=[3,2,1,0].map(i=>hi(i)?'1':'0').join(''),terms=[3,2,1,0].filter(hi).map(i=>1<<i).join(' + ')||'0';
  if(!s.vdd){a='Power off: every output at 0 V, the display is dark.';col=PAL.muted;
    b=st===5&&S.le?'Back on with LE high: the memory wakes up with a random number.':'Back on: the 4511 reads the inputs again at once.';}
  else if(st===0){a='Inputs 0000 = 0 → a b c d e f lit: '+s.itot.toFixed(1)+' mA in total';col=PAL.good;
    b='Each lit output ≈ '+(s.vdd-VDROP).toFixed(1)+' V; each segment gets '+(s.vdd-VDROP-VF).toFixed(1)+' mA through its own 1 kΩ.';}
  else if(st===1){if(s.float){a='Pin 7 floating at '+s.vin[0].toFixed(1)+' V → reads '+(s.num&1)+': the display flips by itself';col=PAL.bad;b='Put the 10 kΩ pull-down back: it holds pin 7 firmly at 0 V.';}
    else{a='Pin 7 at '+s.vin[0].toFixed(1)+' V → A = '+s.num+' → the display shows "'+s.num+'"';col=PAL.good;
      b=S.val&1?(S.pd?'Switch closed: 0.9 mA flows through the 10 kΩ (9 V ÷ 10 kΩ).':'Switch closed: pin 7 at 9 V. Now open it…'):'Switch open: the 10 kΩ pull-down holds pin 7 at 0 V.';}}
  else if(st===2){a='D C B A = '+bits+' → '+terms+(terms.includes('+')?' = '+s.num:'')+(s.num>9?' → not BCD: blank':'');col=s.num>9?PAL.amber:PAL.good;
    b='Each high input adds its weight: A = 1, B = 2, C = 4, D = 8.';}
  else if(st===3){if(s.v3<4.5){a='LAMP TEST: pin 3 low → all 7 segments on, '+s.itot.toFixed(0)+' mA';col=PAL.amber;}else{a='Pin 3 high (pulled up): normal display'+(s.num>9?' (blank: '+s.num+' is not BCD)':' of '+s.num);col=PAL.good;}
    b='Active low: the button pulls pin 3 to 0 V; the 10 kΩ lets it rest at 9 V.';}
  else if(st===4){if(S.pwm){a='BI high '+Math.round(S.duty*100)+' % of the time → average '+s.iav.toFixed(1)+' mA';col=PAL.yellow;b=FP+' times per second is too fast for the eye: it sees the average brightness.';}
    else{if(s.v4<4.5){a='BLANK: pin 4 low → all segments off, 0 mA';col=PAL.amber;}else{a='Pin 4 high (pulled up): showing '+(s.num>9?'nothing ('+s.num+' is not BCD)':s.num);col=PAL.good;}
      b='While blanked, the 4511 still knows the number: release and it comes back.';}}
  else if(st===5){if(s.v5>4.5){a='HOLD: LE high → frozen on '+s.latch+' (the inputs say '+s.num+')';col=PAL.amber;b='Change the switches: nothing moves until you release HOLD.';}
    else{a='LE low: the display follows the inputs ('+s.num+')';col=PAL.good;b='Hold HOLD, then change the switches.';}}
  else{a='Count '+s.cnt+' = '+bits+' on Q4 Q3 Q2 Q1 → the display shows "'+s.cnt+'"';col=PAL.good;b='One step per rising edge of the 555 clock; after 9 the 4518 goes back to 0.';}
  txt(ctx,a,10,y1,col,13,'left');txt(ctx,b,10,y2,PAL.muted,12,'left');}

function chart(lanes){const x0=500,x1=792,top=10,bot=440,n=lanes.length,gap=10,lh=(bot-top-gap*(n-1))/n,s=S.cur;
  lanes.forEach((L,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(L.lo,Math.min(L.hi,v))-L.lo)/(L.hi-L.lo)*(yb-yt);
    const sp=L.fine?FSPAN:SPAN,X=t=>x1-(S.t-t)/sp*(x1-x0),data=L.fine?S.fine:S.hist;
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    txt(ctx,L.lab+(s&&!L.fine?': '+fmt(L.get(s),L.u):''),x0+5,y0+13,L.col,11,'left');
    [L.lo,L.hi].forEach(v=>txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.strokeStyle=PAL.amber;
    (L.refs||[]).forEach(([v,lab])=>{ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();txt(ctx,lab,x1-4,Y(v)-3,PAL.amber,9,'right');txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.amber,9,'right');});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=L.col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    data.forEach((h,k)=>{const xx=X(h.t),yy=Y(L.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();ctx.restore();});
  const fine=lanes.some(L=>L.fine);
  txt(ctx,'← '+SPAN+' s ago'+(fine?' (zoom lanes: 40 ms)':''),x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}

const V=(lab,col,get,refs)=>({lab,col,get,lo:0,hi:VCC,u:'V',refs});
const N=(lab,col,get,hi,refs)=>({lab,col,get,lo:0,hi,u:'#',refs});
const MA=(lab,col,get,o={})=>({lab,col,get,lo:0,hi:50,u:'mA',...o});
const TH=[[4.5,'reads 1 above']];
function lanes(){const st=S.step,cur=MA('display current (all segments)',PAL.pink,h=>h.itot),lit=N('segments lit',PAL.good,h=>h.nlit,7);
  if(st===0)return [V('pin 16 (VDD)',PAL.redSoft,h=>h.vdd),V('pin 13 (segment a)',PAL.orange,h=>h.vo.a),cur];
  if(st===1)return [V('pin 7 (A)',PAL.cyan,h=>h.vin[0],TH),N('number read',PAL.good,h=>h.num,1),V('pin 13 (segment a)',PAL.orange,h=>h.vo.a)];
  if(st===2)return [V('pin 7 (A = 1)',PAL.cyan,h=>h.vin[0]),V('pin 1 (B = 2)',PAL.sky,h=>h.vin[1]),V('pin 2 (C = 4)',PAL.violet,h=>h.vin[2]),V('pin 6 (D = 8)',PAL.pink,h=>h.vin[3]),
    N('number D C B A',PAL.good,h=>h.num,15,[[9.5,'10–15: blank']])];
  if(st===3)return [V('pin 3 (LT)',PAL.violet,h=>h.v3,[[4.5,'lamp test below']]),lit,cur];
  if(st===4&&S.pwm)return [{...V('pin 4 (BI) · zoom: last 40 ms',PAL.violet,h=>h.v4),fine:true},MA('display current · zoom: last 40 ms',PAL.pink,h=>h.itot,{fine:true}),MA('average display current',PAL.orange,h=>h.iav)];
  if(st===4)return [V('pin 4 (BI)',PAL.violet,h=>h.v4,[[4.5,'blank below']]),lit,cur];
  if(st===5)return [V('pin 5 (LE)',PAL.amber,h=>h.v5,[[4.5,'frozen above']]),N('number on the inputs',PAL.cyan,h=>h.num,15),N('number in the memory (shown)',PAL.good,h=>h.latch,15)];
  return [V('555 clock → 4518 CLK',PAL.cyan,h=>h.vclk),V('Q1 → A (pin 7)',PAL.sky,h=>h.vin[0]),V('Q2 → B (pin 1)',PAL.violet,h=>h.vin[1]),V('Q3 → C (pin 2)',PAL.pink,h=>h.vin[2]),V('Q4 → D (pin 6)',PAL.orange,h=>h.vin[3]),N('count shown',PAL.good,h=>h.num,9)];}

loop(dt=>{if(!vis(c))return;S.duty=+$('b11Duty').value/100;
  if(!S.paused){S.acc+=dt*S.spd;while(S.acc>=H){S.acc-=H;S.t+=H;S.cur=sim(H);
    if(S.step===4&&S.pwm){S.fine.push({t:S.t,v4:S.cur.v4,itot:S.cur.itot});while(S.fine.length&&S.fine[0].t<S.t-FSPAN-0.002)S.fine.shift();}
    if(++S.k%25===0)S.hist.push(S.cur);}}   // the 6 s chart keeps one point every 5 ms
  while(S.hist.length&&S.hist[0].t<S.t-SPAN)S.hist.shift();
  if(!S.cur)S.cur=sim(0);
  ctx.clearRect(0,0,c.width,c.height);drawSchem(S.cur);status(S.cur);chart(lanes());
  if(S.paused)txt(ctx,'⏸ PAUSED: read the values, then Resume',10,22,PAL.amber,12,'left');
  else if(S.spd<1)txt(ctx,'🐢 slow motion: '+SPD.find(x=>x[0]===S.spd)[1]+' speed (the chart shows real circuit time)',10,22,PAL.amber,12,'left');});
})();
