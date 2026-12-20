// index.js: the ONLY entry point. Standard simulator interface: init(), update(delta), dispose().
import {mount,tick,unmount,isActive} from './ui.js';
let raf=0,last=0;
// Start the animation loop only when something needs it (playing, 3D orbit, or a pending redraw).
function kick(){if(!raf&&isActive()){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){raf=0;if(!isActive())return;const dt=Math.min((now-last)/1000,.1);last=now;if(update(dt))raf=requestAnimationFrame(frame)}   // dt clamped
const onVis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else kick()};   // pause when tab hidden
export function init(){mount(kick);document.addEventListener('visibilitychange',onVis)}
export function update(delta){return tick(delta)}
export function dispose(){cancelAnimationFrame(raf);raf=0;document.removeEventListener('visibilitychange',onVis);unmount()}
