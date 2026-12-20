// shell.js: the persistent app shell: view switching, theme, accordions, smooth scroll links.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
export const cv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();   // read a CSS token
let view='home';const subs=[];
export const getView=()=>view;
export const onView=f=>subs.push(f);   // simulators subscribe to view changes
export function show(v){view=v;$$('.view').forEach(e=>e.classList.toggle('on',e.id=='v-'+v));
 $$('.nav button').forEach(b=>b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 scrollTo(0,0);subs.forEach(f=>f(v))}
export function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}
 const i=$('#ui-theme-input');if(i)i.checked=t=='light';
 dispatchEvent(new CustomEvent('themechange',{detail:{theme:t}}))}   // scene.js listens to this (guide section 11)
export function initShell(){
 let t='dark';try{t=localStorage.getItem('theme')||'dark'}catch(e){}
 setTheme(t);$('#ui-theme-input').onchange=e=>setTheme(e.target.checked?'light':'dark');
 $$('[data-v]').forEach(b=>b.onclick=()=>show(b.dataset.v));
 $$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
 $$('[data-scroll]').forEach(b=>b.onclick=()=>$(b.dataset.scroll).scrollIntoView({behavior:'smooth'}));
 $$('.acc>button').forEach(b=>b.onclick=()=>{const a=b.parentElement,o=a.classList.toggle('open');b.setAttribute('aria-expanded',o);b.lastElementChild.textContent=o?'\u2212':'+'})}
