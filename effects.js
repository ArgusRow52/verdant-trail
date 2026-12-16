/* Verdant Trail v0.2: model animation and move choreography */
const clips={idle:6,cast:8,dash:8,hurt:5}, frames={};
for(const d of dex)for(const v of ['front','back'])for(const [k,n] of Object.entries(clips))for(let i=0;i<n;i++){let im=new Image();im.src='sprites/'+d.id+'-'+v+'-'+k+'-'+i+'.png';frames[d.id+'-'+v+'-'+k+'-'+i]=im;}
const originalSprite=sprite,originalBattle=battle;
let battleTime=0;
const moveSpecs={
 'Thunderbolt':['cast',1550,'#ffe34e'],'Quick Attack':['dash',850,'#edffff'],'Electro Ball':['cast',1450,'#b9ff4c'],'Iron Tail':['dash',1150,'#e1f4ff'],
 'Shadow Ball':['cast',1550,'#a25bff'],'Lick':['dash',1050,'#d57cb6'],'Dark Pulse':['cast',1450,'#a24acf'],'Night Shade':['cast',1500,'#544cba'],
 'Play Rough':['dash',1250,'#ff94cb'],'Shadow Claw':['dash',1100,'#b873ff'],'Shadow Sneak':['dash',1100,'#7861bf'],'Slash':['dash',950,'#f2f8df'],
 'Moonblast':['cast',1850,'#ffa9ee'],'Swift':['cast',1250,'#ffe177'],'Dazzling Gleam':['cast',1500,'#fbb6ff']
};
function smooth(a,b,x){let z=Math.max(0,Math.min(1,(x-a)/(b-a)));return z*z*(3-2*z)}
function clamp(x){return Math.max(0,Math.min(1,x))}
function rand(i){return ((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1}
sprite=function(d,v,x,y,size,flip=false,opacity=1){
 let k='idle',i=Math.floor(battleTime/115)%6,shiftX=0,shiftY=0;
 if(state==='battle'&&fx&&fx.move){const f=clamp((battleTime-fx.start)/fx.dur),attacker=(v==='back')===(fx.from==='player'),spec=moveSpecs[fx.move]||['cast',1000,'#fff'];if(attacker){k=(typeof attackMotion!=='undefined'&&attackMotion[fx.move]&&frames[d.id+'-'+v+'-'+attackMotion[fx.move]+'-0'])?attackMotion[fx.move]:spec[0];i=Math.min(clips[k]-1,Math.floor(f*clips[k]));if(typeof motionOffset==='function'){[shiftX,shiftY]=motionOffset(k,f,v)}else if(k==='dash'){shiftX=(v==='back'?1:-1)*Math.sin(Math.PI*f)**3*65;shiftY=-Math.sin(Math.PI*f)*15}}else if(f>.55){k='hurt';i=Math.min(4,Math.floor((f-.55)/.45*5));shiftX=(v==='back'?-1:1)*Math.sin(f*92)*7*(1-f)}}
 const im=frames[d.id+'-'+v+'-'+k+'-'+i];if(!im||!im.complete||!im.naturalWidth){originalSprite(d,v,x,y,size,flip,opacity);return}g.save();g.globalAlpha=opacity;if(state==='battle'&&fx?.move&&(k==='pounce'||k==='sweep')){let f=clamp((battleTime-fx.start)/fx.dur);if(f>.23&&f<.75){for(let j=3;j>=1;j--){g.globalAlpha=opacity*.13*(4-j)/3;g.drawImage(im,x+shiftX*(1-j*.13),y+shiftY+j*2,size,size)}g.globalAlpha=opacity}}g.drawImage(im,x+shiftX,y+shiftY,size,size);g.restore()
};
battle=function(t){battleTime=t;originalBattle(t)};
function line(points,col,w=2,alpha=1){g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.restore()}
function ring(x,y,r,col,w=2,alpha=1){if(r<=0)return;g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.restore()}
function orb(x,y,r,col,alpha=1){if(r<=0)return;g.save();g.globalAlpha*=alpha;g.shadowBlur=r*.8;g.shadowColor=col;ellipse(x,y,r,r,col);ellipse(x-r*.18,y-r*.24,r*.48,r*.48,'#fff8ff');g.restore()}
function star(x,y,r,col,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=col;g.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,b=i%2?r*.42:r;g.lineTo(Math.cos(a)*b,Math.sin(a)*b)}g.closePath();g.fill();g.restore()}
function sparks(x,y,col,f,n=22,radius=72){for(let i=0;i<n;i++){let a=rand(i+3)*Math.PI*2,rr=(.35+rand(i+66)*.65)*radius*f;let px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.7;g.globalAlpha=1-f;line([[px,py],[px+Math.cos(a)*7,py+Math.sin(a)*7]],col,2+rand(i)*2)}g.globalAlpha=1}
function lightning(x1,y1,x2,y2,col,t,seed=0){let pts=[[x1,y1]];for(let i=1;i<12;i++){let u=i/12,off=(rand(i+seed+Math.floor(t/50)*13)-.5)*25*Math.sin(u*Math.PI);pts.push([x1+(x2-x1)*u+off,y1+(y2-y1)*u+off])}pts.push([x2,y2]);line(pts,col,8,.38);line(pts,col,4);line(pts,'#ffffed',1.5)}
function slash(x,y,r,col,rot,f){g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=7;g.lineWidth=7*(1-f)+1;g.beginPath();g.ellipse(0,0,r,r*.36,0,-1.4,1.6);g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.restore()}
function flash(col,alpha){g.save();g.globalAlpha=alpha;r(0,0,480,235,col);g.restore()}
const oldFX=drawFX;
drawFX=function(f,t){if(!fx.move){oldFX(f,t);return}f=clamp(f);let from=fx.from==='player',ax=from?130:352,ay=from?158:69,bx=from?352:130,by=from?69:158,dir=from?1:-1,name=fx.move,col=(moveSpecs[name]||[])[2]||'#fff',q=smooth(.27,.67,f),x=ax+(bx-ax)*q,y=ay+(by-ay)*q,hit=clamp((f-.58)/.42),charge=smooth(0,.32,f);g.save();g.beginPath();g.rect(0,0,480,235);g.clip();
 switch(name){
 case 'Thunderbolt':
  if(f<.35){ring(ax,ay,10+charge*28,col,3,charge);for(let i=0;i<6;i++){let a=i*Math.PI/3+t/140;lightning(ax,ay,ax+Math.cos(a)*30,ay+Math.sin(a)*30,col,t,i*5)}}
  if(f>.25&&f<.82){lightning(bx-8,-15,bx,by,col,t);lightning(ax,ay,bx,by,col,t,20);flash('#fffac5',.12+Math.sin(t/30)**2*.16);ring(bx,by,10+hit*35,col,3,1-hit)}break;
 case 'Electro Ball':
  if(f<.72){orb(x,y,5+charge*15,col);ring(x,y,22,col,2,.75);for(let i=0;i<4;i++){let a=i*1.57+t/80;lightning(x,y,x+Math.cos(a)*27,y+Math.sin(a)*27,col,t,i*7)}}else{ring(bx,by,10+hit*65,col,5,1-hit);flash(col,.1*(1-hit))}break;
 case 'Quick Attack':
  for(let i=0;i<12;i++){let yy=ay+(by-ay)*q+(rand(i)-.5)*44,xx=ax+(bx-ax)*q-dir*(i*8+10);line([[xx-dir*28,yy],[xx,yy]],'#eaffff',1+rand(i)*2,Math.sin(f*Math.PI))}if(f>.4)star(bx,by,26*(1-hit),col,f*4);break;
 case 'Iron Tail':
  if(f>.24&&f<.8){slash(x,y,35,col,dir*(f*5-2),f);slash(x-dir*8,y+4,25,'#809dac',dir*(f*5-2),f)}if(f>.55){star(bx,by,40*(1-hit),col,0);ring(bx,by,8+hit*45,'#bbd7e5',3,1-hit)}break;
 case 'Shadow Ball':
  flash('#21143d',.15*Math.sin(f*Math.PI));if(f<.74){orb(x,y,8+charge*17,'#401d73');ring(x,y,25,col,3,.8);for(let i=0;i<8;i++){let a=i*.785+t/130;orb(x+Math.cos(a)*24,y+Math.sin(a)*24,3,col,.65)}}else{ring(bx,by,8+hit*60,col,6,1-hit);orb(bx,by,24*(1-hit),'#6f30a8',1-hit)}break;
 case 'Lick':
  if(f>.2&&f<.76){let ext=Math.sin((f-.2)/.56*Math.PI);let lx=ax+(bx-ax)*ext,ly=ay+(by-ay)*ext;line([[ax,ay],[ax+dir*25,ay+12],[lx,ly]],'#733855',11);line([[ax,ay],[ax+dir*25,ay+12],[lx,ly]],'#e58ab5',6);ellipse(lx,ly,7,9,'#eb9fbe')}break;
 case 'Dark Pulse':
  flash('#170d29',.27*Math.sin(f*Math.PI));for(let i=0;i<5;i++){let u=clamp((f-.14-i*.07)/.5);if(u>0&&u<1){let xx=ax+(bx-ax)*u,yy=ay+(by-ay)*u;ring(xx,yy,12+u*21,col,6,.75*(1-u*.5));ring(xx,yy,7+u*17,'#3a1b65',3)}}break;
 case 'Night Shade':
  flash('#161536',.5*Math.sin(f*Math.PI));if(f>.2){let a=Math.sin(f*Math.PI);g.save();g.globalAlpha=a*.8;ellipse(bx,by-12,32,39,'#31234e');ellipse(bx-10,by-17,5,3,'#d8b6ff');ellipse(bx+10,by-17,5,3,'#d8b6ff');g.restore();for(let i=0;i<3;i++)ring(bx,by,12+i*13+hit*20,col,2,a)}break;
 case 'Play Rough':
  if(f>.22&&f<.85){for(let i=0;i<14;i++){let xx=bx+(rand(i)-.5)*76,yy=by+(rand(i+20)-.5)*65;ellipse(xx,yy,9+rand(i)*9,8,'#f4bfdd');star(xx,yy,5+rand(i)*9,i%2?'#ff78ba':'#fff2a2',f*8)}}break;
 case 'Shadow Claw':
  flash('#231733',.13*Math.sin(f*Math.PI));if(f>.28&&f<.9){for(let i=0;i<3;i++)slash(bx+(i-1)*12,by+(i-1)*8,35,col,-.65,f)}break;
 case 'Shadow Sneak':
  if(f<.65){ellipse(x,y+22,26+charge*12,8,'#2b2449');for(let i=0;i<5;i++)ellipse(x-dir*i*13,y+22+i,14-i,5,'#574372')}else{for(let i=0;i<5;i++)line([[bx+(i-2)*9,by+25],[bx+(i-2)*15,by-20-hit*18]],col,4,1-hit)}break;
 case 'Slash':
  if(f>.28&&f<.8){slash(bx,by,41,'#f6fff5',-.85,f);slash(bx+6,by+3,33,'#83c0b9',-.85,f)}break;
 case 'Moonblast':
  flash('#25214a',.32*Math.sin(f*Math.PI));if(f<.48){orb(ax,ay-42,10+charge*21,'#ffe7ff',.9);ring(ax,ay-42,39,col,2,.8);for(let i=0;i<8;i++){let a=i*.785+t/170;star(ax+Math.cos(a)*40,ay-42+Math.sin(a)*30,5,col,a)}}else if(f<.78){let u=smooth(.48,.76,f);orb(ax+(bx-ax)*u,ay-42+(by-ay+42)*u,26,col);ring(ax+(bx-ax)*u,ay-42+(by-ay+42)*u,31,'#fff',3)}else{flash('#fff2fa',.55*(1-hit));ring(bx,by,20+hit*80,col,5,1-hit)}break;
 case 'Swift':
  for(let i=0;i<7;i++){let u=clamp((f-.12-i*.045)/.56);if(u>0&&u<1)star(ax+(bx-ax)*u,ay+(by-ay)*u+Math.sin(u*Math.PI)*(i-3)*11,8+rand(i)*5,col,t/110+i)}break;
 case 'Dazzling Gleam':
  if(f<.4){orb(ax,ay,8+charge*16,col);ring(ax,ay,20+charge*15,'#fff',2)}else{flash('#ffe6ff',Math.sin(f*Math.PI)*.36);for(let i=0;i<16;i++){let a=i*Math.PI/8+f;line([[ax,ay],[ax+Math.cos(a)*250,ay+Math.sin(a)*180]],i%2?col:'#fff',2,.65*Math.sin(f*Math.PI));star(bx+(rand(i)-.5)*95,by+(rand(i+12)-.5)*78,7,col,a)}}break;
 }
 if(f>.58)sparks(bx,by,col,hit,name==='Moonblast'?38:20,name==='Moonblast'?90:55);g.restore()
};
strike=function(from,m,done){busy=true;let spec=moveSpecs[m[0]]||['cast',1100,colors[m[1]]],duration=spec[1];fx={from,type:m[1],move:m[0],start:performance.now(),dur:duration};msg=(from==='player'?team[active].d.name:enemy.d.name)+' used '+m[0]+'!';sound(m[1]==='electric'?710:m[1]==='ghost'?190:m[1]==='fairy'?880:330,.16);later(()=>sound(m[1]==='fairy'?1100:490,.13),Math.round(duration*.28));later(()=>{let target=from==='player'?enemy.d:team[active].d,mult=(m[1]==='ghost'&&target.type==='Ghost')?1.35:(m[1]==='normal'&&target.type==='Ghost')?.65:1,damage=Math.round((m[2]+Math.random()*5-2)*mult);if(from==='player')foeHP=Math.max(0,foeHP-damage);else team[active].hp=Math.max(0,team[active].hp-damage);sound(105,.18)},Math.round(duration*.64));later(()=>{fx=null;done()},duration+120)};
