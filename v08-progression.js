/* 0.8 Progression, evolution, signature arts and expanded capture */
const raichu={id:'raichu',name:'Raichu',type:'Electric',color:'#d99b48',hp:95,moves:[['Thunderbolt','electric',24],['Quick Attack','normal',15],['Electro Ball','electric',20],['Iron Tail','normal',19]]};
const mewtwo={id:'mewtwo',name:'Mewtwo',type:'Psychic',color:'#b9a2d2',hp:120,moves:[['Psychic','psychic',31],['Aura Sphere','fighting',26],['Swift','normal',20],['Shadow Ball','ghost',27]]};
dex.push(raichu,mewtwo);abilities.raichu='Static';abilities.mewtwo='Pressure';
Object.assign(types,{Psychic:{Psychic:.5,Steel:.5,Dark:0,Fighting:2,Poison:2},Fighting:{Normal:2,Rock:2,Steel:2,Ice:2,Dark:2,Poison:.5,Flying:.5,Psychic:.5,Fairy:.5,Ghost:0},Poison:{Grass:2,Fairy:2,Poison:.5,Ground:.5,Rock:.5,Ghost:.5,Steel:0},Fire:{Grass:2,Ice:2,Bug:2,Steel:2,Fire:.5,Water:.5,Rock:.5,Dragon:.5}});
Object.assign(moveType,{'Psychic':'Psychic','Aura Sphere':'Fighting','Sludge Bomb':'Poison','Will-O-Wisp':'Fire','Hypnosis':'Psychic','Confuse Ray':'Ghost'});
Object.assign(movePP,{'Psychic':10,'Aura Sphere':15,'Sludge Bomb':10,'Will-O-Wisp':15,'Hypnosis':10,'Confuse Ray':10});
Object.assign(moveSpecs,{'Psychic':['cast',1550,'#d48cff'],'Aura Sphere':['cast',1400,'#8ddaff'],'Sludge Bomb':['cast',1300,'#a76bc4'],'Will-O-Wisp':['cast',1300,'#ff8b50'],'Hypnosis':['cast',1450,'#e0a6ff'],'Confuse Ray':['cast',1250,'#96d8f1'],'Volt Cataclysm':['cast',2200,'#ffe35b'],'Phantom Eclipse':['cast',2200,'#b78bff'],'Dream Nova':['cast',2200,'#ffc7ec'],'Astral Rupture':['cast',2200,'#bfb4ff']});
Object.assign(statusChance,{'Sludge Bomb':['POISON',.35],'Will-O-Wisp':['BURN',1],'Hypnosis':['SLEEP',.8],'Confuse Ray':['CONF',1]});
const learnSet={gengar:[12,['Hypnosis','psychic',0]],mimikyu:[12,['Will-O-Wisp','fire',0]],sylveon:[12,['Confuse Ray','ghost',0]],pikachu:[12,['Electro Ball','electric',27]],raichu:[14,['Thunderbolt','electric',31]],mewtwo:[18,['Psychic','psychic',38]]};
let awakeningTurns=0,signatureUsed=false,evolution=null,shinySeen=0,catchCount=0;
// Keep wild and trainer moves on the dex untouched. Party members share
// immutable-by-convention six-move variants, never a new array each frame.
const partyMoveSets = (() => {
 const extra = {
  pikachu:[['Swift','normal',17],['Play Rough','fairy',19]],
  raichu:[['Swift','normal',19],['Aura Sphere','fighting',23]],
  gengar:[['Sludge Bomb','poison',22],['Confuse Ray','ghost',0]],
  mimikyu:[['Dark Pulse','ghost',20],['Dazzling Gleam','fairy',21]],
  sylveon:[['Shadow Ball','ghost',19],['Play Rough','fairy',20]],
  mewtwo:[['Thunderbolt','electric',24],['Dark Pulse','ghost',23]]
 };
 const result = new Map();
 for(const d of dex){
  const moves=d.moves.concat(extra[d.id]), upgraded=moves.slice();
  const learned=learnSet[d.id][1];
  // Legacy level rewards go in slot four. When they upgrade a move already
  // present, put the displaced attack in its old slot to avoid two shared PP bars.
  const duplicate=moves.findIndex(m=>m[0]===learned[0]);
  if(duplicate!==-1) upgraded[duplicate]=moves[3];
  upgraded[3]=learned;
  result.set(d.id,{base:{...d,moves},advanced:{...d,moves:upgraded}});
 }
 return result;
})();
const ensure08=ensureMon;ensureMon=function(p){
 if(!p)return p;
 ensure08(p);
 const sets=partyMoveSets.get(p.d.id);
 if(sets){
  const form=p.learned?sets.advanced:sets.base;
  if(p.d!==form){
   p.d=form;
   for(const [name] of p.d.moves)p.pp[name]??=movePP[name]||15;
  }
 }
 p.shiny=!!p.shiny;
 return p;
};
const exp08=experience;experience=function(p,n){let l=exp08(p,n),learn=learnSet[p.d.id];if(learn&&p.level>=learn[0]&&!p.learned){p.learned=learn[1];ensureMon(p);lastResult=p.d.name+' learned '+learn[1][0]}return l};
const can08=canAct;canAct=function(from){let p=from==='player'?team[active]:null,s=p?p.status:enemyStatus;if(s==='CONF'){if(Math.random()<.28){if(p)p.status='';else enemyStatus=''}else if(Math.random()<.35){if(p)p.hp=Math.max(0,p.hp-8);else foeHP=Math.max(0,foeHP-8);return false}}return can08(from)};
function combatPower(from,m,p){let e=moveElement(m,p),factor=1;if(weather==='rain'&&e==='Electric')factor*=1.15;if((weather==='dark'||worldClock>=1140||worldClock<360)&&e==='Ghost')factor*=1.12;if(from==='player'&&awakeningTurns>0)factor*=1.25;if(p.status==='BURN'&&moveSpecs[m[0]]?.[0]==='dash')factor*=.65;return factor}
const begin08=begin;begin=function(d,isTrainer=false){begin08(d,isTrainer);awakeningTurns=0;signatureUsed=false;enemy.shiny=!isTrainer&&Math.random()<1/64;if(enemy.shiny){shinySeen++;msg='A shiny '+d.name+' appeared!'}};
const finish08=finish;finish=function(message,won){finish08(message,won);awakeningTurns=0};
function evolveLead(){let p=team[active];if(!p||p.d.id!=='pikachu'){saveMessage='Thunder Stone only evolves Pikachu.';return}if(!thunderStones){saveMessage='Buy a Thunder Stone at the Mart.';return}thunderStones--;let old=p.d;p.d=raichu;delete p.learned;p.pp=null;ensureMon(p);p.hp=p.max;recordDex();evolution={old,next:raichu,start:performance.now(),dur:2300};overlay=null;saveMessage='Pikachu evolved into Raichu!';sound(700,.6)}
const world08=overworld;overworld=function(t){world08(t);if(!evolution)return;let f=clamp((t-evolution.start)/evolution.dur);r(0,0,W,288,'#253b52');text('WHAT? YOUR POKEMON IS EVOLVING!',240,37,'#f8efcf',14,'center');let d=f<.5?evolution.old:evolution.next,scale=1+.17*Math.sin(f*12*Math.PI);sprite(d,'front',240-80*scale,137-80*scale,160*scale);ring(240,138,35+f*85,'#e0fff6',3,1-f);for(let i=0;i<12;i++){let a=i*Math.PI/6+f*7;star(240+Math.cos(a)*90,138+Math.sin(a)*70,5,'#fff2b4',a)}flash('#fffef0',.35*Math.sin(f*12*Math.PI)**2);if(f>.7)text('RAICHU!',240,257,'#ffe8a4',20,'center');if(f>=1){evolution=null;alert('Pikachu evolved into Raichu!')}};
const walk08=walk;walk=function(t){if(!evolution)walk08(t)};
const starter08=starter;starter=function(t){let extra=dex.splice(4);try{starter08(t)}finally{dex.push(...extra)}};
const choose08=choose;choose=function(i){if(i>=0&&i<4)choose08(i)};
/* Original drawn sprites for the two species not supplied as models. */
const sprite08=sprite;sprite=function(d,v,x,y,size,flip=false,opacity=1){let shiny=state==='battle'&&((v==='front'&&enemy?.shiny)||(v==='back'&&team[active]?.shiny));if(d.id!=='raichu'&&d.id!=='mewtwo'){g.save();if(shiny)g.filter='hue-rotate(40deg) saturate(1.45)';sprite08(d,v,x,y,size,flip,opacity);g.restore();return}
 let f=state==='battle'&&fx?.move?clamp((battleTime-fx.start)/fx.dur):0,atk=fx?.move&&((v==='back')===(fx.from==='player')),bob=Math.sin(battleTime/240)*1.5,dy=atk?-Math.sin(Math.PI*f)*9:0;g.save();g.globalAlpha=opacity;g.translate(x+size/2,y+size*.55+bob+dy);g.scale(size/100,size/100);if(v==='back')g.scale(-1,1);const front=v==='front';
 if(d.id==='raichu'){line([[15,10],[34,18],[33,-3],[49,-9]],'#79523c',4);line([[45,-14],[56,-24],[56,-14],[64,-19],[58,-4],[48,-7]],'#f2c85c',6);ellipse(0,17,22,24,'#cf8e45');ellipse(0,21,15,17,'#f5e2b6');ellipse(0,-10,24,20,'#dba053');for(let s of [-1,1]){g.save();g.translate(s*18,-24);g.rotate(s*.5);ellipse(0,-11,7,18,'#815137');ellipse(0,-7,4,10,'#f0c45a');g.restore();ellipse(s*18,12,8,5,'#c18343');ellipse(s*11,37,9,5,'#80503a')}if(front){ellipse(-8,-12,3,4,'#282b32');ellipse(8,-12,3,4,'#282b32');ellipse(-16,-3,5,4,'#f9dc65');ellipse(16,-3,5,4,'#f9dc65');line([[-3,-4],[0,-2],[3,-4]],'#633d38',1.5)}else{r(-11,4,22,4,'#966039');r(-10,12,20,3,'#966039')}}
 else{g.strokeStyle='#7957a6';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(7,22);g.bezierCurveTo(45,46,46,-5,32,-23);g.stroke();ellipse(0,9,14,25,'#d4d0df');ellipse(0,18,9,17,'#9574bd');ellipse(0,-23,17,14,'#dbd7e5');for(let s of [-1,1]){line([[s*9,10],[s*17,28],[s*12,42]],'#c7c4d6',9);ellipse(s*11,42,9,4,'#c7c4d6');line([[s*11,-3],[s*23,5],[s*26,14]],'#c7c4d6',6);ellipse(s*26,14,5,4,'#c7c4d6');g.save();g.translate(s*10,-33);g.rotate(s*.25);ellipse(0,0,4,8,'#c7c4d6');g.restore()}if(front){line([[-10,-25],[-3,-22]],'#53436f',2);line([[10,-25],[3,-22]],'#53436f',2);ellipse(-6,-22,2,2,'#f4d3ff');ellipse(6,-22,2,2,'#f4d3ff')}}
 g.restore()
};
const draw08=drawFX;drawFX=function(f,t){let name=fx?.move;if(!['Psychic','Aura Sphere','Sludge Bomb','Will-O-Wisp','Hypnosis','Confuse Ray','Volt Cataclysm','Phantom Eclipse','Dream Nova','Astral Rupture'].includes(name)){draw08(f,t);return}f=clamp(f);let a=fx.from==='player'?[130,158]:[352,69],b=fx.from==='player'?[352,69]:[130,158],col=moveSpecs[name][2],u=smooth(.22,.65,f),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,signature=name.includes('Cataclysm')||name.includes('Eclipse')||name.includes('Nova')||name.includes('Rupture');g.save();g.beginPath();g.rect(0,0,480,235);g.clip();if(signature){flash('#18233d',.35*Math.sin(Math.PI*f));if(f<.5){orb(a[0],a[1]-15,18+u*25,col);for(let i=0;i<12;i++)ring(a[0],a[1],12+i*6+f*20,col,1,.4)}else{for(let i=0;i<8;i++)lightning(a[0],a[1],b[0]+Math.sin(i)*30,b[1]+Math.cos(i)*25,col,t,i*9);ring(b[0],b[1],25+f*55,col,5,1-f);flash(col,.3*Math.sin(Math.PI*f))}}else if(name==='Hypnosis'||name==='Confuse Ray'||name==='Psychic'){for(let i=0;i<5;i++)ring(b[0],b[1],12+i*9+Math.sin(f*9+i)*8,col,3,Math.sin(f*Math.PI));flash(col,.12*Math.sin(f*Math.PI))}else{orb(x,y,10+u*13,col);for(let i=0;i<6;i++)orb(x+Math.cos(i+t/100)*20,y+Math.sin(i+t/100)*20,3,col,.7)}if(f>.58)sparks(b[0],b[1],col,clamp((f-.58)/.42),signature?42:25,signature?110:55);g.restore()};
function signatureMove(p){return p.d.type==='Electric'?['Volt Cataclysm','electric',39]:p.d.type==='Ghost'?['Phantom Eclipse','ghost',39]:p.d.type==='Fairy'?['Dream Nova','fairy',39]:['Astral Rupture','psychic',39]}
window.addEventListener('keydown',e=>{if(state!=='battle'||busy||e.repeat)return;let k=e.key.toLowerCase(),p=team[active];if(k==='b'&&p.friendship>=65&&!awakeningTurns){awakeningTurns=3;msg='Bond Awakening! Power rises for 3 turns.';sound(880,.25)}if(k==='q'&&p.friendship>=65&&!signatureUsed&&(typeof canUseSignature!=='function'||canUseSignature(p))){signatureUsed=true;menu='root';strike('player',signatureMove(p),enemyTurn)}});
const strike08=strike;strike=function(from,m,done){strike08(from,m,()=>{if(from==='player'&&awakeningTurns>0)awakeningTurns--;done()})};
function capture08(useGreat=false){if(enemy.trainer){msg='Cannot catch a trainer Pokemon!';return}if(useGreat?rareBalls<=0:balls<=0){msg='No balls left!';return}if(useGreat)rareBalls--;else balls--;busy=true;menu='root';let label=useGreat?'Great Ball':'Poke Ball';msg='You threw a '+label+'!';let success=Math.random()<Math.min(.98,(.25+.65*(1-foeHP/foeMax))*(useGreat?1.5:1)*(enemyStatus?1.2:1));let duration=4600;fx={from:'player',type:'catch',capture:true,success,great:useGreat,start:performance.now(),dur:duration};sound(560,.12);later(()=>{msg='The Pokemon was drawn into the ball!';sound(760,.22)},760);for(let j=0;j<3;j++)later(()=>{msg=['One shake...','Two shakes...','Three shakes...'][j];sound(240+j*35,.11)},Math.round(duration*(.45+j*.122)));later(()=>{msg=success?'Gotcha! '+enemy.d.name+' was caught!':'Oh no! The Pokemon broke free!';sound(success?980:165,.35)},Math.round(duration*.81));later(()=>{if(success){let p=ensureMon({d:enemy.d,hp:Math.max(1,foeHP),level:foeLevel,shiny:enemy.shiny});let box=team.length>=4;if(box)storage.push(p);else team.push(p);catchCount++;recordDex();finish('Caught '+enemy.d.name+(box?'! Sent to storage.':'!'),false)}else{fx=null;later(enemyTurn,350)}},duration+80)}
const select08=select;select=function(i){if(state==='battle'&&!busy&&menu==='bag'){if(i===1){capture08(false);return}if(i===2){capture08(true);return}if(i===3){menu='root';return}if(i===0&&potions>0){potions--;let p=team[active];p.hp=Math.min(p.max,p.hp+30);msg='Restored 30 HP!';busy=true;later(enemyTurn,500);return}}select08(i)};
const battle08=battle;battle=function(t){battle08(t);if(typeof FieldUI!=='undefined')return;if(!busy&&menu==='bag'){r(12,291,224,22,'#dae7ce');r(244,291,224,22,'#dae7ce');text('[3] Great Ball ('+rareBalls+')',18,306,'#24413d',11);text('[4] Back',250,306,'#24413d',11)}if(!busy&&menu==='root'&&team[active].friendship>=65)text('B: Bond'+((typeof canUseSignature==='function'&&!canUseSignature(team[active]))?'  Q: Lv15':'  Q: Signature'+(signatureUsed?' USED':'')),468,254,'#8d5d7d',9,'right');if(awakeningTurns>0)text('BOND '+awakeningTurns,465,156,'#9c5a9d',10,'right');if(enemy?.shiny)star(194,27,8,'#e7ae39',0)};
const pack08=()=>({shinySeen,catchCount});function packProgress(){return pack08()}function unpackProgress(d){shinySeen=d.shinySeen||0;catchCount=d.catchCount||0}
