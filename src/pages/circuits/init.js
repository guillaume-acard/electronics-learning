// ===== Circuits page: wiring checklists, breadboard drawing (loaded after projects/*.js) =====
// wire up final + live canvases
window.BBL_LAYOUTS=BBL;   // read by the Build lab ("🔧 Build it" buttons)
const BBV=[];
document.querySelectorAll('.cl-content section').forEach(sec=>{const id=sec.id;if(!BBL[id])return;const F=document.getElementById('bbF_'+id),S=document.getElementById('bbS_'+id);
  const boxes=[...sec.querySelectorAll('.wsteps input[type=checkbox]')];BBV.push({id,F,S,boxes});});
function drawBBs(t){BBV.forEach(v=>{if(vis('bbF_'+v.id))renderBB(v.id,v.F.getContext('2d'),null,t);if(vis('bbS_'+v.id)){const T=new Set();v.boxes.forEach((b,i)=>{if(b.checked)T.add(i+1);});renderBB(v.id,v.S.getContext('2d'),T,t);}});}
loop((dt,now)=>{drawBBs(CT);});


// ===== resistor and capacitor values (<span class="rc" data-ohm|data-farad>, from lib/rcode.py): hover or tap shows how to recognise the part =====
(function(){
const RC=[['black','#111111'],['brown','#7c3f12'],['red','#dc2626'],['orange','#f97316'],['yellow','#facc15'],['green','#16a34a'],['blue','#2563eb'],['violet','#7c3aed'],['grey','#9ca3af'],['white','#f8fafc']],
  GOLD=['gold','#ca8a04'],SILVER=['silver','#cbd5e1'];
function bands(ohm,n){const lo=Math.pow(10,n-1);let e=0;while(ohm>=lo*10*Math.pow(10,e)-1e-9)e++;while(ohm<lo*Math.pow(10,e)-1e-9)e--;
  const sig=String(Math.round(ohm/Math.pow(10,e))).padStart(n,'0').slice(0,n);return [...sig].map(d=>RC[+d]).concat([e>=0&&e<=9?RC[e]:e===-1?GOLD:SILVER]);}
function body(bs,tol,col){return `<svg viewBox="0 0 170 40" width="170" height="40" aria-hidden="true"><path d="M0 20H40M130 20H170" stroke="#9ca3af" stroke-width="3"/><rect x="40" y="6" width="90" height="28" rx="12" fill="${col}" stroke="#64748b"/>`+
  bs.map((b,i)=>`<rect x="${52+i*13}" y="6" width="7" height="28" fill="${b[1]}"/>`).join('')+`<rect x="114" y="6" width="7" height="28" fill="${tol[1]}"/></svg>`;}
const names=(bs,tol)=>bs.map(b=>b[0]).concat([tol[0]]).join(' · ');
// capacitors: below 1 µF a ceramic disc with its 3-digit code (pF: 2 digits + number of zeros); from 1 µF an electrolytic can
const capFmt=f=>f>=1e-6?+(f*1e6).toPrecision(3)+' µF':f>=1e-9?+(f*1e9).toPrecision(3)+' nF':+(f*1e12).toPrecision(3)+' pF';
function capCode(f){const pf=Math.round(f*1e12*10)/10;if(pf<10)return String(pf);if(pf<100)return String(Math.round(pf));let z=0,v=Math.round(pf);while(v>=100){v=Math.round(v/10);z++;}return String(v)+z;}
function ceramic(code){return `<svg viewBox="0 0 170 70" width="170" height="70" aria-hidden="true"><path d="M74 44V70M96 44V70" stroke="#9ca3af" stroke-width="3"/><ellipse cx="85" cy="28" rx="30" ry="24" fill="#d97706" stroke="#92400e"/><text x="85" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#1c1917" font-family="system-ui">${code}</text></svg>`;}
function elco(f){const lab=capFmt(f).replace(' ','');return `<svg viewBox="0 0 170 92" width="170" height="92" aria-hidden="true"><path d="M74 66V92M96 66V86" stroke="#9ca3af" stroke-width="3"/><rect x="60" y="6" width="50" height="62" rx="6" fill="#1e3a8a" stroke="#0f172a"/><rect x="96" y="6" width="12" height="62" fill="#cbd5e1"/>`+
  [16,30,44,58].map(y=>`<text x="102" y="${y+4}" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a" font-family="system-ui">−</text>`).join('')+
  `<text x="77" y="32" text-anchor="middle" font-size="10" font-weight="800" fill="#e2e8f0" font-family="system-ui" transform="rotate(-90 77 32)">${lab}</text><text x="78" y="56" text-anchor="middle" font-size="9" font-weight="700" fill="#bfdbfe" font-family="system-ui">25V</text>`+
  `<text x="60" y="88" text-anchor="end" font-size="10" fill="#f87171" font-family="system-ui">+ long leg</text><text x="112" y="88" font-size="10" fill="#94a3b8" font-family="system-ui">− short</text></svg>`;}
function capHTML(el){const f=+el.dataset.farad,code=capCode(f);
  if(f<1e-6)return `<b>${el.textContent}</b>${ceramic(code)}<small>Ceramic capacitor: printed code <b>${code}</b>${code.length===3?` = ${code.slice(0,2)} + ${code[2]} zero${code[2]==='1'?'':'s'} pF = ${capFmt(f)}`:' pF'}. No polarity: either way round.</small><small class="rchint">Film (box) capacitors use the same code, e.g. 2A${code.length===3?code:'104'}J. A letter after it is the tolerance (J = 5 %, K = 10 %).</small>`;
  return `<b>${el.textContent}</b>${elco(f)}<small>Electrolytic capacitor: the value is printed on its side. It has a polarity: the stripe with − signs marks the <b>negative</b> leg (also the shorter one).</small><small class="rchint">Its voltage (16 V, 25 V…) must be above the circuit's: at least 16 V for 9 V.${f<=10e-6?` Small values also exist as ceramics: code ${capCode(f)}.`:''}</small>`;}
function pop(el){if(el.querySelector('.rcpop'))return;const p=document.createElement('span');p.className='rcpop';p.setAttribute('role','tooltip');
  if(el.dataset.part){const f=PARTPOP[el.dataset.part];if(!f)return;p.innerHTML=`<b>${el.firstChild.textContent}</b>`+f(el.firstChild.textContent);el.appendChild(p);return;}
  if(el.dataset.farad){p.innerHTML=capHTML(el);el.appendChild(p);return;}
  const o=+el.dataset.ohm,b4=bands(o,2),b5=bands(o,3);
  p.innerHTML=`<b>${el.textContent}</b>${body(b4,GOLD,'#d9b98a')}<small>4 bands: ${names(b4,GOLD)}</small>${body(b5,RC[1],'#60a5fa')}<small>5 bands: ${names(b5,RC[1])}</small><small class="rchint">Read from the end away from the gold (or brown) tolerance band.</small>`;el.appendChild(p);}
['mouseover','focusin'].forEach(ev=>document.addEventListener(ev,e=>{const el=e.target.closest&&e.target.closest('.rc');if(el)pop(el);}));
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.rc');if(el){e.preventDefault();pop(el);el.focus();}},true);   // tap: open, and don't tick the step's checkbox
})();
