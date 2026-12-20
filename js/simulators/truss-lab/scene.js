// scene.js: Three.js scene for the truss (3D model, lights, camera, theme sync).
// Instanced meshes keep the draw-call count tiny; quality scales with hardware tier.
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {S,R,magn} from './logic.js';
import {cv} from '../../shared/shell.js';
import {hardware} from '../../shared/hardware.js';

export function createScene(canvas,invalidate){
const T3={ready:false};
function init3(){if(T3.ready)return;
 const tr=hardware.tier,cap=hardware.dprCap;
 T3.ren=new THREE.WebGLRenderer({canvas,antialias:tr>0,powerPreference:'low-power'});T3.cap=cap;
 T3.sc=new THREE.Scene();T3.cam=new THREE.PerspectiveCamera(40,1,.1,300);
 T3.sc.add(new THREE.AmbientLight(0xffffff,.75));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(5,12,8);T3.sc.add(dl);
 T3.ctl=new OrbitControls(T3.cam,canvas);T3.ctl.enableDamping=true;T3.ctl.dampingFactor=.06;T3.ctl.minDistance=3;T3.ctl.maxDistance=80;
 T3.D=new THREE.Object3D();T3.A=new THREE.Vector3();T3.B=new THREE.Vector3();T3.Q=new THREE.Quaternion();T3.UP=new THREE.Vector3(0,1,0);T3.AX=new THREE.Vector3(1,0,0);T3.C=new THREE.Color();
 T3.geo={cyl:new THREE.CylinderGeometry(1,1,1,8),sph:new THREE.SphereGeometry(1,12,8),cone:new THREE.ConeGeometry(1,1,10)};
 T3.mat=new THREE.MeshLambertMaterial();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault()});canvas.addEventListener('webglcontextrestored',()=>{invalidate()});
 T3.ctl.addEventListener('change',()=>{invalidate()});
 T3.ready=true;reset3();build3()}
 function reset3(){if(!T3.ready)return;const L=S.span;T3.cam.position.set(L*.55,S.h*2+2,L*.95);T3.ctl.target.set(L/2,S.h/2,0);T3.ctl.update()}
 function build3(){
 if(!T3.ready)return;const{sc,geo,mat,D}=T3;
 if(T3.grp){sc.remove(T3.grp);T3.grp.children.forEach(m=>m.dispose&&m.dispose())}
 if(T3.grid){sc.remove(T3.grid);T3.grid.geometry.dispose();T3.grid.material.dispose()}
 sc.background=new THREE.Color(cv('--bg'));
 const g=new THREE.Group(),nm=S.mem.length,nn=S.nodes.length,mk=(ge,n)=>{const m=new THREE.InstancedMesh(ge,mat,Math.max(1,n));m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);g.add(m);return m};
 T3.mm=mk(geo.cyl,nm*2);T3.tm=mk(geo.cyl,nn);T3.jm=mk(geo.sph,nn*2);T3.sm=mk(geo.cone,nn*2);T3.lm=mk(geo.cyl,S.loads.length);T3.hm=mk(geo.cone,S.loads.length);
 T3.mm.count=nm*2;T3.tm.count=nn;T3.jm.count=nn*2;
 const col=(m,i,c)=>m.setColorAt(i,T3.C.set(c));
 for(let i=0;i<nm;i++){const F=R.ok?R.F[i]:0,c=!R.ok?cv('--mu'):Math.abs(F)<1e-6*R.ma?cv('--bd2'):F>0?cv('--ten'):cv('--cmp');col(T3.mm,2*i,c);col(T3.mm,2*i+1,c)}
 for(let i=0;i<nn;i++){col(T3.tm,i,cv('--bd2'));col(T3.jm,2*i,cv('--tx'));col(T3.jm,2*i+1,cv('--tx'))}
 let sI=0;S.nodes.forEach(n=>{if(n.s)for(let z=0;z<2;z++){col(T3.sm,sI++,cv('--fa'))}});T3.sm.count=sI;
 S.loads.forEach((l,i)=>{col(T3.lm,i,cv('--tx'));col(T3.hm,i,cv('--tx'))});
 T3.grid=new THREE.GridHelper(Math.max(30,S.span*2),Math.max(30,S.span*2),new THREE.Color(cv('--bd2')),new THREE.Color(cv('--bd')));T3.grid.position.set(S.span/2,-.9,0);sc.add(T3.grid);
 sc.add(g);T3.grp=g;place3();invalidate()}
 function place3(){
 if(!T3.ready)return;const{D,A,B,Q,UP,AX}=T3,w=Math.max(1,S.span/9),r=Math.max(.045,S.span*.006),k=R.ok&&S.def?S.f*magn():0;
 const px=i=>S.nodes[i].x+(R.ok?R.u[2*i]*k:0),py=i=>S.nodes[i].y+(R.ok?R.u[2*i+1]*k:0);
 const put=(m,i,rad,len)=>{D.updateMatrix();m.setMatrixAt(i,D.matrix)};
 S.mem.forEach(([a,b],i)=>{for(let s=0;s<2;s++){const z=s?w/2:-w/2;A.set(px(a),py(a),z);B.set(px(b),py(b),z);const len=A.distanceTo(B)||1e-6;
  D.position.copy(A).add(B).multiplyScalar(.5);Q.setFromUnitVectors(UP,B.sub(A).normalize());D.quaternion.copy(Q);D.scale.set(r,len,r);put(T3.mm,2*i+s)}});
 S.nodes.forEach((n,i)=>{D.position.set(px(i),py(i),0);D.quaternion.setFromAxisAngle(AX,Math.PI/2);D.scale.set(r*.7,w,r*.7);put(T3.tm,i);
  for(let s=0;s<2;s++){D.position.set(px(i),py(i),s?w/2:-w/2);D.quaternion.identity();D.scale.setScalar(r*1.9);put(T3.jm,2*i+s)}});
 let sI=0;S.nodes.forEach((n,i)=>{if(n.s)for(let s=0;s<2;s++){D.position.set(px(i),py(i)-.35*(1+0*r),s?w/2:-w/2);D.quaternion.setFromAxisAngle(AX,Math.PI);D.scale.set(.32,.6,.32);put(T3.sm,sI++)}});
 S.loads.forEach((l,i)=>{const n=l.n,len=Math.min(2,.5+Math.abs(l.fy||0)/15);D.quaternion.identity();D.position.set(px(n),py(n)+len/2+.15,0);D.scale.set(r*.8,len,r*.8);put(T3.lm,i);
  D.position.set(px(n),py(n)+.1,0);D.quaternion.setFromAxisAngle(AX,Math.PI);D.scale.set(r*3,.3,r*3);put(T3.hm,i)});
 [T3.mm,T3.tm,T3.jm,T3.sm,T3.lm,T3.hm].forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});invalidate()}

function init(){try{init3()}catch(e){T3.ready=false}}
function resize(w,h,dpr){if(!T3.ready)return;T3.ren.setPixelRatio(dpr);T3.ren.setSize(w,h,false);T3.cam.aspect=w/h;T3.cam.updateProjectionMatrix()}
function render(){T3.ren.render(T3.sc,T3.cam)}
function tick(){return T3.ctl.update()}
// Free every GPU resource (guide section 4.2).
function dispose(){if(!T3.ready)return;T3.sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});
 Object.values(T3.geo).forEach(g=>g.dispose());T3.mat.dispose();T3.ctl.dispose();T3.ren.dispose();T3.ready=false}
return{init,resize,render,tick,dispose,build:build3,place:place3,reset:reset3,get ready(){return T3.ready}};
}
