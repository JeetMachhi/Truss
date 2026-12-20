// slider.js: vanilla port of ASSETS/components/slider (inline slider: label + value live inside the track).
// The fill is clipped (not resized), so dragging only animates GPU-friendly properties. Motion is smooth, never bouncy.
const ro=new ResizeObserver(es=>es.forEach(e=>e.target.style.setProperty('--w',e.target.clientWidth+'px')));
// mountSlider(host,{label,unit,min,max,step,value,onInput,onStart}) -> {el,set(v)}
export function mountSlider(host,{label,unit='',min,max,step=1,value,onInput,onStart}){
 const el=document.createElement('div'),dec=(String(step).split('.')[1]||'').length;let cur=value;
 el.className='ui-slider';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label',label);
 el.setAttribute('aria-valuemin',min);el.setAttribute('aria-valuemax',max);
 const row=`<div class="ui-slider-row"><span>${label}</span><span class="ui-slider-v"></span></div>`;
 el.innerHTML=row+`<div class="ui-slider-fill" aria-hidden="true">${row}</div><span class="ui-slider-thumb"></span>`;
 const vs=el.querySelectorAll('.ui-slider-v');
 const clamp=v=>+Math.min(max,Math.max(min,Math.round((v-min)/step)*step+min)).toFixed(6);
 function paint(){const t=cur.toFixed(dec)+(unit?' '+unit:'');vs.forEach(v=>v.textContent=t);
  el.style.setProperty('--f',(cur-min)/(max-min));el.setAttribute('aria-valuenow',cur);el.setAttribute('aria-valuetext',t)}
 function change(v,start){v=clamp(v);if(v===cur)return;if(start)onStart&&onStart();cur=v;paint();onInput&&onInput(v)}
 const fromX=e=>{const r=el.getBoundingClientRect();return min+Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*(max-min)};
 let drag=false,started=false;
 el.addEventListener('pointerdown',e=>{drag=true;started=false;el.setPointerCapture(e.pointerId);change(fromX(e),!started&&(started=true))});
 el.addEventListener('pointermove',e=>{if(drag)change(fromX(e),!started&&(started=true))});
 el.addEventListener('pointerup',()=>{drag=false});el.addEventListener('pointercancel',()=>{drag=false});
 el.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10}[e.key];
  if(k){e.preventDefault();change(cur+k*step,true)}else if(e.key=='Home'){e.preventDefault();change(min,true)}else if(e.key=='End'){e.preventDefault();change(max,true)}});
 host.append(el);ro.observe(el);paint();
 return{el,set(v){cur=clamp(v);paint()}}}
