/* Exercise the hidden quest through normal movement, interactions, combat and
   saves, using an isolated VM and a deterministic battle clock. */
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = file => fs.readFileSync(require('node:path').join(__dirname,file),'utf8');
const files = [...read('index.html').matchAll(/<script src="([^"]+\.js)"/g)].map(m=>m[1]);
assert(read('index.html').includes('Thanks for playing the demo!'));
const engine = files.slice(0,files.indexOf('v14-tree.js'));
engine.push('v15-castle.js');
let time=5000;
const queue=[], slots=new Map(), elements=new Map();
function flush() {
  let turns=0;
  while (queue.length){
    assert(++turns<100);
    queue.sort((a,b)=>a.at-b.at);
    const next=queue.shift();
    time=next.at;
    next.fn();
  }
}
const noop=()=>{};
const gradient=()=>({addColorStop:noop});
const ctx=new Proxy({globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient},
  {get:(o,k)=>o[k]??noop});
const canvas=()=>({width:480,height:320,getContext:()=>ctx,addEventListener:noop,focus:noop,dataset:{},
  open:false,showModal(){this.open=true;},close(){this.open=false;this.onclose?.();}
});
const realm=vm.createContext({
  document:{querySelector(k){if(!elements.has(k)) elements.set(k,canvas());return elements.get(k);},createElement:canvas},
  localStorage:{getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v)},
  setTimeout:(fn,ms)=>queue.push({fn,at:time+ms}),setInterval:noop,clearInterval:noop,
  requestAnimationFrame:noop,performance:{now:()=>time},window:{addEventListener:noop},Image:class{},
  Math:Object.assign(Object.create(Math),{random:()=>.5}),assert,flush,
  stepClock:()=>time+=120
});
for(const file of engine) vm.runInContext(read(file),realm,{filename:file});

function scenario(){
  const C=NightmareCastle,ending=document.querySelector('#demo-end');
  const reset=()=>document.querySelector('#reset').onclick();
  const at=(area,x,y)=>assert(region===area&&player.x===x&&player.y===y,
    'Expected '+area+' '+x+','+y+', got '+region+' '+player.x+','+player.y);
  const dismiss=()=>{let i=0;while(dialogue&&i++<12)interact();assert(!dialogue);};
  function move(dir,count=1) {
    assert.equal(state,'world');
    for(let i=0;i<count;i++){
      keys.add(dir);walk(stepClock());keys.clear();
    }
  }
  const checkpoint=()=>JSON.parse(localStorage.getItem(identitySlot())).extra.nightmare;
  function win(id){
    interact();
    assert.equal(state,'battle');assert.equal(enemy.d.id,id);assert(enemy.trainer);
    assert(!seenDex.has(id),'Shadow leaked into the dex');
    frame(stepClock());flush();frame(stepClock());
    const inventory=balls;
    capture08(false);
    assert.equal(balls,inventory);
    let turns=0;
    while(state==='battle'){
      assert(++turns<10 && !busy && menu==='root');
      select(0);select(0);flush();
    }
    assert.equal(foeHP,0);dismiss();
  }
  function healFromBag(){
    while(team[0].hp<team[0].max && potions>0) {
      openOverlay('bag');overlayIndex=0;overlayAction();overlay=null;
    }
  }
  submitTrainerName('Rue');choose(2);dismiss();
  assert(!C.core&&!C.key&&!C.progress);
  move('w',4);move('a',13);at('forest',27,9);
  move('a',14);move('w',7);move('d');move('w');at('cave',14,15);
  move('a');move('w',13);move('d');move('w');at('nightmare',14,14);
  dismiss();frame(stepClock());
  openOverlay('quest');assert(overlayRows().includes(C.progress));overlay=null;
  move('w',7);interact();assert(dialogue&&!C.core);dismiss();
  move('s',2);move('d',9);at('nightmare',23,9);
  team[0].hp=3;interact();assert.equal(team[0].hp,team[0].max);dismiss();
  move('a',15);at('nightmare',9,9); // blocked until the guard falls
  win('void-sentry');assert.equal(checkpoint().guards,1);
  move('d',14);interact();dismiss();
  move('a',22);at('keywing',27,9);frame(stepClock());
  move('a',9);at('keywing',19,9);win('void-sentry');
  assert.equal(checkpoint().guards,3);
  move('a',11);move('w',2);at('keywing',8,7);
  healFromBag();interact();flush();
  finish('Lost the duel.',false);flush();
  assert(!C.key && !C.core);
  win('key-master');assert(C.key && !C.core && checkpoint().key);
  assert(!trainerDone && !badges && !caveCleared && !legendDefeated);
  reset();assert(!C.key && !C.core);assert(continueNamedAdventure('Rue'));
  at('keywing',8,7);assert(C.key&&!C.core&&!worldNPCs().length);
  move('s',2);move('d',20);at('nightmare',2,9);
  move('d',12);move('w',2);interact();
  assert(C.core && dialogue && !ending.open && !C.demoComplete);
  assert(dialogue.lines.some(line=>line.includes('Mewtwo')),'The shrine does not point to the finale');
  dismiss();assert(!ending.open && !C.demoComplete);
  const id=C.runId;
  assert(id && checkpoint().core && checkpoint().runId===id);
  interact();dismiss();assert.equal(C.runId,id);assert(!ending.open,'Epilogue replayed unprompted');
  move('s',9);at('cave',14,2);assert(saveGame());
  reset();submitTrainerName(DEV_TRIGGER);submitPokemonName('Nox');dismiss();
  assert(!C.key && !C.core && !C.runId);
  reset();assert(continueNamedAdventure('Rue'));
  assert(C.key && C.core && C.runId===id && !C.demoComplete && !ending.open);
  badges=1;travel('sanctuary',[14,8],true);interact();flush();
  assert(enemy.d===mewtwo && challengeRole==='legend');
  finish('Lost the battle.',false);flush();
  assert(!legendDefeated&&!C.demoComplete&&!ending.open);
  interact();flush();foeHP=0;finish('Won!',true);flush();
  assert(legendDefeated && dialogue && !ending.open && !C.demoComplete);
  dismiss();assert(ending.open && C.demoComplete);
  const before=[player.x,player.y];move('s');assert.deepEqual([player.x,player.y],before);
  document.querySelector('#demo-continue').onclick();
  assert(!ending.open && !overlay && state==='world');
  const legacy=JSON.parse(localStorage.getItem(identitySlot()));
  assert(legacy.extra.demoFinaleSeen&&legacy.extra.legendDefeated);
  delete legacy.extra.demoFinaleSeen;
  legacy.extra.nightmare.demoComplete=true;
  localStorage.setItem(identitySlot(),JSON.stringify(legacy));
  reset();assert(continueNamedAdventure('Rue'));assert(C.core && !C.demoComplete);
  travel('sanctuary',[14,8],true);interact();dismiss();
  assert(ending.open && C.demoComplete && checkpoint().runId===id);
  reset();assert(!ending.open && !C.demoComplete);
  unpackProgress({nightmare:{core:true,key:false,spent:true}});
  assert(!C.core,'Cannot restore a Core without a key');
  unpackProgress({});assert(!C.progress&&!C.key&&!C.core&&!C.runId);
}
vm.runInContext('('+scenario.toString()+')()',realm);
console.log('PASS Castle of Nightmare: navigation, two guards, failed duel, retry, keyed shrine, Mewtwo finale, continued exploration, old save support and save isolation.');
