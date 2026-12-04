// ===== 386: data (pinout, inside, minimal circuit, hero art) + its demo =====
CHIP('386',{
pinout:{pkg:'dip',title:'LM386N (DIP-8)',pins:[
 [1,'GAIN','ctl','Gain setting, side 1. Nothing between 1 and 8 = gain 20. A 10 µF capacitor = gain 200.','In the Ruby: the 1 kΩ gain pot + 10 µF between pins 1 and 8.'],
 [2,'IN−','in','Inverting input.','Usually straight to ground.'],
 [3,'IN+','in','Non-inverting input: the audio signal.','From the volume pot (in the Ruby: after the JFET buffer).'],
 [4,'GND','gnd','Ground.','To the − rail.'],
 [5,'OUT','out','Power output, sitting at half the supply and swinging with the music.','Through a 220 µF capacitor to the speaker. Plus a Zobel (10 Ω + 47 nF) to ground.'],
 [6,'VS','pwr','Supply, 4–12 V.','To the + rail, with 100 nF + 100 µF to ground.'],
 [7,'BYPASS','ctl','Bypass: smooths the internal bias so supply hum and noise don\'t leak into the sound.','Optional: 10 µF to ground. Can be left unconnected.'],
 [8,'GAIN','ctl','Gain setting, side 2.','See pin 1.']]},
inside:({ln,tx,bx,dot,tp,cmp,res,gnd,arrow})=>{let s='';
  s+=ln('40,110 110,110',3)+ln('40,170 110,170',2)+bx(110,90,100,100,'Input stage\n(transistor pair)\ncompares + / −');
  s+=arrow(210,140,255)+bx(255,115,95,50,'Gain stage');
  s+=arrow(350,140,390)+bx(390,80,85,120,'Push-pull\noutput\n↑ push\n↓ pull',PAL.good)+ln('475,140 540,140',5);
  s+=ln('430,40 430,80',6)+ln('160,40 160,90',7);
  s+=ln('40,222 430,222',4)+ln('430,200 430,222',4);
  s+=dot(505,140)+ln('505,140 505,262')+res(262,440,500,'15 kΩ',1)+ln('440,262 410,262')+dot(410,262)+res(262,320,390,'1.35 kΩ',1)+ln('390,262 410,262')+ln('320,262 300,262')+dot(300,262)+res(262,220,280,'150 Ω',1)+ln('220,262 160,262 160,190');
  s+=ln('410,262 410,290',1)+ln('300,262 300,290',8);
  s+=tx(600,296,'nothing on 1↔8: gain 20',{s:12,c:PAL.yellow,a:'end'})+tx(600,312,'10 µF on 1↔8: gain 200',{s:12,c:PAL.yellow,a:'end'});
  return {vb:'-50 0 660 320',s:s+tp(40,110,3,'l')+tp(40,170,2,'l')+tp(540,140,5,'t')+tp(430,40,6,'t')+tp(160,40,7,'t')+tp(40,222,4,'b')+tp(410,290,1,'b')+tp(300,290,8,'b')};},
minimal:{title:'LM386: mini speaker amp (like the Ruby)',sub:'gain 200 with the 10 µF between pins 1 and 8',rows:[
 [1,[[['C:10 µF+'],'P8']],'Gain: 10 µF to pin 8 for gain 200 (leave both open for gain 20).'],
 [2,[[[],'GND']],'Input −: to ground.'],
 [3,[[['POT:10 kΩ'],'IN:audio (volume pot wiper)']],'Input +: the audio, through a volume pot (ends to signal and ground).'],
 [4,[[[],'GND']],'Ground.'],
 [5,[[['C:220 µF+','SPK'],'GND'],[['R:10 Ω','C:47 nF'],'GND']],'Output: 220 µF to the speaker (blocks the 4.5 V DC), plus the Zobel (10 Ω + 47 nF) that keeps it stable.'],
 [6,[[[],'V9'],[['C:100 µF+'],'GND']],'Supply + (4–12 V) with a big capacitor.'],
 [7,[[['C:10 µF+'],'GND']],'Bypass (optional): less hum and noise.'],
 [8,[[[],'P1']],'Gain: the other end of the gain capacitor.']]},
art:dipArt('LM386',8,'Audio amplifier',PAL.pink)});

