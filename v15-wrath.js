/* The Core has one charge per encounter, shared by the party.
   Temporary attacks never enter learned slots. */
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
  const fire=p=>p?.d?.id==='primordial-charizard';
  const eligible=p=>p?.d?.id===DEV_ID||fire(p);
  const title=p=>fire(p)?'Sin of Pride':'Sin of Wrath';
  const ready=p=>fire(p)?Flame.core:NightmareCastle.core;
  const loadout=p=>skills.map(k=>fire(p)?Flame.skill(p,k.i,true):tree.skill(p,k.i));

  // Six permanent paths alter only the temporary moves. Save stable node IDs on
  // the partner (packMon already carries custom fields), never the derived stats.
  const tree=(()=>{
    const paths=[
      ['fang',[
        ['Razor Edge','Raise Crimson Fang’s power from 30 to 35.',{add:5}],
        ['Bloodwell','After a damaging bite, also recover 8% of your maximum HP.',{heal:.08}],
        ['Veil Stitch','Land a bite at half HP or less to restore Primordial Veil before healing.',{veil:true}]
      ]],
      ['chain',[
        ['Leeching Links','Raise Vein Chain’s life drain from 65% to 80%.',{vamp:.8}],
        ['Mana Lock','Each damaging chain drains 2 PP from every enemy move.',{sap:2}],
        ['Stranglehold','Gain 15 power if the foe is already weakened.',{bonus:'weak',extra:15}]
      ]],
      ['briar',[
        ['Razorvine','Raise Briar Reign’s power from 36 to 41.',{add:5}],
        ['Night Nectar','Raise Briar Reign’s life drain from 55% to 75%.',{vamp:.75}],
        ['Thirsting Roots','While Berserk lasts, recover all HP the foe loses to your Briar Reign poison.',{siphon:true}]
      ]],
      ['eclipse',[
        ['Sun Eater','Raise Wrath Eclipse’s life drain from 35% to 50%.',{vamp:.5}],
        ['Deep Orbit','Raise Wrath Eclipse’s power from 54 to 60.',{add:6}],
        ['Syzygy','Gain 16 power against a foe with any status condition.',{bonus:'afflicted',extra:16}]
      ]],
      ['hex',[
        ['Kindling','Raise Ashen Hex’s power from 32 to 37.',{add:5}],
        ['Coalheart','Raise Ashen Hex’s life drain from 45% to 65%.',{vamp:.65}],
        ['Cinder Cloak','During Berserk, foes burned by Ashen Hex deal 20% less attack damage.',{cloak:true}]
      ]],
      ['rend',[
        ['Twin Teeth','Raise Hollow Rend’s power from 41 to 46.',{add:5}],
        ['Blood Mirror','Raise Hollow Rend’s life drain from 50% to 70%.',{vamp:.7}],
        ['Final Cut','Gain 25 power when the foe has half its HP or less.',{bonus:'execute',extra:25}]
      ]]
    ];
    const nodes=[],byId=new Map();
    paths.forEach(([prefix,upgrades],skill)=>{
      const {name,description,glyph}=skills[skill];
      [[name,description],...upgrades].forEach(([label,detail,rules],depth)=>{
        const id=prefix+'-'+depth,parents=depth?[prefix+'-'+(depth-1)]:[];
        const node={id,index:nodes.length,name:label,description:detail,skill,depth,glyph,parents,free:depth===0,rules};
        nodes.push(node);
        byId.set(id,node);
      });
    });
    const available=p=>!fire(p)&&eligible(p)&&NightmareCastle.core;
    const budget=p=>available(p)?Math.min(18,3+Math.max(0,Math.floor(p.level||5)-5)):0;
    function sync(p){
      if(!available(p))return [];
      const data=p.wrathTree;
      const saved=data?.version===1&&Array.isArray(data.nodes)?data.nodes:[];
      const owned=new Set(saved),valid=[],limit=budget(p);
      // Parent-first traversal also restores unordered saves and ignores
      // duplicates, unknown IDs, missing prerequisites and overspending.
      for(const n of nodes){
        if(valid.length>=limit)break;
        if(n.free||!owned.has(n.id))continue;
        if(n.depth===1||valid.includes(n.parents[0]))valid.push(n.id);
      }
      if(data?.nodes!==saved||valid.length!==saved.length||valid.some((id,i)=>id!==saved[i])){
        p.wrathTree={version:1,nodes:valid};
      }
      return p.wrathTree.nodes;
    }
    const points=p=>budget(p)-sync(p).length;
    const knows=(p,n)=>available(p)&&(n.free||sync(p).includes(n.id));
    const connected=(p,n)=>available(p)&&(n.free||knows(p,byId.get(n.parents[0])));
    const canLearn=(p,n)=>byId.get(n.id)===n&&connected(p,n)&&!knows(p,n)&&points(p)>0;
    const canRefund=(p,n)=>byId.get(n.id)===n&&!n.free&&knows(p,n)&&
      (n.depth===3||!knows(p,nodes[n.index+1]));
    function learn(p,n){
      if(state!=='world'||!canLearn(p,n))return false;
      p.wrathTree.nodes.push(n.id);
      return true;
    }
    function refund(p,n){
      if(state!=='world'||!canRefund(p,n))return false;
      p.wrathTree.nodes=p.wrathTree.nodes.filter(id=>id!==n.id);
      return true;
    }
    function skill(p,i){
      const base=skills[i];
      if(!base)return;
      const owned=sync(p),rules={};
      for(const n of nodes){
        if(n.skill===i&&owned.includes(n.id))Object.assign(rules,n.rules);
      }
      if(!Object.keys(rules).length)return base;
      const bonus=current()?.p===p&&(
        (rules.bonus==='weak'&&enemyStatus==='WEAK')||
        (rules.bonus==='afflicted'&&!!enemyStatus)||
        (rules.bonus==='execute'&&foeHP*2<=foeMax)
      );
      const power=base.power+(rules.add||0)+(bonus?rules.extra:0);
      const vamp=rules.vamp??base.vamp;
      const effects=[
        ['Drain 100%.',rules.heal&&'Heal 8% max HP.',rules.veil&&'Restore Veil at half HP or less.'],
        ['Weaken.',rules.sap&&'Drain 2 PP per move.',rules.bonus&&'+15 power vs. weakened foes.'],
        ['Poison.',rules.siphon&&'Recover the poison damage as HP.'],
        [rules.bonus?'+16 power vs. afflicted foes.':'Collapse a black sun.'],
        ['Burn.',rules.cloak&&'Burned foes deal 20% less attack damage.'],
        [rules.bonus?'+25 power vs. foes at half HP or less.':'Cross two shadow blades.']
      ];
      const description=(i?'Drain '+Math.round(vamp*100)+'%. ':'')+effects[i].filter(Boolean).join(' ');
      return {...base,power,vamp,rules,description,move:[base.name,'primordial',power]};
    }
    return {nodes,byId,available,budget,points,sync,knows,connected,canLearn,learn,canRefund,refund,skill};
  })();
  let session=null,spentEncounter=null,themeEncounter=null,theme=null,themeEnabled=true,themeNeedsGesture=false;
  const themeSources={pride:'audio/flame core.mp3',guardian:'audio/flame keeper.mp3',berserk:'audio/void-core.mp3',keyMaster:'audio/prim-dark.mp3'};
  const themeTracks=new Map();
  function musicActive(){return state==='battle'&&themeEncounter===seq;}
  function playTheme(){
    if(!musicActive()||!themeEnabled||!theme)return;
    themeNeedsGesture=false;
    const token=themeEncounter,playing=theme;
    try {
      Promise.resolve(theme.play()).catch(error=>{
        if(musicActive()&&themeEncounter===token&&theme===playing&&themeEnabled&&error?.name==='NotAllowedError')themeNeedsGesture=true;
      });
    } catch(error){themeNeedsGesture=error?.name==='NotAllowedError';}
  }
  function stopTheme(){
    themeEncounter=null;themeNeedsGesture=false;
    if(theme){theme.pause();theme.currentTime=0;theme=null;}
  }
  function startTheme(kind){
    if(typeof Audio!=='function')return;
    stopTheme();
    if(!themeTracks.has(kind)){
      const audio=new Audio(themeSources[kind]);
      audio.preload='auto';audio.loop=true;audio.volume=.65;
      themeTracks.set(kind,audio);
    }
    theme=themeTracks.get(kind);
    themeEncounter=seq;theme.currentTime=0;
    playTheme();
  }
  function syncMusic(){
    if(themeEncounter!==null&&!musicActive())stopTheme();
  }
  function toggleTheme(){
    if(!musicActive())return false;
    themeEnabled=!themeEnabled;
    if(themeEnabled)playTheme();
    else{themeNeedsGesture=false;theme.pause();}
    alert('Battle music '+(themeEnabled?'on':'off'));
    return true;
  }
  const retryTheme=()=>{if(themeNeedsGesture)playTheme();};
  window.addEventListener('pointerdown',retryTheme,true);
  window.addEventListener('keydown',retryTheme,true);
  window.addEventListener('pagehide',stopTheme);
  const current=()=>session && session.seq===seq && state==='battle' && session.p===team[active] ? session : null;
  const basePower=combatPower;
  combatPower=function(from,m,p){
    const scale=basePower(from,m,p);
    return from==='enemy'&&enemyStatus==='BURN'&&current()?.curse?.cloak?scale*.8:scale;
  };
  function spent() {
    return state==='battle' && spentEncounter===seq;
  }
  function consume() {
    if(state!=='battle'||!ready(team[active])||spent())return false;
    spentEncounter=seq;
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
    if(fire(session?.p)){
      stopTheme();
      if(enemy.d===Flame.boss)startTheme('guardian');
    }
    session=null;
    menu='root';
    msg='Berserk subsides. Your usual moves return.';
  }
  function resume(){
    const s=current();
    if(!s || s.frenzy || busy) return;
    if(s.left<=0){expire();return;}
    // Freeze the displayed power and its conditions through the damage tick.
    s.skills=loadout(s.p);
    s.until=performance.now()+s.left;
    menu='moves';
    msg=title(s.p)+'  /  Choose a Berserk skill.';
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
    const s=session={p,seq,start:performance.now(),frenzy:true,left:limit,until:0,hits:0,healed:0};
    s.skills=loadout(p);
    p.status='';p.hp=1;
    busy=true;menu='moves';keys.clear();
    fx={from:'player',type:'primordial',move:title(p),start:s.start,dur:surgeMs};
    msg=title(p)+'  /  Control lost!';
    startTheme(fire(p)?'pride':'berserk');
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
        msg=title(p)+'  /  '+s.hits+' hits  /  Vamp +'+s.healed+' HP';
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
      const skill=from==='player' && s.skills.find(k=>k.name===move?.[0]);
      if(skill && before>foeHP){
        const damage=before-foeHP,rule=skill.rules||{};
        const veil=rule.veil&&p.hp*2<=p.max;
        if(veil)p.shield=false;
        const heal=drain(p,damage,skill.vamp)+(rule.heal?drain(p,p.max,rule.heal):0);
        if(foeHP>0 && skill.status){
          enemyStatus=skill.status;
          s.curse=rule;
        }
        if(foeHP>0&&rule.sap){
          for(const name of Object.keys(foePP))foePP[name]=Math.max(0,foePP[name]-rule.sap);
        }
        if(fx) fx.healed=heal;
        msg=skill.name+'  /  '+damage+' DMG  /  Vamp +'+heal+' HP'+(veil?'  /  Veil restored':'');
      } else if(from==='enemy'&&before>foeHP&&enemyStatus==='POISON'&&s.curse?.siphon){
        const heal=drain(p,before-foeHP,1);
        msg='Thirsting Roots  /  Poison +'+heal+' HP';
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
    s.left=left;s.until=0;
    chime(i);
    strike('player',s.skills[i].move,enemyTurn);
    return true;
  }
  function aura(t){
    const s=current();
    if(!s) return;
    if(fire(s.p))return Flame.aura(t);
    if(quiet()) vshade('#460925',.5);
    else WrathFX.aura(Math.max(0,t-s.start));
  }
  function effect(f) {
    const s=current();
    if(!s || fx?.from!=='player') return false;
    if(fire(s.p))return false;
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
  finish=function(...args){session=null;stopTheme();return baseFinish(...args);};
  const baseBegin=begin;
  begin=function(...args){
    session=null;stopTheme();
    const result=baseBegin(...args);
    if(state==='battle'&&enemy?.trainer&&enemy.d.id==='key-master')startTheme('keyMaster');
    if(state==='battle'&&enemy?.trainer&&enemy.d.id==='fire-guardian')startTheme('guardian');
    return result;
  };
  const resetButton=document.querySelector('#reset'),baseReset=resetButton.onclick;
  resetButton.onclick=function(...args){
    const before=seq,result=baseReset.apply(this,args);
    if(seq!==before){session=null;stopTheme();}
    return result;
  };
  return {current,resolve,resume,choose,aura,effect,eligible,spent,skills,tree,quiet,surgeMs,limit,musicActive,syncMusic,toggleTheme};
})();
