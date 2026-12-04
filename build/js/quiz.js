
// ================= quiz =================
(function(){
const PG=document.getElementById('page-quiz');
// ---- probe recorder (wraps drawing helpers so schematics can be clicked) ----
let __PRoff=0;function __PR(ctx,r){if(__PRoff)return;const c=ctx&&ctx.canvas;if(!c)return;const f=window.__probeFrame||0;if(c.__recF!==f){c.__recF=f;c.__rec=[];}c.__rec.push(r);}
function __wrap(fn,rec){return function(){rec.apply(this,arguments);__PRoff++;try{return fn.apply(this,arguments);}finally{__PRoff--;}};}
const __V=/^(\+?\d+(\.\d+)?\s?V|0 V|GND)$/;
if(typeof W==='function')W=__wrap(W,(ctx,pts,col,lw)=>{if((col===undefined||col==='#cbd5e1')&&(lw===undefined||lw===3))__PR(ctx,{t:'wire',pts:pts.map(p=>[p[0],p[1]])});});
if(typeof arrowText==='function')arrowText=__wrap(arrowText,(ctx,t,x,y)=>{if(typeof t==='string'&&__V.test(t.trim()))__PR(ctx,{t:'txt',s:t.trim(),x,y});});
if(typeof wire==='function')wire=__wrap(wire,(ctx,pts)=>__PR(ctx,{t:'wire',pts:pts.map(p=>[p[0],p[1]])}));
if(typeof part==='function')part=__wrap(part,(ctx,k,ax,ay,bx,by,o={})=>__PR(ctx,{t:'part',k,a:[ax,ay],b:[bx,by],o:{label:o.label,closed:o.closed,burnt:o.burnt,rgb:o.rgb}}));
if(typeof npnQ==='function')npnQ=__wrap(npnQ,(ctx,x,y,on)=>__PR(ctx,{t:'npn',x,y,on:!!on}));
if(typeof npn==='function')npn=__wrap(npn,(ctx,x,y,on)=>__PR(ctx,{t:'npn',x,y,on:!!on}));
if(typeof chipBox==='function')chipBox=__wrap(chipBox,(ctx,x,y,w,h)=>__PR(ctx,{t:'chip',x,y,w,h}));
if(typeof resV==='function')resV=__wrap(resV,(ctx,x,y1,y2,label)=>__PR(ctx,{t:'part',k:'res',a:[x,y1],b:[x,y2],o:{label}}));
if(typeof capV==='function')capV=__wrap(capV,(ctx,x,y1,y2,label)=>__PR(ctx,{t:'part',k:'cap',a:[x,y1],b:[x,y2],o:{label}}));
if(typeof capH==='function')capH=__wrap(capH,(ctx,x1,x2,y,label)=>__PR(ctx,{t:'part',k:'cap',a:[x1,y],b:[x2,y],o:{label}}));
if(typeof batt==='function')batt=__wrap(batt,(ctx,x,y1,y2,label)=>__PR(ctx,{t:'part',k:'batt',a:[x,y1],b:[x,y2],o:{label}}));
if(typeof ledV==='function')ledV=__wrap(ledV,(ctx,x,y1,y2)=>__PR(ctx,{t:'part',k:'led',a:[x,y1],b:[x,y2],o:{}}));
if(typeof gndSym==='function')gndSym=__wrap(gndSym,(ctx,x,y)=>__PR(ctx,{t:'gnd',x,y}));
if(typeof resBox==='function')resBox=__wrap(resBox,(ctx,x,y,w,h,t)=>{const hz=w>h;__PR(ctx,{t:'part',k:'res',a:hz?[x,y+h/2]:[x+w/2,y],b:hz?[x+w,y+h/2]:[x+w/2,y+h],o:{label:t}});});

const requestAnimationFrame=cb=>window.requestAnimationFrame(function tick(t){if(PG.hidden)window.requestAnimationFrame(tick);else cb(t);});
const PAL={bg:'#0b1120',canvas:'#0b1220',surface:'#101827',card:'#151e30',raised:'#1e293b',control:'#2a3650',line:'#2a3650',white:'#fff',ink:'#e2e8f0',ink2:'#cbd5e1',muted:'#94a3b8',muted2:'#64748b',link:'#93c5fd',water:'#3b82f6',waterLight:'#bcd6fb',waterBg:'#1b2e4f',warmBg:'#3a2c12',good:'#10b981',bad:'#ef4444',badBg:'#3a1a1d',yellow:'#fbbf24',amber:'#f59e0b',blue:'#60a5fa',highlight:'#fde047',accent:'#f59e0b',cyan:'#22d3ee',void:'#070b16',panel:'#111c2e',slate:'#475569',slateDark:'#334155',gray:'#9ca3af',grayLight:'#e5e7eb',chip:'#1f2937',chipDark:'#111827',chipLight:'#374151',redSoft:'#f87171',redLight:'#fca5a5',redDark:'#dc2626',green:'#22c55e',greenLight:'#86efac',greenDark:'#16a34a',tealDark:'#059669',blueDark:'#2563eb',sky:'#38bdf8',violet:'#a78bfa',purple:'#9333ea',pink:'#f472b6',orange:'#f97316',orangeSoft:'#fb923c',orangeDark:'#ea580c',gold:'#ca8a04',brown:'#b45309',yellowSoft:'#facc15'};
// ===== Core helpers shared by every page (included first in each page bundle) =====
// PAL (the colour palette from shared/css/tokens.css) is added just before this file by the build.

// One animation loop per page: fn(dt seconds since last frame (max 0.05), now ms). Paused while the page is hidden.
function loop(fn){let last=performance.now();function f(now){const dt=Math.min(0.05,(now-last)/1000);last=now;fn(dt,now);requestAnimationFrame(f);}requestAnimationFrame(f);}

// Hold-to-press button: fn(true, event) on press, fn(false) on release (mouse, touch or pen).
function hold(el,fn){el=typeof el==='string'?document.getElementById(el):el;el.style.touchAction='none';el.style.userSelect='none';
  el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true,e);});['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>fn(false)));}

// Swap the page's hero illustration (svg = null restores the original).
function heroSwap(page,svg){const el=document.querySelector('#page-'+page+' .illus');if(!el)return;if(!el.dataset.orig)el.dataset.orig=el.innerHTML;const html=svg||el.dataset.orig;
  if(el.innerHTML!==html){el.innerHTML=html;el.animate&&el.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'ease-out'});}}

// Left menu that shows one section at a time (<aside class="cl-menu" id="..."> with links to the page's sections).
// Adds "← previous / next →" links at the bottom of each section. opts.first: section shown by default;
// opts.onSelect(id): called when a section is shown. An <h4 data-short="..."> prefixes repeated labels.
function sectionMenu(menuId,opts={}){const menu=document.getElementById(menuId);if(!menu)return null;
  const links=[...menu.querySelectorAll('a[href^="#"]')].filter(a=>document.getElementById(a.getAttribute('href').slice(1)));
  const ids=links.map(a=>a.getAttribute('href').slice(1)),text=a=>a.lastChild.textContent.trim();
  const label=a=>{const t=text(a);if(links.filter(b=>text(b)===t).length<2)return t;let h=a.previousElementSibling;while(h&&h.tagName!=='H4')h=h.previousElementSibling;return h?(h.dataset.short||h.textContent)+': '+t:t;};
  function select(id){if(!ids.includes(id))return false;ids.forEach(k=>{document.getElementById(k).hidden=k!==id;});
    links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+id));const act=links[ids.indexOf(id)];
    if(window.innerWidth<820)menu.scrollLeft=act.offsetLeft-menu.clientWidth/2+act.clientWidth/2;if(opts.onSelect)opts.onSelect(id);return true;}
  function fromHash(){const h=location.hash.slice(1),el=h&&!ids.includes(h)&&document.getElementById(h),   // an id inside a section: open that section
    sec=el&&ids.find(k=>document.getElementById(k).contains(el));
  if(sec){select(sec);el.scrollIntoView();return;}
  if(!select(h)&&!links.some(a=>a.classList.contains('active')))select(opts.first||ids[0]);}
  ids.forEach((id,i)=>{const d=document.createElement('div');d.className='qnav';
    d.innerHTML=(i>0?`<a class="navlink" href="#${ids[i-1]}">← ${label(links[i-1])}</a>`:'<span></span>')+(i<ids.length-1?`<a class="navlink" href="#${ids[i+1]}">${label(links[i+1])} →</a>`:'');
    document.getElementById(id).appendChild(d);});
  window.addEventListener('hashchange',fromHash);fromHash();return {select};}

