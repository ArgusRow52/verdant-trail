/* Primordial Flame. Battle and preview use the same clock, poses and effects.
   Coordinates are in the game's 480 × 235 combat viewport. */
const FlameStage=(()=>{
  const {sin,cos,PI,abs,pow}=Math, tau=2*PI;
  const ice='#b8faff', ivory='#fff3c1', gold='#ffbd47', red='#fe3832', ink='#180f25';
  const hues=['#ff4b36','#6bdeff','#ff731b','#ff3863','#34efca','#ffd14c'];
  const A=[142,136],B=[352,68],D=[126,158];
  const mix=(a,b,f)=>a+(b-a)*f;
  const orbit=([x,y],r,t,k=1)=>[x+cos(t)*r,y+sin(t)*r*k];
  const between=([x,y],[u,v],f,h=0)=>[mix(x,u,f),mix(y,v,f)-h*sin(PI*f)];
  function at([x,y],rotation,size,paint){
    if(size<=.001)return;
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(size,size);
    try{paint();}finally{g.restore();}
  }
  function poly(points,fill,edge=ivory,width=1){
    g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
    g.closePath();g.fillStyle=fill;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
  }
  function radial(n,theta,fn){
    for(let i=0;i<n;i++)fn(theta+i*tau/n,i);
  }
  function jewel(p,r,c,rot=0){
    at(p,rot,r/10,()=>{
      poly([[0,-15],[9,-2],[0,14],[-9,-2]],c);
      poly([[0,-15],[9,-2],[0,14],[1,0]],ink,null);
      poly([[0,-15],[0,0],[-9,-2]],ivory,null);
    });
  }
  function crown(p,s,c,rot=0){
    at(p,rot,s,()=>{
      poly([[-25,-15],[-11,-4],[0,-25],[11,-4],[25,-15],[18,10],[-18,10]],'#76202b',gold,2);
      vbeam([[-18,6],[18,6]],gold,2);
      jewel([0,-4],6,c);for(const i of [-1,1])vstar(i*25,-15,5,ivory);
    });
  }
  function sword(p,a,s,c){
    at(p,a,s,()=>{
      poly([[-3,14],[-4,-39],[0,-53],[4,-39],[3,14]],c);
      vline([[0,0],[0,-51]],ivory,1.8);
      vbeam([[-13,-5],[0,0],[13,-5]],gold,2);jewel([0,0],4,red);
    });
  }
  function banner(p,s,c,t){
    at(p,0,s,()=>{
      vline([[0,-30],[0,43]],gold,2);jewel([0,-32],4,ivory);
      const u=sin(t)*6;
      poly([[2,-26],[34,-25+u],[27,-12+u],[36,1+u],[2,3]],c,gold);
      vstar(15,-12+u*.3,9,ivory,.5);
    });
  }
  function maw(p,s,gap,c,rot=0){
    at(p,rot,s,()=>{
      for(const sign of [-1,1]){
        const y=sign*(gap+16);
        const rim=[];
        for(let i=-3;i<=3;i++){
          const x=i*13,Y=y-sign*i*i*.85;
          const h=sign*(abs(i)===2?28:13);
          rim.push([x,Y]);
          poly([[x-6,Y],[x+5,Y],[x*.88,Y-h]],ivory,c,1.2);
        }
        vbeam(rim,c,5);
      }
    });
  }
  function barrier(p,s,c,rotation=0){
    at(p,rotation,s,()=>{
      poly([[0,-35],[30,-22],[26,11],[0,39],[-26,11],[-30,-22]],'#170f29ce',c,2);
      vline([[-23,-16],[0,-27],[23,-16],[19,10],[0,30],[-19,10],[-23,-16]],ivory);
      jewel([0,0],12,c);
    });
  }
  function feathers(p,s,c,fold){
    for(const dir of [-1,1])at(p,dir*fold,s,()=>{
      g.scale(dir,1);
      for(let i=0;i<7;i++){
        const x=98-i*8,y=-64+i*16;
        poly([[4,4],[26,-21+i*6],[x,y],[x-23,y+16]],i%2?c:ink,ivory,.8);
      }
    });
  }
  function sun(p,r,c,t,eclipse=false){
    if(r<1)return;
    vglow(...p,r*2.6,c,.48);
    radial(16,t,(a,i)=>vline([orbit(p,r,a),orbit(p,r*(i%2?1.27:1.63),a)],c,2));
    vdisk(...p,r,r,eclipse?ink:c);
    voval(...p,r,r,ivory,2);
    if(!eclipse)vdisk(...p,r*.77,r*.77,ivory,.8);
  }
  function fire(p,s,t,c){
    at(p,0,s,()=>{
      for(let i=0;i<3;i++){
        const w=16-4*i,h=55-13*i,b=sin(t+i)*9;
        poly([[-w,0],[-w,-h*.58],[-5,-h*.32],[b,-h],[w,-h*.4],[w,-3],[0,6]],
          [c,gold,ivory][i],null);
      }
    });
  }
  function trail(a,b,q,h,c,w=3){
    const pts=[];
    for(let i=0;i<=14;i++)pts.push(between(a,b,clamp(q-(14-i)*.027),h));
    vbeam(pts,c,w);vstar(...pts[14],w*2.7,ivory,q*5);
    return pts[14];
  }
  function cleave(p,t,angle,size,c){
    if(t<=0||t>=1)return;
    at(p,angle,size,()=>{
      let edge=[];
      for(let j=0;j<=16;j++){
        const x=clamp(t*1.5-j*.03);
        edge.push([160*x-80,55*(x-.5)**2]);
      }
      vbeam(edge,c,5*sin(PI*t)+.2);vstar(...edge[0],9,ivory);
    });
  }
  const cues=new Map();
  function cue(name,ms,draw){
    if(!Flame.book.has(name)||cues.has(name))throw Error('Invalid Flame cue '+name);
    const entry=Flame.book.get(name);
    cues.set(name,{name,ms,draw,branch:entry.branch,color:hues[entry.branch]});
    moveSpecs[name][1]=ms;
  }

  // Fangs. Teeth close on the impact frame. Stolen embers travel back afterwards.
  cue('Magma Fang',1250,({q,hit})=>maw(B,q,34*(1-q)+hit*28,red,-.18));
  cue('Cinder Tithe',1760,({q,t,h})=>{
    radial(5,t,a=>jewel(orbit(between(A,B,q),38-28*q,a),7,red,a));
    if(h>0)trail(B,D,h,40,gold);
  });
  cue('Feast of Ash',2090,({q,h,t})=>{
    radial(14,t*.35,(a,i)=>{const p=orbit(B,75-58*q,a,.72);vdisk(...p,6,4,ink);vstar(...p,4,gold,a);});
    maw(B,q,25*(1-q),red,.35);
    if(h>0)for(const k of [-1,1])trail(B,D,h,k*48,red);
  });
  cue('Crown Biter',1980,({q,h})=>{
    crown([352+85*h,25+36*q-45*h],1.3,red,h*4);
    maw(B,q,40*(1-q),gold,-.8);
    vparticles(...B,h,gold,19,80,2,'shard');
  });
  cue('Gilded Maw',2210,({q,h,t})=>{
    const p=between(A,B,q,35);
    vsigil(...p,46,gold,t*290,.8,8);maw(p,1.18,34*(1-q),gold);
    if(h>0)sun(between(B,D,h,24),17,gold,t);
  });
  cue('Vassal Breaker',2140,({q,h,t})=>{
    for(let i=-6;i<=6;i++)voval(352+i*(12+25*h),68+i*3+sin(t+i)*4,8,5,gold,2,1-h,i%2?.8:-.4);
    maw(B,q,29*(1-q),red,1.25);fire([352,100],h*1.8,t,red);
  });
  cue('Furnace Hunger',2220,({q,h,t})=>{
    const r=68-50*q;
    vcore(...A,r*.6,red,true);
    radial(8,t*.6,a=>fire(orbit(A,r,a,.65),.5,t+a,red));
    trail(A,B,q,-52,red,6);if(h>0)trail(B,A,h,58,ivory,5);
  });
  cue('Usurper’s Due',2480,({q,h,t})=>{
    crown([126,74],q,gold);
    for(let i=0;i<4;i++){
      const p=between(orbit(B,30,i*PI/2+t*.3),[126,74],smooth(i*.09,1,h),48-i*24);
      jewel(p,10,gold,t*.5);
    }
    cleave(B,q*.68,-.48,1.1,red);
  });
  cue('Eater of Thrones',2820,({q,h,t})=>{
    for(let i=-2;i<=2;i++)sword([352+i*18,96+abs(i)*8+100*h],i*.19,1.5*q,gold);
    crown([352,37+110*h],1.1,red,h*3);
    maw(B,1.65*q,40*(1-q),red);
    if(h>0)vflames(...D,t*150,gold,1-h,26,65);
  });

  // Wings. Contrails, lift, banners and thunderheads.
  cue('Wing Gale',1610,({q,t})=>feathers(between(A,B,q),.72,ice,sin(t)*.5));
  cue('Banner of Sparks',1860,({q,t})=>{
    banner([173,197-65*q],1.3,red,t);
    for(let i=0;i<9;i++)vstar(...between([190,119],B,q,44*sin(i)),4,ice,i+t);
  });
  cue('Sirocco Edict',2150,({q,t,h})=>{
    for(let i=0;i<13;i++){
      const p=between(A,B,q);voval(p[0]+i*2,p[1]+35-i*6,12+i*2,4,gold,1,.75,.15*sin(t+i*.3));
    }
    fire([352,102],h*2,t,red);
  });
  cue('Imperial Downdraft',1930,({q,t})=>{
    feathers([352,-15+66*q],.95,ice,(1-q)*.75);
    for(let i=-2;i<=2;i++)vbeam([[352+i*35,-10],[352+i*9,95*q]],ice,2+sin(t+i));
  });
  cue('Heaven’s Rebuff',2210,({q,h,t})=>{
    voval(...D,60,60,ice,3,1-h);vparticles(...D,q,ice,28,100,23,'star');
    const p=trail(D,B,q,73,ice);barrier(p,.95,ice,t*.4);
  });
  cue('Red Horizon Dive',2050,({q,h})=>{
    const p=trail([35,-12],B,q,35,red,6);
    feathers(p,.61,red,-.38-q*.44);vbeam([[0,68],[480,68]],gold,2,h*(1-h)*4);
  });
  cue('Storm of Banners',2540,({q,t,h})=>{
    radial(6,t*.4,(a,i)=>{
      const p=orbit(B,109-52*q,a,.62);
      banner(p,.8,i%2?red:ink,t+i);
      if(q>.68)vbolt(...p,...B,i,1.2,ice,1-h);
    });
  });
  cue('Wingbeat of Exile',2270,({q,h,t})=>{
    feathers(D,1.15,ice,sin(t)*.35);
    for(let i=0;i<5;i++){
      const p=between(D,B,clamp(q*1.36-i*.09),i*10);
      voval(...p,15+36*h,52,ice,2,.8,.3);
    }
    vparticles(...B,h,gold,32,117,3,'shard');
  });
  cue('Sky Without Rivals',2640,({q,h,t})=>{
    sun([239,78],43*q,gold,t*.18);
    feathers([239,78],1.8*q,ice,-.35+.7*q);
    for(let i=0;i<5;i++)jewel(trail([140+i*41,-32],B,q,-i*6,ice,2),7,ice,.45);
    barrier(D,h,ice);
  });


  // First Flame. Sparks grow into furnaces, eruptions and a newborn sun.
  cue('Flame Breath',1610,({q,t})=>{
    for(let i=-3;i<=3;i++)fire(between(A,B,q,i*9),.8,t+i,red);
  });
  cue('First Spark',1660,({q,h,t})=>{
    const p=trail(A,B,q,60,gold,1.5);vstar(...p,18,gold,t);
    fire([352,93],1.3*h,t,red);
  });
  cue('Ashen Oath',2050,({q,h,t})=>{
    for(const i of [-1,1]){
      const p=between(A,B,q,55*i);vbolt(...A,...p,16+i,2,i>0?red:ice);
      fire(p,.68,t,i>0?red:ice);
    }
    vparticles(...D,h,ice,20,75,2,'star');
  });
  cue('Kindling Tax',1820,({q,t,h})=>{
    for(let i=0;i<4;i++){
      const a=t*.35+i*PI/2,p=orbit(B,72-48*q,a,.78);
      voval(...p,10,5,gold,3,1-h,a);fire(p,.46*q,t+i,red);
    }
  });
  cue('Pyre of Witnesses',2320,({q,h,t})=>{
    for(let i=-3;i<=3;i++){
      const x=352+i*27,y=115-abs(i)*5;
      sword([x,y],0,.8,red);fire([x,y],q*(1.85-.27*abs(i)),t+i,gold);
    }
    if(h>0)trail(B,D,h,8,ice);
  });
  cue('Ember Cascade',2180,({f,t})=>{
    for(let i=0;i<13;i++){
      const x=352+sin(i*12)*58,k=smooth(.12+i*.024,.56+i*.024,f);
      const p=trail([x+70,-40],[x,99],k,0,i%2?red:gold);
      vcore(...p,6,gold);if(k===1)fire(p,.67,t+i,red);
    }
  });
  cue('Cauterizing Roar',2200,({q,t,h})=>{
    for(let i=0;i<5;i++){
      const k=clamp(q*1.4-i*.1),p=between(A,B,k);
      voval(...p,6+20*k,9+58*k,i%2?gold:red,3,.85,-.36);
      fire(orbit(p,34*k,t+i),.34,t,red);
    }
    radial(6,t,a=>vstar(...orbit(D,65*h,a),7,ice,a));
  });
  cue('Worldforge',2670,({q,h,t})=>{
    at([352,-72+119*q],-.22*(1-q),1,()=>{
      poly([[-8,-96],[8,-96],[8,0],[-8,0]],gold);
      poly([[-55,-8],[-43,-22],[43,-22],[55,-8],[55,15],[-55,15]],ink,gold,3);
      jewel([0,-3],11,red);
    });
    vfloor(352,102,87*q,red,1);
    for(let i=-3;i<=3;i++)fire([352+30*i,107],h*(2-.32*abs(i)),t+i,red);
  });
  cue('Before the Dawn',2520,({q,t,h})=>{
    const p=[305,145-103*q];sun(p,37,gold,t*.07,q<.8);
    vbeam([[0,128],[480,128]],red,2);
    radial(10,t*.25,a=>vbeam([p,orbit(p,110*(q+h),a)],gold,1.5,q*.65));
    vbolt(...p,...B,18,5,ivory,q);
  });
  cue('Origin of All Fire',3410,({q,h,t,f})=>{
    const p=between([240,109],B,smooth(.42,.64,f));
    radial(12,t*.32,(a,i)=>{
      const u=orbit(p,160*(1-q)+38*h,a,.62);
      trail(orbit(p,185,a+.35),u,q,0,i%2?red:gold,2);
      fire(u,.5,t+i,red);
    });
    sun(p,14+34*q+68*h,red,t*.15,f<.5);
    if(h>0){voval(...B,210*h,96*h,ivory,4,1-h);trail(B,D,h,30,gold,6);}
  });

  // Talons. Each cut is traced by the moving tip instead of flashing a static mark.
  cue('Dragon Claw',1250,({f})=>{
    for(let i=-1;i<=1;i++)cleave([352+14*i,68],smooth(.38,.87,f),-.96,1,red);
  });
  cue('Duelist’s Salute',1690,({q,h})=>{
    sword(between(A,B,q),q*PI*.5,1.32,red);
    cleave(B,.62*q+.38*h,.06,1.1,ivory);
  });
  cue('Throne Splitter',2160,({q,h})=>{
    for(const d of [-1,1])at([352+d*(19+80*h),70],d*.8*h,q,()=>{
      poly([[-18,41],[-18,-36],[1,-55],[18,-36],[18,41]],ink,gold,2);
      jewel([0,-12],10,red);
    });
    cleave(B,.62*q+.38*h,PI/2,1.3,gold);
  });
  cue('Ruby Riposte',1850,({q,h,t})=>{
    const k=clamp(q*2),l=clamp(q*2-1);
    trail(B,[198,151],k,-28,ice);jewel([198,151],18,red,t);
    if(l>0)trail([198,151],B,l,42,red,6);
    vparticles(...B,h,red,22,84,11,'shard');
  });
  cue('Brand of Defiance',2110,({q,h,t})=>{
    vsigil(...D,57,red,-t*150,1-h,3);
    const p=between(A,B,q);
    for(const a of [-.72,.72])cleave(p,.22+.42*q+.36*h,a,.82,red);
    vglow(...p,64,red,.45);
  });
  cue('Kneel or Burn',2060,({q,h,t})=>{
    crown([352,-25+90*q],1.6,gold);
    for(const d of [-1,1]){
      sword([352+d*57,69],-d*2.26,.99,red);
      fire([352+d*(70-45*q),110],q,t+d,red);
    }
    voval(352,107,95*h,14*h,ivory,2,1-h);
  });
  cue('Scarlet Guillotine',2320,({q,h,f})=>{
    for(const d of [-1,1])vbeam([[352+d*49,4],[352+d*49,123]],red,2,q);
    at([352,-41+118*smooth(.41,.64,f)+40*h],0,1,()=>{
      poly([[-46,-30],[46,-30],[46,-5],[-46,20]],'#8c1836',gold,2);
      vbeam([[-46,20],[46,-5]],ivory,3);
    });
    vparticles(352,101,h,red,34,117,2,'shard');
  });
  cue('Talon of Contempt',2130,({f,q,h})=>{
    radial(3,-1.56,(a,i)=>{
      const p=orbit(B,78-53*q,a);
      sword(p,a-PI/2,.92,red);
      cleave(B,smooth(.25+.11*i,.68+.11*i,f),a,1,red);
    });
    voval(...B,80*h,80*h,gold,1.5,1-h);
  });
  cue('Dragon’s Ultimatum',2690,({q,h,t,f})=>{
    const p=between([229,102],B,q);
    feathers(p,1.2,red,-.5*q);sword(p,1.12+1.45*q,2.2,ivory);
    for(let i=0;i<5;i++)cleave(B,smooth(.42+.034*i,.79+.034*i,f),i*.63,2,i%2?gold:red);
    vstar(...B,50*sin(h*PI),ivory,t);
  });


  // Scales. Armor forms around the caster while its energy hits the target.
  cue('Molten Scales',1610,({q,t})=>radial(7,t*.33,a=>jewel(orbit(D,45,a),13*q,gold,a)));
  cue('Brass Mantle',1800,({q,t})=>{
    for(let i=-2;i<=2;i++)barrier(orbit(D,53,i*.62),q*.58,gold,i*.62+1.57);
    vbolt(178,150,...B,4,2,gold,q);
  });
  cue('Unbowed',1850,({q,h,t})=>{
    for(let i=-5;i<=5;i++)voval(126+i*(10+h*22),157+sin(t+i)*7+45*h,9,5,ice,2,1-h,i%2?1:0);
    crown([126,129-q*53],q,ice);vparticles(...D,h,ice,40,112,5,'star');
    cleave(B,q*.68+h*.32,-.36,1,ice);
  });
  cue('Smoldering Aegis',2000,({q,h,t})=>{
    barrier([182,146],1.5*q,red);
    for(let i=0;i<7;i++)fire([154+i*9,182],.7*q,t+i,red);
    fire(trail([183,137],B,q,-32,red,4),1.27,t,red);
  });
  cue('Crown of Basalt',2270,({q,h})=>{
    for(let i=-3;i<=3;i++)at([126+i*22,236-q*(103-abs(i)*16)],i*.16,1,()=>{
      poly([[-11,110],[-11,-24],[0,-46],[11,-24],[11,110]],ink,ice);
      vline([[0,-32],[0,60]],gold,2);
    });
    crown([126,140-67*q],1.4,ice);
    jewel(trail([182,161],B,q,68,ice),12,ice,h*3);
  });
  cue('Royal Reserves',2210,({q,h,t})=>{
    vfloor(...[126,208],77,ice,q);
    for(let i=-1;i<=1;i++){
      const p=[126+43*i,210-116*q+19*abs(i)];
      jewel(p,15,gold,t*.3);vbeam([p,B],ice,1.4,q*(1-h));
    }
    vparticles(...D,h,ice,24,74,31,'star');
  });
  cue('Oath of Obsidian',2390,({q,h,t})=>{
    radial(6,t*.28,a=>barrier(orbit(D,73-25*q,a),.59,ice,a+1.57));
    const p=between(A,B,q);jewel(p,27,ice,t*.32);
    vparticles(...B,h,ice,32,96,17,'shard');
  });
  cue('Sovereign Renewal',2580,({q,h,t})=>{
    for(let i=0;i<3;i++)voval(...D,78*q,24,ice,2,.8,t*.45+i*PI/3);
    feathers(D,q,ice,.42-.78*q);
    trail(A,B,q,24,gold,3);
    if(h>0)for(let i=-1;i<2;i++)trail(B,D,h,i*48,ice);
  });
  cue('The Last Rampart',2680,({q,h,t})=>{
    for(let i=0;i<5;i++){
      const p=[217,255+i*19-q*145];
      barrier(p,.65,ice,-.12);vbeam([p,[229,p[1]-24]],gold,2);
    }
    banner([217,174-105*q],q,red,t);
    vbolt(217,117,...B,9,6,ice,q*(1-h));
    vparticles(217,132,h,gold,40,100,16,'shard');
  });

  // Solar Crown. Sun discs, judgments, eclipses and the final coronation.
  cue('Solar Rupture',1610,({q,h,t})=>sun(between(A,B,q),12+30*q+40*h,red,t*.22));
  cue('Golden Proclamation',1870,({q,t})=>{
    crown([126,83],q,gold);banner([188,162],q,red,t);
    for(let i=0;i<4;i++)voval(...between([176,88],B,clamp(q*1.35-i*.12)),8+i*3,20+i*7,gold,2);
  });
  cue('Haughty Glare',1970,({q,h,t})=>{
    const p=[241,48];
    at(p,0,q,()=>{
      poly([[-81,0],[-35,-24],[32,-24],[81,0],[32,24],[-35,24]],ink,gold,2);
      vdisk(0,0,22,22,gold);jewel([0,0],13,red);vdisk(0,0,3,18,ink);
    });
    vbeam([p,between(p,B,q)],red,6,1-h);
  });
  cue('Noon Without Shade',2160,({q,h,t})=>{
    sun([352,12],33*q,gold,t*.2);
    for(let i=-3;i<=3;i++)vbeam([[352+i*7,12],[352+i*(50-40*q),112*q]],gold,4,1-h);
    vfloor(352,109,86*h,gold,1-h);
  });
  cue('Sun King’s Levy',2330,({q,h,t})=>{
    sun([115,76],25*q,gold,t*.23);
    for(let i=0;i<7;i++){
      const p=between(orbit(B,44*q,i*tau/7),[115,76],smooth(i*.06,1,h),28*sin(i));
      vdisk(...p,8,8,gold);voval(...p,6,6,ink,1);vstar(...p,6,ivory,t);
    }
  });
  cue('Coronal Verdict',2410,({q,h,t})=>{
    const p=between([254,115],B,q);
    radial(8,t*.28,a=>sword(orbit(p,97-45*q,a),a-PI/2,.85,gold));
    vsigil(...p,53,gold,t*280,1-h,8);
    vstar(...B,65*sin(h*PI),ivory,t,1,8);
  });
  cue('Dawn of Dominion',2600,({q,h,t})=>{
    const p=[241,206-134*q];
    sun(p,48,gold,t*.13);
    for(let i=-3;i<=3;i++)banner([241+i*51,260-94*q+abs(i)*8],1.03,red,t+i);
    vbeam([p,B],gold,5,q);if(h>0)trail(B,D,h,62,gold);
  });
  cue('Lionheart Zenith',2750,({q,h,t})=>{
    const p=between([215,118],B,q);
    at(p,0,1.2,()=>{
      radial(15,t*.1,a=>jewel(orbit([0,0],43,a),12,gold,a+PI/2));
      poly([[-33,-22],[-12,-16],[0,-25],[12,-16],[33,-22],[24,13],[0,33],[-24,13]],ink,gold,2);
      for(const d of [-1,1])vbeam([[d*21,-10],[d*6,-3]],ivory,3);
      poly([[-7,5],[7,5],[0,13]],red);maw([0,18],.47,h*22,gold);
    });
  });
  cue('The Sun Kneels',2870,({f,q,h,t})=>{
    const p=[352,-60+144*smooth(.35,.64,f)];
    sun(p,46,gold,t*.29,true);crown([352,p[1]-35],1.4,red);
    for(const d of [-1,1])vbeam([[352+d*104,0],p,[352+d*83,113]],red,2,q);
    voval(352,109,h*178,h*26,ivory,3,1-h);
  });
  cue('I Alone Reign',3620,({q,h,t,f})=>{
    const p=[240,103];
    sun(p,69*q,gold,t*.12,true);
    feathers(p,1.85*q,gold,.33-.61*q);crown(p,2*q,red);
    radial(12,-t*.19,a=>jewel(orbit(p,112-30*q,a,.85),8,gold,a));
    if(f>.4)vbeam([p,between(p,B,smooth(.4,.64,f))],gold,10,1-h);
    if(h>0){barrier(D,1.7*h,gold);vparticles(...B,h,ivory,50,160,39,'star');}
  });


  // The same ranked cue is used for the selected node and the frozen combat loadout.
  const berserk=new Map();
  const lookup=name=>berserk.get(name)||cues.get(name);
  function rage(name,branch,ms,color,draw){
    berserk.set(name,{name,branch,ms,color,draw,berserk:true});
    if(moveSpecs[name])moveSpecs[name][1]=ms;
  }
  rage('Sun Devourer',0,2880,'#ff7034',({q,h,t,f,rank})=>{
    const p=between([275,80],B,q,28),bite=smooth(.41,.64,f);
    sun(p,(23+20*q)*(1-h),gold,t*.17,bite>.97);
    radial(9,t*.31,a=>vbeam([orbit(p,84-43*q,a),orbit(p,56-36*q,a+.27)],red,1.6,1-h));
    if(rank>=1)vsigil(...p,54,gold,-t*260,1-h,9);
    if(rank>=2)radial(3,t*.47,a=>maw(orbit(p,72,a),.45,20*(1-bite),gold,a));
    if(rank===3){feathers(p,1.42*(1-h),red,-.6+bite);crown([p[0],p[1]-44],1.22,gold);}
    maw(p,(1.52+.08*rank)*(1-h),46*(1-bite),red,-.32);
    if(h>0)for(let j=0;j<=rank;j++){
      const pos=trail(B,D,h,(j-rank*.5)*33,gold,4);
      vcore(...pos,9,red);
    }
  });
  rage('Ash Typhoon',1,2630,'#ff9665',({q,h,t,rank})=>{
    const p=between([173,117],B,q,18);
    for(let i=0;i<17;i++){
      const y=p[1]+42-i*6,r=(12+i*3)*(1+.6*h);
      const x=p[0]+sin(t+i*.36)*9;
      voval(x,y,r,r*.16,i%3?gold:red,1.8,.85,.11*cos(i*.33+t));
      jewel(orbit([x,y],r,t+i*2,.18),4+i%4,i%2?ink:gold,t+i);
    }
    if(rank>=1)radial(4,t*.63,a=>sword(orbit(p,65,a,.72),a,.72,ice));
    if(rank>=2)for(let i=0;i<3;i++)vbolt(...orbit(p,94,t+i*2),...p,i,2,ice);
    if(rank===3){feathers(p,1.35,red,sin(t)*.35);sun(p,20,gold,t,true);}
    if(h>0)vparticles(...B,h,gold,54,139,12,'smoke');
  });
  rage('Wildfire',2,2710,'#ff401c',({q,h,t,rank})=>{
    const front=144+208*q+110*h;
    for(let i=0;i<19;i++){
      const x=front-11*i,y=161-(x-144)*.25;
      if(x<140)break;
      const rise=(1-i/20)*(1.35+.53*sin(t+i*2));
      fire([x,y],rise,t+i,i%2?red:gold);
      vglow(x,y,30,red,.29);
    }
    if(rank>=1)for(let j=-2;j<=2;j++)vbolt(352,108,352+j*53,140+abs(j)*19,j+5,2,red,q);
    if(rank>=2)radial(7,t*.3,(a,i)=>fire(orbit(B,72,a,.55),.7*q,t+i,red));
    if(rank===3){
      sun([352,30],26*q,gold,t*.19);
      for(const side of [-1,1])trail([352+side*100,-32],B,q,25,red,7);
      vbeam([[352,4],[352,112]],ivory,7,q);
    }
    vparticles(...B,h,gold,54,124,5,'spark');
  });
  rage('Rift Talon',3,2460,'#ff407a',({f,q,t,h,rank})=>{
    const split=sin(PI*smooth(.34,.96,f)),center=between([208,128],B,q);
    for(let i=-1;i<=1;i++){
      const p=[center[0]+i*27,center[1]+i*7],a=-.94+.15*i;
      at(p,a,split,()=>{
        poly([[-89,0],[-15,-9],[92,0],[3,11]],ink,'#ff3976',2);
        vbeam([[-83,0],[0,-5],[95,0]],ivory,1.6);
      });
      cleave(p,smooth(.3+i*.055,.8+i*.055,f),a,1.37,red);
    }
    if(rank>=1)radial(5,-t*.37,a=>jewel(orbit(B,81-29*q,a),8,red,a));
    if(rank>=2)cleave(B,smooth(.39,.85,f),.55,1.95,ice);
    if(rank===3)radial(6,t*.19,a=>sword(orbit(B,117-61*q,a),a-PI/2,1.27,red));
    vparticles(...B,h,ice,36,135,7,'shard');
  });
  rage('Rebirth',4,3030,'#ffa53e',({q,t,f,h,rank})=>{
    const p=[128,181-85*q+42*h];
    vfloor(126,212,78,gold,1-h);
    for(let j=0;j<12;j++){
      const a=t*.4+j*tau/12;
      const pos=orbit(p,70-19*q,a,.84);
      vstar(...pos,4+j%3,gold,a);
      vline([pos,orbit(p,84-24*q,a-.33,.84)],red,2);
    }
    if(rank>=1)vsigil(...p,56,ice,t*130,.86,6);
    if(rank>=2)feathers(p,1.47*q,gold,-.55+.8*q);
    if(rank===3){crown([128,p[1]-44],1.1,red);radial(6,t*.24,a=>barrier(orbit(p,77,a),.44,ice,a+PI/2));}
    fire(p,1.4,t,red);sun(p,16,gold,t*.3);
    for(let j=-1;j<=1;j++)trail(p,B,smooth(.36,.64,f),j*41,j?gold:ivory,3);
    vparticles(...D,h,ice,34,91,11,'star');
  });
  rage('Crownfall',5,3520,'#ffce4f',({q,h,f,t,rank})=>{
    const k=smooth(.39,.64,f),p=[240+112*k,50+27*k+24*h];
    sun(p,49+14*k,gold,t*.16,true);
    if(rank>=1)radial(7,-t*.2,a=>jewel(orbit(p,86,a,.7),9,red,a));
    if(rank>=2)for(let j=-2;j<=2;j++)sword([352+j*39,-50+127*k-abs(j)*11],PI,1.25,gold);
    if(rank===3){
      feathers(p,1.67,red,-.18-.38*k);
      vsigil(...p,78,ivory,t*180,.98,12);
      for(let j=0;j<3;j++)voval(...B,86+j*28+92*h,34+18*j,gold,1.5,k*(1-h),-.22);
    }
    crown(p,1.76*(1-h),gold,.12*sin(t));
    if(h>0)radial(10,t*.13,a=>jewel(orbit(B,42+112*h,a,.8),13*(1-h),gold,a+4*h));
    vparticles(...B,h,ivory,47,142,8,'shard');
  });


  const scenes=new Map(),quiet=()=>Wrath.quiet();
  function landscape(cue){
    if(scenes.has(cue.branch))return scenes.get(cue.branch);
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=470;
    const c=canvas.getContext('2d'),hue=cue.color;
    c.scale(2,2);
    const sky=c.createLinearGradient(0,0,0,235);
    sky.addColorStop(0,'#0b0a1a');sky.addColorStop(.62,'#451b34');sky.addColorStop(1,'#120e23');
    c.fillStyle=sky;c.fillRect(0,0,480,235);
    const glow=c.createRadialGradient(240,112,2,240,112,184);
    glow.addColorStop(0,hue+'aa');glow.addColorStop(1,hue+'00');
    c.fillStyle=glow;c.fillRect(0,0,480,235);
    for(let i=0;i<110;i++){
      c.fillStyle=i%3?'#ffddaa88':hue;
      c.fillRect(vhash(i)*480,vhash(i+45)*128,1,1);
    }
    for(let j=0;j<3;j++){
      c.fillStyle=['#34162e','#221328','#110f21'][j];
      c.beginPath();c.moveTo(0,235);
      for(let i=0;i<=32;i++)c.lineTo(i*15,93+j*34+sin(i*.47+j)*16-vhash(i+j*31)*36);
      c.lineTo(480,235);c.fill();
    }
    for(const [x,y,r] of [[125,212,97],[352,112,73]]){
      c.fillStyle=ink;c.strokeStyle=hue;c.lineWidth=1.3;
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(x,y+5-j*3,r-j*4,14,0,0,tau);c.fill();c.stroke();
      }
    }
    scenes.set(cue.branch,canvas);return canvas;
  }
  function background(c,f,preview=false){
    g.save();
    if(!preview)g.globalAlpha*=smooth(0,.2,f)*(1-smooth(.78,1,f));
    g.drawImage(landscape(c),0,0,480,235);
    const t=f*c.ms*.001;
    for(let i=0;i<36;i++){
      const y=224-(vhash(i)*224+t*32)%224;
      vstar(vhash(i+44)*480+sin(i+t)*6,y,1+i%3,c.color,t+i,.62);
    }
    vglow(...D,82,c.color,.32);
    g.restore();
  }
  function pose(c,f){
    const l=smooth(.22,.59,f)*(1-smooth(.65,.93,f)),recoil=sin(PI*smooth(0,.34,f));
    const [x,y]=[[64,-24],[32,-43],[19,-8],[113,-52],[-6,-10],[10,-28]][c.branch];
    return [x*l-recoil*8,y*l-recoil*5];
  }
  function paint(c,f,still=false,rank=0){
    if(f<=0||f>=1)return;
    const {color,branch}=c;
    g.save();
    try{
      g.beginPath();g.rect(0,0,480,235);g.clip();
      if(still){
        voval(...D,44,16,color,2);vstar(...B,18,color);return;
      }
      const q=smooth(.18,.64,f),h=smooth(.64,.99,f),t=f*c.ms*.005;
      g.globalAlpha*=smooth(0,.08,f)*(1-smooth(.84,1,f));
      if(f<.5){
        const charge=sin(PI*f*2);
        vglow(...A,60,color,charge*.45);
        vsigil(...A,39-16*charge,color,t*285,.8*charge,5+branch);
        radial(12,t*.48,(a,i)=>vstar(...orbit(A,60-39*charge+i%3*6,a),3,ivory,a,charge));
      }
      if(c.berserk){
        vfloor(126,211,86,color,.78);
        vflames(126,208,t*180,color,.9,17,65);
      }
      c.draw({q,h,hit:h,t,f,rank});
      const peak=1-clamp(abs(f-.64)/.115);
      vglow(...B,72,color,.64*peak);
      vstar(...B,31*peak,ivory,-.32,.95,6);
      if(h>0){
        voval(...B,15+91*h,9+45*h,color,2,1-h,-.34);
        vparticles(...B,h,color,23,91,branch*11,'spark');
      }
    }finally{g.restore();}
  }
  function preview(canvas,name,f,rank=0){
    if(typeof FlameDomain!=='undefined'&&FlameDomain.has(name))return FlameDomain.preview(canvas,name,f,rank);
    const cue=lookup(name),prior=g;
    if(!cue)return;
    g=canvas.getContext('2d');g.save();
    try{
      g.setTransform(canvas.width/480,0,0,canvas.height/235,0,0);
      background(cue,f,true);
      const [dx,dy]=pose(cue,f),frame=f<.08||f>.88?0:f<.46?5:4;
      const im=Flame.frames[frame],recoil=1-clamp(abs(f-.66)/.105);
      if(im?.complete&&im.naturalWidth)g.drawImage(im,44+dx,82+dy,160,160);
      else vcore(...D,20,cue.color);
      at([352+recoil*9,66-recoil*6],recoil*.36,1,()=>{
        vglow(0,0,45,ice,.4);jewel([0,0],22,ice);
        voval(0,0,30,9,gold,1.5,.85,-.4);
      });
      paint(cue,f,false,rank);
    }finally{g.restore();g=prior;}
  }
  const previous=drawFX;
  drawFX=function(f,t){
    const c=lookup(fx?.move);
    if(!c||fx.from!=='player')return previous(f,t);
    const rank=c.berserk?Wrath.current()?.skills[c.branch]?.rank:0;
    paint(c,clamp(f),quiet(),rank);
  };
  const baseStrike=strike;
  strike=function(from,m,done){
    if(!quiet()||!lookup(m[0]))return baseStrike(from,m,done);
    const spec=moveSpecs[m[0]],ms=spec[1];
    spec[1]=1100;
    try{return baseStrike(from,m,done);}finally{spec[1]=ms;}
  };
  let stop=()=>{};
  function mount(dialog,name,rank=0){
    stop();
    const cue=typeof FlameDomain!=='undefined'&&FlameDomain.has(name)?{ms:FlameDomain.duration(name)}:lookup(name);
    const get=s=>dialog.querySelector(s);
    const screen=get('.ft-film'),canvas=get('.ft-film canvas'),play=get('.ft-play'),seek=get('.ft-seek');
    const expand=get('.ft-expand'),time=get('.ft-time');
    let paused=quiet(),phase=paused?.59:0,last=performance.now(),active=true,request;
    const render=()=>{
      const f=Math.min(phase,1);
      preview(canvas,name,f,rank);seek.value=String(Math.round(f*1000));
      time.textContent=(f*cue.ms/1000).toFixed(1)+' / '+(cue.ms/1000).toFixed(1)+' s';
      play.textContent=paused?'Play':'Pause';
    };
    function tick(t){
      if(!active||!dialog.open)return;
      if(!paused){
        phase+=clamp((t-last)/100)*100/cue.ms;
        if(phase>1+480/cue.ms)phase=0;
        render();
      }
      last=t;
      request=requestAnimationFrame(tick);
    }
    const setWide=wide=>{
      screen.classList.toggle('ft-wide',wide);
      expand.textContent=wide?'Shrink':'Expand';
      dialog.classList.toggle('ft-viewing',wide);
    };
    expand.onclick=()=>setWide(!screen.classList.contains('ft-wide'));
    play.onclick=()=>{paused=!paused;if(phase>=1)phase=0;last=performance.now();render();};
    get('.ft-replay').onclick=()=>{paused=false;phase=0;last=performance.now();render();};
    seek.oninput=()=>{paused=true;phase=Number(seek.value)/1000;render();};
    stop=()=>{
      active=false;
      if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(request);
      setWide(false);
    };
    render();request=requestAnimationFrame(tick);
  }
  return {cues,berserk,lookup,preview,pose,paint,background,mount,stop:()=>stop(),still:name=>!!lookup(name)&&quiet()};
})();
