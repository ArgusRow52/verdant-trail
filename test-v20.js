'use strict';
const boot=require('./test-v15.js');
const play=()=>boot(true,['v16-domain.js','v17-flame.js','v19-flame-stage.js','v20-pride.js']);
play()(function(){
  assert(submitTrainerName('Red-Ber-Serker-Ronin')&&submitPokemonName('Sol'));
  dialogue=null;
  const p=team[0],T=PrideTree;
  assert(!T.available(p)&&!T.change(p,0,1));assert.equal(T.points(p),0);
  const film=document.createElement('canvas'),prev=JSON.stringify(p),screen=g;
  assert.equal(FlameStage.berserk.size,6);
  key('p');key('e');
  for(let i=0;i<6;i++){
    key(String(i+1));
    const {name}=T.skill(p,i);
    for(let j=0;j<=3;j++){
      for(let t=0;t<=60;t++){
        FlameStage.preview(film,name,t/60,j);balanced();assert.equal(g,screen);
      }
      key('ArrowRight');
    }
  }
  key('e');key('Escape');
  assert.equal(JSON.stringify(p),prev);
  unpackProgress({flame:{key:true,core:true}});
  assert(T.available(p));assert(!Wrath.tree.available(p));assert.equal(T.points(p),3);
  const normal=JSON.stringify([p.flameRanks,p.flameSlots,p.pp]);
  assert(!T.change(p,0,2));
  key('p');key('e');key('ArrowRight');key('z');key('Escape');
  assert.equal(T.ranks(p)[0],1);
  assert(T.change(p,0,2));assert(T.change(p,0,3));assert(!T.change(p,1,1));
  assert(!T.change(p,0,1,true));assert(T.change(p,0,3,true));assert(T.change(p,2,1));
  assert.equal(JSON.stringify([p.flameRanks,p.flameSlots,p.pp]),normal);
  assert(saveGame());
});
play()(function(){
  assert(continueNamedAdventure('Red-Ber-Serker-Ronin'));
  const T=PrideTree,p=team[0];
  assert.deepEqual(T.ranks(p),[2,0,1,0,0,0]);assert.equal(T.points(p),0);
  p.level=20;ensureMon(p);assert.equal(T.points(p),15);
  for(let i=0;i<6;i++)for(let j=T.ranks(p)[i]+1;j<=3;j++)assert(T.change(p,i,j));
  assert.equal(T.points(p),0);
  const normal=JSON.stringify([p.flameRanks,p.flameSlots,p.pp]);
  for(let i=0;i<6;i++){
    duel(1800);hit();advance(1500);
    const s=Wrath.current();assert(s&&!s.frenzy);assert(!T.change(p,i,3,true));
    p.hp=1;foeHP=800;enemyStatus=i===1?'WEAK':'BURN';Wrath.resume();
    const k=s.skills[i];assert.equal(k.rank,3);
    assert.equal(k.power,[95,97,102,120,69,102][i]);
    const before=foeHP,pp=foePP['Night Shade'];
    assert(Wrath.choose(i));
    assert.equal(fx.dur,FlameStage.berserk.get(k.name).ms);
    const impact=Math.round(fx.dur*.64);advance(impact-1);sample();
    assert.equal(foeHP,before);advance(1);sample();assert(foeHP<before);
    assert(p.hp>1);
    assert.equal(foePP['Night Shade'],pp-(k.rules.sap||0));
    if(i===2)assert.equal(combatPower('enemy',['Slash','normal',12],{d:enemy.d}),.8);
    advance(fx.dur-impact+420);assert.equal(s.left,12000);
    finish('Test',false);advance(1200);
  }
  assert.equal(JSON.stringify([p.flameRanks,p.flameSlots,p.pp]),normal);
  reset();assert(submitTrainerName(DEV_TRIGGER)&&submitPokemonName('Nox'));
  unpackProgress({flame:{key:true,core:true},nightmare:{key:true,core:true}});
  assert(!T.available(team[0]));assert(Wrath.tree.available(team[0]));
});
console.log('PASS Sin of Pride: Core gating, 24 previews, upgrades, refunds, save/load, six combat impacts, decision timer and Wrath isolation.');
