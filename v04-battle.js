/* 0.4 Battle Evolution */
const types={Electric:{Electric:.5,Grass:.5,Water:2,Flying:2,Ground:0,Dragon:.5},Ghost:{Ghost:2,Psychic:2,Dark:.5,Normal:0},Fairy:{Dark:2,Dragon:2,Fighting:2,Fire:.5,Poison:.5,Steel:.5},Normal:{Ghost:0,Rock:.5,Steel:.5},Steel:{Fairy:2,Rock:2,Ice:2,Fire:.5,Water:.5,Electric:.5,Steel:.5},Dark:{Ghost:2,Psychic:2,Dark:.5,Fairy:.5,Fighting:.5}};
const moveType={'Iron Tail':'Steel','Dark Pulse':'Dark','Night Shade':'Ghost'};
const movePP={'Thunderbolt':15,'Quick Attack':30,'Electro Ball':10,'Iron Tail':15,'Shadow Ball':15,'Lick':30,'Dark Pulse':15,'Night Shade':15,'Play Rough':10,'Shadow Claw':15,'Shadow Sneak':30,'Slash':20,'Moonblast':15,'Swift':20,'Dazzling Gleam':10};
const statusChance={'Thunderbolt':['PAR',.2],'Lick':['PAR',.3],'Dark Pulse':['FLINCH',.2],'Shadow Ball':['WEAK',.2],'Play Rough':['WEAK',.2],'Moonblast':['WEAK',.2]};
const abilities={pikachu:'Static',gengar:'Cursed Body',mimikyu:'Disguise',sylveon:'Pixilate'};
let entrance=null,enemyStatus='',foePP={},foeShield=false,foeLevel=8,foeMax=80,dodgeAt=-1,hpAnim={player:null,enemy:null},lastResult='',battleRewards=0;
function ensureMon(p){if(!p)return p;p.level=p.level||8;p.xp=p.xp||0;p.friendship=p.friendship??30;p.status=p.status||'';p.pp=p.pp||Object.fromEntries(p.d.moves.map(m=>[m[0],movePP[m[0]]||15]));p.max=p.d.hp+(p.level-8)*5;p.hp=Math.min(p.hp,p.max);return p}
function moveElement(m,p){return p?.d.id==='sylveon'&&m[1]==='normal'?'Fairy':moveType[m[0]]||({electric:'Electric',ghost:'Ghost',fairy:'Fairy',normal:'Normal'}[m[1]]||'Normal')}
function effectiveness(m,p,target){const element=moveElement(m,p);let ts=target.id==='gengar'?['Ghost','Poison']:target.id==='mimikyu'?['Ghost','Fairy']:[target.type];return ts.reduce((n,t)=>n*(types[element]?.[t]??1),1)}
function restoreMon(p){ensureMon(p);p.hp=p.max;p.status='';p.pp=Object.fromEntries(p.d.moves.map(m=>[m[0],movePP[m[0]]||15]));p.shield=false}
function experience(p,n){ensureMon(p);p.xp+=n;p.friendship=Math.min(100,p.friendship+3);let levels=0;while(p.xp>=p.level*12){p.xp-=p.level*12;p.level++;levels++;p.max=p.d.hp+(p.level-8)*5;p.hp=Math.min(p.max,p.hp+5)}return levels}
const choose04=choose;choose=function(i){choose04(i);if(team.length)ensureMon(team[0])};
const begin04=begin;begin=function(d,isTrainer=false){team.forEach(ensureMon);if(!team[active]||team[active].hp<=0)active=Math.max(0,team.findIndex(p=>p.hp>0));begin04(d,isTrainer);foeLevel=Math.max(6,(team[active]?.level||8)+(isTrainer?2:Math.floor(Math.random()*3)-1));foeMax=d.hp+(foeLevel-8)*5;foeHP=foeMax;foePP=Object.fromEntries(d.moves.map(m=>[m[0],movePP[m[0]]||15]));enemyStatus='';foeShield=false;team.forEach(p=>p.shield=false);hpAnim={player:null,enemy:null};dodgeAt=-1;busy=true;entrance={start:performance.now(),dur:1000};later(()=>{entrance=null;busy=false;msg=(isTrainer?'Trainer sent out ':'Wild ')+d.name+'!'},1050)};
const finish04=finish;finish=function(message,won){if(won&&team[active]){let p=team[active],gain=35+foeLevel*5+(enemy.trainer?35:0),lv=experience(p,gain);battleRewards+=gain;lastResult='+'+gain+' XP'+(lv?' | LEVEL '+p.level:'');message=message+' +'+gain+' XP'+(lv?'! Lv '+p.level:'')}finish04(message,won)};
function statusTick(from){let p=from==='player'?team[active]:null,s=p?p.status:enemyStatus;if(s==='POISON'||s==='BURN'){let damage=Math.max(1,Math.round((p?p.max:foeMax)/12));if(p)p.hp=Math.max(0,p.hp-damage);else foeHP=Math.max(0,foeHP-damage)}}
function canAct(from){let p=from==='player'?team[active]:null,s=p?p.status:enemyStatus;if(s==='FLINCH'){if(p)p.status='';else enemyStatus='';return false}if(s==='SLEEP'){if(Math.random()<.45){if(p)p.status='';else enemyStatus=''}else return false}if(s==='PAR'&&Math.random()<.25)return false;return true}
const strike04= strike;strike=function(from,m,done){let p=from==='player'?ensureMon(team[active]):{d:enemy.d,level:foeLevel,status:enemyStatus,pp:foePP},target=from==='player'?{d:enemy.d,level:foeLevel}:ensureMon(team[active]);if(!canAct(from)){
   if(typeof Wrath!=='undefined' && Wrath.resolve(from,null,foeHP)) return;
   busy=true;msg=p.d.name+' cannot move!';later(done,700);return}let pp=p.pp;if((pp[m[0]]??1)<=0){m=['Struggle','normal',12]}else if(pp[m[0]]!==undefined)pp[m[0]]--;let spec=moveSpecs[m[0]]||['dash',900,'#fff'],duration=spec[1];busy=true;fx={from,type:m[1],move:m[0],start:performance.now(),dur:duration};dodgeAt=-1;msg=p.d.name+' used '+m[0]+'!';sound(m[1]==='electric'?710:m[1]==='ghost'?190:m[1]==='fairy'?880:330,.16);
 later(()=>{sound(490,.13)},Math.round(duration*.28));
 const pending=fx;
 later(()=>{const hpBeforeHit=foeHP;let mult=effectiveness(m,p,target.d),crit=Math.random()<.08,damage=Math.round(m[2]*(1+(p.level-8)*.055)*mult*(crit?1.5:1)*(p.status==='WEAK'?.8:1)*(.92+Math.random()*.16)*(typeof combatPower==='function'?combatPower(from,m,p):1));
 if(from==='player'&&enemy.d.id==='mimikyu'&&!foeShield&&damage>0){foeShield=true;damage=0;msg='Mimikyu Disguise absorbed the blow!'}
 else if(typeof primordialVeil==='function'&&primordialVeil(from,target,damage)){target.shield=true;damage=0;msg='Primordial Veil nullified the attack!'} else if(from==='enemy'&&target.d.id==='mimikyu'&&!target.shield&&damage>0){target.shield=true;damage=0;msg='Disguise absorbed the blow!'}
 else {if(from==='enemy'&&dodgeAt>=.43&&dodgeAt<=.65){damage=Math.round(damage*.5);msg='Perfect dodge! Reduced damage.'}else msg=mult===0?'It has no effect!':crit?'Critical hit!':mult>1?'Super effective!':mult<1?'Not very effective...':p.d.name+' dealt '+damage+' damage!'}
 if(from==='player'){foeHP=Math.max(0,foeHP-damage)}else target.hp=Math.max(0,target.hp-damage);
 let sc=statusChance[m[0]];if((damage||m[2]===0&&mult>0)&&sc&&Math.random()<sc[1]){if(from==='player'&&!enemyStatus)enemyStatus=sc[0];if(from==='enemy'&&!target.status)target.status=sc[0]}
 if(damage&&spec[0]==='dash'&&target.d.id==='pikachu'&&Math.random()<.25){if(from==='player')p.status=p.status||'PAR';else enemyStatus=enemyStatus||'PAR'}
 if(damage&&target.d.id==='gengar'&&Math.random()<.15&&pp[m[0]]!==undefined)pp[m[0]]=Math.max(0,pp[m[0]]-2);
 if(typeof onPrimordialHit==='function')onPrimordialHit(from,m,p,target,damage,hpBeforeHit);statusTick(from);
 if(typeof Wrath!=='undefined' && Wrath.resolve(from,m,hpBeforeHit)) return;
 sound(105,.18)},Math.round(duration*.64));
 later(()=>{if(fx!==pending)return;fx=null;done()},duration+430)};
