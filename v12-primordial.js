/* v1.2 - Primordial progression and evolution */
const DEV_EVOLVED_TITLE='The Primordial Dark Sovereign';
const DEV_FINAL_TITLE='The Primordial Eclipse';
const primordialForms=[
 {title:DEV_TITLE,hp:146,level:5},
 {title:DEV_EVOLVED_TITLE,hp:166,level:15},
 {title:DEV_FINAL_TITLE,hp:186,level:25}
];
function primordialStage(p){
 return Number.isInteger(p?.formStage)&&primordialForms[p.formStage]?p.formStage:p?.evolved?1:0;
}
const primordialSpriteId=stage=>DEV_ID+'-meshy-'+stage;
const primordialClipFrames={idle:4,cast:4,dash:4,hurt:3,charge:4,pounce:4,sweep:4};
let primordialSpritesLoaded=false;
function loadPrimordialSprites(){
 if(primordialSpritesLoaded)return;
 primordialSpritesLoaded=true;
 for(let stage=0;stage<primordialForms.length;stage++)for(const view of ['front','back']){
  const id=primordialSpriteId(stage);
  for(const [clip,count] of Object.entries(primordialClipFrames)){
   const images=Array.from({length:count},(_,k)=>{
    const im=new Image();im.src='sprites/primordial-meshy/'+stage+'-'+view+'-'+clip+'-'+k+'.png';
    return im;
   });
   if(clip==='idle')imgs[id+'-'+view]=images[0];
   const slots=clips[clip]||count;
   for(let j=0;j<slots;j++){
    const sample=clip==='idle'?Math.floor(j*count/slots):Math.round(j*(count-1)/Math.max(1,slots-1));
    frames[id+'-'+view+'-'+clip+'-'+j]=images[sample];
   }
  }
 }
}
function primordialPortrait(d){
 if(d?.id!==DEV_ID)return null;
 return imgs[primordialSpriteId(primordialStage(d))+'-front']||null;
}
const setDevForms=setDevMode;
setDevMode=function(on){setDevForms(on);if(on)loadPrimordialSprites()};
const artsTable=[
 [5,0,['Ember Fang','primordial',20],20,'A burning bite that scorches the foe.'],
 [5,1,['Ashen Pulse','primordial',22],18,'A pulse of dark fire with a chance to weaken.'],
 [5,2,['Shadow Step','primordial',18],25,'A swift strike through a black-orange afterimage.'],
 [5,3,['Cinder Ward','primordial',16],15,'A flame seal that restores a little HP.'],
 [7,1,['Event Horizon','primordial',42],15,'Draws enemy energy into a black hole and heals.'],
 [9,3,['Null Eclipse','primordial',34],12,'Clears ailments and seals the foe for one turn.'],
 [11,2,['Soul Rend','primordial',46],10,'Cuts through dimensions and drains enemy PP.'],
 [13,0,['Origin Collapse','primordial',65],6,'A primordial eye crushes enemy power.'],
 [15,1,['Genesis of Ash','primordial',72],6,'A rising black sun erupts and restores HP.']
];
const artMap=Object.fromEntries(artsTable.map(a=>[a[2][0],a]));
for(let a of artsTable){primordialNames.add(a[2][0]);moveType[a[2][0]]=DEV_TYPE;movePP[a[2][0]]=a[3]}
Object.assign(moveSpecs,{'Ember Fang':['dash',1350,'#ffb16a'],'Ashen Pulse':['cast',1500,'#ffb86a'],'Shadow Step':['dash',1050,'#ffd19a'],'Cinder Ward':['cast',1450,'#ffca89'],'Genesis of Ash':['cast',2700,'#ffe0ac']});
let primordialEvolution=null,artSelection=null;
const ensure12=ensureMon;ensureMon=function(p){
 if(!p)return p;
 let originalHp=p.hp;ensure12(p);if(p.d.id!==DEV_ID)return p;
 let moves;
 if (typeof NoxArts !== "undefined") moves=NoxArts.sync(p);
 else {
 let at=Math.max(5,p.level);
 if(!Array.isArray(p.arts)||p.arts.length!==4){p.arts=artsTable.slice(0,4).map(a=>a[2][0]);p.artsLevel=4}
 for(let a of artsTable){if(a[0]>p.artsLevel&&a[0]<=at)p.arts[a[1]]=a[2][0]}
 p.artsLevel=Math.max(p.artsLevel||4,at);
 p.arts=p.arts.map((n,i)=>artMap[n]&&artMap[n][0]<=at?n:artsTable[i][2][0]);
 moves=p.arts.map(n=>artMap[n][2]);
 }
 p.formStage=primordialStage(p);const form=primordialForms[p.formStage];p.evolved=p.formStage>0;
 p.d={...p.d,name:p.nickname,title:form.title,hp:form.hp,evolved:p.evolved,formStage:p.formStage,moves};
 p.max=p.d.hp+(p.level-8)*5;
 for(let n of p.arts)if(p.pp[n]===undefined)p.pp[n]=movePP[n];
 p.hp=Math.max(0,Math.min(originalHp??p.hp,p.max));return p
};
const exp12=experience;experience=function(p,n){let old=p?.level||0,previous=p?.d?.id===DEV_ID?p.arts?.slice():null,l=exp12(p,n);if(p?.d?.id===DEV_ID){ensureMon(p);if(p.level>old&&previous){let learned=artsTable.filter(a=>a[0]>old&&a[0]<=p.level).map(a=>a[2][0]);if(learned.length)lastResult='New art: '+learned.join(', ')}}return l};
function canUseSignature(p){return p?.d.id!==DEV_ID||!!p.evolved}
const submit12=submitPokemonName;submitPokemonName=function(raw){let ok=submit12(raw);if(ok){let p=team[0];p.level=5;p.xp=0;p.arts=null;p.artsLevel=4;p.formStage=0;p.evolved=false;p.pp={};p.hp=146;ensureMon(p);restoreMon(p);showDialogue(['Welcome, Neox.','Your primordial companion begins at level 5.','Press P for the skill tree. Start with 3 points.','Earn 2 points per level and equip six skills.','Evolutions awaken at levels 15 and 25.']);}return ok};
function awakenPrimordial(p){
 if(!developerMode||!p||p.d.id!==DEV_ID||primordialEvolution)return false;
 const nextStage=primordialStage(p)+1,form=primordialForms[nextStage];
 if(!form||p.level<form.level)return false;
 const old={...p.d};p.formStage=nextStage;ensureMon(p);restoreMon(p);
 primordialEvolution={old,next:{...p.d},start:performance.now(),dur:3900};overlay=null;dialogue=null;keys.clear();playBattleSfx('evolution','primordial',3900);return true
}
const world12=overworld;overworld=function(t){
 if(!primordialEvolution&&developerMode&&state==='world'&&!dialogue&&!overlay&&!evolution){let p=team.find(q=>q.d.id===DEV_ID&&q.level>=(primordialForms[primordialStage(q)+1]?.level??Infinity));if(p)awakenPrimordial(p)}
 world12(t);if(!primordialEvolution)return;
 const ev=primordialEvolution,f=clamp((t-ev.start)/ev.dur);r(0,0,W,288,'#120e0b');
 let glow=g.createRadialGradient(240,139,0,240,139,160);glow.addColorStop(0,'#72421e');glow.addColorStop(.4,'#2c1b10');glow.addColorStop(1,'#120e0b');g.fillStyle=glow;g.fillRect(0,0,W,288);
 text(f<.72?'A PRIMORDIAL FORCE AWAKENS':ev.next.title.toUpperCase(),240,32,'#ffe2b3',14,'center');
 let d=f<.52?ev.old:ev.next,scale=1+Math.sin(f*16*Math.PI)*.035;g.save();g.shadowColor='#ffad61';g.shadowBlur=15;sprite(d,'front',240-96*scale,135-96*scale,192*scale);g.restore();
 for(let i=0;i<24;i++){let a=i*2.399+f*9,rr=38+95*Math.sin(f*Math.PI);orb(240+Math.cos(a)*rr,139+Math.sin(a)*rr*.68,1.5+rand(i)*2,'#ffc17d',.65)}
 for(let i=0;i<3;i++)ring(240,139,35+i*20+f*36,'#ffc48b',2,(1-f)*.6);
 flash('#fff0cb',.55*Math.exp(-Math.pow((f-.52)*18,2)));
 if(f>.72){text(ev.next.name+' has evolved!',240,251,'#ffe4b3',17,'center');text(ev.next.formStage===1?'GENESIS OF ASH  /  NOCTURNE\'S END':'FINAL EVOLUTION',240,271,'#ffb971',10,'center')}
 if(f>=1){primordialEvolution=null;alert('Primordial evolution complete!');saveGame()}
};
const walk12=walk;walk=function(t){if(!primordialEvolution)walk12(t)};
const interact12=interact;interact=function(){if(!primordialEvolution)interact12()};
const reset12=document.querySelector('#reset').onclick;document.querySelector('#reset').onclick=()=>{reset12();if(state==='choose'){primordialEvolution=null;artSelection=null}};
const load12=loadNamed;loadNamed=function(){let ok=load12();if(ok){primordialEvolution=null;artSelection=null;team.forEach(ensureMon)}return ok};
const sig12=signatureMove;signatureMove=function(p){return p?.d.id===DEV_ID&&p.evolved?["Nocturne's End",'primordial',85]:sig12(p)};
const hit12=onPrimordialHit;onPrimordialHit=function(from,m,p,target,damage){hit12(from,m,p,target,damage);if(from!=='player'||p.d.id!==DEV_ID||damage<=0)return;
 if(m[0]==='Ember Fang'&&foeHP>0&&Math.random()<.35){enemyStatus='BURN';msg='Primordial flames burned the foe!'}
 if(m[0]==='Ashen Pulse'&&foeHP>0&&Math.random()<.4){enemyStatus='WEAK';msg='Ashen Pulse weakened the foe!'}
 if(m[0]==='Cinder Ward'){p.hp=Math.min(p.max,p.hp+Math.max(8,Math.round(damage*.5)));msg='Cinder Ward restored HP!'}
 if(m[0]==='Genesis of Ash'){p.hp=Math.min(p.max,p.hp+Math.round(damage*.35));if(foeHP>0)enemyStatus='BURN';msg='Genesis of Ash ignited the battlefield!'}
};
const artRows12=overlayRows;overlayRows=function(){if(overlay==='arts'){let p=team.find(q=>q.d.id===DEV_ID);return p?[...artsTable.filter(a=>a[0]<=p.level).map(a=>(p.arts.includes(a[2][0])?'* ':'  ')+a[2][0]+' Lv'+a[0]),'Back']:['Back']}if(overlay==='artslot'){let p=team.find(q=>q.d.id===DEV_ID);return p?[...p.arts.map((n,i)=>'Slot '+(i+1)+': '+n),'Back']:['Back']}if(overlay==='menu'&&developerMode&&team.some(p=>p.d.id===DEV_ID)){let rows=artRows12();rows.splice(rows.length-1,0,'Primordial arts');return rows}return artRows12()};
const artAct12=overlayAction;overlayAction=function(){let p=team.find(q=>q.d.id===DEV_ID);if(overlay==='menu'&&developerMode&&p&&overlayIndex===overlayRows().length-2){openOverlay('arts');return}
 if(overlay==='arts'){let a=artsTable.filter(a=>a[0]<=p.level);if(overlayIndex>=a.length){openOverlay('menu');return}artSelection=a[overlayIndex][2][0];if(p.arts.includes(artSelection)){saveMessage='Already equipped.';return}openOverlay('artslot');saveMessage='Choose a slot for '+artSelection;return}
 if(overlay==='artslot'){if(overlayIndex<p.arts.length&&artSelection&&!p.arts.includes(artSelection)){p.arts[overlayIndex]=artSelection;ensureMon(p);openOverlay('arts');saveMessage='Art equipped.'}else openOverlay('arts');return}artAct12()};
