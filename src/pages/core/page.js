// ===== Core ideas page: 7 small interactive illustrations =====
sectionMenu('core-menu');
const coOn=c=>c&&c.offsetParent;
const coVcol=(v,max=9)=>{const k=Math.max(0,Math.min(1,v/max)),a=[71,85,105],b=[239,68,68];return 'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*k)).join(',')+')';};
const coF=(v,u)=>u==='mA'?(v>=1000?'> 1 A!':v<0.01&&v>0?'≈ 0 mA':(+v.toFixed(v<10?2:0))+' mA'):u==='b'?(v>4.5?'HIGH':'LOW'):(+v.toFixed(1))+' V';
// a scrolling chart: lanes of {lab,col,get,lo,hi,u,refs}
function coChart(ctx,hist,tNow,x0,x1,top,bot,lanes,span=6){const n=lanes.length,gap=10,lh=(bot-top-gap*(n-1))/n,X=t=>x1-(tNow-t)/span*(x1-x0),s=hist[hist.length-1];
  lanes.forEach((L,i)=>{const y0=top+i*(lh+gap),yt=y0+18,yb=y0+lh-4,Y=v=>yb-(Math.max(L.lo,Math.min(L.hi,v))-L.lo)/(L.hi-L.lo)*(yb-yt);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0,y0,x1-x0,lh);
    txt(ctx,L.lab+(s?': '+coF(L.get(s),L.u):''),x0+5,y0+13,L.col,11,'left');
    if(L.u!=='b')[L.lo,L.hi].forEach(v=>txt(ctx,coF(v,L.u),x0-4,Y(v)+3,PAL.muted2,9,'right'));
    ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.strokeStyle=PAL.amber;
    (L.refs||[]).forEach(([v,lab])=>{ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();txt(ctx,lab,x1-4,Y(v)-3,PAL.amber,9,'right');txt(ctx,coF(v,'V'),x0-4,Y(v)+3,PAL.amber,9,'right');});
    ctx.setLineDash([]);
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,lh);ctx.clip();ctx.strokeStyle=L.col;ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    hist.forEach((h,k)=>{const xx=X(h.t),yy=Y(L.get(h));k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.stroke();ctx.restore();});
  txt(ctx,'← '+span+' s ago',x0,bot+14,PAL.muted2,9,'left');txt(ctx,'now',x1,bot+14,PAL.muted2,9,'right');}
const coPush=(h,s,span=6)=>{h.push(s);while(h.length&&h[0].t<s.t-span)h.shift();};
const coSc=(ctx,k,ax,ay,bx,by,o={})=>{const mx=(ax+bx)/2,my=(ay+by)/2,sc=0.8,{label,...r}=o;ctx.save();ctx.translate(mx,my);ctx.scale(sc,sc);
  part(ctx,k,(ax-mx)/sc,(ay-my)/sc,(bx-mx)/sc,(by-my)/sc,r);ctx.restore();};
const coGnd=(ctx,x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(0.8,0.8);gndSym(ctx,0,0);ctx.restore();};
const coNd=(ctx,x,y)=>{ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();};

