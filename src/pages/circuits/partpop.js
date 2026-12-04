// ===== part pictures for the hover/tap popups of the circuits pages (<span class="rc" data-part="key">, from lib/rcode.py) =====
// PARTPOP[key](name) → popup HTML: a drawing of what the part looks like + how to find its legs. Used by init.js.
const PARTPOP=(function(){
const F='font-family="system-ui"',G='#9ca3af',RED='#f87171',BLUE='#60a5fa',MUT='#94a3b8';
const S=(h,inner)=>`<svg viewBox="0 0 170 ${h}" width="170" height="${h}" aria-hidden="true">${inner}</svg>`;
const T=(x,y,t,c=MUT,s=10,a='middle',w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="${w}" fill="${c}" ${F}>${t}</text>`;
const L=(x1,y1,x2,y2,c=G,w=3)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`;
const P=(h,txt,hint)=>`${h}<small>${txt}</small>${hint?`<small class="rchint">${hint}</small>`:''}`;

// LED: long leg + (anode), flat edge on the rim and short leg − (cathode)
function led(body,glow){return S(104,`<path d="M66 52V30A19 19 0 0 1 104 30V52Z" fill="${body}" stroke="${glow}" stroke-width="1.5"/><path d="M62 52H104V58H62Z" fill="${body}" stroke="${glow}" stroke-width="1.5"/>`+
  L(77,58,77,96)+L(93,58,93,84)+T(70,102,'+ long leg','#f87171',10,'end')+T(99,92,'− short',BLUE,10,'start')+
  `<path d="M104 40V60" stroke="#fde047" stroke-width="2" stroke-dasharray="3 2"/>`+T(110,44,'flat edge','#fde047',9,'start')+T(110,55,'= − side','#fde047',9,'start'));}
// TO-92 (transistor, LM35): flat face towards you, legs named left to right
function to92(name,legs,cols){return S(92,`<path d="M58 8H112V52H58Z" fill="#1f2937" stroke="#64748b"/><path d="M58 8Q85 -2 112 8" fill="none" stroke="#64748b"/>`+T(85,30,name,'#e2e8f0',name.length>6?9:11,'middle',800)+T(85,44,'flat face','#64748b',8)+
  legs.map((l,i)=>{const sp=legs.some(x=>x.length>1)?26:15,x=85+(i-1)*sp;return L(85+(i-1)*Math.min(sp,22),52,x,66)+L(x,66,x,78)+T(x,90,l,cols[i],10,'middle',800);}).join(''));}
// axial diode: the band = cathode (−), where the current leaves
function diode(body,band,lab){return S(62,L(0,22,46,22)+L(124,22,170,22)+`<rect x="46" y="10" width="78" height="24" rx="5" fill="${body}" stroke="#64748b"/><rect x="106" y="10" width="9" height="24" fill="${band}"/>`+T(80,26,lab,band==='#111827'?'#1c1917':'#cbd5e1',9,'middle',700)+
  T(30,50,'anode (+)',RED)+T(126,50,'cathode (−) = band',BLUE,10,'middle',700)+T(80,58,'current flows →',MUT,8));}
// DIP chip seen from above, notch on the left: pin 1 bottom-left, count anticlockwise; + and ground pins coloured
const POW={NE555:[[8],[1]],LM386:[[6],[4]],LM358:[[8],[4]],CD4017:[[16],[8]],CD4511:[[16],[8]],CD4518:[[16],[8]],CD4060:[[16],[8]],CD4013:[[14],[7]],LM339:[[3],[12]],L293D:[[16,8],[4,5,12,13]]};
const PINS={NE555:8,LM386:8,LM358:8,CD4017:16,CD4511:16,CD4518:16,CD4060:16,CD4013:14,LM339:14,L293D:16};
function dip(name){const n=PINS[name],h=n/2,sp=Math.min(20,128/h),w=sp*h+12,x0=85-w/2,[vp,gp]=POW[name];let s='';
  for(let i=0;i<h;i++){const x=x0+6+sp*(i+.5),bot=i+1,top=n-i,pc=k=>vp.includes(k)?RED:gp.includes(k)?BLUE:G,cb=pc(bot),ct=pc(top);
    s+=`<rect x="${x-3}" y="62" width="6" height="9" fill="${cb}"/><rect x="${x-3}" y="17" width="6" height="9" fill="${ct}"/>`+T(x,81,bot,cb,8)+T(x,13,top,ct,8);}
  return S(98,s+`<rect x="${x0}" y="26" width="${w}" height="36" rx="3" fill="#1f2937" stroke="#64748b"/><path d="M${x0} 37A7 7 0 0 1 ${x0} 51" fill="#0f172a" stroke="#64748b"/><circle cx="${x0+9}" cy="55" r="2.5" fill="#64748b"/>`+
    T(85,48,name,'#e2e8f0',11,'middle',800)+T(85,95,'notch left · pin 1 bottom-left · count ↺',MUT,8));}
const CHIPTXT={NE555:'the timer',LM386:'the small audio amplifier (Ruby amp)',LM358:'2 op-amps',CD4017:'decade counter, 10 outputs',CD4511:'7-segment decoder',CD4518:'dual BCD counter',CD4060:'oscillator + 14-stage divider',CD4013:'dual D flip-flop',LM339:'4 comparators',L293D:'motor driver (H-bridge)'};
const PWRTXT={LM339:'Pin 3 = +, pin 12 = ground',L293D:'Pin 16 = + for the logic (5 V), pin 8 = + for the motors, pins 4, 5, 12, 13 = ground'};

const D={
led:n=>P(led('rgba(239,68,68,.55)','#ef4444'),'LED: the <b>long leg</b> is + (anode, to the resistor or +), the <b>short leg</b> is −. The rim has a <b>flat edge</b> on the − side.','Cut legs? Use the flat edge, or the bigger piece inside the LED (usually the −). Always with a resistor.'),
irled:n=>P(led('rgba(96,165,250,.35)','#93c5fd'),'IR LED (TSAL6200 is light blue): same legs as any LED, long = +, short and flat edge = −.','Its 940 nm light is invisible to your eyes: look at it through a phone camera to see it blink.'),
bc547:n=>P(to92(n.replace(/ .*/,''),['C','B','E'],[G,'#fde047',G]),'NPN transistor in a black half-round TO-92 case. Hold it <b>flat face towards you</b>, legs down: <b>C B E</b> from left to right.','The name is printed on the flat face (BC547B, BC549C…). Base B in the middle.'),
ss8050:n=>P(to92('SS8050',['E','B','C'],[G,'#fde047',G]),'NPN transistor for bigger currents (1.5 A). Same TO-92 case as the BC547 but the legs are <b>E B C</b>, flat face towards you.','Easy to mix up with a BC547: read the flat face before plugging it in.'),
lm35:n=>P(to92('LM35DZ',['+Vs','Vout','GND'],[RED,'#fde047',BLUE]),'Temperature sensor in a TO-92 case, like a transistor. Flat face towards you: <b>+Vs · Vout · GND</b>. Vout = 10 mV per °C.','The ST039 module carries the same chip, with its 3 pins labelled on the board.'),
'1n4007':n=>P(diode('#111827','#cbd5e1','1N4007'),'Power diode: black body, <b>grey band = cathode (−)</b>. Current only flows from the plain end to the band end.','Across a coil (relay, motor), the band goes to the + side.'),
'1n4148':n=>P(diode('rgba(251,146,60,.55)','#111827','1N4148'),'Small signal diode: a tiny <b>orange glass</b> body with a <b>black band = cathode (−)</b>.','The printing is tiny: the black band is what counts.'),
button:n=>P(S(96,`<rect x="50" y="14" width="70" height="60" rx="4" fill="#1f2937" stroke="#64748b"/><circle cx="85" cy="44" r="18" fill="#374151" stroke="#94a3b8"/>`+
  [[50,22],[120,22],[50,66],[120,66]].map(([x,y])=>L(x,y,x<85?38:132,y)).join('')+`<path d="M44 66L126 22" stroke="#fde047" stroke-width="1.5" stroke-dasharray="4 3"/>`+
  T(85,92,'diagonal legs = always across the switch','#fde047',8)),'Push button with 4 legs. The legs come in <b>pairs that are always connected</b>; pressing joins the two pairs.','Not sure which pair is which? Use two <b>diagonally opposite</b> legs: they are always on different sides of the switch. Or place it across the middle gap.'),
pot:n=>P(S(88,`<circle cx="85" cy="34" r="26" fill="#334155" stroke="#64748b"/><circle cx="85" cy="34" r="10" fill="#94a3b8"/><path d="M85 34V24" stroke="#1f2937" stroke-width="3"/>`+
  L(65,58,65,74)+L(85,58,85,74)+L(105,58,105,74)+T(62,85,'end',G,9,'end')+T(85,85,'wiper','#fde047',9,'middle',800)+T(108,85,'end',G,9,'start')),'Potentiometer: 3 legs. The <b>middle leg is the wiper</b> (the part that moves); the outer legs are the two ends of the track.','The value is printed on it (B10K = 10 kΩ, B = linear, A = logarithmic for volume). Swap the outer legs and the knob works the other way.'),
trimmer:n=>P(S(84,`<rect x="62" y="10" width="46" height="46" rx="4" fill="#2563eb" stroke="#1e3a8a"/><circle cx="85" cy="30" r="12" fill="#e2e8f0"/><path d="M78 30H92M85 23V37" stroke="#1e3a8a" stroke-width="3"/>`+T(85,52,'103','#e2e8f0',9,'middle',800)+
  L(70,56,70,70)+L(85,56,85,70)+L(100,56,100,70)+T(85,81,'end · wiper · end',MUT,9)),'Trimmer: a small (often blue) potentiometer set with a screwdriver. Its code works like a capacitor’s: <b>103 = 10 + 3 zeros Ω = 10 kΩ</b>.','Middle leg = wiper. Turn it gently, it is meant to be set once.'),
relay:n=>P(S(96,`<rect x="40" y="6" width="90" height="62" rx="3" fill="#1d4ed8" stroke="#1e3a8a"/>`+T(85,22,'SRD-05VDC-SL-C','#e2e8f0',8,'middle',700)+
  `<rect x="52" y="32" width="18" height="24" fill="none" stroke="#e2e8f0"/>`+T(61,64,'coil','#e2e8f0',7)+`<path d="M92 50L110 36" stroke="#e2e8f0" stroke-width="1.5"/>`+T(90,62,'COM','#e2e8f0',7)+T(118,38,'NO','#e2e8f0',7)+T(118,58,'NC','#e2e8f0',7)+
  T(85,84,'the pins are drawn on top',MUT,9)),'Relay: a box (often blue) with a <b>diagram printed on top</b>: the 2 <b>coil</b> pins, <b>COM</b>, <b>NO</b> (normally open: joined to COM only when the coil is powered) and <b>NC</b> (normally closed).','The coil voltage is printed: 05VDC = 5 V coil, 12VDC = 12 V. Always a diode across the coil (band to +).'),
buzzer:n=>P(S(96,`<ellipse cx="45" cy="30" rx="30" ry="9" fill="#111827" stroke="#64748b"/><rect x="15" y="30" width="60" height="26" fill="#111827"/><ellipse cx="45" cy="56" rx="30" ry="9" fill="#111827" stroke="#64748b"/>`+T(45,34,'+','#e2e8f0',12,'middle',800)+L(36,64,36,84)+L(54,64,54,78)+T(45,94,'active: sealed',MUT,9)+
  `<ellipse cx="125" cy="30" rx="30" ry="9" fill="#111827" stroke="#64748b"/><rect x="95" y="30" width="60" height="26" fill="#111827"/><ellipse cx="125" cy="56" rx="30" ry="9" fill="#15803d" stroke="#64748b"/>`+L(116,64,116,80)+L(134,64,134,80)+T(125,94,'passive: green board',MUT,9)),
  'Two buzzers look alike. <b>Active</b>: beeps by itself on DC, sealed black bottom, a <b>+</b> and a longer + leg (often a sticker on top). <b>Passive</b>: you see a <b>green board</b> underneath, legs the same length; it needs a tone (555, Arduino).','Test: 5 V for a second. A steady beep = active, a click = passive.'),
piezo:n=>P(S(80,`<circle cx="70" cy="40" r="32" fill="#b45309" stroke="#78350f"/><circle cx="70" cy="40" r="20" fill="#e5e7eb"/><path d="M80 34Q120 20 160 24" stroke="#ef4444" stroke-width="2.5" fill="none"/><path d="M60 46Q110 70 160 60" stroke="#111827" stroke-width="2.5" fill="none"/>`),
  'Piezo disc: a thin brass disc with a white ceramic centre and 2 wires. It clicks with each voltage change, so it needs a tone like a passive buzzer.','Glue or tape it to a box to make it much louder.'),
speaker:n=>P(S(84,`<circle cx="70" cy="42" r="34" fill="#1f2937" stroke="#64748b"/><circle cx="70" cy="42" r="24" fill="#374151"/><circle cx="70" cy="42" r="8" fill="#111827"/><rect x="108" y="30" width="12" height="7" fill="#cbd5e1"/><rect x="108" y="48" width="12" height="7" fill="#cbd5e1"/>`+T(128,37,'+',RED,11,'start',800)+T(128,56,'−',G,11,'start',800)),
  'Speaker: a paper or plastic cone, a magnet at the back and 2 terminals. The <b>impedance is printed on the magnet</b> (8 Ω) with the power (0.5 W).','The + (red dot) only matters with two speakers. Never connect it straight to a 555 or a battery: a capacitor in series.'),
quartz:n=>P(S(80,`<rect x="74" y="8" width="22" height="46" rx="10" fill="#cbd5e1" stroke="#64748b"/>`+T(85,34,'32.768','#334155',7,'middle',700)+L(80,54,80,76,G,2)+L(90,54,90,76,G,2)),
  'Watch quartz: a tiny silver cylinder (about 2 × 6 mm) with 2 very thin legs. <b>No polarity</b>.','The legs are fragile: bend them once, gently, near the body. Its 32.768 kHz is 2¹⁵ ticks per second.'),
ldr:n=>P(S(80,`<circle cx="85" cy="32" r="24" fill="#fbbf24" stroke="#92400e"/><path d="M68 24H100V30H70V36H100V42H68" fill="none" stroke="#7c2d12" stroke-width="2.5"/>`+L(76,56,76,78)+L(94,56,94,78)),
  'LDR (photoresistor): a small disc with a <b>wavy track</b> on its face and 2 legs. <b>No polarity</b>.','More light = lower resistance: from about 1 MΩ in the dark to a few hundred Ω in sunlight.'),
batt9:n=>P(S(96,`<rect x="50" y="22" width="70" height="70" rx="4" fill="#1f2937" stroke="#64748b"/><circle cx="70" cy="16" r="6" fill="#cbd5e1"/><path d="M93 10h14l5 6-5 6H93l-5-6z" fill="#cbd5e1"/>`+T(70,44,'+',RED,13,'middle',800)+T(100,44,'−',BLUE,13,'middle',800)+
  `<path d="M70 80Q30 80 10 92" stroke="#ef4444" stroke-width="3" fill="none"/><path d="M100 80Q140 80 160 92" stroke="#111827" stroke-width="3" fill="none"/>`+T(85,70,'clip wires',MUT,8)),
  '9 V battery: the <b>small round</b> snap is <b>+</b>, the larger hexagonal one is −. On the clip: <b>red wire = +</b>, black = −.','Connect it last, and never let the two snaps touch a metal object in a pocket.'),
motor:n=>P(S(70,`<rect x="40" y="14" width="80" height="40" rx="8" fill="#cbd5e1" stroke="#64748b"/><rect x="120" y="30" width="30" height="5" fill="${G}"/><rect x="28" y="20" width="12" height="6" fill="#f59e0b"/><rect x="28" y="42" width="12" height="6" fill="#f59e0b"/>`+T(80,40,'M','#334155',13,'middle',800)),
  'Small DC motor: a metal can, a shaft at the front and 2 tabs at the back. <b>Swap the 2 wires and it turns the other way</b> (a red dot sometimes marks +).','It draws a big current at start: drive it through a transistor, never straight from a chip pin, with a diode across it.'),
jack:n=>P(S(70,`<rect x="10" y="26" width="60" height="18" rx="3" fill="#cbd5e1"/><rect x="70" y="28" width="4" height="14" fill="#111827"/><rect x="74" y="28" width="60" height="14" fill="#cbd5e1"/><rect x="134" y="28" width="4" height="14" fill="#111827"/><path d="M138 28h14l8 7-8 7h-14z" fill="#cbd5e1"/>`+
  T(166,60,'tip = signal','#fde047',9,'end',700)+T(60,60,'sleeve = ground',BLUE,9,'middle',700)),'6.35 mm mono jack: the <b>tip</b> carries the guitar signal, the long <b>sleeve</b> is ground.','On the female socket: the lug touching the tip = signal, the lug on the metal frame = ground. Check with a multimeter (beep mode).'),
sc39:n=>P(S(118,`<rect x="50" y="18" width="70" height="82" rx="3" fill="#1f2937" stroke="#64748b"/>`+
  ['M64 28H96','M98 30V56','M98 62V88','M64 90H96','M62 62V88','M62 30V56','M64 59H96'].map(d=>`<path d="${d}" stroke="#ef4444" stroke-width="5" stroke-linecap="round" opacity=".85"/>`).join('')+`<circle cx="108" cy="92" r="3" fill="#ef4444"/>`+
  ['e','d','C','c','DP'].map((s,i)=>T(58+i*14,112,s,s==='C'?BLUE:MUT,8,'middle',s==='C'?800:400)+L(58+i*14,100,58+i*14,104,G,2)).join('')+
  ['g','f','C','a','b'].map((s,i)=>T(58+i*14,9,s,s==='C'?BLUE:MUT,8,'middle',s==='C'?800:400)+L(58+i*14,14,58+i*14,18,G,2)).join('')+T(30,112,'pin 1',MUT,8)+T(30,9,'pin 10',MUT,8)),
  '7-segment display, common cathode: dot (DP) at the <b>bottom right</b>. Bottom pins 1–5 = e, d, <b>COM</b>, c, DP; top pins 10–6 = g, f, <b>COM</b>, a, b.','The two COM pins (3 and 8) go to ground; each segment needs its own resistor.'),
dc10g:n=>P(S(96,`<rect x="30" y="18" width="110" height="58" rx="3" fill="#1f2937" stroke="#64748b"/><path d="M30 76l8-8V76z" fill="#fde047"/>`+[...Array(10)].map((_,i)=>`<rect x="${38+i*10.5}" y="28" width="7" height="38" fill="#22c55e" opacity=".8"/>`).join('')+
  T(85,12,'top row: cathodes 20 → 11 (−)',BLUE,8)+T(85,90,'bottom row: anodes 1 → 10 (+)',RED,8)+T(24,80,'1','#fde047',9,'end',800)),
  'Bar graph: 10 LEDs in one block, 20 pins. Pin 1 is at the <b>marked corner</b>: bottom row = the 10 <b>anodes</b> (pins 1–10), top row = their cathodes (pin 20 above pin 1).','No common pin: each bar is a separate LED and needs its own resistor (or a resistor network).'),
tsop:n=>P(S(92,`<rect x="60" y="10" width="50" height="46" rx="3" fill="#111827" stroke="#64748b"/><circle cx="85" cy="30" r="12" fill="#1f2937" stroke="#475569"/>`+
  [['OUT','#fde047'],['GND',BLUE],['Vs',RED]].map(([l,c],i)=>L(70+i*15,56,59+i*26,68)+L(59+i*26,68,59+i*26,76)+T(59+i*26,88,l,c,9,'middle',800)).join('')),
  'IR receiver: a black block with a <b>dome</b>. Dome facing you, legs down: <b>OUT · GND · Vs</b>. OUT goes low while it sees 38 kHz infrared.','Different makers order the legs differently: check the datasheet of the exact reference.'),
rnet:n=>P(S(70,`<rect x="18" y="12" width="134" height="26" rx="3" fill="#111827" stroke="#64748b"/><circle cx="27" cy="25" r="3" fill="#e2e8f0"/>`+T(92,30,'A471J','#e2e8f0',10,'middle',700)+[...Array(9)].map((_,i)=>L(27+i*14.5,38,27+i*14.5,54,G,2)).join('')+T(27,66,'pin 1 = common',BLUE,9,'start',800)),
  'Resistor network: a flat black strip with 9 pins = 8 resistors joined at one end. The <b>dot marks pin 1, the common pin</b>. Code 471 = 47 + 1 zero = 470 Ω.','Common pin to + or ground, the 8 other pins each act as one resistor.'),
inductor:n=>P(S(50,L(0,24,40,24)+L(130,24,170,24)+`<rect x="40" y="10" width="90" height="28" rx="12" fill="#15803d" stroke="#64748b"/>`+['#7c3f12','#111827','#f97316','#cbd5e1'].map((c,i)=>`<rect x="${54+i*14}" y="10" width="7" height="28" fill="${c}"/>`).join('')),
  'Small inductor: often looks like a fat <b>green resistor</b> with colour bands, read in µH: brown black orange = 10 000 µH = 10 mH. Radial ones are small drums with a printed code (103 = 10 mH).','A relay coil is an inductor too.'),
cell:n=>P(S(60,`<rect x="20" y="14" width="124" height="32" rx="6" fill="#16a34a" stroke="#14532d"/><rect x="144" y="22" width="8" height="16" rx="2" fill="#cbd5e1"/>`+T(84,34,'18650 · 3.7 V','#e2e8f0',10,'middle',700)+T(158,12,'+',RED,12,'middle',800)+T(12,12,'−',BLUE,12,'middle',800)),
  '18650 Li-ion cell (18 mm × 65 mm): the end with the <b>button is +</b>, the flat end is −. 3.7 V nominal, 4.2 V full.','Never short it: it can give many amps and heat up a wire instantly.'),
};
// chips: one generic DIP drawing per chip, with its + (red) and ground (blue) pins
Object.keys(PINS).forEach(c=>D[c]=n=>P(dip(c),`<b>${c}</b> (${CHIPTXT[c]}): ${PINS[c]}-pin chip. Hold it with the <b>notch</b> (or dot) on the left: <b>pin 1 is bottom-left</b>, then count anticlockwise. ${PWRTXT[c]||`Pin ${POW[c][0]} = + (red), pin ${POW[c][1]} = ground (blue)`}.`,'Its name is printed on top (with maker letters around it: NE555P, HCF4017BE, CD4511BE…). Plug it across the middle gap of the breadboard.'));
return D;})();
