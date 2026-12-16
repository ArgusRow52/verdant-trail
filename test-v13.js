const fs=require('fs'),vm=require('vm'),assert=require('assert');
const scripts=['game.js','effects.js','capture.js','v04-battle.js','v05-world.js','v06-menu.js','v07-region.js','v08-progression.js','v09-challenges.js','v10-polish.js','v11-identity.js','v12-primordial.js','v12-motion-audio.js','v13-cinematic-vfx.js'];
let t=3000,timers=[],elements=new Map(),saved=new Map(),depth=0,calls=0;
function check(...args){for(let a of args)if(typeof a==='number')assert(Number.isFinite(a),'Nonfinite drawing parameter');calls++}
const gradient=()=>({addColorStop:(x,c)=>{assert(x>=0&&x<=1);assert(typeof c==='string')}});
const ctx=new Proxy({globalAlpha:1,createLinearGradient:gradient,createRadialGradient:(...a)=>{check(...a);assert(a[2]>=0&&a[5]>=0);return gradient()},save:()=>depth++,restore:()=>{depth--;assert(depth>=0)},ellipse:(x,y,rx,ry,...a)=>{check(x,y,rx,ry,...a);assert(rx>=0&&ry>=0)}},{get:(o,k)=>o[k]??check});
const el=k=>{if(!elements.has(k))elements.set(k,{getContext:()=>ctx,addEventListener:()=>{},focus:()=>{},dataset:{}});return elements.get(k)};
const box={document:{querySelector:el},window:{addEventListener:()=>{}},Image:class{},performance:{now:()=>t},setTimeout:(fn,ms)=>timers.push({fn,time:t+ms}),setInterval:()=>{},clearInterval:()=>{},requestAnimationFrame:()=>{},localStorage:{setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)},Math:Object.create(Math)};box.Math.random=()=>.5;vm.createContext(box);for(const f of scripts)vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),box,{filename:f});const r=s=>vm.runInContext(s,box);
r('submitTrainerName(DEV_TRIGGER);submitPokemonName("DarkNox");dialogue=null;begin(dex[1]);entrance=null');
let count=r('Object.keys(V13).length');for(const side of ['player','enemy'])for(let name of r('Object.keys(V13)'))for(let f=0;f<=1.00001;f+=.025){r('fx={from:'+JSON.stringify(side)+',move:'+JSON.stringify(name)+',type:"normal",start:0,dur:1000};drawFX('+f+','+(t+f*1000)+')');assert.equal(depth,0,name+' canvas state leak')}
assert(r('Object.keys(moveSpecs).every(n=>V13[n])'));
r('cinematicVfx=false;fx={from:"player",move:"Thunderbolt",type:"electric",start:0,dur:1550};drawFX(.45,1000)');assert.equal(depth,0);
console.log('PASS: '+count+' cinematic move profiles, both directions, 41 samples per move, all existing named moves covered, legacy fallback, '+calls+' valid drawing operations.');
