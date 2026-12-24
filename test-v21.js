'use strict';
const boot=require('./test-v15.js');
boot(true,['v16-domain.js','v17-flame.js','v19-flame-stage.js','v20-pride.js','v21-flame-domain.js'])(function(){
  assert(submitTrainerName('Red-Ber-Serker-Ronin')&&submitPokemonName('Pyre'));
  dialogue=null;
  const canvas=document.createElement('canvas'),screen=g,p=team[0],field=document.querySelector('#field-ui');
  const original=JSON.stringify([p,seq,state,fx]);
  key('p');key('d');key('Escape');key('e');key('d');key('Escape');key('Escape');
  assert.equal(overlay,null);
  for(const name of ['Zenith Inferno','Crownfall']){
    assert.equal(moveSpecs[name][1],FlameDomain.duration(name));
    for(let depth=0;depth<=(name==='Crownfall'?3:0);depth++){
      for(let i=0;i<=100;i++){
        FlameStage.preview(canvas,name,i/100,depth);
        balanced();assert.equal(g,screen);
      }
    }
  }
  assert.equal(JSON.stringify([p,seq,state,fx]),original);
  unpackProgress({flame:{key:true,core:true}});
  for(let i=1;i<=3;i++)assert(PrideTree.change(p,5,i));
  function check(name,quiet){
    const pending=fx,before=foeHP,ms=quiet?1100:FlameDomain.duration(name),damageAt=Math.round(ms*.64);
    assert.equal(pending.move,name);assert.equal(pending.dur,ms);
    for(let j=0;j<100;j++){
      battle(pending.start+ms*j/100);balanced();assert.equal(g,screen);
      assert.equal(field.style.visibility==='hidden',!quiet);
    }
    advance(damageAt-1);assert.equal(foeHP,before);
    advance(1);const result=foeHP;assert(result<before);
    if(name==='Zenith Inferno')assert.equal(enemyStatus,'BURN');
    else assert(pending.healed>0);
    advance(ms-damageAt);sample();assert.notEqual(field.style.visibility,'hidden');
    advance(430);assert.equal(foeHP,result);assert.notEqual(fx,pending);
  }
  for(const quiet of [false,true]){
    cinematicVfx=!quiet;duel(2000);p.hp=p.max;
    let calls=0;strike('player',signatureMove(p),()=>calls++);check('Zenith Inferno',quiet);assert.equal(calls,1);
    duel(2000);hit();advance(1500);p.hp=1;
    assert(Wrath.choose(5));const remaining=Wrath.current().left;
    check('Crownfall',quiet);assert.equal(Wrath.current().left,remaining);
    assert.equal(moveSpecs.Crownfall[1],5120);assert.equal(moveSpecs['Zenith Inferno'][1],5800);
    finish('Done',false);advance(1400);
  }
  cinematicVfx=true;
  duel(2000);strike('player',signatureMove(p),()=>{});sample();
  reset();FieldUI.sync(now());assert.notEqual(field.style.visibility,'hidden');
});
console.log('PASS both Flame domains, 505 preview frames, battle camera, exact impact, burn, Vamp, timer, reduced motion, interruption.');
