// hardware.js: detect device capability ONCE, then every simulator scales its quality from it.
// tier 0 = low-end, 1 = normal, 2 = high-spec (design guide section 4.1).
const cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||4;
const tier=(cores<=4||mem<=2)?0:(cores>=8&&mem>=8&&innerWidth>900)?2:1;
export const hardware=Object.freeze({tier,dprCap:[1,1.5,2][tier],antialias:tier>0});
