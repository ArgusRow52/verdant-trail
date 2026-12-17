// Node regression suite for Primordial Arts. No real browser saves are touched.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const scripts = Array.from(read('index.html').matchAll(/<script src="([^"]+\.js)"/g),m => m[1]);
const saved = new Map(), elements = new Map(), timers = [], stacks = [];
const noop = () => {};
let time = 3000, ops = 0;
function flush(until=Infinity) {
  for (let n=0;timers.length;n++) {
    assert(n<250,'Timer loop');
    timers.sort((a,b) => a.at-b.at);
    if (timers[0].at>until) break;
    const {fn,at}=timers.shift();
    time=at;
    fn();
  }
}
function check(...args) {
  for (const a of args) if (typeof a==='number') assert(Number.isFinite(a),'Non-finite drawing coordinate');
  ops++;
}
function canvas() {
  const stack=[];
  stacks.push(stack);
  const gradient=(...args)=>{
    check(...args);
    return {addColorStop(u,color) { assert(u>=0 && u<=1 && typeof color==='string'); }};
  };
  const ctx=new Proxy({
    globalAlpha:1,
    save(){ stack.push(this.globalAlpha); },
    restore(){ assert(stack.length,'Unmatched restore'); this.globalAlpha=stack.pop(); },
    createLinearGradient:gradient,
    createRadialGradient(...a){ assert(a[2]>=0 && a[5]>=0); return gradient(...a); },
    ellipse(x,y,rx,ry,...rest){ assert(rx>=0 && ry>=0); check(x,y,rx,ry,...rest); },
    arc(x,y,r,...rest){ assert(r>=0); check(x,y,r,...rest); },
  },{
    get:(o,k)=>o[k]??check,
    set(o,k,v){
      if(typeof v==='number') assert(Number.isFinite(v),'Non-finite '+k);
      if(k==='globalAlpha') assert(v>=0 && v<=1,'Invalid opacity '+v);
      o[k]=v;
      return true;
    }
  });
  return {width:480,height:320,getContext:()=>ctx,addEventListener:noop,focus:noop,dataset:{}};
}
const context=()=>vm.createContext({
  document:{
    querySelector(id){ if(!elements.has(id)) elements.set(id,canvas()); return elements.get(id); },
    createElement:canvas
  },
  setTimeout:(fn,ms)=>timers.push({fn,at:time+ms}),setInterval:noop,clearInterval:noop,
  requestAnimationFrame:noop, performance:{now:()=>time}, Image:class{},
  localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
  Math:Object.assign(Object.create(Math),{random:()=>.25}), window:{addEventListener:noop},
  assert, flush, balanced:()=>assert(stacks.every(s=>!s.length),'Unbalanced canvas state'),
  calls:()=>ops
});
let sandbox=context();
const run=(code,filename='scenario')=>vm.runInContext(code,sandbox,{filename});
const load=file=>run(read(file),file);
const start=scripts.indexOf('v14-arts.js'), end=scripts.indexOf('v14-stage.js');
assert(start>0 && end>start,'Missing skill scripts');
scripts.slice(0,start).forEach(load);

// Build a real pre-tree save using the original level-up behavior.
const helpers=`
  const resetGame=()=>document.querySelector('#reset').onclick();
  const levelTo=(p,n)=>{ while(p.level<n) experience(p,p.level*12-p.xp); };
`;
run(helpers);
run(`
  submitTrainerName("Ari"); choose(0); dialogue=null;
  assert(saveGame());
  resetGame(); submitTrainerName(DEV_TRIGGER); submitPokemonName('Nox'); dialogue=null;
  levelTo(team[0],13);
  team[0].arts.reverse();
  team[0].pp['Soul Rend']=0;
  assert(saveGame());
  const oldSlots=team[0].arts.join();
  assert(oldSlots.includes('Origin Collapse') && !team[0].artTree);
  resetGame();
`);
const normal=saved.get(run('saveKey'));
const oldSlots=run('oldSlots');
elements.clear();
sandbox=context();
sandbox.oldSlots=oldSlots;
scripts.slice(0,end+1).forEach(load);
run(helpers);

