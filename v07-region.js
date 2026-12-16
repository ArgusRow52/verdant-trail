/* 0.7 A connected miniature region */
const originalRoute=map.map(row=>row.slice());
Object.assign(exits05,{
 village:[{x:14,y:1,to:'route',spawn:[14,15],label:'Route'},{x:7,y:6,to:'center',spawn:[14,15],label:'Center'},{x:21,y:6,to:'mart',spawn:[14,15],label:'Mart'},{x:14,y:11,to:'gym',spawn:[14,15],label:'Gym'}],
 forest:[{x:28,y:9,to:'route',spawn:[2,9],label:'Route'},{x:14,y:1,to:'cave',spawn:[14,15],label:'Cave'}],
 lake:[{x:1,y:9,to:'route',spawn:[27,9],label:'Route'},{x:14,y:1,to:'sanctuary',spawn:[14,15],label:'Sanctuary'}],
 cave:[{x:14,y:16,to:'forest',spawn:[14,2],label:'Forest'}],
 sanctuary:[{x:14,y:16,to:'lake',spawn:[14,2],label:'Lake'}],
 center:[{x:14,y:16,to:'village',spawn:[7,7],label:'Village'}],
 mart:[{x:14,y:16,to:'village',spawn:[21,7],label:'Village'}],
 gym:[{x:14,y:16,to:'village',spawn:[14,12],label:'Village'}]
});
const buildings=[{x:5,y:3,w:5,h:4,door:7,label:'CENTER',roof:'#bb535c'},{x:19,y:3,w:5,h:4,door:21,label:'MART',roof:'#527bb3'},{x:11,y:8,w:7,h:4,door:14,label:'GYM',roof:'#c5974b'}];
function areaMap(id){if(id==='route')return originalRoute.map(a=>a.slice());let indoor=['center','mart','gym'].includes(id),a=Array.from({length:MH},(_,y)=>Array.from({length:MW},(_,x)=>x===0||y===0||x===MW-1||y===MH-1?indoor?'wall':'tree':indoor?'floor':'grass'));let fill=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)a[j][i]=v};
 if(id==='village'){fill(13,1,3,16,'path');fill(2,6,26,2,'path');fill(2,12,26,2,'path');for(let b of buildings)fill(b.x,b.y,b.w,b.h,'house');fill(2,3,2,3,'tree');fill(26,12,2,4,'tree')}
 if(id==='forest'){for(let y=2;y<16;y++)for(let x=2;x<28;x++)if((x*11+y*7)%13<4)a[y][x]='tree';fill(3,3,8,5,'tall');fill(19,11,7,5,'tall');fill(13,1,3,16,'path');fill(1,8,28,3,'path')}
 if(id==='lake'){fill(5,3,7,12,'water');fill(19,3,7,12,'water');fill(13,1,3,16,'path');fill(1,8,12,3,'path');fill(2,2,3,5,'tall');fill(25,10,3,5,'tall')}
 if(id==='cave'){fill(1,1,28,16,'stone');fill(13,1,3,16,'path');fill(3,3,8,6,'tall');fill(19,6,8,8,'tall');for(let y=2;y<16;y+=3){a[y][11]='tree';a[y][17]='tree'}}
 if(id==='sanctuary'){fill(1,1,28,16,'stone');fill(13,2,3,15,'path');fill(4,3,5,4,'water');fill(21,3,5,4,'water');fill(3,11,7,4,'tall');fill(20,11,7,4,'tall');fill(11,4,7,4,'altar')}
 if(indoor){fill(3,2,24,3,'wall');fill(4,8,6,2,'rug');fill(20,8,6,2,'rug');fill(12,6,6,10,'rug');if(id==='gym'){fill(5,5,20,5,'arena');fill(12,10,6,6,'rug')} }
 for(let e of exits05[id]||[])a[e.y][e.x]='path';return a}
function travel(id,spawn,silent=false){if(!regions[id])return false;if(id==='sanctuary'&&!badges&&!silent){showDialogue(['An ancient seal blocks this path.','Earn the Verdant Badge to enter.']);return false}region=id;let a=areaMap(id);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)map[y][x]=a[y][x];let pos=spawn||regions[id].spawn;player.x=pos[0];player.y=pos[1];player.dir=0;dialogue=null;overlay=null;keys.clear();refreshArea();if(!silent)alert(regions[id].name);return true}
const npc07=worldNPCs;worldNPCs=function(){let n=npc07();let extra={village:[{x:9,y:10,kind:'trainer',role:'guide'}],forest:[{x:14,y:5,kind:'trainer',role:'ranger'}],lake:[{x:17,y:10,kind:'nurse',role:'lakeguide'}],cave:[{x:14,y:4,kind:'trainer',role:'cavetrainer'}],center:[{x:14,y:5,kind:'nurse',role:'heal'}],mart:[{x:14,y:5,kind:'trainer',role:'shop'}],gym:[{x:14,y:5,kind:'trainer',role:'gym'}],sanctuary:[{x:14,y:7,kind:'nurse',role:'legend'}]};return n.concat(extra[region]||[])};
const interact07=npcInteract;npcInteract=function(n){if(n.role==='shop'){openOverlay('shop');return}let lines={guide:['Welcome to Verdant Village!','Center west, Mart east, Gym south.'],ranger:['The old cave lies to the north.','Ghost Pokemon wander here.'],lakeguide:['A sealed sanctuary lies north of the lake.','A gym badge will open the ancient gate.']};if(lines[n.role]){showDialogue(lines[n.role]);return}if(n.role==='cavetrainer'){begin(dex[1],true);return}if(n.role==='gym'||n.role==='legend'){showDialogue('A challenge awaits here.');return}interact07(n)};
const tile07=tile;tile=function(x,y,t,time){let X=x*16,Y=y*16;if(t==='floor'||t==='wall'||t==='rug'||t==='arena'||t==='stone'||t==='altar'){let palette={floor:['#d9d3b3','#c7bf9e'],wall:['#58716c','#3a5756'],rug:['#9b554f','#bc7664'],arena:['#80a9a0','#63928b'],stone:['#747b73','#606c67'],altar:['#98998a','#c2baa1']}[t];r(X,Y,16,16,palette[0]);r(X,Y+15,16,1,palette[1]);r(X+15,Y,1,16,palette[1]);if(t==='stone')r(X+((x*3+y)%9),Y+5,3,1,'#a3a697');if(t==='altar')r(X+5,Y+5,6,6,'#d4c99c');return}if(t==='house'&&region==='village'){let b=buildings.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);if(b){let roof=y<b.y+2;r(X,Y,16,16,roof?b.roof:'#f1e4b9');r(X,Y+14,16,2,roof?'#4c4e4b':'#a79c80');if(roof)r(X,Y+2,16,2,'#db9b82');if(!roof&&x!==b.door){r(X+3,Y+3,10,9,'#547882');r(X+4,Y+4,8,3,'#afd6d4')}if(x===b.door&&y===b.y+1)text(b.label,X+8,Y+12,'#fff4de',9,'center');return}}tile07(x,y,t,time)};
const begin07=begin;begin=function(d,isTrainer=false){begin07(d,isTrainer);if(region==='cave')enemyStatus='';};
