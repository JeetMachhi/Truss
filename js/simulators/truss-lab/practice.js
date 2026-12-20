// practice.js: question generator + Solver tab (question, answer check, member table).
import {S,R,fmt,nm,state,randomProblem} from './logic.js';
import {show} from '../../shared/shell.js';
import {enhanceButtons} from '../../shared/ui/button.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let Q=null,upd=()=>{};   // Q = current question, null = just solve the board truss
export function initPractice(update){upd=update}
// Build a random question on the board, then jump to the Solver tab.
export function newQuestion(){Q=randomProblem();upd();show('qa')}
const genQ=newQuestion;
function svgT(){const N=S.nodes,xs=N.map(n=>n.x),ys=N.map(n=>n.y),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0||1,h=Math.max(...ys)-y0||1,sc=Math.min(560/w,170/h,60),p=46,Wd=w*sc+2*p,Ht=h*sc+2*p+30,PX=x=>p+(x-x0)*sc,PY=y=>p+30+(h-(y-y0))*sc;
 let o=`<svg viewBox="0 0 ${Wd} ${Ht}" style="width:100%;height:auto;max-height:300px;color:var(--tx)" role="img" aria-label="Truss diagram"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
 S.mem.forEach(([a,b])=>o+=`<line x1="${PX(N[a].x)}" y1="${PY(N[a].y)}" x2="${PX(N[b].x)}" y2="${PY(N[b].y)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`);
 N.forEach(n=>{if(n.s){const x=PX(n.x),y=PY(n.y);o+=`<path d="M${x} ${y}L${x-13} ${y+22}L${x+13} ${y+22}z" fill="none" stroke="currentColor" stroke-width="2"/>`+(n.s=='roller'?`<circle cx="${x}" cy="${y+27}" r="4" fill="none" stroke="currentColor" stroke-width="2"/>`:'')}});
 S.loads.forEach(l=>{const n=N[l.n],m=Math.hypot(l.fx||0,l.fy||0);if(!m)return;const x=PX(n.x),y=PY(n.y),dx=(l.fx||0)/m*38,dy=-(l.fy||0)/m*38;
  o+=`<line x1="${x-dx}" y1="${y-dy}" x2="${x-6*dx/38}" y2="${y-6*dy/38}" stroke="currentColor" stroke-width="2" marker-end="url(#ah)"/><text x="${x-dx}" y="${y-dy-8}" text-anchor="middle" font-size="12" font-weight="600" style="fill:var(--tx)">${fmt(m,0)} kN</text>`});
 S.mem.forEach(([a,b],i)=>{const x=(PX(N[a].x)+PX(N[b].x))/2,y=(PY(N[a].y)+PY(N[b].y))/2;o+=`<circle cx="${x}" cy="${y}" r="9.5" style="fill:var(--tx)"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="10.5" font-weight="700" style="fill:var(--on)">${nm(i)}</text>`});
 N.forEach((n,i)=>o+=`<circle cx="${PX(n.x)}" cy="${PY(n.y)}" r="8" style="fill:var(--sf);stroke:var(--tx)" stroke-width="1.5"/><text x="${PX(n.x)}" y="${PY(n.y)}" dy=".35em" text-anchor="middle" font-size="9" style="fill:var(--tx)">${i}</text>`);
 return o+'</svg>'}
