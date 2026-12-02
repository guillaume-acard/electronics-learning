
// ================= core =================
(function(){
const PG=document.getElementById('page-core');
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

// ===== Core ideas page: 7 small interactive illustrations =====
sectionMenu('core-menu');
const coOn=c=>c&&c.offsetParent;
const coVcol=(v,max=9)=>{const k=Math.max(0,Math.min(1,v/max)),a=[71,85,105],b=[239,68,68];return 'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*k)).join(',')+')';};
const coF=(v,u)=>u==='µ'?(v>=1.15?'gulp!':v===0?'0 µA':v<0.01?'≈ 0 (a leak)':v.toFixed(1)+' µA'):u==='mA'?(v>=1000?'> 1 A!':v<0.01&&v>0?'≈ 0 mA':(+v.toFixed(v<10?2:0))+' mA'):u==='b'?(v>4.5?'HIGH':'LOW'):(+v.toFixed(1))+' V';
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
  const LEDS=[[1.2,'168,85,247'],[2,'239,68,68'],[3,'96,165,250']];S.led=LEDS[1];
  choices('coVled',['infrared (1.2 V)','red (2 V)','blue (3 V)'],1,i=>{S.led=LEDS[i];});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    const VL=S.led[0],I=S.closed?(9-VL-0.1)/S.R:0,v2=S.closed?VL+0.1:9,v3=S.closed?0.1:9-VL*0.75;
    // the walk: [points, voltage at start, at end, name]
    const segs=[[[[60,90],[60,60],[140,60]],9,9,'the + wire'],[[[140,60],[240,60]],9,v2,'the resistor'],[[[240,60],[340,60],[340,90]],v2,v2,'the wire between R and LED'],
      [[[340,90],[340,170]],v2,v3,'the LED'],[[[340,170],[340,190]],v3,v3,'the wire between LED and switch'],[[[340,190],[340,260]],v3,0,'the switch'],
      [[[340,260],[340,290],[60,290],[60,250]],0,0,'the ground wire'],[[[60,250],[60,90]],0,9,'the battery (the pump lifts it)']];
    const len=pts=>pts.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0),L=segs.map(s=>len(s[0])),tot=L.reduce((a,b)=>a+b,0);
    // wires coloured by their node voltage
    W(ctx,[[60,90],[60,60],[140,60]],coVcol(9),4);W(ctx,[[240,60],[340,60],[340,90]],coVcol(v2),4);W(ctx,[[340,170],[340,190]],coVcol(v3),4);W(ctx,[[340,260],[340,290],[60,290],[60,250]],coVcol(0),4);
    if(I>0){S.off+=dt*Math.min(80,I*1000*6);dots(ctx,[[60,90],[60,60],[340,60],[340,290],[60,290],[60,250]],S.off,'rgba(251,191,36,.55)');}
    coSc(ctx,'batt',60,90,60,250);coSc(ctx,'res',140,60,240,60,{col:PAL.ink2});coSc(ctx,'led',340,90,340,170,{glow:S.closed?Math.min(1,I*1000/12):0,rgb:S.led[1]});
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
    txt(ctx,'chip input',360,128,PAL.ink,12);txt(ctx,'(a CMOS chip)',360,144,PAL.muted,10);txt(ctx,'sees '+coF(vin),360,170,vin>4.5?PAL.good:PAL.amber,13);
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

// ---------- 0. electrons in a wire: the wire is already full, the push is instant, the drift is slow ----------
(function(){const c=$('coElec');if(!c)return;const ctx=c.getContext('2d');
  const X0=150,X1=650,TY=70,TH=70,S={on:false,t:0,front:-1,e:[]};
  for(let i=0;i<110;i++)S.e.push({x:X0+Math.random()*(X1-X0),y:TY+8+Math.random()*(TH-16),ph:Math.random()*7,tag:i===0});
  S.e[0].x=X0+60;
  choices('coEsw',['open','closed'],0,i=>{S.on=!!i;S.front=S.on?0:-1;});
  loop(dt=>{if(!coOn(c))return;S.t+=dt;ctx.clearRect(0,0,c.width,c.height);
    if(S.front>=0&&S.front<1)S.front=Math.min(1,S.front+dt*2.2);
    // the loop: battery left, lamp right, a thin return wire under
    ctx.fillStyle=PAL.chip;ctx.fillRect(40,70,70,170);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(40,70,70,170);
    txt(ctx,'battery',75,150,PAL.ink,12);txt(ctx,'− here',75,92,PAL.blue,11);txt(ctx,'+ here',75,230,PAL.redSoft,11);
    W(ctx,[[110,105],[X0,105]],PAL.slate,3);W(ctx,[[X1,105],[700,105],[700,270],[75,270],[75,240]],PAL.slate,3);
    part(ctx,'lamp',700,130,700,200,{glow:S.on&&S.front>=1?1:0});txt(ctx,'lamp',724,170,PAL.muted,11,'left');
    part(ctx,'switch',400,270,330,270,{closed:S.on});txt(ctx,'switch',365,296,PAL.muted,11);
    // the wire, enlarged: metal atoms (grey) and free electrons (blue)
    ctx.fillStyle=PAL.panel;ctx.fillRect(X0,TY,X1-X0,TH);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1;ctx.strokeRect(X0,TY,X1-X0,TH);
    txt(ctx,'inside the wire (magnified millions of times)',(X0+X1)/2,TY-8,PAL.muted,11);
    ctx.fillStyle='rgba(148,163,184,.25)';for(let x=X0+12;x<X1;x+=24)for(let y=TY+12;y<TY+TH;y+=23){ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();}
    if(S.front>=0&&S.front<1){const fx=X0+S.front*(X1-X0);const g=ctx.createLinearGradient(fx-40,0,fx,0);g.addColorStop(0,'rgba(251,191,36,0)');g.addColorStop(1,'rgba(251,191,36,.35)');ctx.fillStyle=g;ctx.fillRect(Math.max(X0,fx-40),TY,Math.min(40,fx-X0),TH);}
    S.e.forEach(e=>{const pushed=S.on&&S.front>=0&&e.x<=X0+S.front*(X1-X0)+1;
      if(pushed)e.x+=dt*14;if(e.x>X1)e.x-=X1-X0;            // drift: drawn ~100 000× faster than real, still slow
      const jx=Math.sin(S.t*9+e.ph)*3,jy=Math.cos(S.t*11+e.ph*1.3)*3;   // thermal jiggle
      ctx.fillStyle=e.tag?PAL.yellow:PAL.blue;ctx.beginPath();ctx.arc(e.x+jx,e.y+jy,e.tag?4.5:3,0,7);ctx.fill();});
    txt(ctx,'● one electron to follow',X0,TY+TH+16,PAL.yellow,10,'left');
    if(S.on){txt(ctx,'electrons drift →  (from − towards +)',(X0+X1)/2,TY+TH+34,PAL.blue,12);
      txt(ctx,'←  conventional current (from + to −), as drawn on schematics',(X0+X1)/2,TY+TH+54,PAL.yellow,12);
      txt(ctx,S.front<1?'the push runs along the wire…':'the push reached the lamp almost instantly (≈ 0.000000003 s), the electron has barely moved',400,30,PAL.amber,12);}
    else txt(ctx,'Switch open: the electrons only jiggle in place (heat). No push, no drift, no current.',400,30,PAL.muted,12);});
})();

// ---------- 0b. the symbols ----------
(function(){const c=$('coSym');if(!c)return;const ctx=c.getContext('2d');
  const cell=(i,name,hint,draw)=>{const col=i%4,row=Math.floor(i/4),x=col*200,y=row*140;
    ctx.fillStyle=PAL.panel;ctx.fillRect(x+4,y+4,192,132);ctx.save();draw(x+100,y+52);ctx.restore();
    txt(ctx,name,x+100,y+106,PAL.ink,12);txt(ctx,hint,x+100,y+124,PAL.muted,10);};
  const zig=(x1,x2,y)=>{ctx.strokeStyle=WIRE;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x1+14,y);for(let k=0;k<6;k++)ctx.lineTo(x1+18+k*8,y+(k%2?7:-7));ctx.lineTo(x1+66,y);ctx.lineTo(x2,y);ctx.stroke();};
  function draw(){ctx.clearRect(0,0,c.width,c.height);
    cell(0,'Wires: joined / not joined','dot = joined · no dot = crossing',(x,y)=>{W(ctx,[[x-70,y],[x-20,y]]);W(ctx,[[x-45,y-25],[x-45,y+25]]);coNd(ctx,x-45,y);
      W(ctx,[[x+20,y],[x+70,y]]);W(ctx,[[x+45,y-25],[x+45,y+25]]);txt(ctx,'joined',x-45,y+40,PAL.good,10);txt(ctx,'not joined',x+45,y+40,PAL.bad,10);});
    cell(1,'Battery','long line = +, short = −',(x,y)=>{part(ctx,'batt',x-60,y,x+60,y);txt(ctx,'−',x+22,y-20,PAL.muted,15);});
    cell(2,'Ground (0 V)','all grounds are joined together',(x,y)=>{W(ctx,[[x,y-30],[x,y]]);gndSym(ctx,x,y);});
    cell(3,'Supply label','"+9 V" = joined to the + rail',(x,y)=>{W(ctx,[[x,y+30],[x,y-14]]);W(ctx,[[x-12,y-14],[x+12,y-14]],PAL.redSoft,3);txt(ctx,'+9 V',x,y-22,PAL.redSoft,12);});
    cell(4,'Resistor','box (Europe) = zigzag (USA)',(x,y)=>{part(ctx,'res',x-80,y,x-5,y);zig(x+5,x+80,y);});
    cell(5,'Potentiometer / LDR','arrow = slider · light arrows = LDR',(x,y)=>{part(ctx,'pot',x-80,y,x-5,y);part(ctx,'ldr',x+5,y+6,x+80,y+6);});
    cell(6,'Capacitor','plain · electrolytic: + side!',(x,y)=>{part(ctx,'cap',x-80,y,x-10,y);
      W(ctx,[[x+10,y],[x+40,y]]);W(ctx,[[x+40,y-16],[x+40,y+16]],WIRE,4);ctx.strokeStyle=WIRE;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x+60,y,14,Math.PI*0.7,Math.PI*1.3);ctx.stroke();W(ctx,[[x+48,y],[x+80,y]]);txt(ctx,'+',x+32,y-18,PAL.redSoft,14);});
    cell(7,'Diode','current along the arrow · bar = stripe',(x,y)=>{part(ctx,'diode',x-60,y,x+60,y);txt(ctx,'→ current',x,y-22,PAL.yellow,10);});
    cell(8,'LED','a diode that glows (bar = short leg)',(x,y)=>{part(ctx,'led',x-60,y,x+60,y,{glow:0.6});});
    cell(9,'Switch · push button','stays · springs back',(x,y)=>{part(ctx,'switch',x-85,y,x-10,y);
      W(ctx,[[x+10,y+6],[x+35,y+6]]);W(ctx,[[x+55,y+6],[x+85,y+6]]);[x+35,x+55].forEach(px=>{ctx.fillStyle=WIRE;ctx.beginPath();ctx.arc(px,y+6,4,0,7);ctx.fill();});W(ctx,[[x+30,y-8],[x+60,y-8]]);W(ctx,[[x+45,y-8],[x+45,y-20]]);});
    cell(10,'NPN transistor','B base · C collector · E emitter (arrow)',(x,y)=>{npnQ(ctx,x+10,y,false);txt(ctx,'B',x-30,y-6,PAL.muted,10);txt(ctx,'C',x+28,y-26,PAL.muted,10);txt(ctx,'E',x+28,y+32,PAL.muted,10);});
    cell(11,'Chip (IC)','numbered pins · notch = top',(x,y)=>{ctx.fillStyle=PAL.chip;ctx.fillRect(x-30,y-34,60,68);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(x-30,y-34,60,68);
      [0,1,2,3].forEach(k=>{W(ctx,[[x-46,y-24+k*16],[x-30,y-24+k*16]],WIRE,2);W(ctx,[[x+30,y-24+k*16],[x+46,y-24+k*16]],WIRE,2);txt(ctx,''+(k+1),x-22,y-20+k*16,PAL.muted,8);txt(ctx,''+(8-k),x+22,y-20+k*16,PAL.muted,8);});
      ctx.beginPath();ctx.arc(x,y-34,6,0,Math.PI);ctx.stroke();});
    cell(12,'Lamp','glows when current flows',(x,y)=>{part(ctx,'lamp',x-60,y,x+60,y);});
    cell(13,'Motor','spins; M in a circle',(x,y)=>{part(ctx,'motor',x-60,y,x+60,y);});
    cell(14,'Coil · relay','loops = coil; lines = iron core',(x,y)=>{part(ctx,'coil',x-60,y+6,x+60,y+6,{core:true});});
    cell(15,'Speaker','a coil pushing a cone',(x,y)=>{W(ctx,[[x-60,y-8],[x-14,y-8]]);W(ctx,[[x-60,y+8],[x-14,y+8]]);ctx.strokeStyle=WIRE;ctx.lineWidth=3;ctx.strokeRect(x-14,y-14,14,28);
      ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x+22,y-32);ctx.lineTo(x+22,y+32);ctx.lineTo(x,y+14);ctx.stroke();});}
  let drawn=false;loop(()=>{if(!coOn(c)){drawn=false;return;}if(!drawn){draw();drawn=true;}});
})();

