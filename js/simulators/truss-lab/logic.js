// logic.js: all truss maths. No DOM and no Three.js in this file.
// Units: metres, kN, cm2. Solver = direct stiffness method (K.u = F).

/* ---- shared state (ES module scope, imported by the other files) ---- */
export const S={nodes:[],mem:[],loads:[],type:'warren',span:12,h:3,np:4,P:10,A:20,f:1,t:0,play:false,slow:false,tool:'sel',def:true,lab:true,names:true,grid:true,mode:'2d',chain:-1,hist:[],drag:-1,samples:0};
export const R={ok:false}; // latest solver result; refreshed in place by run()
export const fmt=(v,d=2)=>(Math.abs(v)<5e-10?0:v).toFixed(d);
// Member names: 0->A, 1->B ... 25->Z, 26->AA ...
export const nm=i=>{let s='';i++;while(i>0){const r=(i-1)%26;s=String.fromCharCode(65+r)+s;i=Math.floor((i-1)/26)}return s};

/* ---- templates ---- */
export function gen(){
 const t=S.type;if(t!=='warren'&&S.np%2)S.np++;
 const {span:L,h,np}=S,dx=L/np,N=[],M=[],ld=[];
 for(let i=0;i<=np;i++)N.push({x:i*dx,y:0,s:i==0?'pin':i==np?'roller':''});
 for(let i=0;i<np;i++)M.push([i,i+1]);
 if(t=='warren'){
  for(let j=0;j<np;j++)N.push({x:(j+.5)*dx,y:h,s:''});
  for(let j=0;j<np-1;j++)M.push([np+1+j,np+2+j]);
  for(let j=0;j<np;j++){M.push([j,np+1+j]);M.push([j+1,np+1+j])}
 }else{
  for(let i=1;i<np;i++)N.push({x:i*dx,y:h,s:''});
  const tp=i=>np+i;
  for(let i=1;i<np-1;i++)M.push([tp(i),tp(i+1)]);
  M.push([0,tp(1)]);M.push([np,tp(np-1)]);
  for(let i=1;i<np;i++)M.push([i,tp(i)]);
  for(let i=1;i<np;i++){if(i==np/2)continue;const left=i<np/2,j=left?i+1:i-1;
   M.push(t=='pratt'?[tp(i),j]:[i,tp(j)]);}
 }
 for(let i=1;i<np;i++)ld.push({n:i,fx:0,fy:-S.P});
 S.nodes=N;S.mem=M;S.loads=ld;
}

/* ---- undo history ---- */
const snap=()=>JSON.stringify([S.nodes,S.mem,S.loads,S.type]);
export function push(){S.hist.push(snap());if(S.hist.length>60)S.hist.shift()}
export function undoStep(){const h=S.hist.pop();if(!h)return false;[S.nodes,S.mem,S.loads,S.type]=JSON.parse(h);S.chain=-1;return true}