(function(){
// ===== 6. LM386 =====
const LA={t:0,h:[],cone:0};
function draw386(dt){LA.t+=dt;const a=+$('laIn').value*0.1,k=+$('laG').value,G=20+180*k;
  const vin=a*(Math.sin(2*Math.PI*0.9*LA.t)+0.3*Math.sin(2*Math.PI*2.7*LA.t));const vo=Math.max(0.4,Math.min(8.6,4.5+G*vin*0.5));
  LA.h.push({t:LA.t,vo,hi:8.6,lo:0.4,mid:4.5});prune(LA.h,LA.t,4);
  const c=$('c386'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  dip(ctx,90,40,['GAIN','−IN','+IN','GND','OUT','VS','BYPASS','GAIN'],'LM386',[1,8,3,5]);
  arrowText(ctx,'gain knob between 1 and 8',125,165,PAL.yellow,11);
  plot(ctx,270,30,320,170,LA.h,LA.t,4,[{k:'vo',col:PAL.good,label:'output (pin 5)'},{k:'mid',col:PAL.muted,dash:[4,4],lw:1,label:'4.5 V'},{k:'hi',col:PAL.bad,dash:[5,4],lw:1,label:'limits'},{k:'lo',col:PAL.bad,dash:[5,4],lw:1}],0,9,'');
  // speaker
  const sx=680,sy=110,d=(vo-4.5)*3;ctx.fillStyle=PAL.ink2;ctx.fillRect(sx-40,sy-18,22,36);
  ctx.fillStyle=PAL.muted2;ctx.beginPath();ctx.moveTo(sx-18,sy-18);ctx.lineTo(sx+20+d,sy-50);ctx.lineTo(sx+20+d,sy+50);ctx.lineTo(sx-18,sy+18);ctx.fill();
  ctx.strokeStyle=PAL.blue;ctx.lineWidth=2;const amp=Math.min(1,Math.abs(vo-4.5)/4);for(let i=0;i<3;i++){ctx.globalAlpha=amp*(1-i*0.3);ctx.beginPath();ctx.arc(sx+30,sy,25+i*16,-0.7,0.7);ctx.stroke();}ctx.globalAlpha=1;
  arrowText(ctx,'push ↔ pull',sx,sy+75,PAL.muted,12);
  const clip=G*a*1.3*0.5>4.1;arrowText(ctx,'gain ≈ '+Math.round(G)+'×',420,232,PAL.yellow,15);
  arrowText(ctx,clip?'Output hits the 0 V / 9 V limits: clipping = overdrive':'Clean: the output swings around 4.5 V',420,256,clip?PAL.yellow:PAL.good,13);}
loop((dt,now)=>{draw386(dt);});
})();

// ===== 386 pin by pin: the Ruby amp built one step at a time, with a live schematic, an oscilloscope and sound =====
(function(){
const c=$('c386s');if(!c)return;const ctx=c.getContext('2d');
const VCC=9,H=0.001,SPAN=6,F0=110,WIN=0.02,NS=292,NP=150,HEAD=1.2,TAU=8*220e-6;   // HEAD: pin 5 stays ~1.2 V away from each rail; TAU: 220 µF into 8 Ω (≈ 90 Hz)
const A0=VCC/2-HEAD,UMAX=4*A0;                                          // ±3.3 V of swing; the sound's clipping curve covers ±13 V of "asked" swing
const HA=[1,0.7,0.45,0.35,0.25,0.18,0.13,0.1,0.07,0.05,0.04,0.03],NH=HA.length,PH=k=>k*0.7;   // harmonics of the plucked string
let NORM=0;for(let i=0;i<400;i++){let s=0;for(let k=1;k<=NH;k++)s+=HA[k-1]*Math.sin(2*Math.PI*k*i/400+PH(k));NORM=Math.max(NORM,Math.abs(s));}
const S={step:0,t:0,acc:0,k:0,hist:[],plucks:[0],off:0,vs:VCC,v5dc:VCC/2,dv:0,paused:false,spd:1,gm:0,cap:0,p7:1,zo:1,sup:0,direct:1,ser:null};
const AU={ctx:null,on:false,n:{},last:{}};
const FOCUS={0:[6,4],1:[3,2],2:[5],3:[1,8],4:[7,5],5:[3]};
const PY={1:110,2:180,3:250,4:320,8:110,7:180,6:250,5:320},NM={1:'GAIN',2:'IN−',3:'IN+',4:'GND',5:'OUT',6:'VS',7:'BYPASS',8:'GAIN'};

function show(){document.querySelectorAll('#s386b [data-steps]').forEach(el=>{if(el.dataset.disp===undefined)el.dataset.disp=el.style.display;
    el.style.display=el.dataset.steps.split(' ').includes(''+S.step)?el.dataset.disp:'none';});
  document.querySelectorAll('#s386b .q86step').forEach(el=>{el.style.display=+el.dataset.step===S.step?'':'none';});
  $('a86KBox').style.display=S.step>=3&&S.gm===2?'':'none';}
choices('a86Steps',['0 · Pins 6, 4: power','1 · Pins 3, 2: input','2 · Pin 5: speaker','3 · Pins 1, 8: gain','4 · Pin 7 + Zobel','5 · Ruby input (J310)'],0,i=>{S.step=i;S.hist=[];audioStop();show();if(S.paused)pause(false);if(i)pluck();});
choices('a86Cap',['220 µF capacitor','no capacitor (a wire)'],0,i=>{S.cap=i;});
choices('a86G',['open: ×20','10 µF: ×200','Ruby: 1 kΩ knob + 10 µF'],0,i=>{S.gm=i;show();});
choices('a86P7',['10 µF to ground','nothing'],1,i=>{S.p7=i;});
choices('a86Zo',['10 Ω + 47 nF','nothing'],1,i=>{S.zo=i;});
choices('a86Sup',['9 V battery','9 V wall adapter'],0,i=>{S.sup=i;});
choices('a86In',['guitar straight in','through the J310 buffer'],0,i=>{S.direct=i?0:1;});
$('a86Pluck').onclick=()=>pluck();
$('a86Pow').onclick=()=>{S.off=0.5;};
$('a86Listen').onclick=()=>AU.on?audioStop():audioStart();
function pause(on){S.paused=on;$('a86Pause').textContent=on?'▶ Resume':'⏸ Pause';}
$('a86Pause').onclick=()=>pause(!S.paused);
const SPD=[[1,'1×'],[0.5,'½×'],[0.25,'¼×'],[0.1,'⅒×']];
choices('a86Spd',SPD.map(x=>x[1]),0,i=>{S.spd=SPD[i][0];});

// ----- the signals (computed from the time, so the scope can show any 20 ms window)
const IN=()=>S.step===5?(S.direct?{lvl:0.5,fc:1000}:{lvl:0.9,fc:0}):{lvl:1,fc:0};   // straight in: the pickup sees 8.3 kΩ → half level, low-pass ≈ 1 kHz
function lastPluck(t){for(let i=S.plucks.length-1;i>=0;i--)if(S.plucks[i]<=t)return S.plucks[i];return null;}
function guitar(t){const p=lastPluck(t);if(p===null)return 0;const tp=t-p,{lvl,fc}=IN();let s=0;
  for(let k=1;k<=NH;k++)s+=HA[k-1]*(fc?1/Math.hypot(1,k*F0/fc):1)*Math.exp(-tp*(1+0.3*(k-1))/0.9)*Math.sin(2*Math.PI*k*F0*t+PH(k));   // high harmonics fade first
  return 0.1*lvl*(1-Math.exp(-tp/0.003))*s/NORM;}
// pin 5 can't go past its limits: linear up to near the limit, then a short smooth knee
function sat(x,A){if(A<0.05)return 0;const k=Math.min(0.5,A/2),a=Math.abs(x);return a<=A-k?x:Math.sign(x)*(A-k*Math.exp(-(a-(A-k))/k));}
function gainOf(){if(S.step<3||S.gm===0)return 20;if(S.gm===1)return 200;const R=1000*(1-+$('a86K').value);return 30000/(150+1350*R/(1350+R));}
const knobR=()=>1000*(1-+$('a86K').value);
const vol=()=>S.step?+$('a86Vol').value:0;
function pluck(){S.plucks.push(S.t);if(S.plucks.length>3)S.plucks.shift();audioPluck();}

// the scope window: the last 20 ms, ending on a start of the 110 Hz period (a triggered scope: the wave stands still)
function series(){const st=S.step,dt=WIN/NS,t0=Math.floor(S.t*F0)/F0-WIN,G=gainOf(),v=vol(),A=Math.max(0,S.vs/2-HEAD),al=TAU/(TAU+dt),
    capOn=!(st===2&&S.cap===1),leak=st===4?(S.p7===1?1.5:0.03):0,hash=st===4&&S.zo===1;
  const o={gtr:[],vin:[],v5:[],vs:[],spk:[],isp:[],G,A,clip:false,pk:0};let y=0,xp=null;
  for(let i=-NP;i<=NS;i++){const t=t0+i*dt,g=st?guitar(t):0,vin=v*g,raw=G*vin,ac=sat(raw,A);
    let vs=S.vs;if(st===4&&S.vs>0)vs+=S.sup===1?0.4*(0.5-(((t*100)%1)+1)%1):-0.25*Math.abs(ac);   // adapter: 100 Hz ripple; battery: dips on loud parts
    let v5=S.v5dc+ac+leak*(vs-S.vs);
    if(hash&&A>0){const n=Math.round(t/dt);v5+=(Math.abs(n)%2?1:-1)*(0.3+0.6*Math.abs(ac)/A)*(0.5+0.5*Math.min(1,G/200))*(0.85+0.15*Math.sin(n*1.7));}   // oscillation, drawn as a fuzzy band
    let spk=v5;if(capOn){if(xp===null)xp=v5;y=al*(y+v5-xp);xp=v5;spk=y;}   // 220 µF + 8 Ω: a high-pass, the DC stays behind
    if(i<0)continue;
    if(S.vs>0&&v>0&&Math.abs(raw)>A)o.clip=true;o.pk=Math.max(o.pk,Math.abs(ac));
    o.gtr.push(g*1000);o.vin.push(vin*1000);o.v5.push(v5);o.vs.push(vs);o.spk.push(spk);o.isp.push(spk/8*1000);}
  return o;}

// slow part, every 1 ms: power, the resting voltage of pin 5, the plucks
function sim(h){let vs=VCC;if(S.off>0){S.off-=h;vs=0;}S.vs=vs;
  const tau=S.step===5||(S.step===4&&S.p7===0)?0.25:0.03,old=S.v5dc;   // with the 10 µF on pin 7 the resting point settles slowly (soft start)
  S.v5dc+=(vs/2-S.v5dc)*(1-Math.exp(-h/tau));S.dv=(S.v5dc-old)/h;
  if(S.step>0&&S.t-S.plucks[S.plucks.length-1]>=2)pluck();}
function swing(){if(!S.step)return 0;const G=gainOf(),v=vol(),A=Math.max(0,S.vs/2-HEAD);let m=0;
  for(let i=0;i<24;i++)m=Math.max(m,Math.abs(sat(G*v*guitar(S.t-i/(24*F0)),A)));return m;}
const rec=()=>({t:S.t,vs:S.vs,v5:S.v5dc,idd:S.vs>0?4:0,sw:swing(),idc:S.step===2&&S.cap===1?S.v5dc/8*1000:220e-6*S.dv*1000});

// ----- sound (Web Audio): a string-like wave → envelope → tone → gain → clipping curve → coupling capacitor
function audioInit(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;const a=new AC(),n=AU.n;AU.ctx=a;
  const re=new Float32Array(NH+1),im=new Float32Array(NH+1);for(let k=1;k<=NH;k++){re[k]=HA[k-1]*Math.sin(PH(k));im[k]=HA[k-1]*Math.cos(PH(k));}
  n.osc=a.createOscillator();n.osc.setPeriodicWave(a.createPeriodicWave(re,im,{disableNormalization:true}));n.osc.frequency.value=F0;
  n.env=a.createGain();n.env.gain.value=0;
  n.tone=a.createBiquadFilter();n.tone.type='lowpass';n.tone.Q.value=0.5;n.tone.frequency.value=20000;
  n.pre=a.createGain();n.pre.gain.value=0;
  n.sh=a.createWaveShaper();const N=2048,cu=new Float32Array(N);for(let i=0;i<N;i++)cu[i]=sat((i/(N-1)*2-1)*UMAX,A0)/A0;n.sh.curve=cu;n.sh.oversample='2x';
  n.hp=a.createBiquadFilter();n.hp.type='highpass';n.hp.Q.value=0.5;n.hp.frequency.value=15;
  n.sum=a.createGain();n.master=a.createGain();n.master.gain.value=0;
  n.hum=a.createOscillator();n.hum.type='sawtooth';n.hum.frequency.value=100;n.humG=a.createGain();n.humG.gain.value=0;
  const buf=a.createBuffer(1,a.sampleRate,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  n.noise=a.createBufferSource();n.noise.buffer=buf;n.noise.loop=true;n.nhp=a.createBiquadFilter();n.nhp.type='highpass';n.nhp.frequency.value=5000;n.hashG=a.createGain();n.hashG.gain.value=0;
  n.osc.connect(n.env).connect(n.tone).connect(n.pre).connect(n.sh).connect(n.hp).connect(n.sum);
  n.hum.connect(n.humG).connect(n.sum);n.noise.connect(n.nhp).connect(n.hashG).connect(n.sum);
  n.sum.connect(n.master).connect(a.destination);n.osc.start();n.hum.start();n.noise.start();return true;}
function audioStart(){if(!AU.ctx&&!audioInit())return;AU.ctx.resume();AU.on=true;AU.last={};$('a86Listen').textContent='🔇 Stop sound';if(S.step)pluck();}
function audioStop(){if(!AU.on)return;AU.on=false;AU.last={};AU.n.master.gain.setTargetAtTime(0,AU.ctx.currentTime,0.02);$('a86Listen').textContent='🔊 Listen';}
function audioPluck(){if(!AU.on)return;const g=AU.n.env.gain,t=AU.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
  g.linearRampToValueAtTime(1,t+0.004);g.setTargetAtTime(0,t+0.004,0.9/S.spd);}   // slow motion: the note fades slower, like on the scope
function audioUpdate(o){if(!AU.on)return;const st=S.step,n=AU.n,now=AU.ctx.currentTime,pw=S.vs>0,{lvl,fc}=IN();
  const set=(k,p,v)=>{if(AU.last[k]!==v){AU.last[k]=v;p.setTargetAtTime(v,now,0.03);}};
  set('pre',n.pre.gain,pw?o.G*vol()*0.1*lvl/NORM/UMAX:0);set('tone',n.tone.frequency,fc||20000);
  set('hp',n.hp.frequency,st>=2&&!(st===2&&S.cap===1)?90:15);
  set('hum',n.humG.gain,st===4&&S.sup===1&&pw?(S.p7===1?1.5:0.03)*0.2/A0:0);
  set('hash',n.hashG.gain,st===4&&S.zo===1&&pw?0.3/A0*(0.4+0.6*Math.min(1,o.G/200)):0);
  set('master',n.master.gain,S.paused?0:0.15);}

// ----- drawing helpers
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C0=hx(PAL.slate),C1=hx(PAL.bad);
const vcol=v=>{const k=Math.max(0,Math.min(1,v/VCC));return 'rgb('+C0.map((a,i)=>Math.round(a+(C1[i]-a)*k)).join(',')+')';};
const fmt=(v,u)=>u==='mV'?Math.round(v)+' mV':u==='mA'?Math.round(v)+' mA':(+v.toFixed(1))+' V';
const nd=(x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();};
const tri=(x,y,dir,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7*dir,y-4);ctx.lineTo(x-7*dir,y+4);ctx.closePath();ctx.fill();};
const pkOf=(a,m=0)=>a.reduce((p,v)=>Math.max(p,Math.abs(v-m)),0);
const SC=0.75;
function pt(k,ax,ay,bx,by,o={}){const mx=(ax+bx)/2,my=(ay+by)/2;
  ctx.save();ctx.translate(mx,my);ctx.scale(SC,SC);part(ctx,k,(ax-mx)/SC,(ay-my)/SC,(bx-mx)/SC,(by-my)/SC,o);ctx.restore();}
const gnd=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(SC,SC);gndSym(ctx,0,0);ctx.restore();};
function speaker(x,y,v,col,hot){const d=Math.max(-7,Math.min(7,(v||0)*2.5));
  if(hot)glowAt(ctx,x+8,y+24,0.55,'249,115,22',38);
  W(ctx,[[x,y],[x,y+14]],col);ctx.fillStyle=BG;ctx.strokeStyle=PAL.ink2;ctx.lineWidth=2;ctx.fillRect(x-6,y+14,12,20);ctx.strokeRect(x-6,y+14,12,20);
  ctx.beginPath();ctx.moveTo(x+6,y+14);ctx.lineTo(x+18+d,y+2);ctx.lineTo(x+18+d,y+46);ctx.lineTo(x+6,y+34);ctx.closePath();ctx.fill();ctx.stroke();
  W(ctx,[[x,y+34],[x,y+52]],vcol(0));gnd(x,y+54);
  txt(ctx,'8 Ω',x+28,y+24,PAL.ink,10,'left');txt(ctx,'speaker',x+28,y+37,PAL.muted,9,'left');}

function drawSchem(o){const st=S.step,f=FOCUS[st],on=p=>f.includes(p),fc=p=>on(p)?PAL.yellow:PAL.muted,pw=S.vs>0,z=vcol(0),c5=vcol(S.v5dc);
  // the chip: body, notch, pin-1 dot, the 8 legs where they really are (1-4 down the left, 8-5 up the right)
  ctx.fillStyle=PAL.chip;ctx.fillRect(170,80,100,270);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(170,80,100,270);
  ctx.fillStyle=BG;ctx.beginPath();ctx.arc(220,80,10,0,Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle=PAL.muted;ctx.beginPath();ctx.arc(181,94,3,0,7);ctx.fill();
  txt(ctx,'LM386',220,146,PAL.ink,13);
  txt(ctx,'gain',220,208,PAL.muted,10);txt(ctx,pw?'×'+Math.round(o.G):'–',220,230,pw?PAL.good:PAL.muted2,17);
  if(!pw)txt(ctx,'no power',220,292,PAL.amber,11);else if(o.clip)txt(ctx,'CLIPPING',220,292,PAL.amber,11);
  if(st>0)txt(ctx,'50 kΩ to GND inside',175,266,PAL.muted2,8,'left');
  [1,2,3,4].forEach(p=>{const y=PY[p];W(ctx,[[150,y],[170,y]],on(p)?PAL.yellow:WIRE,on(p)?4:3);txt(ctx,p+' '+NM[p],175,y+4,fc(p),10,'left');});
  [8,7,6,5].forEach(p=>{const y=PY[p];W(ctx,[[270,y],[290,y]],on(p)?PAL.yellow:WIRE,on(p)?4:3);txt(ctx,NM[p]+' '+p,265,y+4,fc(p),10,'right');});
  // pins 6 and 4: the supply, with the 100 nF and 100 µF beside pin 6
  const c6=vcol(S.vs);W(ctx,[[290,250],[400,250]],c6);W(ctx,[[305,250],[305,238]],c6);nd(305,250);
  W(ctx,[[296,238],[314,238]],pw?PAL.redSoft:PAL.slate,3);txt(ctx,pw?'+9 V':'off',305,231,pw?PAL.redSoft:PAL.muted2,11);
  if(st===4)txt(ctx,S.sup?'wall adapter':'9 V battery',320,234,PAL.muted,9,'left');
  nd(335,250);pt('cap',335,250,335,276,{col:c6});txt(ctx,'100 nF',343,272,PAL.ink,10,'left');gnd(335,278);
  pt('cap',400,250,400,276,{col:c6});txt(ctx,'100 µF',408,272,PAL.ink,10,'left');gnd(400,278);
  W(ctx,[[150,320],[140,320],[140,330]],z);gnd(140,330);
  // pin 2: ground
  W(ctx,[[150,180],[140,180],[140,190]],z);gnd(140,190);
  // pin 3: grounded (step 0), then the volume pot, fed by the guitar (straight or through the J310)
  if(st===0){W(ctx,[[150,250],[140,250],[140,260]],z);gnd(140,260);}
  else{pt('res',112,205,112,295,{col:z});gnd(112,297);W(ctx,[[150,250],[127,250]],z);tri(121,250,-1,PAL.yellow);   // the wiper
    txt(ctx,'volume',100,240,PAL.ink,10,'right');txt(ctx,'10 kΩ',100,272,PAL.muted,10,'right');
    if(st<5||S.direct){pt('ac',40,225,40,275,{col:z});gnd(40,277);W(ctx,[[40,225],[40,205],[112,205]],z);txt(ctx,'guitar',40,197,PAL.ink,10);
      if(st===5){txt(ctx,'the pickup feeds 8.3 kΩ:',6,360,PAL.amber,9,'left');txt(ctx,'(10 kΩ pot and 50 kΩ input)',6,372,PAL.amber,9,'left');}}
    else{const cs=vcol(2.5);
      pt('ac',18,140,18,190,{col:z});gnd(18,192);txt(ctx,'guitar',22,218,PAL.ink,10);
      W(ctx,[[18,140],[18,100],[60,100]],z);nd(40,100);tri(60,100,1,PAL.ink2);
      pt('res',40,100,40,150,{col:z});gnd(40,152);txt(ctx,'1 MΩ',52,131,PAL.ink,9,'left');
      W(ctx,[[60,85],[60,115]],PAL.ink2,3);
      W(ctx,[[60,89],[80,89],[80,68]],vcol(VCC));W(ctx,[[71,68],[89,68]],PAL.redSoft,3);txt(ctx,'+9 V',80,61,PAL.redSoft,10);
      W(ctx,[[60,111],[80,111],[80,130]],cs);nd(80,130);txt(ctx,'J310',88,104,PAL.ink,10,'left');
      pt('res',80,130,80,196,{col:cs});gnd(80,198);txt(ctx,'3.3 kΩ',72,178,PAL.ink,9,'right');
      W(ctx,[[80,130],[92,130]],cs);pt('cap',92,130,112,130,{col:cs});txt(ctx,'1 µF',102,118,PAL.ink,10);W(ctx,[[112,130],[112,205]],z);
      txt(ctx,'the pickup only feeds the 1 MΩ',6,360,PAL.good,9,'left');}}
  // pins 1 and 8: the gain network, over the top of the chip
  const g18=vcol(1.3);
  if(st>=3&&S.gm>0){W(ctx,[[150,110],[135,110],[135,52],[160,52]],g18);
    if(S.gm===1){W(ctx,[[160,52],[200,52]],g18);pt('cap',200,52,240,52,{col:g18});txt(ctx,'10 µF',220,38,PAL.ink,10);W(ctx,[[240,52],[305,52],[305,110],[290,110]],g18);}
    else{pt('pot',160,52,214,52,{col:g18});txt(ctx,'1 kΩ gain knob',187,36,PAL.ink,10);W(ctx,[[214,52],[235,52]],g18);
      pt('cap',235,52,270,52,{col:g18});txt(ctx,'10 µF',252,38,PAL.ink,10);W(ctx,[[270,52],[305,52],[305,110],[290,110]],g18);}}
  else txt(ctx,'pins 1 ↔ 8 open: gain 20',220,66,PAL.muted2,9);
  // pin 7: bypass capacitor
  if(st===5||(st===4&&S.p7===0)){W(ctx,[[290,180],[360,180]],c5);pt('cap',360,180,360,210,{col:c5});txt(ctx,'10 µF',372,199,PAL.ink,10,'left');gnd(360,212);}
  else txt(ctx,'not connected',296,184,PAL.muted2,9,'left');
  // pin 5: 220 µF → speaker, plus the Zobel
  if(st<2)txt(ctx,st===1?'no speaker yet':'not connected',296,324,PAL.muted2,9,'left');
  else{const nocap=st===2&&S.cap===1,zo=st===5||(st===4&&S.zo===0);
    if(nocap){W(ctx,[[290,320],[380,320]],c5);txt(ctx,'no capacitor!',338,310,PAL.bad,10);}
    else{W(ctx,[[290,320],[325,320]],c5);pt('cap',325,320,360,320,{col:c5});txt(ctx,'220 µF',342,304,PAL.ink,10);txt(ctx,'+',333,336,PAL.redSoft,10);W(ctx,[[360,320],[380,320]],z);}
    if(zo){nd(310,320);pt('res',310,320,310,364,{col:c5});txt(ctx,'10 Ω',297,346,PAL.ink,10,'right');pt('cap',310,364,310,394,{col:c5});txt(ctx,'47 nF',297,384,PAL.ink,10,'right');gnd(310,396);}
    speaker(380,320,o.spk[o.spk.length-1],nocap?c5:z,nocap);}
  // live voltages on the legs (~ = plus the music)
  const vv={2:0,3:0,4:0,5:S.v5dc,6:S.vs,7:S.v5dc};
  [2,3,4].forEach(p=>txt(ctx,fmt(vv[p],'V')+(p===3&&st>0?' ~':''),160,PY[p]-6,on(p)?PAL.yellow:PAL.muted2,9));
  [7,6,5].forEach(p=>txt(ctx,fmt(vv[p],'V')+(p===5&&st>0?' ~':''),280,PY[p]-6,on(p)?PAL.yellow:PAL.muted2,9));}

function status(o){const st=S.step,y1=436,y2=456,G=Math.round(o.G),pi=pkOf(o.vin);let a='',b='',col=PAL.ink;
  const gtext=S.gm===0||st<3?'Pins 1 and 8 open: gain 20.':S.gm===1?'10 µF between pins 1 and 8: gain 200.':'Knob: '+fmtOhm(knobR())+' + 10 µF between pins 1 and 8 → gain '+G+'.';
  if(S.vs<=0){a='Power off: pin 5 drops to 0 V, the chip is asleep.';b='When power comes back, pin 5 climbs back to half the supply.';col=PAL.muted;}
  else if(st===0){a='Idle: pin 5 rests at '+fmt(S.v5dc,'V')+', half of the 9 V supply';col=PAL.good;b='Inputs grounded: no music. Press 🔌: pin 5 climbs back to half.';}
  else if(st===1){a='Pin 3: ± '+Math.round(pi)+' mV × 20 → pin 5: 4.5 V ± '+fmt(o.pk,'V');col=PAL.good;b='Same shape, 20 times bigger, riding on 4.5 V. 🎸 Pluck again!';}
  else if(st===2){if(S.cap===1){a='4.5 V DC on the speaker: '+Math.round(S.v5dc/8*1000)+' mA all the time!';col=PAL.bad;b='Cone pushed off-centre, coil heating, battery draining fast.';}
    else{const ps=pkOf(o.spk);a='Speaker: ± '+fmt(ps,'V')+' around 0 V, ± '+Math.round(ps/8*1000)+' mA';col=PAL.good;b='The 220 µF blocks the 4.5 V: silence = no current at all.';}}
  else if(st===3){if(o.clip){a='×'+G+' asks for ± '+fmt(G*pi/1000,'V')+': pin 5 can only do ± '+fmt(o.A,'V');col=PAL.amber;b='Tops sliced flat = clipping = overdrive. 🔊 Listen!';}
    else{a='×'+G+': pin 5 swings ± '+fmt(o.pk,'V')+', within its ± '+fmt(o.A,'V')+' limit';col=PAL.good;b=gtext;}}
  else if(st===4){const is=[];if(S.zo===1)is.push('No Zobel: oscillation (the fuzzy band on pin 5)');
    if(S.p7===1)is.push(S.sup?'No pin 7 cap: the adapter\'s 100 Hz ripple leaks in (hum)':'No pin 7 cap: battery dips on loud notes leak in');
    if(!is.length){a='Zobel + pin 7 capacitor: clean and stable';col=PAL.good;b=S.sup?'The ripple stays on pin 6: pin 5 ignores it.':'The battery dips stay on pin 6: pin 5 ignores them.';}
    else{a=is[0];col=PAL.amber;b=is[1]||'Add it back with the buttons above.';}}
  else if(S.direct){a='Straight in: the pickup feeds 8.3 kΩ → half level, dull';col=PAL.amber;b='Harmonics above ~1 kHz are lost in the pickup coil. Try the J310.';}
  else{a='J310 buffer: the pickup sees 1 MΩ → full level, bright';col=PAL.good;b='Same note with all its harmonics. 🔊 Listen to compare both.';}
  txt(ctx,a,10,y1,col,13,'left');txt(ctx,b,10,y2,PAL.muted,12,'left');}

function bars(l,x0,x1,y0,yt,yb){const p=lastPluck(S.t),tp=p===null?9:S.t-p,cur=IN(),oth=S.direct?{lvl:0.9,fc:0}:{lvl:0.5,fc:1000};
  const amp=(io,k)=>HA[k-1]*(io.fc?1/Math.hypot(1,k*F0/io.fc):1)*io.lvl*Math.exp(-tp*(1+0.3*(k-1))/0.9)/0.9,bw=(x1-x0-20)/NH,base=yb-12,hh=base-yt-4;
  txt(ctx,'filled: now · outline: '+(S.direct?'with J310':'straight in'),x1-5,y0+13,PAL.muted2,9,'right');
  for(let k=1;k<=NH;k++){const bx=x0+10+(k-1)*bw,h1=amp(cur,k)*hh,h2=amp(oth,k)*hh;
    ctx.fillStyle=l.col;ctx.fillRect(bx+3,base-h1,bw-6,h1);ctx.strokeStyle=PAL.muted;ctx.lineWidth=1;ctx.strokeRect(bx+3,base-h2,bw-6,h2);}
  txt(ctx,'110 Hz',x0+10+bw/2,yb,PAL.muted2,9);txt(ctx,'660',x0+10+5.5*bw,yb,PAL.muted2,9);txt(ctx,'1.3 kHz',x0+10+11.5*bw,yb,PAL.muted2,9);}

function chart(L){const x0=500,x1=792,top=10,bot=440,n=L.length,gap=10,lh=(bot-top-gap*(n-1))/n,o=S.ser,X=t=>x1-(S.t-t)/SPAN*(x1-x0);
  L.forEach((l,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(l.lo,Math.min(l.hi,v))-l.lo)/(l.hi-l.lo)*(yb-yt);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    if(l.bars){txt(ctx,l.lab,x0+5,y0+13,l.col,11,'left');bars(l,x0,x1,y0,yt,yb);return;}
    let head=l.lab;
    if(l.key){const a=o[l.key];head+=': '+(l.mid!==undefined?fmt(l.mid,l.u)+' ':'')+'± '+fmt(pkOf(a,l.mid||0),l.u);}
    else if(S.hist.length)head+=': '+fmt(l.get(S.hist[S.hist.length-1]),l.u);
    txt(ctx,head,x0+5,y0+13,l.col,11,'left');
    [l.lo,l.hi].forEach(v=>txt(ctx,fmt(v,l.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    ctx.lineWidth=1;ctx.strokeStyle='rgba(148,163,184,.18)';
    if(l.key)for(let g=1;g<4;g++){const xx=x0+(x1-x0)*g/4;ctx.beginPath();ctx.moveTo(xx,yt);ctx.lineTo(xx,yb);ctx.stroke();}   // one line every 5 ms
    if(l.lo<0){ctx.strokeStyle='rgba(148,163,184,.35)';ctx.beginPath();ctx.moveTo(x0,Y(0));ctx.lineTo(x1,Y(0));ctx.stroke();txt(ctx,'0',x0-4,Y(0)+3,PAL.muted2,9,'right');}
    ctx.setLineDash([4,4]);ctx.strokeStyle=PAL.amber;
    (l.refs||[]).forEach(([v,lab])=>{ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();if(lab)txt(ctx,lab,x1-4,Y(v)-3,PAL.amber,9,'right');txt(ctx,fmt(v,l.u),x0-4,Y(v)+3,PAL.amber,9,'right');});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=l.col;ctx.lineWidth=l.key?1.6:2;ctx.lineJoin='round';ctx.beginPath();
    if(l.key)o[l.key].forEach((v,j)=>{const xx=x0+(x1-x0)*j/NS,yy=Y(v);j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});
    else S.hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(l.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});
    ctx.stroke();ctx.restore();});
  const sc=L.some(l=>l.key);
  txt(ctx,sc?'← 20 ms (scope) · "6 s" lanes: 6 s':'← '+SPAN+' s ago',x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}

const SCP=(lab,col,key,lo,hi,u,o={})=>({lab,col,key,lo,hi,u,...o}),SLW=(lab,col,get,lo,hi,u,o={})=>({lab,col,get,lo,hi,u,...o});
function lanes(){const st=S.step,nc=st===2&&S.cap===1,A=Math.max(0,S.vs/2-HEAD),lim=[[S.vs/2+A,'clips'],[S.vs/2-A,'clips']];
  const p5=SCP('pin 5 (OUT)',PAL.good,'v5',0,9,'V',{mid:S.v5dc,refs:st>=3?lim:[[4.5,'']]}),p3=SCP('pin 3 (IN+)',PAL.cyan,'vin',-150,150,'mV');
  if(st===0)return [SLW('pin 6 (VS) · 6 s',PAL.redSoft,h=>h.vs,0,10,'V'),SLW('pin 5 (OUT) · 6 s',PAL.good,h=>h.v5,0,9,'V',{refs:[[4.5,'half the supply']]}),SLW('current from the battery · 6 s',PAL.pink,h=>h.idd,0,10,'mA')];
  if(st===1)return [p3,p5,SLW('swing of pin 5 · 6 s',PAL.yellow,h=>h.sw,0,4,'V')];
  if(st===2)return [p5,SCP('speaker voltage',PAL.orange,'spk',-2,7,'V',nc?{mid:S.v5dc}:{}),SCP('speaker current',PAL.pink,'isp',-250,900,'mA',nc?{mid:S.v5dc/8*1000}:{}),SLW('steady (DC) speaker current · 6 s',PAL.bad,h=>h.idc,-50,700,'mA')];
  if(st===3)return [p3,p5,SLW('swing of pin 5 · 6 s',PAL.yellow,h=>h.sw,0,4,'V',{refs:[[A,'clipping']]})];
  if(st===4)return [SCP('pin 6 (VS)',PAL.redSoft,'vs',7.5,9.5,'V',{mid:S.vs}),p5,SCP('speaker voltage',PAL.orange,'spk',-4,4,'V')];
  return [SCP('guitar signal at the volume pot',PAL.cyan,'gtr',-150,150,'mV'),p5,{bars:true,lab:'harmonics at pin 3',col:PAL.violet}];}

loop(dt=>{if(!vis(c)){if(AU.on)audioStop();return;}
  if(!S.paused){S.acc+=dt*S.spd;while(S.acc>=H){S.acc-=H;S.t+=H;sim(H);if(++S.k%20===0)S.hist.push(rec());}}   // the 6 s lanes keep one point every 20 ms
  while(S.hist.length&&S.hist[0].t<S.t-SPAN)S.hist.shift();
  S.ser=series();audioUpdate(S.ser);
  ctx.clearRect(0,0,c.width,c.height);drawSchem(S.ser);status(S.ser);chart(lanes());
  if(S.paused)txt(ctx,'⏸ PAUSED: read the values, then Resume',10,22,PAL.amber,12,'left');
  else if(S.spd<1)txt(ctx,'🐢 '+SPD.find(x=>x[0]===S.spd)[1]+' speed: the note fades slower',10,22,PAL.amber,12,'left');});
})();