// ---------- + and − voltages: two stacked batteries, choose where ground is ----------
(function(){const c=$('coSign');if(!c)return;const ctx=c.getContext('2d');const S={g:0,t:0};
  choices('coSg',['the bottom','the middle','the top'],0,i=>{S.g=i;});
  loop(dt=>{if(!coOn(c))return;S.t+=dt;ctx.clearRect(0,0,c.width,c.height);
    const ref=[0,9,18][S.g],V=h=>h-ref,ys={18:50,9:150,0:250};
    part(ctx,'batt',120,50,120,150);part(ctx,'batt',120,150,120,250);
    [[18,'A'],[9,'B'],[0,'C']].forEach(([h,n])=>{const y=ys[h],v=V(h);W(ctx,[[120,y],[200,y]],v>0?PAL.redSoft:v<0?PAL.blue:PAL.muted,4);coNd(ctx,120,y);
      txt(ctx,'point '+n,210,y+4,PAL.ink,12,'left');txt(ctx,(v>0?'+':'')+v+' V',300,y+5,v>0?PAL.redSoft:v<0?PAL.blue:PAL.good,16,'left');
      if(h===ref)gndSym(ctx,170,y+2);});
    txt(ctx,'9 V',96,104,PAL.ink,11,'right');txt(ctx,'9 V',96,204,PAL.ink,11,'right');
    txt(ctx,'A to C is 18 V in every case',220,286,PAL.muted,12);
    // a guitar signal: above and below 0
    const x0=470,x1=790,y0=150,amp=80;ctx.fillStyle=PAL.panel;ctx.fillRect(x0,40,x1-x0,220);
    txt(ctx,'a guitar pickup signal (AC)',x0+6,56,PAL.ink,12,'left');
    for(let px=0;px<=x1-x0;px++){const a=px/30+S.t*3,v=0.7*Math.sin(a)+0.3*Math.sin(2.3*a+1);const yy=y0-v*amp;
      ctx.strokeStyle=v>0?'rgba(248,113,113,.55)':'rgba(96,165,250,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0+px,y0);ctx.lineTo(x0+px,yy);ctx.stroke();}
    W(ctx,[[x0,y0],[x1,y0]],PAL.muted2,1);txt(ctx,'0 V',x0-4,y0+3,PAL.muted2,9,'right');txt(ctx,'+0.1 V',x0-4,y0-amp+3,PAL.redSoft,9,'right');txt(ctx,'−0.1 V',x0-4,y0+amp+3,PAL.blue,9,'right');
    txt(ctx,'+ : pushes one way',x1-6,74,PAL.redSoft,11,'right');txt(ctx,'− : pushes the other way',x1-6,250,PAL.blue,11,'right');});
})();

// ---------- does an input need current: CMOS gulps at each change, bipolar draws a steady trickle ----------
(function(){const c=$('coGate');if(!c)return;const ctx=c.getContext('2d');const S={bip:false,t:0,h:[],acc:0,last:0,peak:0};
  choices('coGk',['CMOS (4017, 4511)','bipolar (NE555 pin 2)'],0,i=>{S.bip=!!i;});
  loop(dt=>{if(!coOn(c))return;ctx.clearRect(0,0,c.width,c.height);
    S.acc+=dt;while(S.acc>=0.005){S.acc-=0.005;S.t+=0.005;const v=((S.t*0.5)%1)<0.5?9:0;
      if(v!==S.last){S.peak=0.06;}S.last=v;const spike=S.peak>0;S.peak=Math.max(0,S.peak-0.005);
      coPush(S.h,{t:S.t,v,i:(spike?1.2:0)+(S.bip&&v>4.5?0.5:0)+(!S.bip?0.000001:0)});}
    // drawing: an output drives the input through a wire
    ctx.fillStyle=PAL.chip;ctx.fillRect(30,100,100,80);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(30,100,100,80);txt(ctx,'output',80,135,PAL.ink,12);txt(ctx,'(another chip)',80,152,PAL.muted,10);
    W(ctx,[[130,140],[260,140]],coVcol(S.last),4);txt(ctx,coF(S.last),195,130,PAL.ink,11);
    ctx.fillStyle=PAL.chip;ctx.fillRect(260,90,170,100);ctx.strokeStyle=PAL.slate;ctx.lineWidth=1.5;ctx.strokeRect(260,90,170,100);txt(ctx,'input',345,112,PAL.ink,12);
    if(!S.bip){part(ctx,'cap',300,140,300,168);coGnd(ctx,300,170);txt(ctx,'≈ 5 pF',314,170,PAL.muted,10,'left');W(ctx,[[260,140],[300,140]],coVcol(S.last),3);
      txt(ctx,'like a tiny capacitor',345,128,PAL.muted,10);}
    else{part(ctx,'res',290,140,290,168);coGnd(ctx,290,170);txt(ctx,'small steady',305,165,PAL.muted,10,'left');txt(ctx,'current',305,178,PAL.muted,10,'left');W(ctx,[[260,140],[290,140]],coVcol(S.last),3);}
    txt(ctx,S.bip?'also needs a small steady current (≈ 0.5 µA)':'gulps only when the voltage changes',230,230,PAL.yellow,12);
    txt(ctx,'gulp: ≈ 0.9 mA for 0.00000005 s (drawn much wider)',230,252,PAL.muted,10);
    coChart(ctx,S.h,S.t,470,790,10,270,[{lab:'input voltage',col:PAL.cyan,get:h=>h.v,lo:0,hi:9,u:'V'},{lab:'current into the input (µA)',col:PAL.pink,get:h=>h.i,lo:0,hi:1.2,u:'µ'}]);});
})();

})();