// ---------- 1. voltage = height: a probe walks around battery → R → LED → switch ----------
(function(){const c=$('coVolt');const ctx=c.getContext('2d');
  const RS=[[470,'470 Ω'],[1000,'1 kΩ'],[10000,'10 kΩ']],S={closed:true,R:470,p:0,off:0};
  choices('coVsw',['closed (conducting)','open'],0,i=>{S.closed=!i;});
  choices('coVr',RS.map(r=>r[1]),0,i=>{S.R=RS[i][0];});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    const I=S.closed?(9-2-0.1)/S.R:0,v2=S.closed?2.1:9,v3=S.closed?0.1:7.5;
    // the walk: [points, voltage at start, at end, name]
    const segs=[[[[60,90],[60,60],[140,60]],9,9,'the + wire'],[[[140,60],[240,60]],9,v2,'the resistor'],[[[240,60],[340,60],[340,90]],v2,v2,'the wire between R and LED'],
      [[[340,90],[340,170]],v2,v3,'the LED'],[[[340,170],[340,190]],v3,v3,'the wire between LED and switch'],[[[340,190],[340,260]],v3,0,'the switch'],
      [[[340,260],[340,290],[60,290],[60,250]],0,0,'the ground wire'],[[[60,250],[60,90]],0,9,'the battery (the pump lifts it)']];
    const len=pts=>pts.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0),L=segs.map(s=>len(s[0])),tot=L.reduce((a,b)=>a+b,0);
    // wires coloured by their node voltage
    W(ctx,[[60,90],[60,60],[140,60]],coVcol(9),4);W(ctx,[[240,60],[340,60],[340,90]],coVcol(v2),4);W(ctx,[[340,170],[340,190]],coVcol(v3),4);W(ctx,[[340,260],[340,290],[60,290],[60,250]],coVcol(0),4);
    if(I>0){S.off+=dt*Math.min(80,I*1000*6);dots(ctx,[[60,90],[60,60],[340,60],[340,290],[60,290],[60,250]],S.off,'rgba(251,191,36,.55)');}
    coSc(ctx,'batt',60,90,60,250);coSc(ctx,'res',140,60,240,60,{col:PAL.ink2});coSc(ctx,'led',340,90,340,170,{glow:S.closed?Math.min(1,I*1000/12):0});
    coSc(ctx,'switch',340,190,340,260,{closed:S.closed});coGnd(ctx,200,290);
    txt(ctx,'+9 V',96,52,PAL.redSoft,11);txt(ctx,coF(v2),290,52,PAL.ink,11);txt(ctx,coF(v3),352,184,PAL.ink,11,'left');txt(ctx,'0 V (ground)',200,312,PAL.muted,11);
    txt(ctx,'9 V battery',80,196,PAL.ink,11,'left');txt(ctx,S.R>=1000?(S.R/1000)+' kΩ':S.R+' Ω',190,40,PAL.ink,11);
    txt(ctx,'drop '+coF(9-v2),190,92,PAL.amber,11);txt(ctx,'drop '+coF(v2-v3),356,134,PAL.amber,11,'left');txt(ctx,'drop '+coF(v3),356,229,PAL.amber,11,'left');
    txt(ctx,'LED',318,134,PAL.muted,10,'right');txt(ctx,'switch',318,229,PAL.muted,10,'right');
    txt(ctx,'current: '+(I?(I*1000).toFixed(1)+' mA':'0 (the loop is open)'),200,240,I?PAL.yellow:PAL.muted,12);
    // probe position
    S.p=(S.p+dt*0.07)%1;let d=S.p*tot,k=0;while(d>L[k]){d-=L[k];k++;}
    const sg=segs[k],f=d/L[k],pts=sg[0];let dd=d,px=pts[0][0],py=pts[0][1];
    for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(dd<=l){px=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*dd/l;py=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*dd/l;break;}dd-=l;}
    const vp=sg[1]+(sg[2]-sg[1])*f;
    ctx.strokeStyle=PAL.yellow;ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,8,0,7);ctx.stroke();
    // the height profile
    const x0=440,x1=785,yT=50,yB=280,Xp=s=>x0+s*(x1-x0),Yp=v=>yB-v/9*(yB-yT);
    ctx.fillStyle=PAL.panel;ctx.fillRect(x0-10,yT-30,x1-x0+20,yB-yT+50);
    txt(ctx,'height (voltage) along the loop',x0,yT-12,PAL.ink,12,'left');
    [0,2,4,6,8].forEach(v=>{ctx.strokeStyle='rgba(148,163,184,.15)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,Yp(v));ctx.lineTo(x1,Yp(v));ctx.stroke();txt(ctx,v+' V',x0-4,Yp(v)+3,PAL.muted2,9,'right');});
    let s0=0;segs.forEach((sg,i)=>{const s1=s0+L[i]/tot,part=sg[1]!==sg[2]||i===7;
      ctx.strokeStyle=i===7?PAL.blue:part?PAL.amber:coVcol(sg[1]);ctx.lineWidth=part?2.5:4;ctx.setLineDash(i===7?[5,4]:[]);
      ctx.beginPath();ctx.moveTo(Xp(s0),Yp(sg[1]));ctx.lineTo(Xp(s1),Yp(sg[2]));ctx.stroke();ctx.setLineDash([]);
      const short={1:'R',3:'LED',5:'switch',7:'battery'}[i];if(short)txt(ctx,short,(Xp(s0)+Xp(s1))/2,Math.min(yB+14,Math.max(Yp(sg[1]),Yp(sg[2]))+14),i===7?PAL.blue:PAL.amber,10);
      s0=s1;});
    const sp=(L.slice(0,k).reduce((a,b)=>a+b,0)+d)/tot;ctx.fillStyle=PAL.yellow;ctx.beginPath();ctx.arc(Xp(sp),Yp(vp),6,0,7);ctx.fill();
    txt(ctx,'probe: '+coF(vp)+' on '+sg[3],x0,yB+36,PAL.yellow,12,'left');});
})();

