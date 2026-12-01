// ===== 4017: data (pinout, inside, minimal circuit, hero art) + its demo =====
CHIP('4017',{
pinout:{pkg:'dip',title:'CD4017 (DIP-16)',pins:[
 [1,'Q5','out','Output 5: high during count 5.',''],
 [2,'Q1','out','Output 1: high during count 1.',''],
 [3,'Q0','out','Output 0: high during count 0 (right after reset).','LED via a 470 Ω–1 kΩ resistor, a diode, or a transistor base resistor (each output gives only a few mA).'],
 [4,'Q2','out','Output 2.',''],
 [5,'Q6','out','Output 6.','In the dice: wired to RESET so it counts 0–5.'],
 [6,'Q7','out','Output 7.',''],
 [7,'Q3','out','Output 3.',''],
 [8,'VSS','gnd','Ground.','To the − rail.'],
 [9,'Q8','out','Output 8.',''],
 [10,'Q4','out','Output 4.',''],
 [11,'Q9','out','Output 9.',''],
 [12,'CO','out','Carry out: high for counts 0–4, low for 5–9. One pulse every 10 counts.','To the CLK of a second 4017 to count to 100.'],
 [13,'INH','ctl','Clock inhibit (enable): low = counting, high = frozen.','To ground (never leave it floating!).'],
 [14,'CLK','in','Clock: each rising edge moves to the next output.','From the 555 output (pin 3) or a debounced button.'],
 [15,'RST','ctl','Reset: high = back to Q0 at once.','To ground through 10 kΩ, or to an output Qn to count 0…n−1.'],
 [16,'VDD','pwr','Supply, 3–15 V.','To the + rail, with 100 nF to ground.']]},
inside:({ln,tx,bx,dot,tp,cmp,res,gnd,arrow})=>{let s='';const outs=[3,2,4,7,10,1,5,6,9,11];
  s+=ln('40,90 110,90',14)+ln('40,150 110,150',13)+bx(110,70,90,100,'Clock gate\n\npasses CLK\nwhile INH low');
  s+=arrow(200,120,240)+bx(240,70,110,190,'Johnson\ncounter\n\n5 flip-flops\n(counts 0–9)');
  s+=ln('40,230 240,230',15)+tx(140,222,'reset → back to 0',{s:11,c:PAL.muted});
  s+=ln('350,165 390,165')+`<path d="M390 165l-8 -5v10z" fill="${PAL.muted}"/>`+bx(390,30,80,270,'Decoder\n\n"1 of 10"');
  outs.forEach((n,i)=>{const y=44+i*26;s+=ln(`470,${y} 520,${y}`,n)+tp(520,y,n,'r');});
  s+=ln('295,260 295,300 360,300',12)+tp(360,300,12,'r');
  s+=tx(40,26,'16 VDD / 8 VSS power every block',{a:'start',s:11,c:PAL.muted});
  return {vb:'-60 0 670 320',s:s+tp(40,90,14,'l')+tp(40,150,13,'l')+tp(40,230,15,'l')};},
minimal:{title:'CD4017: 10-LED chaser',sub:'clocked by a 555 (project 9)',rows:[
 [1,[[['LED:r'],'T:shared 470 Ω → GND']],'Q5. Every LED: anode on its output, cathodes together through ONE 470 Ω to ground (only one LED is on at a time).'],
 [2,[[['LED:r'],'T:shared 470 Ω → GND']],'Q1.'],[3,[[['LED:r'],'T:shared 470 Ω → GND']],'Q0 (first after reset).'],[4,[[['LED:r'],'T:shared 470 Ω → GND']],'Q2.'],
 [5,[[['LED:r'],'T:shared 470 Ω → GND']],'Q6.'],[6,[[['LED:r'],'T:shared 470 Ω → GND']],'Q7.'],[7,[[['LED:r'],'T:shared 470 Ω → GND']],'Q3.'],
 [8,[[[],'GND']],'VSS: ground.'],
 [9,[[['LED:r'],'T:shared 470 Ω → GND']],'Q8.'],[10,[[['LED:r'],'T:shared 470 Ω → GND']],'Q4.'],[11,[[['LED:r'],'T:shared 470 Ω → GND']],'Q9.'],
 [12,[[[],'NC']],'Carry out: not needed (would clock a second 4017).'],
 [13,[[[],'GND']],'Clock inhibit: ground = counting. Never leave it floating!'],
 [14,[[[],'IN:clock from 555 pin 3']],'Clock: one step per rising edge.'],
 [15,[[['R:10 kΩ'],'GND']],'Reset: held low (pull-down). To count to N, wire it to output QN instead.'],
 [16,[[[],'V9'],[['C:100 nF'],'GND']],'VDD: supply 3–15 V, decoupled.']]},
art:dipArt('CD4017',16,'Decade counter','#34d399')});

