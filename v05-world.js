/* 0.5 Living exploration */
let region='route',areaSteps=0,worldClock=9*60,weather='clear',companion={x:14,y:14},wilds=[],groundItems=[],foundItems=new Set(),coins=120,overlay=null,dialogue=null;
const regions={route:{name:'VERDANT ROUTE',weather:'clear',spawn:[14,13],species:[0,1,2,3]},village:{name:'VERDANT VILLAGE',weather:'clear',spawn:[14,14],species:[0]},forest:{name:'WHISPERING FOREST',weather:'fog',spawn:[14,15],species:[1,2]},lake:{name:'MOONLIGHT LAKE',weather:'rain',spawn:[14,15],species:[0,3]},cave:{name:'FORGOTTEN CAVE',weather:'dark',spawn:[14,15],species:[1,2]},sanctuary:{name:'ANCIENT SANCTUARY',weather:'clear',spawn:[14,15],species:[3]},center:{name:'POKEMON CENTER',weather:'indoor',spawn:[14,13],species:[]},mart:{name:'POKEMON MART',weather:'indoor',spawn:[14,13],species:[]},gym:{name:'VERDANT GYM',weather:'indoor',spawn:[14,13],species:[]}};
const exits05={route:[{x:14,y:16,to:'village',spawn:[14,2],label:'Village'},{x:1,y:9,to:'forest',spawn:[27,9],label:'Forest'},{x:28,y:9,to:'lake',spawn:[2,9],label:'Lake'}]};
function worldNPCs(){return region==='route'?[{...nurse,kind:'nurse',role:'heal'},{...trainer,kind:'trainer',role:'trainer'}]:[]}
function currentExits(){return exits05[region]||[]}
function makeWilds(){wilds=[];let list=regions[region].species;for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++)if(map[y][x]==='tall'&&(x*13+y*7)%37===0&&list.length)wilds.push({x,y,d:dex[list[(x+y)%list.length]],dir:0});wilds=wilds.slice(0,5)}
function makeItems(){groundItems=[];for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++)if(map[y][x]==='grass'&&(x*31+y*17)%173===0){let id=region+':'+x+','+y;if(!foundItems.has(id))groundItems.push({x,y,id,kind:(x+y)%2?'Potion':'Poke Ball'})}groundItems=groundItems.slice(0,3)}
function refreshArea(){weather=regions[region].weather;areaSteps=0;companion={x:player.x,y:player.y};makeWilds();makeItems()}
function showDialogue(lines){dialogue={lines:Array.isArray(lines)?lines:[lines],i:0};keys.clear()}
function advanceDialogue(){if(dialogue&&++dialogue.i>=dialogue.lines.length)dialogue=null}
function markSeen(d){if(typeof seenDex!=='undefined')seenDex.add(d.id)}
const begin05=begin;begin=function(d,trainer=false){markSeen(d);begin05(d,trainer)};
const choose05=choose;choose=function(i){choose05(i);if(state==='world')refreshArea()};
function near05(o){return Math.abs(player.x-o.x)+Math.abs(player.y-o.y)<=1}
function healAll(){team.forEach(restoreMon);balls=Math.max(balls,5);potions=Math.max(potions,3);showDialogue(['Welcome to the healing station!','Your team is fully restored. Supplies replenished.']);sound(750,.2)}
function npcInteract(n){if(n.role==='heal')healAll();else if(n.role==='trainer'){if(trainerDone)showDialogue('Great battle! Keep exploring.');else begin(dex[3],true)}}
interact=function(){if(state!=='world')return;if(overlay)return;if(dialogue){advanceDialogue();return}let n=worldNPCs().find(near05);if(n){npcInteract(n);return}let w=wilds.find(near05);if(w){begin(w.d);return}let item=groundItems.find(near05);if(item){pickItem(item);return}let e=currentExits().find(near05);if(e){if(typeof travel==='function')travel(e.to,e.spawn);return}showDialogue(['Your partner is watching the surroundings.','Walk through tall grass or approach a wild Pokemon.'])};
function pickItem(item){if(foundItems.has(item.id))return;foundItems.add(item.id);if(item.kind==='Potion')potions++;else balls++;groundItems=groundItems.filter(o=>o.id!==item.id);alert('Found a '+item.kind+'!');sound(720,.1)}
function passable(x,y){let v=map[y]?.[x];return !!v&&!['tree','water','house','door','wall'].includes(v)&&!worldNPCs().some(o=>o.x===x&&o.y===y)}
function advanceWilds(){for(let w of wilds){if(Math.random()<.55){let d=[[0,1],[0,-1],[-1,0],[1,0]][Math.floor(Math.random()*4)],x=w.x+d[0],y=w.y+d[1];if(map[y]?.[x]==='tall'&&!(x===player.x&&y===player.y)&&!wilds.some(o=>o!==w&&o.x===x&&o.y===y)){w.x=x;w.y=y}}}}
walk=function(t){if(state!=='world'||overlay||dialogue||t<walkAt)return;let dx=0,dy=0;if(keys.has('arrowup')||keys.has('w')){dy=-1;player.dir=1}else if(keys.has('arrowdown')||keys.has('s')){dy=1;player.dir=0}else if(keys.has('arrowleft')||keys.has('a')){dx=-1;player.dir=2}else if(keys.has('arrowright')||keys.has('d')){dx=1;player.dir=3}if(!dx&&!dy)return;walkAt=t+105;let x=player.x+dx,y=player.y+dy,e=currentExits().find(o=>o.x===x&&o.y===y);if(e&&typeof travel==='function'){travel(e.to,e.spawn);return}if(!passable(x,y))return;companion={x:player.x,y:player.y};player.x=x;player.y=y;player.step++;steps++;areaSteps++;worldClock=(worldClock+3)%1440;if(team[active]&&steps%18===0)team[active].friendship=Math.min(100,team[active].friendship+1);if(steps%4===0)advanceWilds();let it=groundItems.find(o=>o.x===x&&o.y===y);if(it)pickItem(it);let w=wilds.find(o=>o.x===x&&o.y===y);if(w&&t-lastBattle>1500){begin(w.d);return}if(map[y][x]==='tall'&&t-lastBattle>2200&&areaSteps>3&&Math.random()<.12){let pool=regions[region].species;let d=dex[pool[Math.floor(Math.random()*pool.length)]];if(d)begin(d)}};
function tinyMon(d,x,y,t){ellipse(x*16+8,y*16+14,6,2,'#476e4a');oldCaptureSprite(d,'front',x*16-5,y*16-8+Math.sin(t/250),26,false,1)}
function drawWeather(t){if(weather==='rain'){g.save();g.globalAlpha=.30;for(let i=0;i<54;i++){let x=(i*79+t*.09)%W,y=(i*53+t*.24)%288;line([[x,y],[x-4,y+11]],'#cae9ff',1)}g.restore()}if(weather==='fog'){g.save();g.globalAlpha=.13;for(let i=0;i<5;i++)ellipse((i*151+t*.008)%650-70,50+i*53,135,19,'#d6efcf');g.restore()}let h=worldClock/60;if(weather==='dark'||(weather!=='indoor'&&(h<6||h>=19))){g.save();g.globalAlpha=weather==='dark'?.30:.20;r(0,0,480,288,'#172943');g.restore()} }
function drawDialogue(){if(!dialogue)return;panel(5,235,470,53);text(dialogue.lines[dialogue.i],16,258,'#263e38',11);text('Z / ENTER >',460,278,'#657965',10,'right')}
overworld=function(t){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)tile(x,y,map[y][x],t);
 if(region==='route')text('HEAL',14*T+8,3*T+12,'#fff5d6',10,'center');
 for(const e of currentExits()){r(e.x*T+1,e.y*T+5,14,7,'#e9d6a6');text('>',e.x*T+8,e.y*T+12,'#6a573f',11,'center')}
 for(const item of groundItems){let y=item.y*T+8+Math.sin(t/190)*2;ellipse(item.x*T+8,y+4,5,2,'#477749');ellipse(item.x*T+8,y,4,4,'#e75c57');r(item.x*T+4,y,8,3,'#fff0d6');r(item.x*T+7,y,2,2,'#343e3a')}
 for(const w of wilds)tinyMon(w.d,w.x,w.y,t);
 for(const n of worldNPCs())person(n.x,n.y,0,0,n.kind||'trainer');
 if(team[active]&&(companion.x!==player.x||companion.y!==player.y))tinyMon(team[active].d,companion.x,companion.y,t);
 person(player.x,player.y,player.dir,player.step,'player');drawWeather(t);
 r(0,288,480,32,'#213d37');text(regions[region].name,9,301,'#d7f2c9',10);text('WINS '+wins+' | $'+coins,9,314,'#a8d4b1',10);let h=Math.floor(worldClock/60),m=worldClock%60;text(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+weather.toUpperCase(),471,301,'#d9e8c8',10,'right');let a=team[active];text(a.d.name+' Lv'+a.level+' '+a.hp+'/'+a.max+' HP',471,314,'#fff4cb',10,'right');
 if(t<noticeUntil&&!dialogue){panel(8,250,464,34);text(notice.slice(0,65),18,271)}drawDialogue();if(overlay&&typeof drawOverlay==='function')drawOverlay(t)
};