enemyTurn=function(){if(foeHP<=0){finish(enemy.d.name+' fainted! You won!',true);return}if(team[active].hp<=0){let n=team.findIndex(p=>p.hp>0);if(n<0){finish('Your team fainted!',false);return}active=n}const p=team[active],avail=enemy.d.moves.filter(m=>foePP[m[0]]>0);let m=avail.sort((a,b)=>b[2]*effectiveness(b,{d:enemy.d},p.d)-a[2]*effectiveness(a,{d:enemy.d},p.d))[Math.random()<.72?0:Math.min(1,avail.length-1)]||['Struggle','normal',12];strike('enemy',m,()=>{
 // A burn, poison or confusion can finish the foe during its own turn.
 if(foeHP<=0 && team.some(q=>q.hp>0)){finish(enemy.d.name+' fainted! You won!',true);return}
 if(p.hp<=0){let i=team.findIndex(q=>q.hp>0);if(i<0){finish('Your team fainted!',false);return}active=i;msg='Go, '+team[i].d.name+'!'}else msg='What will '+team[active].d.name+' do?';busy=false;menu='root';if(typeof Wrath!=='undefined')Wrath.resume()})};
const select04=select;select=function(i){if(state==='battle'&&!busy&&menu==='moves'&&team[active]?.d.moves[i]&&(team[active].pp[team[active].d.moves[i][0]]??0)<=0){msg='No PP left for that move!';return}select04(i)};
window.addEventListener('keydown',e=>{if(e.code==='Space'&&state==='battle'&&fx?.from==='enemy'&&fx.move&&dodgeAt<0){dodgeAt=clamp((performance.now()-fx.start)/fx.dur)}});
function hpNew(d,hp,max,level,status,x,y,t,key){panel(x,y,178,55);text(d.name,x+9,y+16);text('Lv. '+level,x+168,y+16,'#4f6151',10,'right');text('HP',x+9,y+35,'#4c6558',10);r(x+30,y+26,137,9,'#334c45');if(hpAnim[key]===null)hpAnim[key]=hp;hpAnim[key]+=(hp-hpAnim[key])*.14;r(x+32,y+28,133*Math.max(0,hpAnim[key]/max),5,hp/max>.5?'#58b968':hp/max>.2?'#e8bd51':'#e26a61');text(hp+' / '+max,x+167,y+47,'#536358',9,'right');if(status)text(status,x+9,y+48,'#a64d74',9)}
battle=function(t){battleTime=t;let a=ensureMon(team[active]),f=fx?clamp((t-fx.start)/fx.dur):0,still=(typeof FlameStage!=='undefined'&&FlameStage.still(fx?.move))||(typeof NoxStage!=='undefined'&&NoxStage.still(fx?.move))||(typeof Wrath!=='undefined'&&Wrath.current()&&Wrath.quiet()),impact=!still&&fx?.move&&f>.55&&f<.8,zoom=!still&&fx?.move?1+.07*Math.sin(f*Math.PI):1;
 g.save();g.beginPath();g.rect(0,0,W,236);g.clip();g.translate(W/2,H/3);g.scale(zoom,zoom);g.translate(-W/2+(impact?Math.sin(f*100)*3:0),-H/3);
 let sky=g.createLinearGradient(0,-20,0,235);sky.addColorStop(0,'#cde9cd');sky.addColorStop(.65,'#e8f1d1');sky.addColorStop(1,'#a8c993');g.fillStyle=sky;g.fillRect(-25,-25,530,285);for(let i=-1;i<10;i++){ellipse(i*67,81,54,35,'#99c596');ellipse(i*67+13,91,56,28,'#b7d5a1')}r(-25,105,530,150,'#b5d29c');ellipse(352,115,88,15,'#83ae75');ellipse(352,112,81,12,'#d4e3aa');ellipse(124,218,105,17,'#80ab70');ellipse(124,215,96,13,'#d6e6a9');
 if(typeof NightmareCastle!=='undefined') NightmareCastle.backdrop(enemy.d);
 if(typeof Flame!=='undefined' && enemy.d===Flame.boss) Flame.arena(t);
 if (fx?.move && typeof NoxStage !== 'undefined') NoxStage.backdrop(fx.move,f);
 const flameCue=typeof FlameStage!=='undefined'&&FlameStage.lookup(fx?.move);
 if(flameCue&&!still)FlameStage.background(flameCue,f);
 if(typeof Wrath!=='undefined') Wrath.aura(t);
 let ep=entrance?clamp((t-entrance.start)/entrance.dur):1,sc=entrance?smooth(.30,.86,ep):1;if(foeHP<=0&&!fx)sc*=.55;
 sprite(enemy.d,'front',353-62.5*sc,115-114*sc,125*sc,false,sc);let ps=a.hp<=0&&!fx?.5:1;sprite(a.d,'back',44,83+Math.sin(t/360)*1.2,160*ps,false,ps);
 if(entrance){if(ep<.55){captureBall(352,104,58,0,0,smooth(.15,.45,ep));ring(352,90,10+ep*55,'#fff6d1',3,1-ep)}if(ep>.2&&ep<.8)sparks(352,87,'#fff3d5',clamp((ep-.2)/.6),22,55)}
 if(fx && !(typeof Wrath!=='undefined' && Wrath.effect(f)))drawFX(f,t);
 g.restore();
 if(typeof FieldUI!=='undefined')return;
 hpNew(enemy.d,foeHP,foeMax,foeLevel,enemyStatus,8,12,t,'enemy');hpNew(a.d,a.hp,a.max,a.level,a.status,294,163,t,'player');
 r(310,220,145,3,'#4d6b63');r(310,220,145*a.xp/(a.level*12),3,'#65c6e8');panel(0,236,480,84,'#fff7e5');text(msg.slice(0,67),12,254,'#243c39',11);
 const opts=menu==='moves'?a.d.moves.map(m=>m[0]+' '+(a.pp[m[0]]??0)+'PP'):menu==='bag'?['Potion ('+potions+')','Poke Ball ('+balls+')','Back']:menu==='team'?team.map((p,i)=>p.d.name+' '+p.hp+'HP'+(i===active?' *':'')):['FIGHT','BAG','POKEMON','RUN'];
 if(!busy)opts.forEach((s,i)=>{let x=12+i%2*232,y=266+Math.floor(i/2)*25;r(x,y,224,22,'#dae7ce');text('['+(i+1)+'] '+s,x+6,y+15,'#24413d',11)});else if(fx?.from==='enemy'&&fx.move)text(f>.43&&f<.65?'SPACE! DODGE':'Time SPACE before impact',460,303,'#697e69',11,'right');else text('...',460,303,'#59766a',14,'right')
};
