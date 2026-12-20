// ui.js: wires the Truss Lab page: panels, sliders, switches, pointer tools, readouts, Calculations.
import {S,R,run,fmt,nm,state,gen,push,undoStep,delNode,step,resetClock} from './logic.js';
import {createCanvas2D} from './canvas2d.js';
import {createScene} from './scene.js';
import {renderQ,initPractice,newQuestion} from './practice.js';
import {getView,show,onView} from '../../shared/shell.js';
import {hardware} from '../../shared/hardware.js';
import {mountSlider} from '../../shared/ui/slider.js';
import {mountSwitch} from '../../shared/ui/switch.js';
import {enhanceButtons} from '../../shared/ui/button.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let kick=()=>{},dirty=true,cv2,scn,ro,dpr=1;const sliders={},off=[];
const invalidate=()=>{dirty=true;kick()};   // ask for one more redraw
export const isActive=()=>getView()=='sim'&&!document.hidden;
const HINTS={sel:'Drag a joint to move it \u2022 Orbit/zoom in 3D',mem:'Click two joints or empty points to draw a member',sup:'Click a joint: pin \u2192 roller \u2192 none',load:'Click a joint to add a load \u2022 Shift-click removes',del:'Click a member, joint or load to erase'};
const PARS=[['span','Span','m',6,24,1],['h','Height','m',1,6,.5],['np','Panels','',2,10,1],['P','Joint load','kN',1,50,1],['A','Section area','cm\u00b2',5,100,1]];
function custom(){S.type='custom'}
/* ---- parameter sliders (shared slider component) ---- */
function buildPars(){PARS.forEach(([k,label,unit,min,max,step])=>{
 sliders[k]=mountSlider($('#truss-pars'),{label,unit,min,max,step,value:S[k],
  onStart:()=>{if(k!='P'&&k!='A')push()},
  onInput:v=>{if(k=='P'){S.P=v;S.loads.forEach(l=>{if(l.fy<0)l.fy=-v})}else if(k=='A')S.A=v;else{S[k]=v;if(S.type=='custom')S.type='warren';gen()}update()}})})}
const syncPars=()=>PARS.forEach(([k])=>sliders[k].set(S[k]));
/* ---- readouts and tables ---- */
function readouts(){
 const tl=S.loads.reduce((s,l)=>s-(l.fy||0),0)*S.f,f=S.f;
 const T=[['Time t',fmt(S.t)+' s'],['Load factor',fmt(f)],['Total load',fmt(tl,1)+' kN'],['Determinacy',R.m!=null?'m+r−2j = '+R.det:'—'],
  ['Max tension',R.ok?fmt(R.maxT*f,1)+' kN':'—'],['Max compression',R.ok?fmt(R.maxC*f,1)+' kN':'—'],['Max deflection',R.ok?fmt(R.defl*f,2)+' mm':'—'],['Zero-force',R.ok?R.zero:'—']];
 $('#truss-ro').innerHTML=T.map(([a,b])=>`<div class="truss-tile"><small>${a}</small><b>${b}</b></div>`).join('');
 $('#truss-msg').textContent=R.msg;
 $('#truss-tb').innerHTML=R.ok?R.F.map((v,i)=>`<tr><td><span class="truss-mb">${nm(i)}</span> <small style="color:var(--mu)">${S.mem[i][0]}–${S.mem[i][1]}</small></td><td>${fmt(v*f)}</td><td>${state(v,R.ma)}</td></tr>`).join(''):'';
 $('#truss-rb').innerHTML=R.ok?R.rx.map(q=>`<tr><td>Joint ${q.n}</td><td>${fmt(q.x*f)}</td><td>${fmt(q.y*f)}</td></tr>`).join(''):'';
 $('#truss-badge').textContent=(S.play?'RUNNING':'PAUSED')+' • t = '+fmt(S.t)+' s';
 $('#truss-cnt').textContent='Recorded samples: '+S.samples;
}

