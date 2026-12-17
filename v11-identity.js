/* v1.1: Trainer identity and hidden Primordial partner */
const DEV_TRIGGER='Neox-42-DarkNox-24',DEV_ID='primordial-mimikyu',DEV_TITLE='The Primordial Dark Pokemon',DEV_TYPE='Primordial Dark';
const primordial={id:DEV_ID,name:'Primordial Mimikyu',title:DEV_TITLE,type:DEV_TYPE,color:'#ffad62',hp:146,moves:[['Event Horizon','primordial',42],['Null Eclipse','primordial',34],['Soul Rend','primordial',46],['Origin Collapse','primordial',65]]};
const primordialNames=new Set([...primordial.moves.map(m=>m[0]),"Nocturne's End"]);
abilities[DEV_ID]='Primordial Veil';
types[DEV_TYPE]={Ghost:2,Dark:2,Psychic:2,Fairy:.5,[DEV_TYPE]:.5};
for(const [type,mult] of Object.entries({Normal:0,Ghost:.5,Dark:.5,Fairy:2}))types[type][DEV_TYPE]=mult;
for(const m of primordialNames)moveType[m]=DEV_TYPE;
Object.assign(movePP,{'Event Horizon':15,'Null Eclipse':12,'Soul Rend':10,'Origin Collapse':6});
Object.assign(moveSpecs,{'Event Horizon':['cast',2200,'#ffad62'],'Null Eclipse':['cast',2000,'#ffd29a'],'Soul Rend':['dash',1750,'#ffc47e'],'Origin Collapse':['cast',2800,'#ffba70'],"Nocturne's End":['cast',3400,'#ffe3b3']});
colors.primordial='#ffb66a';
for(const v of ['front','back']){
 let im=new Image();im.src='sprites/'+DEV_ID+'-'+v+'.png';imgs[DEV_ID+'-'+v]=im;
 for(const [k,n] of Object.entries(clips))for(let i=0;i<n;i++){let f=new Image();f.src='sprites/'+DEV_ID+'-'+v+'-'+k+'-'+i+'.png';frames[DEV_ID+'-'+v+'-'+k+'-'+i]=f}
}
let trainerName='',developerMode=false,introPhase='trainer',identityReady=false;
const introBox=document.querySelector('#identity-screen'),introForm=document.querySelector('#identity-form'),introInput=document.querySelector('#identity-name'),introTitle=document.querySelector('#identity-title'),introHint=document.querySelector('#identity-hint'),introError=document.querySelector('#identity-error'),introSubmit=document.querySelector('#identity-submit'),introContinue=document.querySelector('#identity-continue'),introArt=document.querySelector('#identity-art');
function normalizeName(raw){return String(raw??'').trim()}
function reservedName(name){return name.normalize('NFKC').toLowerCase()==='neox'}
function isDevName(name){return name===DEV_TRIGGER}
function setDevMode(on){developerMode=!!on;let i=dex.findIndex(d=>d.id===DEV_ID);if(on&&i<0)dex.push(primordial);if(!on&&i>=0)dex.splice(i,1)}
function showIdentity(phase){
 introPhase=phase;identityReady=false;keys.clear();introBox.hidden=false;introError.textContent='';
 if(phase==='trainer'){introTitle.textContent='What is your name?';introHint.textContent='Every adventure begins with a name.';introInput.value='';introInput.placeholder='Trainer name';introSubmit.textContent='Begin adventure';introContinue.hidden=false;introArt.hidden=true;introBox.dataset.mode='trainer'}
 else{introTitle.textContent='The Primordial Dark Pokemon';introHint.textContent='Something ancient has chosen you. Give your companion a name.';introInput.value='DarkNox';introInput.placeholder='Pokemon nickname';introSubmit.textContent='Awaken your companion';introContinue.hidden=true;introArt.hidden=false;introBox.dataset.mode='primordial'}
 if(typeof introInput.focus==='function')introInput.focus()
}
function hideIdentity(){identityReady=true;introPhase='';introBox.hidden=true;keys.clear();if(typeof c.focus==='function')c.focus()}
function identityFail(message){introError.textContent=message;return false}
function submitTrainerName(raw){
 let name=normalizeName(raw);if(!name)return identityFail('Please enter a trainer name.');
 if(isDevName(name)){trainerName='Neox';setDevMode(true);showIdentity('pokemon');return true}
 if(reservedName(name))return identityFail('That trainer name is reserved. Choose another name.');
 trainerName=name;setDevMode(false);hideIdentity();return true
}
const ensure11=ensureMon;ensureMon=function(p){if(!p)return p;ensure11(p);if(p.d.id===DEV_ID){p.nickname=normalizeName(p.nickname)||'DarkNox';p.d={...primordial,name:p.nickname};p.learned=undefined}return p};
const choose11=choose;choose=function(i){if(!identityReady)return;choose11(i);if(state==='world'&&!developerMode&&team.length){showDialogue(['Welcome, '+trainerName+'!','M opens your trainer menu.','Head south to the village, west to the forest.','Earn the gym badge and discover the sanctuary!'])}};
function submitPokemonName(raw){
 if(!developerMode||introPhase!=='pokemon')return false;
 let name=normalizeName(raw)||'DarkNox';hideIdentity();choose11(2);if(state!=='world')return false;
 team=[ensureMon({d:primordial,nickname:name,level:15,hp:181,friendship:100})];restoreMon(team[0]);active=0;seenDex.delete('mimikyu');caughtDex.delete('mimikyu');recordDex();companion={x:player.x,y:player.y};showDialogue(['Welcome, Neox.','From the darkness before time, a presence awakens.',''+name+' - '+DEV_TITLE+'.','Its power belongs to no ordinary Pokemon type.']);sound(110,.55);return true
}
function identitySlot(){return developerMode?saveKey+'-developer':saveKey}
function saveNamed(){
 if(state!=='world'||!identityReady||!trainerName)return false;recordDex();
 let data={version:2,team:team.map(packMon),storage:storage.map(packMon),active,player,region,worldClock,coins,wins,balls,potions,steps,trainerDone,seen:[...seenDex],caught:[...caughtDex],found:[...foundItems],badges,rareBalls,thunderStones,extra:{...packProgress(),trainerName,developerMode}};
 try{localStorage.setItem(identitySlot(),JSON.stringify(data));saveMessage='Saved successfully!';return true}catch(e){saveMessage='Browser storage unavailable.';return false}
}
saveGame=saveNamed;
function loadNamed(){
 try{let raw=localStorage.getItem(identitySlot());if(!raw){saveMessage='No saved adventure.';return false}let d=JSON.parse(raw);if(!!d.extra?.developerMode!==developerMode)throw Error('wrong slot');
 let mons=(d.team||[]).filter(v=>developerMode||v.id!==DEV_ID).map(unpackMon).filter(Boolean);if(!mons.length)throw Error('empty save');
 seq++;state='world';busy=false;fx=null;entrance=null;dialogue=null;overlay=null;evolution=null;team=mons;storage=(d.storage||[]).filter(v=>developerMode||v.id!==DEV_ID).map(unpackMon).filter(Boolean);active=Math.min(d.active||0,team.length-1);player={...player,...d.player};coins=d.coins??120;wins=d.wins||0;balls=d.balls??5;potions=d.potions??3;steps=d.steps||0;trainerDone=!!d.trainerDone;worldClock=d.worldClock??540;badges=d.badges||0;rareBalls=d.rareBalls||0;thunderStones=d.thunderStones||0;seenDex.clear();caughtDex.clear();foundItems=new Set(d.found||[]);(d.seen||[]).filter(id=>developerMode||id!==DEV_ID).forEach(x=>seenDex.add(x));(d.caught||[]).filter(id=>developerMode||id!==DEV_ID).forEach(x=>caughtDex.add(x));unpackProgress(d.extra||{});let savedName=normalizeName(d.extra?.trainerName);trainerName=developerMode?'Neox':savedName&&!reservedName(savedName)&&!isDevName(savedName)?savedName:trainerName||'Trainer';travel(regions[d.region]?d.region:'route',[player.x,player.y],true);hideIdentity();alert('Welcome back, '+trainerName+'!');return true
 }catch(e){saveMessage='Could not restore save.';return false}
}
loadGame=function(){if(!identityReady)return false;return loadNamed()};
function continueNamedAdventure(raw){let name=normalizeName(raw);if(reservedName(name))return identityFail('That trainer name is reserved.');let dev=isDevName(name);setDevMode(dev);trainerName=dev?'Neox':name||'Trainer';if(loadNamed())return true;setDevMode(false);trainerName='';return identityFail(dev?'No developer adventure saved yet.':'No saved adventure found. Start a new game.')}
introForm.addEventListener('submit',e=>{e.preventDefault();if(introPhase==='trainer')submitTrainerName(introInput.value);else if(introPhase==='pokemon')submitPokemonName(introInput.value)});
introContinue.addEventListener('click',()=>continueNamedAdventure(introInput.value));
window.addEventListener('keydown',e=>{if(!identityReady){e.stopImmediatePropagation();return}},true);
const reset11=document.querySelector('#reset').onclick;document.querySelector('#reset').onclick=()=>{reset11();if(state==='choose'){trainerName='';setDevMode(false);showIdentity('trainer')}};
const sig11=signatureMove;signatureMove=function(p){return p?.d.id===DEV_ID?["Nocturne's End",'primordial',85]:sig11(p)};
const drawMon11=sprite;sprite=function(d,v,x,y,size,flip=false,opacity=1){
 if(d.id!==DEV_ID){drawMon11(d,v,x,y,size,flip,opacity);return}
 let cx=x+size*.5,cy=y+size*.66,t=battleTime||performance.now();g.save();g.globalAlpha=opacity;
 if(size>45){ellipse(cx,cy+size*.16,size*.25,size*.055,'#3c2718');ring(cx,cy+size*.15,size*.27+Math.sin(t/350)*2,'#ffc285',1,.5);for(let i=0;i<7;i++){let a=i*Math.PI*2/7+t/780,px=cx+Math.cos(a)*size*.26,py=cy+Math.sin(a*2)*size*.16-size*.08;orb(px,py,Math.max(1,size*.014),'#f59a43',.44)}}
 if(size>45){
  g.save();g.globalCompositeOperation='lighter';
  let pulse=.65+.35*Math.sin(t/280);
  g.shadowColor='#ff9d42';g.shadowBlur=8;
  for(let i=0;i<11;i++){let phase=((t/1600+i*.173)%1+1)%1,theta=i*2.399+t/1350;
   let px=cx+Math.cos(theta)*size*(.17+.12*phase),py=cy+size*.18-phase*size*.58;
   g.globalAlpha=opacity*(1-phase)*.75*pulse;
   line([[px-Math.sin(theta)*3,py+5],[px,py],[px+Math.sin(theta)*2,py-3]],i%3===0?'#fff0ce':'#ffad61',i%3===0?1.6:1);
  }
  g.globalAlpha=opacity*.35*pulse;
  ring(cx,cy+size*.15,size*.29,'#ffb76e',2,1);
  g.restore();
 }
 g.restore();drawMon11(d,v,x,y,size,flip,opacity)
};
function primordialVeil(from,target,damage){return developerMode&&from==='enemy'&&target.d.id===DEV_ID&&!target.shield&&damage>0}
function onPrimordialHit(from,m,p,target,damage){if(!developerMode||from!=='player'||p.d.id!==DEV_ID||!primordialNames.has(m[0])||damage<=0)return;
 if(m[0]==='Event Horizon'){let heal=Math.min(p.max-p.hp,Math.max(1,Math.round(damage*.4)));p.hp+=heal;if(heal)msg='Event Horizon absorbed '+heal+' HP!'}
 if(m[0]==='Null Eclipse'){p.status='';if(foeHP>0)enemyStatus='FLINCH';msg='Null Eclipse erased ailments and sealed the foe!'}
 if(m[0]==='Soul Rend'){for(const n of Object.keys(foePP))foePP[n]=Math.max(0,foePP[n]-2);msg='Soul Rend fractured the foe\'s move energy!'}
 if(m[0]==='Origin Collapse'&&foeHP>0){enemyStatus='WEAK';msg='Origin Collapse crushed the foe\'s power!'}
 if(m[0]==="Nocturne's End"){p.status='';p.hp=Math.min(p.max,p.hp+Math.round(damage*.25));if(foeHP>0)enemyStatus='WEAK';msg='The primordial darkness consumed the battlefield!'}
}
const fx11=drawFX;drawFX=function(f,t){
 if(!fx?.move||!primordialNames.has(fx.move)){fx11(f,t);return}
 f=clamp(f);const n=fx.move,from=fx.from==='player',a=from?[130,158]:[352,69],b=from?[352,69]:[130,158],col=moveSpecs[n][2],q=smooth(.23,.63,f),x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,hit=clamp((f-.56)/.44),pulse=Math.sin(f*Math.PI);
 g.save();g.beginPath();g.rect(0,0,W,235);g.clip();flash('#1c1008',.37*pulse);
 if(n==='Event Horizon'){
  let rad=12+q*23;ellipse(x,y,rad,rad,'#0e0b09');for(let i=0;i<4;i++)ring(x,y,rad+6+i*5,col,2,.65*pulse);
  for(let i=0;i<20;i++){let angle=i*.7+t/100,dist=(1-hit)*(rad+10+i*1.6);line([[x+Math.cos(angle)*dist,y+Math.sin(angle)*dist],[x+Math.cos(angle+.27)*(dist-6),y+Math.sin(angle+.27)*(dist-6)]],i%3?col:'#fff1d7',2,.8*pulse)}
  if(f>.6)for(let i=0;i<9;i++){let u=clamp((f-.6)*2.5-i*.018);orb(b[0]+(a[0]-b[0])*u,b[1]+(a[1]-b[1])*u+Math.sin(u*Math.PI)*i*3,3,'#ffd39b',1-u*.6)}
 }else if(n==='Null Eclipse'){
  let rad=12+smooth(.03,.45,f)*44;ellipse(b[0],b[1]-8,rad,rad,'#100c08');ring(b[0],b[1]-8,rad+3,'#ffcc8e',4,pulse);ring(b[0],b[1]-8,rad+9,col,2,pulse*.65);
  for(let i=0;i<8;i++){let angle=i*Math.PI/4+t/240;star(b[0]+Math.cos(angle)*(rad+15),b[1]-8+Math.sin(angle)*(rad+15),5,col,angle)}
  if(f>.48&&f<.77)flash('#ffdcaa',.18*pulse)
 }else if(n==='Soul Rend'){
  for(let i=0;i<5;i++){let k=clamp((f-.22-i*.055)/.45);if(k>0&&k<1){let xx=b[0]+(i-2)*9,yy=b[1]+(i-2)*6;slash(xx,yy,48,'#ffcf94',i%2?-.8:.8,k);slash(xx,yy,40,'#be581d',i%2?-.8:.8,k)}}
  if(f>.33&&f<.78)lightning(a[0],a[1],b[0],b[1],'#ff9d42',t,9)
 }else{
  let big=n==="Nocturne's End",rad=(big?74:51)*smooth(.02,.43,f),ey=big?62:b[1]-30,ex=big?240:b[0];
  if(f<.6){ellipse(ex,ey,rad,rad*.46,'#140c07');ring(ex,ey,rad+5,col,3,pulse);ellipse(ex,ey,rad*.26,rad*.26,'#ffe4b7');ellipse(ex,ey,Math.max(1,rad*.08),rad*.23,'#201007');for(let i=0;i<8;i++){let angle=i*.785+t/380;line([[ex+Math.cos(angle)*rad,ey+Math.sin(angle)*rad*.6],[ex+Math.cos(angle)*(rad+25),ey+Math.sin(angle)*(rad+25)*.6]],col,2,pulse)}}
  if(f>.43){for(let i=0;i<(big?9:5);i++)lightning(ex+(i-4)*5,ey,b[0]+Math.sin(i)*30,b[1]+Math.cos(i)*25,col,t,i*13);for(let i=0;i<4;i++)ring(b[0],b[1],9+hit*(big?130:85)+i*7,col,3,1-hit);flash('#fff0d2',.48*Math.sin(Math.PI*hit))}
 }
 if(f>.56)sparks(b[0],b[1],col,hit,n==="Nocturne's End"?55:36,95);
 g.restore()
};
const hud11=overworld;overworld=function(t){hud11(t);if(!overlay&&!dialogue&&!evolution){let label=trainerName+(developerMode?' / DEVELOPER':'');let short=label.length>28?label.slice(0,25)+'...':label;let w=Math.max(70,short.length*6+12);r(240-w/2,1,w,14,developerMode?'#302116':'#213d37');text(short,240,11,developerMode?'#ffdbab':'#e6efc9',9,'center')}};
const overlay11=drawOverlay;drawOverlay=function(t){overlay11(t);if(overlay==='menu'){text(trainerName.slice(0,28),435,38,developerMode?'#925222':'#31574b',10,'right')}if(overlay==='dex'&&dex[overlayIndex]?.id===DEV_ID){r(309,78,129,145,'#f5f2db');sprite(primordial,'front',321,82,108);text('PRIMORDIAL DARK',374,209,'#9a572a',9,'center')}};
showIdentity('trainer');
const battle11=battle;battle=function(t){battle11(t);if(typeof FieldUI!=='undefined')return;if(team[active]?.d.id===DEV_ID){r(294,225,178,10,'#3a2718');text('THE PRIMORDIAL DARK POKEMON',383,233,'#ffe4bd',8,'center')}};
const hp11=hpNew;hpNew=function(d,hp,max,level,status,x,y,t,key){let shown=d.name.length>17?{...d,name:d.name.slice(0,14)+'...'}:d;hp11(shown,hp,max,level,status,x,y,t,key)};
