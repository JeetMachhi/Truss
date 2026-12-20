// main.js: starts the shell, loads the chosen simulator (default: the first in the registry).
import {registry} from './registry.js';
import {initShell,show} from './shared/shell.js';
import {enhanceButtons} from './shared/ui/button.js';
const entry=registry.find(r=>r.id===new URLSearchParams(location.search).get('sim'))||registry[0];
initShell();
const sim=await import(entry.path);
sim.init();enhanceButtons();show('home');
addEventListener('pagehide',()=>sim.dispose());