// ---------- 2. current needs a loop: pull-up + button + chip input ----------
(function(){const c=$('coPath');const ctx=c.getContext('2d');const S={btn:false,wire:false,t:0,off:0,h:[]};
  hold('coPbtn',on=>{S.btn=on;});choices('coPr',['a 10 kΩ resistor','a plain wire'],0,i=>{S.wire=!!i;});
  loop(dt=>{if(!coOn(c))return;S.t+=dt;ctx.clearRect(0,0,c.width,c.height);
    const short=S.btn&&S.wire,I=S.btn?(S.wire?9/0.2:9/10000):0,vin=S.btn?0:9;
    coPush(S.h,{t:S.t,vin,i:I*1000});
    if(I>0){S.off+=dt*Math.min(90,8+Math.log10(I*1000+1)*40);dots(ctx,[[150,40],[150,250]],S.off,short?'rgba(239,68,68,.9)':'rgba(251,191,36,.7)');}
    W(ctx,[[40,40],[150,40]],coVcol(9),4);txt(ctx,'+9 V',40,30,PAL.redSoft,12,'left');
    if(S.wire)W(ctx,[[150,40],[150,150]],coVcol(vin),4);else{W(ctx,[[150,40],[150,55]],coVcol(9),4);coSc(ctx,'res',150,55,150,135,{col:PAL.ink2});W(ctx,[[150,135],[150,150]],coVcol(vin),4);txt(ctx,'10 kΩ',172,99,PAL.ink,11,'left');}
    W(ctx,[[150,150],[300,150]],coVcol(vin),4);coNd(ctx,150,150);
    coSc(ctx,'switch',150,150,150,235,{closed:S.btn});W(ctx,[[150,235],[150,250]],coVcol(0),4);coGnd(ctx,150,250);txt(ctx,'button',126,196,PAL.muted,11,'right');
    // the chip
    ctx.fillStyle=PAL.chip;ctx.fillRect(300,105,120,90);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(300,105,120,90);
    txt(ctx,'chip input',360,128,PAL.ink,12);txt(ctx,'(555 pin 4)',360,144,PAL.muted,10);txt(ctx,'sees '+coF(vin),360,170,vin>4.5?PAL.good:PAL.amber,13);
    txt(ctx,'into the pin: ≈ 0.000001 mA',225,140,PAL.muted2,10);
    if(short){const g=ctx.createRadialGradient(150,150,4,150,150,90);g.addColorStop(0,'rgba(239,68,68,.55)');g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.fillRect(60,60,180,180);
      txt(ctx,'💥 SHORT CIRCUIT',150,280,PAL.bad,14);}
    else txt(ctx,S.btn?'current: +9 V → 10 kΩ → button → ground':'button released: no loop, no current',150,282,S.btn?PAL.yellow:PAL.muted,11);
    coChart(ctx,S.h,S.t,470,790,10,270,[{lab:'the input pin (node voltage)',col:PAL.cyan,get:h=>h.vin,lo:0,hi:9,u:'V'},{lab:'current from +9 V',col:PAL.pink,get:h=>h.i,lo:0,hi:S.wire?60:1.2,u:'mA'}]);});
})();