const $ = id => document.getElementById(id);
function loopPath(ctx, x1, y1, x2, y2){ctx.beginPath(); ctx.moveTo(x1,(y1+y2)/2); ctx.lineTo(x1,y1); ctx.lineTo(x2,y1); ctx.lineTo(x2,y2); ctx.lineTo(x1,y2); ctx.closePath();}
function arrowText(ctx, txt, x, y, color=PAL.muted, size=14, align='center'){ctx.fillStyle=color; ctx.font=`600 ${size}px system-ui,sans-serif`; ctx.textAlign=align; ctx.fillText(txt,x,y);}
// ===== Helpers for schematics and plots =====
function W(ctx,pts,col=PAL.ink2,lw=3){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();}
function dot(ctx,x,y){ctx.fillStyle=PAL.ink2;ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();}
function resV(ctx,x,y1,y2,label){const m=(y1+y2)/2;W(ctx,[[x,y1],[x,m-24]]);ctx.beginPath();ctx.moveTo(x,m-24);for(let i=0;i<6;i++)ctx.lineTo(x+(i%2?-8:8),m-20+i*8);ctx.lineTo(x,m+24);ctx.stroke();W(ctx,[[x,m+24],[x,y2]]);if(label)arrowText(ctx,label,x+14,m+4,PAL.ink2,12,'left');}
function capV(ctx,x,y1,y2,label,faded){const m=(y1+y2)/2,col=faded?PAL.slate:PAL.ink2;W(ctx,[[x,y1],[x,m-6]],col);W(ctx,[[x,m+6],[x,y2]],col);ctx.fillStyle=col;ctx.fillRect(x-18,m-8,36,4);ctx.fillRect(x-18,m+4,36,4);if(label)arrowText(ctx,label,x+24,m+4,faded?PAL.muted:PAL.blueDark,12,'left');}
function capH(ctx,x1,x2,y,label){const m=(x1+x2)/2;W(ctx,[[x1,y],[m-6,y]]);W(ctx,[[m+6,y],[x2,y]]);ctx.fillStyle=PAL.ink2;ctx.fillRect(m-8,y-18,4,36);ctx.fillRect(m+4,y-18,4,36);if(label)arrowText(ctx,label,m,y-26,PAL.blueDark,12);}
function batt(ctx,x,y1,y2,label){const m=(y1+y2)/2;W(ctx,[[x,y1],[x,m-6]]);W(ctx,[[x,m+6],[x,y2]]);ctx.fillStyle=PAL.ink2;ctx.fillRect(x-18,m-8,36,4);ctx.fillRect(x-10,m+4,20,6);arrowText(ctx,'+',x+22,m-6,PAL.redDark,14);if(label)arrowText(ctx,label,x-24,m+4,PAL.ink2,12,'right');}
function glow(ctx,x,y,b,col='255,80,60'){if(b<=0.01)return;const g=ctx.createRadialGradient(x,y,2,x,y,46);g.addColorStop(0,`rgba(${col},${0.9*b})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,46,0,7);ctx.fill();}
function ledV(ctx,x,y1,y2,b){const m=(y1+y2)/2;glow(ctx,x,m,b);W(ctx,[[x,y1],[x,m-10]]);W(ctx,[[x,m+10],[x,y2]]);ctx.fillStyle=b>0.05?`rgb(255,${Math.round(200-150*b)},${Math.round(200-160*b)})`:PAL.white;ctx.strokeStyle=PAL.ink2;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-12,m-10);ctx.lineTo(x+12,m-10);ctx.lineTo(x,m+10);ctx.closePath();ctx.fill();ctx.stroke();W(ctx,[[x-12,m+10],[x+12,m+10]]);arrowText(ctx,'LED',x+20,m+4,PAL.ink2,12,'left');}
function gndSym(ctx,x,y){W(ctx,[[x-14,y],[x+14,y]]);W(ctx,[[x-9,y+6],[x+9,y+6]]);W(ctx,[[x-4,y+12],[x+4,y+12]]);}
function plot(ctx,x,y,w,h,hist,tNow,span,series,min,max,title){
  ctx.fillStyle=PAL.raised;ctx.fillRect(x,y,w,h);ctx.strokeStyle=PAL.line;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
  if(title)arrowText(ctx,title,x+2,y-7,PAL.muted,12,'left');
  const X=t=>x+w-(tNow-t)/span*w, Y=v=>y+h-(v-min)/(max-min)*h;
  if(min<0&&max>0){ctx.setLineDash([4,4]);ctx.strokeStyle=PAL.muted;ctx.beginPath();ctx.moveTo(x,Y(0));ctx.lineTo(x+w,Y(0));ctx.stroke();ctx.setLineDash([]);arrowText(ctx,'0',x-6,Y(0)+4,PAL.muted,11,'right');}
  series.forEach(s=>{ctx.setLineDash(s.dash||[]);ctx.strokeStyle=s.col;ctx.lineWidth=s.lw||2.5;ctx.beginPath();let st=false;
    hist.forEach(p=>{if(p.t<tNow-span)return;const xx=X(p.t),yy=Y(Math.max(min,Math.min(max,p[s.k])));st?ctx.lineTo(xx,yy):(ctx.moveTo(xx,yy),st=true);});ctx.stroke();ctx.setLineDash([]);});
  let lx=x;series.forEach(s=>{if(!s.label)return;ctx.fillStyle=s.col;ctx.fillRect(lx,y+h+11,12,3);arrowText(ctx,s.label,lx+16,y+h+16,s.col,11,'left');lx+=ctx.measureText(s.label).width+32;});
  return {X,Y};
}
function choices(id,labels,init,cb){const el=$(id);el.style.display='inline-flex';el.style.gap='8px';el.style.flexWrap='wrap';
  const bs=labels.map((l,i)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{bs.forEach(x=>x.className='');b.className='active';cb(i);};el.appendChild(b);return b;});
  bs[init].className='active';cb(init);}
function prune(h,t,span){while(h.length&&h[0].t<t-span)h.shift();}

function wrapText(ctx,txt,x,y,maxW,lh,color=PAL.ink,size=13){ctx.font=`600 ${size}px system-ui,sans-serif`;ctx.fillStyle=color;ctx.textAlign='left';
  let line='';txt.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,y);y+=lh;line=w;}else line=t;});if(line)ctx.fillText(line,x,y);}

const BG=PAL.canvas,WIRE=PAL.ink2,Y=PAL.yellow;
function glowAt(ctx,x,y,b,rgb='239,68,68',r=46){if(b<=0.02)return;const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,`rgba(${rgb},${Math.min(1,b)})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
function txt(ctx,t,x,y,c=PAL.muted,s=12,a='center'){arrowText(ctx,t,x,y,c,s,a);}
function wire(ctx,pts,c=WIRE){W(ctx,pts,c,3);}
function dots(ctx,pts,off,c=Y){ctx.strokeStyle=c;ctx.lineWidth=7;ctx.lineCap='round';ctx.setLineDash([0,20]);ctx.lineDashOffset=-off;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.setLineDash([]);ctx.lineCap='butt';}
// Generic two-terminal part between A and B
function part(ctx,k,ax,ay,bx,by,o={}){
  const L=Math.hypot(bx-ax,by-ay),ang=Math.atan2(by-ay,bx-ax),mx=(ax+bx)/2,my=(ay+by)/2,col=o.col||WIRE,hor=Math.abs(Math.cos(ang))>0.5;
  if(k==='led')glowAt(ctx,mx,my,o.glow||0,o.rgb||'239,68,68');
  if(k==='lamp')glowAt(ctx,mx,my,o.glow||0,'250,204,21',60);
  ctx.save();ctx.translate(mx,my);ctx.rotate(ang);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.fillStyle=BG;
  const lead=(x1,x2)=>{ctx.beginPath();ctx.moveTo(x1,0);ctx.lineTo(x2,0);ctx.stroke();};
  switch(k){
    case 'wire':lead(-L/2,L/2);break;
    case 'empty':ctx.setLineDash([3,6]);ctx.strokeStyle=PAL.slate;lead(-L/2,L/2);ctx.setLineDash([]);break;
    case 'res':case 'ldr':lead(-L/2,-22);lead(22,L/2);ctx.fillRect(-22,-9,44,18);ctx.strokeRect(-22,-9,44,18);
      if(k==='ldr'){ctx.strokeStyle=Y;ctx.lineWidth=1.8;[[-10,0],[2,0]].forEach(([dx])=>{ctx.beginPath();ctx.moveTo(dx-12,-28);ctx.lineTo(dx,-14);ctx.stroke();ctx.beginPath();ctx.moveTo(dx,-14);ctx.lineTo(dx-6,-15);ctx.lineTo(dx-2,-20);ctx.closePath();ctx.fillStyle=Y;ctx.fill();});}break;
    case 'cap':lead(-L/2,-5);lead(5,L/2);ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-5,-16);ctx.lineTo(-5,16);ctx.moveTo(5,-16);ctx.lineTo(5,16);ctx.stroke();break;
    case 'diode':case 'led':lead(-L/2,-12);lead(12,L/2);ctx.fillStyle=o.burnt?'#1c1917':(k==='led'&&o.glow>0.05?`rgba(${o.rgb||'239,68,68'},${0.4+0.6*Math.min(1,o.glow)})`:BG);
      ctx.beginPath();ctx.moveTo(-12,-12);ctx.lineTo(12,0);ctx.lineTo(-12,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(12,-12);ctx.lineTo(12,12);ctx.stroke();
      if(k==='led'){ctx.strokeStyle=Y;ctx.lineWidth=1.5;[[0],[8]].forEach(([d])=>{ctx.beginPath();ctx.moveTo(d-2,-16);ctx.lineTo(d+6,-26);ctx.stroke();});}break;
    case 'gap':ctx.setLineDash([5,4]);ctx.strokeStyle=Y;ctx.lineWidth=2;lead(-L/2,-28);lead(28,L/2);ctx.strokeRect(-28,-20,56,40);ctx.setLineDash([]);break;
    case 'switch':lead(-L/2,-16);lead(16,L/2);ctx.fillStyle=col;[-16,16].forEach(x=>{ctx.beginPath();ctx.arc(x,0,4,0,7);ctx.fill();});ctx.beginPath();ctx.moveTo(-16,0);o.closed?ctx.lineTo(16,0):ctx.lineTo(13,-15);ctx.stroke();break;
    case 'motor':lead(-L/2,-20);lead(20,L/2);ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.fill();ctx.stroke();ctx.save();ctx.rotate(o.spin||0);ctx.strokeStyle=PAL.blue;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.rotate(2.09);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(14,0);ctx.stroke();}ctx.restore();break;
    case 'lamp':lead(-L/2,-16);lead(16,L/2);ctx.beginPath();ctx.arc(0,0,16,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-11,-11);ctx.lineTo(11,11);ctx.moveTo(11,-11);ctx.lineTo(-11,11);ctx.stroke();break;
    case 'batt':lead(-L/2,-6);lead(6,L/2);ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-18);ctx.lineTo(-6,18);ctx.stroke();ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(6,-9);ctx.lineTo(6,9);ctx.stroke();break;
    case 'coil':lead(-L/2,-28);lead(28,L/2);ctx.beginPath();for(let i=0;i<4;i++){ctx.arc(-21+i*14,0,7,Math.PI,0);}ctx.stroke();if(o.core){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-28,-12);ctx.lineTo(28,-12);ctx.moveTo(-28,-16);ctx.lineTo(28,-16);ctx.stroke();}break;
    case 'pot':lead(-L/2,-22);lead(22,L/2);ctx.fillRect(-22,-9,44,18);ctx.strokeRect(-22,-9,44,18);ctx.strokeStyle=Y;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,16);ctx.lineTo(14,-16);ctx.stroke();ctx.beginPath();ctx.moveTo(14,-16);ctx.lineTo(6,-14);ctx.lineTo(12,-8);ctx.closePath();ctx.fillStyle=Y;ctx.fill();break;
    case 'ac':lead(-L/2,-20);lead(20,L/2);ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.fill();ctx.stroke();ctx.beginPath();for(let i=0;i<=20;i++){const x=-12+i*1.2,yy=-7*Math.sin(i/20*6.28);i?ctx.lineTo(yy,x):ctx.moveTo(yy,x);}ctx.stroke();break;
  }
  ctx.restore();
  if(k==='gap')txt(ctx,o.slot?o.slot:'?',mx,my+7,Y,20);
  if(k==='motor')txt(ctx,'M',mx,my+5,PAL.ink,13);
  if(k==='batt'){const px=ax+(bx-ax)*0.5,py=ay+(by-ay)*0.5;txt(ctx,'+',hor?px-14:px+16,hor?py-22:py-12+(o.flip?28:0),PAL.redSoft,15);}
  if(k==='led'&&o.burnt)txt(ctx,'💥',mx+(hor?0:26),my+(hor?-26:6),PAL.white,16);
  if(o.label){if(hor)txt(ctx,o.label,mx,my-28,o.lc||PAL.ink,12);else txt(ctx,o.label,mx+(o.left?-30:30),my+4,o.lc||PAL.ink,12,o.left?'right':'left');}
}
function chipBox(ctx,x,y,w,h,l1,l2,hot=0){ctx.fillStyle=hot>0.3?`rgb(${Math.round(71+160*hot)},60,60)`:PAL.slate;ctx.fillRect(x,y,w,h);txt(ctx,l1,x+w/2,y+h/2-2,PAL.white,13);if(l2)txt(ctx,l2,x+w/2,y+h/2+16,PAL.white,13);}
function npnQ(ctx,x,y,on){const c=on?PAL.good:WIRE;ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.stroke();
  W(ctx,[[x-34,y],[x-8,y]],c);W(ctx,[[x-8,y-14],[x-8,y+14]],c,4);W(ctx,[[x-8,y-6],[x+10,y-18],[x+10,y-34]],c);W(ctx,[[x-8,y+6],[x+10,y+18],[x+10,y+34]],c);
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+10,y+18);ctx.lineTo(x,y+17);ctx.lineTo(x+5,y+9);ctx.fill();}
function miniGraph(ctx,x,y,w,h,fn,t0,t1,col,min,max,label){ctx.fillStyle=PAL.raised;ctx.fillRect(x,y,w,h);ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();
  for(let px=0;px<=w;px++){const t=t0+(t1-t0)*px/w,v=fn(t);if(v===null)continue;const yy=y+h-(Math.max(min,Math.min(max,v))-min)/(max-min)*h;px?ctx.lineTo(x+px,yy):ctx.moveTo(x+px,yy);}ctx.stroke();if(label)txt(ctx,label,x+4,y-6,PAL.muted,11,'left');}
const fmtOhm=r=>r>=1e6?+(r/1e6).toFixed(2)+' MΩ':r>=1000?+(r/1000).toFixed(r<10000?2:1)+' kΩ':Math.round(r)+' Ω';
const E12=[1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2];
const snapE12=v=>{const d=Math.pow(10,Math.floor(Math.log10(v)));let best=d;E12.forEach(e=>{if(Math.abs(Math.log(e*d/v))<Math.abs(Math.log(best/v)))best=e*d;});if(Math.abs(Math.log(10*d/v))<Math.abs(Math.log(best/v)))best=10*d;return best;};
// round indicator light (an LED seen from the front): on 0..1, rgb "r,g,b"
function lamp(ctx,x,y,on,rgb='34,197,94',r=9){if(on>0.02){const gr=ctx.createRadialGradient(x,y,1,x,y,r*3.2);gr.addColorStop(0,`rgba(${rgb},${on})`);gr.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r*3.2,0,7);ctx.fill();}
  ctx.fillStyle=on>0.02?`rgba(${rgb},${0.35+0.65*on})`:PAL.raised;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.stroke();}
// ===== 7-segment digits =====
// Lit segments of each digit, and the rectangle layout of a 60 x 106 digit.
const DIGITS={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
const SEG7={a:[10,0,40,8],g:[10,49,40,8],d:[10,98,40,8],f:[2,8,8,41],b:[50,8,8,41],e:[2,57,8,41],c:[50,57,8,41]};
// One digit at (x,y), scale sc. on: lit segments ('abc' or DIGITS[n]). o.pad: black margin, o.glow: glow of lit segments, o.col: lit colour.
function drawDigit(ctx,x,y,sc,on,o={}){const pad=o.pad??10,glow=o.glow||0,col=o.col||PAL.bad;
  ctx.fillStyle='#0a0a0a';ctx.fillRect(x-pad,y-pad,60*sc+2*pad,106*sc+2*pad);ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  Object.entries(SEG7).forEach(([k,[a,b,w,h]])=>{const l=on.includes(k);ctx.shadowBlur=l?glow:0;ctx.shadowColor=col;ctx.fillStyle=l?col:'#2a1416';ctx.fillRect(a,b,w,h);});ctx.restore();ctx.shadowBlur=0;}


// ================= Quiz engine =================
// ================= Questions =================
// each: {topic, link, type, title, prompt, options|slider|slots, correct, judge, draw(ctx,S,dt), explain(S)}
const LOOP={T:90,B:270,L:100,R:600};
const Q=[];

// 1. LED needs a resistor
Q.push({topic:'LED',link:'led',type:'pick',title:'An LED on a 9 V battery',prompt:'This red LED should light up safely from a 9 V battery. Which component goes in the gap?',
 options:['Resistor','Capacitor','Diode','Plain wire'],correct:0,
 draw(ctx,S){const {T,B,L,R}=LOOP,a=S.ans,ta=S.ta;let glow=0,burnt=false,flow=0;
  if(a===0){glow=0.85;flow=1;}else if(a===1){glow=Math.exp(-ta/0.35);flow=glow;}else if(a===2){burnt=ta>0.5;glow=burnt?0:1;flow=burnt?0:2;}else if(a===3){burnt=ta>0.15;glow=burnt?0:1;flow=burnt?0:3;}
  S.off=(S.off||0)+flow*S.dt*60;
  part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[300,T]]);
  part(ctx,a===null?'gap':['res','cap','diode','wire'][a],300,T,400,T,{label:a===0?'470 Ω':''});
  wire(ctx,[[400,T],[R,T],[R,150]]);part(ctx,'led',R,150,R,230,{glow,burnt,label:'red LED'});wire(ctx,[[R,230],[R,B],[L,B]]);
  if(flow>0.05)dots(ctx,[[L,B-20],[L,T],[R,T],[R,B],[L,B]],S.off);
  if(burnt)txt(ctx,'LED burnt out!',R,B+30,PAL.bad,14);},
 explain:['✓ The resistor limits the current. Here (9 − 2) V ÷ 470 Ω ≈ 15 mA, so the LED is safe and bright.',
  'A capacitor in series only lets current flow while it fills, so the LED flashes once and then stays dark. Steady DC is blocked.',
  'A diode only drops 0.7 V and does nothing to limit the current, so the LED still burns.',
  'With a plain wire, nothing limits the current: the LED floods and burns out instantly.']});

// 2. LED resistor value
Q.push({topic:'LED',link:'led',type:'value',title:'Choose the LED resistor',prompt:'A resistor in series with a red LED (≈ 2 V) on 9 V. You want about 10 mA. Choose the resistor.',
 slider:{min:1,max:5,def:2,unit:'Ω',fmt:v=>fmtOhm(snapE12(Math.pow(10,v))),val:v=>snapE12(Math.pow(10,v))},
 judge:R=>{const I=7/R*1000;return I>=6&&I<=15;},
 draw(ctx,S){const {T,B,L,R}=LOOP;const Rv=S.done?S.val:null;let I=Rv?7/Rv*1000:0,glow=0,burnt=false;
  if(Rv){if(I>30&&S.ta>0.4)burnt=true;glow=burnt?0:Math.min(1,Math.sqrt(I/20));}
  S.off=(S.off||0)+(burnt?0:Math.min(I,40)/10)*S.dt*60;
  part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[300,T]]);
  part(ctx,Rv?'res':'gap',300,T,400,T,{label:Rv?fmtOhm(Rv):''});wire(ctx,[[400,T],[R,T],[R,150]]);
  part(ctx,'led',R,150,R,230,{glow,burnt,label:'red, 2 V'});wire(ctx,[[R,230],[R,B],[L,B]]);
  if(Rv&&!burnt)dots(ctx,[[L,B-20],[L,T],[R,T],[R,B],[L,B]],S.off);
  if(Rv)txt(ctx,'current = (9 − 2) V ÷ '+fmtOhm(Rv)+' = '+(I<10?I.toFixed(1):I.toFixed(0))+' mA',350,B+40,I>20?PAL.bad:I<5?Y:PAL.good,14);},
 explain:S=>'R = (9 V − 2 V) ÷ 0.010 A = <b>700 Ω</b>, so the nearest standard values are <b>680 Ω or 820 Ω</b>. Anything from about 470 Ω to 1.2 kΩ (6–15 mA) is fine. Below ~350 Ω you go over 20 mA and the LED burns.'});

// 3. Reverse battery with diode
Q.push({topic:'Diode',link:'diode',type:'mc',title:'Battery in backwards',prompt:'Someone put the battery in <b>backwards</b>. There is a diode in series with it. What happens?',
 options:['The LED lights normally','Nothing lights up, and nothing is damaged','The LED lights dimly','The diode explodes'],correct:1,
 draw(ctx,S){const {T,B,L,R}=LOOP;
  part(ctx,'batt',L,B,L,T,{label:'9 V',left:true,flip:true});txt(ctx,'battery reversed!',L+14,B+26,PAL.redSoft,13,'left');wire(ctx,[[L,T],[230,T]]);part(ctx,'diode',230,T,330,T,{label:'protection diode',col:S.ans!==null?PAL.redSoft:WIRE});
  wire(ctx,[[330,T],[400,T]]);part(ctx,'res',400,T,500,T,{label:'470 Ω'});wire(ctx,[[500,T],[R,T],[R,150]]);part(ctx,'led',R,150,R,230,{glow:0});wire(ctx,[[R,230],[R,B],[L,B]]);
  if(S.ans!==null){txt(ctx,'⛔ blocked: the valve is shut',280,T+46,PAL.redSoft,14);txt(ctx,'No current flows, so the circuit is safe',350,B+40,PAL.good,14);}},
 explain:['The battery pushes backwards, and the diode is a one-way valve that refuses that direction. No current flows, so the LED stays off.',
  '✓ The diode blocks the backward push like a closed valve. No current flows, so nothing lights and nothing is harmed. That\'s why toys and pedals have this diode.',
  'No current can flow at all backwards through the diode, not even a little.',
  'A diode blocks reverse voltage up to its rating (1N4007: 1000 V). 9 V is nothing for it.']});

