'use strict';
const boot=require('./test-v15.js');
boot(true,['v16-domain.js','v17-flame.js','v19-flame-stage.js'])(function(){
  assert(submitTrainerName('Red-Ber-Serker-Ronin')&&submitPokemonName('Cinder'));
  dialogue=null;
  const p=team[0],film=document.createElement('canvas'),screen=g;
  assert.equal(FlameStage.cues.size,56);
  assert.equal(new Set([...FlameStage.cues.values()].map(c=>c.draw.toString())).size,56);
  const root=document.createElement('dialog');
  const classes=new Set();
  for(const el of [root,root.querySelector('.ft-film')]){
    el.classList={toggle:(n,b)=>b?classes.add(n):classes.delete(n),contains:n=>classes.has(n)};
  }
  root.showModal();
  const btn=s=>root.querySelector('.ft-'+s);
  const before=JSON.stringify([team,seq,state,foeHP,fx]);
  for(const {name} of Flame.book.values()){
    const cue=FlameStage.cues.get(name);
    assert.equal(moveSpecs[name][1],cue.ms);
    FlameStage.mount(root,name);
    btn('play').click();assert.equal(btn('play').textContent,'Play');
    btn('seek').value='640';btn('seek').oninput();
    btn('expand').click();assert(classes.has('ft-viewing'));
    btn('expand').click();assert(!classes.has('ft-viewing'));
    btn('replay').click();assert.equal(btn('seek').value,'0');
    for(let j=0;j<=50;j++){
      FlameStage.preview(film,name,j/50);
      assert.equal(g,screen);balanced();
    }
  }
  FlameStage.stop();
  key('p');for(let i=1;i<=6;i++)key(String(i));key('Escape');
  assert.equal(JSON.stringify([team,seq,state,foeHP,fx]),before);
  p.level=25;
  const dummy={id:'dummy',name:'Training',hp:2000,type:'Normal',color:'#fff',moves:[['Slash','normal',5]]};
  for(const a of Flame.additions){
    assert(Flame.equip(p,a.name,0));
    begin(dummy,true);advance(1050);
    const hp=foeHP,pp=p.pp[a.name],ms=FlameStage.cues.get(a.name).ms;
    let done=0;strike('player',p.d.moves[0],()=>done++);
    assert.equal(fx.dur,ms);
    const hit=Math.round(ms*.64);
    advance(hit-1);sample();assert.equal(foeHP,hp);
    advance(1);sample();assert(foeHP<hp);
    const result=foeHP;
    advance(ms-hit+430);assert.equal(done,1);
    assert.equal(foeHP,result);assert.equal(p.pp[a.name],pp-1);
    finish('Done',false);advance(1200);
  }
  cinematicVfx=false;begin(dummy,true);advance(1050);
  strike('player',p.d.moves[0],()=>{});
  assert.equal(fx.dur,1100);advance(600);sample();
  assert.equal(moveSpecs['I Alone Reign'][1],3620);
});
console.log('PASS 56 preview timelines, controls, tree input, state isolation, all 50 combat impacts and reduced motion.');