// ---------- 3. the load decides the current ----------
(function(){const c=$('coLoad');const ctx=c.getContext('2d');
  const LD=[['555 chip itself',5,PAL.violet],['LED on 555 pin 3',11,PAL.bad],['4017 + its LED',9,PAL.good],['small motor',200,PAL.blue]],on=[true,true,false,false];let off=0;
  const box=$('coLoads');LD.forEach((l,i)=>{const b=document.createElement('button');b.textContent=(on[i]?'✓ ':'')+l[0]+' ('+l[1]+' mA)';b.className=on[i]?'active':'';
    b.onclick=()=>{on[i]=!on[i];b.className=on[i]?'active':'';b.textContent=(on[i]?'✓ ':'')+l[0]+' ('+l[1]+' mA)';};box.appendChild(b);});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    const Itot=LD.reduce((a,l,i)=>a+(on[i]?l[1]:0),0),Vb=9-Itot/1000*1.5;off+=dt;
    W(ctx,[[80,50],[560,50]],coVcol(9),4);W(ctx,[[80,260],[560,260]],coVcol(0),4);txt(ctx,'+',70,54,PAL.redSoft,14,'right');txt(ctx,'−',70,264,PAL.muted,14,'right');
    coSc(ctx,'batt',80,50,80,260);txt(ctx,'9 V battery',92,180,PAL.ink,11,'left');txt(ctx,'≈ 500 mAh',92,196,PAL.muted,10,'left');
    LD.forEach((l,i)=>{const x=230+i*100;
      if(on[i]){dots(ctx,[[x,50],[x,110]],off*Math.min(90,10+l[1]*0.4),'rgba(251,191,36,.7)');dots(ctx,[[x,190],[x,260]],off*Math.min(90,10+l[1]*0.4),'rgba(251,191,36,.7)');}
      W(ctx,[[x,50],[x,110]],on[i]?PAL.ink2:PAL.slateDark,3);W(ctx,[[x,190],[x,260]],on[i]?PAL.ink2:PAL.slateDark,3);coNd(ctx,x,50);coNd(ctx,x,260);
      ctx.fillStyle=on[i]?PAL.raised:PAL.canvas;ctx.fillRect(x-42,110,84,80);ctx.strokeStyle=on[i]?l[2]:PAL.slateDark;ctx.lineWidth=2;ctx.strokeRect(x-42,110,84,80);
      const w=l[0].split(' ');txt(ctx,w.slice(0,2).join(' '),x,140,on[i]?PAL.ink:PAL.muted2,11);txt(ctx,w.slice(2).join(' '),x,155,on[i]?PAL.ink:PAL.muted2,11);
      txt(ctx,on[i]?l[1]+' mA':'off',x,178,on[i]?l[2]:PAL.muted2,12);});
    // stacked bar of the currents
    const bx=600,bw=40,bt=40,bb=250,mx=250,Yb=v=>bb-Math.min(v,mx)/mx*(bb-bt);let acc=0;
    ctx.fillStyle=PAL.panel;ctx.fillRect(bx,bt,bw,bb-bt);
    LD.forEach((l,i)=>{if(!on[i])return;ctx.fillStyle=l[2];ctx.fillRect(bx,Yb(acc+l[1]),bw,Yb(acc)-Yb(acc+l[1]));acc+=l[1];});
    ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(bx,bt,bw,bb-bt);txt(ctx,'0',bx-4,bb+3,PAL.muted2,9,'right');txt(ctx,mx+' mA',bx-4,bt+3,PAL.muted2,9,'right');
    txt(ctx,'total from the battery',bx+52,70,PAL.muted,11,'left');txt(ctx,Itot+' mA',bx+52,94,PAL.yellow,20,'left');
    txt(ctx,'battery voltage',bx+52,130,PAL.muted,11,'left');txt(ctx,coF(Vb),bx+52,152,Itot>100?PAL.bad:PAL.ink,16,'left');
    txt(ctx,'lasts about',bx+52,188,PAL.muted,11,'left');txt(ctx,Itot?(500/Itot>=10?Math.round(500/Itot):(500/Itot).toFixed(1))+' h':'years',bx+52,210,PAL.ink,16,'left');
    if(Itot>100)txt(ctx,'sags: internal resistance',bx+52,236,PAL.bad,10,'left');
    txt(ctx,'Each part takes its own current; they add up.',320,290,PAL.muted,12);});
})();