// 4. Capacitor charging current
Q.push({topic:'Capacitor',link:'capacitor',type:'mc',title:'Closing the switch',prompt:'An empty capacitor, a resistor and a battery. You close the switch. What does the current do?',
 options:['It stays constant','It starts big, then falls to zero','It starts at zero, then grows','It flows back and forth forever'],correct:1,
 draw(ctx,S){const {T,B,L}=LOOP,R=440;const on=S.ans!==null,ta=on?S.ta:0,tau=1.2,I=on?Math.exp(-ta/tau):0,q=on?1-Math.exp(-ta/tau):0;
  S.off=(S.off||0)+I*S.dt*120;
  part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[180,T]]);part(ctx,'switch',180,T,260,T,{closed:on});wire(ctx,[[260,T],[290,T]]);
  part(ctx,'res',290,T,390,T,{label:'10 kΩ'});wire(ctx,[[390,T],[R,T],[R,140]]);part(ctx,'cap',R,140,R,220,{label:'1000 µF'});wire(ctx,[[R,220],[R,B],[L,B]]);
  if(I>0.03)dots(ctx,[[L,B-20],[L,T],[R,T],[R,B],[L,B]],S.off);
  ctx.fillStyle=PAL.raised;ctx.fillRect(R-50,150,12,60);ctx.fillStyle=PAL.blue;ctx.fillRect(R-50,150+60*(1-q),12,60*q);txt(ctx,'charge',R-44,226,PAL.blue,10);
  if(on){const t1=Math.max(6,ta);miniGraph(ctx,540,50,240,90,t=>t<=ta?Math.exp(-t/tau):null,0,t1,Y,0,1.05,'current');miniGraph(ctx,540,190,240,90,t=>t<=ta?1-Math.exp(-t/tau):null,0,t1,PAL.blue,0,1.05,'capacitor charge');}},
 explain:['The current can\'t stay constant: as the capacitor fills it pushes back, so the flow slows down.',
  '✓ At first the empty capacitor doesn\'t push back, so the current is big. As it fills, it pushes back harder and the current fades to zero. "Full" means it is balanced with the battery.',
  'It\'s the reverse: the biggest current is at the very start, when the capacitor is empty.',
  'With a steady DC battery, the capacitor fills once and then nothing flows. Back-and-forth flow only happens with AC.']});

// 5. Smoothing: what to add
const ripple=(t,tau)=>{const T1=1/0.9;let v=0;const ph=t%T1;const vin=Math.max(0,Math.sin(2*Math.PI*t*0.9));if(tau===0)return vin;const peakT=T1/4;const since=ph>=peakT?ph-peakT:ph+T1-peakT;const dec=Math.exp(-since/tau);return Math.max(vin,dec);};
Q.push({topic:'Capacitor',link:'capacitor',type:'pick',title:'Stop the flicker',prompt:'After the diode, the voltage arrives in <b>bumps</b>, so the lamp flickers. Which part in the gap (from the output to ground) makes it steady?',
 options:['A big capacitor','A resistor','Another diode','A plain wire'],correct:0,
 draw(ctx,S){const {T,B,L}=LOOP,t=S.time;const a=S.ans;let v;
  if(a===0)v=ripple(t,8);else if(a===3)v=0;else if(a===1)v=ripple(t,0)*0.8;else v=ripple(t,0);
  part(ctx,'ac',L,B,L,T,{label:'AC in',left:true});wire(ctx,[[L,T],[180,T]]);part(ctx,'diode',180,T,260,T);wire(ctx,[[260,T],[470,T]]);
  part(ctx,a===null?'gap':['cap','res','diode','wire'][a],340,T,340,B,{label:a===0?'1000 µF':a===1?'1 kΩ':''});dot(ctx,340,T);dot(ctx,340,B);
  wire(ctx,[[470,T],[470,150]]);part(ctx,'lamp',470,150,470,210,{glow:v});wire(ctx,[[470,210],[470,B],[L,B]]);
  if(a===3){txt(ctx,'💥 short circuit: everything flows through the wire!',300,B+40,PAL.bad,14);}
  miniGraph(ctx,540,80,240,150,tt=>a===null?ripple(tt,0):a===0?ripple(tt,8):a===3?0:ripple(tt,0)*(a===1?0.8:1),t-4,t,PAL.good,-0.05,1.1,'voltage at the lamp');},
 explain:['✓ The capacitor is a water tower: it fills at each bump and tops up the gaps, so the lamp stays steady.',
  'A resistor just wastes some current. It can\'t store energy to fill the gaps, so the lamp still flickers.',
  'Another diode can\'t store anything either: the gaps stay empty.',
  'A wire from the output to ground is a short circuit. Nothing reaches the lamp and the diode overheats.']});

// 6. Smoothing: size
Q.push({topic:'Capacitor',link:'capacitor',type:'mc',title:'How big should it be?',prompt:'A diode turns AC into bumpy DC, and a smoothing capacitor (from the output to ground) evens it out for a lamp drawing a fair amount of current. How big should that capacitor be?',
 options:['10 nF','1 µF','1000 µF'],correct:2,
 draw(ctx,S){const {T,B,L}=LOOP,t=S.time,a=S.ans;const tau=a===null?0:[0.004,0.1,8][a];const v=ripple(t,tau);
  part(ctx,'ac',L,B,L,T,{label:'AC in',left:true});wire(ctx,[[L,T],[180,T]]);part(ctx,'diode',180,T,260,T);wire(ctx,[[260,T],[470,T]]);
  part(ctx,a===null?'gap':'cap',340,T,340,B,{label:a===null?'':['10 nF','1 µF','1000 µF'][a]});dot(ctx,340,T);dot(ctx,340,B);
  wire(ctx,[[470,T],[470,150]]);part(ctx,'lamp',470,150,470,210,{glow:v});wire(ctx,[[470,210],[470,B],[L,B]]);
  miniGraph(ctx,540,80,240,150,tt=>ripple(tt,tau),t-4,t,PAL.good,-0.05,1.1,'voltage at the lamp');},
 explain:['10 nF is a thimble: it empties almost instantly between bumps, so the flicker barely changes. Small caps are for fast things (noise, high frequencies).',
  '1 µF is still a cup: it helps a little, but the dips are still deep.',
  '✓ Power smoothing needs a bathtub: hundreds to thousands of µF. It holds enough charge to keep the lamp fed between bumps.']});

// 7. Flyback
Q.push({topic:'Diode',link:'diode',type:'mc',title:'Switching off a motor',prompt:'A transistor switches a motor off suddenly. There is <b>no</b> flyback diode. What happens at that instant?',
 options:['The motor stops gently','A big voltage spike appears that can destroy the transistor','The motor spins backwards','The battery gets recharged'],correct:1,
 draw(ctx,S){const {T,B,L}=LOOP;const on=S.ans===null?((S.time%3)<2):false,ta=S.ans!==null?S.ta:0;S.spin=(S.spin||0)+(on?1:Math.max(0,1-ta))*S.dt*14;
  part(ctx,'batt',L,T,L,B,{label:'12 V',left:true});wire(ctx,[[L,T],[400,T],[400,110]]);part(ctx,'motor',400,110,400,170,{spin:S.spin});wire(ctx,[[400,170],[400,186]]);
  npnQ(ctx,390,220,on);wire(ctx,[[400,254],[400,B],[L,B]]);wire(ctx,[[300,220],[356,220]]);txt(ctx,on?'ON':'OFF',290,224,on?PAL.good:PAL.muted,13,'right');
  if(S.ans!==null){const sp=ta<0.6;if(sp){ctx.strokeStyle=PAL.highlight;ctx.lineWidth=2;for(let i=0;i<7;i++){const a=Math.random()*6.28,r=10+Math.random()*20;ctx.beginPath();ctx.moveTo(410,200);ctx.lineTo(410+r*Math.cos(a),200+r*Math.sin(a));ctx.stroke();}}
    miniGraph(ctx,540,70,240,170,tt=>tt<0?12*0+0:12+300*Math.exp(-tt/0.08),-0.3,2,PAL.redSoft,0,60,'voltage across the transistor');txt(ctx,'spike ≈ 300 V!',700,110,PAL.bad,14);}},
 explain:['A motor coil acts like a heavy spinning water wheel: its current can\'t stop instantly, so it doesn\'t stop gently on its own.',
  '✓ The coil\'s current has inertia. When it is cut suddenly, it forces a huge voltage spike (a "water hammer") across the transistor. A flyback diode gives the current a safe loop to fade out.',
  'The motor keeps turning the same way for a moment. The danger is the electrical spike, not the direction.',
  'The energy goes into a spike and sparks, not back into the battery.']});

// 8. Micro to motor
Q.push({topic:'Transistor',link:'transistor',type:'pick',title:'A chip that drives a motor',prompt:'A microcontroller pin (≈ 20 mA max) must switch a 500 mA motor powered by a 9 V battery. What goes in the gap?',
 options:['A transistor (with a base resistor)','A big capacitor','A diode','Nothing, just a wire to the motor'],correct:0,
 draw(ctx,S){const a=S.ans,ta=S.ta;let spin=0,hot=0;if(a===0)spin=1;else if(a===1)spin=Math.exp(-ta/0.4);else if(a===2||a===3){spin=0.08;hot=Math.min(1,ta);}
  S.spin=(S.spin||0)+spin*S.dt*15;
  chipBox(ctx,60,120,110,100,'micro-','controller',hot);txt(ctx,'pin',175,165,Y,11,'left');wire(ctx,[[170,175],[260,175]]);
  if(a===null){part(ctx,'gap',260,175,380,175);wire(ctx,[[380,175],[420,175]]);}else if(a===0){part(ctx,'res',260,175,330,175,{label:'1 kΩ'});wire(ctx,[[330,175],[376,175]]);npnQ(ctx,410,175,true);wire(ctx,[[420,141],[420,120]]);wire(ctx,[[420,209],[420,280]]);}
  else part(ctx,['','cap','diode','wire'][a],260,175,420,175);
  if(a!==0)wire(ctx,[[420,175],[420,120]]);
  part(ctx,'motor',420,60,420,120,{spin:S.spin});wire(ctx,[[420,60],[420,30],[650,30],[650,90]]);part(ctx,'batt',650,90,650,250,{label:'9 V'});wire(ctx,[[650,250],[650,280],[115,280],[115,220]]);
  if(a!==0&&a!==null)wire(ctx,[[420,280],[420,280]]);
  txt(ctx,'common ground',380,298,PAL.blue,11);
  if(a!==null)txt(ctx,a===0?'Motor at full speed, chip cool ✓':a===1?'Twitches once, then stops':'Chip overheating, motor barely turns ✗',560,330,a===0?PAL.good:PAL.bad,13);},
 explain:['✓ The pin only supplies a few mA into the base, and the transistor switches the 500 mA from the battery. It\'s a big valve opened by a small lever.',
  'A capacitor in series passes only a brief pulse: the motor twitches, then DC is blocked.',
  'A diode doesn\'t amplify anything. The pin would still have to supply all 500 mA.',
  'The pin can\'t deliver 500 mA: the motor barely moves and the chip overheats.']});

// 9. Base resistor
Q.push({topic:'Transistor',link:'transistor',type:'value',title:'Choose the base resistor',prompt:'The pin gives 5 V. The transistor\'s base drops 0.7 V and needs about <b>4 mA</b> to switch fully on. Choose the base resistor.',
 slider:{min:1,max:6,def:5,unit:'Ω',fmt:v=>fmtOhm(snapE12(Math.pow(10,v))),val:v=>snapE12(Math.pow(10,v))},
 judge:R=>{const I=4.3/R*1000;return I>=2&&I<=7;},
 draw(ctx,S){const Rv=S.done?S.val:null,Ib=Rv?4.3/Rv*1000:0;const on=Math.min(1,Ib/2.5);S.spin=(S.spin||0)+on*S.dt*15;const hot=Ib>20?1:0;
  chipBox(ctx,60,120,110,100,'micro-','controller',hot*Math.min(1,S.ta||0));txt(ctx,'5 V pin',175,165,Y,11,'left');wire(ctx,[[170,175],[260,175]]);
  part(ctx,Rv?'res':'gap',260,175,340,175,{label:Rv?fmtOhm(Rv):''});wire(ctx,[[340,175],[376,175]]);npnQ(ctx,410,175,on>0.5);
  wire(ctx,[[420,141],[420,120]]);part(ctx,'motor',420,60,420,120,{spin:S.spin});wire(ctx,[[420,60],[420,30],[650,30],[650,90]]);part(ctx,'batt',650,90,650,250,{label:'9 V'});
  wire(ctx,[[420,209],[420,280]]);wire(ctx,[[650,250],[650,280],[115,280],[115,220]]);
  if(Rv)txt(ctx,'base current = (5 − 0.7) V ÷ '+fmtOhm(Rv)+' = '+(Ib<10?Ib.toFixed(2):Ib.toFixed(0))+' mA',430,325,Ib>20?PAL.bad:Ib<2?Y:PAL.good,14);},
 explain:S=>'R = (5 − 0.7) V ÷ 0.004 A ≈ <b>1.1 kΩ</b>, so <b>1 kΩ</b> is the classic choice (anything ≈ 680 Ω–2.2 kΩ works). Too small (under ~220 Ω) and the pin is overloaded. Too big (10 kΩ+) and the transistor only half-opens, so the motor is weak.'});

// 10. Parallel resistors current
Q.push({topic:'Resistor',link:'resistor',type:'mc',title:'Two paths',prompt:'Two 1 kΩ resistors are connected <b>side by side</b> (in parallel) on a 9 V battery. How much current leaves the battery?',
 options:['4.5 mA','9 mA','18 mA','0 mA'],correct:2,
 draw(ctx,S){const {T,B,L}=LOOP;const on=S.ans!==null;S.off=(S.off||0)+(on?1:0)*S.dt*60;
  part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[500,T]]);wire(ctx,[[L,B],[500,B]]);
  part(ctx,'res',300,T,300,B,{label:'1 kΩ'});part(ctx,'res',500,T,500,B,{label:'1 kΩ'});dot(ctx,300,T);dot(ctx,300,B);
  if(on){dots(ctx,[[L,B-20],[L,T],[300,T]],S.off*2);dots(ctx,[[300,T],[300,B]],S.off);dots(ctx,[[300,T],[500,T],[500,B],[300,B]],S.off);dots(ctx,[[300,B],[L,B]],S.off*2);
    txt(ctx,'9 mA',290,150,Y,13,'right');txt(ctx,'9 mA',490,150,Y,13,'right');txt(ctx,'18 mA total',200,T-12,Y,14);txt(ctx,'together they act like 500 Ω',650,180,PAL.good,13);}
  else txt(ctx,'current = ?',200,T-12,Y,14);},
 explain:['4.5 mA would be the current with the two resistors in series (2 kΩ). Side by side, it\'s easier, not harder.',
  '9 mA is what one resistor alone takes. The second path adds another 9 mA.',
  '✓ Each resistor gets the full 9 V, so 9 V ÷ 1 kΩ = 9 mA each, 18 mA in total. Two paths make it easier: together they act like 500 Ω.',
  'Both resistors are connected across the battery, so current definitely flows.']});

