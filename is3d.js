// Isci cekirdek: karakter3d.js'i oyunun disinda calistirir. Kisileri, atlari ve esya resimlerini burada hazirlar; oyunun kareleri beklemez.
const tuval=()=>Object.assign(new OffscreenCanvas(300,150),{style:{}});
globalThis.document={createElement:tuval,createElementNS:tuval,getElementById:tuval,hidden:false};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});globalThis.window||=globalThis;
let M=null;
const ac=import('./kit3d.js'+location.search).then(async k=>{const m=await import('./karakter3d.js'+location.search);m.arac(k.K3KIT());M=m});
onmessage=async e=>{const o=e.data;
  if(o.t==='basla'){try{await ac;let gl=0;try{gl=o.gl&&!!tuval().getContext('webgl2')?1:0}catch{}postMessage({hazir:1,gl})}catch(h){setTimeout(()=>{throw h})}return}
  try{const r=M.isYap(o);r?postMessage({i:o.i,y:r.P},r.tr):postMessage({i:o.i})}catch(h){console.warn('is3d',h);postMessage({i:o.i,h:String(h.stack||h)})}};