// ---------- 4. inputs listen: floating, pull-down, pull-up, hand nearby ----------
(function(){const c=$('coIO');const ctx=c.getContext('2d');const S={mode:0,hand:false,v:4,t:0,h:[],acc:0};
  choices('coIn',['nothing (floating)','10 kΩ to ground (pull-down)','10 kΩ to +9 V (pull-up)'],0,i=>{S.mode=i;});hold('coHand',on=>{S.hand=on;});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    S.acc+=dt;while(S.acc>=0.002){S.acc-=0.002;S.t+=0.002;
      if(S.mode===0){S.v+=(Math.random()-0.5)*0.35+(4.5-S.v)*0.002;if(S.hand)S.v=4.5+4.2*Math.sin(2*Math.PI*50*S.t)+(Math.random()-0.5);S.v=Math.max(0,Math.min(9,S.v));}
      else S.v=(S.mode===1?0:9)+(S.hand?0.03*Math.sin(2*Math.PI*50*S.t):0);
      if(Math.round(S.t/0.002)%3===0)coPush(S.h,{t:S.t,v:S.v});}
    ctx.fillStyle=PAL.chip;ctx.fillRect(250,90,140,110);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(250,90,140,110);
    txt(ctx,'chip',320,115,PAL.ink,13);txt(ctx,'input: "above 4.5 V?"',320,140,PAL.muted,10);
    const hi=S.v>4.5;txt(ctx,'reads '+(hi?'HIGH':'LOW'),320,176,S.mode===0?PAL.bad:hi?PAL.good:PAL.cyan,15);
    W(ctx,[[160,145],[250,145]],coVcol(S.v),4);coNd(ctx,160,145);txt(ctx,coF(S.v),205,137,PAL.ink,11);
    if(S.mode===0){txt(ctx,'not connected',150,149,PAL.amber,11,'right');txt(ctx,'stray charges push it around',150,165,PAL.muted2,10,'right');}
    else if(S.mode===1){coSc(ctx,'res',160,145,160,225,{col:PAL.ink2});coGnd(ctx,160,227);txt(ctx,'10 kΩ',140,189,PAL.ink,11,'right');}
    else{coSc(ctx,'res',160,145,160,65,{col:PAL.ink2});txt(ctx,'+9 V',160,56,PAL.redSoft,11);txt(ctx,'10 kΩ',140,109,PAL.ink,11,'right');}
    if(S.hand){txt(ctx,'✋',100,60,PAL.white,34);txt(ctx,'50 Hz from the house wiring',100,262,PAL.amber,10);}
    coChart(ctx,S.h,S.t,470,790,10,270,[{lab:'input voltage',col:PAL.cyan,get:h=>h.v,lo:0,hi:9,u:'V',refs:[[4.5,'the mark']]},{lab:'what the chip reads',col:PAL.good,get:h=>h.v>4.5?9:0,lo:0,hi:9,u:'b'}]);
    txt(ctx,S.mode===0?'Floating: the reading is random.':'Held: a steady, known reading.',250,240,S.mode===0?PAL.bad:PAL.good,12,'left');});
})();