// 11. Divider
Q.push({topic:'Resistor',link:'resistor',type:'value',title:'Make 3 V from 9 V',prompt:'A voltage divider: R1 (top) is 10 kΩ. Choose R2 (bottom) to get about <b>3 V</b> at the output.',
 slider:{min:2,max:5,def:4,unit:'Ω',fmt:v=>fmtOhm(snapE12(Math.pow(10,v))),val:v=>snapE12(Math.pow(10,v))},
 judge:R=>{const V=9*R/(10000+R);return V>=2.6&&V<=3.4;},
 draw(ctx,S){const Rv=S.done?S.val:null,V=Rv?9*Rv/(10000+Rv):null;const x=360;
  part(ctx,'batt',LOOP.L,LOOP.T,LOOP.L,LOOP.B,{label:'9 V',left:true});wire(ctx,[[LOOP.L,LOOP.T],[x,LOOP.T]]);
  part(ctx,'res',x,LOOP.T,x,180,{label:'R1 = 10 kΩ'});part(ctx,Rv?'res':'gap',x,180,x,LOOP.B,{label:Rv?'R2 = '+fmtOhm(Rv):'R2 ?'});wire(ctx,[[x,LOOP.B],[LOOP.L,LOOP.B]]);
  dot(ctx,x,180);wire(ctx,[[x,180],[520,180]]);txt(ctx,'output',528,184,PAL.good,12,'left');
  ctx.fillStyle=PAL.raised;ctx.fillRect(600,110,150,90);ctx.strokeStyle=PAL.slate;ctx.strokeRect(600,110,150,90);txt(ctx,'voltmeter',675,130,PAL.muted,11);
  txt(ctx,V===null?'— V':V.toFixed(2)+' V',675,175,V===null?PAL.muted:(V>=2.6&&V<=3.4)?PAL.good:Y,26);},
 explain:S=>'Vout = 9 V × R2 ÷ (R1 + R2) = 3 V means R2 is half of R1: <b>R2 = 5 kΩ</b>, so a standard <b>4.7 kΩ</b> (2.9 V) or <b>5.6 kΩ</b> (3.2 V). With R2 = 10 kΩ you\'d get 4.5 V (half).'});

// 12. 555 bigger cap
Q.push({topic:'Microchips',link:'s555',type:'mc',title:'A bigger timing capacitor',prompt:'A 555 blinker uses a 10 µF timing capacitor. You replace it with <b>100 µF</b>. The LED will…',
 options:['blink 10× faster','blink 10× slower','stay on all the time','get 10× brighter'],correct:1,
 draw(ctx,S){const t=S.time;const f1=2,f2=0.2;const led=(x,f,l)=>{const on=((t*f)%1)<0.55;glowAt(ctx,x,150,on?1:0);ctx.fillStyle=on?PAL.bad:'#3f1d1d';ctx.beginPath();ctx.arc(x,150,16,0,7);ctx.fill();txt(ctx,l,x,200,PAL.ink,13);};
  ctx.fillStyle=PAL.chip;ctx.fillRect(60,100,90,110);txt(ctx,'NE555',105,160,PAL.ink,14);
  led(260,f1,'with 10 µF');txt(ctx,'2 blinks per second',260,220,PAL.muted,11);
  if(S.ans!==null){led(470,f2,'with 100 µF');txt(ctx,'1 blink every 5 s',470,220,PAL.muted,11);
    miniGraph(ctx,560,90,220,60,tt=>((tt*f1)%1)<0.55?1:0,t-5,t,PAL.good,-0.1,1.1,'10 µF');miniGraph(ctx,560,190,220,60,tt=>((tt*f2)%1)<0.55?1:0,t-5,t,PAL.good,-0.1,1.1,'100 µF');}
  else{ctx.setLineDash([5,4]);ctx.strokeStyle=Y;ctx.strokeRect(430,110,80,80);ctx.setLineDash([]);txt(ctx,'?',470,158,Y,24);}},
 explain:['It\'s the reverse: a bigger tank takes longer to fill and empty.',
  '✓ The 555 fills and drains the capacitor between ⅓ and ⅔. Ten times more capacitance takes ten times longer, so it blinks 10× slower (frequency ≈ 1.44 ÷ ((R1 + 2R2) × C)).',
  'The 555 still flips at ⅓ and ⅔. It just takes longer, so it keeps blinking.',
  'Brightness is set by the LED\'s resistor, not by the timing capacitor.']});

// 13. Coupling
Q.push({topic:'Capacitor',link:'capacitor',type:'mc',title:'Through a series capacitor',prompt:'A signal made of <b>4.5 V steady + a small wiggle</b> goes through a capacitor into a resistor to ground. What appears at the output?',
 options:['Exactly the same signal','Only the steady 4.5 V','Only the wiggle, centred on 0 V','Nothing at all'],correct:2,
 draw(ctx,S){const t=S.time,inp=tt=>4.5+0.8*Math.sin(tt*5);
  miniGraph(ctx,40,60,250,160,inp,t-4,t,PAL.amber,-1.5,6,'input: 4.5 V + wiggle');
  wire(ctx,[[300,140],[360,140]]);part(ctx,'cap',360,140,440,140,{label:'capacitor'});wire(ctx,[[440,140],[480,140]]);part(ctx,'res',480,140,480,250,{label:'resistor to ground',left:true});
  if(S.ans!==null){miniGraph(ctx,530,60,250,160,tt=>0.8*Math.sin(tt*5),t-4,t,PAL.good,-1.5,6,'output');const y0=60+160-(0+1.5)/7.5*160;ctx.strokeStyle=PAL.muted2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(530,y0);ctx.lineTo(780,y0);ctx.stroke();ctx.setLineDash([]);txt(ctx,'0 V',526,y0+4,PAL.muted,11,'right');}
  else{ctx.setLineDash([5,4]);ctx.strokeStyle=Y;ctx.strokeRect(530,60,250,160);ctx.setLineDash([]);txt(ctx,'output = ?',655,145,Y,18);}},
 explain:['The steady part can\'t get through: it stretches the "rubber sheet" once and stops.',
  'It\'s the opposite: the capacitor blocks the steady DC and passes the changes.',
  '✓ The capacitor absorbs the steady 4.5 V (it charges to the average) and passes the changes. The resistor to ground makes the output settle around 0 V. This is a coupling capacitor.',
  'The changing part (the wiggle) does get through, because a changing push keeps breaking the balance.']});

// 14. 7805 dropout
Q.push({topic:'Microchips',link:'s7805',type:'mc',title:'A regulator with a weak battery',prompt:'A 7805 regulator is fed only <b>6 V</b>. What does it output?',
 options:['Exactly 5 V','About 4 V','6 V','0 V, and it overheats'],correct:1,
 draw(ctx,S){ctx.fillStyle=PAL.muted;ctx.fillRect(330,90,90,40);ctx.fillStyle=PAL.chip;ctx.fillRect(330,130,90,70);txt(ctx,'7805',375,170,PAL.ink,14);
  wire(ctx,[[180,165],[330,165]]);wire(ctx,[[420,165],[570,165]]);txt(ctx,'IN',300,155,PAL.muted,11);txt(ctx,'OUT',455,155,PAL.muted,11);
  const g=(x,v,l,c)=>{ctx.fillStyle=PAL.raised;ctx.fillRect(x-60,110,120,110);ctx.strokeStyle=PAL.slate;ctx.strokeRect(x-60,110,120,110);txt(ctx,l,x,135,PAL.muted,12);txt(ctx,v,x,185,c,28);};
  g(120,'6.0 V','input',PAL.amber);g(640,S.ans===null?'? V':'≈ 4.0 V','output',S.ans===null?Y:PAL.yellow);
  if(S.ans!==null)txt(ctx,'needs ≈ 2 V of "headroom": 6 − 2 = 4 V',400,270,PAL.muted,13);},
 explain:['A 7805 needs its input at least ~2 V above 5 V (7 V or more) to regulate properly.',
  '✓ Below ~7 V the regulator "drops out": its internal valve is wide open but still loses ~2 V, so the output sags to about 4 V. Feed it 7 V or more.',
  'The regulator always loses some voltage across its internal valve, so the output is never more than the input minus ~2 V.',
  'It doesn\'t shut down. A low input means less heat, not more.']});

// 15. Build: LED fade
Q.push({topic:'Build',link:'capacitor',type:'build',title:'Build: an LED that fades out slowly',prompt:'Fill slots <b>A</b> and <b>B</b> so that the LED lights while the button is held and <b>fades out slowly</b> after you let go.',
 slots:['A','B'],palette:['Wire','Resistor 470 Ω','Capacitor 1000 µF','Diode','Empty'],kinds:['wire','res','cap','diode','empty'],labels:['','470 Ω','1000 µF','',''],
 judge:s=>s.A===2&&s.B===1,
 sim(S,dt){const s=S.slots;const tt=S.ta;const pressed=S.testing&&tt<1.6;let shortC=s.A===0,burn=(s.B===0||s.B===3);
  S.vc=S.vc||0;if(s.A===2){S.vc+= pressed?(1-S.vc)*dt/0.05:(s.B===1?-S.vc*dt/2.2:s.B===2?-S.vc*dt/0.05:-S.vc*dt/0.05);}else S.vc=pressed?1:0;
  let glow=0;if(shortC&&pressed)glow=0;else if(s.B===4)glow=0;else if(s.B===2)glow=pressed?Math.max(0,1-tt/0.3):0;else glow=s.A===2?S.vc:(pressed?1:0);
  if(burn&&S.testing&&tt>0.2&&!shortC)S.burnt=true;return {pressed,glow,shortC};},
 draw(ctx,S){const s=S.slots,T=70,B=280,L=90;const r=S.testing?this.sim(S,S.dt):{pressed:false,glow:0,shortC:false};
  part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[170,T]]);part(ctx,'switch',170,T,250,T,{closed:r.pressed,label:'button'});wire(ctx,[[250,T],[560,T]]);
  const sl=(k,ax,ay,bx,by)=>{const v=s[k];if(v===undefined)part(ctx,'gap',ax,ay,bx,by,{slot:k});else part(ctx,this.kinds[v],ax,ay,bx,by,{label:k+': '+(this.labels[v]||this.palette[v])});};
  sl('A',340,T,340,B);dot(ctx,340,T);dot(ctx,340,B);
  sl('B',560,T,560,170);part(ctx,'led',560,170,560,250,{glow:S.burnt?0:r.glow,burnt:S.burnt});wire(ctx,[[560,250],[560,B],[L,B]]);
  if(S.testing){txt(ctx,r.pressed?'👆 button held':'button released…',690,140,r.pressed?PAL.good:PAL.muted,14);if(r.shortC&&r.pressed)txt(ctx,'💥 slot A shorts the battery!',690,170,PAL.bad,13);}},
 explain:S=>{const s=S.slots;if(s.A===2&&s.B===1)return '✓ The capacitor (A) fills while the button is held, then keeps feeding the LED through the resistor (B), which also limits the current. That gives a slow fade.';
  const m=[];if(s.A===0)m.push('Slot A as a wire connects + straight to ground: a short circuit.');if(s.A!==2)m.push('Slot A needs an <b>energy reserve</b> that keeps the LED fed after you let go: a big capacitor.');
  if(s.B===0||s.B===3)m.push('Slot B must <b>limit the LED current</b>. A wire or diode lets it burn.');if(s.B===2)m.push('A capacitor in slot B blocks steady DC, so the LED only flashes.');if(s.B===4)m.push('Slot B empty means an open circuit, so the LED never lights.');
  return m.join(' ')+' <b>Answer: A = capacitor 1000 µF, B = resistor 470 Ω.</b>';}});

// 16. Build: night light
Q.push({topic:'Build',link:'transistor',type:'build',title:'Build: an automatic night light',prompt:'Fill slots <b>A</b> (top) and <b>B</b> (bottom) of the divider on the transistor\'s base so the LED turns <b>on when it gets dark</b>. An LDR\'s resistance is low in light and high in the dark.',
 slots:['A','B'],palette:['Resistor 47 kΩ','LDR (light sensor)','Wire','Capacitor'],kinds:['res','ldr','wire','cap'],labels:['47 kΩ','LDR','',''],
 judge:s=>s.A===0&&s.B===1,
 sim(S){const s=S.slots,tt=S.ta;const light=0.5+0.5*Math.cos(tt*1.2);const ldr=1000*Math.pow(200,1-light);const R=k=>k===0?47000:k===1?ldr:k===2?0.001:1e12;
  const ra=R(s.A),rb=R(s.B);const vb=9*rb/(ra+rb);return {light,on:vb>0.7};},
 draw(ctx,S){const s=S.slots,T=40,B=290,x=260;const r=S.testing?this.sim(S):{light:1,on:false};
  ctx.fillStyle=`rgb(${Math.round(10+60*r.light)},${Math.round(15+110*r.light)},${Math.round(40+150*r.light)})`;ctx.fillRect(620,0,180,340);txt(ctx,r.light>0.5?'☀️':'🌙',710,90,PAL.white,40);
  if(S.testing)txt(ctx,r.light>0.5?'daytime':'night',710,130,PAL.white,14);
  wire(ctx,[[60,T],[560,T]],PAL.redSoft);txt(ctx,'+9 V',56,T+4,PAL.redSoft,12,'right');wire(ctx,[[60,B],[560,B]],PAL.blue);txt(ctx,'0 V',56,B+4,PAL.blue,12,'right');
  const sl=(k,ax,ay,bx,by)=>{const v=s[k];if(v===undefined)part(ctx,'gap',ax,ay,bx,by,{slot:k});else part(ctx,this.kinds[v],ax,ay,bx,by,{label:k+': '+(this.labels[v]||this.palette[v])});};
  sl('A',x,T,x,165);sl('B',x,165,x,B);dot(ctx,x,165);wire(ctx,[[x,165],[340,165]]);part(ctx,'res',340,165,420,165,{label:'10 kΩ'});wire(ctx,[[420,165],[466,165]]);
  npnQ(ctx,500,165,r.on);wire(ctx,[[510,131],[510,120]]);part(ctx,'led',510,50,510,120,{glow:r.on?1:0,rgb:'250,204,21'});wire(ctx,[[510,50],[510,T]]);wire(ctx,[[510,199],[510,B]]);
  if(S.testing)txt(ctx,'light: '+(r.on?'ON':'off'),510,320,r.on?PAL.yellowSoft:PAL.muted,14);},
 explain:S=>{const s=S.slots;if(s.A===0&&s.B===1)return '✓ In the dark the LDR (bottom) becomes a big resistance, so the base voltage rises above 0.7 V and the transistor lights the LED. In daylight the LDR is small and pulls the base low.';
  if(s.A===1&&s.B===0)return 'Close! With the LDR on top it works <b>backwards</b>: the light turns on in daylight. Swap them: <b>A = 47 kΩ, B = LDR</b>.';
  return 'You need a <b>voltage divider</b> that changes with light: a fixed resistor on top (A = 47 kΩ) and the LDR at the bottom (B), so darkness raises the base voltage. A wire forces the base fully high or low, and a capacitor blocks the steady DC.';}});

// ================= UI =================
// ===== More challenges for the circuits (generated block) =====
const QM_T=80,QM_B=280;
function qmMeter(ctx,x,y,label,val,col){ctx.fillStyle=PAL.panel;ctx.strokeStyle=col||PAL.yellow;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,150,64,8);ctx.fill();ctx.stroke();txt(ctx,label,x+75,y+22,PAL.muted,12);txt(ctx,val,x+75,y+50,PAL.white,18);}
function qmSeg(ctx,x,y,s,on,dim){drawDigit(ctx,x,y,s,on,{col:dim?'#7f1d1d':PAL.bad});}

