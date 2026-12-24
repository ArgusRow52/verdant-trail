// Sin of Wrath integration tests. Real combat scripts, isolated saves, virtual time.
'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+\.js)"/g), m=>m[1]);
const last=files.indexOf('v14-stage.js');
assert(last>0, 'Missing base battle scripts');
const scripts=[...files.slice(0,last+1),'v15-castle.js','v15-wrath-fx.js','v15-wrath.js'];
const saved=new Map(), noop=()=>{};
let frames=0;

function boot(withUI=false,extra=[]){
  let time=3000;
  const timers=[],elements=new Map(),depths=[],wheelKeys=[],tracks=[];
  class AudioMock{
    constructor(src){this.src=src;this.paused=true;this.currentTime=0;this.plays=0;tracks.push(this);}
    play(){this.paused=false;this.plays++;}
    pause(){this.paused=true;}
  }
  function advance(ms){
    const end=time+ms;
    assert(ms>=0);
    for(let i=0;timers.length;i++){
      timers.sort((a,b)=>a.at-b.at);
      if(timers[0].at>end) break;
      assert(i<200,'Timer loop');
      const evt=timers.shift();
      time=evt.at;
      evt.fn();
    }
    time=end;
  }
  function element(){
    const stack=[];
    depths.push(stack);
    function finite(...args){
      for(const a of args) if(typeof a==='number')assert(Number.isFinite(a));
    }
    const gradient=(...args)=>{finite(...args);return {addColorStop:finite};};
    const ctx=new Proxy({
      globalAlpha:1, createLinearGradient:gradient,createRadialGradient:gradient,
      save(){stack.push(this.globalAlpha);},
      restore(){assert(stack.length);this.globalAlpha=stack.pop();},
      ellipse(x,y,rx,ry,...rest){assert(rx>=0 && ry>=0);finite(x,y,rx,ry,...rest);}
    },{
      get:(o,k)=>o[k]??finite,
      set(o,k,v){finite(v);if(k==='globalAlpha')assert(v>=0 && v<=1);o[k]=v;return true;}
    });
    const parts=new Map();
    let markup='',wheelButtons=[];
    return {
      click(){this.onclick?.()},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},getContext:()=>ctx,addEventListener:noop,focus:noop,dataset:{},width:480,height:320,
      append:noop,insertBefore:noop,setAttribute:noop,children:[],style:{setProperty:noop},
      classList:{toggle:noop},
      querySelector(selector){if(selector==="canvas"&&!markup.includes("<canvas"))return null;
        const match=selector.match(/^button\[data-i="(\d+)"\]$/);
        if(match)return wheelButtons[+match[1]];
        if(!parts.has(selector))parts.set(selector,element());
        return parts.get(selector);
      },
      querySelectorAll(){return wheelButtons;},
      get innerHTML(){return markup;},
      set innerHTML(html){
        markup=html;if(html.includes("--accent:"))this.children=Array.from(html.matchAll(/--accent:/g),element);
        wheelButtons=Array.from(html.matchAll(/<button data-i="(\d+)" class="v-mark" aria-label="([^"]+)"/g),
          ([,i,label])=>({dataset:{i},label,tagName:'BUTTON',focus:noop,classList:{toggle:noop}}));
      }
    };
  }
  const env=vm.createContext({
    document:{body:element(),
      querySelector(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},
      createElement:element
    },
    window:{addEventListener(type,fn,capture){if(type==='keydown'&&capture)wheelKeys.push(fn);}},Image:class{},requestAnimationFrame:noop,
    localStorage:{getItem:id=>saved.get(id)||null,setItem:(id,v)=>saved.set(id,v)},
    performance:{now:()=>time},setTimeout:(fn,ms)=>timers.push({at:time+ms,fn}),
    setInterval:noop,clearInterval:noop,Math:Object.assign(Object.create(Math),{random:()=>.5}),
    key(key){
      wheelKeys.forEach(fn=>fn({key,altKey:false,ctrlKey:false,metaKey:false,repeat:false,
        stopImmediatePropagation:noop,preventDefault:noop}));
    },
    Audio:AudioMock,tracks,assert,advance,balanced(){assert(depths.every(d=>!d.length),'Canvas stack leak');frames++;}
  });
  const run=(src,filename='wrath scenario')=>vm.runInContext(src,env,{filename});
  const uiScripts=['v14-glyphs.js','v15-items.js','v15-field.js'];
  scripts.concat(withUI?uiScripts:[],extra).forEach(file=>run(read(file),file));
  run('('+fixtures.toString()+')()');
  return fn=>run('('+fn.toString()+')()');
}

