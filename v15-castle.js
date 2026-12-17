/* Castle of Nightmare. The west wing and the Core share one quest seal.
   Shadow encounters use the trainer battle rules but never enter the species dex. */
const NightmareCastle = (() => {
  const hall = 'nightmare', wing = 'keywing';
  const inCastle = id => id === hall || id === wing;
  const boss = {id:'key-master', name:'Key Master', type:'Dark', hp:114, color:'#fcba61',
    moves:[['Dark Pulse','ghost',14],['Night Shade','ghost',13],
           ['Shadow Ball','ghost',12],['Iron Tail','normal',11]]};
  const guard = {id:'void-sentry', name:'Void Sentry', type:'Ghost', hp:50, color:'#9270fd',
    moves:[['Shadow Ball','ghost',10],['Dark Pulse','ghost',9],['Lick','ghost',7],['Night Shade','ghost',8]]};
  const isShadow = d => d===boss || d===guard;
  function newId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  }
  function restore(record) {
    const key = record?.key===true;
    const core = key && record.core===true;
    const id = record?.runId;
    return {seen:key || record?.seen===true, guards:key?3:(record?.guards & 3), key, core,
      runId:core ? (typeof id==='string' && /^[a-z0-9-]{4,96}$/i.test(id) ? id : newId()) : ''};
  }
  let quest = restore(), encounter = null, endingDialogue = null, demoFinaleSeen=false;
  const ending=document.querySelector('#demo-end'),keepExploring=document.querySelector('#demo-continue');
  const endOverlay='demo-end';
  function leaveEnding(){
    if(overlay===endOverlay)overlay=null;
    keys.clear();
    if(ending.open)ending.close();
    c.focus({preventScroll:true});
  }
  keepExploring.onclick=leaveEnding;
  ending.onclose=()=>{if(overlay===endOverlay)overlay=null;keys.clear();};
  ending.addEventListener('cancel',event=>{event.preventDefault();leaveEnding();});
  window.addEventListener('keydown',event=>{
    if(!ending.open)return;
    event.stopImmediatePropagation();
    if(event.key==='Tab')return;
    event.preventDefault();
    if(!event.repeat&&['z','enter','escape',' '].includes(event.key.toLowerCase()))leaveEnding();
  },true);
  const oldDrawOverlay=drawOverlay;
  drawOverlay=function(t){if(overlay!==endOverlay)oldDrawOverlay(t);};
  const oldAdvanceDialogue=advanceDialogue;
  advanceDialogue=function(){
    const epilogue=endingDialogue&&dialogue===endingDialogue;
    oldAdvanceDialogue();
    if(!epilogue||dialogue)return;
    endingDialogue=null;
    demoFinaleSeen=true;
    const saved=saveGame();
    document.querySelector('#demo-note').textContent=saved
      ?'Mewtwo is at peace. The trail beyond the sanctuary is still yours to explore.'
      :'Mewtwo is at peace. Browser storage is unavailable, so this ending was not saved.';
    overlay=endOverlay;keys.clear();
    ending.showModal();
    keepExploring.focus({preventScroll:true});
  };
  function playEpilogue(lines){
    showDialogue([...lines,
      'Mewtwo: You came for a battle, but you fought beside your partner.',
      'The stones rise in silence. Moonlight falls across the altar.',
      quest.core?'The Core beats once. Beyond the mountains, a red light answers.':
        'Beyond the mountains, a red light rises. Your partner turns toward it.']);
    endingDialogue=dialogue;
  }
  const pack = packProgress, unpack = unpackProgress;
  packProgress = () => ({...pack(), nightmare:{...quest},demoFinaleSeen});
  unpackProgress = data => {
    unpack(data);
    if(ending.open)leaveEnding();
    quest = restore(data.nightmare);
    demoFinaleSeen=legendDefeated&&data.demoFinaleSeen===true;
    encounter = null;endingDialogue=null;
  };
  const reset = document.querySelector('#reset'), resetGame = reset.onclick;
  reset.onclick = () => {
    resetGame();
    if (state==='choose') {if(ending.open)leaveEnding();quest=restore();encounter=null;endingDialogue=null;demoFinaleSeen=false;}
  };
  function progress() {
    if(!quest.seen) return '';
    if(quest.core) return 'Core of Void claimed  /  Seek Mewtwo north of Moonlight Lake';
    if(quest.key) return 'Nightmare Key  /  Open the northern shrine';
    return 'Castle of Nightmare  /  Seek the Key Master west';
  }
  const oldRows = overlayRows;
  overlayRows = function() {
    const rows = oldRows();
    if (overlay==='quest' && quest.seen) rows.splice(rows.length-1,0,progress());
    if (overlay==='quest' && demoFinaleSeen) rows.splice(rows.length-1,0,'Demo complete  /  Mewtwo encountered');
    return rows;
  };

  // The same footprints drive both collision and the visible paving.
  regions[hall]={name:'CASTLE OF NIGHTMARE',weather:'indoor',spawn:[14,14],species:[]};
  regions[wing]={name:'WEST WING',weather:'indoor',spawn:[27,9],species:[]};
  exits05.cave.push({x:14,y:1,to:hall,spawn:[14,14],label:'Nightmare'});
  exits05[hall]=[
    {x:14,y:16,to:'cave',spawn:[14,2],label:'Cave'},
    {x:1,y:9,to:wing,spawn:[27,9],label:'West Wing'}
  ];
  exits05[wing]=[{x:28,y:9,to:hall,spawn:[2,9],label:'Great Hall'}];
  const oldMap=areaMap;
  areaMap = function(id) {
    if (!inCastle(id)) return oldMap(id);
    const grid=Array.from({length:MH},()=>Array(MW).fill('wall'));
    const floor=(l,t,w,h,kind='slate')=>{
      for(let y=t;y<t+h;y++) for(let x=l;x<l+w;x++) grid[y][x]=kind;
    };
    if(id===hall){
      floor(1,9,26,1,'bridge');
      floor(1,8,4,3);
      floor(22,7,5,5);
      floor(11,5,7,8);
      floor(12,13,5,3);
      floor(13,16,3,1);
      floor(13,6,3,11,'velvet');
    } else {
      floor(13,9,16,1,'bridge');
      floor(25,8,4,3);
      floor(3,6,11,7);
      floor(5,5,7,9);
      floor(7,6,3,7,'velvet');
      floor(10,9,4,1,'velvet');
    }
    return grid;
  };
  function actors() {
    const list=[];
    if (region===hall) {
      list.push({x:14,y:6,kind:'core',role:'core'},{x:24,y:9,kind:'spring',role:'spring'});
      if(!(quest.guards&1)) list.push({x:8,y:9,kind:'sentry',role:'sentry',bit:1});
    }
    if (region===wing) {
      if(!(quest.guards&2)) list.push({x:18,y:9,kind:'sentry',role:'sentry',bit:2});
      if(!quest.key) list.push({x:8,y:6,kind:'master',role:'master'});
    }
    return list;
  }
  const oldNPCs=worldNPCs, oldTravel=travel;
  worldNPCs = () => inCastle(region) ? actors() : oldNPCs();
  travel = function(id,spawn,silent=false){
    const success=oldTravel(id,spawn,silent);
    if(success && inCastle(id)) {
      const firstVisit=!quest.seen;
      quest.seen=true;
      if(!silent){
        noticeUntil=0;
        if(firstVisit) showDialogue([
          'A memory stirs behind the stained glass.',
          'The west wing belongs to the Key Master.',
          'Touch the blue flame in the east to recover.',
          'Press Z beside a shadow to challenge it.'
        ]);
      }
    }
    return success;
  };
  const oldMark=markSeen, oldInteract=npcInteract;
  markSeen = function(d){if(!isShadow(d)) oldMark(d);};
  npcInteract = function(n){
    if(n.role==='ranger') {
      showDialogue(['The cave is north through the fog.',
        'At its far north wall, a violet arch just appeared.']);
      return;
    }
    if(n.role==='legend'&&region==='sanctuary'&&legendDefeated&&!demoFinaleSeen){
      playEpilogue(['The sanctuary remembers your encounter with Mewtwo.']);
      return;
    }
    if(!inCastle(region)) return oldInteract(n);
    if(n.role==='spring'){
      team.forEach(restoreMon);
      showDialogue('The blue flame restores your party’s HP, PP and senses.');
      sound(666,.2);
    } else if(n.role==='core'){
      if(quest.core)return showDialogue(['The empty shrine hums in time with your heartbeat.',
        'A vision returns: the Ancient Sanctuary north of Moonlight Lake.']);
      if(!quest.key) return showDialogue(['A golden lock binds the Core of Void.',
        'Defeat the Key Master in the west wing.']);
      quest.core=true;
      quest.runId=newId();
      const lines=['The Nightmare Key dissolves. You take the Core of Void.'];
      if(developerMode)lines.push('Two names surface in the glass. Sin of Wrath. Vamp.');
      if(!saveGame()) lines.push('Storage unavailable. Save again from the trainer menu.');
      lines.push('The Core reflects a still lake under moonlight.',
        'Find Mewtwo in the Ancient Sanctuary, north of Moonlight Lake.',
        'Earn the Verdant Badge if the sanctuary seal is still closed.');
      showDialogue(lines);
      sound(110,.5);
    } else if(n.role==='sentry' || n.role==='master') {
      const monster=n.role==='master'?boss:guard;
      keys.clear();
      begin(monster,true);
      encounter={monster,bit:n.bit,seq};
      const call=monster===boss?'The Key Master raises the Nightmare Key!':'A living shadow bars the bridge!';
      msg=call;
      later(()=>{if(!busy && encounter?.seq===seq) msg=call;},1052);
    }
  };
  const oldFinish=finish;
  finish = function(message,won){
    const captured=message.startsWith('Caught ');
    const finale=challengeRole==='legend'&&enemy?.d===mewtwo&&!legendDefeated&&
      ((won&&foeHP<=0)||captured);
    const finaleSeq=seq;
    const fight=encounter;
    encounter=null;
    const victory=won && fight && fight.seq===seq && enemy?.d===fight.monster && foeHP<=0;
    if(victory) {
      if(fight.monster===boss) {
        quest.key=true;
        message='The Key Master falls. Nightmare Key acquired!';
      } else {
        quest.guards|=fight.bit;
        message='The shadow dissolves. The bridge is clear!';
      }
    }
    oldFinish(message,won);
    if(finale) setTimeout(()=>{
      if(seq!==finaleSeq+1||state!=='world'||region!=='sanctuary'||!legendDefeated)return;
      if(!saveGame())alert('Storage unavailable. Use Save adventure to retry.');
      playEpilogue([captured?'Mewtwo lowers its eyes and accepts your bond.':
        'Mewtwo lowers its hand. The pressure in the room fades.']);
    },1010);
    if(victory) {
      // The v1.0 victory animation returns to the world after one second.
      // Check the battle token so a quit or load cannot write a different run.
      setTimeout(()=>{
        if(seq!==fight.seq+1 || state!=='world' || !inCastle(region)) return;
        if(!saveGame()) alert('Storage unavailable. Use Save adventure to retry.');
        if(fight.monster===boss && !overlay && !dialogue && !evolution && !primordialEvolution) {
          keys.clear();
          showDialogue(['The Nightmare Key is yours.',
            'Return east and open the shrine at the north end of the hall.']);
        }
      },1010);
    }
  };

  // Painted once per room. Animated lamps, eyes and actors live on top.
  const gold='#f7ca72', bone='#fff5cc', basalt='#171533', violet='#a486ff', ink='#09091e';
  const {sin,cos,PI}=Math, tau=PI*2;
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function polygon(points,color,edge,width=1){
    g.beginPath();g.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();
    g.fillStyle=color;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
  }
  function gradient(x,y,w,h,stops){
    const paint=g.createLinearGradient(x,y,x,y+h);
    stops.forEach((color,i)=>paint.addColorStop(i/(stops.length-1),color));
    r(x,y,w,h,paint);
  }
  function jewel(x,y,w,h,body,rim){
    polygon([x,y-h,x+w,y,x,y+h,x-w,y],body,rim);
  }
  function at(x,y,fn,scale=1) {
    g.save();g.translate(x,y);g.scale(scale,scale);
    fn();g.restore();
  }
  function windowGlass(x,y,scale,warm=false) {
    at(x,y,()=>{
      const frame=warm?'#b78365':'#776baf', light=warm?'#ffb26a':'#b499ff';
      const shade=warm?'#681d41':'#482986';
      polygon([-23,0,-23,-38,-16,-51,0,-68,16,-51,23,-38,23,0],ink,frame,2);
      polygon([-18,-4,-18,-34,-13,-46,0,-60,13,-46,18,-34,18,-4],shade,frame);
      jewel(0,-39,12,19,light,ink);
      for(const dx of [-12,0,12]){
        jewel(dx,-17,5,13,light,ink);
        jewel(dx,-17,2,6,bone);
      }
      for(let j=0;j<6;j++){
        const a=j*tau/6;
        ellipse(6*cos(a),-39+6*sin(a),3.5,3.5,shade);
      }
      ellipse(0,-39,3,3,bone);
      r(-18,-30,36,2,ink);
      for(const offset of [-7,5]) r(offset,-29,2,26,ink);
      r(-26,0,52,3,frame);r(-24,3,48,4,basalt);
      vglow(0,-28,55,light,.31);
    },scale);
  }
  function column(x,y,h){
    gradient(x-9,y-h,18,h,['#3a3568','#191933','#2c2548']);
    for(const dx of [-9,-5,5,8])r(x+dx,y-h,1,h,'#544c83');
    for(let i=0;i<3;i++){
      const w=12+i*2;
      r(x-w,y-11+i*4,w*2,4,basalt);
      r(x-w,y-11+i*4,w*2,1,'#544d82');
    }
    jewel(x,y-23,5,10,ink,'#645389');
  }
  function hangingKey(x,y,angle,scale=1,color=gold) {
    at(x,y,()=>{
      g.rotate(angle);
      voval(0,0,5,5,color,2.2);
      r(-1,5,2,19,color);
      r(1,18,5,2,color);r(1,22,4,2,color);
      r(-3,8,6,2,color);
    },scale);
  }
  function banner(x,y,color){
    at(x,y,()=>{
      polygon([-15,0,15,0,15,43,0,60,-15,43],color,'#8b5c61');
      polygon([-11,0,11,0,11,42,0,53,-11,42],color,'#bd8b63');
      r(-19,0,38,3,gold);
      hangingKey(0,20,0,.91);
      jewel(0,60,2,3,gold);
    });
  }
  function firmament(width,height,warm=false){
    gradient(0,0,width,height,warm?['#1c0a28','#642653','#251a3b',ink]:['#090c29','#2c2053','#191333',ink]);
    for(let i=0;i<150;i++){
      const x=rand(i+593)*width,y=rand(i+4)*height;
      r(x,y,i%13===0?2:1,1,i%8===0?'#dec2ec':'#6f568d');
    }
    for(let i=0;i<2;i++){
      for(let j=0;j<25;j++){
        const x=j*23-5, y=90+38*i+rand(j+i*8)*54;
        const shade=i?'#0f0f2a':'#1e193e';
        const h=14+rand(j+i*68)*48;
        r(x,y,25,height-y,shade);
        polygon([x,y,x+9,y-h,x+18,y],shade);
        r(x+8,y-h-6,1,12,shade);
        for(let n=0;n<3;n++) if((j+n+i)%3!==1) r(x+6+n*5,y+3+rand(j)*8,2,5,'#614268');
      }
    }
    for(const x of [18,95,164,300,375,464]){
      const length=20+Math.round(rand(x)*31);
      for(let j=0;j<length;j+=5) voval(x,j,1.6,3,'#595579',1);
      hangingKey(x,length,.13*cos(x),.7,'#cb9a74');
    }
  }
  function pave(grid,x,y,kind){
    const X=x*T,Y=y*T, upper=grid[y-1][x]==='wall', lower=grid[y+1][x]==='wall';
    const n=rand(x*17+y);
    if(lower) {
      gradient(X,Y+16,16,30,['#1d1938','#0b0a2200']);
      r(X,Y+16,16,3,'#292039');
      r(X,Y+19,16,1,'#191431');
      if(x%3===0) {
        r(X+3,Y+20,7,12,'#252243');
        jewel(X+6,Y+32,3,8,'#252243');
      }
    }
    r(X,Y,16,16,n>.76?'#52466a':n>.31?'#453d60':'#3f385d');
    r(X+15,Y,1,16,'#201f3b');r(X,Y+15,15,1,'#211d37');
    r(X+1,Y,14,1,'#675b83');r(X,Y+1,1,14,'#564e76');
    r(X+3+n*4,Y+4+n*5,5,1,'#352c50');
    if(kind==='velvet'){
      r(X,Y,16,16,'#772955');
      r(X,Y+2,16,2,'#712447');
      if(grid[y][x-1]!=='velvet'){r(X,Y,3,16,'#c59661');r(X+4,Y,1,16,'#bd6465');}
      if(grid[y][x+1]!=='velvet'){r(X+13,Y,3,16,'#c59661');r(X+11,Y,1,16,'#bd6465');}
      if((x+y)%2===0) jewel(X+8,Y+8,3,5,'#963f58');
    }
    if(kind==='bridge'){
      r(X,Y,16,2,'#99809d');r(X,Y+14,16,1,'#876379');
      r(X+6,Y+4,3,7,'#554668');
    }
    if(upper)r(X,Y,16,1,'#b297a2');
    if(lower)r(X,Y+15,16,1,'#c68471');
    if(grid[y][x-1]==='wall')r(X,Y,1,16,'#b28881');
    if(grid[y][x+1]==='wall')r(X+15,Y,1,16,'#b28881');
  }
  function room(id){
    const warm=id===wing;
    firmament(W,288,warm);
    if(warm){
      vglow(303,56,112,'#ef8361',.52);
      ellipse(303,56,33,33,'#ffbd76');
      ellipse(310,50,30,30,'#512441');
      for(let n=0;n<3;n++) voval(303,56,40+n*7,40+n*7,'#ffc280',.7,.45-n*.1);
      windowGlass(136,77,1.4,true);
      for(const x of [33,232,399,472])column(x,119,121);
      for(const x of [78,194,432])banner(x,-3,'#6e244c');
      for(const x of [57,215])windowGlass(x,110,.65,true);
    } else {
      for(const x of [38,104,178,287,358,456]) column(x,108,110);
      for(const x of [67,394])windowGlass(x,94,1.12);
      for(const x of [140,321])banner(x,7,'#631e4d');
      windowGlass(232,78,1.29);
    }
    for(let i=0;i<10;i++){
      const x=i*52, y=240+13*sin(i*2.3);
      const col='#0b0a22';
      polygon([x-18,288,x-4,y+20,x,y-42,x+5,y+6,x+16,288],col);
      r(x-1,y-57,2,25,col);
      r(x-4,y-50,8,2,col);
    }
    const grid=areaMap(id);
    for(let y=1;y<MH-1;y++) for(let x=1;x<MW-1;x++) {
      if(grid[y][x]!=='wall') pave(grid,x,y,grid[y][x]);
    }
    const sx=warm?136:232;
    for(let i=0;i<3;i++) {
      r(sx-26+i*3,117-i*6,52-i*6,6,'#24213e');
      r(sx-26+i*3,117-i*6,52-i*6,1,'#af8b88');
    }
    r(sx-10,99,20,10,'#3e2f54');r(sx-14,95,28,5,'#95647e');
    r(sx-14,95,28,1,gold);jewel(sx,104,3,5,'#752a4d',gold);
    if(!warm){
      for(const x of [199,265]) {
        for(const y of [218,232,246]) {r(x-3,y,6,2,'#8d6572');}
      }
    }
  }

  const cached=new Map();
  function layer(key,width,height,paint){
    if(!cached.has(key)){
      const image=document.createElement('canvas');
      image.width=width;image.height=height;
      const prior=g;
      try{
        g=image.getContext('2d');
        g.imageSmoothingEnabled=false;
        paint();
      } finally {g=prior;}
      cached.set(key,image);
    }
    return cached.get(key);
  }

  function brazier(x,y,t,color){
    at(x,y,()=>{
      r(-3,-6,6,6,'#635078');r(-5,-2,10,2,'#9a776f');
      polygon([-7,-13,7,-13,3,-6,-3,-6],'#402c47',gold);
      for(let j=-1;j<=1;j++){
        const sway=sin(t/180+x+j*1.3)*2;
        const h=10+3*cos(x+j*2+t/110);
        polygon([j*3-3,-13,j*3+sway,-13-h,j*3+3,-13],color);
      }
      r(-1,-19,3,6,bone);
      vglow(0,-16,29,color,.48+.06*cos(t/220+x));
    });
  }
  function apparition(x,y,t,scale){
    at(x,y,()=>{
      const sway=sin(t/1050+x);
      polygon([-8,18,-9,2,-6,-9,-2,-14,4,-12,8,-5,8,7,
        11+sway*5,26,1,17,3,25,-4,17,-9,24],ink);
      for(const dir of [-1,1]){
        polygon([dir*6,4,dir*14,8,dir*20,5+sway*4,dir*12,15,dir*7,13],ink);
        if(sin(t/870+x)>.1)r(dir*3-1,-4,2,1,'#ffa2c4');
      }
    },scale);
  }
  function haunt(t){
    const warm=region===wing;
    g.drawImage(layer(region,W,288,()=>room(region)),0,0);
    for(const [x,y] of warm?[[49,69],[273,109],[349,95],[390,166],[25,203],
      [122,253],[234,234],[308,219],[370,251],[448,200]] :
      [[20,114],[96,107],[147,187],[318,124],[439,88],[465,207],
       [19,224],[96,249],[166,237],[293,217],[360,248],[401,226]]) {
      apparition(x+4*cos(t/890+y),y+4*sin(t/550+x),t,.5+rand(y)*.5);
    }
    const col=warm?'#ff8a4d':violet;
    for(const [x,y] of warm?[[61,116],[212,116],[63,204],[214,204],[399,138],[470,138]]:
      [[186,111],[277,111],[186,203],[277,203],[28,131],[55,131],[358,128],[427,128]]) {
      brazier(x,y,t,col);
    }
    for(let i=0;i<70;i++){
      const f=(rand(i)+t*.00019)%1;
      const x=rand(i+953)*W+4*sin(i+f*6),y=rand(i*14)*209+68-43*f;
      vdisk(x,y,1,1,i%5===0?gold:col,.6*sin(f*PI));
    }
    if(warm && quest.key) vglow(136,90,44,'#f6c270',.18);
  }
  function gate(t) {
    at(232,29,()=>{
      for(const d of [-1,1]){
        r(d*20-3,-15,6,21,basalt);
        r(d*20-4,-17,8,2,gold);
        r(d*20-4,4,8,3,'#b99979');
      }
      polygon([-15,4,-15,-10,-7,-19,0,-23,7,-19,15,-10,15,4],ink,'#aa96ec',2);
      for(let i=0;i<3;i++){
        voval(0,-6,6+i*2,9+i*2,'#b780ff',1,.6+.29*sin(t/400+i));
      }
      hangingKey(0,-10,0,.5);
      vglow(0,-6,27,'#774dcc',.39);
    },.67);
  }
  function pedestal(x,y,t) {
    at(x,y,()=>{
      const rise=3*sin(t/400);
      if(quest.core) {
        vglow(0,-6,13,'#f2b856',.24);
        return;
      }
      const color=quest.key?'#fe5376':'#be91ff';
      vglow(0,-12+rise,35,color,.4);
      voval(0,-12+rise,15,6,color,1,.92,t/1200);
      voval(0,-12+rise,15,6,color,1,.72,-t/1200);
      jewel(0,-12+rise,7,10,ink,color);
      jewel(0,-12+rise,3,6,color);
      if(!quest.key) {
        for(let j=-4;j<=4;j++){
          voval(j*3,Math.abs(j)*-2-1,2.4,1.7,gold,1,1,j*1);
        }
        voval(0,-5,3,4,gold,1.5);
        r(-5,-4,10,8,gold);
        r(-1,-2,2,4,ink);
      }
    });
  }
  function waypoints(t){
    for(const e of exits05[region]){
      const x=e.x*T+8,y=e.y*T+8;
      const down=e.y===16, sign=e.x<14?-1:1;
      r(x-8,y-4,16,10,'#342c4e');
      const dx=Math.round(1.6*sin(t/325));
      if(down) vline([[x-5,y-2+dx],[x,y+3+dx],[x+5,y-2+dx]],gold,2);
      else vline([[x-sign*2+dx,y-4],[x+sign*3+dx,y],[x-sign*2+dx,y+4]],gold,2);
    }
  }
  const oldTile=tile, oldPerson=person, oldWeather=drawWeather;
  let clock=0;
  tile = function(x,y,kind,t) {
    if(!inCastle(region))return oldTile(x,y,kind,t);
    if(x===0 && y===0) {
      clock=motion?.matches ? 420 : t;
      haunt(clock);
    }
  };
  person = function(x,y,dir,step,kind) {
    const px=x*T+8,py=y*T+8;
    if(!inCastle(region) || kind==='player') return oldPerson(x,y,dir,step,kind);
    if(kind==='core') return pedestal(px,py,clock);
    if(kind==='spring'){
      brazier(px,py+5,clock,'#52e8ff');
      vline([[px-3,py-22],[px+3,py-22]],'#d0f7ff',2);
      vline([[px,py-25],[px,py-19]],'#d0f7ff',2);
      return;
    }
    if(kind==='sentry' || kind==='master'){
      const king=kind==='master', size=king?45:30;
      ellipse(px,py+5,king?16:10,4,ink);
      shade(king,px,py+6,size,clock,0,0);
      return;
    }
    oldPerson(x,y,dir,step,kind);
  };
  drawWeather = function(t){
    if(!inCastle(region)){
      oldWeather(t);
      if(region==='cave')gate(motion?.matches?0:t);
      return;
    }
    waypoints(clock);
    const npc=actors().find(near05);
    if(npc && !dialogue && !overlay && t>=noticeUntil){
      const prompts={master:'Challenge the Key Master',sentry:'Confront the Void Sentry',
        core:quest.core?'Inspect the shrine':quest.key?'Take the Core of Void':'Inspect the seal',
        spring:'Restore your team'};
      const hint='Z   '+prompts[npc.role];
      const width=hint.length*6+20;
      r(240-width/2,230,width,19,ink);
      r(240-width/2,230,width,1,gold);
      text(hint,240,243,bone,10,'center');
    }
  };

  // Two original silhouettes. Body sway, articulated talons and orbiting keys
  // are sampled at battle time, so entrance scaling cannot desync the limbs.
  function shade(king,x,feet,size,t,rush,hit) {
    if(size<.1) return;
    const trim=king?gold:'#ac96ff', accent=king?'#f84d66':'#d57eff';
    const silk=king?'#581739':'#332061';
    const drift=motion?.matches?0:sin(t/340)*2.4;
    at(x,feet,()=>{
      g.translate(0,-4-drift);
      vglow(0,-46,57,accent,.38+hit*.3);
      if(king){
        for(let i=0;i<2;i++) voval(0,-62,33+i*4,33+i*4,trim,1,.7);
        for(let i=0;i<10;i++){
          const a=i*tau/10+t/3500;
          const X=36*cos(a),Y=-62+36*sin(a);
          if(i%2) hangingKey(X,Y,a-PI/2,.55,trim);
          else jewel(X,Y,3,4,trim,ink);
        }
      }
      for(const s of [-1,1]){
        g.save();g.scale(s,1);
        const bend=sin(t/350+s)*6;
        polygon([4,-49,27,-54,28,-37,34,-18,47+bend,-7,27,-11,
          31,-3,18,-11,12,0,2,-10,-1,-6,-2,-38],ink,silk,2);
        polygon([9,-54,23,-49,23,-35,35+bend,-14,24,-19,27,-13,16,-16,19,-7,9,-14],silk);
        vline([[14,-38],[20,-22],[28,-17]],trim,1,.75);
        if(!king){
          polygon([13,-34,26,-56,43,-67,53,-83,56,-64,49,-46,
            35,-32,37,-44,23,-31],ink,trim,1.5);
          polygon([28,-49,44,-60,49,-66,42,-53,29,-41],silk);
          for(let j=0;j<3;j++) jewel(33+j*7,-49-j*6,2,3,accent);
        }
        polygon([7,-53,21,-62,35,-66,28,-57,38,-53,27,-45,19,-48],silk,trim,1.6);
        polygon([22,-55,34,-53,41,-31+bend,33,-24+bend,25,-42],ink,trim);
        jewel(34,-35+bend,4,6,accent,trim);
        if(!king || s>0) {
          for(let i=0;i<3;i++){
            const xx=30+i*5, yy=-29+bend-i*1.4;
            polygon([xx,yy,xx+3,yy-1,xx+2,yy+6,xx-3-i,yy+10],trim);
          }
        } else {
          hangingKey(36,-69+bend,-.04-.4*rush,2.65,gold);
          jewel(36,-69+bend,6,10,'#812043',trim);
          jewel(36,-69+bend,2,5,bone);
          vglow(36,-69+bend,18,'#ffce57',.37);
        }
        g.restore();
      }
      polygon([-21,-52,-14,-33,0,-12,14,-33,21,-52,0,-60],ink,trim,1.3);
      for(let i=0;i<3;i++)vline([[-14+i*2,-47+i*7],[0,-38+i*7],[14-i*2,-47+i*7]],trim,1.3,.7);
      jewel(0,-40,6,10,silk,trim);jewel(0,-40,3,6,accent);
      vglow(0,-39,10,accent,.58);
      polygon([-22,-63,-18,-75,0,-87,18,-75,22,-63,12,-50,0,-44,-12,-50],silk,trim,1.8);
      polygon([-15,-66,0,-77,15,-66,11,-55,0,-49,-11,-55],ink);
      for(const s of [-1,1]){
        polygon([s*2,-60,s*13,-66,s*9,-59,s*4,-57],bone);
        vglow(s*8,-62,12,accent,.7);
        if(!king)polygon([s*8,-75,s*23,-87,s*32,-102,s*31,-81,s*16,-68],ink,trim,1.8);
      }
      if(king){
        polygon([-20,-82,-23,-99,-11,-87,0,-105,11,-87,23,-99,20,-82,
          9,-78,0,-68,-9,-78],'#89512f',gold,2);
        vline([[-18,-86],[0,-78],[18,-86]],bone,1.4);
        jewel(0,-85,5,10,'#c3314f',trim);
        jewel(0,-85,2,4,bone);
      } else jewel(0,-74,4,6,accent,trim);
      if(hit>0)vglow(0,-57,46,'#ffb9c6',.71*hit);
    },size/113);
  }
  function arena(king){
    firmament(W,236,king);
    for(const x of [29,112,217,313,411])windowGlass(x,104,1.38,king);
    for(const x of [3,67,164,267,363,465])column(x,144,150);
    r(0,0,W,117,'#130c3270');
    gradient(0,117,W,119,['#392444','#100e2b']);
    for(let i=0;i<8;i++) r(0,117+i*i*2,W,1,'#5e3a5c');
    for(let i=-8;i<=8;i++)vline([[240+i*29,117],[240+i*72,236]],'#5e3a5c',1);
    for(const [x,y,w] of [[124,215,98],[352,112,86]]) {
      ellipse(x,y+3,w,15,ink);ellipse(x,y,w,14,'#403253');
      for(let j=0;j<2;j++) voval(x,y,w-3-j*9,13-j*2,king?gold:violet,1,.73);
      for(let i=0;i<24;i++) {
        const a=i*tau/24;
        vdisk(x+(w-7)*cos(a),y+12*sin(a),1.3,.6,bone,.8);
      }
    }
  }
  function backdrop(d) {
    if(!isShadow(d)) return;
    const king=d===boss;
    g.drawImage(layer(king?'boss':'guard',W,236,()=>arena(king)),0,0);
  }
  const oldSprite=sprite;
  sprite = function(d,v,x,y,size,flip=false,opacity=1) {
    if(!isShadow(d)) return oldSprite(d,v,x,y,size,flip,opacity);
    const king=d===boss;
    const t=motion?.matches?420:battleTime;
    const f=fx?.move?clamp((battleTime-fx.start)/fx.dur):0;
    const rush=fx?.from==='enemy'?smooth(.18,.56,f)-smooth(.65,.96,f):0;
    const hurt=fx?.from==='player'?Math.max(0,1-Math.abs(f-.64)*9):0;
    const dx=motion?.matches?0:-42*rush+hurt*5;
    g.save();
    g.globalAlpha*=clamp(opacity);
    shade(king,x+size*.5+dx,y+size*.9,size*.79,t,rush,hurt);
    g.restore();
  };
  const oldCapture=captureBall;
  captureBall = function(...args) {
    if(!entrance || !isShadow(enemy?.d)) return oldCapture(...args);
    const f=clamp((battleTime-entrance.start)/entrance.dur);
    const color=enemy.d===boss?gold:violet;
    vglow(352,86,33,color,.6);
    vsigil(352,86,19+f*32,color,motion?.matches?0:f*1150,.88,8);
    hangingKey(352,76,0,.92,color);
  };

  return {
    backdrop,
    get key(){return quest.key;},
    get core(){return quest.core;},
    get demoComplete(){return demoFinaleSeen;},
    get progress(){return progress();},
    get runId(){return quest.runId;}
  };
})();