// A. Floating input
Q.push({order:[2, 0, 3, 1],topic:'Sensors',link:'sebtn',type:'pick',title:'The counter that counts by itself',prompt:'A push button connects the CLOCK input of a CD4017 to +9 V. When nobody touches it, the counter still <b>counts randomly</b>. What belongs in the gap, between the input and −?',
 options:['A 10 kΩ resistor','A 100 µF capacitor','A wire','Nothing: it\'s a faulty chip'],correct:0,
 draw(ctx,S){const a=S.ans,t=S.ta||0;part(ctx,'batt',80,QM_T,80,QM_B,{label:'9 V',left:true});wire(ctx,[[80,QM_T],[200,QM_T]]);part(ctx,'switch',200,QM_T,280,QM_T,{closed:false,label:'button (released)'});wire(ctx,[[280,QM_T],[360,QM_T],[360,150]]);dot(ctx,360,150);
  wire(ctx,[[360,150],[470,150]]);chipBox(ctx,470,120,130,90,'CD4017','CLK input');part(ctx,a===null?'gap':['res','cap','wire','empty'][a],360,150,360,250,{label:a===0?'10 kΩ':a===1?'100 µF':''});wire(ctx,[[360,250],[360,QM_B],[80,QM_B]]);
  const floating=a!==0&&a!==2;const v=floating?0.5+0.45*Math.sin(t*23)*Math.sin(t*3.1):0;txt(ctx,'input: '+(floating?(v>0.6?'1':v<0.4?'0':'??')+' (floating, picks up noise)':'0 (held low)'),535,240,floating?PAL.bad:PAL.good,13);
  if(a===2)txt(ctx,'wire: pressing the button now shorts the battery! 💥',360,QM_B+30,PAL.bad,13);},
 explain:['✓ A <b>pull-down</b> resistor gently holds the input at 0 V when the button is released, and is weak enough that pressing the button still pulls it up to 9 V. That\'s the 10 kΩ on the reset pins of the dice (projects 13–15).',
  'A capacitor only slows changes: the input still floats and drifts.','With a wire, the input is stuck at 0 V, and pressing the button connects + straight to −: a short circuit!','The chip is fine: a CMOS input connected to nothing "floats" and reads random 0s and 1s from electrical noise. It needs a pull-down.']});

// B. Bounce
Q.push({order:[1, 3, 0, 2],topic:'Sensors',link:'sebtn',type:'mc',title:'One press, three counts',prompt:'You clock a CD4518 counter with a push button (with its pull-down). Sometimes <b>one press adds 2 or 3</b> instead of 1. Why?',
 options:['The metal contacts bounce for a few milliseconds','The battery is too weak','The pull-down resistor is too big','The counter counts both edges'],correct:0,
 draw(ctx,S){const x=60,y=60,w=680,h=200;ctx.fillStyle=PAL.panel;ctx.fillRect(x,y,w,h);ctx.strokeStyle=PAL.line;ctx.strokeRect(x,y,w,h);txt(ctx,'button voltage, zoomed on the first 20 ms of a press',x+8,y+18,PAL.muted,12,'left');
  ctx.strokeStyle=PAL.amber;ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<=400;i++){const q=i/400*0.02;let v=q<0.003?0:(q<0.011?(Math.sin((q-0.003)*2600)>-0.2?1:0):1);const px=x+i/400*w,py=y+h-20-v*(h-60);i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();
  if(S.ans!==null){txt(ctx,'each spike = one more count →',x+w/2,y+h+28,PAL.yellow,13);}},
 explain:['✓ Mechanical contacts <b>bounce</b> like a dropped ball for 1–10 ms, so a fast counter sees several presses. Fix: a 100 nF capacitor across the button, or ignore changes for ~20 ms in code. See the <b>Sensors → Push button</b> page.',
  'A weak battery makes things dimmer, it doesn\'t add counts.','The pull-down size doesn\'t create extra pulses.','The CD4518 counts on one edge only (rising CLK). The extra counts come from the contact bouncing.']});

// C. LDR divider direction
Q.push({order:[2, 1, 0, 3],topic:'Sensors',link:'seldr',type:'mc',title:'More light on the divider',prompt:'The <b>LDR is on top</b> (to +5 V) and a <b>10 kΩ</b> resistor at the bottom (to 0 V). It gets brighter. What does the middle voltage do?',
 options:['It rises','It falls','It stays the same','It goes negative'],correct:0,
 draw(ctx,S){const L=S.ans!==null?0.5+0.5*Math.sin((S.ta||0)*1.5):0.3;const lux=Math.pow(10,-1+L*5),R=Math.min(1e6,7000*Math.pow(lux/10,-0.75)),V=5*10000/(R+10000);
  glowAt(ctx,120,80,L,'250,204,21',70);ctx.fillStyle=`rgba(250,204,21,${0.2+0.8*L})`;ctx.beginPath();ctx.arc(120,80,26,0,7);ctx.fill();
  txt(ctx,'+5 V',330,40,PAL.bad,12);part(ctx,'ldr',330,50,330,150,{label:S.ans!==null?'LDR '+fmtOhm(R):'LDR'});dot(ctx,330,165);wire(ctx,[[330,150],[330,180]]);part(ctx,'res',330,180,330,270,{label:'10 kΩ'});txt(ctx,'0 V',330,292,PAL.muted,12);
  wire(ctx,[[330,165],[420,165]]);if(S.ans!==null)qmMeter(ctx,430,133,'middle voltage',V.toFixed(2)+' V');},
 explain:['✓ More light → the LDR\'s resistance drops → it "pulls" harder towards +5 V than the 10 kΩ pulls towards 0 V → the middle point rises. Swap them and it would fall instead (that\'s how the night light reacts to darkness).',
  'It falls only if the LDR is at the bottom. Here it is on top.','The LDR changes resistance, so the ratio changes, so the voltage changes.','A divider between 0 V and +5 V always stays between 0 and 5 V.']});

// D. LM35 reading
Q.push({topic:'Sensors',link:'selm35',type:'value',title:'Read the LM35',prompt:'Your multimeter shows <b>0.27 V</b> on the LM35\'s output. What temperature is it?',
 slider:{min:0,max:60,def:10,unit:'°C',fmt:v=>Math.round(v)+' °C',val:v=>Math.round(v)},judge:v=>Math.abs(v-27)<=1,
 draw(ctx,S){ctx.fillStyle=PAL.chipDark;ctx.beginPath();ctx.arc(200,150,50,Math.PI,0);ctx.lineTo(250,190);ctx.lineTo(150,190);ctx.closePath();ctx.fill();txt(ctx,'LM35',200,165,PAL.ink2,15);
  ['+Vs','Vout','GND'].forEach((l,i)=>{const x=165+i*35;W(ctx,[[x,190],[x,250]],PAL.gray,3);txt(ctx,l,x,268,i===1?PAL.yellow:PAL.muted,11);});wire(ctx,[[200,250],[200,290],[420,290],[420,240]]);qmMeter(ctx,400,170,'multimeter','0.27 V');
  if(S.done)txt(ctx,'your answer: '+S.val+' °C → '+(S.val*10)+' mV',600,120,Math.abs(S.val-27)<=1?PAL.good:PAL.bad,14);},
 explain:()=>'10 mV per °C, so 0.27 V = 270 mV ÷ 10 = <b>27 °C</b>. That\'s the whole trick of the LM35 (projects 20 and 21).'});

// E. Resistor power
Q.push({order:[3, 1, 0, 2],topic:'Formulas',link:'formulas',type:'mc',title:'Will the resistor survive?',prompt:'A <b>100 Ω</b> resistor ends up with the full <b>9 V</b> across it. It\'s a normal <b>¼ W</b> resistor. What happens?',
 options:['It overheats: it has to burn 0.81 W','Fine: 9 V is a low voltage','Fine: resistors don\'t care about power','It only works if you flip it'],correct:0,
 draw(ctx,S){part(ctx,'batt',120,QM_T,120,QM_B,{label:'9 V',left:true});wire(ctx,[[120,QM_T],[340,QM_T]]);const hot=S.ans!==null?Math.min(1,(S.ta||0)/2):0;glowAt(ctx,390,QM_T,hot,'249,115,22',60);part(ctx,'res',340,QM_T,440,QM_T,{label:'100 Ω, ¼ W'});wire(ctx,[[440,QM_T],[600,QM_T],[600,QM_B],[120,QM_B]]);
  if(S.ans!==null){txt(ctx,'P = V² ÷ R = 9 × 9 ÷ 100 = 0.81 W',360,180,PAL.yellow,16);txt(ctx,hot>0.8?'🔥 smoking: more than 3 × its ¼ W rating':'getting hot…',360,215,PAL.bad,14);}},
 explain:['✓ Power = V² ÷ R = 81 ÷ 100 = <b>0.81 W</b>, three times what a ¼ W resistor can handle: it gets very hot, smells and burns. Use 1 W, or a bigger resistance. See <b>Formulas → Power</b>.',
  'The voltage alone isn\'t the question: power = V × I. With only 100 Ω, the current is 90 mA, and 9 V × 90 mA = 0.81 W.','Every resistor turns power into heat and has a maximum: ¼ W for the usual small ones.','Resistors have no direction.']});

// F. Two LEDs in series
Q.push({order:[1, 0, 2, 3],topic:'LED',link:'led',type:'mc',title:'Two LEDs, one resistor',prompt:'Two red LEDs (≈ 2 V each) <b>in series</b> with one <b>470 Ω</b> resistor on 9 V. About how much current flows?',
 options:['≈ 10 mA','≈ 19 mA','≈ 40 mA','0 mA: two LEDs need two resistors'],correct:0,
 draw(ctx,S){const on=S.ans!==null;part(ctx,'batt',90,QM_T,90,QM_B,{label:'9 V',left:true});wire(ctx,[[90,QM_T],[220,QM_T]]);part(ctx,'res',220,QM_T,320,QM_T,{label:'470 Ω'});wire(ctx,[[320,QM_T],[600,QM_T],[600,110]]);
  part(ctx,'led',600,110,600,180,{glow:on?0.8:0});part(ctx,'led',600,190,600,260,{glow:on?0.8:0});wire(ctx,[[600,180],[600,190]]);wire(ctx,[[600,260],[600,QM_B],[90,QM_B]]);
  if(on)txt(ctx,'I = (9 − 2 − 2) V ÷ 470 Ω ≈ 10.6 mA',330,190,PAL.yellow,15);},
 explain:['✓ In series the same current flows through everything. The LEDs take 2 V each, the resistor gets the rest: (9 − 4) ÷ 470 ≈ <b>10.6 mA</b>. That\'s how the dice face (project 13) lights pairs of dots with one resistor.',
  '19 mA would be one LED alone with less resistance. With two LEDs, there\'s even less voltage left for the resistor.','40 mA would burn the LEDs. The resistor keeps it near 10 mA.','In series, one resistor is enough: the current is the same everywhere in the loop.']});

// G. 555 frequency
Q.push({topic:'Microchips',link:'p8',type:'value',title:'A 555 that blinks once per second',prompt:'A 555 blinker with <b>R1 = 1 kΩ</b> and <b>C = 10 µF</b>. Choose <b>R2</b> so the LED blinks about <b>once per second</b>. (f = 1.44 ÷ ((R1 + 2 × R2) × C))',
 slider:{min:3,max:6,def:3.5,unit:'Ω',fmt:v=>fmtOhm(snapE12(Math.pow(10,v))),val:v=>snapE12(Math.pow(10,v))},judge:R=>{const f=1.44/((1000+2*R)*10e-6);return f>=0.6&&f<=1.6;},
 draw(ctx,S){chipBox(ctx,300,90,160,140,'NE555','astable');const R=S.done?S.val:null;const f=R?1.44/((1000+2*R)*10e-6):0;const on=R?((S.ta||0)*f)%1<0.55:false;
  part(ctx,'led',600,110,600,220,{glow:on?0.9:0});wire(ctx,[[460,160],[600,160]]);txt(ctx,'R1 = 1 kΩ',220,110,PAL.muted,13);txt(ctx,'R2 = '+(R?fmtOhm(R):'?'),220,140,PAL.yellow,13);txt(ctx,'C = 10 µF',220,170,PAL.muted,13);
  if(R)txt(ctx,'f = 1.44 ÷ ((1k + 2 × '+fmtOhm(R)+') × 10 µF) = '+(f<10?f.toFixed(2):f.toFixed(0))+' Hz',400,280,f>=0.6&&f<=1.6?PAL.good:PAL.bad,14);},
 explain:()=>'1 Hz means (R1 + 2 × R2) × C ≈ 1.44, so R1 + 2 R2 ≈ 144 kΩ and <b>R2 ≈ 68–72 kΩ</b>. Anything from 47 kΩ to 100 kΩ blinks about once per second. Project 8 uses 47 kΩ: about 1.5 times per second.'});

// H. 4017 count to 5
Q.push({topic:'Microchips',link:'s4017',type:'mc',title:'Count to 5 with a CD4017',prompt:'You want 5 LEDs to chase in a loop (Q0 → Q4, then back). Which output do you wire to <b>RESET</b> (pin 15)?',
 options:['Q4','Q5','Q6','Q9'],correct:1,
 draw(ctx,S){const n=S.ans===null?10:[4,5,6,9][S.ans];const step=Math.floor((S.ta||0)*4)%n;for(let i=0;i<10;i++){const x=110+i*62,on=S.ans!==null&&i===step;glowAt(ctx,x,150,on?0.9:0,'239,68,68',30);ctx.fillStyle=on?PAL.bad:'#3b1d1d';ctx.beginPath();ctx.arc(x,150,14,0,7);ctx.fill();txt(ctx,'Q'+i,x,190,i<5?PAL.ink2:PAL.muted2,12);}
  if(S.ans!==null)txt(ctx,'reset on Q'+[4,5,6,9][S.ans]+' → counts '+n+' states (Q0…Q'+(n-1)+')',400,250,S.ans===1?PAL.good:PAL.bad,15);},
 explain:['Q4 resets as soon as it\'s reached: only Q0–Q3 ever light, 4 states.','✓ The moment Q5 turns on, it resets the counter to Q0, so you see Q0 → Q4: <b>5 states</b>. Rule: to count N states, reset with output Q<i>N</i>. The dice use Q6 for 6 faces.','Q6 gives 6 states (that\'s the dice).','Q9 gives 9 states, and resetting is useless for 10: just leave RESET to ground.']});

// I. Multiplexing
Q.push({order:[2, 3, 0, 1],topic:'Circuits',link:'p12',type:'mc',title:'Two displays, shared wires',prompt:'In the dice and the thermometer, both 7-segment displays share the <b>same 8 segment wires</b>. How can they show different digits?',
 options:['They are lit one at a time, switching every few ms','Each segment wire carries two voltages','The second display is a mirror of the first','They can\'t: both always show the same digit'],correct:0,
 draw(ctx,S){const slow=S.ans!==null,t=S.ta||0,which=slow?Math.floor(t*1.5)%2:-1;qmSeg(ctx,250,80,1.4,'abged',which===1);qmSeg(ctx,420,80,1.4,'abgcd',which===0);
  if(slow)txt(ctx,'slow motion: display '+(which+1)+' on, the other off',400,280,PAL.yellow,14);else txt(ctx,'shows "23"',400,280,PAL.muted,14);},
 explain:['✓ <b>Multiplexing</b>: the Arduino sets the segments for digit 1 and switches on its transistor, then 4 ms later does the same for digit 2, and so on. Your eye blends it into two steady digits.','A wire is at one voltage at a time.','They are wired the same way, but switched separately.','With the trick of switching, they can (projects 12 and 20).']});

