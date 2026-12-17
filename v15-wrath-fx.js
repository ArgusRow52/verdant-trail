/* Crimson magic for the Core of Void. All attack poses are functions of time:
   the same frame can be dropped, sampled or replayed without accumulating state. */
const WrathFX = (() => {
  const { sin, cos, PI, abs, hypot, atan2, pow } = Math;
  const tau = 2*PI, sx = 132, sy = 151, tx = 352, ty = 68;
  const red = '#ff2552', ruby = '#b0093b', salmon = '#ff7490', gold = '#ffb865';
  const ivory = '#fff6d9', plum = '#9e5cfa', ink = '#100619';
  const gate = (u,a,b,c,d) => smooth(a,b,u)*(1-smooth(c,d,u));
  const polar = (x,y,r,t) => [x+r*cos(t),y+r*sin(t)];
  const trace = (at,lo,hi,n=16) => Array.from({length:n+1},(_,i) => at(vlerp(lo,hi,i/n)));

  function pose(x,y,t,k,a,fn) {
    if (a<.001 || k<.001) return;
    g.save();
    g.globalAlpha*=a;
    g.translate(x,y);
    g.rotate(t);
    g.scale(k,k);
    fn();
    g.restore();
  }
  function material(x1,y1,x2,y2,...colors) {
    const color = g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>color.addColorStop(i/(colors.length-1),c));
    return color;
  }
  // Variable-length entries describe corners, quadratic or cubic curves.
  function shape(path,fill,edge,width=1) {
    g.beginPath(); g.moveTo(...path[0]);
    for(const p of path.slice(1)) {
      if(p.length===2) g.lineTo(...p);
      else if(p.length===4) g.quadraticCurveTo(...p);
      else g.bezierCurveTo(...p);
    }
    g.closePath();
    if(fill){g.fillStyle=fill;g.fill();}
    if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke();}
  }
  function jewel(x,y,r,t,a,color=red) {
    pose(x,y,t,r,a,()=>{
      shape([[0,-1],[.6,0],[0,1],[-.6,0]],color,ivory,.1);
      shape([[0,-1],[.05,0],[-.6,0]],ivory);
      shape([[0,1],[.05,0],[.6,0]],'#27042195');
    });
  }
  // A sharp tapered silhouette follows the tangent at each sampled point.
  function blade(at,lo,hi,size,color,a,point=false) {
    if(a<=.001 || hi-lo<.001) return;
    const line=trace(at,lo,hi,20),l=[],r=[];
    for(let i=0;i<line.length;i++){
      const [x,y]=line[i], p=line[Math.max(i-1,0)], q=line[Math.min(i+1,20)];
      const dx=q[0]-p[0],dy=q[1]-p[1], f=i/20;
      const w=size*(point?sin(f*PI):Math.sqrt(f))/(hypot(dx,dy)||1);
      l.push([x+w*dy,y-w*dx]); r.push([x-w*dy,y+w*dx]);
    }
    g.save();g.globalAlpha*=a;
    vline(l,color,size*1.32,.32);
    shape(l.concat(r.reverse()),ink,color,.7);
    vline(l,ivory,1.1,.92);
    vline(line,color,.85,.8);
    g.restore();
  }

  // Still scenery is cached at battle resolution. The split rose window,
  // parapets and tiled floor remain behind the combatants and HUD.
  let backdrop;
  function paintHall(ctx) {
    const sky=ctx.createLinearGradient(0,-5,0,235);
    ['#10091c','#46102e','#a42040','#50122b','#1c0820','#080816'].forEach((c,i)=>sky.addColorStop(i/5,c));
    ctx.fillStyle=sky; ctx.fillRect(0,0,480,236);
    const path=(pts,fill,edge,w=1)=>{
      ctx.beginPath();ctx.moveTo(...pts[0]);
      for(let j=1;j<pts.length;j++)ctx.lineTo(...pts[j]);
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke();}
    };
    const circle=(x,y,r,fill,edge,w=1)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,tau);
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke();}
    };
    const flare=ctx.createRadialGradient(235,55,7,235,55,96);
    flare.addColorStop(0,'#ffb75c');flare.addColorStop(.35,'#f94355');flare.addColorStop(1,'#820b4400');
    circle(235,55,96,flare);
    for(let j=0;j<125;j++){
      const x=480*vhash(j+2),y=113*vhash(j+145);
      ctx.fillStyle=j%4?'#ff4c6f7c':'#ffc28dce';
      ctx.fillRect(x,y,.7,1);
    }
    // Lobed tracery cut into the arch.
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      circle(...polar(235,55,36,a),7.5,null,'#380d2dbd',1.55);
      path([polar(235,55,26,a+.195),polar(235,55,45,a+.195)],null,'#28071ecc',1.45);
      circle(...polar(235,55,36,a),1.3,'#ffd688ac');
    }
    for(const r of [26,43.5,46])circle(235,55,r,null,'#310528d9',1.4);
    circle(235,55,20,'#2b0927','#ffe198',1.4);
    circle(232,54,17,'#16091e');
    for(let layer=0;layer<2;layer++){
      const base=layer?'#1b091f':'#49112d',fill=layer?'#240b25':'#601230';
      for(let j=0;j<44;j++){
        const x=j*11-4,y=82+layer*23+vhash(j+layer*77)*17,h=5+vhash(j*5+layer)*29;
        ctx.fillStyle=base;ctx.fillRect(x,y,14,125-y);
        path([[x-2,y],[x+2,y-5],[x+6,y-h],[x+10,y-5],[x+14,y]],fill);
        ctx.fillStyle='#ff644960';
        for(let k=0;k<3;k++)if(vhash(j*3+k)>.5)ctx.fillRect(x+2+4*k,y+2,1.4,4);
      }
    }
    for(const x of [8,64,161,309,421,481]){
      const h=(x===161 || x===309)?95:123;
      ctx.fillStyle='#150920';ctx.fillRect(x-6,0,12,h);
      ctx.fillStyle='#7c203f';ctx.fillRect(x-3,0,1.4,h);
      ctx.fillStyle='#48122e';ctx.fillRect(x+3,0,1,h);
      for(const y of [24,h-10,h-15]){
        ctx.fillStyle='#280a23';ctx.fillRect(x-9,y,18,3);
        ctx.fillStyle='#c84253';ctx.fillRect(x-9,y,18,.65);
      }
      for(const k of [-1,1]){
        ctx.beginPath();ctx.moveTo(x+k*4,52);ctx.quadraticCurveTo(x+k*7,11,x+k*44,-4);
        ctx.lineWidth=5;ctx.strokeStyle='#1c0a21';ctx.stroke();
        ctx.lineWidth=.9;ctx.strokeStyle='#661434';ctx.stroke();
      }
    }
    ctx.fillStyle='#17081d';ctx.fillRect(0,123,480,4);
    for(let d=-10;d<=10;d++){
      path([[235+d*12,127],[235+d*104,236]],null,'#8e244157',.8);
    }
    for(const y of [129,133,140,152,171,201])path([[0,y],[480,y]],null,'#b6275045',.75);
    const edge=ctx.createRadialGradient(240,115,48,240,115,274);
    edge.addColorStop(0,'#0704180d');edge.addColorStop(1,'#060519b0');
    ctx.fillStyle=edge;ctx.fillRect(0,0,480,236);
  }
  function aura(t) {
    const tm=Math.max(0,t)*.001;
    g.save();
    g.beginPath();g.rect(0,0,480,236);g.clip();
    g.globalAlpha*=.82+.18*smooth(0,.19,tm);
    if(typeof document!=='undefined' && document.createElement) {
      if(!backdrop) {
        backdrop=document.createElement('canvas');
        backdrop.width=960;backdrop.height=472;
        const ctx=backdrop.getContext('2d');
        ctx.save();ctx.scale(2,2);paintHall(ctx);ctx.restore();
      }
      g.drawImage(backdrop,0,0,480,236);
    } else paintHall(g);
    vglow(235,55,59,red,.1+.04*sin(tm*3));
    vglow(131,169,82,red,.4);
    vglow(352,69,62,salmon,.27);
    for(const [x,y,w,h] of [[124,211,99,18],[352,112,74,12]]){
      vdisk(x,y+2,w,h,ink);
      vdisk(x,y-1,w,h,'#3c0927');
      voval(x,y-1,w,h,red,1.3);
      voval(x,y-1,w*.8,h*.8,salmon,.68,.65);
      for(let j=0;j<24;j++){
        const a=j*tau/24+tm*.42;
        const ax=x+cos(a)*w*.91,ay=y-1+sin(a)*h*.91;
        vdisk(ax,ay,1.35,.65,j%3?red:gold,.85);
        if(j%6===0) vstar(ax,ay,4,ivory,0,.83);
      }
    }
    for(let i=0;i<45;i++) {
      const u=(vhash(i+48)+tm*(.2+vhash(i+15)*.42))%1;
      const x=480*vhash(i+77)+7*sin(u*6+i),y=228-u*(100+vhash(i)*140);
      const a=sin(PI*u);
      vline([[x,y],[x-1.2,y+1.5+vhash(i)*3]],i%4?red:gold,1.2,a);
      if(i%3===0)vglow(x,y,5,red,.55*a);
    }
    g.restore();
  }

  // Siphoned energy takes several curved paths home. The moving tail is
  // sampled from each particle's trajectory, without a frame history buffer.
  function drain(u,count,bow=1,seed=0) {
    if(u<=0 || u>=1) return;
    for(let i=0;i<count;i++){
      const n=i+seed,q=clamp((u-.24*vhash(n))/(.6+.15*vhash(n+51)));
      if(q<=0 || q>=1) continue;
      const c=i%3?red:gold, a=gate(q,0,.12,.86,1);
      const curve=w=>{
        const t=w*PI,parity=i%2?1:-1;
        return [vlerp(tx,sx,w)+sin(t)*sin(2*t+n)*13,
          vlerp(ty,sy,w)+bow*sin(t)*(parity*(26+vhash(n+80)*42)+8*cos(t*2+n))];
      };
      const path=trace(curve,Math.max(0,q-.22),q,8),[x,y]=path[8];
      vline(path,c,3,.32*a);vline(path,salmon,1,.7*a);
      vglow(x,y,10,c,.65*a);vdisk(x,y,2.4,2.4,c,a);
      vstar(x,y,5,ivory,n+q*5,a);
    }
    const land=smooth(.47,.97,u);
    vglow(sx,sy,46,red,.42*sin(land*PI));
    voval(sx,sy+18,14+38*land,7+22*land,salmon,1.6,sin(land*PI));
  }
  function shards(q,n,reach,seed,accent=gold) {
    if(q<=0 || q>=1) return;
    const u=1-pow(1-q,2);
    for(let i=0;i<n;i++) {
      const a=i*2.4+seed,r=reach*(.36+.64*vhash(i+seed)),v=1-q;
      const [x,y]=[tx+r*cos(a)*u,ty+r*sin(a)*.7*u+q*q*24];
      const c=i%3?accent:salmon, tip=polar(x,y,5*v,a);
      vline([[x,y],tip],c,1.25,v);
      if(!(i%4))jewel(x,y,3.1,a+q*5,v,c);
    }
  }
  function glint(x,y,r,a,t=0) {
    if(r<=0 || a<=0)return;
    vglow(x,y,r*1.6,red,.48*a);
    pose(x,y,t,r,a,()=>{
      const flare=material(-1,0,1,0,'#ff2b4700',salmon,ivory,salmon,'#ff2b4700');
      shape([[-1,0],[-.07,-.025,0,-.42],[.04,-.03,1,0],[.04,.03,0,.42],[-.04,.03,-1,0]],flare);
      vstar(0,0,.24,ivory,.7,.85);
    });
  }

  // Six narrow cleaves, staggered across the 1500 ms takeover. Keep the
  // contact light local to each blade; the sky never flashes with the hits.
  function surge(f) {
    if(f<=0 || f>=1) return;
    g.save();g.beginPath();g.rect(0,0,480,235);g.clip();
    g.globalAlpha*=gate(f,0,.025,.955,1);
    for(let i=0;i<6;i++){
      const age=f-(.08+i*.16);
      if(age<-.10||age>.29)continue;
      const sign=i%2?1:-1,flight=smooth(-.095,0,age),fade=gate(age,-.09,-.04,.01,.105);
      const color=i%3?red:salmon;
      const streak=u=>[vlerp(sx,tx,u),vlerp(sy,ty,u)+sign*(36+i*5)*sin(u*PI)];
      blade(streak,Math.max(0,flight-.78),flight,4,color,fade);
      jewel(...streak(flight),6,.93+sign*.4,fade,gold);
      const slash=q=>[tx+(q-.5)*129,ty+(q-.5)*sign*(94-i*4)-sin(PI*q)*14];
      const head=smooth(-.03,.045,age);
      const env=gate(age,-.03,.005,.045,.15);
      if(env>.001) {
        blade(slash,smooth(.04,.16,age),head,5.6,color,env,true);
        for(let j=0;j<3;j++){
          const y=ty-24+j*19;
          vline([[tx-60+j*12,y],[tx-15+j*26,y]],salmon,.8,env*.6);
        }
        glint(tx,ty-6,31,env*.9,sign*.45);
      }
      if(age>0){
        shards(age/.18,14,52,12*i);
        drain(age/.29,3,.63,13*i);
      }
    }
    const r=smooth(.78,1,f);
    voval(tx,ty,83*r,68*r,salmon,1.2,sin(r*PI)*.67);
    g.restore();
  }

  function bite(f) {
    const q=smooth(.13,.49,f), snap=smooth(.48,.64,f);
    const a=gate(f,.02,.19,.66,.79), open=10+24*(1-snap);
    for(const dir of [-1,1]){
      const charge=u=>[vlerp(sx,tx,u),vlerp(sy,ty,u)+sin(u*PI)*dir*43+u*dir*open];
      blade(charge,Math.max(0,q-.72),q,5,red,a*(1-snap));
      vglow(...charge(q),31,red,.4*a);
      pose(...charge(q),.22*dir*(1-snap)-.22,(.36+.72*q),a,()=>{
        g.scale(1,-dir);
        // Two mirrored crescent blades bear overlapping, faceted teeth.
        const shell=material(0,-18,0,8,'#310727',ruby,ink,red);
        shape([[-56,8],[-27,-24,30,-22,56,9],[29,-3,-30,-3,-56,8]],shell,salmon,1.3);
        for(let j=-3;j<=3;j++) {
          const h=abs(j)===2?31:13-abs(j),x=j*12;
          pose(x,1+x*x*.003,-j*.11,1,1,()=>{
            shape([[-6,-3],[6,-3],[6,7,2,h,-3,h],[-1,9,-6,-3]],
              material(-5,0,6,0,'#7e092c',red,ivory,'#89324d'),ivory,.72);
            shape([[-6,-3],[-1,-3],[-1,7,-3,h]],'#370620b8');
          });
        }
        jewel(0,-10,8,0,1,gold);
        for(const sign of [-1,1])jewel(sign*21,-7,4,sign*.25,1);
      });
    }
    if(f>.58)glint(tx,ty,73,gate(f,.58,.64,.65,.73),-.22);
  }

  function chain(f) {
    const cinch=smooth(.4,.64,f),breakUp=smooth(.66,.88,f);
    for(let i=0;i<3;i++){
      const offset=i-1,head=smooth(.09+i*.05,.46+i*.04,f),a=gate(f,.06,.19,.6,.88);
      if(!head||!a) continue;
      const at=q=>[vlerp(sx,tx,q)+cos(i*2.1)*q*28*(1-cinch),
        vlerp(sy,ty,q)+offset*((65-39*cinch)*sin(PI*q)+q*(31-20*cinch))+sin(tau*q+f*9)*sin(PI*q)*9];
      const cable=trace(at,0,head,24);
      vline(cable,red,8,a*.2*(1-breakUp));vline(cable,salmon,1.1,a*(1-breakUp));
      for(let j=0;j<=24*head;j++){
        const w=j/24,[x,y]=at(w),[nx,ny]=at(w+.01);
        const spin=sin(j*PI/2+f*3+i),r=(1.4+2.4*spin*spin);
        const span=Math.max(5.6,hypot(nx-x,ny-y)*2.37);
        pose(x+breakUp*17*cos(j),y+breakUp*25*sin(j),
          atan2(ny-y,nx-x)+breakUp*j,1-.3*breakUp,a,()=>{
          voval(0,0,span,r,ink,3.7);
          voval(0,0,span,r,i===1?gold:red,2.1);
          voval(0,-.65,span,r,i===1?ivory:salmon,.66);
        });
      }
      const [x,y]=at(head),[px,py]=at(head-.015);
      pose(x,y,atan2(y-py,x-px),1,a,()=>{
        shape([[21,0],[-4,-10],[2,0],[-4,10]],material(0,-10,0,10,ivory,ruby,ink),gold,1);
        vline([[3,0],[21,0]],ivory,.9);
        jewel(9,0,4,PI/2,1);
      });
    }
    const a=gate(f,.28,.43,.64,.79);
    for(let j=0;j<2;j++){
      const r=45-23*cinch+j*6;
      voval(tx,ty,r,r*.87,gold,1.1,a);
      for(let k=0;k<6;k++){
        const t=tau*k/6+(j?-1:1)*f*2.6;
        jewel(tx+r*cos(t),ty+.87*r*sin(t),j?3:5,t+PI/2,a,j?gold:red);
      }
    }
  }
  function bloom(x,y,size,t,a) {
    pose(x,y,t,size,a,()=>{
      vglow(0,0,1.76,red,.37);
      for(let i=0;i<11;i++){
        const angle=i*2.39996,r=1-i*.068;
        pose(0,0,angle,r,1,()=>{
          shape([[0,0],[-1.03,-.1,-.76,-.84,-.12,-.96],[.19,-1.34,.95,-.59,0,0]],
            material(-.1,0,.2,-1,ink,'#870b50',red),salmon,.063);
        });
      }
      vstar(0,0,.38,gold,.4);
    });
  }

  function briars(f) {
    const hit=smooth(.42,.64,f),a=gate(f,.08,.32,.65,.89);
    const root=trace(q=>[vlerp(sx,tx,q),vlerp(202,113,q)+sin(PI*q)*11],0,smooth(.04,.32,f));
    vbeam(root,plum,2,a);
    const seed=root[root.length-1];
    vglow(...seed,16,plum,a*.6);
    jewel(...seed,5,f*5,a,plum);
    for(let i=0;i<4;i++){
      const d=i%2?-1:1, low=i>1;
      const tip=smooth(.15+i*.039,.55+i*.025,f);
      if(!tip||!a)continue;
      const at=q=>{
        const r=(low?27:52)+10*sin(q*tau+f*6)-hit*q*13;
        const phi=q*3.8+f*1.3-(low?2:0);
        return [tx+d*r*cos(phi)+d*q*q*(low?-21:-14),116-(low?75:96)*q];
      };
      blade(at,0,tip,4.5,i%2?plum:salmon,a);
      for(let j=1;j<=12*tip;j++){
        const u=j/12,[x,y]=at(u),[X,Y]=at(u+.008);
        pose(x,y,atan2(Y-y,X-x),u,a,()=>{
          g.scale(1,(j%2?-1:1));
          shape([[-4,0],[4,-4],[8,-18],[1,-7,-4,0]],ink,plum,.94);
        });
      }
      bloom(...at(tip),tip*(low?12:16),d*(f*3+i),a);
    }
    const petals=clamp((f-.6)/.39);
    for(let i=0;i<22&&petals>0;i++){
      const r=petals*(35+vhash(i)*67),t=i*2.4+petals*.81;
      pose(tx+cos(t)*r,ty+sin(t)*r*.63+28*petals*petals,t+petals*4,1,1-petals,()=>{
        shape([[-5,0],[-2,-6,4,-2,5,0],[0,1,0,5,-5,0]],i%2?ruby:plum,salmon,.75);
      });
    }
  }

  function eclipse(f) {
    const pull=smooth(0,.42,f),flight=smooth(.38,.64,f),burst=smooth(.64,.83,f);
    const x=vlerp(228,tx,flight),y=vlerp(72,ty,flight);
    const a=gate(f,.04,.23,.64,.82),r=32*pull*(1-.54*burst)+3;
    vshade('#0c0118',a*.36);
    for(let j=0;j<3;j++){
      const q=smooth(j*.045,.29+j*.045,f);
      const at=u=>[vlerp(sx,x,u),vlerp(sy,y,u)+sin(PI*u)*(j-1)*40];
      const glow=gate(f,.02,.17,.28,.45);
      blade(at,Math.max(0,q-.71),q,4,j===1?plum:red,glow);
      jewel(...at(q),5,PI/4+j*.5,glow);
    }
    pose(x,y,0,1,a,()=>{
      vglow(0,0,r*2.65,red,.8);
      for(let j=0;j<28;j++){
        const t=j*tau/28+f*.9;
        const h=(j%4?1.37:1.76)+.06*sin(f*19+j);
        shape([polar(0,0,r*.93,t-.12),polar(0,0,r*h,t+.11),
          polar(0,0,r*1.11,t+.09)],j%2?ruby:ink,j%2?salmon:gold,.83);
      }
      vdisk(0,0,r,r,ink);
      voval(0,0,r,r,ivory,1.2);
      voval(0,0,r*.82,r*.82,ruby,.9,.8);
      for(const d of [-1,1]){
        const rot=d*(.42+.21*sin(f*5));
        voval(0,0,r*1.85,r*.33,red,1.7,.92,rot);
        voval(0,0,r*1.92,r*.38,gold,.65,.85,rot);
        pose(0,0,rot,1,1,()=>{
          for(let j=0;j<5;j++){
            const t=tau*j/5+f*d*6;
            jewel(r*1.92*cos(t),r*.38*sin(t),3,t,1,gold);
          }
        });
      }
      shape([[0,-r*.72],[r*.21,0],[0,r*.72],[-r*.21,0]],red,gold,.75);
      glint(0,0,r*.62,.88);
    });
    const pulse=gate(f,.52,.638,.67,.83);
    if(pulse){
      const w=5+13*pulse;
      vglow(tx,ty,66,red,pulse*.78);
      for(const d of [-1,1]){
        const end=ty+d*104;
        vbeam([[tx-w,ty],[tx,end],[tx+w,ty]],red,3,pulse);
        vline([[tx,ty],[tx,end]],ink,w*.8,pulse);
        vline([[tx,ty],[tx,end]],gold,1.2,pulse*.8);
      }
      voval(tx,ty+42,20+60*burst,4+14*burst,gold,1.7,pulse);
      glint(tx,ty,78,pulse,-.2);
    }
  }
  function ashenHex(f) {
    const arrive=smooth(.17,.59,f), a=gate(f,.12,.27,.82,.98);
    const x=vlerp(sx,tx,arrive), y=vlerp(sy-12,ty+9,arrive)-26*sin(PI*arrive);
    const impact=smooth(.60,.79,f), radius=13+40*impact;
    vglow(x,y,32+24*impact,gold,.43*a);
    voval(x,y,radius,radius*.56,salmon,1.8,a);
    for(let i=0;i<8;i++){
      const theta=i*tau/8+f*3;
      const [px,py]=polar(x,y,radius,theta);
      const rise=7+24*impact*(.5+vhash(i+337));
      blade(u=>[px+10*sin(PI*u)*cos(theta),py-rise*u],0,1,3.5,gold,a,true);
      jewel(px,py,3+2*sin(f*tau+i),theta,a,gold);
    }
  }
  function hollowRend(f) {
    const sweep=smooth(.28,.70,f), a=gate(f,.24,.45,.74,.94);
    for(const d of [-1,1]){
      const arc=u=>[vlerp(sx+12,tx+51,u),ty+d*(u-.76)*81+19*sin(PI*u)];
      blade(arc,Math.max(0,sweep-.58),sweep,11,plum,a,true);
      if(sweep>.01) jewel(...arc(sweep),5,d*f*8,a,ivory);
    }
    glint(tx,ty,49,gate(f,.57,.64,.72,.91),.76);
  }
  const spells=[bite,chain,briars,eclipse,ashenHex,hollowRend];
  function cast(index,f,healed=0) {
    if(!spells[index] || f<=0 || f>=1)return;
    g.save();g.beginPath();g.rect(0,0,480,235);g.clip();
    g.globalAlpha*=gate(f,0,.05,.94,1);
    const focus=gate(f,.01,.14,.23,.43), hit=clamp((f-.615)/.345);
    const accent=[salmon,gold,plum,gold,gold,plum][index];
    if(focus){
      vglow(sx,sy,52,red,.4*focus);
      const r=43-11*smooth(0,.31,f);
      voval(sx,sy,r,r,accent,1.3,focus);
      for(let j=0;j<8;j++){
        const t=f*4+j*PI/4;
        jewel(...polar(sx,sy,r,t),4,t+PI/2,focus,j%2?accent:red);
      }
    }
    spells[index](f);
    if(hit>0){
      shards(hit,index===3?43:27,index===3?108:81,index*57,accent);
      glint(tx,ty,index===1||index===2?34:24,gate(hit,0,.08,.12,.44),-.4);
      drain((f-.64)/.36,index===3?18:11,1.07,index*43);
      if(healed>0){
        g.save();
        const k=smooth(.7,.98,f);
        g.globalAlpha*=gate(f,.71,.81,.94,.99);
        g.font='bold 13px monospace';g.textAlign='center';
        g.lineJoin='round';g.lineWidth=3;g.strokeStyle=ink;g.fillStyle='#ffd8c7';
        const label='+'+Math.round(healed)+' HP';
        g.strokeText(label,sx,119-k*24);
        g.fillText(label,sx,119-k*24);
        g.restore();
      }
    }
    g.restore();
  }
  return {surge,cast,aura};
})();
