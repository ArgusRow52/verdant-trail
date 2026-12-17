const fs=require('fs'),vm=require('vm'),assert=require('assert');
const scripts=['game.js','effects.js','capture.js','v04-battle.js','v05-world.js','v06-menu.js','v07-region.js','v08-progression.js','v09-challenges.js','v10-polish.js','v11-identity.js','v12-primordial.js','v12-motion-audio.js'];
let t=3000,timers=[],saved=new Map(),elements=new Map();const noop=()=>{},ctx=new Proxy({globalAlpha:1,createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
function el(k){if(!elements.has(k))elements.set(k,{getContext:()=>ctx,addEventListener:noop,focus:noop,dataset:{},hidden:false,value:'',textContent:''});return elements.get(k)}
let audioNodes=0;
const param=()=>({setValueAtTime:noop,exponentialRampToValueAtTime:noop,value:0});
class AudioMock{constructor(){this.currentTime=1;this.sampleRate=8000;this.destination={};this.state='running'}createOscillator(){audioNodes++;return {frequency:param(),connect:noop,start:noop,stop:noop}}createGain(){return {gain:param(),connect:noop}}createBuffer(c,l,r){return {getChannelData:()=>new Float32Array(l)}}createBufferSource(){audioNodes++;return {connect:noop,start:noop,stop:noop}}createBiquadFilter(){return {frequency:param(),Q:param(),connect:noop}}}
const box={document:{querySelector:el},window:{addEventListener:noop,AudioContext:AudioMock},Image:class{},performance:{now:()=>t},setTimeout:(fn,ms)=>timers.push({fn,time:t+ms}),setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,localStorage:{setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)},Math:Object.create(Math)};box.Math.random=()=>.5;vm.createContext(box);for(const f of scripts)vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),box,{filename:f});const r=s=>vm.runInContext(s,box);
function flush(){let n=0;while(timers.length&&n++<250){timers.sort((a,b)=>a.time-b.time);let q=timers.shift();t=q.time;q.fn()}assert(n<250)}
assert(!r('submitTrainerName("Neox")'));r('submitTrainerName("Alice");choose(0);dialogue=null;saveGame()');assert.equal(r('team[0].d.id'),'pikachu');assert(!r('dex.some(d=>d.id===DEV_ID)'));let normal=saved.get('verdant-trail-v1-save');
r('document.querySelector("#reset").onclick();submitTrainerName(DEV_TRIGGER);submitPokemonName("DarkNox");dialogue=null');assert.equal(r('team[0].level'),5);assert.equal(r('team[0].max'),131);assert.equal(r('team[0].d.moves[0][0]'),'Ember Fang');assert(!r('canUseSignature(team[0])'));
for(const [level,move] of [[7,'Event Horizon'],[9,'Null Eclipse'],[11,'Soul Rend'],[13,'Origin Collapse'],[15,'Genesis of Ash']]){r('while(team[0].level<'+level+')experience(team[0],team[0].level*12-team[0].xp)');assert(r('team[0].arts.includes("'+move+'")'));assert.equal(r('team[0].level'),level)}
r('overworld('+t+')');assert(r('team[0].evolved'));assert(r('canUseSignature(team[0])'));assert.equal(r('team[0].max'),201);assert.equal(r('team[0].hp'),201);assert(r('primordialEvolution!==null'));r('overworld('+(t+4100)+')');assert(!r('primordialEvolution'));assert.equal(r('signatureMove(team[0])[0]'),"Nocturne's End");
r('openOverlay("arts");overlayIndex=0;overlayAction();overlayIndex=0;overlayAction()');assert.equal(r('team[0].arts[0]'),'Ember Fang');r('overlay=null;saveGame()');assert.equal(saved.get('verdant-trail-v1-save'),normal);r('document.querySelector("#reset").onclick();continueNamedAdventure(DEV_TRIGGER)');assert(r('team[0].evolved'));assert.equal(r('team[0].arts[0]'),'Ember Fang');assert.equal(r('team[0].hp'),201);
r('begin(dex[1])');flush();let before=audioNodes;r('strike("player",team[0].d.moves[0],()=>{})');assert(audioNodes>before);flush();assert(r('foeHP<foeMax'));r('for(const n of primordialNames){fx={from:"player",move:n,type:"primordial",start:0,dur:1000};for(const f of [.1,.4,.65,.9])drawFX(f,f*1000)}');r('fx=null;state="world";document.querySelector("#reset").onclick();continueNamedAdventure("")');assert.equal(r('trainerName'),'Alice');assert(!r('developerMode'));
for(const id of ['pikachu','gengar','mimikyu','sylveon','primordial-mimikyu'])for(const v of ['front','back'])for(const k of ['charge','pounce','sweep'])for(let i=0;i<8;i++)assert(fs.statSync(__dirname+'/sprites/'+id+'-'+v+'-'+k+'-'+i+'.png').size>100);
// Level thresholds, legacy-save migration and the actual sprite routes.
r('document.querySelector("#reset").onclick();continueNamedAdventure(DEV_TRIGGER);state="world";dialogue=null;overlay=null');
const legacy=JSON.parse(saved.get('verdant-trail-v1-save-developer'));
delete legacy.team[0].formStage;
saved.set('verdant-trail-v1-save-developer',JSON.stringify(legacy));
assert(r('continueNamedAdventure(DEV_TRIGGER)'));
assert.equal(r('team[0].formStage'),1);
r('dialogue=null; overlay=null; team[0].level=24; ensureMon(team[0])');
assert(!r('awakenPrimordial(team[0])'));
t+=5000;
r('dialogue=null;team[0].level=25;overworld('+t+')');
assert.equal(r('team[0].formStage'),2);
assert.equal(r('team[0].d.title'),r('DEV_FINAL_TITLE'));
assert.equal(r('primordialEvolution.old.formStage'),1);
assert.equal(r('primordialEvolution.next.formStage'),2);
assert.equal(r('team[0].max'),271);
assert(r('canUseSignature(team[0])'));
assert(!r('awakenPrimordial(team[0])'));
t+=4100;r('overworld('+t+');document.querySelector("#reset").onclick();continueNamedAdventure(DEV_TRIGGER)');
assert.equal(r('team[0].formStage'),2);
assert.equal(r('team[0].d.formStage'),2);
assert.equal(saved.get('verdant-trail-v1-save'),normal);
const clipCount={idle:4,cast:4,dash:4,hurt:3,charge:4,pounce:4,sweep:4};
for(let stage=0;stage<3;stage++){
 assert.equal(r('primordialPortrait({...primordial,formStage:'+stage+'}).src'),'sprites/primordial-meshy/'+stage+'-front-idle-0.png');
 for(const view of ['front','back'])for(const [clip,count] of Object.entries(clipCount)){
  const last=r('clips.'+clip)-1;
  assert(r('frames["primordial-mimikyu-meshy-'+stage+'-'+view+'-'+clip+'-'+last+'"].src').includes('/'+stage+'-'+view+'-'+clip+'-'));
  for(let f=0;f<count;f++){
   const data=fs.readFileSync(__dirname+'/sprites/primordial-meshy/'+stage+'-'+view+'-'+clip+'-'+f+'.png');
   assert.equal(data.toString('ascii',12,16),'IHDR');
   assert.equal(data.readUInt32BE(16),160);
   assert.equal(data.readUInt32BE(20),160);
   assert.equal(data[25],6);
  }
 }
}
console.log('PASS all three Meshy forms, both evolution thresholds, legacy save migration and 162 RGBA frames.');
console.log('PASS v1.2: level 5 start, all 5 unlock milestones, evolution and HP persistence, art re-equipping, developer save isolation, SFX synthesis, all primordial effects, 240 new model-derived frames.');