// J. Common cathode
Q.push({order:[1, 2, 3, 0],topic:'Circuits',link:'parts',type:'mc',title:'Where does COM go?',prompt:'The SC39-11SURKWA is a <b>common-cathode</b> display. Where does its COM pin go?',
 options:['To − (ground)','To + (5 V)','To + through a resistor','To any segment pin'],correct:0,
 draw(ctx,S){const ok=S.ans===0;qmSeg(ctx,330,60,1.6,ok?'abcdefg':'',false);txt(ctx,'COM',360,262,PAL.ink2,13);wire(ctx,[[360,240],[360,250]]);if(S.ans!==null)txt(ctx,ok?'all cathodes to ground: segments light when their pin goes +':'cathodes at + : no LED can be forward-biased',400,295,ok?PAL.good:PAL.bad,14);},
 explain:['✓ "Common cathode" = all the LEDs\' minus ends are joined at COM. COM goes to ground, and each segment lights when its pin gets + through its resistor.','That\'s for common-<b>anode</b> displays. Here nothing would light.','Still the anode-side idea: wrong type.','COM is the shared return of every segment.']});

// K. Base resistor missing
Q.push({order:[3, 0, 2, 1],topic:'Transistor',link:'transistor',type:'mc',title:'No base resistor',prompt:'An Arduino pin (5 V) is wired <b>straight</b> to a BC547\'s base, with no resistor. What happens?',
 options:['Far too much base current: the pin and the transistor overheat','It works perfectly, just brighter','Nothing: a base needs no current','The transistor only works half the time'],correct:0,
 draw(ctx,S){npnQ(ctx,400,170,S.ans!==null);wire(ctx,[[200,170],[366,170]]);chipBox(ctx,90,130,110,80,'Arduino','pin 5 V');if(S.ans!==null){glowAt(ctx,380,170,0.8,'249,115,22',50);txt(ctx,'base = a diode to ground (0.7 V): 5 V straight in = huge current',400,260,PAL.bad,13);}},
 explain:['✓ The base–emitter junction is a diode: above 0.7 V its current shoots up. With no resistor, the pin tries to push far more than its ~20–40 mA: both get damaged. A 1 kΩ gives (5 − 0.7) ÷ 1 k ≈ 4 mA, plenty.','The LED/load current is set by the transistor and its own resistor, not by more base current, and the pin is overloaded.','A bipolar transistor needs a small base current to switch on; it must be limited by a resistor.','It switches on fully, but at the cost of an overloaded pin.']});

// L. Flyback diode direction
Q.push({order:[1, 2, 0, 3],topic:'Diode',link:'relay',type:'mc',title:'The relay\'s diode',prompt:'A transistor drives a relay coil. Which way must the <b>flyback diode</b> across the coil go?',
 options:['Stripe (cathode) towards +','Stripe towards the transistor (−)','Either way','No diode is needed with a relay'],correct:0,
 draw(ctx,S){txt(ctx,'+9 V',300,46,PAL.bad,12);wire(ctx,[[300,55],[300,90]]);part(ctx,'coil',300,90,300,210,{label:'relay coil'});wire(ctx,[[300,210],[300,240]]);npnQ(ctx,290,274,S.ans!==null);
  wire(ctx,[[300,90],[400,90]]);wire(ctx,[[300,210],[400,210]]);part(ctx,'diode',400,210,400,90,{label:S.ans===1?'diode (stripe down)':'diode (stripe up)',col:S.ans===null?WIRE:S.ans===0?PAL.good:PAL.bad});
  if(S.ans===1)txt(ctx,'💥 short: + straight through the diode',560,260,PAL.bad,13,'left');if(S.ans===0)txt(ctx,'off normally; catches the spike',560,260,PAL.good,13,'left');},
 explain:['✓ Normally the diode is <b>reversed</b> (stripe to +) so it carries nothing. When the transistor switches off, the coil\'s voltage flips and the diode conducts, letting the energy loop round instead of zapping the transistor (projects 6, 7 and B).','Stripe down = forward-biased: it shorts the supply as soon as the transistor turns on.','Only one way protects without shorting.','The coil kick can reach tens of volts: without the diode the transistor eventually dies.']});

// M. 555 pin 5
Q.push({order:[2, 0, 1, 3],topic:'Microchips',link:'p17',type:'mc',title:'Pushing on pin 5',prompt:'In the siren, the slow 555 pulls the fast 555\'s <b>pin 5 (CTRL)</b> up through 10 kΩ. What does that do to the tone?',
 options:['Lower note','Higher note','Louder, same note','The tone stops'],correct:0,
 draw(ctx,S){chipBox(ctx,320,110,160,110,'NE555','tone');txt(ctx,'pin 5 ↑',260,165,PAL.yellow,15);if(S.ans!==null){const f=2+Math.sin((S.ta||0)*4)*0.8;ctx.strokeStyle=PAL.blue;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=200;i++){const x=520+i,y=165-30*Math.sign(Math.sin(i/200*Math.PI*2*f*2));i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}},
 explain:['✓ Pin 5 is the 555\'s "⅔ mark". Raise it and the capacitor must fill higher before each flip: every cycle takes longer → a <b>lower</b> note. Pull it down → higher. That\'s the pin-pon.','The opposite: pulling pin 5 down gives the higher note.','The output still swings 0–9 V: the volume stays the same.','The 555 keeps oscillating, just at another rhythm.']});

// N. Fuzz
Q.push({order:[1, 3, 2, 0],topic:'Circuits',link:'p18',type:'mc',title:'Why does clipping sound fuzzy?',prompt:'The fuzz pedal slices the tops and bottoms of the guitar wave flat. Why does that sound buzzy?',
 options:['A square-ish wave contains many extra harmonics','It only makes the sound louder','It removes the bass','It adds an echo'],correct:0,
 draw(ctx,S){const k=S.ans!==null?1:0;ctx.strokeStyle=PAL.blue;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=600;i++){const x=100+i,y=170-70*Math.sin(i/600*Math.PI*8);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
  if(k){ctx.strokeStyle=PAL.orange;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=600;i++){const x=100+i,y=170-Math.max(-35,Math.min(35,70*Math.sin(i/600*Math.PI*8)*3));i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();txt(ctx,'blue: clean string · orange: clipped (≈ square)',400,280,PAL.yellow,14);}},
 explain:['✓ Any wave shape is a mix of sine waves. A pure-ish string note is mostly one; a square wave adds 3×, 5×, 7×… the frequency (odd harmonics). Those extra high tones are the buzz. Same as the Ruby\'s overdrive, pushed further.','It is louder too, but the character changes because of the new harmonics.','The fundamental (the bass of the note) is still there.','Echo needs a delay; clipping is instant.']});

// O. LM339 ladder scale
Q.push({topic:'Circuits',link:'p21',type:'value',title:'Set the bar-graph scale',prompt:'In the bar thermometer, a current flows through a ladder of <b>100 Ω</b> rungs, and each rung is one segment step. The LM35 gives 10 mV/°C. Which ladder current gives <b>2 °C per segment</b>?',
 slider:{min:0.05,max:0.5,def:0.35,unit:'mA',fmt:v=>v.toFixed(2)+' mA',val:v=>Math.round(v*100)/100},judge:v=>v>=0.19&&v<=0.21,
 draw(ctx,S){const v=S.done?S.val/1000:null;for(let i=0;i<10;i++){const th=v?(800+100*i)*v:null,on=v?0.22>=th:false;ctx.fillStyle=on?PAL.green:'#14301f';ctx.fillRect(140+i*52,120,40,90);if(v)txt(ctx,(th*100).toFixed(0)+'°',160+i*52,232,PAL.muted,11);}
  txt(ctx,'room at 22 °C → LM35 = 0.22 V',400,90,PAL.ink2,14);if(v)txt(ctx,'each step = '+(v*100*100).toFixed(1)+' °C',400,275,Math.abs(v*1000-0.2)<=0.01?PAL.good:PAL.bad,15);},
 explain:()=>'2 °C = 20 mV. Ohm\'s law: I = U ÷ R = 0.020 V ÷ 100 Ω = <b>0.2 mA</b>. That\'s what the trimmer sets in project 21 (with 800 Ω at the bottom, the first segment lights at 16 °C).'});
// ===== Core ideas and chip pin-by-pin questions =====
// small drawing helpers for these questions
const qChip=(ctx,x,y,name,L,R,hl=[])=>{const n=L.length,h=n*34+16;ctx.fillStyle=PAL.chip;ctx.fillRect(x,y,120,h);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(x,y,120,h);
  ctx.fillStyle=BG;ctx.beginPath();ctx.arc(x+60,y,9,0,Math.PI);ctx.fill();ctx.stroke();txt(ctx,name,x+60,y+h/2+4,PAL.ink,13);
  L.forEach((p,i)=>{const yy=y+25+i*34,on=hl.includes(p);W(ctx,[[x-22,yy],[x,yy]],on?Y:WIRE,on?4:3);txt(ctx,p,x+6,yy+4,on?Y:PAL.muted,10,'left');});
  R.forEach((p,i)=>{const yy=y+25+i*34,on=hl.includes(p);W(ctx,[[x+120,yy],[x+142,yy]],on?Y:WIRE,on?4:3);txt(ctx,p,x+114,yy+4,on?Y:PAL.muted,10,'right');});};
const qLoop=(ctx,S,a,b,c,lit)=>{const {T,B,L,R}=LOOP;part(ctx,'batt',L,T,L,B,{label:'9 V',left:true});wire(ctx,[[L,T],[260,T]]);part(ctx,a[0],260,T,360,T,a[1]||{});
  wire(ctx,[[360,T],[R,T],[R,130]]);part(ctx,b[0],R,130,R,200,b[1]||{});part(ctx,c[0],R,200,R,250,c[1]||{});wire(ctx,[[R,250],[R,B],[L,B]]);gndSym(ctx,350,B);
  if(lit){S.off=(S.off||0)+S.dt*40;dots(ctx,[[L,B-20],[L,T],[R,T],[R,B],[L,B]],S.off,'rgba(251,191,36,.5)');}};
const done=S=>S.ans!==null;

Q.push({topic:'Core ideas',link:'covolt',type:'mc',title:'Same wire, same voltage',prompt:'Point <b>A</b> (right after the resistor) reads <b>2.1 V</b>. Point <b>B</b> is further along the <b>same wire</b>, just before the LED. What does B read?',
 options:['2.1 V, the same','A bit less than 2.1 V','A bit more than 2.1 V','0 V'],correct:0,
 draw(ctx,S){qLoop(ctx,S,['res',{label:'470 Ω'}],['led',{glow:0.8}],['wire'],true);[[400,90,'A'],[560,90,'B']].forEach(([x,y,n])=>{ctx.fillStyle=Y;ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();txt(ctx,n,x,y-12,Y,14);});
  if(done(S))txt(ctx,'one wire = one node = one voltage: A and B both 2.1 V',350,320,PAL.good,14);},
 explain:['✓ A wire has (practically) no resistance, so no voltage is lost along it. Every point of one wire is at the same voltage: that\'s a node.','Voltage only drops across parts, not along a wire.','Nothing between A and B can raise the voltage.','0 V is the ground side, after the LED.']});

Q.push({topic:'Core ideas',link:'covolt',type:'mc',title:'Who takes the rest?',prompt:'9 V battery, a <b>1 kΩ</b> resistor and a red LED (≈ 2 V) in one loop. What voltage is across the <b>resistor</b>?',
 options:['About 7 V','About 2 V','9 V','4.5 V'],correct:0,
 draw(ctx,S){qLoop(ctx,S,['res',{label:'1 kΩ'}],['led',{glow:0.7}],['wire'],true);if(done(S)){txt(ctx,'drop 7 V',310,130,PAL.amber,14);txt(ctx,'drop 2 V',640,170,PAL.amber,14,'left');txt(ctx,'7 + 2 = 9 V: current = 7 V ÷ 1 kΩ = 7 mA',350,320,PAL.good,14);}},
 explain:['✓ The drops around the loop add up to 9 V. The LED takes its ≈ 2 V, the resistor takes the rest: 7 V. That sets the current: 7 V ÷ 1 kΩ = 7 mA.','2 V is the LED\'s share, not the resistor\'s.','The resistor would only take 9 V if the LED took nothing.','The voltages are not split in half: the LED\'s drop is fixed, the resistor takes the rest.']});

Q.push({topic:'Core ideas',link:'covolt',type:'mc',title:'The open switch',prompt:'A 9 V battery, a 470 Ω resistor, an LED and a switch in one loop. The switch is <b>open</b>. What voltage appears across the open switch?',
 options:['Almost the whole 9 V','0 V: no current, no voltage','2 V','4.5 V'],correct:0,
 draw(ctx,S){qLoop(ctx,S,['res',{label:'470 Ω'}],['led',{glow:0}],['switch',{closed:false}],false);if(done(S))txt(ctx,'no current → no drop on R → the open gap takes the push',350,320,PAL.good,14);},
 explain:['✓ No current flows, so the resistor drops nothing (V = R × 0) and the dark LED almost nothing: the open switch has (almost) the full 9 V across it. That\'s why you can get a shock across an open switch on mains.','No current doesn\'t mean no voltage: the battery still pushes, the gap holds back the whole push.','2 V would be the LED\'s share when lit.','Nothing splits it in half.']});

Q.push({topic:'Core ideas',link:'coio',type:'mc',title:'An input left unconnected',prompt:'A CMOS chip input (like the 4017\'s clock) is connected to <b>nothing</b>. What does the chip read?',
 options:['HIGH or LOW at random, changing by itself','Always LOW (0 V)','Always HIGH','Nothing: the chip refuses to work'],correct:0,
 draw(ctx,S){ctx.fillStyle=PAL.chip;ctx.fillRect(400,110,170,110);ctx.strokeStyle=PAL.slate;ctx.strokeRect(400,110,170,110);txt(ctx,'chip input',485,150,PAL.ink,14);W(ctx,[[300,165],[400,165]],PAL.amber,3);txt(ctx,'not connected',290,170,PAL.amber,13,'right');
  if(done(S)){const v=4.5+3.5*Math.sin(S.time*7)+Math.sin(S.time*23);txt(ctx,'reads '+(v>4.5?'HIGH':'LOW'),485,195,PAL.bad,16);txt(ctx,'floating: stray charges decide. Fix: a 10 kΩ pull-up or pull-down',400,290,PAL.good,14);}},
 explain:['✓ A CMOS input takes almost no current, so with nothing holding it, stray charges (your hand, nearby wires, the 50 Hz of the mains) move it across the threshold: random readings. Always give an input a pull-up, a pull-down, a wire or an output.','Nothing pulls it to 0 V.','Nothing pulls it to 9 V.','The chip works; it just reads garbage.']});

Q.push({topic:'Core ideas',link:'copath',type:'mc',title:'Pressing the button',prompt:'A 10 kΩ <b>pull-up</b> holds a chip input at 9 V, and a button joins the input to ground. You <b>press</b> it. What happens?',
 options:['The input reads 0 V and 0.9 mA flows through the resistor and the button','The input reads 9 V and no current flows','The input reads 4.5 V','0.9 mA flows into the input pin'],correct:0,
 draw(ctx,S){W(ctx,[[200,60],[300,60]],PAL.redSoft,4);txt(ctx,'+9 V',200,50,PAL.redSoft,13,'left');part(ctx,'res',300,60,300,150,{label:'10 kΩ'});wire(ctx,[[300,150],[480,150]]);dot(ctx,300,150);
  part(ctx,'switch',300,150,300,250,{closed:done(S),label:'button'});gndSym(ctx,300,250);ctx.fillStyle=PAL.chip;ctx.fillRect(480,110,150,80);txt(ctx,'chip input',555,145,PAL.ink,13);
  if(done(S)){txt(ctx,'sees 0 V',555,170,PAL.amber,14);S.off=(S.off||0)+S.dt*40;dots(ctx,[[300,60],[300,250]],S.off,'rgba(251,191,36,.7)');txt(ctx,'9 V ÷ 10 kΩ = 0.9 mA through R and the button',400,310,PAL.good,14);}},
 explain:['✓ The button ties the input\'s node to ground, so it reads 0 V. The current goes +9 V → 10 kΩ → button → ground: 0.9 mA. The resistor stops this from being a short circuit.','That\'s the released state.','The button joins the node straight to ground: no halfway.','The input takes almost nothing: the current goes through the button.']});

