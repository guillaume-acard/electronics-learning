// ===== 555: data (pinout, inside, minimal circuit, hero art) + its demo =====
CHIP('555',{
pinout:{pkg:'dip',title:'NE555 (DIP-8)',pins:[
 [1,'GND','gnd','Ground (0 V). The return path for everything.','To the − rail.'],
 [2,'TRIG','in','Trigger: when its voltage drops below ⅓ of the supply, the output switches ON and the capacitor starts filling again.','Astable (blinker): joined to pin 6 and the timing capacitor. One-shot: to a push button with a pull-up.'],
 [3,'OUT','out','The output: high (≈ supply) or low (0 V). Can push or pull up to ~200 mA.','To an LED via a resistor, a buzzer, a transistor base resistor, or the clock of a CD4017.'],
 [4,'RESET','ctl','Low = everything stops and the output is forced OFF. High = runs normally.','Tie to + if unused. In the dice: the push button (high = roll) with a 10 kΩ pull-down.'],
 [5,'CTRL','ctl','Control voltage: direct access to the ⅔ point of the internal divider. Changing it shifts the timing.','Usually a 10 nF capacitor to ground to keep it steady (stops jitter).'],
 [6,'THR','in','Threshold: when its voltage rises above ⅔ of the supply, the output switches OFF and the discharge opens.','Joined to pin 2 and the timing capacitor.'],
 [7,'DIS','out','Discharge: an internal transistor that shorts to ground while the output is OFF, draining the capacitor.','Between R1 and R2 (R2 goes on to the capacitor).'],
 [8,'VCC','pwr','Supply, 4.5–16 V.','To the + rail, with a 100 nF capacitor to ground right beside it.']]},
inside:({ln,tx,bx,dot,tp,cmp,res,gnd,arrow})=>{let s='';
  s+=ln('40,30 90,30 90,50',8)+res(90,50,100,'5 kΩ')+ln('90,100 90,120')+res(90,120,170,'5 kΩ')+ln('90,170 90,205')+res(90,205,255,'5 kΩ')+ln('90,255 90,295 40,295',1);
  s+=ln('40,110 90,110',5)+dot(90,110)+ln('90,110 200,110')+tx(130,104,'⅔ supply',{s:11,c:PAL.yellow});
  s+=dot(90,188)+ln('90,188 200,188')+tx(130,182,'⅓ supply',{s:11,c:PAL.yellow});
  s+=ln('160,30 160,74 200,74',6)+ln('160,300 160,224 200,224',2);
  s+=cmp(200,92,'"⅔ watcher"')+cmp(200,206,'"⅓ watcher"');
  s+=arrow(270,92,300)+arrow(270,206,300)+bx(300,62,90,170,'Flip-flop\n(1-bit memory)\n\nR: off\nS: on');
  s+=ln('345,30 345,62',4);
  s+=arrow(390,100,430)+bx(430,82,70,36,'Output\nstage')+ln('500,100 530,100',3);
  s+=ln('390,196 418,196');s+=`<path d="M418 182v28M418 190l22 -14v-12M418 202l22 14v16" stroke="${PAL.ink2}" stroke-width="2" fill="none"/>`+ln('440,164 440,160 530,160',7)+gnd(440,232)+tx(440,262,'(pin 1)',{s:10,c:PAL.muted2});
  s+=tx(450,212,'discharge',{s:11,c:PAL.muted,a:'start'})+tx(450,226,'transistor',{s:11,c:PAL.muted,a:'start'});
  return {vb:'-50 0 660 320',s:s+tp(40,30,8,'t')+tp(40,295,1,'b')+tp(40,110,5,'l')+tp(160,30,6,'t')+tp(160,300,2,'b')+tp(345,30,4,'t')+tp(530,100,3,'r')+tp(530,160,7,'r')};},
minimal:{title:'NE555 blinker (9 V)',sub:'LED blinks ~1.5 times per second',rows:[
 [1,[[[],'GND']],'Ground: the − of the battery.'],
 [2,[[['C:10 µF+'],'GND'],[[],'P6']],'Trigger: joined to pin 6 and to the timing capacitor. When the capacitor drops to ⅓, the output turns on.'],
 [3,[[['R:470 Ω','LED:r'],'GND']],'Output: drives the LED through its resistor.'],
 [4,[[[],'V9']],'Reset: tied to + so the timer always runs (low = stop).'],
 [5,[[['C:10 nF'],'GND']],'Control: a small capacitor to ground keeps the ⅔ point steady.'],
 [6,[[['R:47 kΩ'],'P7'],[[],'P2']],'Threshold: joined to pin 2. R2 goes from here to pin 7. At ⅔ the output turns off.'],
 [7,[[['R:1 kΩ'],'V9']],'Discharge: sits between R1 (to +) and R2 (to pin 6). Drains the capacitor through R2.'],
 [8,[[[],'V9'],[['C:100 nF'],'GND']],'Supply + (4.5–16 V), with a 100 nF decoupling capacitor right beside it.']]},
art:dipArt('NE555',8,'Timer',PAL.violet)});

