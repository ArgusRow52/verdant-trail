/* Verdant Trail 1.3 - cinematic particle compositor.
   All coordinates are in the original 480x320 battle space. */
let cinematicVfx=true;
const fx13Base=drawFX;
const TAU13=Math.PI*2;
const vlerp=(a,b,t)=>a+(b-a)*t;
const vhash=n=>{let x=Math.sin(n*127.1+71.7)*43758.5453;return x-Math.floor(x)};
function vglow(x,y,r,col,a=1){if(r<=.1||a<=0)return;g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';let d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(.24,col+'b0');d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function vline(points,col,w=1,a=1){if(a<=0)return;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();points.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()}
function vbeam(points,col,w,a=1){vline(points,col,w*3,a*.13);vline(points,col,w*1.8,a*.32);vline(points,col,w,a*.95);vline(points,'#fff8e8',Math.max(.6,w*.27),a*.92)}
function voval(x,y,rx,ry,col,w=1,a=1,rot=0){if(rx<=0||ry<=0||a<=0)return;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU13);g.stroke();g.restore()}
function vdisk(x,y,rx,ry,col,a=1){if(rx<=0||ry<=0||a<=0)return;g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU13);g.fill();g.restore()}
function vstar(x,y,r,col,rot=0,a=1,points=4){if(r<=0||a<=0)return;g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();for(let i=0;i<points*2;i++){let th=i*Math.PI/points+rot,rr=i%2?r*.25:r;let px=x+Math.cos(th)*rr,py=y+Math.sin(th)*rr;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.fill();g.restore()}
function vshade(col,a){g.save();g.globalAlpha*=a;g.fillStyle=col;g.fillRect(-30,-30,W+60,290);g.restore()}
function vbolt(x,y,bx,by,seed,w,col,a=1){let pts=[[x,y]],dx=bx-x,dy=by-y,l=Math.hypot(dx,dy)||1;for(let j=1;j<9;j++){let t=j/9,jit=(vhash(seed+j*13)-.5)*Math.min(29,l*.22)*Math.sin(t*Math.PI);pts.push([x+dx*t-dy/l*jit,y+dy*t+dx/l*jit])}pts.push([bx,by]);vbeam(pts,col,w,a)}
function vcore(x,y,r,col,dark=false,a=1){if(r<=0)return;vglow(x,y,r*2.6,col,a*.40);vdisk(x,y,r,r,dark?'#0a080d':col,a);if(!dark)vdisk(x-r*.2,y-r*.2,r*.53,r*.53,'#fff6db',a*.92);voval(x,y,r+2,r+2,col,1.4,a);if(dark)voval(x,y,r*.8,r*.8,col,1,a*.65)}
function vparticles(x,y,f,col,n=28,range=65,seed=0,kind='spark'){if(f<=0||f>=1)return;let alpha=(1-f)**.75;for(let i=0;i<n;i++){let a=vhash(i*2+seed)*TAU13,vel=.25+vhash(i*2+seed+1)*.75,rr=f*range*vel;let px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.68+f*f*10,r=.8+vhash(i+seed+100)*2.3;if(kind==='star'){vstar(px,py,r*2.4,col,a,alpha,5)}else if(kind==='smoke'){vdisk(px,py,r*5+f*6,r*3+f*4,col,alpha*.16)}else if(kind==='shard'){let dx=Math.cos(a)*r*3,dy=Math.sin(a)*r*3;vline([[px-dx,py-dy],[px+dx,py+dy]],col,r,alpha)}else{vline([[px-Math.cos(a)*r*4,py-Math.sin(a)*r*4],[px,py]],col,r*.8,alpha);vdisk(px,py,r*.6,r*.6,'#fff4d5',alpha)}}}
function vburst(x,y,f,col,n=28,size=60,kind='spark'){if(f<=0||f>=1)return;let a=1-f;vglow(x,y,Math.max(5,size*(.35+f)),col,a*.55);voval(x,y,Math.max(2,f*size),Math.max(2,f*size*.58),col,1.5+2*a,a*.9);vparticles(x,y,f,col,n,size,93,kind);if(f<.25)vstar(x,y,size*(.15+f*1.9),'#fff8e5',f*2,a*.8,6)}
function vspiral(x,y,f,t,col,r=30,n=18){for(let i=0;i<n;i++){let ph=(i/n+t*.0008)%1,angle=ph*TAU13*2+t*.0018,rr=r*(.12+.88*ph)*f;let xx=x+Math.cos(angle)*rr,yy=y+Math.sin(angle)*rr*.65;vdisk(xx,yy,1.1+ph,1.1+ph,col,.25+.7*(1-ph));if(i%3===0) vglow(xx,yy,5,col,.20)}}
function vcharge(x,y,f,t,col,size=28){if(f<=0||f>=.55)return;let u=smooth(0,.28,f),end=1-smooth(.35,.55,f);vglow(x,y,size*(.7+u*.65),col,.25*u*end);for(let i=0;i<14;i++){let th=i*2.399+t*.003,rr=(1-u*.65)*(size+vhash(i)*18),xx=x+Math.cos(th)*rr,yy=y+Math.sin(th)*rr*.76;vline([[xx+Math.cos(th)*8,yy+Math.sin(th)*8],[xx,yy]],col,1.2,u*end)}voval(x,y,size*(.5+u*.4),size*(.22+u*.2),col,1,end*u)}
function vtrail(ax,ay,bx,by,q,col,r=9,curve=0,dark=false){let x=vlerp(ax,bx,q),y=vlerp(ay,by,q)-Math.sin(q*Math.PI)*curve;for(let i=9;i>=1;i--){let u=Math.max(0,q-i*.035),xx=vlerp(ax,bx,u),yy=vlerp(ay,by,u)-Math.sin(u*Math.PI)*curve;vdisk(xx,yy,r*(1-i*.075),r*(1-i*.075),col,.07+.025*(10-i))}vcore(x,y,r,col,dark);return [x,y]}
function vcut(x,y,r,col,angle,phase,w=5){if(phase<=0||phase>=1)return;let a=Math.sin(phase*Math.PI);g.save();g.translate(x,y);g.rotate(angle);let pts=[];for(let j=0;j<=20;j++){let u=j/20,xx=(u-.5)*r*2,yy=Math.sin(u*Math.PI)*r*.40;pts.push([xx,yy])}vbeam(pts,col,w*a+.4,a);g.restore()}
function vheart(x,y,r,col,a=1){if(r<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(r,r);g.fillStyle=col;g.beginPath();g.moveTo(0,.7);g.bezierCurveTo(-1.2,-.05,-.75,-.9,0,-.38);g.bezierCurveTo(.75,-.9,1.2,-.05,0,.7);g.fill();g.restore()}
function vsigil(x,y,r,col,t,a=1,n=6){voval(x,y,r,r,col,1.2,a);voval(x,y,r*.85,r*.85,col,.7,a*.8);let pts=[];for(let i=0;i<=n;i++){let th=i*TAU13/n+t*.001;pts.push([x+Math.cos(th)*r*.91,y+Math.sin(th)*r*.91])}vline(pts,col,1,a*.8);for(let i=0;i<n;i++){let th=i*TAU13/n+t*.001;vstar(x+Math.cos(th)*r,y+Math.sin(th)*r,3,col,th,a)}}
function vvoid(x,y,r,col,t,a=1,eye=false){if(r<=0)return;vglow(x,y,r*2.1,col,a*.42);vdisk(x,y,r,r*.78,'#08070a',a);for(let i=0;i<3;i++)voval(x,y,r+3+i*4,(r+3+i*4)*.77,col,1.2,a*(.9-i*.22),Math.sin(t*.001+i)*.12);for(let i=0;i<18;i++){let th=i*TAU13/18+t*.002,rr=r+4+vhash(i)*9;vline([[x+Math.cos(th)*rr,y+Math.sin(th)*rr*.78],[x+Math.cos(th+.17)*(rr+8),y+Math.sin(th+.17)*(rr+8)*.78]],col,1.3,a*.8)}if(eye){vdisk(x,y,r*.47,r*.20,'#ffe5b5',a);vdisk(x,y,r*.09,r*.19,'#190c0a',a);voval(x,y,r*.48,r*.21,col,1,a)}}
function vfloor(x,y,r,col,a){voval(x,y,r,r*.20,col,1.8,a);voval(x,y,r*.72,r*.14,col,1,a*.8);for(let i=0;i<8;i++){let th=i*TAU13/8;vline([[x+Math.cos(th)*r*.72,y+Math.sin(th)*r*.14],[x+Math.cos(th)*r,y+Math.sin(th)*r*.20]],col,1,a)}}
function vflames(x,y,t,col,a=1,n=12,r=30){for(let i=0;i<n;i++){let ph=(t*.0011+i/n)%1,th=i*2.399,xx=x+Math.cos(th)*r*(.5+vhash(i)*.5),yy=y+Math.sin(th)*r*.22-ph*36;let aa=a*(1-ph);vglow(xx,yy,7,col,aa*.32);vline([[xx-2,yy+6],[xx+Math.sin(th+t*.007)*3,yy],[xx,yy-5]],col,1+3*(1-ph),aa)}}
const V13={
 'Thunderbolt':['storm','#ffde65'], 'Quick Attack':['dash','#eafff8'], 'Electro Ball':['electro','#a6ff57'], 'Iron Tail':['metal','#b9e3ff'],
 'Shadow Ball':['shadow','#b36aff'],'Lick':['tongue','#ed8eae'],'Dark Pulse':['wave','#a750df'],'Night Shade':['apparition','#8d8be9'],
 'Play Rough':['rough','#ff9dcc'],'Shadow Claw':['claw','#bc78ff'],'Shadow Sneak':['sneak','#7c75ca'],'Slash':['blade','#e9fff1'],
 'Moonblast':['moon','#ffb9ef'],'Swift':['stars','#ffe477'],'Dazzling Gleam':['prism','#ffd0ff'],
 'Psychic':['psychic','#d39aff'],'Aura Sphere':['aura','#9edfff'],'Sludge Bomb':['sludge','#ab75d6'],'Will-O-Wisp':['wisp','#ff995b'],'Hypnosis':['hypno','#e8b5ff'],'Confuse Ray':['confuse','#a2e2ff'],
 'Ember Fang':['fang','#ffb76e'],'Ashen Pulse':['ashwave','#ffae63'],'Shadow Step':['step','#ffc68a'],'Cinder Ward':['ward','#ffc88e'],
 'Event Horizon':['horizon','#ffba79'],'Null Eclipse':['eclipse','#ffd098'],'Soul Rend':['rend','#ffbb7b'],'Origin Collapse':['origin','#ffc58b'],'Genesis of Ash':['genesis','#ffe0a6'],"Nocturne's End":['nocturne','#ffdda0'],
 'Volt Cataclysm':['volt','#fff17a'],'Phantom Eclipse':['phantom','#c6a0ff'],'Dream Nova':['dream','#ffc6ef'],'Astral Rupture':['astral','#c9c0ff'],'Struggle':['dash','#e0e8dc']
};
function drawV13(f,t){
 let name=fx?.move,config=V13[name];if(!config){fx13Base(f,t);return}
 f=clamp(f);let [kind,col]=config,from=fx.from==='player',ax=from?132:352,ay=from?151:68,bx=from?352:132,by=from?68:151,dir=from?1:-1;
 let q=smooth(.26,.64,f),h=clamp((f-.60)/.4),pulse=Math.sin(f*Math.PI),charge=smooth(.02,.32,f),x=vlerp(ax,bx,q),y=vlerp(ay,by,q),seed=Math.floor(t/65),big=['volt','phantom','dream','astral','origin','genesis','nocturne'].includes(kind);
 g.save();g.beginPath();g.rect(0,0,W,235);g.clip();
 if(['shadow','wave','apparition','sneak','horizon','eclipse','rend','origin','genesis','nocturne','phantom','astral'].includes(kind))vshade('#100b1c',(big?.30:.16)*pulse);
 if(['fang','ashwave','step','ward','horizon','eclipse','rend','origin','genesis','nocturne'].includes(kind))vshade('#2a1308',.10*pulse);
 switch(kind){
 case 'storm':
  vcharge(ax,ay,f,t,col,29);if(f>.2&&f<.78){let a=Math.sin(clamp((f-.2)/.58)*Math.PI);for(let i=0;i<4;i++){let xx=bx+(i-1.5)*13;vbolt(xx-22,-20,xx,by+7,seed+i*19,2.5,col,a)}vbolt(ax,ay,bx,by,seed+9,2,col,a*.7);vglow(bx,by,53,col,a*.65);vfloor(bx,by+28,35,col,a);vshade('#fff5c4',.065*a)}break;
 case 'electro':
  vcharge(ax,ay,f,t,col);if(f<.70){let [xx,yy]=vtrail(ax,ay,bx,by,q,col,9+charge*6,15);for(let i=0;i<5;i++){let th=t*.007+i*TAU13/5;vbolt(xx,yy,xx+Math.cos(th)*23,yy+Math.sin(th)*18,seed+i,1.3,col,.8)}voval(xx,yy,24,17,col,1,.75,t*.002)}break;
 case 'dash':case 'step':
  if(f>.16&&f<.80){for(let i=0;i<15;i++){let z=Math.max(0,q-i*.035),xx=vlerp(ax,bx,z),yy=vlerp(ay,by,z)+(vhash(i)-.5)*35;vline([[xx-dir*(12+vhash(i+19)*30),yy],[xx,yy]],col,1+vhash(i)*2,pulse*.65)}if(kind==='step'){for(let i=0;i<5;i++){let u=Math.max(0,q-i*.10);vdisk(vlerp(ax,bx,u),vlerp(ay,by,u)+16,16-i*2,5,'#120d09',pulse*.6)}vcut(bx,by,35,col,-.8,clamp((f-.36)/.4))}else if(f>.40)vstar(bx,by,21*pulse,col,f*3,.9,6)}break;
 case 'metal':
  if(f>.15&&f<.83){vcut(x,y,48,col,dir*(f*3-1.7),clamp((f-.15)/.68),8);vcut(x-9*dir,y+5,34,'#a1b8cb',dir*(f*3-1.7),clamp((f-.18)/.60),3);for(let i=0;i<5;i++)vstar(x-dir*i*5,y+Math.sin(i)*12,3+i*.6,'#fff8e9',i,pulse)}break;
 case 'shadow':
  vcharge(ax,ay,f,t,col,34);if(f<.76){let [xx,yy]=vtrail(ax,ay,bx,by,q,col,14+charge*5,9,true);vspiral(xx,yy,charge,t,col,31,23);for(let i=0;i<4;i++){let th=t*.005+i*TAU13/4;vdisk(xx+Math.cos(th)*24,yy+Math.sin(th)*20,3,3,'#36204f',.8)}}break;
 case 'tongue':
  if(f>.17&&f<.78){let u=Math.sin(clamp((f-.17)/.61)*Math.PI),xx=vlerp(ax,bx,u),yy=vlerp(ay,by,u),pts=[[ax,ay],[ax+dir*24,ay+12],[xx-dir*13,yy+6],[xx,yy]];vline(pts,'#713852',12,pulse);vline(pts,col,8,pulse);vline(pts,'#ffc8d4',2,pulse*.8);vdisk(xx,yy,6,8,col,.9);for(let i=0;i<3;i++)vdisk(xx+i*3,yy+11+i*4,1.5,2,'#f0d8ee',pulse*.7)}break;
 case 'wave':case 'ashwave':
  vcharge(ax,ay,f,t,col,26);for(let i=0;i<6;i++){let u=clamp((f-.12-i*.075)/.48);if(u>0&&u<1){let xx=vlerp(ax,bx,u),yy=vlerp(ay,by,u);voval(xx,yy,8+u*15,14+u*22,col,3,(1-u*.5)*pulse,dir*.18);voval(xx,yy,5+u*11,10+u*15,kind==='wave'?'#402257':'#2d160b',2,pulse);if(kind==='ashwave')vflames(xx,yy+13,t+i*23,col,.55*pulse,6,13)}}break;
 case 'apparition':
  if(f>.15){let a=smooth(.15,.42,f)*(1-smooth(.66,.95,f));vdisk(bx,by-8,31,39,'#17142c',.87*a);vglow(bx,by-8,45,col,.30*a);vdisk(bx-11,by-15,5,3,'#e4dfff',a);vdisk(bx+11,by-15,5,3,'#e4dfff',a);for(let i=0;i<8;i++){let th=i*TAU13/8+t*.002;vdisk(bx+Math.cos(th)*35,by+Math.sin(th)*30,9,6,'#38304f',a*.5)}vfloor(bx,by+29,39,col,a)}break;
 case 'rough':
  if(f>.21&&f<.83){let a=pulse;for(let i=0;i<10;i++){let xx=bx+(vhash(i)-.5)*58,yy=by+(vhash(i+51)-.5)*42;vdisk(xx+Math.sin(t*.015+i)*5,yy,12+vhash(i+6)*7,9,'#f6b4d8',a*.6);if(i%2)vheart(xx,yy-8,5+vhash(i)*6,col,a);else vstar(xx,yy,7,'#fff0ad',t*.006+i,a,5)}vstar(bx,by,21,col,t*.002,a,5)}break;
 case 'claw':case 'blade':case 'rend':
  {let n=kind==='rend'?5:kind==='claw'?3:2;for(let i=0;i<n;i++){let u=clamp((f-.23-i*.047)/.48);vcut(bx+(i-(n-1)/2)*8,by+(i-(n-1)/2)*6,kind==='rend'?49:39,col,kind==='rend'?(i%2?.75:-.85):-.85,u,kind==='rend'?6:5)}if(kind==='rend'&&f>.38&&f<.75){vbolt(ax,ay,bx,by,seed,1.8,col,pulse);vfloor(bx,by+25,38,col,pulse*.7)}}break;
 case 'sneak':
  if(f<.68){vdisk(x,y+19,24,7,'#17172b',pulse);for(let i=0;i<6;i++)vdisk(x-dir*i*9,y+19+i,12-i,4,'#34314c',pulse*.6)}if(f>.45&&f<.90){let a=Math.sin(clamp((f-.45)/.45)*Math.PI);for(let i=0;i<7;i++){let xx=bx+(i-3)*9;g.save();g.globalAlpha*=a;g.fillStyle='#292343';g.beginPath();g.moveTo(xx-6,by+29);g.lineTo(xx+(i-3)*4,by-12-a*24);g.lineTo(xx+7,by+29);g.closePath();g.fill();g.restore();vline([[xx+7,by+29],[xx+(i-3)*4,by-12-a*24]],col,1.5,a)}}break;
 case 'moon':
  vshade('#151630',.28*pulse);if(f<.47){let rr=10+charge*24;vglow(ax,ay-38,rr*2,col,.65);vdisk(ax,ay-38,rr,rr,'#ffe7f6',.95);vdisk(ax+rr*.32,ay-38-rr*.10,rr*.84,rr*.84,'#cfc4e8',.65);for(let i=0;i<9;i++){let th=i*TAU13/9+t*.0015;vstar(ax+Math.cos(th)*42,ay-38+Math.sin(th)*27,3+vhash(i)*3,col,th,pulse,4)}}else if(f<.78){let u=smooth(.47,.70,f);vtrail(ax,ay-38,bx,by,u,col,20,5);voval(vlerp(ax,bx,u),vlerp(ay-38,by,u),27,17,'#fff4ef',2,pulse)}break;
 case 'stars':
  for(let i=0;i<9;i++){let u=clamp((f-.09-i*.047)/.48);if(u>0&&u<1){let xx=vlerp(ax,bx,u),yy=vlerp(ay,by,u)-Math.sin(u*Math.PI)*(i-4)*10;vline([[xx-dir*12,yy+3],[xx,yy]],col,2,pulse*.7);vstar(xx,yy,5+vhash(i)*6,col,t*.006+i,pulse,5);vglow(xx,yy,12,col,.3)}}break;
 case 'prism':
  vcharge(ax,ay,f,t,col,35);if(f>.23&&f<.87){let a=Math.sin(clamp((f-.23)/.64)*Math.PI);const rainbow=['#ffe6a4','#ffb2dd','#b5e4ff','#d8b7ff','#e9ffe1'];for(let i=0;i<12;i++){let th=i*TAU13/12+t*.0008;vbeam([[ax,ay],[ax+Math.cos(th)*240,ay+Math.sin(th)*170]],rainbow[i%5],1.6,a*.65)}vcore(ax,ay,16+5*a,'#ffe8fc',false,a);vshade('#ffe6f5',.12*a)}break;
 case 'psychic':case 'hypno':case 'confuse':
  {let xx=kind==='psychic'?bx:x,yy=kind==='psychic'?by:y,a=pulse;for(let i=0;i<5;i++)voval(xx,yy,8+i*8+Math.sin(f*12+i)*4,8+i*8+Math.cos(f*8+i)*4,col,1.6,a*(1-i*.1),i*.3);if(kind==='psychic'){for(let i=0;i<10;i++){let th=i*TAU13/10+t*.005;vstar(bx+Math.cos(th)*38,by+Math.sin(th)*32,4,col,th,a)}}else if(kind==='hypno'){for(let i=0;i<3;i++)voval(bx,by,16+i*10,10+i*6,col,2,a,t*.001)}else for(let i=0;i<4;i++){let th=i*TAU13/4+t*.007;vstar(bx+Math.cos(th)*27,by-22+Math.sin(th)*9,6,col,th,a,5)}}break;
 case 'aura':
  vcharge(ax,ay,f,t,col,34);if(f<.76){let [xx,yy]=vtrail(ax,ay,bx,by,q,col,15,18);vspiral(xx,yy,charge,t,col,25,16);voval(xx,yy,23,13,'#f0faff',1.5,pulse,t*.002)}break;
 case 'sludge':
  if(f<.76){let [xx,yy]=vtrail(ax,ay,bx,by,q,col,14,28,true);for(let i=0;i<9;i++){let th=i*2.399+t*.003;vdisk(xx+Math.cos(th)*13,yy+Math.sin(th)*12,3+vhash(i)*3,3+vhash(i+8)*2,col,.85)}}if(f>.6)for(let i=0;i<8;i++)vdisk(bx+(vhash(i)-.5)*65,by+22+vhash(i+8)*7,6+h*4,2+h*2,'#76518b',(1-h)*.8);break;
 case 'wisp':
  for(let i=0;i<5;i++){let u=clamp((f-.13-i*.08)/.55);if(u>0&&u<1){let xx=vlerp(ax,bx,u),yy=vlerp(ay,by,u)-Math.sin(u*Math.PI)*(12+i*5);vcore(xx,yy,6,col,false,pulse);vflames(xx,yy+5,t+i*75,col,pulse,5,6)}}break;
 case 'fang':
  if(f>.23&&f<.83){let u=clamp((f-.23)/.60),a=Math.sin(u*Math.PI),gap=25*(1-u)+7;for(let side of [-1,1]){let pts=[];for(let i=0;i<=16;i++){let th=i*Math.PI/16;pts.push([bx+Math.cos(th)*34,by+side*(gap+Math.sin(th)*10)])}vbeam(pts,col,4,a);for(let i=0;i<5;i++){let xx=bx-25+i*12.5;vline([[xx,by+side*(gap+8)],[xx+2,by+side*(gap-5)]],'#fff0cf',3,a)}}vflames(bx,by+18,t,col,a,13,30)}break;
 case 'ward':
  vfloor(ax,ay+26,25+charge*10,col,pulse);vsigil(ax,ay,17+charge*11,col,t,pulse);for(let i=0;i<4;i++){let u=clamp((f-.17-i*.09)/.45);if(u>0&&u<1)vcore(vlerp(ax,bx,u),vlerp(ay,by,u)-Math.sin(u*Math.PI)*16,5,col,false,pulse)}if(f>.66){vfloor(ax,ay+24,25+12*h,'#ffe7a8',1-h);vspiral(ax,ay,1-h,t,'#ffe7a8',28,13)}break;
 case 'horizon':
  vcharge(ax,ay,f,t,col,34);if(f<.78){vvoid(x,y,10+charge*24,col,t,pulse);vspiral(x,y,charge,t,col,43,27)}if(f>.58)for(let i=0;i<14;i++){let u=clamp((f-.58)*2.5-i*.016),xx=vlerp(bx,ax,u),yy=vlerp(by,ay,u)-Math.sin(u*Math.PI)*(9+i*.8);vline([[xx+dir*8,yy],[xx,yy]],col,1.8,1-h);vglow(xx,yy,6,col,.25*(1-h))}break;
 case 'eclipse':
  {let rr=6+smooth(.03,.42,f)*41,a=pulse;vvoid(bx,by-13,rr,col,t,a);vsigil(bx,by-13,rr+12,col,-t,a*.85,8);vfloor(bx,by+26,rr*.9,col,a);if(f>.46&&f<.78){for(let i=0;i<6;i++){let th=i*TAU13/6+t*.001;vbeam([[bx+Math.cos(th)*rr,by-13+Math.sin(th)*rr*.78],[bx,by]],col,1.8,a*.7)}}}break;
 case 'origin':case 'genesis':case 'nocturne':case 'phantom':case 'astral':
  {let ultimate=kind==='nocturne',rmax=ultimate?70:kind==='genesis'?49:43,rr=8+smooth(.03,.42,f)*rmax,ex=ultimate?240:kind==='genesis'&&f<.48?ax:bx,ey=ultimate?61:kind==='genesis'&&f<.48?ay-30:by-30;
   if(f<.77){vvoid(ex,ey,rr,col,t,pulse,kind==='origin'||ultimate||kind==='phantom');vsigil(ex,ey,rr+13,col,t,pulse*.9,8);for(let i=0;i<12;i++){let th=i*TAU13/12-t*.001;vstar(ex+Math.cos(th)*(rr+18),ey+Math.sin(th)*(rr+18)*.67,3.5,col,th,pulse)}}
   if(f>.40&&f<.85){let a=Math.sin(clamp((f-.4)/.45)*Math.PI);if(kind==='genesis'){for(let i=0;i<12;i++){let th=i*TAU13/12;vbeam([[bx,by],[bx+Math.cos(th)*(45+40*h),by+Math.sin(th)*(30+30*h)]],col,2,a)}vflames(bx,by+25,t,col,a,24,42)}else for(let i=0;i<(ultimate?8:5);i++){vbolt(ex+(i-2)*6,ey,bx+Math.sin(i*2)*30,by+Math.cos(i)*19,seed+i*7,ultimate?3.5:2.6,col,a)}vfloor(bx,by+27,36+h*24,col,a);vglow(bx,by,75,col,a*.6)}
  }break;
 case 'volt':
  vcharge(ax,ay,f,t,col,38);if(f>.23&&f<.86){let a=Math.sin(clamp((f-.23)/.63)*Math.PI);vfloor(bx,by+27,48,col,a);for(let i=0;i<8;i++){let xx=bx+(vhash(i)-.5)*91;vbolt(xx,-20,xx,by+20,seed+i*11,3,col,a)}vbolt(ax,ay,bx,by,seed,4,col,a);vglow(bx,by,74,col,a*.55)}break;
 case 'dream':
  vcharge(ax,ay,f,t,col,36);if(f>.18&&f<.86){let a=pulse;for(let i=0;i<12;i++){let th=i*TAU13/12+t*.0015,u=smooth(.17,.63,f),rr=50*(1-u)+10,xx=vlerp(ax,bx,u)+Math.cos(th)*rr,yy=vlerp(ay,by,u)+Math.sin(th)*rr*.8;vheart(xx,yy,6,col,a);vstar(xx,yy-4,5,'#fff1bf',th,a,5)}vcore(bx,by,7+q*21,col,false,a*.8)}break;
 }
 if(h>0&&h<1){let n=big?40:kind==='dash'||kind==='blade'?16:25,sz=big?85:48,part=['moon','stars','prism','dream','rough'].includes(kind)?'star':['claw','rend','blade','metal'].includes(kind)?'shard':['shadow','apparition','sneak','sludge'].includes(kind)?'smoke':'spark';vburst(bx,by,h,col,n,sz,part)}
 g.restore()
}
drawFX=function(f,t){if(!cinematicVfx||!fx?.move||!V13[fx.move]){fx13Base(f,t);return}drawV13(f,t)};
window.addEventListener('keydown',e=>{if(identityReady&&e.key.toLowerCase()==='x'&&!e.repeat){cinematicVfx=!cinematicVfx;alert('Cinematic VFX '+(cinematicVfx?'on':'off'))}});
/* Different finishing silhouettes for the high-tier arts. */
const v13FinishDraw=drawV13;
drawV13=function(f,t){
 v13FinishDraw(f,t);
 let kind=V13[fx?.move]?.[0];if(!['origin','genesis','nocturne','phantom','astral'].includes(kind))return;
 f=clamp(f);let from=fx.from==='player',x=from?352:132,y=from?68:151,col=V13[fx.move][1],u=clamp((f-.42)/.42),a=Math.sin(u*Math.PI);
 if(a<=0)return;g.save();g.beginPath();g.rect(0,0,W,235);g.clip();
 if(kind==='nocturne'){
  for(let i=0;i<6;i++){let xx=46+i*78,yy=24+vhash(i)*17;vvoid(xx,yy,10+16*a,col,t+i*67,a*.85,true);vbeam([[xx,yy+13],[x+(i-2.5)*8,y+10]],col,1.6+2*a,a*.80)}
  for(let i=0;i<12;i++){let th=i*TAU13/12+t*.001;vline([[x+Math.cos(th)*72,y+Math.sin(th)*49],[x+Math.cos(th)*25,y+Math.sin(th)*17]],'#fff0c8',1.5,a*.72)}
 }else if(kind==='origin'){
  for(let i=0;i<5;i++){let th=i*TAU13/5+t*.0008,xx=x+Math.cos(th)*42,yy=y+Math.sin(th)*29;vcut(xx,yy,16,col,th,u,2.8);vstar(xx,yy,4,col,th,a)}
  vsigil(x,y+4,40+20*a,col,t*.5,a,5)
 }else if(kind==='genesis'){
  for(let i=0;i<7;i++){let th=i*TAU13/7+t*.001,xx=x+Math.cos(th)*(25+u*34),yy=y+Math.sin(th)*(19+u*23);vcore(xx,yy,4+6*a,col,true,a);vflames(xx,yy+9,t+i*93,col,a*.7,5,9)}
 }else if(kind==='phantom'){
  for(let i=0;i<5;i++){let th=i*TAU13/5+t*.001,xx=x+Math.cos(th)*45,yy=y+Math.sin(th)*29;vdisk(xx,yy,8+4*a,12+5*a,'#201331',a*.7);vdisk(xx-3,yy-2,1.5,1.6,'#eee1ff',a);vdisk(xx+3,yy-2,1.5,1.6,'#eee1ff',a)}
 }else{
  for(let i=0;i<9;i++){let th=i*2.399,rr=12+70*u,xx=x+Math.cos(th)*rr,yy=y+Math.sin(th)*rr*.7;vcut(xx,yy,14,col,th,u,3.2);vstar(xx,yy,6,col,th,a)}
  voval(x,y,64*a,16*a,col,2,a,.6);voval(x,y,64*a,16*a,col,2,a,-.6)
 }
 g.restore()
};