export function update(){run();S.samples=R.ok?S.nodes.length+S.mem.length:0;syncPars();readouts();
 $$('[data-tp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tp==S.type));if(scn.ready)scn.build();invalidate()}
/* ---- 2D pointer tools ---- */
function bindPointer(){const c2=$('#truss-c2');
c2.addEventListener('pointerdown',e=>{if(S.mode!='2d')return;const[px,py]=cv2.pt(e),i=cv2.hit(px,py),t=S.tool;
 if(t=='sel'){if(i>=0){push();S.drag=i;c2.setPointerCapture(e.pointerId)}}
 else if(t=='mem'){let n=i;push();if(n<0){const p=cv2.snapPt(px,py);S.nodes.push({x:p.x,y:p.y,s:''});n=S.nodes.length-1}
  if(S.chain>=0&&S.chain!=n&&!S.mem.some(m=>(m[0]==S.chain&&m[1]==n)||(m[1]==S.chain&&m[0]==n)))S.mem.push([S.chain,n]);S.chain=S.chain==n?-1:n;custom()}
 else if(t=='sup'&&i>=0){push();const n=S.nodes[i];n.s=n.s==''?'pin':n.s=='pin'?'roller':'';custom()}
 else if(t=='load'&&i>=0){push();const k=S.loads.findIndex(l=>l.n==i);
  if(e.shiftKey){if(k>=0)S.loads.splice(k,1)}else if(k>=0)S.loads[k].fy-=S.P;else S.loads.push({n:i,fx:0,fy:-S.P});custom()}
 else if(t=='del'){push();if(i>=0){const k=S.loads.findIndex(l=>l.n==i);if(k>=0)S.loads.splice(k,1);else if(S.nodes[i].s)S.nodes[i].s='';else delNode(i)}else{const m=cv2.memAt(px,py);if(m>=0)S.mem.splice(m,1)}custom()}
 update()});
c2.addEventListener('pointermove',e=>{if(S.drag<0)return;const[px,py]=cv2.pt(e),p=cv2.snapPt(px,py);S.nodes[S.drag].x=p.x;S.nodes[S.drag].y=p.y;custom();run();readouts();invalidate()});
c2.addEventListener('pointerup',()=>{if(S.drag>=0){S.drag=-1;update()}});
c2.addEventListener('contextmenu',e=>{e.preventDefault();S.chain=-1;invalidate()});
}
function undo(){if(undoStep())update()}
/* ---- viewport ---- */
function size(){const p=$('.truss-vp'),w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,hardware.dprCap);
 cv2.resize(w,h,dpr);scn.resize(w,h,dpr);invalidate()}
function setMode(m){S.mode=m;$('#truss-c2').style.display=m=='2d'?'block':'none';$('#truss-c3').style.display=m=='3d'?'block':'none';
 $('#truss-m2').setAttribute('aria-pressed',m=='2d');$('#truss-m3').setAttribute('aria-pressed',m=='3d');
 if(m=='3d'){scn.init();if(!scn.ready){$('#truss-hint').textContent='3D needs WebGL, which this browser does not provide.';return setMode('2d')}size();scn.build()}invalidate()}
function setTool(t){S.tool=t;S.chain=-1;$$('#truss-tools .ui-btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==t));$('#truss-hint').textContent=HINTS[t];invalidate()}
/* ---- CSV and Calculations ---- */
function csv(){let s='Members\nmember,name,from,to,length_m,force_kN,state\n';
 if(R.ok)S.mem.forEach(([a,b],i)=>s+=`${i},${nm(i)},${a},${b},${fmt(R.G[i].L,3)},${fmt(R.F[i],3)},${state(R.F[i],R.ma)}\n`);
 s+='\nJoints\njoint,x_m,y_m,support\n'+S.nodes.map((n,i)=>`${i},${n.x},${n.y},${n.s||'none'}`).join('\n');
 s+='\n\nLoads\njoint,fx_kN,fy_kN\n'+S.loads.map(l=>`${l.n},${l.fx||0},${l.fy||0}`).join('\n');
 s+='\n\nReactions\njoint,rx_kN,ry_kN\n'+(R.ok?R.rx.map(q=>`${q.n},${fmt(q.x,3)},${fmt(q.y,3)}`).join('\n'):'');return s}

function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv()],{type:'text/csv'}));a.download='truss-results.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function calcs(){
 const c=$('#truss-calc-list');if(!R.ok){c.innerHTML=`<div class="card">${R.msg}</div>`;return}
 const tl=S.loads.reduce((s,l)=>s-(l.fy||0),0),ry=R.rx.reduce((s,q)=>s+q.y,0),rxs=R.rx.reduce((s,q)=>s+q.x,0);
 const iT=R.F.indexOf(R.maxT),iC=R.F.indexOf(R.maxC),L=i=>R.G[i].L,A=S.A/1e4,E=200e6;
 const pin=S.nodes.findIndex(n=>n.s=='pin'),rol=S.nodes.findIndex(n=>n.s=='roller');
 let mo='';if(pin>=0&&rol>=0){const sm=S.loads.reduce((s,l)=>s-(l.fy||0)*(S.nodes[l.n].x-S.nodes[pin].x),0),d=S.nodes[rol].x-S.nodes[pin].x;
  mo=['Moment about the pin','R_roller = Σ(P · x) / d',`R_roller = ${fmt(sm,2)} / ${fmt(d,2)}`,fmt(sm/d,2)+' kN']}
 const cards=[
 ['Determinacy count','m + r − 2j',`${R.m} + ${R.r} − 2(${R.j})`,R.det+(R.det==0?'  (determinate)':R.det>0?'  (indeterminate)':'')],
 ['Vertical equilibrium','ΣR_y = ΣP',`ΣR_y = ${fmt(ry,2)} kN,  ΣP = ${fmt(tl,2)} kN`,fmt(ry-tl,3)+' kN residual'],
 ['Horizontal equilibrium','ΣR_x = ΣP_x',`ΣR_x = ${fmt(rxs,3)} kN, applied Σ = ${fmt(S.loads.reduce((s,l)=>s+(l.fx||0),0),3)} kN`,'balanced'],
 ...(mo?[mo]:[]),
 ['Maximum tension member','N = (EA / L) · Δ',`N = (${fmt(R.EA,0)} / ${fmt(L(iT),2)}) · Δ  for member ${nm(iT)} (${S.mem[iT].join('–')})`,fmt(R.maxT,2)+' kN'],
 ['Maximum compression member','N = (EA / L) · Δ',`member ${nm(iC)} (${S.mem[iC].join('–')}), L = ${fmt(L(iC),2)} m`,fmt(R.maxC,2)+' kN'],
 ['Axial stress in worst member','σ = N / A',`σ = ${fmt(Math.max(R.maxT,-R.maxC),2)} kN / ${fmt(A,4)} m²`,fmt(Math.max(R.maxT,-R.maxC)/A/1000,1)+' MPa'],
 ['Elongation of worst tension member','δ = N · L / (E · A)',`δ = ${fmt(R.maxT,2)} · ${fmt(L(iT),2)} / (${E} · ${fmt(A,4)})`,fmt(R.maxT*L(iT)/(E*A)*1000,3)+' mm'],
 ['Largest joint deflection','|u| = √(u_x² + u_y²)','from K · u = F',fmt(R.defl,3)+' mm']];
 c.innerHTML=cards.map((k,i)=>`<div class="card"><div class="num">0${i+1} — ${k[0].toUpperCase()}</div><h3 style="margin-top:var(--s2)">${k[0]}</h3><div class="eq">${k[1]}</div><div class="sub2">${k[2]}</div><div class="strip">${k[3]}</div></div>`).join('')}

