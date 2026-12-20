// TEMPLATE: copy this folder, rename it, fill in the blanks. NEVER edit _template itself.
// index.js is the ONLY entry point and must export init(), update(delta), dispose().
import * as ui from './ui.js';
export function init(){ui.mount()}
export function update(delta){return ui.tick(delta)}   // return true while frames are still needed
export function dispose(){ui.unmount()}