(function(){
// ===== 7. CD4017 =====
const CT={q:0,acc:0,flash:0};
(function(){const s=$('ctN');for(let n=2;n<=10;n++){const o=document.createElement('option');o.value=n;o.textContent=n;s.appendChild(o);}s.value=10;})();
function pulse(){CT.q=(CT.q+1)%(+$('ctN').value);CT.flash=0.15;}
$('ctStep').onclick=pulse;
function draw4017(dt){const f=+$('ctF').value;if(f>0){CT.acc+=dt*f;while(CT.acc>=1){CT.acc-=1;pulse();}}CT.flash=Math.max(0,CT.flash-dt);
  const c=$('c4017'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  dip(ctx,80,30,['Q5','Q1','Q0','Q2','Q6','Q7','Q3','VSS','Q8','Q4','Q9','CO','EN','CLK','RST','VDD'],'CD4017',[14,15],12);
  arrowText(ctx,'14 = clock · 15 = reset',115,185,PAL.yellow,11);
  const N=+$('ctN').value;
  for(let i=0;i<10;i++){const x=260+i*52,y=110,on=i===CT.q,used=i<N;
    if(on){const g=ctx.createRadialGradient(x,y,2,x,y,34);g.addColorStop(0,'rgba(239,68,68,1)');g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill();}
    ctx.fillStyle=on?PAL.bad:used?'#3f1d1d':PAL.raised;ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();ctx.strokeStyle=used?'#7f1d1d':PAL.slateDark;ctx.lineWidth=1.5;ctx.stroke();
    arrowText(ctx,'Q'+i,x,y+34,used?PAL.muted:PAL.slate,12);}
  if(N<10){const x=260+N*52;ctx.strokeStyle=PAL.yellow;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,150);ctx.lineTo(x,175);ctx.lineTo(260-30,175);ctx.lineTo(230,60);ctx.stroke();arrowText(ctx,'Q'+N+' wired to RESET → counts 0…'+(N-1),x+10,195,PAL.yellow,12,'left');}
  ctx.fillStyle=CT.flash>0?PAL.yellow:PAL.slateDark;ctx.fillRect(260,40,60,20);arrowText(ctx,'CLOCK',290,54,CT.flash>0?PAL.canvas:PAL.muted,11);
  arrowText(ctx,'count = '+CT.q,500,55,PAL.ink,15);
  arrowText(ctx,f>0?(f.toFixed(1)+' pulses per second'):'clock stopped: use "One pulse"',500,235,PAL.muted,12);}
loop((dt,now)=>{draw4017(dt);});
})();

