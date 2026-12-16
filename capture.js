/* v0.3 - capture choreography using the supplied FBX renders */
const ballViews=Array.from({length:8},(_,i)=>{let im=new Image();im.src='sprites/pokeball-view-'+i+'.png';return im});
const ballOpen=Array.from({length:5},(_,i)=>{let im=new Image();im.src='sprites/pokeball-open-'+i+'.png';return im});
const oldCaptureSelect=select,oldCaptureSprite=sprite,oldCaptureFX=drawFX;
function captureProgress(){return fx&&fx.capture?clamp((battleTime-fx.start)/fx.dur):0}
function captureBall(x,y,size,angle=0,view=0,opening=-1){
 const im=opening>=0?ballOpen[Math.min(4,Math.round(opening*4))]:ballViews[(view%8+8)%8];
 g.save();g.translate(x,y);g.rotate(angle);
 if(im&&im.complete&&im.naturalWidth)g.drawImage(im,-size/2,-size/2,size,size);
 else {const rr=size*.29;ellipse(0,0,rr,rr,'#e4dfd6');g.save();g.beginPath();g.rect(-rr,-rr,rr*2,rr);g.clip();ellipse(0,0,rr,rr,'#c74441');g.restore();line([[-rr,0],[rr,0]],'#343538',3);ellipse(0,0,4,4,'#fff')}
 g.restore()
}
sprite=function(d,v,x,y,size,flip=false,opacity=1){
 if(state!=='battle'||!fx||!fx.capture||v!=='front'){oldCaptureSprite(d,v,x,y,size,flip,opacity);return}
 const f=captureProgress(),success=fx.success;
 let scale=1;
 if(f>=.16&&f<.29)scale=1-smooth(.16,.29,f);
 else if(f>=.29)scale=success||f<.86?0:smooth(.86,.96,f);
 if(scale<=.005)return;
 const cx=x+size/2,cy=y+size*.55;
 const pull=smooth(.16,.29,f),fade=success||f<.86?pull:1-smooth(.86,.96,f);
 const xx=cx+(352-cx)*fade,yy=cy+(88-cy)*fade;
 oldCaptureSprite(d,v,xx-size*scale/2,yy-size*scale*.55,size*scale,flip,opacity*(.3+.7*scale))
};
drawFX=function(f,t){
 if(!fx.capture){oldCaptureFX(f,t);return}
 f=clamp(f);const bx=352,ground=107;let x=bx,y=ground,tilt=0,opening=-1,view=0,size=66;
 g.save();g.beginPath();g.rect(0,0,480,235);g.clip();
 if(f<.15){let u=clamp(f/.15);x=128+(bx-128)*u;y=160+(72-160)*u-84*Math.sin(Math.PI*u);view=Math.floor(u*24);tilt=u*Math.PI*2;for(let i=1;i<7;i++){let a=clamp(u-i*.035);let xx=128+(bx-128)*a,yy=160+(72-160)*a-84*Math.sin(Math.PI*a);ellipse(xx,yy,3-i*.3,2,'#f4dfbc')}}
 else if(f<.32){y=80;opening=f<.2?smooth(.15,.2,f):f<.27?1:1-smooth(.27,.32,f);let a=Math.sin(Math.PI*clamp((f-.15)/.17));g.save();g.globalAlpha=a*.75;g.fillStyle='#ff6c85';g.beginPath();g.moveTo(bx,y);g.lineTo(bx-31,23);g.lineTo(bx+31,23);g.closePath();g.fill();g.restore();ring(bx,y,12+30*a,'#ffd3da',3,a);for(let i=0;i<14;i++){let theta=i*2.4+t/100,rad=34*(1-smooth(.16,.29,f));star(bx+Math.cos(theta)*rad,y+Math.sin(theta)*rad,2+rand(i)*3,'#fff4e7',theta)}flash('#ffb6c8',a*.12)}
 else if(f<.43){let u=clamp((f-.32)/.11);y=ground-27*(1-u)-Math.abs(Math.sin(u*Math.PI*2))*12*(1-u);tilt=Math.sin(u*9)*.3;view=0}
 else if(f<.80){let u=(f-.43)/.37*3,phase=u%1;tilt=Math.sin(phase*Math.PI*2)*Math.sin(phase*Math.PI)*.55;x=bx+Math.sin(phase*Math.PI*2)*2;y=ground-2*Math.sin(phase*Math.PI);if(phase>.15&&phase<.7)ring(bx,ground,9+phase*13,'#ffb06f',1,.3)}
 else if(fx.success){let u=clamp((f-.8)/.2);ring(bx,ground,10+u*35,'#ffe27b',2,1-u);for(let i=0;i<5;i++){let theta=i*Math.PI*2/5-1.57;star(bx+Math.cos(theta)*(10+u*33),ground+Math.sin(theta)*(10+u*25),6*(1-u*.65),'#fff2a0',theta+u)}}
 else{opening=smooth(.80,.86,f);if(f>.92){g.globalAlpha=1-smooth(.92,1,f)}let a=Math.sin(Math.PI*clamp((f-.8)/.2));ring(bx,ground,10+a*48,'#ffeced',4,a);flash('#ffe4ed',a*.38);sparks(bx,ground,'#fff3d9',clamp((f-.8)/.2),20,65)}
 if(f>.32)ellipse(bx,ground+14,13,4,'#759568');
 captureBall(x,y,size,tilt,view,opening);
 if(f>=.43&&f<.8){let blink=Math.sin((f-.43)/.37*3*Math.PI*2);if(blink>.3)ellipse(x,y+3,2.4,2.4,'#ff6068')}
 g.restore();
};
select=function(i){
 if(state!=='battle'||busy||menu!=='bag'||i!==1||balls<=0||enemy.trainer||team.length>=4){oldCaptureSelect(i);return}
 balls--;busy=true;menu='root';msg='You threw a Poke Ball!';sound(560,.12);
 const success=Math.random()<.25+.65*(1-foeHP/enemy.d.hp);
 const duration=4600;
 fx={from:'player',type:'catch',capture:true,success,start:performance.now(),dur:duration};
 later(()=>{msg='The Pokemon was drawn into the ball!';sound(760,.22)},760);
 later(()=>{msg='...';sound(300,.08)},1500);
 for(let j=0;j<3;j++)later(()=>{msg=['One shake...','Two shakes...','Three shakes...'][j];sound(240+j*35,.11)},Math.round(duration*(.45+j*.122)));
 later(()=>{msg=success?'Gotcha! '+enemy.d.name+' was caught!':'Oh no! The Pokemon broke free!';sound(success?980:165,.35)},Math.round(duration*.81));
 later(()=>{if(success){team.push({d:enemy.d,hp:Math.max(1,foeHP)});finish('Caught '+enemy.d.name+'!',false)}else{fx=null;later(enemyTurn,350)}},duration+80);
};

