/* Verdant Trail 1.8 — Primordial Flame */
const Flame=(()=>{
  const id='primordial-charizard', trigger='Red-Ber-Serker-Ronin', trainer='Red-Samur';
  const type='Primordial Flame', color='#ff8943', gold='#ffcf75';
  const paths=[
    ['Magma Fang',29,'Sun Devourer',49,'fang','Recover 30% of damage as HP.'],
    ['Wing Gale',32,'Ash Typhoon',51,'sweep','Weaken the foe.','WEAK'],
    ['Flame Breath',34,'Wildfire',53,'flame','Burn the foe.','BURN'],
    ['Dragon Claw',41,'Rift Talon',66,'fight','A heavy claw strike.'],
    ['Molten Scales',26,'Rebirth',45,'thorn','Clear your status and heal 15% of max HP.'],
    ['Solar Rupture',38,'Crownfall',60,'eclipse','Deal 40% more damage to a burned foe.']
  ];
  const details={}, moves=new Set();
  function register(name,power,element=type,dash=false){
    moves.add(name);moveType[name]=element;movePP[name]=power>36?8:15;
    moveSpecs[name]=[dash?'dash':'cast',dash?1250:1610,color];
    attackMotion[name]=dash?'pounce':'charge';
    return [name,'fire',power];
  }
  paths.forEach(([name,p,berserk,b,g,desc],i)=>{
    register(name,p,type,i===0||i===3);register(berserk,b,type,i===0||i===3);
    details[name]=desc;
  });
  // Names persist in the six normal slots. The Fire Core keeps its own loadout.
  const branches=['Royal Fangs','Tempest Wings','First Flame','Tyrant Talons','Deathless Scales','Solar Crown'];
  const book=new Map(), additions=[];
  paths.forEach(([name,power,, ,glyph,description],branch)=>{
    book.set(name,{name,power,branch,glyph,description,level:5});
  });
  function addSkill(branch,level,name,power,description,rules){
    if(book.has(name)||moveSpecs[name]||moveType[name])throw Error('Duplicate art '+name);
    register(name,power,type,branch===0||branch===3);
    movePP[name]=level>=20?4:level>=14?6:level>=9?9:12;
    const entry={branch,level,name,power,description,rules,glyph:paths[branch][4]};
    details[name]=description;book.set(name,entry);additions.push(entry);
  }
  addSkill(0,5,'Cinder Tithe',24,'Drain 20% of damage. Gain 2 Pride.',{drain:.2,gain:2});
  addSkill(0,7,'Feast of Ash',30,'Drain 60% against a burned foe.',{when:'burn',drain:.6});
  addSkill(0,9,'Crown Biter',33,'At full enemy HP, hit 35% harder and strip 2 PP per move.',{when:'opening',boost:1.35,sap:2});
  addSkill(0,11,'Gilded Maw',26,'Spend 2 Pride to drain 100% of damage.',{cost:2,drain:1});
  addSkill(0,13,'Vassal Breaker',36,'Against a weakened foe, drain 45% and burn it.',{when:'weak',drain:.45,status:'BURN'});
  addSkill(0,16,'Furnace Hunger',32,'Below half HP, hit 40% harder and drain 50%.',{when:'low',boost:1.4,drain:.5});
  addSkill(0,19,'Usurper’s Due',39,'Spend 3 Pride to drain 60% and strip 4 PP per move.',{cost:3,drain:.6,sap:4});
  addSkill(0,22,'Eater of Thrones',48,'On a knockout, heal 35% of max HP and clear ailments.',{when:'ko',heal:.35,clean:true});

  addSkill(1,5,'Banner of Sparks',25,'Gain 2 Pride and block 20% of the next hit.',{gain:2,guard:.2});
  addSkill(1,7,'Sirocco Edict',28,'Burn a weakened foe and strip 2 PP per move.',{when:'weak',status:'BURN',sap:2});
  addSkill(1,9,'Imperial Downdraft',32,'Spend 2 Pride to force a flinch.',{cost:2,status:'FLINCH'});
  addSkill(1,11,'Heaven’s Rebuff',34,'While afflicted, cleanse yourself and weaken the foe.',{when:'ill',clean:true,status:'WEAK'});
  addSkill(1,13,'Red Horizon Dive',40,'Strike 30% harder if you have more HP by percentage.',{when:'ahead',boost:1.3});
  addSkill(1,16,'Storm of Banners',30,'Spend 3 Pride to weaken and block 60% of the next hit.',{cost:3,status:'WEAK',guard:.6});
  addSkill(1,19,'Wingbeat of Exile',36,'Against a burning foe, force a flinch and strip 3 PP per move.',{when:'burn',status:'FLINCH',sap:3});
  addSkill(1,22,'Sky Without Rivals',45,'At full HP, gain 3 Pride and block half the next hit.',{when:'perfect',gain:3,guard:.5});

  addSkill(2,5,'First Spark',22,'Gain 2 Pride and ignite the foe.',{gain:2,status:'BURN'});
  addSkill(2,7,'Ashen Oath',32,'If afflicted, transfer your suffering as fire and cleanse yourself.',{when:'ill',status:'BURN',clean:true});
  addSkill(2,9,'Kindling Tax',30,'Strip 1 PP per move and burn the foe.',{sap:1,status:'BURN'});
  addSkill(2,11,'Pyre of Witnesses',36,'Spend 2 Pride to burn and heal 18% of max HP.',{cost:2,status:'BURN',heal:.18});
  addSkill(2,13,'Ember Cascade',34,'A burning foe takes 50% more damage and loses 2 PP per move.',{when:'burn',boost:1.5,sap:2});
  addSkill(2,16,'Cauterizing Roar',30,'Burn the foe and restore 1 PP to each other equipped skill.',{status:'BURN',refill:1});
  addSkill(2,19,'Worldforge',42,'Spend 3 Pride to hit 45% harder and ignite the foe.',{cost:3,boost:1.45,status:'BURN'});
  addSkill(2,22,'Before the Dawn',46,'At full enemy HP, burn the foe and restore 2 PP to other skills.',{when:'opening',status:'BURN',refill:2});

  addSkill(3,5,'Duelist’s Salute',31,'Gain 3 Pride if the foe is at full HP.',{when:'opening',gain:3});
  addSkill(3,7,'Throne Splitter',35,'Hit a weakened foe 45% harder.',{when:'weak',boost:1.45});
  addSkill(3,9,'Ruby Riposte',34,'If behind by HP percentage, hit 30% harder and gain 2 Pride.',{when:'behind',boost:1.3,gain:2});
  addSkill(3,11,'Brand of Defiance',38,'When afflicted, hit 35% harder and gain 3 Pride.',{when:'ill',boost:1.35,gain:3});
  addSkill(3,13,'Kneel or Burn',32,'Spend 2 Pride to weaken and deal 50% extra damage.',{cost:2,status:'WEAK',boost:1.5});
  addSkill(3,16,'Scarlet Guillotine',40,'Deal 60% more damage against a foe below half HP.',{when:'finish',boost:1.6});
  addSkill(3,19,'Talon of Contempt',43,'With no ailments, strip 3 PP per move and weaken the foe.',{when:'clean',sap:3,status:'WEAK'});
  addSkill(3,22,'Dragon’s Ultimatum',51,'Spend 4 Pride to double the strike’s damage.',{cost:4,boost:2});

  addSkill(4,5,'Brass Mantle',24,'Block 40% of the next hit.',{guard:.4});
  addSkill(4,7,'Unbowed',27,'Clear ailments and gain 2 Pride.',{clean:true,gain:2});
  addSkill(4,9,'Smoldering Aegis',29,'Burn the foe and block 30% of the next hit.',{status:'BURN',guard:.3});
  addSkill(4,11,'Crown of Basalt',31,'Spend 2 Pride to block 75% of the next hit.',{cost:2,guard:.75});
  addSkill(4,13,'Royal Reserves',25,'Below half HP, heal 22% of max HP and gain 3 Pride.',{when:'low',heal:.22,gain:3});
  addSkill(4,16,'Oath of Obsidian',33,'Against an afflicted foe, cleanse yourself and block half the next hit.',{when:'marked',clean:true,guard:.5});
  addSkill(4,19,'Sovereign Renewal',31,'Spend 3 Pride to cleanse, heal 30% and restore 2 PP to other skills.',{cost:3,heal:.3,clean:true,refill:2});
  addSkill(4,22,'The Last Rampart',36,'Below half HP, spend 3 Pride to block the next hit and weaken.',{cost:3,when:'low',guard:1,status:'WEAK'});

  addSkill(5,5,'Golden Proclamation',26,'Gain 2 Pride and weaken the foe.',{gain:2,status:'WEAK'});
  addSkill(5,7,'Haughty Glare',32,'If ahead by HP percentage, sap 2 PP per move and gain 2 Pride.',{when:'ahead',sap:2,gain:2});
  addSkill(5,9,'Noon Without Shade',35,'Strike 40% harder at full HP.',{when:'perfect',boost:1.4});
  addSkill(5,11,'Sun King’s Levy',33,'Spend 2 Pride to strip 4 PP per move and refill other skills by 1.',{cost:2,sap:4,refill:1});
  addSkill(5,13,'Coronal Verdict',38,'Against an afflicted foe, hit 25% harder and gain 3 Pride.',{when:'marked',boost:1.25,gain:3});
  addSkill(5,16,'Dawn of Dominion',41,'On a knockout, restore 3 PP to other skills and heal 15%.',{when:'ko',refill:3,heal:.15});
  addSkill(5,19,'Lionheart Zenith',42,'At maximum Pride, hit 40% harder and block 40% of the next hit.',{when:'max',boost:1.4,guard:.4});
  addSkill(5,22,'The Sun Kneels',47,'Spend 4 Pride to force a flinch and deal 60% extra damage.',{cost:4,status:'FLINCH',boost:1.6});
  addSkill(2,25,'Origin of All Fire',54,'Spend 5 Pride for double damage, burn and 50% drain.',{cost:5,boost:2,status:'BURN',drain:.5});
  addSkill(5,25,'I Alone Reign',58,'Spend 5 Pride for 75% extra damage, a cleanse and total guard.',{cost:5,boost:1.75,clean:true,guard:1});

  // Temporary effects belong to a single combatant and encounter.
  const combat=new WeakMap();
  function meter(p){
    if(combat.get(p)?.seq!==seq)combat.set(p,{seq,pride:0,guard:0});
    return combat.get(p);
  }
  function applies(rule,p,hp){
    if(!rule||meter(p).pride<(rule.cost||0))return false;
    switch(rule.when){
      case 'burn':return enemyStatus==='BURN';
      case 'weak':return enemyStatus==='WEAK';
      case 'marked':return !!enemyStatus;
      case 'ill':return !!p.status;
      case 'clean':return !p.status;
      case 'perfect':return p.hp===p.max;
      case 'low':return p.hp*2<p.max;
      case 'finish':return hp*2<foeMax;
      case 'opening':return hp===foeMax;
      case 'ahead':return p.hp*foeMax>hp*p.max;
      case 'behind':return p.hp*foeMax<hp*p.max;
      case 'ko':return foeHP===0;
      case 'max':return meter(p).pride===5;
      default:return true;
    }
  }
  function applyArt(p,name,damage,before){
    const rule=book.get(name)?.rules;
    const s=meter(p);
    const r=applies(rule,p,before)?rule:{};
    s.pride=Math.min(5,s.pride+(r.cost?-r.cost:r.gain||1));
    if(r.clean)p.status='';
    if(r.guard)s.guard=Math.max(s.guard,r.guard);
    if(r.status&&foeHP>0)enemyStatus=r.status;
    if(r.sap)for(const k of Object.keys(foePP))foePP[k]=Math.max(0,foePP[k]-r.sap);
    if(r.refill)for(const [k] of p.d.moves)if(k!==name)p.pp[k]=Math.min(movePP[k],p.pp[k]+r.refill);
    if(r.heal||r.drain)p.hp=Math.min(p.max,p.hp+Math.round((r.heal||0)*p.max+(r.drain||0)*Math.min(before,damage)));
  }
  function syncSlots(p){
    const names=paths.map(row=>row[0]),used=new Set();
    const slots=names.map((_,i)=>{
      const n=p.flameSlots?.[i];
      if(used.has(n)||!(book.get(n)?.level<=p.level))return null;
      used.add(n);return n;
    });
    p.flameSlots=slots.map(n=>{
      if(n)return n;
      const fallback=names.find(k=>!used.has(k));used.add(fallback);return fallback;
    });
  }
  function equip(p,name,i){
    if(!isDragon(p)||state!=='world'||!Number.isInteger(i)||i<0||i>5||!(book.get(name)?.level<=p.level))return false;
    const prev=p.flameSlots.indexOf(name);
    if(prev>=0)p.flameSlots[prev]=p.flameSlots[i];
    p.flameSlots[i]=name;ensureMon(p);return true;
  }
  const signature=register('Zenith Inferno',72);
  const boss={id:'fire-guardian',name:'Fire Guardian',type:'Fire',hp:198,color,
    moves:[register('Emberfang',29,'Steel',true),register('Furnace Wave',27,'Fire'),register('Cinder Slash',25,'Fire',true)]};
  types[type]={Grass:2,Steel:2,Fairy:1.5,Water:.5};
  abilities[id]='Primordial Flame · Sin of Pride';
  colors.fire=color;colors[type]=color;
  const dragon={id,name:'Charizard',type,title:'Primordial Flame · Sin of Pride',hp:152,color,
    moves:paths.map(([n,p])=>[n,'fire',p])};
  let enabled=false,key=false,core=false,fight=null;
  const isDragon=p=>p?.d?.id===id;
  const partner=()=>team.find(isDragon);
  const budget=p=>Math.min(24,3+2*Math.max(0,p.level-5));
  function ranks(p){
    let left=budget(p);
    p.flameRanks=paths.map((_,i)=>{
      const n=Math.min(left,4,Math.max(0,p.flameRanks?.[i]|0));
      left-=n;return n;
    });
    return p.flameRanks;
  }
  function skill(p,i,rage=false){
    if(!rage){
      const a=book.get(p.flameSlots?.[i]||paths[i][0]);
      return normal(p,a);
    }
    if(typeof PrideTree!=='undefined')return PrideTree.skill(p,i);
    const [,,name,boost,glyph,desc,status]=paths[i];
    const rank=p.flameRanks?.[i]||0;
    const value=boost+rank*6;
    return {name,power:value,glyph,description:desc,status,i,vamp:i===0?.8:.4,move:[name,'fire',value]};
  }
  function normal(p,a){
    const power=a.power+4*(p.flameRanks?.[a.branch]||0);
    return {...a,power,move:[a.name,'fire',power]};
  }
  const ensure=ensureMon;
  ensureMon=function(p){
    if(!isDragon(p))return ensure(p);
    p.level=p.level||5;ranks(p);syncSlots(p);
    p.d={...dragon,name:p.nickname||'Charizard',moves:paths.map((_,i)=>skill(p,i).move)};
    ensure(p);
    for(const [n] of p.d.moves)p.pp[n]??=movePP[n];
    return p;
  };
  const sig=signatureMove,power=combatPower,hit=onPrimordialHit;
  signatureMove=p=>isDragon(p)?signature:sig(p);
  combatPower=function(from,m,p){
    const base=power(from,m,p);
    if(from==='enemy'&&isDragon(team[active]))return base*(1-meter(team[active]).guard);
    if(!isDragon(p))return base;
    const rule=book.get(m[0])?.rules;
    if(enemyStatus==='BURN'&&[paths[5][0],paths[5][2]].includes(m[0]))return base*1.4;
    return rule?.boost&&applies(rule,p,foeHP)?base*rule.boost:base;
  };
  onPrimordialHit=function(from,m,p,target,damage,before){
    if(from==='enemy'&&isDragon(target)&&m[2]>0)meter(target).guard=0;
    if(!isDragon(p))return hit(from,m,p,target,damage);
    if(from!=='player'||damage<=0)return;
    if(book.has(m[0]))applyArt(p,m[0],damage,before??Math.min(foeMax,foeHP+damage));
    const i=paths.findIndex(row=>row[0]===m[0]||row[2]===m[0]);
    if(i===0&&!Wrath.current())p.hp=Math.min(p.max,p.hp+Math.round(.3*damage));
    if(i===4){p.status='';p.hp=Math.min(p.max,p.hp+Math.round(.15*p.max));}
    if(foeHP>0&&(i===1||i===2||m===signature))enemyStatus=i===1?'WEAK':'BURN';
  };

  // Only add the hidden species while this trainer slot is active.
  const baseSlot=identitySlot,baseTrainer=submitTrainerName,baseName=submitPokemonName,
    baseContinue=continueNamedAdventure,baseLoad=loadNamed,baseReserved=reservedName;
  const originalArt=introArt.src;
  reservedName=n=>baseReserved(n)||n.normalize('NFKC').toLowerCase()===trainer.toLowerCase();
  function mode(on){
    enabled=on;
    const index=dex.findIndex(d=>d.id===id);
    if(on){
      setDevMode(false);trainerName=trainer;
      if(index<0)dex.push(dragon);
    }else if(index>=0)dex.splice(index,1);
    introArt.src=on?'sprites/flame/dragon-front-0.png':originalArt;
    introArt.alt=on?'Primordial Charizard':'Primordial Mimikyu';
  }
  identitySlot=()=>enabled?saveKey+'-red-samur':baseSlot();
  submitTrainerName=function(raw){
    mode(normalizeName(raw)===trigger);
    if(!enabled)return baseTrainer(raw);
    showIdentity('pokemon');introTitle.textContent=dragon.title;
    introHint.textContent='Welcome, Red-Samur. Give Charizard a name.';
    introInput.value='Charizard';return true;
  };
  submitPokemonName=function(raw){
    if(!enabled)return baseName(raw);
    if(introPhase!=='pokemon'||state!=='choose')return false;
    hideIdentity();choose11(2);
    team=[ensureMon({d:dragon,nickname:normalizeName(raw)||'Charizard',level:5,hp:152,friendship:100})];
    active=0;restoreMon(team[0]);seenDex.delete('mimikyu');caughtDex.delete('mimikyu');recordDex();
    companion={x:player.x,y:player.y};
    showDialogue(['Welcome, Red-Samur. The Primordial Flame stirs.',
      'Press P to equip skills and upgrade your six branches.',
      'Earn the Verdant Badge in the village gym to the south.',
      'From the route, go east to the lake, then north twice.',
      'Defeat the Fire Guardian and unlock the Altar of Fire.']);
    return true;
  };
  loadNamed=function(){const ok=baseLoad();if(ok&&enabled)trainerName=trainer;return ok;};
  continueNamedAdventure=function(raw){
    mode(normalizeName(raw)===trigger);
    if(!enabled)return baseContinue(raw);
    if(loadNamed())return true;
    mode(false);trainerName='';return identityFail('No Red-Samur save found. Begin a new adventure.');
  };
  const pack=packProgress,unpack=unpackProgress,reset=document.querySelector('#reset'),newGame=reset.onclick;
  packProgress=()=>({...pack(),flame:{key,core}});
  unpackProgress=data=>{
    unpack(data);fight=null;key=data.flame?.key===true;core=key&&data.flame?.core===true;
  };
  reset.onclick=()=>{newGame();if(state==='choose'){mode(false);key=core=false;fight=null;}};

  const castle='firecastle';
  regions[castle]={name:'CASTLE OF FIRE',weather:'indoor',spawn:[14,15],species:[]};
  exits05.sanctuary.push({x:14,y:1,to:castle,spawn:[14,15],label:'Fire'});
  exits05[castle]=[{x:14,y:16,to:'sanctuary',spawn:[14,2],label:'Sanctuary'}];
  const area=areaMap,npcs=worldNPCs,go=travel,act=npcInteract,seen=markSeen,end=finish;
  areaMap=function(place){
    if(place!==castle)return area(place);
    return Array.from({length:MH},(_,y)=>Array.from({length:MW},(_,x)=>{
      const dx=Math.abs(x-14);
      if(y<3||y>16||dx>(y<7?4:y===7?0:y<13?7:2))return 'wall';
      return dx<=1?'runner':'basalt';
    }));
  };
  worldNPCs=()=>region!==castle?npcs():[
    {x:14,y:4,role:'firealtar',kind:'firealtar'},
    {x:19,y:10,role:'wellspring',kind:'wellspring'},
    ...key?[]:[{x:14,y:7,role:'keeper',kind:'keeper'}]];
  travel=function(place,spawn,silent=false){
    const ok=go(place,spawn,silent);
    if(ok&&!silent&&place===castle&&!core)showDialogue(key?'Use the Fire Key at the northern altar.':
      ['The Fire Guardian bars the bridge to the altar.','The blue flame to the east heals your team.','Stand beside the Guardian and press Z.']);
    return ok;
  };
  markSeen=d=>{if(d!==boss)seen(d);};
  npcInteract=function(n){
    if(region!==castle)return act(n);
    if(n.role==='wellspring'){team.forEach(restoreMon);return showDialogue('The blue flame restores HP and PP.');}
    if(n.role==='keeper'&&!key){
      keys.clear();begin(boss,true);fight=seq;return;
    }
    if(n.role==='firealtar'){
      if(!key)return showDialogue('The Guardian holds the Fire Key.');
      if(core)return showDialogue('The altar is empty. The Fire Core burns in your bag.');
      core=true;
      const lines=['The Fire Key turns. You take the Fire Core.',enabled?
        'Sin of Pride awakens on a fatal hit once per battle.':'Only Primordial Charizard can awaken Sin of Pride.'];
      if(enabled)lines.push('After six strikes, choose Berserk moves for 12 seconds.');
      if(!saveGame())lines.push('Storage unavailable. Try saving from the menu.');
      showDialogue(lines);
    }
  };
  finish=function(message,won){
    const victory=won&&fight===seq&&enemy?.d===boss&&foeHP<=0,token=seq;
    fight=null;
    end(victory?'Fire Guardian defeated! Fire Key acquired.':message,won);
    if(!victory)return;
    key=true;
    setTimeout(()=>{
      if(seq!==token+1||state!=='world'||region!==castle||core)return;
      const saved=saveGame();
      if(!overlay&&!dialogue)showDialogue(['You received the Fire Key.','Cross the bridge and press Z at the Altar of Fire.',
        ...saved?[]:['Storage unavailable. Save again from the menu.']]);
    },1010);
  };

  const image=name=>{const im=new Image();im.src='sprites/flame/'+name+'.png';return im;};
  const blade=image('blade'),art={};
  for(const name of ['dragon-front','dragon-back','guardian-front']){
    art[name]=Array.from({length:6},(_,i)=>image(name+'-'+i));
  }
  for(const v of ['front','back'])imgs[id+'-'+v]=art['dragon-'+v][0];
  const oldSprite=sprite,oldFx=drawFX;
  const quiet=()=>Wrath.quiet();
  function embers(t,n=42){
    for(let i=1;i<=n;i++){
      const y=236-(t*.045+i*83)%241;
      r((i*137+12*Math.sin(i+t/460))%480,y,1+i%2,2+i%3,i%3?'#f45a21':gold);
    }
  }
  function aura(t){
    g.save();g.fillStyle='#a22b0877';g.fillRect(0,0,480,236);
    if(!quiet())embers(t,80);
    g.restore();
  }
  sprite=function(d,v,x,y,size,flip=false,opacity=1){
    const guard=d===boss;
    if(!guard&&d.id!==id)return oldSprite(d,v,x,y,size,flip,opacity);
    if(size<=0)return;
    const t=quiet()?0:performance.now(),attacking=state==='battle'&&fx?.move&&fx.from===(guard?'enemy':'player');
    const f=attacking&&!quiet()?clamp((t-fx.start)/fx.dur):0;
    const cue=attacking&&!guard&&typeof FlameStage!=='undefined'&&FlameStage.lookup(fx.move);
    const offset=cue?FlameStage.pose(cue,f):[(guard?-1:1)*size*.12*Math.sin(Math.PI*f),0];
    const k=f>0&&f<.46?5:f>=.46&&f<.88?4:Math.floor(t/190)%4;
    const im=art[guard?'guardian-front':'dragon-'+v][k];
    if(!im?.complete||!im.naturalWidth)return oldSprite(d,v,x,y,size,flip,opacity);
    g.save();g.globalAlpha=opacity;
    g.translate(x+size/2+offset[0],y+size/2+offset[1]);
    g.scale((flip?-1:1)*size/288,size/288);
    if(size>42){g.shadowColor=Wrath.current()&&!guard?'#ffb32b':'#ff4c19';g.shadowBlur=Wrath.current()?14:5;}
    g.drawImage(im,-144,-144,288,288);
    if(guard&&blade.complete&&blade.naturalWidth){
      g.translate(-52,k===4?35:25);g.rotate(.59+2.5*Math.sin(4*f)*Math.sin(Math.PI*f));
      g.drawImage(blade,-114,-45,228,228);
    }
    g.restore();
  };
  drawFX=function(f,t){
    if(!fx||(!moves.has(fx.move)&&fx.move!=='Sin of Pride'))return oldFx(f,t);
    const playerCast=fx.from==='player',x=playerCast?352:126,y=playerCast?68:156;
    const rush=fx.move==='Sin of Pride',u=rush?(clamp(f)*6)%1:clamp(f),q=clamp(u/.64);
    g.save();
    if(quiet())ring(x,y,27,color,3);
    else{
      const branch=book.get(fx.move)?.branch;
      if(branch!==undefined)crest(branch,x,y,u);
      const big=!!Wrath.current()||fx.move===signature[0];
      if(moveSpecs[fx.move]?.[0]==='dash'||rush){
        for(let i=-1;i<=1;i++){
          const a=rush&&Math.floor(f*6)%2?-1:1;
          line([[x-40*a+i*10,y+34],[x+i*10,y-2],[x+34*a+i*10,y-45]],i?color:'#fff3b9',4,Math.sin(u*Math.PI));
        }
      }else for(let i=0;i<22;i++){
        const k=Math.max(0,q-i*.018),w=Math.sin(k*3.14);
        orb(478-x+(2*x-478)*k,224-y+(2*y-224)*k+w*(Math.cos(t/55+i)*12-19),
          (big?16:10)*(1-i/24),i%2?'#ff5814':gold,.7);
      }
      if(u>.54){const v=clamp((u-.54)/.46);ring(x,y,6+v*(big?95:53),gold,4,1-v);sparks(x,y,color,v,36,92);}
    }
    g.restore();
  };
  function crest(branch,x,y,u){
    const k=clamp((u-.27)/.7),alpha=Math.sin(Math.PI*k);
    if(alpha<=0)return;
    const cx=branch===4?126:x,cy=branch===4?156:y;
    g.save();g.translate(cx,cy);g.globalAlpha=alpha;
    for(let i=0;i<6;i++){
      const sign=i%2?1:-1,h=Math.floor(i/2);
      if(branch===0){
        const X=(h-1)*23,Y=sign*(20+Math.abs(k-.5)*56);
        line([[X-6,Y],[X,Y-sign*19],[X+6,Y]],gold,3);
      }else if(branch===1){
        g.rotate(Math.PI/3);line([[5,4],[25+k*14,10],[50,k*24]],i%2?gold:color,3);
      }else if(branch===2){
        const X=17*i-40;line([[X,32],[X+9,2],[X,12-k*(60+i%3*25)]],i%2?gold:color,5);
      }else if(branch===3){
        line([[-57,sign*(12+10*h)],[0,0],[57,-sign*(12+10*h)]],gold,1.5);
      }else if(branch===4){
        g.rotate(Math.PI/3);line([[-22,38],[0,29],[22,38],[0,49],[-22,38]],gold,3);
      }else{
        g.rotate(Math.PI/3);line([[-9,25],[0,30+k*34],[9,25]],gold,3);
      }
    }
    g.restore();
  }
  function torch(x,y,t,c=color){
    r(x-5,y,10,6,'#391f24');r(x-6,y,12,2,gold);
    orb(x,y-5,5+Math.sin(t/160+x)*.8,c);
    orb(x+Math.sin(t/125)*2,y-11,2.6,c);
  }
  function arch(x,y,w,h){
    g.save();g.translate(x,y);g.scale(w/40,h/90);
    for(const [inset,c] of [[0,'#100d1a'],[4,'#91503d'],[6,'#391b28'],[10,'#ef5920'],[13,'#ffb43b']]){
      g.beginPath();g.moveTo(-20+inset,90);g.lineTo(-20+inset,32);
      g.lineTo(0,2+inset*1.4);g.lineTo(20-inset,32);g.lineTo(20-inset,90);g.fillStyle=c;g.fill();
    }
    r(-1,26,2,64,'#4f1c22');r(-10,48,20,3,'#4f1c22');g.restore();
  }

  function arena(t){
    const sky=g.createLinearGradient(0,0,0,220);
    ['#100d1c','#64202a','#ff6a16','#331621'].forEach((c,i)=>sky.addColorStop(i/3,c));
    g.fillStyle=sky;g.fillRect(-30,-40,540,325);
    for(let i=0;i<10;i++)arch(i*56-12,-12,56,144);
    for(let i=0;i<27;i++)r(0,128+i*5,480,2,i%3?'#a53017':gold);
    for(const [x,y,w] of [[352,112,94],[124,215,120]]){
      ellipse(x,y+15,w,22,'#180f1d');ellipse(x,y,w,21,'#d16b38');
      ellipse(x,y,w-4,19,'#352336');ellipse(x,y,w-18,13,'#6e3b38');
    }
    if(!quiet())embers(t);
  }
  const oldTile=tile,oldPerson=person,weatherDraw=drawWeather;
  let clock=0;
  tile=function(x,y,k,t){
    if(region!==castle)return oldTile(x,y,k,t);
    if(x||y)return;
    clock=quiet()?0:t;
    r(0,0,480,288,'#160f1d');
    for(let j=0;j<18;j++)for(let i=0;i<30;i++){
      const X=i*16,Y=j*16,kind=map[j][i];
      if(kind==='wall'){
        if(j<4)continue;
        const hot=(Math.sin((i+2*j)*3+clock/870)+Math.cos(i-j*.3+clock/520))*.25+.5;
        r(X,Y,16,16,hot>.7?'#eb4d13':hot>.32?'#8f261a':'#491b21');
        r(X,Y+4,16,2,hot>.7?gold:'#bf3213');
        r(X+3,Y+9,9,1,'#ff7623');
      }else{
        r(X,Y,16,16,kind==='runner'?'#741e24':'#231a2a');
        r(X+1,Y+1,15,14,kind==='runner'?'#982929':(i+j)%2?'#433343':'#493844');
        if(kind==='runner'&&i!==14)r(X+(i===13?1:13),Y,2,16,gold);
      }
    }
    for(let i=0;i<15;i++)arch(i*32+8,-15,32,61);
    for(const x of [56,104,360,408]){
      r(x-11,43,22,238,'#1b1323');r(x-7,43,8,238,'#483147');
      for(const y of [44,103,193,267]){
        r(x-16,y,32,12,'#311c29');r(x-16,y,32,2,'#af6850');
        torch(x,y,clock);
      }
    }
    for(const y of [94,146,203,254])for(const x of [201,263])torch(x,y,clock);
    if(clock)embers(clock,32);
  };
  person=function(x,y,dir,step,kind){
    if(region!==castle||kind==='player')return oldPerson(x,y,dir,step,kind);
    const X=x*16+8,Y=y*16+8;
    if(kind==='keeper')return sprite(boss,'front',X-31,Y-47,62);
    if(kind==='wellspring')return torch(X,Y,clock,'#42eaff');
    if(kind==='firealtar'){
      ellipse(X,Y+4,25,7,'#180f1a');r(X-12,Y-8,24,14,'#422434');
      r(X-16,Y-10,32,4,gold);r(X-14,Y+3,28,3,color);
      if(!core){ring(X,Y-22,13,gold,1);orb(X,Y-22+Math.sin(clock/270)*2,8,'#ff5718');}
    }
  };
  drawWeather=function(t){
    if(region!==castle)weatherDraw(t);
    if(region==='sanctuary'){
      r(197,4,70,12,'#391722');text('↑ FIRE CASTLE',232,13,gold,9,'center');
      torch(216,31,t);torch(248,31,t);
    }
    if(region!==castle||dialogue||overlay||t<noticeUntil)return;
    const role=worldNPCs().find(near05)?.role;
    if(role){
      r(135,235,210,18,'#1f1020');
      text('Z   '+({keeper:'Challenge Fire Guardian',firealtar:core?'Inspect altar':'Claim Fire Core',wellspring:'Heal your team'})[role],240,248,gold,11,'center');
    }
  };

  const points=p=>budget(p)-p.flameRanks.reduce((a,b)=>a+b,0);
  function invest(p,i,delta){
    if(state!=='world'||!isDragon(p)||!paths[i]||Math.abs(delta)!==1)return false;
    const rank=p.flameRanks[i]+delta;
    if(rank<0||rank>4||(delta>0&&!points(p)))return false;
    p.flameRanks[i]=rank;ensureMon(p);return true;
  }
  const launch=document.querySelector('#open-arts'),originalOpen=launch.onclick,world=overworld;
  const rows=overlayRows,action=overlayAction;
  overlayRows=function(){
    const list=rows();
    if(overlay==='menu'&&partner())list.splice(-1,0,'Dragon skill tree');
    if(overlay==='quest')list.splice(-1,0,core?'Fire Core claimed':key?'Fire Key • Visit the altar':'Castle of Fire • North of the sanctuary');
    return list;
  };
  overlayAction=function(){
    if(overlay==='menu'&&overlayRows()[overlayIndex]==='Dragon skill tree')return openTree();
    action();
  };
  overworld=function(t){
    world(t);
    if(partner())launch.hidden=!!(dialogue||evolution||overlay);
  };
  launch.onclick=()=>partner()?openTree():originalOpen();
  let tree=null,selected=0,prior=null,chosen='',rage=false,branch=0,tier=0;
  let domainOpen=false;
  function showDomain(){
    if(typeof FlameDomain==='undefined')return;
    domainOpen=true;
    tree.classList.toggle('fd-mode',true);
    FlameDomain.theater(tree,rage?'Crownfall':'Zenith Inferno',exitDomain);
  }
  function exitDomain(){
    domainOpen=false;tree.classList.toggle('fd-mode',false);
    renderTree();tree.scrollTop=0;
    tree.querySelector('#fd-open').focus({preventScroll:true});
  }
  function toggleTree(){
    if(typeof PrideTree==='undefined')return;
    rage=!rage;tree.classList.toggle('pt-mode',rage);
    tree.setAttribute('aria-label',rage?'Sin of Pride Berserk skills':'Primordial Flame skills');
    tree.scrollTop=0;renderTree();
  }
  function inspect(i,d,msg){
    branch=i;tier=d;renderTree(msg);
  }
  function openTree(){
    if(!partner()||state!=='world'||dialogue||evolution||tree?.open||overlay&&overlay!=='menu')return;
    if(!tree){
      tree=document.createElement('dialog');tree.id='flame-tree';
      tree.setAttribute('aria-label','Primordial Flame skills');
      document.body.append(tree);
      tree.onclose=()=>{if(typeof FlameStage!=='undefined')FlameStage.stop();overlay=prior;keys.clear();c.focus();};
    }
    domainOpen=false;tree.classList.toggle('fd-mode',false);rage=false;branch=tier=0;tree.classList.toggle('pt-mode',false);
    tree.setAttribute('aria-label','Primordial Flame skills');tree.scrollTop=0;
    prior=overlay;keys.clear();overlay='nox';ensureMon(partner());selected=0;chosen=paths[0][0];
    renderTree();tree.showModal();
  }
  function pickBranch(i){
    selected=i;chosen=paths[i][0];renderTree();
  }
  function renderTree(note=''){
    if(rage){
      PrideTree.panel(tree,partner(),branch,tier,inspect,toggleTree,note);
      tree.querySelector('#fd-open').onclick=showDomain;
      return;
    }
    const p=partner(),a=normal(p,book.get(chosen)),b=skill(p,selected,true),rank=p.flameRanks[selected];
    const origins=[[137,178],[363,178],[178,251],[322,251],[212,327],[288,327]];
    const tips=[[62,48],[438,48],[43,212],[457,212],[118,402],[382,402]];
    let connectors='',buttons='';
    paths.forEach(([name],i)=>{
      const [x,y]=origins[i],[u,v]=tips[i],n=p.flameRanks[i];
      connectors+='<path d="M250 208 L'+x+' '+y+' '+u+' '+v+'" fill="none" stroke="'+(i===selected?gold:'#9c5136')+'" stroke-width="4"/>';
      for(let j=1;j<=4;j++){
        const X=x+(u-x)*j/4,Y=y+(v-y)*j/4;
        connectors+='<circle cx="'+X+'" cy="'+Y+'" r="8" stroke="#ffac58" stroke-width="2" fill="'+(j<=n?gold:'#271220')+'"/>';
      }
      buttons+='<button data-path="'+i+'" aria-pressed="'+(i===selected)+'" aria-label="'+branches[i]+' '+n+' of 4" style="left:'+x/5+'%;top:'+y/4.6+'%">'+(i+1)+'</button>';
    });
    const available=p.level>=a.level,slot=p.flameSlots.indexOf(a.name);
    const entries=[...book.values()].filter(entry=>entry.branch===selected);
    tree.innerHTML=`
      <header><div><small>PRIMORDIAL FLAME &nbsp; / &nbsp; SIN OF PRIDE</small><h2>Dragon skill tree</h2></div><button id="fd-open">Zenith Inferno · Domain</button><button id="ft-toggle">Berserk tree · E</button><div class="ft-level">Lv. ${p.level} · ${points(p)} points</div>
      <button id="ft-close">Close ×</button></header>
      <section><div class="ft-map"><svg viewBox="0 0 500 460" aria-hidden="true">
        <defs><linearGradient id="scale-fire" x2="0" y2="1"><stop stop-color="#bf5028"/><stop offset="1" stop-color="#291021"/></linearGradient>
        <g id="ft-half" stroke="#f08c49" stroke-width="2" stroke-linejoin="round">
        <path fill="url(#scale-fire)" d="M250 67L213 124 173 100 41 13 82 147 122 175 22 181 57 255 139 286 75 304 145 353 98 428 198 392 250 436"/>
        <path fill="#391527" d="M250 125L230 162 122 128 177 191 82 215 158 238 197 302 180 368 250 409"/>
        <path fill="#ffb553" d="M151 170L227 204 218 224 187 211Z"/>
        <path fill="#150f17" stroke="none" d="M194 190L207 196 206 218Z"/>
        <path fill="#7f2c20" d="M250 219L211 264 188 349 250 375"/>
        <path fill="#190f1c" d="M206 345L229 351 238 365 212 356Z"/>
        <path fill="#ffda9a" d="M192 367L211 376 201 398Z"/>
        </g></defs>
        <use href="#ft-half"/><use href="#ft-half" transform="translate(500 0) scale(-1 1)"/>
        <path d="M250 94L270 157 250 192 230 157Z" fill="#ffb348" stroke="#fff0a1" stroke-width="3"/>
        ${connectors}</svg>${buttons}</div>
      <div class="ft-list"><small>${selected+1} / ${branches[selected]}</small>
        ${entries.map((entry,j)=>`<button data-entry="${j}" aria-pressed="${entry===book.get(chosen)}">
          <span>${entry.name}</span><small>${p.flameSlots.includes(entry.name)?'◆ '+(p.flameSlots.indexOf(entry.name)+1):p.level<entry.level?'Lv '+entry.level:entry.power+rank*4}</small>
        </button>`).join('')}
      </div>
      <article><small>${!available?'UNLOCKS AT LEVEL '+a.level:slot>=0?'EQUIPPED · SLOT '+(slot+1):'SELECT A SLOT BELOW'}</small>
        <h2>${a.name}</h2><b>Power ${a.power} · ${p.pp[a.name]??movePP[a.name]} / ${movePP[a.name]} PP</b>
        <p>${a.description}</p>
        <div class="ft-film">
          <strong>${a.name} · Preview</strong>
          <canvas width="960" height="470" aria-label="${a.name} animation"></canvas>
          <input class="ft-seek" type="range" min="0" max="1000" value="0" aria-label="Animation position">
          <div><button class="ft-play">Pause</button><button class="ft-replay">Replay</button><button class="ft-expand">Expand</button><span class="ft-time"></span></div>
        </div>
        <hr><small>BRANCH RANK ${rank} / 4</small>
        <p>Each rank adds 4 power to these normal skills. Upgrade ${b.name} separately in the Berserk tree.</p>
        <button id="ft-add" ${rank===4||!points(p)?'disabled':''}>Upgrade</button>
        <button id="ft-sub" ${!rank?'disabled':''}>Refund</button>
      </article></section>
      <div class="ft-slots">${p.flameSlots.map((name,i)=>`<button data-slot="${i}" aria-pressed="${i===slot}" ${available?'':'disabled'}><small>${i+1}</small> ${name}</button>`).join('')}</div>
      <p aria-live="polite">${note||'Pick a branch (1–6), choose an art, then click a slot to equip or swap it.'}</p>
      <small class="ft-guide">Normal attacks build 1 Pride unless stated otherwise. Pride caps at 5. Skills spend their cost automatically when you can afford it. Otherwise they build 1 Pride without the bonus. Pride resets each battle.</small>`;
    if(typeof FlameStage!=='undefined')FlameStage.mount(tree,chosen);
    tree.querySelector('#fd-open').onclick=showDomain;
    tree.querySelector('#ft-toggle').onclick=toggleTree;
    tree.querySelector('#ft-close').onclick=()=>tree.close();
    tree.querySelectorAll('[data-path]').forEach(btn=>btn.onclick=()=>pickBranch(+btn.dataset.path));
    tree.querySelectorAll('[data-entry]').forEach(btn=>btn.onclick=()=>{
      chosen=entries[+btn.dataset.entry].name;renderTree();
      tree.querySelector('[data-entry="'+btn.dataset.entry+'"]').focus({preventScroll:true});
    });
    tree.querySelectorAll('[data-slot]').forEach(btn=>btn.onclick=()=>{
      if(equip(p,chosen,+btn.dataset.slot))renderTree(saveGame()?chosen+' equipped in slot '+(+btn.dataset.slot+1)+'. Saved.':'Equipped. Storage unavailable.');
    });
    for(const [name,delta] of [['add',1],['sub',-1]]){
      tree.querySelector('#ft-'+name).onclick=()=>{
        if(invest(p,selected,delta))renderTree(saveGame()?'Saved to Red-Samur.':'Storage unavailable. Save again from the menu.');
      };
    }
    if(tree.open)tree.querySelector('[data-path="'+selected+'"]').focus({preventScroll:true});
  }
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(tree?.open){
      e.stopImmediatePropagation();
      if(tree.classList.contains?.('ft-viewing')){
        if(k==='escape'){e.preventDefault();tree.querySelector('.ft-expand').click();}
        return;
      }
      if(domainOpen){
        if(k==='escape'||k==='d'){e.preventDefault();if(!e.repeat)exitDomain();}
        else if(k==='p'||k==='m'){e.preventDefault();tree.close();}
        return;
      }
      if(k==='d'&&!e.repeat){e.preventDefault();showDomain();return;}
      if(['p','escape','m'].includes(k)){e.preventDefault();tree.close();}
      if(k==='e'&&!e.repeat){e.preventDefault();toggleTree();return;}
      if(rage){
        if(/^[1-6]$/.test(k)){inspect(+k-1,PrideTree.ranks(partner())[+k-1]);return;}
        if(e.target?.type==='range')return;
        const dir={arrowup:[-1,0],arrowdown:[1,0],arrowleft:[0,-1],arrowright:[0,1]}[k];
        if(dir){e.preventDefault();inspect((branch+6+dir[0])%6,(tier+4+dir[1])%4);return;}
      }
      if(/^[1-6]$/.test(k)){pickBranch(+k-1);}
      if(k==='z'&&!e.repeat)tree.querySelector('#ft-add').click();
    }else if(k==='p'&&!e.repeat&&state==='world'&&partner()){
      e.stopImmediatePropagation();e.preventDefault();openTree();
    }
  },true);
  return {front:art['dragon-front'],frames:art['dragon-back'],book,additions,meter,equip,boss,skill,details,arena,aura,invest,points,get key(){return key;},get core(){return core;}};
})();