(function(){
// ===== 3. 555 =====
const CAPS=[[100e-6,'100 µF'],[10e-6,'10 µF'],[1e-6,'1 µF'],[100e-9,'100 nF'],[10e-9,'10 nF']];
const T5={c:1,t:0,osc:null,ctxA:null};
choices('tCch',CAPS.map(c=>c[1]),1,i=>{T5.c=i;updSnd();});
const kR=v=>Math.pow(10,+v)*1000;
function p555(){const R1=kR($('tR1').value),R2=kR($('tR2').value),C=CAPS[T5.c][0];const th=0.693*(R1+R2)*C,tl=0.693*R2*C;return{R1,R2,C,th,tl,T:th+tl,f:1/(th+tl)};}
function updSnd(){if(T5.osc){const f=p555().f;T5.osc.frequency.value=Math.min(8000,Math.max(20,f));}}
['tR1','tR2'].forEach(id=>$(id).addEventListener('input',updSnd));
$('tSnd').onclick=()=>{try{if(T5.osc){T5.osc.stop();T5.osc=null;$('tSnd').textContent='🔊 Listen';return;}
  T5.ctxA=T5.ctxA||new (window.AudioContext||window.webkitAudioContext)();const o=T5.ctxA.createOscillator(),g=T5.ctxA.createGain();o.type='square';g.gain.value=0.05;o.connect(g);g.connect(T5.ctxA.destination);o.start();T5.osc=o;updSnd();$('tSnd').textContent='🔇 Stop';}catch(e){$('tSnd').textContent='sound unavailable';}};
const fmtK=r=>r>=1e6?(r/1e6).toFixed(1)+' MΩ':r>=1000?(r/1000).toFixed(r<10000?1:0)+' kΩ':r.toFixed(0)+' Ω';
const fmtF=f=>f>=1000?(f/1000).toFixed(2)+' kHz':f>=10?f.toFixed(0)+' Hz':f.toFixed(2)+' Hz';
function draw555(dt){T5.t+=dt;const P=p555(),c=$('c555'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  dip(ctx,60,40,['GND','TRIG','OUT','RESET','CTRL','THR','DIS','VCC'],'NE555',[2,3,6,7,8]);
  const slow=P.f<8,win=slow?4:3*P.T,t0=slow?T5.t-win:0;
  const vc=t=>{const ph=((t%P.T)+P.T)%P.T;return ph<P.th?1-(2/3)*Math.exp(-ph/((P.R1+P.R2)*P.C)):(2/3)*Math.exp(-(ph-P.th)/(P.R2*P.C));};
  const out=t=>{const ph=((t%P.T)+P.T)%P.T;return ph<P.th;};
  const gx=330,gw=450,X=t=>gx+(t-t0)/win*gw;
  [[30,90,'capacitor',k=>vc(k),PAL.blue],[150,60,'output (pin 3)',k=>out(k)?1:0,PAL.good]].forEach(([gy,gh,l,fn,col])=>{ctx.fillStyle=PAL.raised;ctx.fillRect(gx,gy,gw,gh);arrowText(ctx,l,gx-6,gy+gh/2+4,PAL.muted,11,'right');
    if(l==='capacitor'){[1/3,2/3].forEach(v=>{const yy=gy+gh-v*gh;ctx.strokeStyle=PAL.amber;ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx,yy);ctx.lineTo(gx+gw,yy);ctx.stroke();ctx.setLineDash([]);arrowText(ctx,v<0.5?'⅓':'⅔',gx+gw+4,yy+4,PAL.amber,11,'left');});}
    ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();for(let px=0;px<=gw;px++){const t=t0+px/gw*win,v=fn(t),yy=gy+gh-4-v*(gh-8);px?ctx.lineTo(gx+px,yy):ctx.moveTo(gx+px,yy);}ctx.stroke();});
  const on=slow?out(T5.t):true,b=slow?(on?1:0):P.th/P.T;
  const lx=250,ly=120;if(b>0.02){const g=ctx.createRadialGradient(lx,ly,2,lx,ly,40);g.addColorStop(0,`rgba(239,68,68,${b})`);g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(lx,ly,40,0,7);ctx.fill();}
  ctx.fillStyle=`rgba(239,68,68,${0.25+0.75*b})`;ctx.beginPath();ctx.arc(lx,ly,12,0,7);ctx.fill();arrowText(ctx,'LED',lx,ly+30,PAL.muted,11);
  arrowText(ctx,'R1 '+fmtK(P.R1)+' · R2 '+fmtK(P.R2)+' · C '+CAPS[T5.c][1],gx,240,PAL.ink,13,'left');
  arrowText(ctx,'→ '+fmtF(P.f)+'   (on '+Math.round(P.th/P.T*100)+'% of the time)',gx,262,PAL.yellow,15,'left');
  arrowText(ctx,slow?'slow enough to see it blink':P.f<25?'blinking fast':P.f<20000?'too fast to see: it\'s a tone! Press Listen':'ultrasonic',gx,284,PAL.muted,12,'left');}
loop((dt,now)=>{draw555(dt);});
})();

