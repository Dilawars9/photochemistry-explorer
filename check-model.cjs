const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const elements = new Map(), callbacks = new Map();
let clock = 0, nextId = 0;
function element(id) {
 if (!elements.has(id)) elements.set(id, {value: id==='speed'?'1':'0', children:[], textContent:'', dataset:{},
  events:{}, addEventListener(name,fn){this.events[name]=fn;}, setAttribute(){},
  replaceChildren(...children){this.children=children;}, classList:{toggle(){}},
  getBoundingClientRect(){return {width:600,height:430};},
  getContext(){return new Proxy({}, {get:()=>()=>{}});}});
 return elements.get(id);
}
const context = {paintSurfaces(){}, PhotoModels:require('./assets/models.js'),document:{getElementById:element,querySelectorAll:()=>[],createElement:()=>element('button'+nextId++),addEventListener(){}},
 matchMedia:()=>({addEventListener(){}}), ResizeObserver:class {observe(){}}, devicePixelRatio:1,
 performance:{now:()=>clock},requestAnimationFrame(fn){const id=++nextId;callbacks.set(id,fn);return id;},cancelAnimationFrame(id){callbacks.delete(id);}};
vm.createContext(context);
const source=fs.readFileSync('assets/explorer.js','utf8').replace(' setup();new ResizeObserver',
 ' globalThis.test={energy,location,get frames(){return frames;},get stages(){return stages;},get progress(){return progress;},setMode(m){pause();mode=m;progress=0;setup();},seek}; setup();new ResizeObserver');
vm.runInContext(source,context);
const t=context.test, click=()=>element('play').events.click();
function frame(ms=16){clock+=ms;const pending=[...callbacks.values()];callbacks.clear();pending.forEach(fn=>fn(clock));}
for (const mode of ['fluorescence','triplet','reaction','intersection']) {
 t.setMode(mode);const initial=t.location(t.progress).p;click();frame();
 assert.notDeepEqual(t.location(t.progress).p,initial,mode+' moves on first frame');
 click();const paused=t.progress;frame();assert.equal(t.progress,paused);
 click();click();click();assert.equal(callbacks.size,1,'one animation loop after rapid toggles');
 for(let i=0;i<1500;i++)frame();assert.equal(t.progress,1);assert.equal(callbacks.size,0);
 click();frame();assert(t.progress<1,'replay from end');click();
}
t.setMode('triplet');
const f=t.frames;
assert.equal(f.length,t.stages.length);
assert(Math.abs(f[2][2]-f[3][2])<1e-10,'ISC crossing has equal energies');
assert.equal(f[0][0],f[1][0],'absorption is vertical');
assert.equal(f[5][0],f[6][0],'phosphorescence is vertical');
assert.notEqual(f[0][0],f[5][0],'emission and absorption geometries differ');
assert(f[5][2]>f[6][2],'emission lowers energy');
assert(f[6][2]>f[7][2],'ground state relaxes after emission');
console.log('PASS: immediate motion, pause/resume, rapid toggles, completion/replay in all four modes; triplet crossing and emission geometry.');
t.setMode('intersection');
for (const [name,gap,tilt] of [['peaked',0,0],['sloped',0,1.4],['avoided',.70,0]]) {
 element('topology').value=name;
 element('topology').events.change();
 const close=(a,b)=>assert(Math.abs(a-b)<1e-10);
 close(t.energy(1,0,0)-t.energy(0,0,0),gap);
 close((t.energy(1,1,0)+t.energy(0,1,0))/2,2.3+tilt);
 assert.equal(t.frames.at(-1)[3],gap?1:0);
 element('approach').value='90';
 element('approach').events.input();
 close(t.frames[0][0],0);
 close(t.frames[0][1],-1.5);
}
t.setMode('reaction');
for(const branch of ['return','product']){
 element('branch').value=branch;
 element('branch').events.change();
 assert.equal(t.frames.at(-1)[0],branch==='return'?-1.5:1.5);
}
console.log('PASS: intersection gaps, tilt, 90° approach and both outgoing paths.');