/* ---- solver ---- */
export function solve(){
 const n=S.nodes.length,N=2*n,EA=2e4*S.A;
 const K=Array.from({length:N},()=>new Float64Array(N)),f=new Float64Array(N),deg=new Int32Array(n),G=[];
 S.mem.forEach(([a,b])=>{const A=S.nodes[a],B=S.nodes[b],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1e-9,c=dx/L,s=dy/L,k=EA/L,d=[2*a,2*a+1,2*b,2*b+1],v=[-c,-s,c,s];
  deg[a]++;deg[b]++;G.push({L,d,v});
  for(let p=0;p<4;p++)for(let q=0;q<4;q++)K[d[p]][d[q]]+=k*v[p]*v[q]});
 S.loads.forEach(l=>{f[2*l.n]+=l.fx||0;f[2*l.n+1]+=l.fy||0});
 const fix=new Uint8Array(N);let r=0,j=0;
 S.nodes.forEach((nd,i)=>{if(!deg[i]){fix[2*i]=fix[2*i+1]=1;return}j++;
  if(nd.s=='pin'){fix[2*i]=fix[2*i+1]=1;r+=2}else if(nd.s=='roller'){fix[2*i+1]=1;r++}});
 const m=S.mem.length,det=m+r-2*j,fr=[];for(let i=0;i<N;i++)if(!fix[i])fr.push(i);
 const out={ok:false,m,r,j,det,EA,G,u:new Float64Array(N),F:[],rx:[],msg:''};
 if(!m){out.msg='Add members to build a truss.';return out}
 if(r<3){out.msg='Mechanism: at least 3 reaction components are needed (a pin and a roller).';return out}
 const nf=fr.length,Aa=fr.map(p=>fr.map(q=>K[p][q])),b=fr.map(p=>f[p]);
 let mx=0;for(let i=0;i<N;i++)mx=Math.max(mx,K[i][i]);const tol=1e-9*mx;
 for(let i=0;i<nf;i++){let p=i;for(let k=i+1;k<nf;k++)if(Math.abs(Aa[k][i])>Math.abs(Aa[p][i]))p=k;
  if(Math.abs(Aa[p][i])<tol){out.msg='Mechanism: this truss can move. Add a diagonal or a support so every joint is held.';return out}
  [Aa[i],Aa[p]]=[Aa[p],Aa[i]];[b[i],b[p]]=[b[p],b[i]];
  for(let k=i+1;k<nf;k++){const q=Aa[k][i]/Aa[i][i];if(q){for(let c=i;c<nf;c++)Aa[k][c]-=q*Aa[i][c];b[k]-=q*b[i]}}}
 const x=new Float64Array(nf);for(let i=nf-1;i>=0;i--){let s=b[i];for(let c=i+1;c<nf;c++)s-=Aa[i][c]*x[c];x[i]=s/Aa[i][i]}
 fr.forEach((p,i)=>out.u[p]=x[i]);
 out.F=G.map(g=>{let e=0;for(let p=0;p<4;p++)e+=g.v[p]*out.u[g.d[p]];return EA/g.L*e});
 S.nodes.forEach((nd,i)=>{if(!deg[i]||!nd.s)return;let rx=-f[2*i],ry=-f[2*i+1];
  for(let q=0;q<N;q++){rx+=K[2*i][q]*out.u[q];ry+=K[2*i+1][q]*out.u[q]}
  out.rx.push({n:i,x:nd.s=='pin'?rx:0,y:ry})});
 out.ok=true;
 const ma=Math.max(1e-9,...out.F.map(Math.abs));
 out.maxT=Math.max(0,...out.F);out.maxC=Math.min(0,...out.F);out.zero=out.F.filter(v=>Math.abs(v)<1e-6*ma).length;
 out.ma=ma;out.defl=Math.max(0,...S.nodes.map((_,i)=>Math.hypot(out.u[2*i],out.u[2*i+1])))*1000;
 out.msg=det==0?'Statically determinate and stable (m + r = 2j).':det>0?`Statically indeterminate to degree ${det}, solved by stiffness.`:'Mechanism.';
 return out;
}
export const state=(v,ma)=>Math.abs(v)<1e-6*ma?'Zero':v>0?'Tension':'Compression';

// Solve and copy the answer into R (R keeps the same object identity).
export function run(){const o=solve();for(const k of Object.keys(R))delete R[k];Object.assign(R,o);return R}
/* ---- helpers ---- */
export function magn(){return R.ok&&R.defl>0?Math.max(1,.05*S.span/(R.defl/1000)):0}
export function delNode(i){S.mem=S.mem.filter(m=>m[0]!=i&&m[1]!=i);S.loads=S.loads.filter(l=>l.n!=i);S.nodes.splice(i,1);S.mem=S.mem.map(m=>m.map(v=>v>i?v-1:v));S.loads.forEach(l=>{if(l.n>i)l.n--})}

/* ---- fixed 1/120 s timestep with clamped frame delta ---- */
let acc=0;
export function resetClock(){acc=0}
export function step(dt){acc+=Math.min(dt,.1)*(S.slow?.5:1);while(acc>=1/120){S.t+=1/120;S.f=Math.min(1,S.t/3);acc-=1/120}if(S.f>=1)S.play=false}

/* ---- random practice question ---- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
export function randomProblem(){
 push();S.type=pick(['warren','pratt','howe']);S.np=pick([4,6]);S.span=S.np*pick([2,3]);S.h=pick([3,4]);gen();
 S.loads=[];for(let i=1;i<S.np;i++)if(Math.random()<.7)S.loads.push({n:i,fx:0,fy:-pick([5,10,15,20,25,30])});
 if(S.loads.length<2)S.loads=[{n:1,fx:0,fy:-pick([10,20])},{n:S.np-1,fx:0,fy:-pick([10,20])}];
 S.f=1;S.t=0;S.play=false;run();
 const c=R.F.map((v,i)=>i).filter(i=>Math.abs(R.F[i])>1e-6*R.ma);
 return{t:pick(c),show:false,res:'',val:''}}
