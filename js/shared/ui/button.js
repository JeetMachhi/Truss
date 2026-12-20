// button.js: vanilla port of ASSETS/components/buttons (Origin button).
// A fill circle grows from where the pointer enters and shrinks to where it leaves.
export function enhanceButtons(root=document){
 root.querySelectorAll('.ui-btn:not([data-ui])').forEach(b=>{
  b.dataset.ui='1';const f=document.createElement('span');f.className='ui-btn-fill';f.setAttribute('aria-hidden','true');b.prepend(f);
  const origin=e=>{const r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   b.style.setProperty('--ox',x+'px');b.style.setProperty('--oy',y+'px');
   b.style.setProperty('--d',Math.ceil(2*Math.max(Math.hypot(x,y),Math.hypot(r.width-x,y),Math.hypot(x,r.height-y),Math.hypot(r.width-x,r.height-y)))+'px')};
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;origin(e);b.classList.add('is-hover')});
  b.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;origin(e);b.classList.remove('is-hover')})})}