// ---------- 5. a capacitor takes time to fill ----------
(function(){const c=$('coCap');const ctx=c.getContext('2d');const C=100e-6,RS=[[10e3,'10 kΩ (R×C = 1 s)'],[47e3,'47 kΩ (R×C = 4.7 s)']],S={chg:true,R:10e3,vc:0,t:0,h:[],off:0,t0:0};
  choices('coCsw',['to +9 V: fill','to ground: empty'],0,i=>{S.chg=!i;S.t0=S.t;});choices('coCr',RS.map(r=>r[1]),0,i=>{S.R=RS[i][0];});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    const n=Math.ceil(dt/0.002);for(let k=0;k<n;k++){const h=dt/n,vs=S.chg?9:0;S.vc+=(vs-S.vc)/(S.R*C)*h;S.t+=h;}
    const vs=S.chg?9:0,I=(vs-S.vc)/S.R,vr=vs-S.vc;coPush(S.h,{t:S.t,vc:S.vc,i:I*1000});
    // schematic: a two-way switch, R, C
    txt(ctx,'+9 V',40,74,PAL.redSoft,12,'left');coNd(ctx,70,80);coNd(ctx,70,200);coGnd(ctx,70,206);txt(ctx,'0 V',40,204,PAL.muted,12,'left');
    W(ctx,[[110,140],S.chg?[72,84]:[72,196]],PAL.ink2,3);coNd(ctx,110,140);
    W(ctx,[[110,140],[125,140]],coVcol(vs),3);coSc(ctx,'res',125,140,205,140,{col:PAL.ink2});txt(ctx,S.R/1000+' kΩ',165,122,PAL.ink,11);
    W(ctx,[[205,140],[235,140]],coVcol(S.vc),4);coNd(ctx,235,140);coSc(ctx,'cap',235,140,235,215,{col:coVcol(S.vc)});coGnd(ctx,235,217);txt(ctx,'100 µF',252,182,PAL.ink,11,'left');
    if(Math.abs(I)>1e-5){S.off+=dt*Math.min(60,Math.abs(I)*1000*60)*(I>0?1:-1);dots(ctx,[[110,140],[235,140]],S.off,'rgba(251,191,36,.7)');}
    // the tank
    const tx=300,tw=70,tt=60,tb=240,lv=S.vc/9;ctx.fillStyle=PAL.panel;ctx.fillRect(tx,tt,tw,tb-tt);
    ctx.fillStyle=PAL.water;ctx.fillRect(tx,tb-lv*(tb-tt),tw,lv*(tb-tt));ctx.strokeStyle=PAL.slate;ctx.lineWidth=2;ctx.strokeRect(tx,tt,tw,tb-tt);
    txt(ctx,'the tank',tx+tw/2,tt-8,PAL.muted,11);txt(ctx,coF(S.vc),tx+tw/2,Math.max(tt+18,tb-lv*(tb-tt)-6),PAL.white,12);
    // the share of the push
    const bx=400,bw=32,Yb=v=>tb-v/9*(tb-tt);ctx.fillStyle=PAL.panel;ctx.fillRect(bx,tt,bw,tb-tt);
    ctx.fillStyle=PAL.water;ctx.fillRect(bx,Yb(S.vc),bw,tb-Yb(S.vc));
    if(S.chg){ctx.fillStyle=PAL.amber;ctx.fillRect(bx,tt,bw,Yb(S.vc)-tt);}
    ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(bx,tt,bw,tb-tt);txt(ctx,'9 V shared',bx+bw/2,tt-8,PAL.muted,11);
    if(S.chg){txt(ctx,'R: '+coF(vr),bx+bw+6,(tt+Yb(S.vc))/2+4,PAL.amber,11,'left');}
    txt(ctx,'C: '+coF(S.vc),bx+bw+6,(tb+Yb(S.vc))/2+4,PAL.blue,11,'left');
    txt(ctx,S.chg?'filling: '+(I*1000).toFixed(2)+' mA':'emptying: '+(-I*1000).toFixed(2)+' mA',165,270,PAL.yellow,12);
    txt(ctx,'time since switching: '+(S.t-S.t0).toFixed(1)+' s = '+((S.t-S.t0)/(S.R*C)).toFixed(1)+' × R×C',30,300,PAL.muted,12,'left');
    coChart(ctx,S.h,S.t,510,790,10,290,[{lab:'capacitor voltage',col:PAL.blue,get:h=>h.vc,lo:0,hi:9,u:'V',refs:S.chg?[[9*0.632,'63 % after R×C']]:[[9*0.368,'37 % after R×C']]},{lab:'current',col:PAL.pink,get:h=>h.i,lo:-1,hi:1,u:'mA'}],S.R>20e3?20:6);});
})();

