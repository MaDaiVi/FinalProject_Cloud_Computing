import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const main=readFileSync(new URL('../frontend/src/main.js',import.meta.url),'utf8');
const scene={airflowParticles:{},airflowMaterial:{color:{set(v){scene.color=v}}},
  airflowGeometry:{setDrawRange(_,n){scene.count=n}}};
vm.runInNewContext(main.slice(main.indexOf('function updateAirflowMode'),main.indexOf('function animateAirflow')),scene);
const light={reported:{power:'ON',brightness:70}},ac={reported:{power:'ON',mode:'cool',temperature:24}};
const state={Light:light,AC:ac,Temperature:{reported:{temperature:27.5}},Humidity:{reported:{humidity:62}}};
let poll,retry,down=false;
function element(){return {classList:{toggle(){},add(){},remove(){}},parentElement:{appendChild(el){retry=el}},
  addEventListener(name,fn){this[name]=fn},appendChild(){}}}
const el={};
let resumed;
globalThis.document={addEventListener:(name,fn)=>{resumed=fn},querySelector:element,createElement:element,getElementById:id=>el[id]??=element()};
globalThis.window={CLASSROOM_API:'https://fixture.invalid',updateClassroomAC:(p,t,m)=>scene.updateAirflowMode(p,m)};
globalThis.setInterval=(fn,ms)=>{assert.equal(ms,3000);poll=fn};
globalThis.fetch=async(url,opts)=>{
  assert.ok(url.startsWith(window.CLASSROOM_API));
  if(down)return {ok:false,status:503};
  const s=state[url.split('-').at(-2)];
  if(opts.method==='PUT')s.desired=JSON.parse(opts.body).state.desired;
  return {ok:true,json:async()=>({state:structuredClone(s)})};
};
const tick=()=>new Promise(r=>setImmediate(r));
const load=async n=>{(await import('../frontend/src/dashboard.js?case='+n)).initDashboard();await tick()};
await load(1);
assert.equal(el.temperatureValue.textContent,'27.5 °C');assert.equal(el.humidityValue.textContent,'62 %');
assert.equal(scene.color,0x38bdf8);assert.equal(el.brightnessValue.textContent,'70%');
console.log('PASS 4 devices + Cool');
el.acMode.change({target:{value:'dry'}});await tick();
assert.equal(ac.desired.mode,'dry');assert.equal(scene.color,0x38bdf8);assert.ok(el.acMode.disabled);
assert.equal(el.acStatus.textContent,'Đang chờ xác nhận');assert.ok(!el.lightPower.disabled);
console.log('PASS pending Dry keeps Cool, only AC locked');
await load(2);assert.ok(el.acMode.disabled);assert.ok(!retry.hidden);
console.log('PASS reload while offline');
for(const [mode,color] of [['dry',0xc4b5fd],['fan',0xffffff],['auto',0x67e8f9]]){
  ac.desired.mode=ac.reported.mode=mode;await poll();assert.equal(scene.color,color);assert.ok(!el.acMode.disabled);console.log('PASS confirmed',mode);
}
ac.reported.power='OFF';await poll();assert.ok(!scene.airflowParticles.visible);console.log('PASS OFF');
delete ac.reported;ac.desired={power:'ON',mode:'cool'};
light.desired={power:'ON'};delete light.reported;
await poll();assert.ok(!scene.airflowParticles.visible);assert.ok(!el.lightPower.checked);assert.ok(el.lightPower.disabled && el.acMode.disabled);
console.log('PASS no reported: desired cannot power either device');
down=true;const err=console.error;console.error=()=>{};await poll();console.error=err;
assert.equal(el.connectionStatus.textContent,'Connection Error');assert.ok(!retry.hidden);
down=false;ac.reported={...ac.desired};light.reported={...light.desired};await retry.click();
assert.ok(!el.acMode.disabled && !el.lightPower.disabled && retry.hidden);assert.equal(scene.color,0x38bdf8);
console.log('PASS HTTP 503 and manual refresh');

document.hidden=true;
ac.reported.mode=ac.desired.mode='dry';
await poll();assert.equal(scene.color,0x38bdf8);
document.hidden=false;resumed();await tick();assert.equal(scene.color,0xc4b5fd);
console.log('PASS pause polling in hidden tab and refresh on return');