// Tests exercise normal turn resolution and advance to precise callback times.
function fixtures(){
  const reset=()=>document.querySelector('#reset').onclick();
  const now=()=>performance.now();
  const sample=()=>{frame(now());balanced();};
  const start=(id,starter=2)=>{
    reset();
    assert(!NightmareCastle.core && !Wrath.spent() && !Wrath.current());
    if(starter==='dev'){
      assert(submitTrainerName(DEV_TRIGGER));assert(submitPokemonName('Nox'));
    }else{assert(submitTrainerName('Ari'));choose(starter);}
    dialogue=null;
    if(id)unpackProgress({nightmare:{key:true,core:true,runId:id}});
    assert(saveGame());
    return team[active];
  };
  const duel=(hp=400)=>{
    const dummy={id:'trial',type:'Electric',name:'Opponent',hp,
      color:'#555',moves:[['Night Shade','ghost',500]]};
    begin(dummy);
    advance(1050);
    assert(!busy);
    const p=team[active];
    p.hp=1;p.shield=true; // First-hit guard has already been consumed.
    return p;
  };
  const hit=()=>{
    enemyTurn();
    const delay=Math.round(fx.dur*.64);
    advance(delay-1);
    assert.equal(Wrath.current(),null,'Triggered before lethal impact');
    advance(1);
  };
  const frenzy=()=>{
    const p=team[active], s=Wrath.current();
    assert(s?.frenzy && busy && p.hp===1);
    assert.equal(fx.move,'Sin of Wrath');
    assert.equal(s.start,now());
    assert.equal(fx.dur,1500);
    assert.equal(s.hits,0);
    assert.equal(p.status,'');
    assert(Wrath.spent());
  };
  Object.assign(globalThis,{reset,now,sample,start,duel,hit,frenzy});
}

if(require.main!==module){module.exports=boot;return;}

const first=boot();
first(function(){
  // Ordinary knockouts still switch to the next ally without the Core.
  start(null);
  team.push(ensureMon({d:dex[0],hp:70}));
  const partner=duel();
  hit();
  assert.equal(partner.hp,0);
  assert(!Wrath.current() && !Wrath.spent());
  advance(2000);
  assert.equal(active,1);
  // Owning the Core cannot make unrelated partners immortal.
  start('ineligible',0);duel();hit();
  assert.equal(team[active].hp,0);
  assert(!Wrath.spent() && !Wrath.current());

  // Regular Mimikyu keeps Disguise but never spends the Core or sees Berserk moves.
  const regular=start('regular-core');
  duel();regular.shield=false;enemyTurn();advance(2400);
  assert(regular.shield && regular.hp===1 && !Wrath.spent());
  hit();
  assert.equal(regular.hp,0,'Regular Mimikyu must faint from a lethal hit');
  assert(!Wrath.eligible(regular) && !Wrath.current() && !Wrath.choose(0));
  assert(NightmareCastle.core && !Wrath.spent());

  // In the same party, an ordinary Mimikyu must not spend Primordial Mimikyu's use.
  const p=start('primordial-checkpoint','dev');
  team.push(ensureMon({d:dex.find(d=>d.id==='mimikyu'),hp:70}));
  active=1;duel();hit();advance(2400);
  assert.equal(team[1].hp,0);
  assert.equal(active,0);
  assert(!Wrath.current() && !Wrath.spent());
  // A charge is marked spent in this battle, without mutating the save.
  duel();
  p.shield=false;
  enemyTurn();advance(2400);
  assert(p.shield && p.hp===1 && !Wrath.spent(),'Disguise used the Core');
  hit();frenzy();
  const checkpoint=JSON.parse(localStorage.getItem(identitySlot()));
  assert(!("spent" in checkpoint.extra.nightmare));
  assert.equal(checkpoint.extra.nightmare.runId,'primordial-checkpoint');
  assert.equal(checkpoint.team[0].hp,p.max,'Mid-battle state leaked into save');
  advance(120);
  assert.equal(Wrath.current().hits,1);
  checkpoint.extra.nightmare.spent=true;
  localStorage.setItem(identitySlot(),JSON.stringify(checkpoint));
  localStorage.setItem(identitySlot()+"-spent-void",checkpoint.extra.nightmare.runId);
});

