// Six-slot regression tests with real save/load and a virtual battle clock.
'use strict';
const boot=require('./test-v15.js');

boot()(function(){
  const starter=start(null,0);
  function check(p){
    const names=p.d.moves.map(m=>m[0]);
    assert.equal(names.length,6);
    assert.equal(new Set(names).size,6,p.d.name+' has duplicate moves');
    for(const name of names){
      assert(moveSpecs[name] && movePP[name],name+' has no cast or cost');
      assert(p.pp[name]>=0 && p.pp[name]<=movePP[name],name+' has invalid PP');
    }
  }
  check(starter);
  // A four-move checkpoint gains only the missing PP entries. No wild monster
  // or trainer AI should receive the player's two extra choices.
  for(const d of dex){
    const wildMoves=JSON.stringify(d.moves);
    assert.equal(d.moves.length,4);
    const pp=Object.fromEntries(d.moves.map(([name],i)=>[name,i]));
    const p=unpackMon({id:d.id,hp:33,level:8,pp});
    assert.equal(p.hp,33);
    check(p);
    d.moves.forEach(([name],i)=>assert.equal(p.pp[name],i));
    const [fifth,sixth]=p.d.moves.slice(4).map(m=>m[0]);
    assert.equal(p.pp[fifth],movePP[fifth]);
    assert.equal(p.pp[sixth],movePP[sixth]);
    p.pp[fifth]=0; p.pp[sixth]=1;
    const [level,learned]=learnSet[d.id];
    while(p.level<level) experience(p,p.level*12-p.xp);
    check(p);
    assert.equal(p.d.moves[3][0],learned[0]);
    assert.equal(p.d.moves[3][2],learned[2]);
    assert.equal(JSON.stringify(d.moves),wildMoves);
    const copy=unpackMon(JSON.parse(JSON.stringify(packMon(p))));
    check(copy);
    assert.equal(copy.pp[fifth],0);
    assert.equal(copy.pp[sixth],1);
    assert.equal(JSON.stringify(copy.d.moves),JSON.stringify(p.d.moves));
    restoreMon(copy);
    for(const [name] of copy.d.moves)assert.equal(copy.pp[name],movePP[name]);
    storage.push(p);
  }
  thunderStones=1;
  evolveLead();
  assert.equal(starter.d.id,'raichu');
  check(starter);
  assert(saveGame());
  reset();
  assert(continueNamedAdventure('Ari'));
  assert.equal(storage.length,6);
  check(team[0]);
  storage.forEach(check);
  begin(dex[0]);advance(1050);
  assert.equal(enemy.d.moves.length,4);
  assert.equal(Object.keys(foePP).length,4);
});

boot()(function(){
  const A=NoxArts;
  const initial=start(null,'dev');
  assert.equal(A.slotCount,6);
  assert.equal(A.skills.filter(s=>s.free).length,11);
  assert.equal(A.budget({level:23}),39);
  assert.equal(initial.arts.join(),'Ember Fang,Ashen Pulse,Shadow Step,Cinder Ward,Dream Needle,Dusk Crescent');
  // Load an old tree where one of the promoted starters was equipped, both
  // had been paid for and its child also had a saved purchase.
  const old=JSON.parse(localStorage.getItem(identitySlot()));
  const prior=old.team[0];
  prior.artTree={version:1,nodes:['nightmare-0','darkness-1','nightmare-1']};
  prior.arts=['Dream Needle','Ashen Pulse','Hollow Yawn','Cinder Ward'];
  prior.pp={'Dream Needle':0,'Ashen Pulse':1,'Hollow Yawn':2,'Cinder Ward':3,'Dusk Crescent':4};
  prior.hp=45;
  localStorage.setItem(identitySlot(),JSON.stringify(old));
  reset();
  assert(continueNamedAdventure(DEV_TRIGGER));
  const p=team[0];
  assert.equal(p.hp,45);
  assert.equal(p.arts.slice(0,4).join(),prior.arts.join());
  assert.equal(p.arts.length,6);
  assert.equal(new Set(p.arts).size,6);
  assert.equal(p.artTree.nodes.join(),'nightmare-1');
  assert.equal(A.points(p),2);
  for(const [name,left] of Object.entries(prior.pp))assert.equal(p.pp[name],left);
  assert(A.equip(p,A.byName.get('Dream Needle'),5));
  assert(A.equip(p,A.byName.get('Hollow Yawn'),4));
  assert.equal(p.arts[4],'Hollow Yawn');
  assert.equal(p.arts[5],'Dream Needle');
  assert.equal(p.pp['Dream Needle'],0);
  const loadout=p.arts.join();
  assert(saveGame());
  reset();assert(continueNamedAdventure(DEV_TRIGGER));
  const partner=team[0];
  assert.equal(partner.arts.join(),loadout);
  assert.equal(partner.pp['Dream Needle'],0);
  for(const level of [15,25]){
    while(partner.level<level)experience(partner,partner.level*12-partner.xp);
    assert(awakenPrimordial(partner));
    overworld(now()+4100);
    assert.equal(partner.arts.join(),loadout);
    assert.equal(partner.d.moves.map(m=>m[0]).join(),loadout);
  }
  assert.equal(partner.formStage,2);
  duel();
  menu='moves';
  partner.pp['Dream Needle']=0;
  select(5);
  assert(!busy && !fx && msg.includes('No PP'));
  select(4);
  assert.equal(fx.move,'Hollow Yawn');
  advance(Math.round(fx.dur*.64));
  assert.equal(enemyStatus,'SLEEP');
  assert.equal(partner.pp['Hollow Yawn'],movePP['Hollow Yawn']-1);
});

console.log('PASS v1.6: six distinct attacks per species, wild roster isolation, legacy PP and point migration, storage, slot swaps and both Primordial evolutions.');