Q.push({topic:'Core ideas',link:'coload',type:'mc',title:'Adding up the currents',prompt:'One 9 V battery feeds a 555 (5 mA), an LED on its output (11 mA) and a 4017 with its LED (9 mA). How much current leaves the battery?',
 options:['25 mA','11 mA, the biggest one','A fixed 500 mA: that\'s what a 9 V battery gives','9 mA'],correct:0,
 draw(ctx,S){[['555',5],['LED',11],['4017+LED',9]].forEach(([n,i],k)=>{const x=280+k*150;W(ctx,[[x,70],[x,120]]);ctx.fillStyle=PAL.raised;ctx.fillRect(x-55,120,110,60);txt(ctx,n,x,148,PAL.ink,13);txt(ctx,i+' mA',x,168,Y,13);W(ctx,[[x,180],[x,240]]);});
  W(ctx,[[120,70],[600,70]],PAL.redSoft,4);W(ctx,[[120,240],[600,240]],PAL.slate,4);part(ctx,'batt',120,70,120,240,{label:'9 V',left:true});if(done(S))txt(ctx,'5 + 11 + 9 = 25 mA → 500 mAh ÷ 25 mA ≈ 20 hours',380,300,PAL.good,15);},
 explain:['✓ Each part takes its own current and the currents add up: 5 + 11 + 9 = 25 mA. A 500 mAh battery lasts about 20 hours.','Currents add up; they don\'t take the biggest.','A battery gives a voltage; the load decides the current. 500 mAh is its capacity (how long), not a current.','That\'s only one of the three.']});

Q.push({topic:'Core ideas',link:'cocap',type:'mc',title:'After R × C',prompt:'An empty <b>100 µF</b> capacitor fills through <b>10 kΩ</b> from 9 V. Roughly what is its voltage after <b>1 second</b>?',
 options:['About 5.7 V (63 %)','9 V: full','4.5 V: half','0.9 V'],correct:0,
 draw(ctx,S){const x0=150,x1=650,yb=270,yt=70;ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(x0,yt,x1-x0,yb-yt);ctx.strokeStyle=PAL.blue;ctx.lineWidth=3;ctx.beginPath();
  for(let i=0;i<=500;i++){const t=i/100,v=9*(1-Math.exp(-t));const yy=yb-v/9*(yb-yt);i?ctx.lineTo(x0+i,yy):ctx.moveTo(x0,yy);}ctx.stroke();txt(ctx,'0 s',x0,yb+16,PAL.muted,11);txt(ctx,'5 s',x1,yb+16,PAL.muted,11);
  if(done(S)){ctx.setLineDash([4,4]);ctx.strokeStyle=PAL.amber;ctx.beginPath();ctx.moveTo(x0+100,yb);ctx.lineTo(x0+100,yb-0.632*(yb-yt));ctx.lineTo(x0,yb-0.632*(yb-yt));ctx.stroke();ctx.setLineDash([]);txt(ctx,'R×C = 1 s → 63 % = 5.7 V',x0+110,yb-0.632*(yb-yt)-8,PAL.amber,13,'left');}},
 explain:['✓ R × C = 10 kΩ × 100 µF = 1 s. After one R×C the capacitor is at 63 % of the push: 5.7 V. It takes about 5 × R×C (5 s) to be practically full.','Full takes about 5 × R×C.','Half is reached a bit earlier, at 0.7 × R×C.','That would be a tenth: far too slow.']});

Q.push({topic:'Core ideas',link:'cothr',type:'mc',title:'Why two marks?',prompt:'A slow, noisy signal (a light sensor at dusk) goes into a digital input. Why use an input with <b>two</b> thresholds (a Schmitt trigger)?',
 options:['So the output changes once, instead of flickering while the noise crosses the mark','To make the input twice as fast','To double the voltage','So it uses less current'],correct:0,
 draw(ctx,S){ctx.strokeStyle=PAL.cyan;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=600;i++){const v=4.5+2.5*Math.sin(i/600*Math.PI*2)+Math.sin(i*1.7)*0.5;const yy=280-v*22;i?ctx.lineTo(100+i,yy):ctx.moveTo(100,yy);}ctx.stroke();
  ctx.setLineDash([4,4]);ctx.strokeStyle=PAL.amber;[[4.5,!done(S)],[5.5,done(S)],[3.5,done(S)]].forEach(([v,on])=>{if(!on)return;ctx.beginPath();ctx.moveTo(100,280-v*22);ctx.lineTo(700,280-v*22);ctx.stroke();});ctx.setLineDash([]);
  txt(ctx,done(S)?'two marks: ON above 5.5 V, OFF below 3.5 V → one clean change each way':'one mark: the noise crosses it many times',400,40,done(S)?PAL.good:PAL.amber,14);},
 explain:['✓ With one mark, every wiggle of noise around it flips the output, and a counter counts each flip. With two marks, it turns ON above the high one and only OFF below the low one: the zone between is "keep what you had".','Speed has nothing to do with it.','It doesn\'t change voltages.','The current is the same.']});

Q.push({topic:'Core ideas',link:'cosign',type:'mc',title:'Moving the ground',prompt:'Two 9 V batteries are stacked (A on top, B between them, C at the bottom). You call <b>B</b> ground (0 V). What voltage is <b>C</b>?',
 options:['−9 V','0 V','+9 V','+18 V'],correct:0,
 draw(ctx,S){part(ctx,'batt',300,60,300,170);part(ctx,'batt',300,170,300,280);[['A',60,'+9 V'],['B',170,'0 V'],['C',280,'−9 V']].forEach(([n,y,v])=>{W(ctx,[[300,y],[420,y]]);txt(ctx,'point '+n,430,y+5,PAL.ink,14,'left');if(done(S))txt(ctx,v,540,y+5,v[0]==='−'?PAL.blue:v[0]==='+'?PAL.redSoft:PAL.good,16,'left');});gndSym(ctx,360,172);},
 explain:['✓ C is 9 V <i>below</i> the point you called 0 V, so it reads −9 V. A reads +9 V. Across each battery it\'s still 9 V: moving the reference changes the numbers, not the circuit.','B is the 0 V point, not C.','+9 V is A, above B.','A is 18 V above C, but C is below the reference.']});

Q.push({topic:'Core ideas',link:'coelec',type:'mc',title:'Why is the light instant?',prompt:'Electrons drift along a wire slower than a snail. So why does a lamp light <b>instantly</b> when you close the switch?',
 options:['The wire is already full of electrons: the push travels at nearly the speed of light and they all start moving at once','Electrons really move at the speed of light','The lamp stores some electricity','The battery fills the wire in advance'],correct:0,
 draw(ctx,S){ctx.fillStyle=PAL.panel;ctx.fillRect(120,120,560,70);for(let i=0;i<70;i++){const x=125+((i*83)%550)+(done(S)?(S.time*6)%8:0),y=128+((i*37)%55);ctx.fillStyle=PAL.blue;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();}
  txt(ctx,'a wire full of free electrons',400,108,PAL.muted,13);if(done(S))txt(ctx,'like a full hose: open the tap and water comes out at the far end at once',400,240,PAL.good,14);},
 explain:['✓ The wire is already full. Closing the switch sends a push (an electric field) along the whole loop at nearly the speed of light, so the electrons already inside the lamp start moving immediately, even though each one only drifts a fraction of a millimetre per second.','The electrons themselves are slow; the push is fast.','A lamp doesn\'t store electricity.','The electrons are always there, nothing needs filling.']});

Q.push({topic:'Core ideas',link:'codec',type:'mc',title:'The 100 nF beside the chip',prompt:'Why does every chip get a <b>100 nF</b> capacitor right beside its power pins?',
 options:['It\'s a small local reserve that feeds the chip\'s quick current gulps, so the supply doesn\'t dip','It sets the chip\'s timing','It blocks the DC from the battery','It protects against a reversed battery'],correct:0,
 draw(ctx,S){part(ctx,'batt',120,90,120,250,{label:'9 V',left:true});ctx.strokeStyle=PAL.ink2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(120,90);for(let x=120;x<=420;x+=4)ctx.lineTo(x,90+Math.sin(x/9)*5);ctx.stroke();ctx.beginPath();ctx.moveTo(120,250);for(let x=120;x<=420;x+=4)ctx.lineTo(x,250+Math.sin(x/9)*5);ctx.stroke();
  wire(ctx,[[420,90],[520,90]]);wire(ctx,[[420,250],[520,250]]);ctx.fillStyle=PAL.chip;ctx.fillRect(520,120,110,100);txt(ctx,'chip',575,175,PAL.ink,14);if(done(S)){part(ctx,'cap',470,90,470,250,{label:'100 nF',left:true});txt(ctx,'right beside the chip',400,300,PAL.good,14);}},
 explain:['✓ When outputs switch, the chip gulps current for a few millionths of a second. The long supply wires can\'t react that fast, so the voltage at the chip dips. The 100 nF next to it delivers those bursts at once.','Timing is set by the RC parts around a timer, not the decoupling capacitor.','It is across the supply, not in series: the DC still reaches the chip.','A diode does that.']});

Q.push({topic:'Microchips',link:'s555b',type:'mc',title:'NE555: pin 2 falls',prompt:'An NE555 on 9 V. Its <b>pin 2</b> (TRIG) is pulled below <b>3 V</b>. What happens?',
 options:['The memory turns ON: pin 3 goes high','The memory turns OFF: pin 3 goes low','Pin 7 starts to drain','Nothing until pin 6 changes'],correct:0,
 draw(ctx,S){qChip(ctx,330,70,'NE555',['1 GND','2 TRIG','3 OUT','4 RESET'],['8 VCC','7 DIS','6 THR','5 CTRL'],['2 TRIG','3 OUT']);txt(ctx,'< 3 V',290,99,Y,13,'right');if(done(S))txt(ctx,'pin 3: HIGH (LED on)',290,167,PAL.good,13,'right');},
 explain:['✓ Pin 2 is the ON button: below ⅓ of the supply (3 V at 9 V) it sets the memory ON, pin 3 goes high and pin 7\'s drain closes.','That\'s pin 6 above ⅔.','Pin 7 drains while the memory is OFF.','Pin 2 acts on its own: it sets the memory.']});

Q.push({topic:'Microchips',link:'s555b',type:'mc',title:'NE555: the unused reset',prompt:'Your 555 circuit doesn\'t need a reset button. What do you do with <b>pin 4</b>?',
 options:['Wire it straight to +9 V','Leave it unconnected','Wire it to ground','Connect it to pin 3'],correct:0,
 draw(ctx,S){qChip(ctx,330,70,'NE555',['1 GND','2 TRIG','3 OUT','4 RESET'],['8 VCC','7 DIS','6 THR','5 CTRL'],['4 RESET']);if(done(S)){W(ctx,[[308,175],[250,175]],PAL.redSoft,3);txt(ctx,'+9 V',244,179,PAL.redSoft,13,'right');}},
 explain:['✓ Pin 4 stops the chip when it\'s low (below 0.7 V), so tie it high: straight to +9 V. The NE555\'s pin 4 even draws about 0.1 mA, another reason not to hang it on a big resistor.','A floating pin 4 can stop the chip at random.','Ground = permanently reset: the chip never runs.','That would make it reset itself every time the output goes low.']});

Q.push({topic:'Microchips',link:'s4017b',type:'mc',title:'CD4017: pin 13 high',prompt:'A 555 clocks a CD4017 chaser. You hold <b>pin 13 (INH)</b> high. What happens?',
 options:['The lit LED stays where it is, though the clock keeps ticking','The count goes back to Q0','It counts twice as fast','All LEDs light'],correct:0,
 draw(ctx,S){for(let i=0;i<10;i++){const on=i===4;ctx.fillStyle=on?PAL.bad:'#3f1d1d';ctx.beginPath();ctx.arc(170+i*50,150,13,0,7);ctx.fill();txt(ctx,'Q'+i,170+i*50,185,PAL.muted,11);}
  txt(ctx,done(S)?'FROZEN at Q4: release INH and it carries on from Q4':'INH (pin 13) → high',400,90,done(S)?PAL.good:Y,14);},
 explain:['✓ INH (inhibit) blocks the clock: the count freezes on the current output. Release it and counting continues from the same place. It\'s also called ENABLE (low = enabled).','That\'s RESET (pin 15).','Nothing doubles the speed.','Only one output is ever high.']});

Q.push({topic:'Microchips',link:'s4017b',type:'mc',title:'CD4017: carry out',prompt:'A 5 Hz clock drives a CD4017. How often does its <b>CO</b> output (pin 12) pulse?',
 options:['0.5 Hz: once every 10 counts','5 Hz, like the clock','50 Hz','It never changes unless reset'],correct:0,
 draw(ctx,S){ctx.strokeStyle=PAL.cyan;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=40;i++){const x=100+i*15,v=i%2;ctx.lineTo(x,v?80:120);ctx.lineTo(x+15,v?80:120);}ctx.stroke();txt(ctx,'clock 5 Hz',90,104,PAL.cyan,12,'right');
  if(done(S)){ctx.strokeStyle=PAL.yellow;ctx.beginPath();for(let i=0;i<=4;i++){const x=100+i*150,v=i%2===0;ctx.lineTo(x,v?180:220);ctx.lineTo(x+150,v?180:220);}ctx.stroke();txt(ctx,'CO 0.5 Hz',90,204,PAL.yellow,12,'right');}},
 explain:['✓ CO is high for counts 0–4 and low for 5–9: one full cycle every 10 clocks, so 5 Hz ÷ 10 = 0.5 Hz. Its rising edge can clock a second 4017 (tens).','That\'s the clock itself.','The 4017 divides, it never multiplies.','CO follows the count all the time.']});

Q.push({topic:'Microchips',link:'s4511b',type:'mc',title:'CD4511: read the inputs',prompt:'A CD4511\'s inputs read <b>D C B A = 0 1 1 1</b>. What does the display show?',
 options:['7','3','14','Nothing'],correct:0,
 draw(ctx,S){['D','C','B','A'].forEach((n,i)=>{const on=i>0;ctx.fillStyle=on?PAL.good:PAL.slateDark;ctx.beginPath();ctx.arc(200,80+i*50,16,0,7);ctx.fill();txt(ctx,n+' = '+(on?1:0)+'  ('+[8,4,2,1][i]+')',230,85+i*50,PAL.ink,13,'left');});
  drawDigit(ctx,520,70,1.6,done(S)?DIGITS[7]:'',{pad:10,glow:done(S)?10:0});},
 explain:['✓ Weights: D = 8, C = 4, B = 2, A = 1. 0111 = 4 + 2 + 1 = 7.','3 would be 0011 (B and A).','14 is 1110, and anything above 9 isn\'t a digit.','Only 1010–1111 (10–15) blank the display.']});

Q.push({topic:'Microchips',link:'s4511b',type:'mc',title:'CD4511: number 12',prompt:'The inputs read <b>1 1 0 0</b> (= 12). What does the 4511 do?',
 options:['Shows nothing: 10–15 are not valid BCD','Shows 12 on one digit','Shows 2','Shows 8 (all segments)'],correct:0,
 draw(ctx,S){drawDigit(ctx,340,60,1.6,'',{pad:10});txt(ctx,'D C B A = 1100',400,300,PAL.ink,15);if(done(S))txt(ctx,'blank',400,40,PAL.amber,15);},
 explain:['✓ BCD only covers 0–9. For 10–15 the 4511 lights no segment. (One digit can\'t show 12 anyway.)','One 7-segment digit only shows 0–9.','It doesn\'t drop the tens.','All segments on is the lamp test (LT low).']});