// ===== 555 pin by pin: seven small circuits (one per step), simulated, with a live schematic and a chart =====
(function(){
const c=$('c555s');if(!c)return;const ctx=c.getContext('2d');
const VCC=9,C=10e-6,H=0.001,SPAN=6;
const S={step:0,on:false,off:false,rst:false,Q:false,vc:0,t:0,acc:0,hist:[],cur:null,burnt:false,n5:0,edges:[],onAt:null,lastOn:null,R:100e3,R1:1e3,R2:47e3,p5:0};
const RS=[[47e3,'47 kΩ'],[100e3,'100 kΩ'],[220e3,'220 kΩ'],[470e3,'470 kΩ']];
const R1S=[[0,'0 (a wire)'],[1e3,'1 kΩ'],[10e3,'10 kΩ'],[47e3,'47 kΩ']];
const R2S=[[10e3,'10 kΩ'],[47e3,'47 kΩ'],[100e3,'100 kΩ']];
const P5S=['10 nF to ground','nothing','a pot'];
function reset(){S.Q=false;S.vc=0;S.hist=[];S.cur=null;S.burnt=false;S.n5=0;S.edges=[];S.onAt=null;S.lastOn=null;}
function show(){document.querySelectorAll('#s555b [data-steps]').forEach(el=>{if(el.dataset.disp===undefined)el.dataset.disp=el.style.display;
    el.style.display=el.dataset.steps.split(' ').includes(''+S.step)?el.dataset.disp:'none';});
  document.querySelectorAll('#s555b .s5step').forEach(el=>{el.style.display=+el.dataset.step===S.step?'':'none';});}
choices('s5R',RS.map(r=>r[1]),1,i=>{S.R=RS[i][0];});
choices('s5R1',R1S.map(r=>r[1]),1,i=>{S.R1=R1S[i][0];reset();});
choices('s5R2',R2S.map(r=>r[1]),1,i=>{S.R2=R2S[i][0];});
choices('s5P5',P5S,0,i=>{S.p5=i;});
choices('s5Steps',['0 · Pins 1, 8, 4, 3','1 · Pin 2','2 · Pin 6','3 · Pin 7','4 · One-shot','5 · Blinker','6 · Pin 5'],0,i=>{S.step=i;reset();show();if(S.paused)pause(false);});
hold('s5On',on=>{S.on=on;});hold('s5Rst',on=>{S.rst=on;});hold('s5Off',on=>{S.off=on;});
$('s5Pow').onclick=reset;
function pause(on){S.paused=on;$('s5Pause').textContent=on?'▶ Resume':'⏸ Pause';}
$('s5Pause').onclick=()=>pause(!S.paused);
const SPD=[[1,'1×'],[0.5,'½×'],[0.25,'¼×'],[0.1,'⅒×']];S.spd=1;
choices('s5Spd',SPD.map(x=>x[1]),0,i=>{S.spd=SPD[i][0];});

// one simulation step of h seconds: returns every voltage and current of interest
function sim(h){const st=S.step,R1=st===6?1e3:S.R1,R2=st===6?47e3:S.R2;
  let v5=VCC*2/3;
  if(st===6){if(S.p5===1){S.n5=S.n5*0.995+(Math.random()-0.5)*0.08;v5+=S.n5;}else if(S.p5===2)v5=+$('s5V5').value;}
  const hi=v5,lo=v5/2,vc=S.vc;
  const v2=st===0?0:st<=4?(S.on?0:VCC):vc, v6=st<=1?0:st<=3?(S.off?VCC:0):vc, v4=st===0?(S.rst?0:VCC-10e3*0.1e-3):VCC;   // pin 4 itself draws ~0.1 mA (NE555 datasheet): 1 V lost in the 10 kΩ
  const was=S.Q;if(v4<0.7)S.Q=false;else if(v2<lo)S.Q=true;else if(v6>hi)S.Q=false;   // pin 4 low stops all; then pin 2 (ON) wins over pin 6 (OFF)
  if(S.Q!==was){if(S.Q){S.edges.push(S.t);if(S.edges.length>3)S.edges.shift();S.onAt=S.t;}else if(S.onAt!==null)S.lastOn=S.t-S.onAt;
    if(st===6&&S.p5===1)S.n5+=(Math.random()<0.5?-1:1)*0.8;}           // supply dip when the output switches
  const dis=!S.Q;let ic=0,i7=0,v7=0;                                  // dis: the drain transistor on pin 7 conducts
  if(st===3){i7=dis?(VCC-2-0.1)/1000:0;v7=dis?0.1:VCC-2;}
  else if(st===4){if(dis){ic=-S.vc/20;S.vc*=Math.exp(-h/(20*C));}else{ic=(VCC-S.vc)/S.R;S.vc+=ic/C*h;}v7=S.vc;i7=dis?-ic+VCC/S.R:0;}
  else if(st>=5){if(dis){if(R1===0)S.burnt=true;ic=-S.vc/R2;i7=VCC/Math.max(R1,1)+S.vc/R2;v7=0.1;}else{ic=(VCC-S.vc)/(R1+R2);v7=S.vc+ic*R2;}S.vc+=ic/C*h;}
  return {t:S.t,v2,v4,v6,v3:S.Q?VCC-1.7:0.1,i3:S.Q?(VCC-1.7-2)/470*1000:0,v5,v7,vc:S.vc,ic:ic*1e6,i7:i7*1000,dis};}

// ----- drawing helpers
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C0=hx(PAL.slate),C1=hx(PAL.bad);
const vcol=v=>{const k=Math.max(0,Math.min(1,v/VCC));return 'rgb('+C0.map((a,i)=>Math.round(a+(C1[i]-a)*k)).join(',')+')';};
const plus=(x,y,a='center')=>{if(a==='center'){W(ctx,[[x-9,y],[x+9,y]],PAL.redSoft,3);txt(ctx,'+9 V',x,y-6,PAL.redSoft,11);}else txt(ctx,'+9 V',x,y+4,PAL.redSoft,11,'right');};
const fmt=(v,u)=>u==='µA'?Math.round(v)+' µA':u==='mA'?(v>=1000?'> 1 A!':(+v.toFixed(1))+' mA'):(+v.toFixed(1))+' V';
const nd=(x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();};
const FOCUS={0:[1,8,4,3],1:[2],2:[6],3:[7],4:[6,7],5:[2,6,7],6:[5]};
// the pins where they really are on the chip (seen from above, notch at the top): 1-4 down the left, 8-5 up the right
const PY={1:90,2:160,3:230,4:300,8:90,7:160,6:230,5:300},NM={1:'GND',2:'TRIG',3:'OUT',4:'RESET',5:'CTRL',6:'THR',7:'DIS',8:'VCC'};
const plusR=(x,y)=>txt(ctx,'+9 V',x,y+4,PAL.redSoft,11,'left');

// smaller symbols for this schematic: the body is scaled down, the leads still reach the given points
const SC=0.75;
function pt(k,ax,ay,bx,by,o={}){const mx=(ax+bx)/2,my=(ay+by)/2,{label,left,lc,...r}=o;
  ctx.save();ctx.translate(mx,my);ctx.scale(SC,SC);part(ctx,k,(ax-mx)/SC,(ay-my)/SC,(bx-mx)/SC,(by-my)/SC,r);ctx.restore();
  if(label){if(Math.abs(bx-ax)>Math.abs(by-ay))txt(ctx,label,mx,my-18,lc||PAL.ink,11);else txt(ctx,label,mx+(left?-18:18),my+4,lc||PAL.ink,11,left?'right':'left');}}
const gnd=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(SC,SC);gndSym(ctx,0,0);ctx.restore();};

function drawSchem(s){const st=S.step,f=FOCUS[st],fc=p=>f.includes(p)?PAL.yellow:PAL.muted;
  // the chip: body, notch, pin-1 dot, the 8 legs
  ctx.fillStyle=PAL.chip;ctx.fillRect(170,60,100,270);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(170,60,100,270);
  ctx.fillStyle=BG;ctx.beginPath();ctx.arc(220,60,10,0,Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle=PAL.muted;ctx.beginPath();ctx.arc(181,74,3,0,7);ctx.fill();
  txt(ctx,'NE555',220,126,PAL.ink,13);
  txt(ctx,'memory',220,190,PAL.muted,10);txt(ctx,S.Q?'ON':'OFF',220,208,S.Q?PAL.good:PAL.muted2,15);
  txt(ctx,'drain (pin 7)',220,262,PAL.muted,10);txt(ctx,s.dis?'OPEN':'closed',220,278,s.dis?PAL.amber:PAL.muted2,12);
  [1,2,3,4].forEach(p=>{const y=PY[p];W(ctx,[[150,y],[170,y]],f.includes(p)?PAL.yellow:WIRE,f.includes(p)?4:3);txt(ctx,p+' '+NM[p],175,y+4,fc(p),10,'left');});
  [8,7,6,5].forEach(p=>{const y=PY[p];W(ctx,[[270,y],[290,y]],f.includes(p)?PAL.yellow:WIRE,f.includes(p)?4:3);txt(ctx,NM[p]+' '+p,265,y+4,fc(p),10,'right');});
  // pins 1 and 8: the supply
  W(ctx,[[150,90],[140,90],[140,100]],vcol(0));gnd(140,100);
  W(ctx,[[290,90],[310,90],[310,70]],vcol(VCC));plus(310,70);
  W(ctx,[[310,80],[390,80]],vcol(VCC));nd(310,80);pt('cap',390,80,390,106,{col:vcol(VCC)});txt(ctx,'100 nF',390,72,PAL.ink,12);gnd(390,108);   // decoupling, right beside pin 8
  // pin 3: 470 Ω + LED to ground
  W(ctx,[[150,230],[145,230]],vcol(s.v3));pt('res',145,230,95,230,{label:'470 Ω',col:vcol(s.v3)});
  pt('led',95,230,45,230,{glow:S.Q?1:0,col:vcol(s.v3)});W(ctx,[[45,230],[25,230],[25,240]],vcol(0));gnd(25,240);
  // pin 4: +9 V (step 0: a pull-up and a RESET button to ground)
  if(st===0){W(ctx,[[150,300],[110,300]],vcol(s.v4));nd(110,300);pt('res',110,300,50,300,{col:WIRE});txt(ctx,'10 kΩ',80,286,PAL.ink,11);txt(ctx,S.rst?'drop 9 V · 0.9 mA →':'drop 1 V · 0.1 mA →',80,272,PAL.amber,9);if(S.rst)txt(ctx,'1.3 mA ↓',118,356,PAL.amber,9,'left');plus(46,300,'left');
    pt('switch',110,300,110,345,{closed:S.rst,left:true,label:'RESET',lc:S.rst?PAL.yellow:PAL.ink});gnd(110,347);}
  else{W(ctx,[[150,300],[130,300]],vcol(VCC));plus(126,300,'left');}
  // pin 5
  W(ctx,[[290,300],[315,300]],vcol(s.v5));
  if(st<6||S.p5===0){pt('cap',315,300,315,345,{label:'10 nF',col:vcol(s.v5)});gnd(315,348);}
  else if(S.p5===1)txt(ctx,'open: picks up noise',320,304,PAL.amber,10,'left');
  else{pt('pot',315,300,315,345,{label:'pot',col:vcol(s.v5)});gnd(315,348);}
  // pin 2 (left)
  if(st===0){W(ctx,[[150,160],[130,160],[130,170]],vcol(0));gnd(130,170);txt(ctx,'tied to 0 V',126,154,PAL.muted2,10,'right');}
  else if(st<=4){W(ctx,[[150,160],[100,160]],vcol(s.v2));nd(100,160);pt('res',100,160,100,108,{label:'10 kΩ',col:vcol(s.v2)});plus(100,108);
    pt('switch',100,160,45,160,{closed:S.on,label:'ON',lc:S.on?PAL.yellow:PAL.ink});W(ctx,[[45,160],[30,160],[30,170]],vcol(0));gnd(30,170);}
  // pins 6 and 7 (right)
  if(st<=1){W(ctx,[[290,230],[310,230],[310,242]],vcol(0));gnd(310,242);txt(ctx,'tied to 0 V',316,226,PAL.muted2,10,'left');}
  if(st<=2)txt(ctx,'not used yet',296,156,PAL.muted2,10,'left');
  if(st===2||st===3){W(ctx,[[290,230],[340,230]],vcol(s.v6));nd(340,230);pt('switch',340,230,410,230,{closed:S.off,label:'OFF',lc:S.off?PAL.yellow:PAL.ink});plusR(414,230);
    pt('res',340,230,340,272,{label:'10 kΩ',col:vcol(s.v6)});gnd(340,274);}
  if(st===3){W(ctx,[[290,160],[315,160]],vcol(s.v7));pt('led',370,160,315,160,{glow:s.dis?1:0,col:vcol(s.v7)});txt(ctx,'LED 2',342,188,PAL.ink,12);
    pt('res',370,160,425,160,{col:vcol(VCC)});txt(ctx,'1 kΩ',397,188,PAL.ink,12);nd(370,160);txt(ctx,fmt(s.dis?2.1:VCC,'V'),370,150,PAL.muted2,9);plusR(429,160);}
  if(st===4){W(ctx,[[290,160],[330,160],[330,230],[290,230]],vcol(s.vc));nd(330,160);nd(330,230);
    pt('res',330,160,330,112,{label:'R '+fmtOhm(S.R)});W(ctx,[[330,112],[330,80]],vcol(VCC));nd(330,80);
    W(ctx,[[330,230],[380,230]],vcol(s.vc));nd(380,230);pt('cap',380,230,380,275,{label:'10 µF',col:vcol(s.vc)});gnd(380,277);}
  if(st>=5){W(ctx,[[290,160],[330,160]],vcol(s.v7));nd(330,160);
    pt('res',330,160,330,112,{label:'R1 '+fmtOhm(st===6?1e3:S.R1),col:vcol(s.v7)});W(ctx,[[330,112],[330,80]],vcol(VCC));nd(330,80);
    pt('res',330,160,330,230,{label:'R2 '+fmtOhm(st===6?47e3:S.R2),col:vcol(s.vc)});
    W(ctx,[[290,230],[430,230]],vcol(s.vc));nd(330,230);nd(430,230);
    W(ctx,[[150,160],[70,160],[70,40],[430,40],[430,230]],vcol(s.vc));       // the wire from pin 2, across the chip, to pin 6
    txt(ctx,'wire: pin 2 ↔ pin 6',250,34,PAL.muted2,10);
    pt('cap',430,230,430,280,{label:'10 µF',left:true,col:vcol(s.vc)});gnd(430,282);
    // small markers: the drop across R1 and R2 (arrow = current direction), the capacitor node, the long wire
    const mk=(t,x,y,a='left',c=PAL.muted2)=>txt(ctx,t,x,y,c,9,a),d1=VCC-s.v7,d2=s.v7-s.vc;
    mk('drop '+fmt(Math.abs(d1),'V')+(Math.abs(d1)>0.05?' ↓':''),322,139,'right',PAL.amber);
    mk('drop '+fmt(Math.abs(d2),'V')+(Math.abs(d2)>0.05?(d2>0?' ↓':' ↑'):''),322,199,'right',PAL.amber);
    mk('OFF when above '+fmt(s.v5,'V'),336,258,'left',PAL.amber);mk('ON when below '+fmt(s.v5/2,'V'),146,188,'right',PAL.amber);
    mk(fmt(VCC,'V'),336,90);mk(fmt(s.vc,'V'),436,222);mk(fmt(s.vc,'V')+' (same wire)',74,128);
    if(S.burnt)txt(ctx,'💥',300,150,PAL.white,22);}
  // live voltages on the legs
  // the small currents of the input pins (NE555 datasheet, typical): trigger 0.5 µA, threshold 0.03 µA, reset 0.1 mA in when high, 0.4 mA out when low
  const ic=(t,x,y,al)=>txt(ctx,t,x,y,PAL.muted2,8,al);
  if(st>=1)ic('≈ 0.5 µA',168,PY[2]+13,'right');if(st>=2)ic('≈ 0.03 µA',272,PY[6]+13,'left');
  ic(s.v4<0.7?'0.4 mA out':'0.1 mA in',168,PY[4]+13,'right');
  const vv={1:0,2:s.v2,3:s.v3,4:s.v4,5:s.v5,6:s.v6,7:s.v7,8:VCC};
  [1,2,3,4,8,7,6,5].forEach(p=>{if(p===7&&st<=2)return;const left=p<=4;txt(ctx,fmt(vv[p],'V'),left?160:280,PY[p]-6,f.includes(p)?PAL.yellow:PAL.muted2,9);});}

function status(s){const st=S.step,y1=396,y2=416;let a='',b='',col=PAL.ink;
  if(S.burnt){txt(ctx,'💥 R1 = 0: the open drain shorted +9 V to ground.',10,y1,PAL.bad,12,'left');
    txt(ctx,'Far too much current for pin 7: chip dead. Pick another R1.',10,y2,PAL.bad,12,'left');return;}
  if(st===0){a=S.Q?'Running: pin 3 high (7.3 V), LED on':'Pin 4 low: everything stopped, LED off';col=S.Q?PAL.good:PAL.muted;
    b='Pin 2 is tied low, so the chip turns ON as soon as RESET is released.';}
  else if(st<=3){a=S.Q?'Memory ON → LED on (pin 3 high)':'Memory OFF → LED off (pin 3 low)';col=S.Q?PAL.good:PAL.muted;
    b=st===1?(S.Q?'Released? Still ON: nothing presses OFF yet.':'Hold the ON button.'):st===2?'ON (pin 2 < 3 V) and OFF (pin 6 > 6 V) buttons.':(s.dis?'Drain open: LED 2 on pin 7 lights.':'Drain closed: LED 2 is dark.');}
  else if(st===4){a=S.lastOn!==null?'Last pulse: '+S.lastOn.toFixed(2)+' s':S.Q?'Pulse running: the capacitor fills…':'Press ON once (a short tap).';col=S.Q?PAL.good:PAL.ink;
    b='formula: 1.1 × R × C = '+(1.1*S.R*C).toFixed(2)+' s';}
  else{const e=S.edges,T=e.length>=2?e[e.length-1]-e[e.length-2]:0;a=T?'Blinking at '+(1/T).toFixed(2)+' Hz (one blink every '+T.toFixed(2)+' s)':'Starting…';col=PAL.yellow;
    if(st===5){const R1=S.R1,R2=S.R2;b='formula: 1.44 ÷ ((R1 + 2×R2) × C) = '+(1.44/((R1+2*R2)*C)).toFixed(2)+' Hz';}
    else b='marks: ⅔ = '+fmt(s.v5,'V')+', ⅓ = '+fmt(s.v5/2,'V')+(S.p5===1?' (wobbling)':'');}
  txt(ctx,a,10,y1,col,13,'left');txt(ctx,b,10,y2,PAL.muted,12,'left');}

function chart(lanes){const x0=500,x1=792,top=10,bot=400,n=lanes.length,gap=10,lh=(bot-top-gap*(n-1))/n,X=t=>x1-(S.t-t)/SPAN*(x1-x0),s=S.cur;
  lanes.forEach((L,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(L.lo,Math.min(L.hi,v))-L.lo)/(L.hi-L.lo)*(yb-yt);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    txt(ctx,L.lab+(s?': '+fmt(L.get(s),L.u):''),x0+5,y0+13,L.col,11,'left');
    [L.lo,L.hi].forEach(v=>txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    if(L.lo<0){ctx.strokeStyle='rgba(148,163,184,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,Y(0));ctx.lineTo(x1,Y(0));ctx.stroke();txt(ctx,'0',x0-4,Y(0)+3,PAL.muted2,9,'right');}
    ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.strokeStyle=PAL.amber;
    (L.refs||[]).forEach(([v,lab])=>{ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();txt(ctx,lab,x1-4,Y(v)-3,PAL.amber,9,'right');txt(ctx,fmt(v,L.u),x0-4,Y(v)+3,PAL.amber,9,'right');});
    (L.dyn||[]).forEach(g=>{ctx.beginPath();S.hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(g(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=L.col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    S.hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(L.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();ctx.restore();});
  txt(ctx,'← '+SPAN+' s ago',x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}

const V=(lab,col,get,refs,dyn)=>({lab,col,get,lo:0,hi:VCC,u:'V',refs,dyn});
function lanes(){const st=S.step;
  if(st===0)return [V('pin 8 (VCC)',PAL.redSoft,h=>VCC),V('pin 4 (RESET)',PAL.orange,h=>h.v4,[[0.7,'stop below 0.7 V']]),V('pin 3 (OUT)',PAL.good,h=>h.v3),{lab:'current out of pin 3 (into the LED)',col:PAL.pink,get:h=>h.i3,lo:0,hi:15,u:'mA'}];
  const p2=V('pin 2 (TRIG)',PAL.cyan,h=>h.v2,[[3,'⅓: ON below']]),p6=V('pin 6 (THR)',PAL.violet,h=>h.v6,[[6,'⅔: OFF above']]),p3=V('pin 3 (OUT)',PAL.good,h=>h.v3);
  if(st<=2)return [p2,p6,p3];
  if(st===3)return [p2,p6,p3,{lab:'current into pin 7',col:PAL.orange,get:h=>h.i7,lo:0,hi:10,u:'mA'}];
  if(st===4)return [p2,V('capacitor = pins 6 + 7',PAL.blue,h=>h.vc,[[6,'⅔: OFF above']]),p3];
  const cap='pins 2 + 6 = the capacitor';
  if(st===5){const im=Math.ceil(6/S.R2*1e6*1.15/50)*50,i7=S.R1?Math.ceil((VCC/S.R1+6/S.R2)*1000*1.2):10;
    return [V(cap,PAL.blue,h=>h.vc,[[3,'⅓: pin 2 turns ON below'],[6,'⅔: pin 6 turns OFF above']]),p3,{lab:'capacitor current (+ filling, − emptying)',col:PAL.pink,get:h=>h.ic,lo:-im,hi:im,u:'µA'},{lab:'current into pin 7',col:PAL.orange,get:h=>h.i7,lo:0,hi:i7,u:'mA'}];}
  return [V(cap,PAL.blue,h=>h.vc,null,[h=>h.v5,h=>h.v5/2]),V('pin 5 (CTRL) = the ⅔ mark',PAL.yellow,h=>h.v5),p3];}

loop(dt=>{if(!vis(c))return;
  if(!S.burnt&&!S.paused){S.acc+=dt*S.spd;while(S.acc>=H){S.acc-=H;S.t+=H;S.cur=sim(H);if(Math.round(S.t/H)%5===0)S.hist.push(S.cur);if(S.burnt)break;}}
  while(S.hist.length&&S.hist[0].t<S.t-SPAN)S.hist.shift();
  if(!S.cur)S.cur=sim(0);
  ctx.clearRect(0,0,c.width,c.height);drawSchem(S.cur);status(S.cur);chart(lanes());
  if(S.paused)txt(ctx,'⏸ PAUSED: read the values, then Resume',10,22,PAL.amber,12,'left');
  else if(S.spd<1)txt(ctx,'🐢 slow motion: '+SPD.find(x=>x[0]===S.spd)[1]+' speed (the chart shows real circuit time)',10,22,PAL.amber,12,'left');});
})();