// A fresh VM is equivalent to closing the tab mid-frenzy.
const test=boot();
test(function(){
  assert(continueNamedAdventure(DEV_TRIGGER));
  assert(NightmareCastle.core && !Wrath.spent() && !Wrath.current());
  const devSlot=identitySlot();
  // Old adventure-wide flags and the ledger must not block the first new battle.
  assert(JSON.parse(localStorage.getItem(devSlot)).extra.nightmare.spent);
  assert.equal(localStorage.getItem(devSlot+"-spent-void"),NightmareCastle.runId);
  assert(saveGame());
  const old=localStorage.getItem(devSlot);
  assert(!("spent" in JSON.parse(old).extra.nightmare));
  duel();hit();frenzy();
  // The regular save slot remains independent, even with the same old run ID.
  const p=start('primordial-checkpoint');
  assert.equal(p.d.id,'mimikyu');
  assert(!Wrath.spent());
  duel();hit();
  assert(!Wrath.current() && !Wrath.spent());
  assert.equal(localStorage.getItem(devSlot),old);
  reset();
  advance(20000);
  assert.equal(state,'choose');
  assert(!team.length && !Wrath.current() && !NightmareCastle.core);
  assert(continueNamedAdventure(DEV_TRIGGER));
  assert(!Wrath.spent() && NightmareCastle.core && team[0].d.id===DEV_ID);
});

test(function(){
  for(const status of ['BURN','POISON','CONF']){
    const p=start('status-'+status,'dev');
    duel();p.status=status;
    // Confusion uses two random rolls: remain confused, then hit oneself.
    if(status==='CONF')Math.random=()=>.31;
    select(0);select(0);
    if(status!=='CONF')advance(Math.round(fx.dur*.64));
    Math.random=()=>.5;
    frenzy();
    advance(1500);
    assert(!busy && menu==='moves' && !Wrath.current().frenzy);
  }
  // Starting another encounter invalidates every timer from the previous one.
  start('cancel','dev');duel();hit();advance(131);
  duel();
  const hp=foeHP;
  advance(16000);
  assert(!Wrath.current() && !busy && menu==='root');
  assert.equal(foeHP,hp);
  assert.equal(team[active].hp,1);
});

test(function(){
  const p=start('normal-frenzy','dev');
  duel();hit();frenzy();
  const s=Wrath.current(), pp=JSON.stringify(p.pp), health=foeHP;
  let prior=health;
  for(let i=0;i<6;i++){
    advance((i?240:120)-1);
    assert.equal(s.hits,i);
    assert.equal(foeHP,prior);
    select(2); // Input and the interrupted enemy callback cannot reclaim control.
    assert.equal(fx.move,'Sin of Wrath');
    advance(1);sample();
    assert.equal(s.hits,i+1);
    assert(foeHP<prior);
    assert.equal(p.hp,Math.min(p.max,1+health-foeHP));
    prior=foeHP;
  }
  advance(179);
  assert(s.frenzy && busy && now()-s.start===1499);
  advance(1);
  assert(!s.frenzy && !busy && menu==='moves' && !fx);
  assert.equal(s.until-now(),12000);
  assert.equal(JSON.stringify(p.pp),pp);
  assert.equal(s.healed,p.hp-1);
  // Inaction must return control to the normal menu and restore vulnerability.
  advance(11999);assert.equal(Wrath.current(),s);
  advance(1);
  assert(!Wrath.current() && !busy && menu==='root');
  hit();
  assert(p.hp===0 && !Wrath.current(),'Rearmed in the same battle');
});

