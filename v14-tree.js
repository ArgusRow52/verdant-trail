/* Full-screen constellation map. The game keeps its original P shortcut and
   menu entry. Native buttons and a modal dialog own input while the map is open. */
(() => {
  const A = NoxArts, glyph = noxGlyph;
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
      <div class="nx-points" title="Start with 3 points. Earn 2 per level up to level 24.">${glyph('star')}<b id="nx-remaining"></b><span>Skill points</span></div>
      ${icon('exit','Close skill tree (Esc)','close')}
    </div>
    <div class="nx-main">
      <div class="nx-sky">
        <div id="nx-map" role="group" aria-label="Choose a skill">
          <canvas width="1600" height="1104" id="nx-dust" aria-hidden="true"></canvas>
          <div id="nx-signs"></div>
          <svg viewBox="0 0 1000 690" id="nx-links" aria-hidden="true" preserveAspectRatio="none"></svg>
          <div id="nx-core" aria-hidden="true">
            <svg viewBox="-70 -70 140 140">
              <defs><radialGradient id="nx-eclipse" cx=".38" cy=".26" r=".78"><stop stop-color="#582c25"/><stop offset=".6" stop-color="#1d141c"/><stop offset="1" stop-color="#080816"/></radialGradient></defs>
              <g fill="none" stroke="#ffda91" stroke-width="1"><circle r="51"/><circle r="48" stroke-dasharray="1 3"/><circle r="58" opacity=".55"/>
                <path d="M0 -68L32 -32 68 0 32 32 0 68 -32 32 -68 0 -32 -32Z"/>
                <path d="M0 -57L42 -42 57 0 42 42 0 57 -42 42 -57 0 -42 -42Z" opacity=".6"/>
                <circle r="39" fill="url(#nx-eclipse)" stroke-width="2"/>
              </g>
              <path fill="#ffe4b2" d="M0 -37L6 -7 28 0 6 7 0 37 -6 7 -28 0 -6 -7Z"/>
              <path fill="#ff9e41" stroke="#ffde86" d="M0 -15L10 0 0 15 -10 0Z"/>
              <path fill="#2f1520" d="M0 -10L5 0 0 10 -5 0Z"/>
            </svg>
          </div>
          <div id="nx-nodes"></div>
          <div id="nx-tip" role="tooltip" hidden></div>
        </div>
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
        <div class="nx-kit-label"><span id="nx-kit-title">Equipped skills</span><span class="nx-line"></span><span class="nx-help">+2 points per level</span></div>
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
  const tone = (el,s) => el.style.setProperty('--tone',s.color);
  const selectedButton = () => buttons.get(current.id);
  const first = branch => A.byId.get(branch+'-0');
  const inView = s => !compact.matches || s.branch===current.branch;

  // Cached ink and stardust, with astrolabe divisions behind the five paths.
  function sky() {
    const ctx=$('#nx-dust').getContext('2d'), tau=Math.PI*2;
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
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      ctx.save();ctx.scale(1.43,1);ctx.rotate(a);
      const gradient=ctx.createRadialGradient(0,-214,0,0,-214,208);
      const color=A.colors[branches[i]];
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
    for(let i=0;i<5;i++){
      const a=(i+.5)*tau/5;
      ctx.beginPath();ctx.moveTo(Math.sin(a)*105,-Math.cos(a)*76);
      ctx.lineTo(Math.sin(a)*450,-Math.cos(a)*315);ctx.stroke();
    }
  }

  function build() {
    sky();
    for (const [i,branch] of branches.entries()) {
      const sign=document.createElement('button');
      sign.className='nx-sign';
      sign.innerHTML=glyph(emblems[i])+label(first(branch));
      tone(sign,first(branch));
      place(sign,...labels[i]);
      sign.onclick=()=>choose(first(branch),true);
      signs.append(sign);
    }
    for (const s of A.skills) {
      const b=document.createElement('button');
      b.className='nx-node'+(s.index===9?' ultimate':'');
      b.innerHTML='<span>'+glyph(s)+'</span><i></i>';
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
    for(let i=0;i<4;i++){
      const b=document.createElement('button');
      b.onclick=()=>slot(i);
      slots.append(b);
    }
  }
  function diagram() {
    const small=compact.matches;
    for (const s of A.skills) {
      const b=buttons.get(s.id);
      b.hidden=!inView(s);
      if(b.hidden) continue;
      const angle=branches.indexOf(s.branch)*Math.PI*2/5;
      const [r,w]=layout[s.index];
      const x=small?500+w*3.48:500+1.43*(Math.sin(angle)*r+Math.cos(angle)*w);
      const y=small?610-(r-92)*2.58:353-Math.cos(angle)*r+Math.sin(angle)*w+
        (s.id==='quasar-9'?15:0);
      coords.set(s.id,[x,y]);
      place(b,x,y);
      const known=A.knows(partner,s), available=A.canLearn(partner,s);
      const at=partner.arts.indexOf(s.name);
      b.dataset.state=known?'known':available?'ready':'locked';
      b.setAttribute('aria-label',label(s)+' · '+s.name+' · '+(at>=0?'Slot '+(at+1):known?'Learned':available?'Available':'Locked'));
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
    for (const s of A.skills.filter(inView)) {
      const [x,y]=coords.get(s.id);
      for (const src of (s.parents.length?s.parents:small?[]:[null])) {
        const [x0,y0]=src?coords.get(src):[500,353];
        const energized=(!src || A.knows(partner,A.byId.get(src)))&&A.knows(partner,s);
        const lit=trace.has(s.id);
        const d='M'+x0+' '+y0+'L'+x+' '+y;
        paths+='<path d="'+d+'" stroke="'+s.color+'" opacity="'+(energized ? .98 : lit ? .88 : .49)+'" stroke-width="'+(small ? 4 : energized ? 3 : lit ? 2.4 : 1.65)+'"/>';
        if (lit || energized) paths+='<path d="'+d+'" class="nx-ray" stroke="#fff4db"/>';
      }
    }
    links.innerHTML=paths;
    [...signs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(branches[i]===current.branch)));
  }

  function panel() {
    const s=current, at=partner.arts.indexOf(s.name), known=A.knows(partner,s);
    const count=A.skills.filter(k=>A.knows(partner,k)).length;
    $('#nx-count').textContent=count+' / 50';
    $('#nx-remaining').textContent=A.points(partner);
    $('.nx-help').textContent=partner.level>=24?'All skill points earned':'+2 points per level';
    $('#nx-partner').textContent=partner.nickname+'   ·   Lv. '+partner.level;
    tone($('#nx-info'),s);
    $('#nx-name').textContent=s.name;
    $('#nx-type').innerHTML=glyph(emblems[branches.indexOf(s.branch)])+label(s);
    const stats=[['power','Power',s.power],['bolt','PP',(partner.pp[s.name]??s.pp)+' / '+s.pp],['level','Level',s.level]];
    $('.nx-stats').innerHTML=stats.map(([ico,name,val])=>`<span>${glyph(ico)}${name}<b>${val}</b></span>`).join('');
    $('#nx-description').textContent=s.description;
    const can=A.canLearn(partner,s);
    const req=$('#nx-req');
    let info;
    if (assigning) info='Choose a slot below or press 1–4';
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
    $('#nx-refund').hidden=assigning||!A.canRefund(partner,s);
    $('#nx-kit-title').textContent=assigning?'Choose a slot for '+s.name:'Equipped skills';
    dialog.classList.toggle('assigning',assigning);
    partner.arts.forEach((n,i)=>{
      const b=slots.children[i], a=A.byName.get(n);
      tone(b,a);
      b.setAttribute('aria-label',(assigning?'Assign to ':'Inspect ')+'slot '+(i+1)+', '+n);
      b.setAttribute('aria-pressed',String(n===s.name));
      b.innerHTML='<small>'+(i+1)+'</small>'+glyph(a)+'<span>'+n+'</span>';
    });
    diagram();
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
  function render() {
    NoxStage.preview(film,current,phase);
    $('.nx-track i').style.transform='scaleX('+phase+')';
  }
  function restart(automatic=true) {
    paused=automatic && (reduced.matches||!cinematicVfx);
    phase=paused ? .53 : 0;
    last=performance.now();
    $('#nx-preview-title').textContent=dialog.classList.contains('expanded')?current.name:'Preview';
    playUI();render();
  }
  function tick(t) {
    if(!dialog.open) return;
    loop=requestAnimationFrame(tick);
    if(paused || t-last<1000/60-1) return;
    phase+=Math.max(0,Math.min(100,t-last))/current.ms;
    last=t;
    if(phase>1+460/current.ms) phase=0;
    if (phase<=1) render();
    else if (phase-(100/current.ms)<=1) {
      NoxStage.preview(film,current,1);
      $('.nx-track i').style.transform='scaleX(1)';
    }
  }
  function expand() {
    const big=dialog.classList.toggle('expanded');
    const b=$('#nx-expand');
    b.title=big?'Close preview':'Expand preview';
    b.setAttribute('aria-label',b.title);
    b.innerHTML=glyph(big?'close':'zoom');
    $('#nx-preview-title').textContent=big?current.name:'Preview';
    for(const el of dialog.querySelectorAll('button')) if(!el.closest('.nx-view')) el.inert=big;
    b.focus({preventScroll:true});
  }
  function step(delta) {
    const list=A.skills;
    choose(list[(list.indexOf(current)+delta+list.length)%list.length]);
  }
  function steer(x,y) {
    const [cx,cy]=coords.get(current.id);
    let winner=null,best=Infinity;
    for(const s of A.skills.filter(inView)){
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
    if(!buttons.size) build();
    fromMenu=overlay==='menu';
    overlay='nox';
    keys.clear();
    partner=ensureMon(p);
    current=null;
    dialog.showModal();
    dialog.scrollTop=0;
    choose(A.byName.get(p.arts[0]),true);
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
  $('#nx-prev').onclick=()=>step(-1);
  $('#nx-next').onclick=()=>step(1);
  $('#nx-play').onclick=()=>{paused=!paused;last=performance.now();playUI();};
  $('#nx-replay').onclick=()=>restart(false);
  $('#nx-expand').onclick=expand;
  $('#nx-refund').onclick=()=>{
    if(A.refund(partner,current)) {persist('1 skill point returned');action.focus();}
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
    if(k==='[' || k===']') return step(k==='['?-1:1);
    if(k==='enter'||k==='z'||k===' '){
      if(nodes.contains(document.activeElement)) action.click();
      else document.activeElement.click();
      return;
    }
    if(/^[1-4]$/.test(k)) {
      if(A.knows(partner,current)) {assigning=true;slot(+k-1);}
    } else if(dirs[k]) {
      if(assigning) {
        const i=[...slots.children].indexOf(document.activeElement);
        slots.children[(Math.max(0,i)+dirs[k][0]+dirs[k][1]+4)%4].focus();
      } else steer(...dirs[k]);
    }
  },true);
})();
