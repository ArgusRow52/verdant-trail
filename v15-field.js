/* Verdant Trail • field menus. Data stays in the adventure. The interface
   only retains the current hover, focus and tab while their view is open. */
const FieldUI = (() => {
  const $=s=>document.querySelector(s);
  const safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sign=noxGlyph, symbol=battleGlyph;
  const make=(parent,id,html)=>{
    const el=document.createElement('section');el.id=id;el.className='vt';el.hidden=true;
    el.innerHTML=html;parent.append(el);return el;
  };
  const statusBlock=id=>`<div class="v-status" id="v-${id}">
    <div><strong></strong><small></small></div><div class="life"><i></i></div>
    <div><em></em><span></span></div></div>`;
  const stage=make($('.screen'),'field-ui',`
    ${statusBlock('foe')}${statusBlock('lead')}
    <div id="v-notice"><span></span><small></small></div>
    <div id="v-command"></div>
    <section id="v-arts" hidden>
      <div class="v-shade"></div>
      <div id="v-wheel"></div>
      <div id="v-cast">
        <div id="v-class"></div><h2></h2><div id="v-values"></div>
        <p></p><button id="v-commit"></button>
      </div>
      <button id="v-cancel" aria-label="Close moves">${sign('close')}</button>
      <div id="v-meter"><strong></strong><div class="life"><i></i></div></div>
    </section>`);
  const wheel=$('#v-wheel'), cast=$('#v-cast'), menuLayer=$('#v-arts'), command=$('#v-command');
  const rootNames=['Fight','Bag','Pokémon','Run'], rootIcons=['fight','bag','swap','run'];
  command.innerHTML=rootNames.map((name,i)=>`<button><small>${i+1}</small>${symbol(rootIcons[i])}${name}</button>`).join('');
  [...command.children].forEach((b,i)=>b.onclick=()=>{if(!busy&&menu==='root')select(i);});
  const stats=(id,name,level,hp,max,detail)=>{
    const box=$('#v-'+id);
    const signature=[name,level,hp,max,detail].join('|');
    if(box.dataset.signature===signature)return;
    box.dataset.signature=signature;
    box.querySelector('strong').textContent=name;
    box.querySelector('small').textContent='Lv. '+level;
    box.querySelector('em').textContent=detail;
    box.querySelector('span').textContent=hp+' / '+max;
    life(box,hp/max);
  };
  function life(el,f){
    const i=el.querySelector('.life i');
    i.style.width=clamp(f)*100+'%';
    i.style.background=f>.5?'#73e4b0':f>.2?'#f1be5e':'#ff6272';
  }
  let hot=0, actions=[], lastWheel='', lastNote='';
  const TAU=Math.PI*2;
  const point=(r,a)=>[250+r*Math.cos(a),250+r*Math.sin(a)].map(n=>n.toFixed(2)).join(' ');
  const standard={
    'Quick Attack':'Dash forward for a swift strike.','Slash':'Cut across the foe with sharp claws.',
    'Thunderbolt':'A lightning strike with a chance to paralyze the foe.','Shadow Ball':'Hurl a shadow orb that can weaken the foe.',
    'Lick':'A ghostly attack that can paralyze the foe.','Dark Pulse':'Release a dark wave that may make the foe flinch.',
    'Moonblast':'Moonlight strikes the foe and may leave it weakened.','Play Rough':'A fierce attack that can weaken the foe.',
    'Shadow Sneak':'Slip through the shadows to strike the foe.','Shadow Claw':'Cut the foe with a spectral claw.',
    'Confuse Ray':'Confuse the foe with a flickering beam.','Will-O-Wisp':'Burn the foe with spectral fire.',
    Hypnosis:'Lull the foe to sleep.',Swift:'Strike with a shower of stars.',
    'Sludge Bomb':'Launch toxic sludge with a 35% chance to poison the foe.',
    'Dazzling Gleam':'Flood the battlefield with brilliant fairy light.',
    'Aura Sphere':'Drive a sphere of fighting energy into the foe.',
    'Iron Tail':'Slam the foe with a hardened tail.',
    'Night Shade':'Draw a wave of darkness across the foe.',
    'Electro Ball':'Launch a sphere of concentrated electricity.',
    Psychic:'Strike with a burst of psychic force.'
  };
  function choices(p,rage){
    if(rage) return Wrath.current().skills.map(k=>({...k,icon:symbol(k.glyph),type:'Berserk',cost:'Vamp '+Math.round(k.vamp*100)+'%'}));
    return p.d.moves.map(m=>{
      const [name,,power]=m,art=NoxArts.byName.get(name);
      const type=art?art.branch:moveElement(m,p);
      const icon=art?sign(art):symbol(({'Quick Attack':'run',Slash:'fight','Shadow Claw':'fang',Swift:'fairy','Shadow Sneak':'dark'})[name]||(type==='Primordial Flame'?Flame.book.get(name)?.glyph||'flame':type.toLowerCase()));
      const eff=effectiveness(m,p,enemy.d);
      const description=art?.description||(typeof Flame!=='undefined'&&Flame.details[name])||standard[name]||'Strike with '+type+' energy.';
      return {name,power,type,icon,description,eff,cost:(p.pp[name]??0)+' / '+(movePP[name]||15)+' PP',disabled:!(p.pp[name]>0)};
    });
  }
  function showAction(i) {
    const a=actions[i];
    if(!a)return;
    hot=i;
    wheel.querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('on',Number(e.dataset.i)===i));
    const detail=a.eff===0?'No effect':a.eff>1?'Super effective':a.eff<1?'Resisted':'';
    $('#v-heart').innerHTML='<strong>'+safe(a.name)+'</strong><small>'+safe(a.cost||a.type)+'</small>';
    $('#v-class').innerHTML=a.icon+'<span>'+safe(a.type)+'</span>';
    cast.querySelector('h2').textContent=a.name;
    $('#v-values').innerHTML=`<span>Power <b>${a.power||'—'}</b></span><span>${safe(a.cost)}</span>`;
    cast.querySelector('p').innerHTML=safe(a.description)+(detail?'<em>'+detail+'</em>':'');
    $('#v-commit').textContent=a.disabled?'No PP left':'Use skill';
    $('#v-commit').disabled=!!a.disabled;
  }
  function commit(i){
    if(busy||menu!=='moves'||!actions[i])return;
    showAction(i);
    if(actions[i].disabled) return;
    select(i);
    c.focus({preventScroll:true});
  }
  $('#v-commit').onclick=()=>commit(hot);
  $('#v-cancel').onclick=()=>{if(!Wrath.current()&&!busy)menu='root';};
  function buildWheel(p,rage) {
    actions=choices(p,rage);
    // Both loadouts begin at twelve o'clock and advance clockwise.
    const n=actions.length, step=TAU/n, start=-Math.PI/2;
    const dir=i=>start+step*i;
    let svg=`<svg class="v-dial" viewBox="0 0 500 500">
      <defs><linearGradient id="vt-brass" x2=".8" y2="1">
        <stop stop-color="var(--rim)"/><stop offset="1" stop-color="var(--hot)"/></linearGradient>
        <radialGradient id="vt-smoke"><stop stop-color="#15212a" stop-opacity=".45"/><stop offset="1" stop-color="#070c16" stop-opacity=".94"/></radialGradient>
      </defs><circle cx="250" cy="250" r="215" fill="url(#vt-smoke)" stroke="#dbe7ff44"/>
      <g stroke="#fff9e265" fill="none"><circle cx="250" cy="250" r="223"/>
      <circle cx="250" cy="250" r="219" stroke-width="4" stroke-dasharray="1 8.83"/>
      <circle cx="250" cy="250" r="102"/><circle cx="250" cy="250" r="97" stroke="#ffffff22"/>
      ${Array.from({length:n},(_,i)=>'<path d="M'+point(93,dir(i)-step/2)+'L'+point(230,dir(i)-step/2)+'" opacity=".5"/>').join('')}</g>`;
    const at=(i,r)=>'left:'+(50+Math.cos(dir(i))*r)+'%;top:'+(50+Math.sin(dir(i))*r)+'%';
    const slice=(i,inner,outer,gap)=>{
      const l=dir(i)-step/2+gap,r=dir(i)+step/2-gap;
      return 'M'+point(inner,l)+' L'+point(outer,l)+' A'+outer+' '+outer+' 0 0 1 '+point(outer,r)+
        ' L'+point(inner,r)+' A'+inner+' '+inner+' 0 0 0 '+point(inner,l)+'Z';
    };
    let content='';
    actions.forEach((a,i)=>{
      svg+=`<g class="v-piece" data-i="${i}"><path d="${slice(i,108,211,.014)}" class="v-fill"/>
        <path d="${slice(i,106,111,.025)}" class="v-rim"/><path d="${slice(i,207,209,.02)}" class="v-outer"/></g>`;
      content+=`<button data-i="${i}" class="v-mark" aria-label="${i+1} · ${safe(a.name)}" style="${at(i,32)}" aria-disabled="${!!a.disabled}">${a.icon}</button>
      <b class="v-key" data-i="${i}" style="${at(i,46)}">${i+1}</b>`;
    });
    wheel.innerHTML=svg+'</svg>'+content+'<button id="v-heart" aria-label="Confirm selection"></button>';
    for(const el of wheel.querySelectorAll('[data-i]')){
      const i=Number(el.dataset.i);
      el.onpointerenter=()=>{if(!busy&&hot!==i)showAction(i);};
      el.onclick=()=>commit(i);
      if(el.tagName==='BUTTON') el.onfocus=()=>showAction(i);
    }
    $('#v-heart').onclick=()=>commit(hot);
    showAction(Math.max(0,actions.findIndex(a=>!a.disabled)));
  }
  function battleUI(t) {
    const p=team[active],s=Wrath.current(),frenzy=!!s?.frenzy;
    stats('foe',enemy.d.name,foeLevel,foeHP,foeMax,enemyStatus||enemy.d.type);
    const flame=p.d.id==='primordial-charizard'?Flame.meter(p):null;
    const label=flame?'Pride '+flame.pride+'/5'+(flame.guard?' · Guard':'')+(p.status?' · '+p.status:''):p.status||p.d.type;
    stats('lead',p.d.name,p.level,p.hp,p.max,s?'Immortal':label);
    command.hidden=busy||menu!=='root';
    const message=msg;
    const dodge=fx?.from==='enemy'&&fx.move;
    const phase=dodge?(t-fx.start)/fx.dur:0;
    const hint=dodge?(dodgeAt>=0?'Dodge attempted':phase>.43&&phase<=.65?'SPACE  ·  Dodge now!':'SPACE  ·  Time your dodge'):
      s?'Vamp  ·  Immortal':busy?'':p.friendship>=65?('B  Bond'+(awakeningTurns?' ×'+awakeningTurns:'')+'    Q  '+(!canUseSignature(p)?'Lv. 15':signatureUsed?'Used':'Signature')):'';
    if(lastNote!==message+hint){
      $('#v-notice span').textContent=message;
      $('#v-notice small').textContent=hint;
      lastNote=message+hint;
    }
    const visible=frenzy||(!busy&&menu==='moves');
    stage.classList.toggle('v-rage',!!s);
    stage.classList.toggle('v-still',Wrath.quiet());
    $('#v-lead').style.setProperty('--xp',clamp(p.xp/(12*p.level))*100+'%');
    stage.classList.toggle('v-auto',frenzy);
    menuLayer.hidden=!visible;
    if(!visible){lastWheel='';return;}
    const key=seq+':'+active+':'+!!s+':'+frenzy;
    if(lastWheel!==key){buildWheel(p,!!s);lastWheel=key;}
    $('#v-cancel').hidden=!!s;
    $('#v-meter').hidden=!s;
    if(s){
      const pulse=Math.max(0,s.hits-1)%actions.length;
      if(frenzy&&!Wrath.quiet() && hot!==pulse) showAction(pulse);
      const left=frenzy?clamp((t-s.start)/Wrath.surgeMs):clamp((s.until-t)/Wrath.limit);
      $('#v-meter strong').textContent=frenzy?(p.d.id==='primordial-charizard'?'Sin of Pride':'Sin of Wrath')+'  ·  '+s.hits+' / 6':
        'Berserk  ·  '+(left*12).toFixed(1)+' s';
      $('#v-meter i').style.width=left*100+'%';
    }
  }

  // Party, Pokédex, storage and supplies all use one inspect/confirm flow.
  const titles={starter:'Choose a partner',team:'Party',dex:'Pokédex',bag:'Bag',storage:'Storage',shop:'Poké Mart'};
  const tabs=['team','dex','bag','storage'];
  const book=make(document.body,'v-book',`
    <div class="v-book-wrap">
      <div class="v-nav"><h2></h2><nav></nav>
        <button id="v-return" aria-label="Close">${sign('close')}</button></div>
      <div class="v-pages">
        <div id="v-inspect"></div>
        <div class="v-shelf"><div id="v-section"></div><div id="v-grid"></div></div>
      </div>
      <div class="v-tools"><span role="status" id="v-feedback"></span><button id="v-do"></button></div>
    </div>`);
  book.setAttribute('role','dialog');
  book.setAttribute('aria-modal','true');
  const grid=$('#v-grid'),action=$('#v-do'),inspect=$('#v-inspect'),feedback=$('#v-feedback');
  let view='',index=0,entries=[];
  const colors={Electric:'#f6cb5e',Ghost:'#bda0ff',Fairy:'#ff99c2',Psychic:'#cc9aff',[DEV_TYPE]:'#ffb16a'};
  const hints={
    Electric:'Discharge electricity through fast, precise attacks.',
    Ghost:'Strike from the shadows and disrupt enemy attacks.',
    Fairy:'Use charms and moonlight to weaken an opponent.',
    Psychic:'Turn psychic force into powerful ranged attacks.',
    [DEV_TYPE]:'Draw from the five branches of the Primordial Arts.'
  };
  function itemList(){
    const field=state==='battle',store=view==='shop';
    const list=[
      ['potion','Potion',potions,'#b995ef','Restore 30 HP to your lead partner.'],
      ['ball','Poké Ball',balls,'#efb577','Throw at a wild opponent. Lower HP increases the odds of capture.'],
      ['rare','Great Ball',rareBalls,'#cf89ff','A stronger capture orb with a 50% bonus to the usual catch chance.'],
      ['stone','Thunder Stone',thunderStones,'#ebce67','Evolve a lead Pikachu into Raichu outside battle.'],
      ['coins','Coins',coins,'#f3c566','Spend these at the Poké Mart in Verdant Village.']
    ];
    if(typeof Flame!=='undefined'){
      if(Flame.key&&!Flame.core)list.push(['firekey','Fire Key',1,'#ffb557','Unlock the Altar of Fire at the north end of the castle.']);
      if(Flame.core)list.push(['firecore','Fire Core',1,'#ff6724',Wrath.spent()?'Spent until the next battle.':'Charizard awakens Sin of Pride on a fatal hit once per battle.']);
    }
    if(NightmareCastle.key&&!NightmareCastle.core)list.push(['key','Nightmare Key',1,'#d196ff','The Key Master’s seal. Opens the way to the Core of Void.']);
    if(NightmareCastle.core)list.push(['core','Core of Void',1,'#ff556d',Wrath.spent()?'The Core is spent for this battle. It recharges next battle.':'Ready. Primordial Mimikyu can awaken Sin of Wrath and Vamp once per battle.']);
    return (store?[list[1],list[0],list[2],list[3]]:list).map(([id,name,count,color,description],i)=>{
      const price=martPrices[id];
      let button='',reason='';
      if(store){button='Buy · '+price+' coins';if(coins<price)reason='Not enough coins';}
      else if(i===0){
        button='Use Potion';
        if(!count)reason='No Potions left';
        else if(team[active].hp>=team[active].max)reason='Already at full HP';
      } else if(i===1||i===2){
        button='Throw '+name;
        if(!field) reason='Used in wild battles';
        else if(enemy.trainer)reason='Cannot capture this opponent';
        else if(!count)reason='None left';
      } else if(i===3){
        button='Evolve lead';
        if(field)reason='Use outside battle';
        else if(!count)reason='No stones left';
        else if(team[active].d.id!=='pikachu')reason='Requires Pikachu as lead';
      } else reason=i===4?'Currency':'Key item';
      return {id,name,count,color,description,price,button,reason,item:true};
    });
  }
  function roster(){
    if(view==='bag'||view==='shop')return itemList();
    const inDex=view==='dex',starter=view==='starter';
    const list=starter?dex.slice(0,4).map(d=>({d:partyMoveSets.get(d.id).base})):inDex?dex.map(d=>d.id===DEV_ID?([...team,...storage].find(p=>p.d.id===DEV_ID)||{d}):{d}):view==='storage'?[...team,...storage]:team;
    return list.map((p,i)=>{
      const d=p.d,seen=!inDex||seenDex.has(d.id),caught=caughtDex.has(d.id);
      const name=seen?d.name:'Unknown',lead=!starter&&!inDex&&i===active;
      let button='',reason='',tag='';
      if(starter){button='Choose '+name;tag=d.type;}
      if(inDex){reason=caught?'Caught':seen?'Seen':'Undiscovered';tag=reason;}
      if(view==='team'){
        button=state==='battle'?'Send out':'Make lead';
        if(!p.hp)reason='Fainted';
        else if(lead)reason='Current lead';
        tag=lead?'Lead':'Lv. '+p.level;
      }
      if(view==='storage'){
        const stored=i>=team.length;
        tag=stored?'Stored':'Party';button=stored?'Withdraw':'Deposit';
        if(stored&&team.length>=4)reason='Party full';
        else if(!stored&&team.length===1)reason='Keep one partner';
      }
      return {p,d,seen,name,tag,lead,button,reason,color:seen?colors[d.type]||'#b0c6f2':'#91a1b9'};
    });
  }
  function art(v) {
    if(v.item) return relicIcon(v.id);
    if(!v.seen) return '<span class="v-unknown">?</span>';
    const im=(v.d.id===DEV_ID?primordialPortrait(v.d):null)||(v.d.id==='sylveon'?frames['sylveon-front-idle-0']:imgs[v.d.id+'-front']);
    if(im) return '<img draggable="false" class="'+(v.d.id==='sylveon'?'v-ribbon':'')+'" src="'+safe(im.getAttribute('src'))+'" alt="">';
    return '<canvas width="240" height="240" aria-hidden="true"></canvas>';
  }
  // The two procedurally drawn party members use the game's existing renderer.
  function drawPortrait(el,v){
    const pic=el.querySelector('canvas');
    if(!pic)return;
    const prior=g;
    try {g=pic.getContext('2d');sprite(v.d,'front',19,4,202);} finally {g=prior;}
  }
  function selectEntry(i,focus=false){
    const v=entries[i];
    if(!v)return;
    index=i;
    [...grid.children].forEach((el,j)=>{
      el.setAttribute('aria-pressed',String(i===j));el.tabIndex=i===j?0:-1;
    });
    if(focus)grid.children[i].focus();
    const {p,d,seen,item,name}=v;
    book.style.setProperty('--tone',v.color);
    const rank=item?'× '+v.count:p.level?'Lv. '+p.level:'#'+String(i+1).padStart(3,'0');
    const sub=item?(view==='shop'?'In bag · '+v.count:['core','key','firekey','firecore'].includes(v.id)?'Key item':v.id==='coins'?'Currency':v.id==='stone'?'Evolution':v.id==='potion'?'Medicine':'Capture'):seen?(d.id===DEV_ID?d.title:d.type):'Undiscovered';
    const pride=d?.id==='primordial-charizard';const trait=seen && Wrath.eligible(p) && (pride?Flame.core:NightmareCastle.core);
    const detail=item?`<p>${v.description}</p>
      ${i===0&&view==='bag'?'<span>'+safe(team[active].d.name)+' · '+team[active].hp+' / '+team[active].max+' HP</span>':''}`:
      seen?`<p>${safe(p.level?abilities[d.id]||d.type:hints[d.type]||d.type)}</p>
        ${p.level?`<div class="v-detail-hp">${p.hp} / ${p.max} HP ${safe(p.status||'')}<div class="life"><i></i></div></div>`:
          `<span>Base HP ${d.hp} &nbsp; · &nbsp; ${safe(abilities[d.id]||d.type)}</span>`}
        ${trait?'<span class="v-traits">'+(pride?'Sin of Pride':'Sin of Wrath')+' · Vamp'+(Wrath.spent()?' · Spent this battle':'')+'</span>':''}
        ${!p.level&&view==='dex'?'':`<div class="v-tricks">${d.moves.map(m=>'<span>'+safe(m[0])+'</span>').join('')}</div>`}`:
        '<p>Encounter this Pokémon to reveal its entry.</p>';
    inspect.innerHTML=`
      <div class="v-portrait">
        <div class="v-frame"><i></i><i></i></div><div class="v-figure">${art(v)}</div>
        <div class="v-rank">${v.lead?sign('star'):''}${rank}</div>
        <div class="v-plaque">${safe(name)}</div>
      </div>
      <div class="v-bio"><div class="v-subtitle">${safe(sub)}</div><h3>${safe(name)}</h3>${detail}</div>`;
    if(p?.level)life(inspect,p.hp/p.max);
    drawPortrait(inspect,v);
    action.disabled=!!v.reason;
    action.textContent=v.reason||v.button;
    feedback.textContent=view==='starter'?'Select a partner to begin your adventure.':view==='dex'?
      'Seen '+dex.filter(d=>seenDex.has(d.id)).length+'   ·   Caught '+dex.filter(d=>caughtDex.has(d.id)).length:
      view==='shop'?coins+' coins':view==='bag'?('Lead · '+team[active].d.name):'Party '+team.length+' / 4';
  }
  function populate(focus=false) {
    const starter=view==='starter', field=state==='battle';
    entries=roster();
    book.setAttribute('aria-label',titles[view]);
    $('#v-return').title=starter?'Return to name entry':'Back (Esc)';
    book.querySelector('h2').textContent=titles[view];
    const nav=book.querySelector('nav');
    const list=field?['team','bag']:starter||view==='shop'?[]:tabs;
    nav.innerHTML=list.map(k=>`<button aria-pressed="${k===view}">${titles[k]}</button>`).join('');
    [...nav.children].forEach((b,i)=>b.onclick=()=>switchView(list[i]));
    const items=entries[0].item;
    book.classList.toggle('v-items',!!items);
    $('#v-section').textContent=({dex:'Regional entries',starter:'Available partners',team:'Battle party',storage:'Party & stored partners',bag:'Inventory',shop:'For sale'})[view];
    grid.innerHTML=entries.map((v,i)=>`
      <button style="--accent:${v.color}" aria-label="${safe(v.name)} · ${i+1}">
        <div>${art(v)}</div><small>${i+1}</small>
        ${v.item?'<span>× '+v.count+'</span>':'<span>'+safe(v.name)+'</span><em>'+safe(v.tag)+'</em>'}
      </button>`).join('');
    [...grid.children].forEach((b,i)=>{
      b.onclick=()=>selectEntry(i);
      b.ondblclick=()=>execute();
      b.onfocus=()=>{if(index!==i)selectEntry(i);};
      drawPortrait(b,entries[i]);
    });
    selectEntry(Math.min(index,entries.length-1),focus);
  }
  function switchView(next){
    if(state==='battle') menu=next;
    else openOverlay(next);
    syncBook();
  }
  function closeBook() {
    if(view==='starter') $('#reset').onclick();
    else if(state==='battle')menu='root';
    else if(view==='shop')overlay=null;
    else openOverlay('menu');
    syncBook();
  }
  $('#v-return').onclick=closeBook;
  action.onclick=execute;
  function execute() {
    if(!entries[index]||entries[index].reason||busy&&state==='battle')return;
    if(view==='starter'||state==='battle'){
      select(index);
      if(!busy&&state==='battle') feedback.textContent=msg;
      syncBook();
      return;
    }
    overlayIndex=index;
    const old=team[active];
    overlayAction();
    if(view==='storage'&&team.includes(old))active=team.indexOf(old);
    const note=saveMessage;
    if(overlay===view){populate();feedback.textContent=note;if(!saveGame())feedback.textContent=saveMessage;}
    syncBook();
  }
  function syncBook(){
    const target=!identityReady?'':state==='choose'?'starter':state==='world'&&titles[overlay]?overlay:
      state==='battle'&&!busy&&['team','bag'].includes(menu)?menu:'';
    if(target===view)return;
    view=target;
    book.hidden=!view;
    $('.shell').inert=!!view;
    if(!view){(identityReady?c:introInput).focus({preventScroll:true});return;}
    keys.clear();book.scrollTop=0;
    index=view==='team'?active:0;
    populate(true);
  }

  const drawer=make($('.screen'),'v-drawer','<div><h2>Trainer menu</h2><nav></nav><p></p></div>');
  let drawerKey='';
  const oldOverlay=drawOverlay;
  drawOverlay=function(t){if(overlay!=='menu'&&!titles[overlay])oldOverlay(t);};
  function renderDrawer(){
    drawer.hidden=state!=='world'||overlay!=='menu';
    if(drawer.hidden){drawerKey='';return;}
    const rows=overlayRows(),token=rows.join()+saveMessage;
    if(token!==drawerKey){
      drawerKey=token;
      const nav=drawer.querySelector('nav');
      nav.innerHTML=rows.map(row=>'<button>'+safe(row)+'</button>').join('');
      [...nav.children].forEach((b,i)=>{
        b.onpointermove=()=>overlayIndex=i;
        b.onclick=()=>{overlayIndex=i;overlayAction();renderDrawer();syncBook();};
      });
      drawer.querySelector('p').textContent=saveMessage||trainerName;
    }
    [...drawer.querySelector('nav').children].forEach((b,i)=>b.classList.toggle('v-highlight',i===overlayIndex));
  }
  const opener=document.createElement('button');
  opener.id='v-open';opener.textContent='Trainer menu · M';opener.hidden=true;
  opener.onclick=()=>{if(overlay)overlay=null;else openOverlay('menu');};
  $('footer').insertBefore(opener,$('#open-arts'));
  function sync(t){
    Wrath.syncMusic();syncBook();renderDrawer();
    opener.hidden=state!=='world'||!!dialogue||!!evolution||!!primordialEvolution;
    stage.hidden=state!=='battle';
    if(!stage.hidden)battleUI(t);
    else lastWheel='';
  }
  function back(){
    if(Wrath.current()) return;
    menu='root';c.focus({preventScroll:true});
  }
  window.addEventListener('keydown',e=>{
    if(!identityReady || overlay==='nox' || e.altKey||e.ctrlKey||e.metaKey)return;
    syncBook();
    const k=e.key.toLowerCase(), confirm=k==='enter'||k==='z'||k===' ';
    const trap=()=>{e.stopImmediatePropagation();if(k!=='tab')e.preventDefault();};
    if(view){
      trap();
      if(k==='tab')return;
      if(e.repeat&&!k.startsWith('arrow'))return;
      if(k==='escape'||k==='m') {closeBook();return;}
      if(k==='l'&&view==='starter'){loadGame();syncBook();return;}
      if(confirm){
        const button=document.activeElement;
        if(book.contains(button)&&!grid.contains(button)&&button.tagName==='BUTTON')button.click();
        else execute();
        return;
      }
      if(/^[1-9]$/.test(k)&&entries[+k-1]){
        selectEntry(+k-1,true);
        if(view==='starter'||state==='battle')execute();
        return;
      }
      const n=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const offset={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-n,w:-n,arrowdown:n,s:n}[k];
      if(offset)selectEntry((index+offset+entries.length*2)%entries.length,true);
      return;
    }
    if(state!=='battle')return;
    const s=Wrath.current();
    if(s&&['q','b','escape'].includes(k)){trap();return;}
    if(busy){
      if(s&&s.frenzy)trap();
      return;
    }
    if(menu!=='moves')return;
    if(k==='escape'){trap();back();return;}
    if(!['arrowup','arrowright','arrowleft','arrowdown','w','a','s','d','enter','z',' ','1','2','3','4','5','6'].includes(k))return;
    trap();
    if(!lastWheel||menuLayer.hidden)battleUI(performance.now());
    if(confirm){
      if(!e.repeat){
        if(document.activeElement===$('#v-cancel'))back();
        else commit(hot);
      }
    } else if(/^[1-6]$/.test(k)){
      if(!e.repeat)commit(+k-1);
    } else {
      const dir=['arrowright','arrowdown','s','d'].includes(k)?1:-1;
      showAction((hot+dir+actions.length)%actions.length);
      wheel.querySelector('button[data-i="'+hot+'"]').focus({preventScroll:true});
    }
  },true);
  return {sync};
})();
