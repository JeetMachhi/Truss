// canvas2d.js: the 2D drawing view (members, joints, supports, loads, labels).
// Strictly monochrome: tension = solid, compression = dashed, zero-force = faint dotted.
import {S,R,fmt,nm,magn} from './logic.js';
import {cv} from '../../shared/shell.js';

export function createCanvas2D(c2){
const x2=c2.getContext('2d');let W=0,H=0,sc=1,ox=0,oy=0,dpr=1,used=[];
function fit(){let a=1e9,b=-1e9,c=1e9,d=-1e9;S.nodes.forEach(n=>{a=Math.min(a,n.x);b=Math.max(b,n.x);c=Math.min(c,n.y);d=Math.max(d,n.y)});
 if(a>b){a=0;b=S.span;c=0;d=S.h}const bw=Math.max(b-a,1),bh=Math.max(d-c,1);
 sc=Math.min((W-110)/bw,(H-170)/bh,70);ox=(W-bw*sc)/2-a*sc;oy=(H+bh*sc)/2+c*sc-10}
const X=x=>ox+x*sc,Y=y=>oy-y*sc;
function arrow(x,y,dx,dy,col){x2.strokeStyle=x2.fillStyle=col;x2.lineWidth=2;x2.setLineDash([]);x2.beginPath();x2.moveTo(x,y);x2.lineTo(x+dx,y+dy);x2.stroke();
 const a=Math.atan2(dy,dx);x2.beginPath();x2.moveTo(x+dx,y+dy);x2.lineTo(x+dx-9*Math.cos(a-.4),y+dy-9*Math.sin(a-.4));x2.lineTo(x+dx-9*Math.cos(a+.4),y+dy-9*Math.sin(a+.4));x2.fill()}

function rr(x,y,w,h,r){x2.beginPath();x2.moveTo(x+r,y);x2.arcTo(x+w,y,x+w,y+h,r);x2.arcTo(x+w,y+h,x,y+h,r);x2.arcTo(x,y+h,x,y,r);x2.arcTo(x,y,x+w,y,r);x2.closePath()}
// Label with simple collision avoidance: tries each offset along the member normal until a free spot is found.
function tag(s,x,y,o){o=o||{};const fs=W<520?10:11;x2.font=(o.b?'700 ':'500 ')+fs+'px "Google Sans",sans-serif';const w=x2.measureText(s).width+(o.b?12:10),h=18,ks=o.ks||[0];let px=x,py=y;
 for(const k of ks){px=x+(o.nx||0)*k*20;py=y+(o.ny||0)*k*20;if(!used.some(r=>Math.abs(r[0]-px)<(r[2]+w)/2+1&&Math.abs(r[1]-py)<(r[3]+h)/2+1))break}
 used.push([px,py,w,h]);rr(px-w/2,py-h/2,w,h,o.b?9:5);x2.fillStyle=o.bg||cv('--bg');x2.fill();x2.strokeStyle=o.bc||cv('--bd2');x2.lineWidth=1;x2.setLineDash([]);x2.stroke();
 x2.fillStyle=o.fg||cv('--tx');x2.textAlign='center';x2.textBaseline='middle';x2.fillText(s,px,py+.5)}
function draw(){
 x2.setTransform(dpr,0,0,dpr,0,0);x2.clearRect(0,0,W,H);fit();used=[];
 const tx=cv('--tx'),mu=cv('--mu'),fa=cv('--fa'),bd=cv('--bd'),sf=cv('--sf'),bg=cv('--bg'),on=cv('--on');
 if(S.grid){x2.strokeStyle=bd;x2.lineWidth=1;x2.setLineDash([]);x2.beginPath();for(let gx=Math.floor(-ox/sc);X(gx)<W;gx++){if(X(gx)>0){x2.moveTo(X(gx),0);x2.lineTo(X(gx),H)}}for(let gy=Math.floor((oy-H)/sc);Y(gy)>0;gy++){if(Y(gy)<H){x2.moveTo(0,Y(gy));x2.lineTo(W,Y(gy))}}x2.stroke()}
 const k=R.ok?S.f*magn():0,zr=i=>R.ok&&Math.abs(R.F[i])<1e-6*R.ma,comp=i=>R.ok&&!zr(i)&&R.F[i]<0;
 S.mem.forEach(([a,b],i)=>{const A=S.nodes[a],B=S.nodes[b],w=R.ok&&!zr(i)?3+5*Math.abs(R.F[i])/R.ma:2;
  x2.beginPath();x2.moveTo(X(A.x),Y(A.y));x2.lineTo(X(B.x),Y(B.y));
  x2.setLineDash([]);x2.lineCap='round';x2.strokeStyle=bg;x2.lineWidth=w+5;x2.stroke();   // background casing keeps crossings readable
  x2.strokeStyle=!R.ok?mu:zr(i)?fa:tx;x2.lineWidth=w;
  if(comp(i)){x2.lineCap='butt';x2.setLineDash([11,7])}else if(zr(i)){x2.lineCap='butt';x2.setLineDash([2,5])}
  x2.stroke();x2.setLineDash([]);x2.lineCap='round';
  if(S.def&&R.ok){x2.beginPath();x2.moveTo(X(A.x+R.u[2*a]*k),Y(A.y+R.u[2*a+1]*k));x2.lineTo(X(B.x+R.u[2*b]*k),Y(B.y+R.u[2*b+1]*k));x2.strokeStyle=mu;x2.lineWidth=1;x2.setLineDash([2,3]);x2.stroke()}});
 x2.setLineDash([]);
 S.nodes.forEach((n,i)=>{const px=X(n.x),py=Y(n.y);x2.strokeStyle=tx;x2.fillStyle=sf;x2.lineWidth=2;
  if(n.s){x2.beginPath();x2.moveTo(px,py);x2.lineTo(px-12,py+20);x2.lineTo(px+12,py+20);x2.closePath();x2.fill();x2.stroke();
   if(n.s=='roller'){x2.beginPath();x2.arc(px,py+25,4,0,7);x2.stroke()}}
  x2.beginPath();x2.arc(px,py,i==S.chain?7:5,0,7);x2.fillStyle=i==S.chain?tx:sf;x2.fill();x2.stroke()});
 S.loads.forEach(l=>{const n=S.nodes[l.n];if(!n)return;const px=X(n.x),py=Y(n.y),m=Math.hypot(l.fx||0,l.fy||0);if(!m)return;const dx=(l.fx||0)/m*42,dy=-(l.fy||0)/m*42;arrow(px-dx,py-dy,dx,dy,tx);tag(fmt(m*S.f,1)+' kN',px-dx,py-dy-12)});
 if(R.ok)R.rx.forEach(q=>{const n=S.nodes[q.n],px=X(n.x),py=Y(n.y)+30;if(Math.abs(q.y)>1e-9)arrow(px,py+34,0,-34*Math.sign(q.y),mu);tag('R '+fmt(q.y*S.f,1),px,py+46)});
 // normal pointing "up" the screen, so every force label sits on the same side of its member
 const mid=([a,b])=>{const A=S.nodes[a],B=S.nodes[b],dx=X(B.x)-X(A.x),dy=Y(B.y)-Y(A.y),l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(ny>0||(ny==0&&nx<0)){nx=-nx;ny=-ny}return{x:X((A.x+B.x)/2),y:Y((A.y+B.y)/2),nx,ny}};
 if(S.names)S.mem.forEach((m,i)=>{const p=mid(m);tag(nm(i),p.x,p.y,{b:1,bg:tx,fg:on,bc:bg})});   // filled badge = member name
 if(S.lab&&R.ok)S.mem.forEach((m,i)=>{const p=mid(m),v=R.F[i]*S.f;tag(zr(i)?'0':fmt(Math.abs(v),1)+(W<520?'':v>0?' T':' C'),p.x,p.y,{nx:p.nx,ny:p.ny,ks:S.names?[1,-1,2,-2,3]:[0,1,-1,2,-2]})});   // outlined = force
}
function pt(e){const r=c2.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function hit(px,py){let b=-1,d=16;S.nodes.forEach((n,i)=>{const q=Math.hypot(X(n.x)-px,Y(n.y)-py);if(q<d){d=q;b=i}});return b}
function snapPt(px,py){return{x:Math.round((px-ox)/sc*2)/2,y:Math.round((oy-py)/sc*2)/2}}
function memAt(px,py){let b=-1,d=10;S.mem.forEach(([a,c],i)=>{const A=S.nodes[a],B=S.nodes[c],ax=X(A.x),ay=Y(A.y),bx=X(B.x),by=Y(B.y),vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1))),q=Math.hypot(ax+t*vx-px,ay+t*vy-py);if(q<d){d=q;b=i}});return b}

function resize(w,h,d){W=w;H=h;dpr=d;c2.width=w*d;c2.height=h*d}
return{draw,resize,hit,memAt,snapPt,pt};
}