test(function(){
  assert.equal(Wrath.skills.length,6);
  assert.equal(Wrath.skills[4].name,"Ashen Hex");
  assert.equal(Wrath.skills[5].name,"Hollow Rend");
  for(const [run,picks] of [[0,[0,1,2,0]],[1,[3,5,4,5,4]]]){
    const p=start('spells-'+run,'dev');
    const baseline=JSON.stringify([p.pp,p.arts,p.d.moves]);
    if(run){p.formStage=2;ensureMon(p);assert(p.formStage===2 && Wrath.eligible(p));}
    duel(1000);hit();frenzy();advance(1500);
    const s=Wrath.current();
    for(const [j,i] of picks.entries()){
      const skill=Wrath.skills[i];
      const prior=foeHP;
      advance(390);
      p.hp=1;
      select(i);
      assert.equal(fx.move,skill.name);
      assert(s.until===0 && busy);
      const ms=fx.dur, impact=Math.round(ms*.64);
      advance(impact);sample();
      const heal=Math.round((prior-foeHP)*[1,.65,.55,.35,.45,.5][i]);
      assert.equal(p.hp,Math.min(1+heal,p.max));
      assert.equal(fx.healed,p.hp-1);
      if(i===1)assert.equal(enemyStatus,'WEAK');
      if(i===2)assert.equal(enemyStatus,'POISON');
      if(i===4)assert.equal(enemyStatus,'BURN');
      advance(ms-impact+430);
      assert.equal(fx.from,'enemy');
      const duration=fx.dur;
      advance(duration+430);
      assert.equal(p.hp,1,'Temporary immortality missed a lethal counterattack');
      assert(!busy && !fx);
      assert.equal(s.until-now(),12000-(j+1)*390,'Cast time used up selection time');
      assert.equal(Wrath.current(),s,'Berserk ended before the full timer');
      assert.equal(JSON.stringify([p.pp,p.arts,p.d.moves]),baseline);
    }
    advance(12000-picks.length*390);
    assert(!Wrath.current() && menu==='root');
    assert(Wrath.spent());
  }
});

test(function(){
  // A strike chosen before the deadline must still drain, survive the reply,
  // and leave exactly the unspent selection time after both animations end.
  const p=start('deadline','dev');
  duel();hit();advance(1500+11990);
  assert(!Wrath.choose(6));
  assert(Wrath.choose(3));
  assert(!Wrath.choose(1),'Back-to-back input started a second attack');
  advance(fx.dur+430);
  assert.equal(fx.from,'enemy');
  advance(fx.dur+430);
  assert.equal(p.hp,1);
  assert.equal(Wrath.current().until-now(),10);
  advance(10);
  assert(!Wrath.current() && menu==='root');

  // Each battle has one charge even if storage access is disabled.
  start('offline','dev');
  const {getItem,setItem}=localStorage;
  localStorage.getItem=localStorage.setItem=()=>{throw Error('storage disabled');};
  try{
    duel();hit();frenzy();advance(13500);
    assert(!Wrath.current() && Wrath.spent());
    hit();assert(!Wrath.current() && team[active].hp===0);
    duel();assert(!Wrath.spent());hit();frenzy();
  }finally{Object.assign(localStorage,{getItem,setItem});}
});

test(function(){
  // A lethal flurry ends the battle once, clears all temporary skills and
  // drains only the one point of actual damage left on the target.
  const p=start('overkill','dev');
  duel();foeHP=1;
  hit();frenzy();advance(1499);
  assert.equal(p.hp,2);
  assert.equal(foeHP,0);
  advance(1);
  assert(!Wrath.current() && busy && wins===1);
  advance(1000);
  assert.equal(state,'world');
  assert(saveGame());
  assert(!("spent" in JSON.parse(localStorage.getItem(identitySlot())).extra.nightmare));
  duel();assert(!Wrath.spent());hit();frenzy();
  // Draw complete choreography in both cinematic and quiet mode.
  start('visuals','dev');duel();hit();
  for(const on of [true,false]){
    cinematicVfx=on;
    for(let i=0;i<=60;i++){
      Wrath.aura(now()+25*i);Wrath.effect(i/60);balanced();
    }
  }
  for(let idx=0;idx<Wrath.skills.length;idx++)for(let i=0;i<=60;i++){
    WrathFX.cast(idx,i/60,i>=39?24:0);
    balanced();
  }
});

