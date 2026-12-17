// Share the isolated save, real battle scripts and virtual clock with v1.5.
'use strict';
const boot=require('./test-v15.js');

boot()(function(){
  const t=Wrath.tree;
  assert.equal(t.nodes.length,24);
  assert.equal(t.byId.size,24);
  for(const n of t.nodes){
    assert.equal(n.index,n.skill*4+n.depth);
    assert.equal(t.byId.get(n.id),n);
    assert.equal(n.free,n.depth===0);
    if(!n.free)assert.equal(n.parents[0],t.nodes[n.index-1].id);
    else assert.equal(n.name,Wrath.skills[n.skill].name);
  }
  for(const [id,starter] of [['regular-core',2],[null,'dev']]){
    const p=start(id,starter);
    assert.equal(NightmareCastle.core,!!id);
    assert(!t.available(p));
    assert.equal(t.points(p),0);
    assert(!t.nodes.some(n=>t.knows(p,n)||t.learn(p,n)));
  }
  const p=start('upgrades','dev');
  assert(t.available(p));
  assert.equal(t.budget(p),3);
  assert.equal(t.nodes.filter(n=>t.knows(p,n)).length,6);
  const [root,first,second,last]=t.nodes;
  const normal=JSON.stringify([p.arts,p.artTree,p.pp]);
  assert(!t.refund(p,root)&&!t.learn(p,root)&&!t.learn(p,second));
  assert(t.learn(p,first)&&!t.learn(p,first)&&!t.learn(p,last));
  assert(t.learn(p,second)&&!t.refund(p,first)&&t.learn(p,last));
  assert.equal(t.points(p),0);
  assert(!t.learn(p,t.nodes[5]));
  assert(t.refund(p,last)&&!t.refund(p,last));
  assert(t.learn(p,t.nodes[5]));
  assert.equal(JSON.stringify([p.arts,p.artTree,p.pp]),normal);
  assert(saveGame());
  const data=JSON.parse(localStorage.getItem(identitySlot()));
  assert.equal(data.team[0].wrathTree.version,1);
  assert.deepEqual(data.team[0].wrathTree.nodes,[first.id,second.id,t.nodes[5].id]);
  assert(!('skills' in data.team[0].wrathTree));
});

boot()(function(){
  const t=Wrath.tree;
  assert(continueNamedAdventure(DEV_TRIGGER));
  const p=team[active];
  assert.equal(t.points(p),0);
  assert.equal(t.skill(p,0).power,35);
  assert.equal(t.skill(p,1).vamp,.8);
  assert(!t.canLearn(p,t.nodes[3]));
  p.level++;ensureMon(p);
  assert.equal(t.points(p),1);
  assert(t.learn(p,t.nodes[3]));
  assert.equal(t.points(p),0);
  p.wrathTree={version:1,nodes:['chain-2','bogus','rend-3','fang-2','fang-1','fang-2']};
  assert.deepEqual(t.sync(p),['fang-1','fang-2']);
  p.wrathTree={version:1,nodes:t.nodes.map(n=>n.id).reverse()};
  assert.equal(t.sync(p).length,4);
  assert(!t.canLearn(p,t.nodes[6]));
  p.wrathTree={version:1,nodes:null};
  assert.equal(t.points(p),4);
  p.wrathTree={version:0,nodes:['chain-1']};
  assert.equal(t.skill(p,1).vamp,.65);
  delete p.wrathTree;
  assert.equal(t.points(p),4);
  assert.equal(t.skill(p,0).power,30);
  p.level=20;
  for(const n of t.nodes)if(!n.free)assert(t.learn(p,n));
  assert.equal(t.points(p),0);
  p.level=25;p.formStage=2;ensureMon(p);
  assert.equal(t.points(p),0);
  assert(t.nodes.every(n=>t.knows(p,n)));
  for(const n of t.nodes.slice().reverse())if(!n.free)assert(t.refund(p,n));
  assert.equal(t.points(p),18);
  reset();
  assert.equal(t.points(p),0);
  assert(!t.available(p));
});

boot()(function(){
  const t=Wrath.tree, p=start('test-combat','dev');
  p.level=20;ensureMon(p);
  const original=JSON.stringify([p.arts,p.pp,p.artTree]);
  for(const n of t.nodes)if(!n.free)assert(t.learn(p,n));
  duel(4000);hit();frenzy();
  assert(!t.refund(p,t.nodes[3]),'No refunds mid-battle');
  advance(1500);
  const s=Wrath.current();
  assert.deepEqual(s.skills.map(k=>k.power),[35,33,41,60,37,46]);
  assert.deepEqual(s.skills.map(k=>k.vamp),[1,.8,.75,.5,.65,.7]);
  const hitMove=(i,power)=>{
    assert.equal(s.skills[i].power,power);
    const before=foeHP;
    select(i);
    const duration=fx.dur;
    advance(Math.round(duration*.64));
    const damage=before-foeHP;
    assert.equal(damage,Math.round(power*(1+(p.level-8)*.055)));
    return damage;
  };
  const reply=()=>{
    advance(fx.dur+430-Math.round(fx.dur*.64));
    assert.equal(fx.from,'enemy');
    advance(fx.dur+430);
    assert(!busy && menu==='moves');
    assert.equal(Wrath.current(),s);
  };
  p.hp=1;
  const fang=hitMove(0,35);
  assert.equal(p.hp,1+fang+Math.round(.08*p.max));
  assert(!p.shield);
  const recovered=p.hp;
  reply();
  assert(p.shield && p.hp===recovered);
  const pp=foePP['Night Shade'];
  hitMove(1,33);
  assert.equal(foePP['Night Shade'],pp-2);
  assert.equal(enemyStatus,'WEAK');
  reply();
  assert.equal(s.skills[1].power,48);
  hitMove(3,76);reply();
  hitMove(2,41);
  assert.equal(enemyStatus,'POISON');
  foeMax=1200;foeHP=1000;
  reply();
  assert.equal(p.hp,101,'Recover actual poison damage after the lethal reply');
  assert.equal(foeHP,900);
  hitMove(4,37);
  assert.equal(enemyStatus,'BURN');
  const trial=['Night Shade','ghost',500];
  const enemyPower=()=>combatPower('enemy',trial,{d:enemy.d,status:enemyStatus});
  assert.equal(enemyPower(),.8);
  foeHP=550;
  reply();
  assert.equal(p.hp,1,'Burn cannot trigger the roots');
  hitMove(5,71);reply();
  assert.equal(JSON.stringify([p.arts,p.pp,p.artTree]),original);
  advance(Wrath.limit);
  assert(!Wrath.current()&&Wrath.spent());
  assert.equal(enemyPower(),1,'No damage reduction after expiry');
  assert.equal(Wrath.skills[0].power,30);
  assert.equal(Wrath.skills[1].vamp,.65);
});

console.log('PASS Berserk tree: Core gating, 6 paths, 18 upgrades, prerequisites, points, refunds, save migration, conditional powers, life drain, status effects, expiry and PP isolation.');
