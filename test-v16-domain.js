// Domain cameras, previews, combat timing and reduced motion. No browser data.
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+\.js)"/g),m=>m[1]);
const noop=()=>{}, elements=new Map(), queues=[], contexts=[];
let clock=3000, framesChecked=0, drawOps=0;
function advance(ms) {
  const end=clock+ms;
  while(queues.length){
    queues.sort((a,b)=>a.at-b.at);
    if(queues[0].at>end) break;
    const item=queues.shift();
    clock=item.at; item.fn();
  }
  clock=end;
}
function finite(...args){
  for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'Nonfinite drawing argument');
  drawOps++;
}
function element(){
  const stack=[];
  contexts.push(stack);
  const gradient=(...args)=>{finite(...args);return {addColorStop:finite};};
  const ctx=new Proxy({
    globalAlpha:1,
    save(){stack.push(this.globalAlpha);},
    restore(){assert(stack.length,'Canvas stack underflow');this.globalAlpha=stack.pop();},
    createLinearGradient:gradient,createRadialGradient:gradient,
    ellipse(x,y,w,h,...args){assert(w>=0&&h>=0);finite(x,y,w,h,...args);}
  },{
    get:(o,k)=>o[k]??finite,
    set(o,k,v){finite(v);if(k==='globalAlpha')assert(v>=0&&v<=1);o[k]=v;return true;}
  });
  return {style:{},dataset:{},getContext:()=>ctx,addEventListener:noop,focus:noop,width:960,height:470};
}
const motion={matches:false};
const env=vm.createContext({
  document:{
    querySelector(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},
    createElement:element
  },
  window:{addEventListener:noop,matchMedia:()=>motion},
  setTimeout:(fn,ms)=>queues.push({fn,at:clock+ms}),performance:{now:()=>clock},
  requestAnimationFrame:noop,setInterval:noop,clearInterval:noop,
  Image:class {complete=true;naturalWidth=160;},
  localStorage:{getItem:()=>null,setItem:noop},
  Math:Object.assign(Object.create(Math),{random:()=>.5}),
  assert,motion,advance,balanced(){assert(contexts.every(stack=>stack.length===0));framesChecked++;}
});
const run=(src,filename='scenario')=>vm.runInContext(src,env,{filename});
assert(scripts.includes('v16-domain.js'));
scripts.filter(f=>!['v14-tree.js','v15-field.js','touch.js'].includes(f)).forEach(f=>run(read(f),f));
function check(){
  assert(submitTrainerName(DEV_TRIGGER)&&submitPokemonName('Nox'));
  dialogue=null;
  const p=team[0],screen=g,canvas=document.createElement('canvas'),field=document.querySelector('#field-ui');
  unpackProgress({nightmare:{key:true,core:true,runId:'domain-run'}});
  while(p.level<25)experience(p,p.level*12-p.xp);
  for(let i=0;i<2;i++){assert(awakenPrimordial(p));primordialEvolution=null;}
  assert.equal(primordialStage(p),2);
  const original=JSON.stringify(p);
  for(const wrath of [false,true]){
    const name=wrath?'Wrath Eclipse':"Nocturne's End";
    assert.equal(moveSpecs[name][1],NoxDomain.duration(wrath));
    for(let j=0;j<=120;j++){
      NoxStage.preview(canvas,{skill:3},j/120,{berserk:wrath,signature:!wrath,stage:j%3});
      assert.equal(g,screen);
      balanced();
    }
  }
  assert.equal(JSON.stringify(p),original,'Preview changed the party');
  const dummy={name:'Target',type:'Electric',id:'dummy',hp:620,color:'#fff',moves:[['Night Shade','ghost',500]]};
  function enter(){begin(dummy,true);advance(1050);assert(!busy);}
  function checkCast(rage,quiet=false) {
    const pending=fx,hp=foeHP,ms=fx.dur,hit=Math.round(ms*.64);
    assert.equal(ms,quiet?1250:NoxDomain.duration(rage));
    for(let i=0;i<=100;i++){
      battle(pending.start+i*.01*ms);
      if(i===40)assert.equal(field.style.visibility==='hidden',!quiet);
      assert.equal(g,screen);balanced();
    }
    assert.notEqual(field.style.visibility,'hidden');
    advance(hit-1);assert.equal(foeHP,hp,'Early impact');
    advance(1);assert(foeHP<hp,'Late impact');
    const result=foeHP;
    advance(ms-hit+430);assert.equal(foeHP,result,'Repeated impact');
    assert.notEqual(fx,pending);
  }
  enter();
  let done=0;
  strike('player',signatureMove(p),()=>done++);
  checkCast(false);assert.equal(done,1);
  enter();p.hp=1;p.shield=true;enemyTurn();advance(Math.round(fx.dur*.64)+1500);
  assert(Wrath.current()&&!busy);
  advance(450);
  const before=p.hp;
  assert(Wrath.choose(3));
  const left=Wrath.current().left;
  checkCast(true);assert(p.hp>before);
  assert.equal(Wrath.current().left,left,'Cinematic spent decision time');
  enter();motion.matches=true;
  strike('player',signatureMove(p),()=>done++);
  checkCast(false,true);
  assert.equal(moveSpecs["Nocturne's End"][1],NoxDomain.duration(false));
  motion.matches=false;cinematicVfx=false;
  enter();strike('player',signatureMove(p),()=>done++);
  checkCast(false,true);assert.equal(done,3);
  enter();strike('player',['Slash','normal',20],()=>{});
  assert.equal(fx.dur,moveSpecs.Slash[1]);
}
run('('+check.toString()+')()');
console.log('PASS domains: two previews, all forms, Q and Berserk, impact at 64%, Vamp, HUD, reduced motion, '+framesChecked+' frames and '+drawOps+' drawing operations.');