test(function(){
  const existing=tracks[0],plays=existing.plays;
  start('music-cycle','dev');duel();
  assert(!Wrath.musicActive() && existing.paused);
  hit();frenzy();
  const track=tracks[0];
  assert.equal(track.src,'audio/void-core.mp3');
  assert(track.loop&&!track.paused&&Wrath.musicActive());
  assert.equal(track.plays,plays+1);
  advance(13500);
  assert(!Wrath.current()&&!track.paused&&Wrath.musicActive(),'Track stopped when Berserk expired');
  track.currentTime=14;
  toggleMusic();assert(track.paused&&track.currentTime===14);
  toggleMusic();assert(!track.paused&&track.currentTime===14);
  finish('Won!',true);
  assert(!Wrath.musicActive()&&track.paused&&track.currentTime===0);
  advance(1000);duel();hit();frenzy();
  assert(!track.paused&&track.currentTime===0);
  reset();assert(track.paused&&!Wrath.musicActive());
});

boot()(function(){
  start('key-master-theme','dev');
  const master={id:'key-master',type:'Dark',name:'Key Master',hp:500,
    color:'#555',moves:[['Night Shade','ghost',500]]};
  begin({...master,id:'void-sentry'},true);
  assert(!Wrath.musicActive()&&tracks.length===0);
  begin(master,true);
  const bossTrack=tracks[0];
  assert.equal(bossTrack.src,'audio/prim-dark.mp3');
  assert(bossTrack.loop&&!bossTrack.paused&&Wrath.musicActive());
  bossTrack.currentTime=9;
  toggleMusic();assert(bossTrack.paused&&bossTrack.currentTime===9);
  toggleMusic();assert(!bossTrack.paused&&bossTrack.currentTime===9);
  advance(1050);const p=team[active];p.hp=1;p.shield=true;
  hit();frenzy();
  assert(bossTrack.paused&&bossTrack.currentTime===0,'Boss theme continued under Berserk');
  const wrathTrack=tracks[1];
  assert.equal(wrathTrack.src,'audio/void-core.mp3');
  assert(!wrathTrack.paused&&Wrath.musicActive());
  advance(13500);
  assert(!Wrath.current()&&!wrathTrack.paused&&bossTrack.paused);
  finish('Boss defeated!',true);
  assert(wrathTrack.paused&&bossTrack.paused&&!Wrath.musicActive());
  advance(1000);begin(master,true);
  assert(!bossTrack.paused&&bossTrack.currentTime===0&&tracks.length===2);
  finish('Battle ended without Berserk.',false);
  assert(bossTrack.paused&&!Wrath.musicActive());
});

boot(true)(function(){
  const marks=()=>document.querySelector('#v-wheel').querySelectorAll('[data-i]');
  const rage=id=>{
    start(id,'dev');duel();hit();advance(1500);
    FieldUI.sync(now());
    assert.equal(marks().length,6);
    assert(marks()[4].label.includes('Ashen Hex'));
    assert(marks()[5].label.includes('Hollow Rend'));
  };
  rage('ui-key');
  key('7');assert(!fx && menu==='moves');
  key('5');assert.equal(fx.move,'Ashen Hex');
  rage('ui-click');
  marks()[5].onclick();assert.equal(fx.move,'Hollow Rend');
  rage('ui-wrap');
  key('ArrowLeft');key('Enter');assert.equal(fx.move,'Hollow Rend');
  for(const starter of [0,1,2,3,'dev']){
    for(const slot of [4,5]){
      start('ui-normal',starter);
      const p=duel();
      menu='moves';FieldUI.sync(now());
      assert.equal(marks().length,6);
      p.d.moves.forEach((m,i)=>assert(marks()[i].label.includes(m[0])));
      key('7');assert(!fx && menu==='moves');
      const name=p.d.moves[slot][0], pp=p.pp[name];
      if(slot===4)key('5');
      else marks()[5].onclick();
      assert.equal(fx.move,name);
      assert.equal(p.pp[name],pp-1);
    }
  }
});
console.log('PASS v1.5: Primordial-only Wrath, regular Mimikyu exclusion, both Primordial forms, status KOs, timed flurry, drain, 6 skills, wheel click and keyboard, Key Master music handoff and cleanup, full 12-second selection and expiry, per-battle recharge, legacy save migration and isolation and '+frames+' balanced effect frames.');