// ---------- 6. thresholds: one mark flickers, two marks (Schmitt) are clean ----------
(function(){const c=$('coThr');const ctx=c.getContext('2d');const NS=[0,0.25,0.7],S={two:false,nz:0.25,t:0,h:[],out:false,n:0,acc:0};
  choices('coTm',['one mark (4.5 V)','two marks (3.5 V / 5.5 V)'],0,i=>{S.two=!!i;});choices('coTn',['none','some','lots'],1,i=>{S.nz=NS[i];});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    S.acc+=dt;while(S.acc>=0.004){S.acc-=0.004;S.t+=0.004;S.n=S.n*0.6+(Math.random()-0.5)*S.nz*1.6;
      const v=4.5+2.5*Math.sin(S.t*2*Math.PI/4)+S.n,hi=S.two?5.5:4.5,lo=S.two?3.5:4.5;
      if(!S.out&&v>hi)S.out=true;else if(S.out&&v<lo)S.out=false;coPush(S.h,{t:S.t,v,o:S.out?9:0},8);}
    let edges=0;for(let k=1;k<S.h.length;k++)if(S.h[k].o>S.h[k-1].o)edges++;
    coChart(ctx,S.h,S.t,60,790,10,270,[{lab:'slow, noisy input (a light sensor at dusk)',col:PAL.cyan,get:h=>h.v,lo:0,hi:9,u:'V',refs:S.two?[[5.5,'ON above'],[3.5,'OFF below']]:[[4.5,'the mark']]},
      {lab:'output',col:PAL.good,get:h=>h.o,lo:0,hi:9,u:'b'}],8);
    txt(ctx,'Rising edges in the last 8 s: '+edges+(edges>3?'  ← a counter would count all of them!':'  ← one per real change'),60,306,edges>3?PAL.bad:PAL.good,13,'left');});
})();

// ---------- 7. decoupling: supply dips at the chip, with and without 100 nF ----------
(function(){const c=$('coDec');const ctx=c.getContext('2d');const S={cap:false,t:0,h:[],dip:0,out:false,next:0.5,acc:0,off:0};
  choices('coDc',['nothing','a 100 nF capacitor'],0,i=>{S.cap=!!i;});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    S.acc+=dt;while(S.acc>=0.002){S.acc-=0.002;S.t+=0.002;if(S.t>=S.next){S.next+=0.5;S.out=!S.out;S.dip=S.cap?0.15:2.8;}S.dip*=Math.exp(-0.002/0.04);
      if(Math.round(S.t/0.002)%2===0)coPush(S.h,{t:S.t,v:9-S.dip,i:S.dip/(S.cap?0.15:2.8)*(S.cap?20:150)+(S.out?11:0)});}
    // battery, long thin wires, the chip
    coSc(ctx,'batt',50,90,50,230);txt(ctx,'9 V',30,164,PAL.ink,11,'right');
    const wig=(y,col)=>{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(50,y);for(let x=50;x<=250;x+=4)ctx.lineTo(x,y+Math.sin(x/9)*5);ctx.lineTo(300,y);ctx.stroke();};
    W(ctx,[[50,90],[50,70]],coVcol(9),3);wig(70,coVcol(9-S.dip*0.5));W(ctx,[[50,230],[50,250]],coVcol(0),3);wig(250,coVcol(0));
    txt(ctx,'long breadboard wires',150,52,PAL.muted,11);
    W(ctx,[[300,70],[330,70],[330,110]],coVcol(9-S.dip),3);W(ctx,[[300,250],[330,250],[330,190]],coVcol(0),3);
    ctx.fillStyle=PAL.chip;ctx.fillRect(310,110,80,80);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(310,110,80,80);txt(ctx,'chip',350,145,PAL.ink,12);
    txt(ctx,'output '+(S.out?'ON':'OFF'),350,165,S.out?PAL.good:PAL.muted2,10);
    if(S.cap){coNd(ctx,290,70);coNd(ctx,290,250);
      W(ctx,[[290,70],[290,145]],coVcol(9),3);coSc(ctx,'cap',290,145,290,175);W(ctx,[[290,175],[290,250]],coVcol(0),3);txt(ctx,'100 nF',280,164,PAL.ink,11,'right');}
    if(S.dip>0.3){S.off+=dt*60;txt(ctx,'gulp!',395,105,PAL.amber,12,'left');}
    txt(ctx,'voltage at the chip: '+coF(9-S.dip),200,290,S.dip>1?PAL.bad:PAL.good,13);
    coChart(ctx,S.h,S.t,470,790,10,270,[{lab:'supply at the chip pins',col:PAL.redSoft,get:h=>h.v,lo:5,hi:9.5,u:'V',refs:[[7,'trouble below']]},{lab:'current gulps through the long wires',col:PAL.pink,get:h=>h.i,lo:0,hi:160,u:'mA'}],3);
    txt(ctx,'(the dips really last a few millionths of a second: drawn slowed down)',470,296,PAL.muted2,10,'left');});
})();
