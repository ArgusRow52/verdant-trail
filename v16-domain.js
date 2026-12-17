/* Two eclipses, one clock. The damage resolver in v04-battle hits at .64.
   The same 480 × 235 scene can run in a preview or replace the battle camera. */
const NoxDomain = (() => {
  const nocturne="Nocturne's End", eclipse='Wrath Eclipse', hit=.64;
  const {sin,cos,PI,pow}=Math, tau=2*PI, rnd=vhash;
  const sunrise={hot:'#ffe69a',fire:'#ff8c38',mist:'#9f72ff',rim:'#ffdbab',
    sky:['#050421','#321f67','#c5576a','#ffbf7c'],sea:'#241837',shade:'#1c102d'};
  const crimson={hot:'#ffb995',fire:'#ff2048',mist:'#f03f8e',rim:'#ff7678',
    sky:['#100523','#500b3a','#e71e48','#ff7752'],sea:'#320d24',shade:'#250621',red:true};
  const ink='#070419', ivory='#fff6d5', layers=new Map();
  const duration=wrath=>wrath?4120:5450;
  const gate=(a,b,c,d,f)=>smooth(a,b,f)*(1-smooth(c,d,f));
  const polar=(r,t,x=0,y=0)=>[x+cos(t)*r,y+sin(t)*r];
  const line=vline,ring=voval,glow=vglow;
  function path(points,fill){
    g.fillStyle=fill;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fill();
  }
  function gradient(y,h,colors){
    const sky=g.createLinearGradient(0,y,0,h);
    colors.forEach((c,i)=>sky.addColorStop(i/(colors.length-1),c));
    return sky;
  }
  function scope(ctx,paint) {
    const prior=g;
    g=ctx;ctx.save();
    try{paint();}finally{ctx.restore();g=prior;}
  }
  // The skyline, cloud banks, tide and fine engravings don't need rebuilding
  // on every frame. Keep only two sets of layers, independent of the save.
  function layer(key,w,h,paint){
    if(!layers.has(key)){
      const canvas=document.createElement('canvas');
      canvas.width=w*2;canvas.height=h*2;
      scope(canvas.getContext('2d'),()=>{g.scale(2,2);paint();});
      layers.set(key,canvas);
    }
    return layers.get(key);
  }
  function roof(x,y,w,h,color,p){
    path([[x-w,142],[x-w,y],[x-w*1.38,y-1],[x-w*.66,y-2],[x,y-h],
          [x+w*.66,y-2],[x+w*1.38,y-1],[x+w,y],[x+w,142]],color);
    if(w>3) {
      line([[x,y-h-4],[x,y-h+2]],color,1);
      for(const side of [-1,1]){
        const a=x+side*w*.52;
        for(let b=y+4;b<141;b+=8)line([[a,b],[a,b+3.8]],p.hot,.9,.68);
      }
    }
  }
  function city(p){
    for(const [color,depth] of [[p.shade+'73',1],[p.shade,2],[ink,3]]){
      for(let i=0;i<104;i++){
        const x=5*i+8*rnd(i*depth),d=Math.abs(x-240)/240;
        const h=(4+14*rnd(i+1+depth)*d)*(4-depth);
        roof(x,149-h,1+rnd(i+depth)*4,3+h*.54*rnd(19+i),color,p);
      }
    }
    for(const side of [-1,1]){
      g.save();g.translate(240,0);g.scale(side,1);
      for(const [x,y,w,h] of [[69,125,3,18],[98,114,5,26],[129,87,6,39],[139,103,5,26],[169,78,9,45],[203,32,10,45],[224,55,7,40]]){
        roof(x,y,w,h,ink,p);
        if(w>5){
          for(const d of [-1,1]){
            roof(x+d*(w+3),y+8,2,h*.68,ink,p);
            line([[x+d*w,y],[x+d*w,133]],p.fire,.75,.7);
          }
          ring(x,y+22,w*.56,w*.56,p.rim,.8,.7);
          vstar(x,y+22,w*.58,p.hot,.8);
        }
      }
      // Gothic arcade, or a tangle of thorns in Wrath.
      for(let i=0;i<6;i++){
        const x=104+i*25,y=133-i*13;
        g.strokeStyle=ink;g.lineWidth=4;
        g.beginPath();g.moveTo(x-13,142);g.quadraticCurveTo(x-13,y,x,y-11);
        g.quadraticCurveTo(x+13,y,x+13,142);g.stroke();
      }
      if(p.red){
        for(let i=0;i<12;i++){
          const x=75+15*i,y=133-i*13;
          path([[x-20,142],[x,y+17],[x+12,y-26],[x+12,y+29],[x+36,y+8],[x+15,142]],ink);
          line([[x-20,142],[x,y+17],[x+12,y-26]],p.fire,.7,.68);
        }
      }
      g.restore();
    }
  }
  function landscape(p) {
    return layer('sea'+p.fire,480,235,()=>{
      g.fillStyle=gradient(0,142,p.sky);g.fillRect(0,0,480,143);
      glow(240,125,142,p.fire,.7);
      for(let i=0;i<500;i++){
        const x=rnd(i)*480,y=rnd(i+201)*118;
        vdisk(x,y,.28+.65*rnd(i*8),.45,ivory,rnd(i+101));
        if(i%30===0)vstar(x,y,1+rnd(i+41)*2.7,p.hot,.2,.64);
      }
      for(let k=0;k<35;k++){
        const x=rnd(2*k)*480,y=67+67*rnd(2*k+1),size=rnd(k*3)*19;
        for(let i=0;i<10;i++){
          const h=size*rnd(k+2*i);
          vdisk(x+i*4,y-h*.3,h+13,h*.27,p.shade,.12);
          vdisk(x+i*4,y+.6,h+12,.4,p.hot,.15);
        }
      }
      city(p);
      g.fillStyle=gradient(142,235,[p.sea,ink,'#020310']);g.fillRect(0,142,480,93);
      line([[0,142],[480,142]],p.rim,.8,.7);
      for(let i=0;i<1800;i++){
        const x=rnd(2*i)*480,z=rnd(2*i+1),y=142+z*z*98;
        const light=Math.abs(x-240)<28+z*50, v=sin(x/6)+sin(x/11);
        vdisk(x,y,1+rnd(i+8)*z*11,.19+z*.54,light?p.fire:v>1?p.rim:p.mist,light?.43:.08+.06*rnd(i));
      }
    });
  }
  function engraving(p){
    return layer('seal'+p.fire,240,240,()=>{
      g.translate(120,120);
      for(const r of [62,65,69,83,89,91,101])ring(0,0,r,r,p.hot,r===89?1.3:.62,.82);
      for(let i=0;i<144;i++){
        const t=i*tau/144;
        line([polar(85,t),polar(i%6?87:89,t)],ivory,.72,.85);
        if(i%6) continue;
        line([polar(66,t-.113),polar(82,t),polar(66,t+.113)],p.hot,.74,.84);
        line([polar(90,t-.21),polar(101,t),polar(90,t+.21)],p.rim,.7,.67);
        vstar(...polar(97,t),i%24?3:8,ivory,t,.94);
        vdisk(...polar(74,t),1.4,1.4,p.hot);
      }
    });
  }
  function seal(p,r,t,a=1){
    g.save();g.globalAlpha*=a;g.rotate(t);
    const q=r*1.2;g.drawImage(engraving(p),-q,-q,2*q,2*q);g.restore();
  }
  function eye(p,x,y,r,open,t){
    g.save();g.translate(x,y);g.scale(r/45,r/45);
    const h=32*open;
    g.beginPath();g.moveTo(-47,0);
    g.bezierCurveTo(-8,-h,8,-h,47,0);g.bezierCurveTo(8,h,-8,h,-47,0);
    g.fillStyle=gradient(-26,22,[p.fire,ivory,p.hot]);g.fill();
    g.lineWidth=1.7;g.strokeStyle=p.fire;g.stroke();
    g.clip();
    vdisk(0,0,21.3,21.3,ink);
    vdisk(0,0,18,18,p.fire);
    for(let i=0;i<60;i++){
      const angle=i*tau/60+t;
      line([polar(9+rnd(i)*5,angle),polar(18,angle)],i%2?ink:ivory,.86,.73);
    }
    ring(0,0,15,15,p.hot,1,.82);
    path([[-7,0],[0,-23],[7,0],[0,23]],ink);
    vstar(-7,-7,5,ivory,t);
    g.restore();
  }
  // Draw actual Meshy animation frames, preserving each evolution's silhouette.
  function caster(stage,front,x,y,size,f,p){
    const key=primordialSpriteId(stage)+(front?'-front':'-back');
    const k=Math.min(clips.charge-1,Math.floor(clamp(f)*clips.charge));
    const img=frames[key+'-charge-'+k];
    const ready=img?.complete&&img.naturalWidth?img:imgs[key];
    if(ready?.complete&&ready.naturalWidth)g.drawImage(ready,x-size/2,y-size/2,size,size);
    else {vdisk(x,y,size*.2,size*.2,ink);eye(p,x,y,size*.13,1,f);}
  }
  function invocation(f,p,stage){
    const q=smooth(0,.183,f),s=1+.38*q+1.8*pow(q,9);
    g.save();g.translate(240,110+53*(s-1));g.scale(s,s);
    glow(0,-20,128,p.mist,.46);glow(0,-13,82,p.fire,.75);
    g.save();g.translate(0,-10);
    seal(p,103,-q*.73,.92);seal(p,78,.85+q,.55);
    for(let i=0;i<12;i++){
      const t=i*tau/12+.31;
      line([polar(68,t),polar(193,t)],p.hot,i%3?.6:1.8,.55);
      vstar(...polar(95,t),i%3?5:10,ivory,t);
    }
    g.restore();
    ring(0,96,91,14,p.hot,1.4);ring(0,96,109,17,p.fire,.8);
    caster(stage,true,0,-4,211,q,p);
    for(const d of [-1,1]){
      for(let i=0;i<45;i++){
        const t=(rnd(i+17)+f*3)%1, y=106-t*198;
        const x=d*(27+rnd(i)*128+25*sin(t*5+i));
        line([[x,y],[x-d*2,y+5*t]],i%2?p.fire:p.hot,.55+rnd(i),sin(t*PI));
      }
    }
    g.restore();
    const shutter=smooth(.136,.204,f);
    if(shutter){
      g.fillStyle=ink;
      g.fillRect(0,0,480,118*shutter);g.fillRect(0,235-118*shutter,480,118*shutter);
      vbeam([[0,117.5],[480,117.5]],p.fire,shutter,shutter);
      eye(p,240,117.5,95,shutter,0);
    }
  }
  function sun(f,p) {
    const swell=smooth(.21,.45,f),collapse=smooth(.54,.648,f);
    const radius=(31+15*swell)*(1-collapse*.95);
    const y=73-8*swell+65*collapse;
    if(f>.65)return;
    g.save();g.translate(240,y);
    glow(0,0,148,p.fire,.72);glow(0,0,radius*1.9,p.hot,.64);
    seal(p,1.41*radius,.5*f+2*collapse,.79);
    seal(p,2.03*radius,-.82*f,.38);
    for(let i=0;i<72;i++){
      const t=i*tau/72;
      const b=radius*(1.4+rnd(i)*3.9),s=.002+rnd(i+2)*.029;
      path([polar(radius,t-s),polar(b,t+.02*sin(f*12+i)),polar(radius,t+s)],p.hot+'35');
    }
    for(let i=0;i<52;i++){
      const t=i*tau/52-f*2, bend=.18+rnd(i+101)*.38;
      const h=radius*(.08+rnd(i)*.55)*(.6+.3*sin(f*46+i));
      const points=[];
      for(let j=0;j<=8;j++) points.push(polar(radius+sin(j*PI/8)*h,t+bend*j/8));
      line(points,i%3?p.fire:p.hot,.7+1.2*rnd(i+19),.82);
    }
    vdisk(0,0,radius,radius,ink);ring(0,0,radius,radius,ivory,1.75);
    ring(0,0,radius*.93,radius*.93,p.fire,.78,.7);
    const opening=smooth(.27,.44,f)*(1-smooth(.534,.628,f));
    eye(p,0,0,radius*.87,opening,f*3);
    vstar(...polar(radius,4.93-f*4),6+7*swell,ivory,f*.3);
    g.restore();
  }
  function citadel(f,p){
    for(const d of [-1,1]){
      g.save();g.translate(240,0);g.scale(d,1);
      for(let i=0;i<3;i++){
        const k=gate(.24+i*.026,.34+i*.026,.574+i*.012,.63,f);
        if(!k)continue;
        const x=106+50*i, y=79-22*i+sin(f*12+i)*4;
        g.save();g.translate(x,y);g.scale(k,k);
        glow(0,0,39,p.fire,.65);
        const size=p.red?35:28;
        path([[-13,0],[0,-size],[13,0],[0,size*1.38]],ink);
        line([[-13,0],[0,-size],[13,0],[0,size*1.38],[-13,0]],p.hot,1);
        for(const s of [-1,1]){
          const b=p.red?26:17;
          path([[s*7,7],[s*b,-19],[s*9,19],[0,30]],ink);
          line([[s*7,7],[s*b,-19],[s*9,19],[0,30]],p.fire,.76);
        }
        ring(0,0,16,16,p.hot,.84);
        eye(p,0,0,12,k,i+f);
        vstar(0,-size,4,ivory,.02);
        g.restore();
        const u=smooth(.457+.021*i,.594,f);
        if(u){
          const end=[x*(1-u),vlerp(y,138,u)];
          vbeam([[x,y],end],p.fire,1.1+u*.5,k);
          vstar(...end,4,p.hot,f*3,k);
          for(let j=1;j<5;j++){
            const v=((f*8+j*.25)%1)*u;
            vstar(x*(1-v),vlerp(y,138,v),2.5,ivory,f,k);
          }
        }
      }
      g.restore();
    }
  }
  function tide(f,p) {
    const strength=gate(.19,.31,.72,.95,f);
    for(let i=0;i<64;i++){
      const d=(rnd(i)+f*.32)%1;
      const x=240+(rnd(i+146)-.5)*125*(.7+d)+sin(i+f*14)*4;
      const y=143+93*d*d;
      vdisk(x,y,1+11*d,.28+d*.46,p.hot,strength*(.32+.17*sin(f*20+i)));
    }
    const r=66+7*sin(f*12);
    g.save();g.translate(240,173);g.scale(1,.215);
    seal(p,r*1.38,f*2,strength);seal(p,r*1.84,-f,strength*.6);
    g.restore();
    for(let j=0;j<4;j++){
      const u=(f*1.85+j/4)%1;
      ring(240,173,15+170*u,4+42*u,p.rim,1.1,strength*(1-u));
    }
  }
  function victim(f,p,target){
    const lift=smooth(.275,.59,f)*(1-smooth(.65,.87,f));
    const r=63+9*lift,y=147-20*lift;
    glow(240,y,50,p.fire,.52);
    if(target) sprite(target,'front',240-r*.5,y-r*.5,r);
    else {
      g.save();g.translate(240,y);g.rotate(sin(f*10)*.17);
      const pts=[[0,-21],[13,0],[0,21],[-13,0],[0,-21]];
      for(let i=0;i<4;i++)path([pts[i],pts[i+1],[-4,2]],['#c1c6fc','#545fb4','#141738','#5c679d'][i]);
      line(pts,ivory,.9);vstar(-4,2,6,ivory);g.restore();
    }
    const bind=gate(.37,.546,.625,.656,f);
    if(!bind)return;
    for(let i=0;i<3;i++){
      const t=i*PI/3+f*4;
      ring(240,y,34,14,p.hot,1,bind,t);
      vstar(...polar(34,t),4,ivory,t,bind);
    }
  }
  // Wrath tears up a briar cage from the water while the golden pillar
  // breaks into thin needles of sunfire falling through the shock front.
  function eruption(f,p){
    if(f<=hit || f>.86)return;
    const t=smooth(hit,.731,f),rise=gate(hit,.702,.747,.86,f);
    g.save();g.globalAlpha*=rise;
    for(let i=0;i<6;i++){
      const h=85+77*rnd(i),x=45+i*16;
      for(const d of [-1,1]){
        if(p.red){
          const base=240+d*x;
          const tip=base-d*t*(13+x*.26);
          const height=h*t;
          const y=174+sin(i*2.25)*6;
          const outer=base+d*9;
          path([[base-d*13,y],[outer,y-height*.55],[tip,y-height],[outer+d*12,y-height*.51],[outer+d*8,y]],ink);
          line([[base-d*13,y],[outer,y-height*.55],[tip,y-height]],p.fire,1.35);
          line([[tip,y-height],[outer+d*12,y-height*.51],[outer+d*8,y]],p.hot,.85);
          path([[outer+d*7,y-height*.27],[outer+d*27,y-height*.53],[outer+d*8,y-height*.45]],ink);
          vstar(tip,y-height,3.5,p.hot);
        }else{
          const end=240+d*(x+13),y=-93+(f-hit)*1370+rnd(i+3)*117;
          const curve=u=>[end+d*(160-u)*.37,u];
          if(y<196){
            line([curve(y-55),curve(y)],p.hot,.9);
            vstar(...curve(y),6,ivory,.35*d);
          } else {
            ring(end,167+i%3*6,7+16*(1-rise),2+4*(1-rise),p.hot,.9);
          }
        }
      }
    }
    g.restore();
  }
  function blast(f,p) {
    const u=clamp((f-hit)/.33),a=gate(.622,.646,.699,.86,f);
    if(f<.622)return;
    const w=4+43*smooth(.63,.69,f);
    glow(240,140,194,p.fire,a*.87);
    if(a){
      g.save();g.globalAlpha*=a;
      for(let j=5;j>0;j--){
        const r=w*j*.39;
        path([[240-r,-25],[240+r,-25],[240+r*.74,177],[240-r*.74,177]],
          j===1?ivory:j===2?p.hot:p.fire+'55');
      }
      for(let i=0;i<5;i++){
        const h=(i/5+u*2)%1;
        ring(240,176-h*211,25+63*h,7+13*h,ivory,1+.6*h,.87,-.13);
      }
      vstar(240,154,79,p.hot,-.3,1,8);
      vstar(240,154,53,ivory,.2);
      g.restore();
    }
    if(u>0&&u<1){
      const plane=1-pow(1-u,3);
      for(let i=0;i<3;i++){
        const r=plane*(197+70*i);
        ring(240,174,r,r*.23,i===1?ivory:p.hot,1+(1-plane)*6,1-u);
      }
      for(let i=0;i<84;i++){
        const t=rnd(i)*tau,velocity=100+216*rnd(i+70);
        const r=velocity*u*(1.4-.4*u),x=240+cos(t)*r,y=152+sin(t)*r*.67+u*u*128-91*u;
        const s=.8+rnd(i+130)*4;
        if(i%4){
          line([[x+cos(t)*s*3,y+sin(t)*s*2],[x,y]],i%3?p.hot:p.fire,s*.36,1-u);
        }else{
          g.save();g.translate(x,y);g.rotate(t+u*8);g.globalAlpha*=1-u;
          path([[-s,-s],[s*4,0],[1,s*.7]],ink);
          line([[-s,-s],[s*4,0]],p.hot,.87);g.restore();
        }
      }
    }
  }
  function siphon(f,p){
    const a=gate(.706,.76,.927,.99,f);
    if(!a)return;
    for(let i=0;i<13;i++){
      const offset=i*.011;
      const node=t=>{
        const q=smooth(.701+offset,.853+offset,t);
        return [vlerp(240,79,q),vlerp(143,166,q)-sin(PI*q)*(27+75*rnd(i))];
      };
      const trail=[];
      for(let j=0;j<7;j++)trail.push(node(f-j*.004));
      line(trail,i%2?p.hot:p.fire,1.3,a*.85);
      vstar(...trail[0],3,ivory,f,a);
    }
    glow(79,166,79,p.fire,.58*a);
  }
  function domain(f,p,stage,target){
    const enter=smooth(.19,.365,f), push=smooth(.36,.614,f), rebound=smooth(.65,.879,f);
    const shake=f<hit?0:4*pow(1-smooth(hit,.747,f),2);
    const zoom=1+.28*(1-enter)+.163*push-.157*rebound;
    g.save();
    g.translate(240+sin(f*352)*shake,125+cos(f*427)*shake);
    g.scale(zoom,zoom);g.translate(-240,-125);
    g.drawImage(landscape(p),0,0,480,235);
    sun(f,p);
    tide(f,p);
    victim(f,p,target);
    citadel(f,p);
    const shade=gate(.564,.629,.634,.68,f);
    if(shade){
      vshade(ink,.92*shade);
      const w=(1-smooth(.594,.638,f))*300;
      vbeam([[240-w,133],[240+w,133]],p.fire,1.55,shade);
      vstar(240,133,22*shade,ivory);
    }
    eruption(f,p);blast(f,p);
    g.restore();
    // Foreground and near particles track a different plane than the skyline.
    const x=84-20*push+24*rebound-116*(1-enter),y=166+4*sin(f*17);
    glow(x,y,76,p.fire,.78);
    ring(x,222,58,9,p.rim,.8,.6);
    caster(stage,false,x,y,146+18*push,smooth(.24,.82,f),p);
    siphon(f,p);
    for(let i=0;i<61;i++){
      const t=(f*(.25+.34*rnd(i))+.57*rnd(i+90)+i*.093)%1;
      const x=rnd(i+103)*480+sin(t*7+i)*10,y=235-t*255;
      const r=.4+1.1*rnd(i+21);
      line([[x,y],[x-1,y+r*2.1]],i%2?p.hot:p.fire,r,sin(PI*t));
    }
    if(f<.31){
      const q=smooth(.2,.31,f);
      g.fillStyle=ink;
      g.fillRect(0,0,480,118*(1-q));g.fillRect(0,235-118*(1-q),480,118*(1-q));
      const a=1-smooth(.227,.3,f);
      g.save();g.globalAlpha*=a;
      vbeam([[0,117.5],[480,117.5]],p.fire,1,a);
      eye(p,240,117.5,95+q*188,1+q*2,q);g.restore();
    }
  }
  function scene(f,p,stage,target){
    g.save();g.beginPath();g.rect(0,0,480,235);g.clip();
    g.fillStyle=ink;g.fillRect(0,0,480,235);
    if(f<.205)invocation(f,p,stage);
    else domain(f,p,stage,target);
    const edge=g.createRadialGradient(240,118,120,240,118,270);
    edge.addColorStop(0,'#04021500');edge.addColorStop(1,'#040215ba');
    g.fillStyle=edge;g.fillRect(0,0,480,235);
    g.restore();
  }
  function preview(ctx,f,wrath=false,stage=2){
    scope(ctx,()=>scene(clamp(f),wrath?crimson:sunrise,stage,null));
  }
  function cinema(f,wrath,p) {
    const palette=wrath?crimson:sunrise;
    g.save();g.fillStyle=ink;g.fillRect(0,0,480,320);
    g.save();g.translate(0,42.5);
    scene(f,palette,primordialStage(p),enemy.d);g.restore();
    for(const y of [42,278]){
      line([[0,y],[480,y]],palette.hot,.7,.5);
      for(const d of [-1,1])line([[240+29*d,y],[240+39*d,y],[240+45*d,y+(y<160?-4:4)],[240+90*d,y+(y<160?-4:4)]],palette.hot,.7,.65);
      vstar(240,y,4,palette.hot,.05);
    }
    g.textAlign='center';g.font='bold 10px Georgia, serif';
    g.fillStyle=palette.hot;g.fillText(wrath?'S I N   O F   W R A T H':'P R I M O R D I A L   E C L I P S E',240,24);
    g.fillStyle=ivory;g.font='bold 17px Georgia, serif';
    g.fillText(wrath?eclipse:nocturne,240,305);
    if(fx.healed>0 && f>hit) {
      g.font='bold 11px monospace';g.fillStyle=palette.rim;
      g.fillText('+'+fx.healed+' HP',84,303);
    }
    const fade=1-gate(0,.054,.93,1,f);
    g.fillStyle=ink;g.globalAlpha=fade;g.fillRect(0,0,480,320);
    g.restore();
  }
  const isDomain=name=>name===nocturne || name===eclipse;
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const quiet=()=>!cinematicVfx || motion?.matches;
  const baseBattle=battle, baseStrike=strike, baseAudio=playBattleSfx;
  const field=document.querySelector('#field-ui');
  let concealed=false;
  // Existing move logic owns damage, status, Vamp, AI turns and the decision timer.
  // Supply only a length. Short casts avoid the cinematic camera when motion is off.
  for(const move of [nocturne,eclipse])moveSpecs[move][1]=duration(move===eclipse);
  strike=function(from,m,done){
    const name=m[0];
    if(from!=='player' || !isDomain(name) || !quiet())return baseStrike(from,m,done);
    const original=moveSpecs[name][1];
    moveSpecs[name][1]=1250;
    try{return baseStrike(from,m,done);}finally{moveSpecs[name][1]=original;}
  };
  battle=function(t){
    const live=fx?.from==='player' && isDomain(fx.move);
    const f=live?clamp((t-fx.start)/fx.dur):1;
    const show=live && f<1 && fx.dur>1250 && !quiet();
    if(concealed!==show){
      if(field?.style)field.style.visibility=show?'hidden':'';
      concealed=show;
    }
    if(!live || f>=1)return baseBattle(t);
    battleTime=t;
    const p=team[active],wrath=fx.move===eclipse;
    if(show)return cinema(f,wrath,p);
    const palette=wrath?crimson:sunrise;
    g.save();
    g.drawImage(landscape(palette),0,0,480,235);
    vdisk(240,72,41,41,ink);ring(240,72,41,41,palette.hot,1.2);
    eye(palette,240,72,29,1,0);
    caster(primordialStage(p),false,124,159,160,.5,palette);
    const still=imgs[enemy.d.id+'-front'];
    if(still?.complete&&still.naturalWidth)g.drawImage(still,291,1,125,125);
    else sprite(enemy.d,'front',291,1,125);
    if(f>=hit)vstar(352,52,12,palette.hot);
    g.restore();
  };
  playBattleSfx=function(name,type,ms){
    if(!isDomain(name) || ms<=1250 || quiet())return baseAudio(name,type,ms);
    if(!enhancedSfx)return;
    try{
      const a=audio12();
      if(!a)return;
      const t=a.currentTime,d=ms/1000,at=q=>t+q*d,n=name===eclipse?82.41:110;
      tone12(a,t,d*.21,n,30,.066,'triangle');
      noise12(a,at(.14),.49,.052,100,1500);
      for(const ratio of [1,1.5,2,3]){
        tone12(a,at(.2),.41*d,n*ratio*.96,n*ratio,.037);
        tone12(a,at(.205),.44*d,n*ratio*2,n*ratio*1.95,.013);
      }
      for(let i=0;i<3;i++){
        const hz=n*[3,4,6][i];
        tone12(a,at(.307+i*.052),.79,hz,hz,.032,'triangle');
      }
      noise12(a,at(.478),d*.13,.047,220,2200);
      tone12(a,at(hit),1.12,131,24,.15);
      noise12(a,at(hit),.96,.125,2600,110);
      for(let i=0;i<7;i++)tone12(a,at(.70+.029*i),.63,n*(8-i),n*(8-i)*.98,.012);
    }catch{ /* Audio may be unavailable in a muted WebView. */ }
  };
  return {preview,duration};
})();