/* ---- per-frame work, called by index.js update(delta) ---- */
export function tick(dt){
 if(S.play){step(dt);readouts();scn.place();dirty=true}
 let moved=false;if(S.mode=='3d'&&scn.ready)moved=scn.tick();
 if(dirty||moved){if(S.mode=='2d')cv2.draw();else if(scn.ready)scn.render();dirty=false}
 return S.play||S.mode=='3d'}   // true = keep the animation loop running
const onKey=e=>{if(getView()!='sim'||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k={v:'sel',m:'mem',s:'sup',l:'load',e:'del'}[e.key];
 if(k&&!e.ctrlKey&&!e.metaKey)setTool(k);if((e.ctrlKey||e.metaKey)&&e.key=='z'){e.preventDefault();undo()}};
const onTheme=()=>{if(scn.ready)scn.build();invalidate()};
export function mount(kickFn){
 kick=kickFn;cv2=createCanvas2D($('#truss-c2'));scn=createScene($('#truss-c3'),invalidate);
 buildPars();
 [['names','Member names'],['lab','Force labels'],['def','Deflected shape'],['grid','Grid'],['slow','0.5\u00d7 Slow-Mo']].forEach(([k,label])=>
  mountSwitch($('#truss-toggles'),{label,checked:S[k],onChange:v=>{S[k]=v;if(k=='def')scn.place();invalidate()}}));
 bindPointer();initPractice(update);
 $$('#truss-tools .ui-btn').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
 $$('[data-tp]').forEach(b=>b.onclick=()=>{push();S.type=b.dataset.tp;gen();update()});
 $('#truss-undo').onclick=undo;$('#truss-clear').onclick=()=>{push();S.nodes=[];S.mem=[];S.loads=[];S.type='custom';S.chain=-1;update()};
 $('#truss-play').onclick=()=>{if(R.ok){if(S.f>=1){S.f=0;S.t=0}S.play=true;resetClock();kick()}};
 $('#truss-pause').onclick=()=>{S.play=false;readouts()};
 $('#truss-reset').onclick=()=>{S.play=false;S.t=0;S.f=1;scn.place();readouts();invalidate()};
 $('#truss-m2').onclick=()=>setMode('2d');$('#truss-m3').onclick=()=>setMode('3d');
 $('#truss-rv').onclick=()=>{if(S.mode=='3d')scn.reset();invalidate()};
 $('#truss-gq').onclick=newQuestion;$('#truss-csv').onclick=download;
 addEventListener('keydown',onKey);addEventListener('themechange',onTheme);
 ro=new ResizeObserver(size);ro.observe($('.truss-vp'));
 onView(v=>{if(v!='sim')S.play=false;if(v=='sim'){size();scn.init();size();readouts()}if(v=='calc')calcs();if(v=='qa')renderQ();kick()});
 enhanceButtons();gen();setTool('sel');update()}
export function unmount(){ro&&ro.disconnect();removeEventListener('keydown',onKey);removeEventListener('themechange',onTheme);scn&&scn.dispose()}