// ===== 4017 pin by pin: six small circuits (one per step), simulated, with a live schematic and a chart =====
(function(){
const c=$('c4017s');if(!c)return;const ctx=c.getContext('2d');
const VCC=9,H=0.001,SPAN=6,HI=5.5,LO=3.5,ROUT=400;   // Schmitt thresholds of the CLK input; a CMOS output ≈ 9 V behind ~400 Ω
const QPIN=[3,2,4,7,10,1,5,6,9,11];                    // output Qn is on pin QPIN[n]
const S={step:0,cnt:0,t:0,acc:0,hist:[],cur:null,off:0,btn:false,contact:false,bq:[],v14:0,clkHi:false,rst:false,inh:false,cap:false,f:2,N:10,presses:0,moves:0,pk:0,spikes:0,paused:false,spd:1};
function reset(){S.cnt=S.step===0?Math.floor(Math.random()*10):0;S.hist=[];S.cur=null;S.off=0;S.btn=S.contact=false;S.bq=[];S.v14=0;S.clkHi=false;S.presses=S.moves=S.spikes=0;S.pk=0;}
function show(){document.querySelectorAll('#s4017b [data-steps]').forEach(el=>{if(el.dataset.disp===undefined)el.dataset.disp=el.style.display;
    el.style.display=el.dataset.steps.split(' ').includes(''+S.step)?el.dataset.disp:'none';});
  document.querySelectorAll('#s4017b .q4step').forEach(el=>{el.style.display=+el.dataset.step===S.step?'':'none';});}
// a real button bounces: the contact opens and closes a few times during the first milliseconds
function bounce(on){S.contact=on;S.bq=[];let t=S.t;const n=on?1+Math.floor(Math.random()*2):Math.floor(Math.random()*2);   // press: 1-2 bounces, release: 0-1 → 2 to 4 rising edges per press
  for(let i=0;i<n;i++){t+=0.001+Math.random()*0.002;S.bq.push([t,!on]);t+=0.001+Math.random()*0.002;S.bq.push([t,on]);}}
choices('q4Steps',['0 · Power + outputs','1 · Pin 14 CLK','2 · Pin 15 RST','3 · Pin 13 INH','4 · Pin 12 CO','5 · Count to N'],0,i=>{S.step=i;reset();show();if(S.paused)pause(false);});
choices('q4Cap',['button alone','button + 1 µF'],0,i=>{S.cap=!!i;S.presses=S.moves=0;});
const FS=[1,2,5];choices('q4F',FS.map(f=>f+' Hz'),1,i=>{S.f=FS[i];});
choices('q4N',['2','3','4','5','6','7','8','9','10'],8,i=>{S.N=i+2;S.cnt=0;S.spikes=0;});
hold('q4Clk',on=>{if(on===S.btn)return;S.btn=on;if(on)S.presses++;bounce(on);});
hold('q4Rst',on=>{S.rst=on;});hold('q4Inh',on=>{S.inh=on;});
$('q4Pow').onclick=()=>{S.off=0.4;};
function pause(on){S.paused=on;$('q4Pause').textContent=on?'▶ Resume':'⏸ Pause';}
$('q4Pause').onclick=()=>pause(!S.paused);
const SPD=[[1,'1×'],[0.5,'½×'],[0.25,'¼×'],[0.1,'⅒×']];
choices('q4Spd',SPD.map(x=>x[1]),0,i=>{S.spd=SPD[i][0];});

// one simulation step of h seconds: returns every voltage and current of interest
function sim(h){const st=S.step;
  let vdd=VCC;if(S.off>0){S.off-=h;vdd=0;if(S.off<=0)S.cnt=Math.floor(Math.random()*10);}   // power back: the count starts anywhere
  while(S.bq.length&&S.bq[0][0]<=S.t){S.contact=S.bq.shift()[1];}
  // pin 14: grounded / button (+ optional 1 µF) / the 555 square wave
  if(st===0)S.v14=0;
  else if(st<=2){const cap=st===2||S.cap;if(S.contact)S.v14=vdd;else S.v14=cap?S.v14*Math.exp(-h/0.01):0;}
  else S.v14=vdd&&((S.t*S.f)%1)>=0.5?vdd:0;
  const v13=st===3&&S.inh?vdd:0;let v15=st===2&&S.rst?vdd:0,spike=false;
  let rise=false;if(!S.clkHi&&S.v14>HI){S.clkHi=true;rise=true;}else if(S.clkHi&&S.v14<LO)S.clkHi=false;
  if(vdd){if(v15>4.5)S.cnt=0;
    else if(rise&&v13<4.5){S.cnt=(S.cnt+1)%10;S.moves++;
      if(st===5&&S.N<10&&S.cnt===S.N){spike=true;S.spikes++;v15=vdd;S.cnt=0;}}}   // QN high → RST high → back to 0 at once
  const iq=vdd?(vdd-2)/(ROUT+470)*1000:0,vq=vdd?vdd-iq/1000*ROUT:0;
  const coH=vdd&&S.cnt<5,ico=st===4&&coH?(vdd-2)/(ROUT+1000)*1000:0,vco=coH?vdd-ico/1000*ROUT:0;
  return {t:S.t,vdd,v14:S.v14,v13,v15,spike,cnt:S.cnt,vq,iq,vco,ico,lit:vdd?S.cnt:-1};}

// ----- drawing helpers
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C0=hx(PAL.slate),C1=hx(PAL.bad);
const vcol=v=>{const k=Math.max(0,Math.min(1,v/VCC));return 'rgb('+C0.map((a,i)=>Math.round(a+(C1[i]-a)*k)).join(',')+')';};
const plus=(x,y)=>{W(ctx,[[x-9,y],[x+9,y]],PAL.redSoft,3);txt(ctx,'+9 V',x,y-6,PAL.redSoft,11);};
const plusR=(x,y)=>txt(ctx,'+9 V',x,y+4,PAL.redSoft,11,'left');
const fmt=(v,u)=>u==='#'?'Q'+Math.round(v):u==='mA'?(+v.toFixed(1))+' mA':(+v.toFixed(1))+' V';
const nd=(x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();};
const FOCUS={0:[16,8,3,2,4,7,10,1,5,6,9,11],1:[14],2:[15],3:[13],4:[12],5:[15]};
// the pins where they really are on the chip (seen from above, notch at the top): 1-8 down the left, 16-9 down the right
const PY={},NM={1:'Q5',2:'Q1',3:'Q0',4:'Q2',5:'Q6',6:'Q7',7:'Q3',8:'VSS',9:'Q8',10:'Q4',11:'Q9',12:'CO',13:'INH',14:'CLK',15:'RST',16:'VDD'};
for(let i=0;i<8;i++){PY[i+1]=60+i*40;PY[16-i]=60+i*40;}
const SC=0.75;
function pt(k,ax,ay,bx,by,o={}){const mx=(ax+bx)/2,my=(ay+by)/2,{label,left,lc,...r}=o;
  ctx.save();ctx.translate(mx,my);ctx.scale(SC,SC);part(ctx,k,(ax-mx)/SC,(ay-my)/SC,(bx-mx)/SC,(by-my)/SC,r);ctx.restore();
  if(label){if(Math.abs(bx-ax)>Math.abs(by-ay))txt(ctx,label,mx,my-14,lc||PAL.ink,10);else txt(ctx,label,mx+(left?-14:14),my+4,lc||PAL.ink,10,left?'right':'left');}}
const gnd=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(SC,SC);gndSym(ctx,0,0);ctx.restore();};
const tied=(p)=>{const y=PY[p];W(ctx,[[320,y],[332,y],[332,y+8]],vcol(0));gnd(332,y+8);};

function drawSchem(s){const st=S.step,f=st===5&&S.N<10?[15,QPIN[S.N]]:FOCUS[st],fc=p=>f.includes(p)&&st>0?PAL.yellow:PAL.muted;
  // the chip: body, notch, pin-1 dot, 16 legs
  ctx.fillStyle=PAL.chip;ctx.fillRect(180,40,120,320);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(180,40,120,320);
  ctx.fillStyle=BG;ctx.beginPath();ctx.arc(240,40,10,0,Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle=PAL.muted;ctx.beginPath();ctx.arc(191,54,3,0,7);ctx.fill();
  txt(ctx,'CD4017',240,124,PAL.ink,13);
  txt(ctx,'count',240,166,PAL.muted,10);txt(ctx,s.vdd?''+s.cnt:'–',240,192,s.vdd?PAL.good:PAL.muted2,22);
  const state=!s.vdd?'no power':s.v15>4.5?'RESET':s.v13>4.5?'FROZEN':'';if(state)txt(ctx,state,240,244,PAL.amber,11);
  if(st===4)txt(ctx,'carry '+(s.vco>4.5?'HIGH':'low'),240,322,s.vco>4.5?PAL.good:PAL.muted2,10);
  for(let p=1;p<=16;p++){const y=PY[p],L=p<=8,on=f.includes(p)&&st>0;
    W(ctx,L?[[160,y],[180,y]]:[[300,y],[320,y]],on?PAL.yellow:WIRE,on?4:3);
    txt(ctx,L?p+' '+NM[p]:NM[p]+' '+p,L?185:295,y+4,fc(p),10,L?'left':'right');}
  // pins 16 and 8: the supply, with the 100 nF beside pin 16
  W(ctx,[[320,60],[340,60],[340,44]],vcol(s.vdd));plus(340,44);
  W(ctx,[[340,60],[440,60]],vcol(s.vdd));nd(340,60);pt('cap',440,60,440,84,{col:vcol(s.vdd)});txt(ctx,'100 nF',452,76,PAL.ink,10,'left');gnd(440,86);
  W(ctx,[[160,340],[140,340],[140,350]],vcol(0));gnd(140,350);
  // the 10 outputs: an LED each, cathodes on one 470 Ω per side
  const outV=n=>s.lit===n?s.vq:0;
  for(let n=0;n<10;n++){const p=QPIN[n],y=PY[p],v=outV(n),g=s.lit===n?1:0,unused=st===5&&n>=S.N;
    if(p<=8){W(ctx,[[160,y],[150,y]],vcol(v));pt('led',150,y,108,y,{glow:g,col:vcol(v)});W(ctx,[[108,y],[90,y]],vcol(0));nd(90,y);txt(ctx,'Q'+n,129,y-11,unused?PAL.slateDark:g?PAL.yellow:PAL.muted2,9);}
    else{W(ctx,[[320,y],[330,y]],vcol(v));pt('led',330,y,372,y,{glow:g,col:vcol(v)});W(ctx,[[372,y],[390,y]],vcol(0));nd(390,y);txt(ctx,'Q'+n,351,y-11,unused?PAL.slateDark:g?PAL.yellow:PAL.muted2,9);}}
  W(ctx,[[90,60],[90,300]],vcol(0));pt('res',90,300,90,362,{label:'470 Ω',left:true,col:vcol(0)});gnd(90,364);
  W(ctx,[[390,260],[390,340]],vcol(0));pt('res',390,340,390,398,{label:'470 Ω',col:vcol(0)});gnd(390,400);
  // pin 15 (RST)
  if(st===2){W(ctx,[[320,100],[350,100]],vcol(s.v15));nd(350,100);
    pt('switch',350,100,350,60,{closed:S.rst,label:'RESET',lc:S.rst?PAL.yellow:PAL.ink});nd(350,60);
    pt('res',350,100,405,100,{col:vcol(s.v15)});txt(ctx,'10 kΩ',378,118,PAL.ink,10);W(ctx,[[405,100],[415,100],[415,108]],vcol(0));gnd(415,108);}
  else if(st===5&&S.N<10){const p=QPIN[S.N];W(ctx,[[320,100],[338,100]],vcol(s.v15));
    txt(ctx,'wired to Q'+S.N+' (pin '+p+')',342,104,PAL.yellow,11,'left');
    if(p<=8)txt(ctx,'wired to RST (pin 15)',158,PY[p]+15,PAL.yellow,10,'right');else txt(ctx,'wired to RST (pin 15)',400,PY[p]+4,PAL.yellow,10,'left');}
  else tied(15);
  // pin 14 (CLK)
  if(st===0)tied(14);
  else if(st<=2){const cap=st===2||S.cap;W(ctx,[[320,140],[395,140]],vcol(s.v14));nd(360,140);
    pt('res',360,140,360,175,{label:'10 kΩ',left:true,col:vcol(s.v14)});gnd(360,177);
    if(cap){nd(395,140);pt('cap',395,140,395,172,{col:vcol(s.v14)});txt(ctx,'1 µF',404,166,PAL.ink,10,'left');gnd(395,174);}
    pt('switch',395,140,455,140,{closed:S.contact,col:vcol(s.v14)});txt(ctx,'STEP',425,124,S.btn?PAL.yellow:PAL.ink,10);plusR(459,140);}
  else{W(ctx,[[320,140],[400,140]],vcol(s.v14));ctx.fillStyle=PAL.raised;ctx.fillRect(400,126,86,28);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(400,126,86,28);
    txt(ctx,'555 blinker',443,138,PAL.ink,10);txt(ctx,'pin 3 · '+S.f+' Hz',443,150,PAL.muted,9);}
  // pin 13 (INH)
  if(st===3){W(ctx,[[320,180],[360,180]],vcol(s.v13));nd(360,180);
    pt('res',360,180,360,212,{label:'10 kΩ',left:true,col:vcol(s.v13)});gnd(360,214);
    pt('switch',360,180,430,180,{closed:S.inh,col:vcol(s.v13)});txt(ctx,'FREEZE',395,200,S.inh?PAL.yellow:PAL.ink,10);plusR(434,180);}
  else tied(13);
  // pin 12 (CO)
  if(st===4){W(ctx,[[320,220],[325,220]],vcol(s.vco));pt('res',325,220,375,220,{label:'1 kΩ',col:vcol(s.vco)});
    pt('led',375,220,425,220,{glow:s.vco>4.5?1:0,col:vcol(s.vco),rgb:'34,197,94'});W(ctx,[[425,220],[445,220],[445,230]],vcol(0));gnd(445,230);txt(ctx,'CO LED',400,244,PAL.ink,10);}
  else if(st!==3)txt(ctx,'not connected',326,224,PAL.muted2,9,'left');
  // live voltages on the legs
  const vv={8:0,16:s.vdd,12:s.vco,13:s.v13,14:s.v14,15:s.v15};QPIN.forEach((p,n)=>vv[p]=outV(n));
  for(let p=1;p<=16;p++){const L=p<=8;txt(ctx,fmt(vv[p],'V'),L?170:310,PY[p]-6,f.includes(p)&&st>0?PAL.yellow:PAL.muted2,8);}}

function status(s){const st=S.step,y1=436,y2=456;let a='',b='',col=PAL.ink;
  if(!s.vdd){a='Power off: all outputs at 0 V, everything dark.';b='When power comes back, the count starts at a random number.';col=PAL.muted;}
  else if(st===0){a='Q'+s.cnt+' lit (pin '+QPIN[s.cnt]+'): '+s.iq.toFixed(1)+' mA through the LED and the 470 Ω';col=PAL.good;
    b='No clock yet: nothing moves. Press 🔌 a few times: the start is random.';}
  else if(st===1){const ok=S.presses===S.moves;a='You pressed '+S.presses+' time'+(S.presses===1?'':'s')+' → the counter moved '+S.moves+' step'+(S.moves===1?'':'s');col=ok?PAL.good:PAL.bad;
    b=S.cap?'With the 1 µF the bounces are smoothed out: one press = one step.':'Button alone: the contacts bounce, one press can count 2, 3, 4 steps.';}
  else if(st===2){a=s.v15>4.5?'RESET held: back to Q0, the STEP button is ignored':'Q'+s.cnt+' lit';col=s.v15>4.5?PAL.amber:PAL.good;b='STEP moves on by one, RESET jumps straight back to Q0.';}
  else if(st===3){a=s.v13>4.5?'FROZEN: the clock still ticks, the count does not move':'Counting: one step per rising edge of the clock';col=s.v13>4.5?PAL.amber:PAL.good;
    b='Release FREEZE: it carries on from Q'+s.cnt+', not from Q0.';}
  else if(st===4){a='CO '+(s.vco>4.5?'high (count 0–4)':'low (count 5–9)')+': '+(S.f/10)+' Hz, 10 times slower than the '+S.f+' Hz clock';col=PAL.yellow;
    b='Its rising edge (9 → 0) can clock a second 4017: units then tens.';}
  else{col=PAL.yellow;if(S.N<10){a='Counts Q0 … Q'+(S.N-1)+': Q'+S.N+' is wired to RESET ('+S.spikes+' resets so far)';b='Q'+S.N+' is high for about 0.0000002 s each time: its LED never lights.';}
    else{a='Counts Q0 … Q9: pin 15 is tied to ground';b='Pick 2 to 9 to wire that output to pin 15.';}}
  txt(ctx,a,10,y1,col,13,'left');txt(ctx,b,10,y2,PAL.muted,12,'left');}

function chart(lanes){const x0=500,x1=792,top=10,bot=440,n=lanes.length,gap=10,lh=(bot-top-gap*(n-1))/n,X=t=>x1-(S.t-t)/SPAN*(x1-x0),s=S.cur;
  lanes.forEach((L,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(L.lo,Math.min(L.hi,v))-L.lo)/(L.hi-L.lo)*(yb-yt);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    txt(ctx,L.lab+(s?': '+fmt(L.get(s),L.u):''),x0+5,y0+13,L.col,11,'left');
    [L.lo,L.hi].forEach(v=>txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.strokeStyle=PAL.amber;
    (L.refs||[]).forEach(([v,lab])=>{ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();txt(ctx,lab,x1-4,Y(v)-3,PAL.amber,9,'right');txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.amber,9,'right');});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=L.col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    S.hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(L.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();ctx.restore();});
  txt(ctx,'← '+SPAN+' s ago',x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}

const V=(lab,col,get,refs)=>({lab,col,get,lo:0,hi:VCC,u:'V',refs});
function lanes(){const st=S.step,cnt={lab:'count (lit output)',col:PAL.good,get:h=>h.cnt,lo:0,hi:9,u:'#'};
  const clk=V('pin 14 (CLK)',PAL.cyan,h=>h.v14,st<=2?[[HI,'counts when rising above'],[LO,'re-armed below']]:null);
  if(st===0)return [V('pin 16 (VDD)',PAL.redSoft,h=>h.vdd),V('the lit output',PAL.orange,h=>h.vq),{lab:'current through the 470 Ω',col:PAL.pink,get:h=>h.iq,lo:0,hi:10,u:'mA'},cnt];
  if(st===1)return [clk,cnt];
  if(st===2)return [clk,V('pin 15 (RST)',PAL.orange,h=>h.v15,[[4.5,'reset above']]),cnt];
  if(st===3)return [clk,V('pin 13 (INH)',PAL.violet,h=>h.v13,[[4.5,'frozen above']]),cnt];
  if(st===4)return [clk,cnt,V('pin 12 (CO)',PAL.yellow,h=>h.vco)];
  return [clk,cnt,V('pin 15 (RST) = Q'+(S.N<10?S.N:'–'),PAL.orange,h=>h.v15)];}

loop(dt=>{if(!vis(c))return;
  if(!S.paused){S.acc+=dt*S.spd;while(S.acc>=H){S.acc-=H;S.t+=H;S.cur=sim(H);if(S.cur.spike)S.pk=S.t+0.06;
    if(Math.round(S.t/H)%5===0)S.hist.push({...S.cur,v15:S.t<S.pk?VCC:S.cur.v15});}}   // the reset spike lasts ~0.2 µs: drawn 60 ms wide so it shows on the chart
  while(S.hist.length&&S.hist[0].t<S.t-SPAN)S.hist.shift();
  if(!S.cur)S.cur=sim(0);
  ctx.clearRect(0,0,c.width,c.height);drawSchem(S.cur);status(S.cur);chart(lanes());
  if(S.paused)txt(ctx,'⏸ PAUSED: read the values, then Resume',10,22,PAL.amber,12,'left');
  else if(S.spd<1)txt(ctx,'🐢 slow motion: '+SPD.find(x=>x[0]===S.spd)[1]+' speed (the chart shows real circuit time)',10,22,PAL.amber,12,'left');});
})();