// Run the scenarios in the same global scope as the game's classic scripts.
function testArts() {
  const A=NoxArts, art=id=>A.byId.get(id);
  assert.equal(A.skills.length,50);
  assert.equal(A.byId.size,50);
  assert.equal(A.byName.size,50);
  for(const branch of ['darkness','nightmare','illusion','charms','quasar']){
    assert.equal(A.skills.filter(s=>s.branch===branch).length,10);
  }
  assert(continueNamedAdventure(DEV_TRIGGER));
  assert.equal(team[0].arts.slice(0,4).join(),oldSlots);
  assert.equal(team[0].arts.slice(4).join(),'Dream Needle,Dusk Crescent');
  assert.equal(team[0].pp['Soul Rend'],0);
  assert.equal(A.points(team[0]),19);
  assert.equal(team[0].artTree.nodes.length,0);
  resetGame(); submitTrainerName(DEV_TRIGGER); submitPokemonName('Nox'); dialogue=null;
  let p=team[0];
  assert.equal(A.points(p),3);
  assert.equal(A.skills.filter(s=>A.knows(p,s)).length,6);
  const root=art('nightmare-1'), child=art('nightmare-3');
  // Duplicate, unknown, disconnected and under-level purchases cannot grant extra slots.
  const broken=JSON.parse(JSON.stringify(packMon(p)));
  broken.artTree.nodes=['missing',root.id,root.id,'illusion-6','nightmare-8'];
  broken.arts=[root.name,root.name,'Genesis of Ash','not a move','Ember Fang'];
  const repaired=unpackMon(broken);
  assert.equal(repaired.artTree.nodes.join(),root.id);
  assert.equal(new Set(repaired.arts).size,6);
  assert(repaired.arts.every(n=>A.knows(repaired,A.byName.get(n))));
  const branch=unpackMon(JSON.parse(JSON.stringify({...packMon(p),level:7})));
  assert(!A.learn(branch,child) && !A.equip(branch,child,0),'Missing prerequisite');
  assert(A.learn(branch,root) && !A.learn(branch,root) && A.learn(branch,child));
  assert(!A.refund(branch,root),'Would orphan a child');
  assert(A.refund(branch,child) && !A.refund(branch,child));
  const sibling=art('nightmare-2');
  assert(A.learn(p,root) && A.learn(p,sibling));
  assert(!A.learn(p,child),'Level gate');
  assert(A.learn(p,art('illusion-1')) && !A.learn(p,art('illusion-2')),'Point budget');
  assert(A.refund(p,sibling));
  assert(!A.refund(p,art('illusion-0')),'Free level rewards are permanent');
  assert(!A.equip(p,root,6) && !A.equip(p,root,-1) && A.equip(p,root,0));
  assert(!A.refund(p,root),'Cannot refund equipped art');
  p.pp[root.name]=0;
  assert(A.equip(p,root,1));
  assert.equal(new Set(p.arts).size,6);
  assert.equal(p.arts[0],'Ashen Pulse');
  assert(A.equip(p,art('darkness-0'),1));
  assert(A.refund(p,root) && A.learn(p,root) && A.equip(p,root,1));
  assert.equal(p.pp[root.name],0,'Refund must not replenish PP');
  const slots=p.arts.join();
  levelTo(p,14);
  assert.equal(p.arts.join(),slots,'Level rewards displaced chosen skills');
  assert(!canUseSignature(p));
  assert(saveGame());
  resetGame(); assert(continueNamedAdventure(DEV_TRIGGER)); p=team[0];
  assert.equal(p.arts.join(),slots);
  assert.equal(p.pp[root.name],0);
  assert.equal(A.points(p),19);
  levelTo(p,15);
  assert(awakenPrimordial(p) && canUseSignature(p));
  assert.equal(signatureMove(p)[0],"Nocturne's End");
  overworld(performance.now()+4100);
  assert.equal(p.arts.join(),slots);
  levelTo(p,24);
  for (const s of A.skills) {
    if(!A.knows(p,s)) assert(A.learn(p,s),s.name+' unreachable');
    assert.equal(movePP[s.name],s.pp);
    assert.equal(moveSpecs[s.name][1],s.ms);
    assert.equal(attackMotion[s.name],s.motion);
    assert.equal(moveType[s.name],DEV_TYPE);
  }
  assert.equal(A.points(p),0);
  assert(A.refund(p,art('nightmare-3')),'Alternate parent is sufficient');
  assert(!A.refund(p,art('nightmare-4')),'Last remaining path must be kept');
  assert(A.learn(p,art('nightmare-3')));
  assert(saveGame()); resetGame(); assert(continueNamedAdventure(DEV_TRIGGER)); p=team[0];
  assert(A.skills.every(s=>A.knows(p,s)) && p.evolved);

  // Use real delayed strikes with fixed rolls. The electric target takes neutral damage.
  begin(dex[0]); flush();
  const preview=document.createElement('canvas'), live=g;
  const originalEffects={
    'Ember Fang':{status:'BURN'},'Ashen Pulse':{status:'WEAK'},'Cinder Ward':{drain:.5},
    'Event Horizon':{drain:.4},'Soul Rend':{sap:2},'Origin Collapse':{status:'WEAK'},
    'Null Eclipse':{cleanse:true,status:'FLINCH'},'Genesis of Ash':{drain:.35,status:'BURN'}
  };
  for (const s of A.skills) {
    A.equip(p,s,0);
    assert.equal(p.d.moves.length,6);
    assert.equal(p.d.moves[0][0],s.name);
    const rule=originalEffects[s.name] || s.rules, {bonus}=rule;
    p.hp=50; p.status=rule.cleanse?'POISON':''; p.shield=bonus==='intact';
    if (bonus) {
      p.hp=p.max; foeHP=800; foeMax=1000; enemyStatus='';
      assert.equal(combatPower('player',s.move,p),1,s.name+' activated without its condition');
    }
    p.hp=50; p.shield=bonus!=='intact';
    for (const name of p.arts) p.pp[name]=3;
    foeMax=1000; foeHP=bonus==='execute'?500:foeMax;
    enemyStatus=rule.dream?'SLEEP':bonus==='afflicted'?'BURN':/^[A-Z]+$/.test(bonus)?bonus:'';
    foePP={test:10,low:1};
    const startHP=foeHP, before=enemyStatus, start=performance.now();
    const effectState=()=>JSON.stringify([p.hp,p.status,p.shield,p.pp,enemyStatus,foePP]);
    const blocked=effectState();
    onPrimordialHit('player',s.move,p,enemy,0);
    assert.equal(effectState(),blocked,s.name+' triggered on a blocked hit');
    const damage=Math.round(s.power*(1+(p.level-8)*.055)*.96*(rule.scale||1));
    let done=false;
    strike('player',p.d.moves[0],()=>{done=true;busy=false;});
    assert.equal(fx.move,s.name);
    assert.equal(fx.dur,s.ms);
    flush(start+Math.round(s.ms*.64)-1);
    assert.equal(foeHP,startHP,'Damage before impact');
    frame(start+s.ms*.55);
    flush(start+Math.round(s.ms*.64));
    assert.equal(startHP-foeHP,damage,s.name+' damage');
    assert.equal(enemyStatus,rule.wake?'':rule.status||before,s.name+' status');
    const heal=Math.round(rule.heal*p.max || (rule.drain||0)*damage*(rule.dream?2:1));
    assert.equal(p.hp,50+heal,s.name+' healing');
    assert.equal(p.status,'');
    if (rule.veil) assert(!p.shield,s.name+' veil');
    assert.equal(foePP.test,10-(rule.sap||0),s.name+' sap');
    assert.equal(foePP.low,rule.sap?0:1);
    assert.equal(p.pp[s.name],2,s.name+' cost');
    for (const n of p.arts.slice(1)) assert.equal(p.pp[n],3+(rule.recharge||0));
    flush();
    assert(done && !fx);
    const count=calls();
    for(let i=0;i<=20;i++) {
      NoxStage.cast(s,i/20,true);
      NoxStage.cast(s,i/20,false);
      balanced();
    }
    assert(calls()>count+500,s.name+' has no animation');
    NoxStage.preview(preview,s,.64);
    assert(g===live && fx===null && foeHP===startHP-damage,'Preview changed live state');
    balanced();
  }
  // Complete a battle round through the normal menu, with and without PP.
  A.equip(p,root,0); p.pp[root.name]=0;
  begin(dex[0]); flush();
  select(0); select(0);
  assert(!busy && !fx && msg.includes('No PP'));
  restoreMon(p);
  cinematicVfx=false;
  assert(NoxStage.still(root.name));
  select(0);
  assert.equal(fx.move,root.name);
  frame(fx.start+fx.dur*.64);
  flush();
  assert(foeHP<foeMax && !busy && !fx && menu==='root');
  assert.equal(p.pp[root.name],root.pp-1);
  // Status KOs must finish the encounter without requiring another player move.
  const prevWins=wins;
  foeHP=1; enemyStatus='POISON'; enemyTurn(); flush();
  assert.equal(state,'world');
  assert.equal(wins,prevWins+1);
  assert.equal(p.pp[root.name],root.pp-1);
  balanced();
  resetGame(); assert(continueNamedAdventure(''));
  assert(!developerMode && !dex.some(d=>d.id===DEV_ID));
  assert.equal(trainerName,'Ari');
  assert(!team[0].artTree);
}
run('('+testArts.toString()+')()','testArts');
assert.equal(saved.get(run('saveKey')),normal,'Developer data overwrote the normal adventure');
console.log('PASS v1.4: 50 reachable skills, save migration and isolation, refunds, slots, PP, evolution, timed damage and effects, both cast directions, previews and combat. '+ops+' drawing calls.');
