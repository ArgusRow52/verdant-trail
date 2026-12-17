/* Full-screen constellation map. The game keeps its original P shortcut and
   menu entry. Native buttons and a modal dialog own input while the map is open. */
(() => {
  const glyph = noxGlyph;
  let A=NoxArts, rage=false, signature=false;
  const wrathColors=['#ff536c','#fea25d','#cc89ff','#ff477f','#ff7848','#c396ff'];
  const wrathLabels=[[500,24],[852,142],[852,563],[500,666],[148,563],[148,142]];
  const lastSelection=[null,null];
  const collection=()=>rage?A.nodes:A.skills;
  const color=s=>rage?wrathColors[s.skill]:s.color;
  function mark(s) {
    if(!rage) return glyph(s);
    if(!s.depth) return battleGlyph(s.glyph);
    const r=s.rules;
    if(r.add) return glyph('power');
    if(r.vamp||r.heal) return glyph('heart');
    if(r.veil) return glyph({branch:'darkness',index:3});
    if(r.sap) return glyph('bolt');
    if(r.siphon) return glyph({branch:'charms',index:7});
    if(r.cloak) return glyph({branch:'nightmare',index:4});
    return glyph({branch:['darkness','nightmare','charms','quasar','illusion','darkness'][s.skill],index:9});
  }
  const pathName=s=>rage?Wrath.skills[s.skill].name:label(s);
  const branches = ['quasar','illusion','charms','nightmare','darkness'];
  const emblems = ['sun','prism','heart','eye','moon'];
  const labels = [[500,20],[850,155],[745,649],[255,649],[150,155]];
  const layout = [[92,0],[143,-42],[143,42],[190,-98],[190,-31],[190,31],[190,98],[244,-60],[244,60],[290,0]];
  const compact = window.matchMedia('(max-width: 820px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.createElement('dialog');
  dialog.id='nox';
  dialog.setAttribute('aria-labelledby','nox-title');
  const icon = (id,label,art) => `<button type="button" class="icon" id="nx-${id}" title="${label}" aria-label="${label}">${glyph(art)}</button>`;
  dialog.innerHTML=`
    <div class="nx-top">
      <div class="seal">${glyph('star')}</div>
      <div class="identity"><h2 id="nox-title">Primordial Arts</h2><span id="nx-partner"></span></div>
      <div class="nx-total"><b id="nx-count"></b><span>Learned</span></div>
      <div class="nx-points" title="Start with 3 points. Earn 2 per level up to level 23.">${glyph('star')}<b id="nx-remaining"></b><span>Skill points</span></div>
      ${icon('exit','Close skill tree (Esc)','close')}
    </div>
    <div class="nx-main">
      <div class="nx-sky">
        <div id="nx-map" role="group" aria-label="Choose a skill">
          <canvas width="1600" height="1104" id="nx-dust" aria-hidden="true"></canvas>
          <div id="nx-signs"></div>
          <svg viewBox="0 0 1000 690" id="nx-links" aria-hidden="true" preserveAspectRatio="none"></svg>
          <button id="nx-core" type="button" aria-label="Switch to Berserk Arts" title="Switch to Berserk Arts (E)">
            <svg viewBox="-70 -70 140 140" aria-hidden="true">
              <defs><radialGradient id="nx-eclipse" cx=".38" cy=".26" r=".78"><stop stop-color="#582c25"/><stop offset=".6" stop-color="#1d141c"/><stop offset="1" stop-color="#080816"/></radialGradient></defs>
              <g fill="none" stroke="#ffda91" stroke-width="1"><circle r="51"/><circle r="48" stroke-dasharray="1 3"/><circle r="58" opacity=".55"/>
                <path d="M0 -68L32 -32 68 0 32 32 0 68 -32 32 -68 0 -32 -32Z"/>
                <path d="M0 -57L42 -42 57 0 42 42 0 57 -42 42 -57 0 -42 -42Z" opacity=".6"/>
                <circle r="39" fill="url(#nx-eclipse)" stroke-width="2"/>
              </g>
              <g stroke="#ffcb7c" fill="none" stroke-width="1.4">
                <path d="M-30 -21Q0 -48 30 -21M-30 21Q0 48 30 21M0 -27V-38M0 27V38"/>
                <path d="M-18 -23L-22 -31M18 -23L22 -31M-18 23L-22 31M18 23L22 31"/>
              </g>
              <g class="nx-iris">
                <path d="M-40 0Q0 -43 40 0Q0 43 -40 0Z" fill="#ffedce" stroke="#ffd174" stroke-width="2"/>
                <circle r="20" fill="#270917"/><circle r="17.5" fill="var(--iris)" stroke="#ffb775"/>
                <circle r="14" fill="none" stroke="#fff0c6" stroke-width="5" stroke-dasharray="1 3" opacity=".55"/>
                <path d="M0 -18Q15 0 0 18Q-15 0 0 -18Z" fill="#12071c"/>
                <circle cx="-6" cy="-8" r="3.3" fill="white"/><circle cx="5" cy="7" r="1.7" fill="#fff9ce"/>
              </g>
            </svg>
          </button>
          <div id="nx-nodes"></div>
          <div id="nx-tip" role="tooltip" hidden></div>
        </div>
        <button id="nx-switch"></button>
        <div class="nx-key"><span>Learned</span><span>Available</span><span>${glyph('lock')} Locked</span></div>
      </div>
      <aside id="nx-info" aria-label="Skill details">
        <div class="nx-caption"><span id="nx-type"></span><span class="nx-line"></span>
          ${icon('prev','Previous skill','left')}${icon('next','Next skill','right')}</div>
        <h3 id="nx-name" aria-live="polite"></h3>
        <div class="nx-view">
          <canvas id="nx-film" width="960" height="470" aria-label="Animation preview"></canvas>
          <div class="nx-track"><i></i></div>
          <div class="nx-controls">
            ${icon('play','Pause animation','pause')}${icon('replay','Replay animation','reset')}
            <span id="nx-preview-title">Preview</span>${icon('expand','Expand preview','zoom')}
          </div>
        </div>
        <div class="nx-stats"></div>
        <p id="nx-description"></p>
        <div class="nx-decision">
          <div id="nx-req"></div>
          <button id="nx-action"></button>
          <button id="nx-refund" hidden>Refund 1 point</button>
          <div id="nx-note" role="status"></div>
        </div>
      </aside>
      <div id="nx-kit">
        <div class="nx-kit-label"><span id="nx-kit-title">Equipped skills</span><span class="nx-line"></span><button id="nx-ultimate">${glyph('play')} Preview ultimate</button><span class="nx-help">+2 points per level</span></div>
        <div id="nx-slots"></div>
      </div>
    </div>`;
  document.body.append(dialog);
  const $ = sel => dialog.querySelector(sel);
  const links=$('#nx-links'), nodes=$('#nx-nodes'), signs=$('#nx-signs');
  const film=$('#nx-film'), tip=$('#nx-tip'), action=$('#nx-action'), note=$('#nx-note'), slots=$('#nx-slots');
  const launch=document.querySelector('#open-arts');
  const buttons=new Map(), coords=new Map();
  let partner, current, fromMenu, assigning=false, paused=false, phase=0, last=0, loop=0;
  const label = s => s.branch[0].toUpperCase()+s.branch.slice(1);
  const place = (el,x,y) => { el.style.left=x/10+'%'; el.style.top=y/6.9+'%'; };
  const tone = (el,s) => el.style.setProperty('--tone',color(s));
  const selectedButton = () => buttons.get(current.id);
  const first = branch => A.byId.get(branch+'-0');
  const inView = s => rage || !compact.matches || s.branch===current.branch;

  // Cache one sky per map. The radial divisions follow the number of paths.
  const skies=new Map();
  function sky() {
    const display=$('#nx-dust').getContext('2d');
    if(skies.has(rage)) return display.drawImage(skies.get(rage),0,0);
    const backdrop=document.createElement('canvas');
    backdrop.width=display.canvas.width;backdrop.height=display.canvas.height;
    const ctx=backdrop.getContext('2d'), tau=Math.PI*2;
    const count=rage?Wrath.skills.length:branches.length;
    const dust = document.createElement('canvas');
    dust.width=500;dust.height=345;
    const dc=dust.getContext('2d'), im=dc.createImageData(500,345);
    const seed=Float32Array.from({length:65536},(_,i)=>vhash(i));
    const noise=(x,y)=>{
      const n=(Math.floor(x)+256*Math.floor(y))&65535, u=x%1, v=y%1;
      return vlerp(vlerp(seed[n],seed[(n+1)&65535],u),vlerp(seed[(n+256)&65535],seed[(n+257)&65535],u),v);
    };
    for(let y=0;y<345;y++) for(let x=0;x<500;x++) {
      const k=(x+y*500)*4, a=noise(x/70,y/70), b=noise(x/25+a*3,y/25);
      const f=.37*a+.26*b+.19*noise(x/12,y/12+b)+.12*noise(x/4,y/4)+.06*noise(x,y);
      const t=Math.max(0,f-.32)**2*1.8;
      im.data[k]=55*t; im.data[k+1]=64*t; im.data[k+2]=112*t; im.data[k+3]=255;
    }
    dc.putImageData(im,0,0);
    ctx.scale(1.6,1.6);
    ctx.drawImage(dust,0,0,1000,690);
    ctx.translate(500,353);
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      ctx.save();ctx.scale(1.43,1);ctx.rotate(a);
      const gradient=ctx.createRadialGradient(0,-214,0,0,-214,208);
      const color=rage?wrathColors[i]:NoxArts.colors[branches[i]];
      gradient.addColorStop(0,color+'39');gradient.addColorStop(.66,color+'12');gradient.addColorStop(1,color+'00');
      ctx.fillStyle=gradient;ctx.fillRect(-220,-435,440,440);ctx.restore();
    }
    for(let i=0;i<1650;i++){
      const x=vhash(i*5)*1000-500,y=vhash(i*5+1)*690-353,r=vhash(i*5+3)**4;
      ctx.globalAlpha=.18+vhash(i*5+2)*.69;
      ctx.fillStyle=i%3?'#f2ecff':'#e6bf89';
      ctx.beginPath();ctx.arc(x,y,.34+r*.85,0,tau);ctx.fill();
      if(i%47===0){
        ctx.fillRect(x-.4,y-3,.8,6);ctx.fillRect(x-2.7,y-.35,5.4,.7);
      }
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle='#f8d2a331';ctx.lineWidth=.8;
    for(const radius of [68,72,112,155,221,275,309,315]){
      ctx.beginPath();ctx.ellipse(0,0,radius*(radius>90?1.43:1),radius,0,0,tau);ctx.stroke();
    }
    for(let i=0;i<240;i++){
      const a=i*tau/240,r=i%12===0?294:i%4===0?302:306;
      ctx.beginPath();ctx.moveTo(1.43*r*Math.cos(a),r*Math.sin(a));ctx.lineTo(1.43*309*Math.cos(a),309*Math.sin(a));ctx.stroke();
    }
    for(let i=0;i<count;i++){
      const a=(i+.5)*tau/count;
      ctx.beginPath();ctx.moveTo(Math.sin(a)*105,-Math.cos(a)*76);
      ctx.lineTo(Math.sin(a)*450,-Math.cos(a)*315);ctx.stroke();
    }
    skies.set(rage,backdrop);
    display.drawImage(backdrop,0,0);
  }

  function build() {
    sky();
    const paths=rage?Wrath.skills:branches;
    signs.replaceChildren();nodes.replaceChildren();buttons.clear();coords.clear();
    for (const [i,branch] of paths.entries()) {
      const sign=document.createElement('button');
      sign.className='nx-sign';
      const root=rage?A.nodes[i*4]:first(branch);
      sign.innerHTML=(rage?mark(root):glyph(emblems[i]))+pathName(root);
      tone(sign,root);
      place(sign,...(rage?wrathLabels:labels)[i]);
      sign.onclick=()=>choose(root,true);
      signs.append(sign);
    }
    for (const s of collection()) {
      const b=document.createElement('button');
      b.className='nx-node'+((rage?s.depth===3:s.index===9)?' ultimate':'');
      b.innerHTML='<span>'+mark(s)+'</span><i></i>';
      b.onclick=()=>choose(s,true);
      b.onpointermove=e=>{
        if(e.pointerType==='touch'||s===current||compact.matches) return;
        const [x,y]=coords.get(s.id);
        tip.textContent=s.name;
        const nearCurrent=Math.abs(x-coords.get(current.id)[0])<120 && Math.abs(y-60-coords.get(current.id)[1])<56;
        place(tip,Math.max(120,Math.min(880,x)),y<95||nearCurrent?y+61:y-60);
        tip.hidden=false;
      };
      b.onpointerleave=()=>tip.hidden=true;
      tone(b,s);nodes.append(b);buttons.set(s.id,b);
    }
    for(let i=slots.children.length;i<NoxArts.slotCount;i++){
      const b=document.createElement('button');
      b.onclick=()=>slot(i);
      slots.append(b);
    }
  }
  function position(s,small) {
    if(rage){
      // Curve each path away from the inner ring so the last diamond
      // and the node before it remain distinct, even when selected.
      const bend=[0,.14,.15,0][s.depth];
      const angle=s.skill*Math.PI/3+(small?bend*.42:bend);
      const radius=small?133+s.depth*98:102+s.depth*54;
      const x=500+Math.sin(angle)*radius*(small?1.1:1.48);
      const y=353-Math.cos(angle)*radius*(small ? .69 : 1);
      return [x,y];
    }
    const angle=branches.indexOf(s.branch)*Math.PI*2/5;
    const [r,w]=layout[s.index];
    const x=small?500+w*3.84:500+1.43*(Math.sin(angle)*r+Math.cos(angle)*w);
    const y=small?610-(r-92)*2.58:353-Math.cos(angle)*r+Math.sin(angle)*w+(s.id==='quasar-9'?15:0);
    return [x,y];
  }
  function diagram() {
    const small=compact.matches;
    for (const s of collection()) {
      const b=buttons.get(s.id);
      b.hidden=!inView(s);
      if(b.hidden) continue;
      const [x,y]=position(s,small);
      coords.set(s.id,[x,y]);
      place(b,x,y);
      const known=A.knows(partner,s), available=A.canLearn(partner,s);
      const at=rage?(s.free&&known?s.skill:-1):partner.arts.indexOf(s.name);
      b.dataset.state=known?'known':available?'ready':'locked';
      b.setAttribute('aria-label',pathName(s)+' · '+s.name+' · '+(at>=0?'Slot '+(at+1):known?'Learned':available?'Available':'Locked'));
      b.setAttribute('aria-pressed',String(s===current));
      b.tabIndex=s===current?0:-1;
      b.querySelector('i').innerHTML=at>=0?String(at+1):known?glyph('check'):available?glyph('plus'):glyph('lock');
    }
    const trace=new Set();
    function follow(s){
      if(trace.has(s.id)) return;
      trace.add(s.id);
      for(const id of s.parents) follow(A.byId.get(id));
    }
    follow(current);
    let paths='';
    for (const s of collection().filter(inView)) {
      const [x,y]=coords.get(s.id);
      for (const src of (s.parents.length?s.parents:small&&!rage?[]:[null])) {
        const [x0,y0]=src?coords.get(src):[500,353];
        const energized=(!src || A.knows(partner,A.byId.get(src)))&&A.knows(partner,s);
        const lit=trace.has(s.id);
        const d='M'+x0+' '+y0+'L'+x+' '+y;
        paths+='<path d="'+d+'" stroke="'+color(s)+'" opacity="'+(energized ? .98 : lit ? .88 : .49)+'" stroke-width="'+(small ? 4 : energized ? 3 : lit ? 2.4 : 1.65)+'"/>';
        if (lit || energized) paths+='<path d="'+d+'" class="nx-ray" stroke="#fff4db"/>';
      }
    }
    links.innerHTML=paths;
    [...signs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(rage?i===current.skill:branches[i]===current.branch)));
  }

  function setTree(berserk) {
    if(current) lastSelection[Number(rage)]=current;
    rage=berserk;
    A=rage?Wrath.tree:NoxArts;
    dialog.classList.toggle('berserk',rage);
    $('#nox-title').textContent=rage?'Berserk Arts':'Primordial Arts';
    const other=rage?'Primordial':'Berserk';
    $('#nx-core').title='Switch to '+other+' Arts (E)';
    $('#nx-core').setAttribute('aria-label',$('#nx-core').title);
    $('#nx-switch').innerHTML=glyph('eye')+other+' tree <kbd>E</kbd>';
    $('.nx-points span').textContent=rage?'Wrath points':'Skill points';
    $('.nx-points').title=rage?'Start with 3 points at level 5. Earn 1 per level up to level 20.':
      'Start with 3 points at level 5. Earn 2 per level up to level 23.';
    $('.nx-total span').textContent=rage?'Upgrades':'Learned';
    build();
    $('#nx-info').scrollTop=dialog.scrollTop=0;
    choose(lastSelection[Number(rage)]||(rage?A.nodes[0]:A.byName.get(partner.arts[0])),true);
  }
  function wrathPanel(s,known,can){
    const open=A.available(partner), move=A.skill(partner,s.skill);
    const depth=A.nodes.filter(n=>n.skill===s.skill&&!n.free&&A.knows(partner,n)).length;
    const req=$('#nx-req'), next=A.nodes[s.index+1];
    const follow=known&&s.depth<3;
    $('#nx-type').innerHTML=battleGlyph(move.glyph)+(s.free?'Berserk · Slot '+(s.skill+1):move.name+' · '+s.depth);
    $('#nx-description').textContent=s.free?move.description:s.description;
    $('.nx-help').textContent=!open?'Core of Void required':partner.level>=20?'All Wrath points earned':'+1 Wrath point per level';
    const info=!open?'Claim the Core of Void in the Castle of Nightmare':
      known?s.free?'Active during Berserk':'Upgrade active':
      !A.connected(partner,s)?'Requires '+A.byId.get(s.parents[0]).name:!can?'Requires 1 Wrath point':'Ready to unlock';
    req.innerHTML=glyph(known?'check':can?'star':'lock')+info;
    action.disabled=!follow&&!can;
    action.textContent=follow?'Inspect '+next.name:known?'Path complete':!open?'Sealed':can?'Unlock · 1 Wrath point':'Locked';
    return [['power','Power',move.power],['heart','Vamp',Math.round(move.vamp*100)+'%'],['level','Path',depth+' / 3']];
  }
  function panel() {
    const s=current, known=A.knows(partner,s),can=A.canLearn(partner,s);
    const count=rage?A.sync(partner).length:A.skills.filter(k=>A.knows(partner,k)).length;
    $('#nx-count').textContent=count+' / '+(rage?18:A.skills.length);
    $('#nx-remaining').textContent=A.points(partner);
    $('.nx-help').textContent=partner.level>=23?'All skill points earned':'+2 points per level';
    $('#nx-partner').textContent=partner.nickname+'   ·   Lv. '+partner.level;
    tone($('#nx-info'),s);
    $('#nx-name').textContent=s.name;
    const stats=rage?wrathPanel(s,known,can):normalPanel(s,known,can);
    $('.nx-stats').innerHTML=stats.map(([ico,name,val])=>`<span>${glyph(ico)}${name}<b>${val}</b></span>`).join('');
    $('#nx-refund').hidden=assigning||!A.canRefund(partner,s);
    $('#nx-kit-title').textContent=rage?'Berserk attacks':assigning?'Choose a slot for '+s.name:'Equipped skills';
    dialog.classList.toggle('assigning',assigning);
    [...slots.children].forEach((b,i)=>{
      const a=rage?A.nodes[4*i]:A.byName.get(partner.arts[i]);
      tone(b,a);
      b.setAttribute('aria-label',(assigning?'Assign to ':'Inspect ')+'slot '+(i+1)+', '+a.name);
      b.setAttribute('aria-pressed',String(rage?i===s.skill:a===s));
      b.innerHTML='<small>'+(i+1)+'</small>'+mark(a)+'<span>'+a.name+'</span>';
    });
    diagram();
  }
  function normalPanel(s,known,can){
    const at=partner.arts.indexOf(s.name);
    $('#nx-type').innerHTML=glyph(emblems[branches.indexOf(s.branch)])+label(s);
    $('#nx-description').textContent=s.description;
    const req=$('#nx-req');
    let info;
    if (assigning) info='Choose a slot below or press 1–6';
    else if (known) info=at>=0?'Equipped in slot '+(at+1):'Learned';
    else if (s.free) info='Awakens automatically at level '+s.level;
    else {
      const needs=[];
      if(partner.level<s.level) needs.push('level '+s.level);
      if(!A.connected(partner,s)) needs.push((s.parents.length>1?'either ':'')+s.parents.map(id=>A.byId.get(id).name).join(' or '));
      if(!A.points(partner)) needs.push('1 skill point');
      info=needs.length?'Requires '+needs.join(' and '):'Ready to learn';
    }
    req.innerHTML=glyph(known?'check':can?'star':'lock')+info;
    action.disabled=!known&&!can;
    action.innerHTML=assigning?'Cancel selection':at>=0?'Switch slots':known?'Equip skill':s.free?'Level '+s.level+' reward':glyph('star')+'Unlock · 1 point';
    return [['power','Power',s.power],['bolt','PP',(partner.pp[s.name]??s.pp)+' / '+s.pp],['level','Level',s.level]];
  }
  function choose(s,focus=false) {
    const changed = current!==s;
    current=s;
    assigning=false;
    tip.hidden=true;
    note.textContent='';
    panel();
    if (focus) selectedButton().focus({preventScroll:true});
    if (changed) restart();
  }
  function persist(message) {
    note.textContent=saveGame()?message:'Could not save. Changes apply to this session only.';
    panel();
  }
  function activate() {
    const s=current;
    if(rage&&A.knows(partner,s)) {
      if(s.depth<3) choose(A.nodes[s.index+1],true);
      return;
    }
    if (A.learn(partner,s)) {
      persist(s.name+' learned');
      if (!reduced.matches) selectedButton().animate([
        {scale:1,filter:'brightness(1)'},{scale:1.45,filter:'brightness(2)'},{scale:1,filter:'brightness(1)'}
      ],{duration:570,easing:'ease-out'});
      if(enhancedSfx) sound(740,.16);
    } else if (A.knows(partner,s)) {
      assigning=!assigning;note.textContent='';panel();
      if(assigning) slots.children[0].focus();
      else selectedButton().focus({preventScroll:true});
    }
  }
  function slot(i) {
    if(rage) return choose(A.nodes[i*4],true);
    if(!assigning) return choose(A.byName.get(partner.arts[i]),true);
    assigning=false;
    if(A.equip(partner,current,i)) {
      persist('Equipped in slot '+(i+1));
      if(enhancedSfx) sound(522,.1);
    } else panel();
    action.focus({preventScroll:true});
  }
  function playUI() {
    const play=$('#nx-play');
    play.innerHTML=glyph(paused?'play':'pause');
    play.title=paused?'Play animation':'Pause animation';
    play.setAttribute('aria-label',play.title);
  }
  function duration(){
    if(signature||rage&&current.skill===3) return NoxDomain.duration(rage);
    return rage?moveSpecs[pathName(current)][1]:current.ms;
  }
  const previewName=()=>signature?(rage?'Wrath Eclipse':"Nocturne’s End"):rage?pathName(current):current.name;
  function render() {
    const f=Math.min(phase,1);
    const stage=signature&&!rage?Math.max(1,primordialStage(partner)):primordialStage(partner);
    NoxStage.preview(film,current,f,{berserk:rage,signature,stage});
    $('.nx-track i').style.transform='scaleX('+f+')';
  }
  function restart(automatic=true) {
    paused=automatic && (reduced.matches||!cinematicVfx);
    phase=paused ? .53 : 0;
    last=performance.now();
    $('#nx-preview-title').textContent=dialog.classList.contains('expanded')?previewName():'Preview';
    playUI();render();
  }
  function tick(t) {
    if(!dialog.open) return;
    loop=requestAnimationFrame(tick);
    if(paused || t-last<1000/60-1) return;
    const ms=duration(),previous=phase;
    phase+=Math.max(0,Math.min(100,t-last))/ms;
    last=t;
    if(phase>1+460/ms) phase=0;
    if(phase<=1||previous<1) render();
  }
  function expand() {
    const big=dialog.classList.toggle('expanded');
    const b=$('#nx-expand');
    b.title=big?'Close preview':'Expand preview';
    b.setAttribute('aria-label',b.title);
    b.innerHTML=glyph(big?'close':'zoom');
    $('#nx-preview-title').textContent=big?previewName():'Preview';
    for(const el of dialog.querySelectorAll('button')) if(!el.closest('.nx-view')) el.inert=big;
    if(!big&&signature){
      signature=false;
      restart();
      $('#nx-ultimate').focus({preventScroll:true});
    } else b.focus({preventScroll:true});
  }
  function step(delta) {
    if(signature) return;
    const list=collection();
    choose(list[(list.indexOf(current)+delta+list.length)%list.length]);
  }
  function steer(x,y) {
    const [cx,cy]=coords.get(current.id);
    let winner=null,best=Infinity;
    for(const s of collection().filter(inView)){
      const [nx,ny]=coords.get(s.id),dx=nx-cx,dy=ny-cy;
      const forward=x*dx+y*dy, side=Math.abs(y*dx-x*dy);
      if(forward<3 || side>forward*1.9) continue;
      const cost=Math.hypot(dx,dy)+side*1.25;
      if(cost<best){winner=s;best=cost;}
    }
    if(winner) choose(winner,true);
  }
  function leave() {
    if(dialog.classList.contains('expanded')) return expand();
    if(assigning) return activate();
    cancelAnimationFrame(loop);
    dialog.close();
    overlay=fromMenu?'menu':null;
    keys.clear();
    c.focus({preventScroll:true});
  }
  function open() {
    const p=team.find(p=>p.d.id===DEV_ID);
    if(!identityReady||!developerMode||!p||state!=='world'||dialogue||evolution||primordialEvolution||dialog.open) return;
    fromMenu=overlay==='menu';
    overlay='nox';
    keys.clear();
    partner=ensureMon(p);
    current=null;
    dialog.showModal();
    dialog.scrollTop=0;
    lastSelection.fill(null);
    setTree(false);
    loop=requestAnimationFrame(tick);
  }
  const openBase=openOverlay;
  openOverlay=function(name='menu'){
    if(name==='arts') open();
    else openBase(name);
  };
  // Defer exposing the shortcut until the companion is in the active party.
  const world=overworld;
  overworld=function(t){
    world(t);
    launch.hidden=!(developerMode && !dialogue && !evolution && !primordialEvolution &&
      team.some(p=>p.d.id===DEV_ID));
  };
  const beginBase=begin;
  begin=function(...args){launch.hidden=true;return beginBase(...args);};
  const reset=document.querySelector('#reset'),resetBase=reset.onclick;
  reset.onclick=()=>{resetBase();if(state==='choose') launch.hidden=true;};
  launch.onclick=open;
  $('#nx-exit').onclick=leave;
  $('#nx-switch').onclick=$('#nx-core').onclick=()=>setTree(!rage);
  $('#nx-ultimate').onclick=()=>{
    signature=true;
    expand();
    restart(false);
  };
  $('#nx-prev').onclick=()=>step(-1);
  $('#nx-next').onclick=()=>step(1);
  $('#nx-play').onclick=()=>{paused=!paused;last=performance.now();playUI();};
  $('#nx-replay').onclick=()=>restart(false);
  $('#nx-expand').onclick=expand;
  $('#nx-refund').onclick=()=>{
    if(A.refund(partner,current)) {persist(rage?'1 Wrath point returned':'1 skill point returned');action.focus();}
  };
  action.onclick=activate;
  dialog.oncancel=e=>{e.preventDefault();leave();};
  compact.addEventListener('change',()=>{if(dialog.open) diagram();});
  reduced.addEventListener('change',()=>{if(dialog.open) restart();});
  window.addEventListener('keydown',e=>{
    if(!dialog.open) return;
    e.stopImmediatePropagation();
    const k=e.key.toLowerCase();
    if(k==='tab'||e.altKey||e.ctrlKey||e.metaKey) return;
    e.preventDefault();
    const dirs={arrowup:[0,-1],w:[0,-1],arrowright:[1,0],d:[1,0],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0]};
    if(!dirs[k] && e.repeat) return;
    if(['escape','p','m'].includes(k)) return leave();
    if(dialog.classList.contains('expanded')){
      if(k==='arrowleft') step(-1);
      if(k==='arrowright') step(1);
      if(k===' ' || k==='enter' || k==='z') document.activeElement.click();
      return;
    }
    if(k==='e') return setTree(!rage);
    if(k==='[' || k===']') return step(k==='['?-1:1);
    if(k==='enter'||k==='z'||k===' '){
      if(nodes.contains(document.activeElement)) action.click();
      else document.activeElement.click();
      return;
    }
    if(/^[1-6]$/.test(k)) {
      if(rage) return slot(+k-1);
      if(A.knows(partner,current)) {assigning=true;slot(+k-1);}
    } else if(dirs[k]) {
      if(assigning) {
        const i=[...slots.children].indexOf(document.activeElement);
        slots.children[(Math.max(0,i)+dirs[k][0]+dirs[k][1]+A.slotCount)%A.slotCount].focus();
      } else steer(...dirs[k]);
    }
  },true);
})();