const artDraw12=drawOverlay;drawOverlay=function(t){artDraw12(t);if(overlay==='arts'||overlay==='artslot'){r(43,20,395,23,'#f5f2db');text(overlay==='arts'?'PRIMORDIAL ARTS':'CHOOSE MOVE SLOT',45,38,'#9b582c',15)}};
window.addEventListener('keydown',e=>{if(state==='world'&&identityReady&&!dialogue&&!evolution&&!primordialEvolution&&!e.repeat&&e.key.toLowerCase()==='p'&&developerMode&&team.some(p=>p.d.id===DEV_ID)){openOverlay('arts')}});
const evolvedDraw12=sprite;sprite=function(d,v,x,y,size,flip=false,opacity=1){
 if(d.id===DEV_ID){
  const key=primordialSpriteId(primordialStage(d)),image=imgs[key+'-'+v];
  if(image?.complete&&image.naturalWidth){evolvedDraw12({...d,id:key},v,x,y,size,flip,opacity);return;}
 }
 if(d.id!==DEV_ID||!d.evolved){evolvedDraw12(d,v,x,y,size,flip,opacity);return}
 let t=state==='battle'?battleTime:performance.now(),ox=0,oy=0;if(state==='battle'&&fx?.move&&((v==='back')===(fx.from==='player'))&&typeof motionOffset==='function'){[ox,oy]=motionOffset(attackMotion[fx.move]||moveSpecs[fx.move]?.[0],clamp((t-fx.start)/fx.dur),v)}let cx=x+size*.5+ox,cy=y+size*.61+oy,wave=Math.sin(t/290),strength=fx?.move&&state==='battle'?.95:.7;
 g.save();g.globalAlpha=opacity*strength;g.shadowColor='#ff9c43';g.shadowBlur=5;
 for(let side of [-1,1])for(let i=0;i<3;i++){
 let rootx=cx+side*size*.07,rooty=cy+size*(.02+i*.025),reach=size*(.23+i*.047),height=size*(.30-i*.075)+wave*size*.015;
 g.beginPath();g.moveTo(rootx,rooty);g.quadraticCurveTo(cx+side*reach*.62,cy-height*.4,cx+side*reach,cy-height);g.quadraticCurveTo(cx+side*reach*.76,cy+size*.04,rootx,rooty+size*.055);g.closePath();g.fillStyle='#120e0b';g.fill();g.strokeStyle='#ffa65b';g.lineWidth=Math.max(.7,size*.008);g.stroke();
 }
 ring(cx,cy-size*.45,size*.115,'#ffb76e',Math.max(1,size*.008),.9);ring(cx,cy-size*.45,size*.085,'#ffe0a6',1,.65);
 g.restore();evolvedDraw12(d,v,x-size*.045,y-size*.085,size*1.09,flip,opacity)
};
const battle12=battle;battle=function(t){battle12(t);if(typeof FieldUI!=='undefined')return;let p=team[active];if(p?.d.id===DEV_ID){r(294,225,178,10,'#3a2718');text(p.d.title.toUpperCase(),383,233,'#ffe4bd',8,'center')}};
const draw12=drawFX;drawFX=function(f,t){
 if(!['Ember Fang','Ashen Pulse','Shadow Step','Cinder Ward','Genesis of Ash'].includes(fx?.move)){draw12(f,t);return}
 f=clamp(f);let name=fx.move,from=fx.from==='player',a=from?[130,158]:[352,69],b=from?[352,69]:[130,158],q=smooth(.22,.64,f),x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,hit=clamp((f-.56)/.44),col='#ffb56e',pulse=Math.sin(f*Math.PI);
 g.save();g.beginPath();g.rect(0,0,W,235);g.clip();flash('#1b1008',.24*pulse);g.shadowColor=col;g.shadowBlur=6;
 if(name==='Ember Fang'){if(f>.28&&f<.8){for(let i=0;i<2;i++){let sign=i?1:-1;g.beginPath();g.moveTo(b[0]-32,b[1]+sign*18);g.quadraticCurveTo(b[0],b[1]+sign*(35-20*hit),b[0]+32,b[1]+sign*18);g.lineWidth=6;g.strokeStyle=col;g.stroke();for(let j=0;j<5;j++){let xx=b[0]-24+j*12;line([[xx,b[1]+sign*20],[xx+3,b[1]+sign*7]],'#fff0ca',3)}}}}
 if(name==='Ashen Pulse'){for(let i=0;i<4;i++){let u=clamp((f-.12-i*.08)/.55);if(u>0&&u<1)ring(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,9+u*24,col,3,1-u*.3)}}
 if(name==='Shadow Step'){for(let i=0;i<8;i++){let u=clamp(q-i*.07);ellipse(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+10,18-i,5,'#271a12')}if(f>.4)slash(b[0],b[1],40,col,-.8,f)}
 if(name==='Cinder Ward'){ring(a[0],a[1],10+pulse*28,col,3,pulse);for(let i=0;i<7;i++){let u=clamp(q-i*.07);orb(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*3.14)*12,4,col,pulse)}if(f>.6)ring(a[0],a[1],25+hit*15,'#ffe9b9',2,1-hit)}
 if(name==='Genesis of Ash'){let rad=12+smooth(.05,.45,f)*48,xx=f<.45?a[0]:b[0],yy=f<.45?a[1]-28:b[1]-14;ellipse(xx,yy,rad,rad,'#090807');ring(xx,yy,rad+4,'#ffb971',5,pulse);ring(xx,yy,rad+12,'#fff0c7',2,pulse);for(let i=0;i<16;i++){let theta=i*Math.PI/8+t/180;line([[xx+Math.cos(theta)*rad,yy+Math.sin(theta)*rad],[xx+Math.cos(theta)*(rad+19),yy+Math.sin(theta)*(rad+19)]],col,2,pulse)}if(f>.55){flash('#ffddb1',.4*(1-hit));ring(b[0],b[1],20+hit*100,col,5,1-hit)}}
 if(f>.56)sparks(b[0],b[1],col,hit,32,80);g.restore()
};
/* Announce newly awakened moves when returning from combat. */
let awakenedArtNotices=[];
const notifyExperience12=experience;
experience=function(p,n){
 const old=p?.level||0, levels=notifyExperience12(p,n);
 if(state==='battle' && p?.d?.id===DEV_ID && p.level>old){
   if(typeof NoxArts!=='undefined'){
     const gain=NoxArts.budget(p)-NoxArts.budget({level:old});
     if(gain>0) awakenedArtNotices.push('Level '+p.level+'! Gained '+gain+' skill points.');
   }
   for(const a of artsTable) if(a[0]>old&&a[0]<=p.level) awakenedArtNotices.push(p.nickname+' awakened '+a[2][0]+'!');
 }
 return levels;
};
const notifyWorld12=overworld;overworld=function(t){if(state==='world'&&!dialogue&&!overlay&&!primordialEvolution&&awakenedArtNotices.length){showDialogue([...awakenedArtNotices,'Press P to open the skill tree.']);awakenedArtNotices=[]}notifyWorld12(t)};
const notifyReset12=document.querySelector('#reset').onclick;document.querySelector('#reset').onclick=()=>{notifyReset12();if(state==='choose')awakenedArtNotices=[]};