export function renderQ(){
 const qq=$('#truss-qq'),qs=$('#truss-qs');if(!R.ok){qq.innerHTML=`<p>${R.msg}</p><div class="row" style="margin-top:var(--s3)"><button class="ui-btn" data-go="sim">← Back to Simulation</button><button class="ui-btn is-primary" id="truss-nq">New question</button></div>`;qs.innerHTML='';$('#truss-nq').onclick=genQ;$$('#truss-qq [data-go]').forEach(b=>b.onclick=()=>show('sim'));return}
 const pin=S.nodes.findIndex(n=>n.s=='pin'),rol=S.nodes.findIndex(n=>n.s=='roller'),ld=S.loads.map(l=>`${fmt(Math.hypot(l.fx||0,l.fy||0),0)} kN at joint ${l.n}`).join(', '),
  tt=S.type=='custom'?'A truss':'A '+S.type[0].toUpperCase()+S.type.slice(1)+' truss',sh=!Q||Q.show;
 qq.innerHTML=`<div class="num">${Q?'QUESTION':'CURRENT TRUSS'}</div><h2>${Q?'Find the member force':'Solution for the board truss'}</h2>
 <p style="color:var(--mu)">${Q?`${tt} of span ${S.span} m and height ${S.h} m has ${S.np} panels. It is pinned at joint ${pin} and rests on a roller at joint ${rol}. It carries downward loads of ${ld}. Joints are numbered in circles and members are lettered.`:'No question generated yet. This is the truss from the simulation board, fully solved below.'}</p>
 ${Q?`<p><b>(a)</b> Find the support reactions. <b>(b)</b> Find the force in member <span class="truss-mb">${nm(Q.t)}</span> and say whether it is tension or compression.</p>`:''}
 <div class="truss-scroll" style="margin-top:var(--s3)">${svgT()}</div>
 ${Q?`<div class="row" style="margin-top:var(--s3);align-items:center"><input class="truss-input" id="truss-qi" type="number" step="0.01" inputmode="decimal" placeholder="Member ${nm(Q.t)} in kN (+T / −C)" aria-label="Your answer for member ${nm(Q.t)}" value="${Q.val}"><button class="ui-btn is-primary" id="truss-qc">Check</button><span id="truss-qr">${Q.res}</span></div>`:''}
 <div class="row" style="margin-top:var(--s3)"><button class="ui-btn is-primary" id="truss-nq">New question</button>${Q?`<button class="ui-btn" id="truss-qt">${sh?'Hide':'Show'} solution</button>`:''}<button class="ui-btn" id="truss-qo">Open in Simulation</button></div>`;
 enhanceButtons(qq);$('#truss-nq').onclick=genQ;$('#truss-qo').onclick=()=>show('sim');
 if(Q){$('#truss-qt').onclick=()=>{Q.val=$('#truss-qi').value;Q.show=!Q.show;renderQ()};$('#truss-qc').onclick=()=>{const v=parseFloat($('#truss-qi').value),t=R.F[Q.t];Q.val=$('#truss-qi').value;
  Q.res=isNaN(v)?'Enter a number first.':Math.abs(v-t)<=Math.max(.05,.01*Math.abs(t))?`Correct: ${fmt(t,2)} kN (${t>0?'tension':'compression'}).`:'Not quite. Check the sign (+ tension, − compression) and try again.';renderQ()}}
 if(!sh){qs.innerHTML='';enhanceButtons(qq);return}
 const ry=R.rx.reduce((a,q)=>a+q.y,0),tl=S.loads.reduce((a,l)=>a-(l.fy||0),0);
 qs.innerHTML=`<div class="num">SOLUTION</div><h2>Member forces</h2><div class="truss-grid2" style="margin:var(--s3) 0"><div class="truss-tile"><small>Determinacy m+r−2j</small><b>${R.det}</b></div><div class="truss-tile"><small>Zero-force members</small><b>${R.zero}</b></div><div class="truss-tile"><small>Max tension</small><b>${fmt(R.maxT,2)} kN</b></div><div class="truss-tile"><small>Max compression</small><b>${fmt(R.maxC,2)} kN</b></div></div>
 <div class="truss-scroll"><table><thead><tr><th>Member</th><th>Joints</th><th>Length m</th><th>Force kN</th><th>State</th></tr></thead><tbody>${R.F.map((v,i)=>{const z=Math.abs(v)<1e-6*R.ma;return`<tr><td><span class="truss-mb">${nm(i)}</span>${Q&&Q.t==i?' ◀':''}</td><td>${S.mem[i][0]}–${S.mem[i][1]}</td><td>${fmt(R.G[i].L)}</td><td><b>${fmt(Math.abs(v))}</b></td><td>${state(v,R.ma)}</td></tr>`}).join('')}</tbody></table></div>
 <h3 style="margin-top:var(--s4)">Support reactions</h3><div class="truss-scroll"><table><thead><tr><th>Support</th><th>Rx kN</th><th>Ry kN</th></tr></thead><tbody>${R.rx.map(q=>`<tr><td>Joint ${q.n}</td><td>${fmt(q.x)}</td><td>${fmt(q.y)}</td></tr>`).join('')}</tbody></table></div>
 <div class="truss-note" style="color:var(--mu);margin-top:var(--s3)">Check: ΣRy = ${fmt(ry)} kN, ΣP = ${fmt(tl)} kN. Positive force is tension, negative is compression.</div>`}
