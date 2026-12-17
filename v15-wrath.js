/* Sin of Wrath belongs to one adventure, irrespective of the number of
   eligible partners in the party. Temporary attacks never enter learned slots. */
const Wrath = (() => {
  const surgeMs=1500, limit=12000;
  const skills=[
    ['Crimson Fang',30,'fang','pounce',1500,1,'Recover all damage dealt as HP.'],
    ['Vein Chain',33,'chains','sweep',1750,.65,'Drain 65% as HP and weaken the foe.','WEAK'],
    ['Briar Reign',36,'thorn','charge',1850,.55,'Drain 55% as HP and poison the foe.','POISON'],
    ['Wrath Eclipse',54,'eclipse','charge',2110,.35,'Consume a black sun. Drain 35% as HP.'],
    ['Ashen Hex',32,'flame','charge',1690,.45,'Ignite a ring of embers. Drain 45% as HP and burn the foe.','BURN'],
    ['Hollow Rend',41,'dark','sweep',1610,.5,'Cross two shadow blades. Drain 50% as HP.']
  ].map(([name,power,glyph,motion,ms,vamp,description,status],i)=>{
    moveType[name]='Dark';
    moveSpecs[name]=[motion==='charge'?'cast':'dash',ms,'#ff3854'];
    attackMotion[name]=motion;
    return {name,power,glyph,vamp,description,status,i,move:[name,'primordial',power]};
  });
  attackMotion['Sin of Wrath']='sweep';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const quiet=()=>!!reduced?.matches||!cinematicVfx;
  const eligible=p=>p?.d?.id===DEV_ID;
  let session=null;
  const current=()=>session && session.seq===seq && state==='battle' && session.p===team[active] ? session : null;
  const ledger=()=>identitySlot()+'-spent-void';
  function spent() {
    if(NightmareCastle.spent) return true;
    try {return !!NightmareCastle.runId && localStorage.getItem(ledger())===NightmareCastle.runId;}
    catch {return false;}
  }
  // The adventure serializer only runs outside combat. Patch the matching
  // checkpoint immediately so quitting during the first blow cannot rearm it.
  function consume() {
    if(!NightmareCastle.core || spent() || !NightmareCastle.spend()) return false;
    try {localStorage.setItem(ledger(),NightmareCastle.runId);} catch {}
    try {
      const d=JSON.parse(localStorage.getItem(identitySlot())||'null');
      if(d?.extra?.nightmare?.runId===NightmareCastle.runId){
        d.extra.nightmare.spent=true;
        localStorage.setItem(identitySlot(),JSON.stringify(d));
      }
    } catch {} // session and next adventure save retain the spent flag
    return true;
  }
  function chime(i){
    if(!enhancedSfx) return;
    try{
      const a=audio12();
      if(!a) return;
      const t=a.currentTime;
      tone12(a,t,.22,168+13*i,43,.069,'triangle');
      noise12(a,t,.14,.035,2400-130*i,430);
      tone12(a,t+.05,.19,310+i*48,128,.024,'sine');
    } catch {}
  }
  function expire() {
    session=null;
    menu='root';
    msg='The wrath subsides. Your usual moves return.';
  }
  function resume(){
    const s=current();
    if(!s || s.frenzy || busy) return;
    if(s.left<=0 || s.rounds===0){expire();return;}
    s.until=performance.now()+s.left;
    menu='moves';
    msg='Sin of Wrath  /  Choose a Berserk skill.';
    const deadline=s.until;
    later(()=>{
      if(current()===s && !busy && s.until===deadline) expire();
    },Math.ceil(s.left));
  }
  function drain(p,damage,factor){
    if(!damage) return 0;
    const heal=Math.min(p.max-p.hp,Math.max(1,Math.round(damage*factor)));
    p.hp+=heal;
    return heal;
  }
  function awaken(p) {
    const s=session={p,seq,start:performance.now(),frenzy:true,rounds:3,left:limit,until:0,hits:0,healed:0};
    p.status='';p.hp=1;
    busy=true;menu='moves';keys.clear();
    fx={from:'player',type:'primordial',move:'Sin of Wrath',start:s.start,dur:surgeMs};
    msg='Sin of Wrath  /  Control lost!';
    for(let i=0;i<6;i++){
      later(()=>{
        if(s!==current() || !s.frenzy) return;
        s.hits=i+1; chime(i);
        // Six separate strikes, capped against the target's remaining HP.
        if(foeHP<=0) return;
        const ward=enemy.d.id==='mimikyu'&&!foeShield;
        if(ward) foeShield=true;
        const hit=ward?0:Math.min(foeHP,Math.max(1,Math.round(foeMax*(.022+.004*(i%3)))));
        foeHP-=hit;
        s.healed+=drain(p,hit,1);
        msg='Sin of Wrath  /  '+s.hits+' hits  /  Vamp +'+s.healed+' HP';
      },120+i*240);
    }
    later(()=>{
      if(s!==current()) return;
      fx=null;s.frenzy=false;
      if(foeHP<=0) {finish(enemy.d.name+' fainted! You won!',true);return;}
      busy=false;resume();
    },surgeMs);
  }
  // Called at the actual damage tick, including self-inflicted damage. A true
  // return transfers control from the pending strike to the automatic flurry.
  function resolve(from,move,before) {
    const p=team[active],s=current();
    if(s) {
      p.hp=Math.max(1,p.hp);
      p.status='';
      const skill=from==='player' && skills.find(k=>k.name===move?.[0]);
      if(skill && before>foeHP){
        const damage=before-foeHP;
        const heal=drain(p,damage,skill.vamp);
        if(foeHP>0 && skill.status) enemyStatus=skill.status;
        if(fx) fx.healed=heal;
        msg=skill.name+'  /  '+damage+' DMG  /  Vamp +'+heal+' HP';
      } else if(from==='enemy' && p.hp===1) msg='Immortal  /  The Core holds at 1 HP.';
      return false;
    }
    if(!eligible(p) || p.hp>0 || !consume()) return false;
    awaken(p);
    return true;
  }
  function choose(i) {
    const s=current();
    if(!s || s.frenzy || busy || !skills[i]) return false;
    const left=s.until-performance.now();
    if(left<=0){expire();return false;}
    s.left=left;s.until=0;s.rounds--;
    chime(i);
    strike('player',skills[i].move,enemyTurn);
    return true;
  }
  function aura(t){
    const s=current();
    if(!s) return;
    if(quiet()) vshade('#460925',.5);
    else WrathFX.aura(Math.max(0,t-s.start));
  }
  function effect(f) {
    const s=current();
    if(!s || fx?.from!=='player') return false;
    const skill=skills.find(k=>k.name===fx.move);
    if(!s.frenzy && !skill) return false;
    g.save(); g.beginPath();g.rect(0,0,480,235);g.clip();
    if(quiet()) {
      voval(132,151,45,12,'#ff4762',2);
      vstar(352,68,17,'#ffc2d1');
    } else if(s.frenzy) WrathFX.surge(clamp(f));
    else WrathFX.cast(skill.i,clamp(f),fx.healed||0);
    g.restore();
    return true;
  }
  const baseSelect=select;
  select=function(i){if(current()){choose(i);return;}baseSelect(i);};
  const baseFinish=finish;
  finish=function(...args){session=null;return baseFinish(...args);};
  const baseBegin=begin;
  begin=function(...args){session=null;return baseBegin(...args);};
  return {current,resolve,resume,choose,aura,effect,eligible,spent,skills,quiet,surgeMs,limit};
})();