Q.push({topic:'Microchips',link:'s386b',type:'mc',title:'LM386: the silent output',prompt:'An LM386 on 9 V, with no music playing. What voltage sits on its output, <b>pin 5</b>?',
 options:['About 4.5 V, half the supply','0 V','9 V','It floats'],correct:0,
 draw(ctx,S){qChip(ctx,330,90,'LM386',['1 GAIN','2 IN−','3 IN+','4 GND'],['8 GAIN','7 BYP','6 VS','5 OUT'],['5 OUT']);if(done(S)){txt(ctx,'4.5 V: room to swing up and down',480,223,PAL.good,13,'left');}},
 explain:['✓ The output idles at half the supply so the music can swing both up and down around it. That\'s why a capacitor sits between pin 5 and the speaker: to block those 4.5 V of DC.','0 V would leave no room to swing down.','9 V would leave no room to swing up.','It\'s actively held at the middle.']});

Q.push({topic:'Microchips',link:'s386b',type:'mc',title:'LM386: the speaker capacitor',prompt:'What happens if you connect the 8 Ω speaker straight to pin 5, <b>without</b> the 220 µF capacitor?',
 options:['4.5 V of DC drives about 0.5 A through the speaker all the time: hot speaker, empty battery, hot chip','Nothing changes','The sound gets better bass','The speaker plays an octave higher'],correct:0,
 draw(ctx,S){qChip(ctx,140,90,'LM386',['1','2','3','4'],['8','7','6','5 OUT'],['5 OUT']);wire(ctx,[[282,217],[480,217]]);part(ctx,done(S)?'wire':'gap',380,217,470,217);ctx.strokeStyle=WIRE;ctx.lineWidth=3;ctx.strokeRect(480,200,16,34);ctx.beginPath();ctx.moveTo(496,200);ctx.lineTo(530,175);ctx.lineTo(530,260);ctx.lineTo(496,234);ctx.stroke();
  if(done(S))txt(ctx,'4.5 V ÷ 8 Ω ≈ 0.56 A of DC',500,300,PAL.bad,14);},
 explain:['✓ The capacitor blocks the 4.5 V DC and passes only the music. Without it, 4.5 V ÷ 8 Ω ≈ 0.56 A flows constantly: the cone sits pushed off-centre, the coil heats, the battery drains and the chip overheats.','The DC current is huge for a speaker.','With 220 µF the bass below ~90 Hz is slightly cut; but no capacitor is no option.','The pitch doesn\'t change.']});

Q.push({topic:'Microchips',link:'s386b',type:'mc',title:'LM386: more gain',prompt:'You add a <b>10 µF</b> capacitor between the LM386\'s <b>pins 1 and 8</b>. What is the gain now?',
 options:['200','20','2','2000'],correct:0,
 draw(ctx,S){qChip(ctx,330,90,'LM386',['1 GAIN','2 IN−','3 IN+','4 GND'],['8 GAIN','7 BYP','6 VS','5 OUT'],['1 GAIN','8 GAIN']);if(done(S)){part(ctx,'cap',308,115,492,115,{label:'10 µF'});}},
 explain:['✓ Pins 1–8 open = gain 20; a 10 µF between them = gain 200. A resistor in series with it (the Ruby\'s 1 kΩ gain knob) sets anything in between.','20 is with nothing between pins 1 and 8.','The LM386 never goes below 20.','200 is the maximum.']});

Q.push({topic:'Capacitor',link:'capacitor',type:'mc',title:'Which way round?',prompt:'An <b>electrolytic</b> capacitor has a + leg. Where does it go?',
 options:['To the side with the higher voltage','To the side with the lower voltage','Either way: capacitors have no polarity','To ground, always'],correct:0,
 draw(ctx,S){wire(ctx,[[200,170],[370,170]]);W(ctx,[[370,140],[370,200]],WIRE,5);ctx.strokeStyle=WIRE;ctx.lineWidth=5;ctx.beginPath();ctx.arc(400,170,24,Math.PI*0.72,Math.PI*1.28);ctx.stroke();wire(ctx,[[380,170],[600,170]]);txt(ctx,'+',356,132,PAL.redSoft,22);
  if(done(S)){txt(ctx,'higher voltage',200,155,PAL.redSoft,13,'left');txt(ctx,'lower voltage',600,155,PAL.muted,13,'right');txt(ctx,'reversed, it heats up and can burst',400,280,PAL.good,14);}},
 explain:['✓ The + leg (the longer one; the stripe marks the − side) goes to the higher voltage. Reversed, an electrolytic leaks, heats up and can burst.','That\'s backwards.','Ceramic capacitors have no polarity; electrolytics do.','The − leg often goes to ground, but the rule is "+ to the higher side".']});

// ===== end of more challenges =====
// ----- categories: every question belongs to one; the full quiz is ordered by category
const CATS=[['Core ideas & formulas','⛰'],['Components','Ω'],['Sensors','☀'],['Microchips','▣'],['Circuits & builds','🛠']];
const CAT_OF={'Core ideas':0,Formulas:0,Resistor:1,Capacitor:1,Diode:1,LED:1,Transistor:1,Sensors:2,Microchips:3,Build:4,Circuits:4};
Q.forEach((q,i)=>{q.cat=CAT_OF[q.topic]??4;q._i=i;});
Q.sort((a,b)=>a.cat-b.cat||a._i-b._i);
// mix the answer positions of questions that don't set their own order
const PERM=[[1,0,2,3],[2,3,0,1],[3,1,0,2],[1,2,3,0],[0,2,1,3],[2,0,3,1]];
Q.forEach((q,i)=>{if(!q.order&&q.options&&q.options.length===4)q.order=PERM[i%PERM.length];});

const fresh=()=>({ans:null,done:false,ta:0,time:0,dt:0,slots:{},val:null,testing:false});
const ST=Q.map(fresh),RES=Q.map(()=>null);
const ALL=Q.map((_,i)=>i);let LIST=ALL,RANDOM=false,cur=0;
const qi=()=>LIST[cur];
const TYPE={pick:'🧩 Pick the part',value:'🎚️ Choose the value',mc:'🔮 What will happen?',build:'🛠️ Build it'};
$('qCount').textContent=Q.length;
function score(){const r=LIST.map(i=>RES[i]),a=r.filter(x=>x!==null).length,c=r.filter(x=>x===true).length;
  $('qScore').innerHTML=RANDOM?`🎲 Random round · <b>${c}</b> / ${a} answered · ${LIST.length} questions`:`Score <b>${c}</b> / ${a} answered · ${Q.length} total`;}
const dotBtn=(p,i)=>`<button class="qd ${p===cur?'cur':''} ${RES[i]===true?'ok':RES[i]===false?'ko':''}" data-p="${p}" title="${Q[i].title}">${p+1}</button>`;
function dotsBar(){let h='';
  if(RANDOM)h=LIST.map((i,p)=>dotBtn(p,i)).join('');
  else CATS.forEach(([n,ic],k)=>{const ps=LIST.map((i,p)=>[i,p]).filter(([i])=>Q[i].cat===k);if(ps.length)h+=`<div class="qcat"><span>${ic} ${n}</span>${ps.map(([i,p])=>dotBtn(p,i)).join('')}</div>`;});
  $('qDots').innerHTML=h;document.querySelectorAll('#qDots .qd').forEach(b=>b.onclick=()=>go(+b.dataset.p));
  $('qModeAll').classList.toggle('active',!RANDOM);$('qModeRnd').classList.toggle('active',RANDOM);}
function feedback(ok,html,link){const f=$('qFeedback');f.hidden=false;f.className='qfb '+(ok?'ok':'ko');
  f.innerHTML=`<b>${ok?'✓ Correct!':'✗ Not quite.'}</b> ${html}<div style="margin-top:8px"><a class="navlink" href="#${link}">📖 Review the lesson</a> &nbsp; <button id="qRetry">↺ Try again</button></div>`;
  $('qRetry').onclick=()=>{Object.assign(ST[qi()],{ans:null,done:false,ta:0,slots:{},val:null,testing:false,burnt:false,vc:0,off:0});render();};}
function record(ok){if(RES[qi()]===null)RES[qi()]=ok;score();dotsBar();}
function render(){const q=Q[qi()],S=ST[qi()];$('quizResults').hidden=true;$('quizCard').hidden=false;
  $('qMeta').innerHTML=`<span class="qtype">${TYPE[q.type]}</span> <span class="qtopic">${CATS[q.cat][1]} ${CATS[q.cat][0]} · ${q.topic}</span> <span class="hint">Question ${cur+1} of ${LIST.length}</span>`;
  $('qTitle').textContent=q.title;$('qPrompt').innerHTML=q.prompt;$('qFeedback').hidden=true;score();dotsBar();
  const C=$('qControls');C.innerHTML='';
  if(q.type==='pick'||q.type==='mc'){const g=document.createElement('div');g.className='qopts';(q.order||q.options.map((_,k)=>k)).forEach(i=>{const o=q.options[i];const b=document.createElement('button');b.textContent=o;
      if(S.ans!==null){b.disabled=true;if(i===q.correct)b.className='right';else if(i===S.ans)b.className='wrong';}
      b.onclick=()=>{if(S.ans!==null)return;S.ans=i;S.ta=0;S.done=true;const ok=i===q.correct;record(ok);render();};g.appendChild(b);});C.appendChild(g);
    if(S.ans!==null){const ok=S.ans===q.correct;feedback(ok,q.explain[S.ans]+(ok?'':' <i>'+q.explain[q.correct]+'</i>'),q.link);}}
  else if(q.type==='value'){const sl=q.slider;if(S.sv===undefined)S.sv=sl.def;
    C.innerHTML=`<div class="controls"><label class="slider" style="flex:1">Your choice<input id="qVal" type="range" min="${sl.min}" max="${sl.max}" step="0.01" value="${S.sv}" style="flex:1;width:auto" ${S.done?'disabled':''}></label><b id="qValT" style="min-width:90px;font-size:1.2rem;color:${PAL.yellow}"></b><button id="qCheck" class="active" ${S.done?'disabled':''}>✔ Check</button></div>`;
    const upd=()=>{S.sv=+$('qVal').value;$('qValT').textContent=sl.fmt(S.sv);};$('qVal').oninput=upd;upd();
    $('qCheck').onclick=()=>{S.val=sl.val(S.sv);S.done=true;S.ta=0;const ok=q.judge(S.val);record(ok);render();};
    if(S.done){const ok=q.judge(S.val);feedback(ok,q.explain(S),q.link);}}
  else if(q.type==='build'){q.slots.forEach(k=>{const row=document.createElement('div');row.className='controls';row.innerHTML=`<b style="min-width:70px">Slot ${k}:</b>`;
      q.palette.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p;if(S.slots[k]===i)b.className='active';b.disabled=S.done;b.onclick=()=>{S.slots[k]=i;S.testing=false;S.burnt=false;render();};row.appendChild(b);});C.appendChild(row);});
    const r=document.createElement('div');r.className='controls';const ready=q.slots.every(k=>S.slots[k]!==undefined);
    r.innerHTML=`<button id="qTest" class="active" ${ready?'':'disabled'}>▶ Test circuit</button>${ready?'':'<span class="hint">Fill every slot first.</span>'}`;C.appendChild(r);
    $('qTest').onclick=()=>{S.testing=true;S.ta=0;S.burnt=false;S.vc=0;if(!S.done){S.done=true;record(q.judge(S.slots));}render();};
    if(S.done){const ok=q.judge(S.slots);feedback(ok,q.explain(S),q.link);}}
  $('qPrev').disabled=cur===0;$('qNext').textContent=cur===LIST.length-1?'🏁 Results':'Next →';}
function go(p){cur=Math.max(0,Math.min(LIST.length-1,p));render();const card=$('quizCard');if(card.getBoundingClientRect().top<0)card.scrollIntoView({behavior:'smooth'});}
// modes: all questions by category, or a fresh round of 10 random ones
function startAll(){RANDOM=false;LIST=ALL;cur=0;render();}
function startRandom(){const pool=ALL.slice();for(let k=pool.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]];}
  LIST=pool.slice(0,10);LIST.forEach(i=>{ST[i]=fresh();RES[i]=null;});RANDOM=true;cur=0;render();$('quizCard').scrollIntoView({behavior:'smooth'});}
$('qModeAll').onclick=startAll;$('qModeRnd').onclick=startRandom;$('qRandomTop').onclick=startRandom;
$('qPrev').onclick=()=>go(cur-1);$('qNext').onclick=()=>{if(cur===LIST.length-1)results();else go(cur+1);};$('qResults').onclick=results;
$('qBack').onclick=()=>render();
$('qRestart').onclick=()=>{if(RANDOM){startRandom();return;}ST.forEach((s,i)=>ST[i]=fresh());RES.fill(null);cur=0;render();};
function results(){const r=LIST.map(i=>RES[i]),c=r.filter(x=>x===true).length,a=r.filter(x=>x!==null).length,n=LIST.length;$('quizCard').hidden=true;$('quizResults').hidden=false;
  const cats={};LIST.forEach(i=>{const k=Q[i].cat;cats[k]=cats[k]||{ok:0,n:0,asked:0,link:Q[i].link};cats[k].asked++;if(RES[i]!==null){cats[k].n++;if(RES[i])cats[k].ok++;else cats[k].link=Q[i].link;}});
  const pct=Math.round(c/n*100);const msg=pct>=85?'⚡ Excellent! You\'ve really understood the lessons.':pct>=60?'👍 Good work. Review the categories below that weren\'t perfect.':'📖 A good start. Re-read the lessons below, then try again.';
  const wrong=LIST.filter(i=>RES[i]===false);
  $('qResBody').innerHTML=`<p class="tldr" style="font-size:1.3rem"><b>${c} / ${n}</b> correct${a<n?' ('+a+' answered)':''}. ${msg}</p>
  <table>${Object.keys(cats).sort((x,y)=>x-y).map(k=>{const v=cats[k];return `<tr><td>${CATS[k][1]} ${CATS[k][0]}</td><td>${v.n?v.ok+' / '+v.n:'not answered'}${v.n<v.asked&&v.n?' ('+(v.asked-v.n)+' skipped)':''} ${v.n&&v.ok<v.n?`· <a class="navlink" href="#${v.link}">review</a>`:v.n?'✓':''}</td></tr>`;}).join('')}</table>
  ${wrong.length?`<h3 class="mt-m">To review</h3><ul>${wrong.map(i=>`<li>${Q[i].title} · <a class="navlink" href="#${Q[i].link}">📖 lesson</a></li>`).join('')}</ul>`:''}
  <div class="qdots" style="margin-top:14px">${LIST.map((i,p)=>`<button class="qd ${RES[i]===true?'ok':RES[i]===false?'ko':''}" data-p="${p}" title="${Q[i].title}">${p+1}</button>`).join('')}</div>`;
  $('qRestart').textContent=RANDOM?'🎲 10 new random questions':'🔄 Start over';
  document.querySelectorAll('#qResBody .qd').forEach(b=>b.onclick=()=>go(+b.dataset.p));}
render();
loop((dt,now)=>{const S=ST[qi()];S.time+=dt;S.ta+=dt;S.dt=dt;
  const c=$('cQuiz'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);try{Q[qi()].draw.call(Q[qi()],ctx,S);}catch(e){console.error(e);}});

})();
