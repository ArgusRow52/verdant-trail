/* Verdant Trail v1.4 — Darkness & Nightmare. All poses are functions of
   cast time, so replaying or scrubbing a preview gives the same animation. */
var drawEclipse14 = (() => {
  const { sin, cos, PI, atan2, hypot, abs, sqrt } = Math;
  const tau = PI * 2, black = '#0d081b', light = '#fff6e6', gold = '#ffcf85';
  const mix = vlerp, hash = vhash;
  const gate = (f, a, b, c, d) => smooth(a,b,f) * (1-smooth(c,d,f));
  const polar = (x,y,r,theta) => [x+r*cos(theta), y+r*sin(theta)];

  // Local coordinate frames for articulated and mirrored shapes.
  function pose(x,y,angle,sx,sy,alpha,paint) {
    if (alpha <= .001 || abs(sx*sy) < .0001) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x,y);
    g.rotate(angle);
    g.scale(sx,sy);
    paint();
    g.restore();
  }
  function facet(x1,y1,x2,y2,...colors) {
    const grad = g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((color,i) => grad.addColorStop(i/(colors.length-1), color));
    return grad;
  }
  // Each edge has 0, 1 or 2 control points followed by its endpoint.
  function form(nodes,fill,edge,width=1) {
    g.beginPath();
    g.moveTo(...nodes[0]);
    for (let i=1; i<nodes.length; i++) {
      const pt = nodes[i];
      if (pt.length === 2) g.lineTo(...pt);
      else if (pt.length === 4) g.quadraticCurveTo(...pt);
      else g.bezierCurveTo(...pt);
    }
    g.closePath();
    if (fill) { g.fillStyle=fill; g.fill(); }
    if (edge) { g.lineWidth=width; g.lineJoin='round'; g.strokeStyle=edge; g.stroke(); }
  }
  function arc(x,y,r,from,to,color,w=1,a=1) {
    if (r <= 0 || a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.beginPath(); g.arc(x,y,r,from,to);
    g.strokeStyle=color; g.lineWidth=w; g.stroke();
    g.restore();
  }
  function samples(path,from,to,n=20) {
    return Array.from({length:n+1},(_,i)=>path(mix(from,to,i/n)));
  }
  // Tapered ribbon with a dark underside and a fine hot edge.
  function ribbon(pts,width,color,alpha=1) {
    if (alpha <= .001) return;
    const top=[], bottom=[];
    for (let i=0;i<pts.length;i++) {
      const [x,y] = pts[i], a=pts[Math.max(0,i-1)], b=pts[Math.min(i+1,pts.length-1)];
      const u=i/(pts.length-1), dx=b[0]-a[0], dy=b[1]-a[1];
      const t=width*sqrt(u)/(hypot(dx,dy)||1);
      top.push([x-dy*t,y+dx*t]);
      bottom.push([x+dy*t,y-dx*t]);
    }
    g.save(); g.globalAlpha *= alpha;
    form(top.concat(bottom.reverse()),black);
    vline(top,color,2.8,.30); vline(top,color,1);
    vline(bottom,color,.75,.65);
    g.restore();
  }
  function gem(x,y,r,color,angle=0,a=1) {
    pose(x,y,angle,r,r,a,()=>{
      form([[0,-1],[.58,0],[0,1],[-.58,0]],color,light,.11);
      form([[0,-1],[0,.05],[-.52,0]],light);
      form([[0,.05],[.52,0],[0,.93]],'#340938a0');
    });
  }
  function fire(x,y,r,t,color,angle=0,a=1) {
    const bend=sin(t)*.52;
    pose(x,y,angle,r,r,a,()=>{
      vglow(0,0,2.4,color,.44);
      form([[-.78,.06],[-.83,-.65,.45,-.97,bend-.44,-2.25],
        [bend+.72,-1.27,.38,-.85,.36,-.55],[.68,-.64,.79,-1.04],
        [1.19,.28,.4,.85,0,.8],[-.64,.78,-.78,.06]],
        facet(0,-2,0,.9,black,'#2a0d38',color),color,.1);
      form([[-.44,.22],[-.42,-.27,.2,-.31,bend*.52,-1.20],[.92,.30,.17,.69,0,.64],[-.36,.64,-.44,.22]],light);
    });
  }
  function witness(x,y,r,open,color,angle=0,a=1) {
    pose(x,y,angle,r,r*open,a,()=>{
      form([[-1,0],[0,-.96,1,0],[.08,1,-1,0]],black,color,.05);
      form([[-.85,0],[0,-.72,.85,0],[0,.7,-.85,0]],facet(-.9,0,.9,0,color,light,color));
      vdisk(0,0,.35,.35,black);
      voval(0,0,.27,.27,color,.055);
      gem(0,0,.21,gold);
      vdisk(.16,-.17,.075,.075,light);
      for (let j=-1;j<=1;j++) vline([[j*.36,-.39],[j*.57,-.63+.07*abs(j)]],color,.045);
    });
  }
  // Pull glints towards the caster, then contract the broken halo on release.
  function gather({ax,ay,f,t,color,index,night}) {
    const a=gate(f,0,.12,.25,.44), swell=smooth(.02,.29,f);
    if (!a) return;
    const x=ax, y=ay+5, r=14+23*swell, spin=t*.0017+index;
    vglow(x,y,1.45*r,color,.24*a);
    voval(x,y+24,r*1.19,r*.26,color,.95,a);
    for(let k=0;k<6;k++) {
      const th=spin+tau*k/6;
      arc(x,y,r,th,th+.71,color,k%2?1:2,a*.74);
      gem(...polar(x,y,r,th),3.5,k%2?color:gold,th+PI*.5,a);
    }
    for(let i=0;i<20;i++) {
      const u=(f*3+hash(i))%1, theta=i*2.4+spin+u, d=64-49*u;
      const px=x+d*cos(theta), py=y+.67*d*sin(theta);
      vline([[px,py],polar(px,py,7,theta+.4)],i%3?color:light,1.35,a*sin(PI*u));
    }
    if (night) witness(x,y,r*.51,swell,color,0,a);
  }
  // Decelerating impact debris and ballistic, gravity-curved sparks.
  function shatter({f,bx,by,color,index,night},accent) {
    const h=clamp((f-.625)/.375);
    if (!h || h===1) return;
    const a=1-h, power=index===9?1.42:1, flash=gate(h,0,.055,.09,.46);
    const radius=(1-a**3)*70*power;
    vglow(bx,by,61*power,color,.58*flash);
    voval(bx,by,radius,radius*.42,accent,2.4*a,a*.78,night?.22:-.22);
    vstar(bx,by,18*power*flash,light,index*.53,flash,index%2?4:6);
    for(let i=0;i<32;i++) {
      const seed=index*98+i, theta=hash(seed)*tau, v=.43+hash(seed+47);
      const x=bx+cos(theta)*radius*v, y=by+sin(theta)*radius*v*.84+(h*h*57-h*26);
      const c=i%3?color:accent;
      if(i%4===0) gem(x,y,4.6*a,c,theta+h*5,a);
      else {
        vline([[x,y],polar(x,y,-11*a*v,theta)],c,1.6*a,a);
        vdisk(x,y,1.25*a,1.25*a,light,a);
      }
    }
  }

  // A few embers follow the leading edge of the cast, then fall behind.
  // Late wisps of life travel back along the same arc for draining skills.
  function embers({f,color,track,index,night}) {
    const returns=night ? (index===3 || index===4) : (index===2 || index===8);
    const reverse=returns && f>.65;
    const active=reverse?gate(f,.65,.72,.93,1):gate(f,.18,.33,.49,.65);
    if (!active) return;
    const u=reverse?(f-.65)/.35:(f-.20)/.45;
    const tint=reverse?'#86ffda':color;
    for (let i=0;i<24;i++) {
      const seed=i+index*81, q=1.4*u-hash(seed)*.44;
      if (q<=0 || q>=1) continue;
      const brightness=sin(q*PI)*active;
      const [x,y]=track(reverse?1-q:q,hash(seed+36)*91-34+14*sin(7*q+i));
      const r=(.6+hash(seed+67)*1.5)*brightness;
      if (i%3===0) {
        vglow(x,y,r*7,tint,.45*brightness);
        vstar(x,y,r*2.2,light,PI*q,brightness);
      } else vdisk(x,y,r,r,tint,brightness);
    }
  }

  const darkness = [
    function emberFang({f,t,color,track,bx,by}) {
      const ember='#ff9855', q=smooth(.17,.57,f), a=gate(f,.13,.27,.66,.82);
      const bite=1-smooth(.49,.64,f)+smooth(.68,.83,f)*.4;
      for (const s of [-1,1]) {
        const path=u=>{
          const [x,y]=track(u,-12*s);
          return [x,y+s*u*(7+20*bite)];
        };
        ribbon(samples(path,Math.max(0,q-.52),q),5,ember,a*(1-smooth(.5,.72,f)));
        const [x,y]=path(q);
        pose(x,y,-.25,.42+.58*q,s*(.42+.58*q),a,()=>{
          for(let j=0;j<8;j++) fire((j-3.5)*9,9-abs(j-3.5),5+hash(j)*5,t*.013+j,ember,PI+.19*sin(j),.82);
          form([[-43,-6],[-24,7,21,6,43,-6],[28,20,-28,21,-43,-6]],black,color,1.4);
          for(let j=-3;j<=3;j++) {
            const xx=j*10, yy=4-j*j*.85, length=abs(j)===2?22:11;
            form([[xx-4,yy],[xx-5,yy-length*.7,xx+2,yy-length],[xx+2,yy-6,xx+5,yy]],
              facet(xx,yy-length,xx,yy,light,ember,'#ad354e'),light,.72);
          }
        });
      }
      if(f>.60) vflames(bx,by+19,t,ember,gate(f,.6,.68,.77,.97),20,45);
    },

    function duskCrescent({f,t,color,track,dir}) {
      for(let i=2;i>=0;i--) {
        const q=smooth(.22,.77,f-.025*i), a=gate(f-i*.025,.13,.26,.66,.85)*(1-i*.29);
        const path=u=>track(u*1.19,30-i*24);
        const [x,y]=path(q), r=16+22*q-i*3;
        ribbon(samples(path,Math.max(0,q-.36),q),4,color,a*.74);
        pose(x,y,dir*(q*2.1-1.26-i*.32),r*dir,r,a,()=>{
          vglow(0,0,1.8,color,.32);
          form([[-.44,-1],[1.15,-.58,1.15,.58,-.44,1],[.22,.36,.22,-.36,-.44,-1]],
            facet(0,0,.75,0,black,'#5e2aab',color,light),light,.038);
          arc(-.43,0,1.13,-1.18,1.18,color,.05);
          for(let j=0;j<5;j++) vstar(...polar(-.43,0,1.11,j*.49-.98),.10,color,t*.005);
        });
      }
    },

    function shadeTether({f,t,color,track,bx,by}) {
      const q=smooth(.17,.54,f), snap=smooth(.48,.64,f), a=gate(f,.13,.28,.68,.86);
      for(let s=-1;s<=1;s++) {
        const path=u=>{
          const [x,y]=track(u,(s*57+9*sin(t*.007+u*8))*(1-.91*snap));
          return [x,y+u*s*(31-27*snap)];
        };
        const pts=samples(path,0,q);
        vline(pts,black,4,a); vline(pts,color,1,a);
        for(let i=1;i<pts.length;i++) {
          const [x,y]=pts[i], [x0,y0]=pts[i-1], r=hypot(x-x0,y-y0)*.72;
          const angle=atan2(y-y0,x-x0);
          voval((x+x0)/2,(y+y0)/2,r,i%2?3.8:1,black,3.3,a,angle);
          voval((x+x0)/2,(y+y0)/2,r,i%2?3.8:1,i%4?color:light,1.22,a,angle);
        }
        gem(...path(q),9,color,t*.006,a);
        voval(bx,by,54-20*snap,9,color,1.45,a*q,s*.93+t*.001);
      }
    },

    function blackLantern({f,t,color,track,bx,by}) {
      const q=smooth(.14,.61,f), a=gate(f,.1,.28,.61,.72), [x,y]=track(q,42);
      for (const s of [-1,1]) {
        ribbon(samples(u=>track(u,42+s*11*sin(11*u)),Math.max(0,q-.5),q),3,color,a*.9);
      }
      pose(x,y,sin(t*.007)*.24,.7+q*.42,.7+q*.42,a,()=>{
        vglow(0,0,63,color,.52);
        voval(0,-29,5,7,gold,1.8);
        form([[-22,-15],[0,-30],[22,-15],[13,20],[-13,20]],black,gold,1.4);
        form([[-16,-12],[16,-12],[10,15],[-10,15]],facet(-14,0,14,0,'#381767',color,'#381767'));
        fire(0,5,10,t*.008,color);
        for(const s of [-1,1]) vline([[s*8,-13],[s*5,16]],black,1.8);
        for(let j=-1;j<=1;j++) gem(j*9,26+5*cos(j),4,gold);
        vline([[-23,-15],[23,-15]],gold,2);
      });
      const h=smooth(.55,1,f);
      for(let i=0;i<7;i++) {
        const th=i*tau/7+h*2.8;
        fire(bx+cos(th)*h*70,by+sin(th)*h*48-h*h*26,10-4*h,t*.01+i,color,th+.9,gate(f,.56,.68,.79,.99));
      }
    },

    function soulRend({f,t,color,track}) {
      const mint='#75ffe8', q=smooth(.11,.47,f);
      ribbon(samples(u=>track(u,17),Math.max(0,q-.5),q),6,mint,gate(f,.1,.26,.37,.55));
      for(let i=-1;i<=1;i++) {
        const a=gate(f-i*.04,.28,.48,.65,.84);
        const [x,y]=track(1);
        pose(x+17*i,y+i*6,-.81+i*.25,1,a,a,()=>{
          const r=56*a;
          vglow(0,0,r,color,.38);
          form([[-r,0],[-.1*r,-26,r,0],[0,24,-r,0]],black,color,2);
          vbeam([[-r,0],[-16,8],[9,9],[r,0]],mint,1.1);
          witness(0,0,11,.83,color);
          vstar(r,0,7,light,t*.003);
        });
        const h=smooth(.58,.96,f-.023*i), path=u=>track(1-u,43+i*21);
        const alpha=gate(f,.57,.69,.89,1);
        ribbon(samples(path,Math.max(0,h-.3),h),4,mint,alpha);
        fire(...path(h),5,t*.01,mint,1.1,alpha);
      }
    },

    function ravenSwarm({f,t,color,track,dir}) {
      for(let j=0;j<13;j++){
        const phase=f-(j-6)*.017, q=smooth(.17,.84,phase), a=gate(phase,.10,.26,.71,.88);
        const path=u=>track(1.22*u,(hash(j+6)-.45)*128+14*sin(j+8*u));
        const [x,y]=path(q), flap=sin(t*.017+j*4.3), r=.5+hash(200+j)*.74;
        if (j%3===0) ribbon(samples(path,Math.max(0,q-.27),q),3,color,a*.67);
        pose(x,y,-.24*dir,dir*r,r,a,()=>{
          const wing=23*flap;
          form([[-5,0],[-16,-wing*.71,-22,-wing],[-15,-wing*.8],[2,-wing*.7,4,0]],'#331455',color,.7);
          form([[-19,5],[-12,0],[-21,-3],[2,-4],[7,-9,12,-3],[17,-1],[11,0],[3,6,-5,2]],
            black,color,.92);
          form([[-4,1],[-15,-wing*.48,-9,-wing-4],[-5,-wing+4],[-3,-wing-6],[1,-wing+6],[4,-wing+1],[4,-wing*.4,4,1]],
            black,color,.86);
          vdisk(8,-3.3,1.25,1.25,light);
        });
      }
    },

    function nullEclipse({f,t,color,track,bx,by}) {
      const q=smooth(.11,.5,f), a=gate(f,.09,.27,.65,.88), h=smooth(.59,.84,f);
      const [x,y]=track(q,29), r=12+q*25-h*32;
      const drift=1-smooth(.28,.61,f);
      pose(x,y,0,1,1,a,()=>{
        vglow(0,0,r*2.6,color,.54);
        for(let i=0;i<50;i++) {
          const th=t*.00064+i*tau/50;
          vline([polar(0,0,r,th),polar(0,0,r*(1.18+.64*hash(i)),th)],i%4?color:light,i%5?.9:1.6);
        }
        vdisk(0,0,r,r,light);
        vdisk(-r*drift*1.45,-r*drift*.25,r*.96,r*.96,black);
        voval(0,0,r*1.16,r*1.16,color,1.35);
        for(let i=0;i<4;i++) arc(0,0,r*1.34,t*.002+i*PI/2,t*.002+i*PI/2+1.1,light,.8);
        vstar(r*.71,-r*.71,15,light,t*.001,1-drift);
      });
      vbeam([[bx-125*h,by],[bx+125*h,by]],color,2,gate(f,.58,.66,.71,.9));
    },

    function umbralScythe({f,t,color,track,dir}) {
      const q=smooth(.23,.725,f), [x,y]=track(q*1.10,18);
      const alpha=gate(f,.08,.26,.69,.86), angle=dir*(q*3.7-2.2);
      for(let j=3;j>=0;j--) {
        pose(x,y,angle-dir*j*.27,dir,1,alpha*(j?.31:1),()=>{
          vline([[-45,26],[20,-19]],black,6);
          vline([[-45,26],[20,-19]],gold,1.65);
          form([[8,-14],[53,-24,54,24,24,53],[36,19,31,6,12,0],[-5,-7]],
            facet(7,0,47,0,black,'#2a1356',color),light,1.15);
          vline([[11,-9],[25,-6],[34,2],[39,14]],color,1.4);
          gem(-45,26,6,color,.85);
          witness(14,-8,9,1,gold,.28);
        });
      }
      vcut(...track(1),72,color,-.79,clamp((f-.52)/.29),6);
    },

    function obsidianSpire({f,t,color,track,bx,by}) {
      const q=smooth(.11,.56,f), base=by+32, [xx,yy]=track(q,-7);
      const charge=gate(f,.11,.27,.49,.65);
      ribbon(samples(u=>{const [x,y]=track(u,-7);return [x,y+32];},Math.max(0,q-.57),q),5,color,charge);
      for (let i=0;i<9;i++) {
        const theta=t*.004+i*tau/9;
        gem(xx+cos(theta)*(23+q*29),yy+32+sin(theta)*11,5+3*sin(i+t*.008),color,theta,charge);
      }
      vfloor(xx,yy+32,24+q*44,color,gate(f,.11,.26,.77,.92));
      for(let j=-3;j<=3;j++) {
        const x=bx+j*15, delay=.04*(3-abs(j)), u=f-delay;
        const h=gate(u,.34,.53,.62,.80), r=89-abs(j)*15;
        pose(x,base,j*.13,1,h,h,()=>{
          form([[-14,0],[-9,-r*.67],[0,-r],[12,-r*.6],[15,0]],facet(0,-r,0,0,color,'#462279',black),color,1.2);
          form([[0,-r],[12,-r*.6],[15,0],[3,-16]],black,color,.6);
          form([[-9,-r*.67],[0,-r],[1,-r*.39]],'#ffe7ff8a');
          vstar(0,-r,6,light,t*.001);
        });
      }
      if(f>.6) vparticles(bx,base,clamp((f-.6)/.4),color,30,89,240,'shard');
    },

    function crownOfNight({f,t,color,track,bx,by}) {
      const q=smooth(.11,.5,f), [x,y]=track(q,30), a=gate(f,.08,.27,.74,.89);
      pose(x,y-23*q+4*sin(t*.005),-.27*(1-q),.62+q*.5,.62+q*.5,a,()=>{
        vglow(0,0,72,color,.44);
        for (let j=-2;j<=2;j++) fire(j*15,-6,11+3*cos(j+t*.009),t*.01+j,color,j*.26,.83);
        for(let j=0;j<7;j++) {
          const th=j*tau/7+t*.001;
          gem(cos(th)*53,sin(th)*26,5,gold,th+PI/2);
        }
        form([[-28,11],[-39,-14],[-20,-4],[-21,-22],[-9,-11],[0,-30],[9,-11],[21,-22],[20,-4],[39,-14],[28,11],[0,19,-28,11]],
          facet(0,-30,0,15,color,'#452765',black),gold,1.8);
        vline([[-28,6],[0,10],[28,6]],gold,1.6);
        witness(0,-3,12,.96,gold);
        gem(0,-28,6,color);
        voval(0,12,30,5,gold,1.2);
      });
      for(let i=-2;i<=2;i++) {
        const u=f-abs(i)*.037, h=smooth(.48,.65,u), px=bx+i*23;
        const alpha=gate(u,.44,.54,.67,.85);
        vbeam([[px,-10],[px,by-53+h*94]],i%2?gold:color,2.8,alpha);
        gem(px,by-53+h*94,10,gold,0,alpha);
      }
      vfloor(bx,by+39,75,color,gate(f,.3,.51,.79,.98));
    }
  ];

  const nightmare = [
    function dreamNeedle({f,t,color,track}) {
      for(let j=-1;j<=1;j++) {
        const u=f-abs(j)*.048, q=smooth(.21,.65,u), a=gate(u,.13,.31,.62,.77);
        const line=z=>track(z,j*47+9*sin(z*8));
        const [x,y]=line(q), [tx,ty]=line(q-.01);
        ribbon(samples(line,Math.max(0,q-.58),q),2.8,color,a);
        pose(x,y,atan2(y-ty,x-tx),1,1,a,()=>{
          vglow(0,0,29,color,.5);
          form([[-21,0],[-9,-4],[30,0],[-9,4]],facet(0,-4,0,4,gold,light,'#9e2a45'),gold,.75);
          voval(-19,0,7,3,gold,1.8);
          gem(-10,0,4,color);
          vstar(29,0,7,light,t*.005);
        });
      }
    },
    function hollowYawn({f,t,color,track,ax,ay}) {
      const q=smooth(.07,.39,f), a=gate(f,.06,.26,.61,.84), [x,y]=track(q*.38,22);
      pose(x,y,-.14,q,q,a,()=>{
        vglow(0,0,63,color,.65);
        form([[-25,-9],[-25,-44,25,-44,25,-9],[22,13,12,34,0,35],[-12,34,-22,13,-25,-9]],
          facet(-25,0,25,0,'#842543',light,'#ffcdae'),color,1.5);
        for(const s of [-1,1]) {
          arc(11*s,-12,7,.18,PI-.18,black,3);
          gem(14*s,0,3,color);
        }
        vdisk(0,13,8,4+11*sin(PI*f),black);
        voval(0,13,8,4+11*sin(PI*f),color,1.7);
      });
      for(let i=0;i<15;i++) {
        const h=smooth(.22,.67,f-i*.018), r=4+hash(i)*10;
        const [xx,yy]=track(.38+h*.66,(hash(i+9)-.5)*92);
        const alpha=sin(h*PI);
        vdisk(xx,yy,r,r,'#430525',.42*alpha);
        voval(xx,yy,r,r,color,1.1,alpha);
        arc(xx,yy,r*.78,3.52,4.9,light,1.25,alpha);
        if (i%3===0) witness(xx,yy,r*.72,1,gold,0,alpha);
      }
    },
    function phobiaBell({f,t,color,track,bx,by}) {
      const q=smooth(.14,.51,f), [x,y]=track(q,39), a=gate(f,.09,.29,.71,.91);
      const tilt=sin(t*.012)*.55;
      for(let j=0;j<4;j++) {
        const h=smooth(.27,.73,f-j*.061), [xx,yy]=track(h,10);
        voval(xx,yy,10+h*43,21+h*26,j%2?color:gold,2,(1-h)*.85,.25);
      }
      pose(x,y-16*q,tilt,1,1,a,()=>{
        vglow(0,0,61,color,.43);
        voval(0,-26,6,7,gold,2.7);
        form([[-29,18],[-14,7,-24,-18,0,-23],[24,-18,14,7,29,18]],
          facet(-23,0,23,0,black,'#990d39',color,'#701231',black),gold,1.4);
        vdisk(0,18,29,6,black); voval(0,18,29,6,gold,2);
        witness(0,-2,13,.9,gold);
        vline([[0,17],[-tilt*33,26]],gold,2.1);
        vdisk(-tilt*33,26,6,6,gold);
      });
      for(let i=0;i<3;i++) {
        const h=smooth(.56,.86,f-.06*i);
        voval(bx,by+23,85*h,18*h,gold,2.4,sin(PI*h));
      }
    },
    function crimsonThread({f,t,color,track,bx,by}) {
      const q=smooth(.13,.53,f), snap=smooth(.5,.64,f), a=gate(f,.11,.29,.66,.87);
      for(let j=-2;j<=2;j++) {
        const path=u=>track(u,(j*33+13*sin(t*.006+u*10))*(1-.83*snap));
        vbeam(samples(path,0,q),color,.93,a);
        const th=j*PI*.2+t*.00085;
        const r=(49-24*snap)*q;
        voval(bx,by,r,r*.55,color,1.6,a,th);
        gem(...polar(bx,by,r,th),5,gold,th,a*q);
        gem(...polar(bx,by,-r,th),5,gold,th,a*q);
      }
      const hand=gate(f,.38,.55,.76,.92);
      for(const s of [-1,1]) {
        const bow=u=>[bx+s*38*sin(PI*u),by-28*sin(tau*u)*sin(PI*u)];
        vbeam(samples(bow,0,smooth(.48,.68,f)),color,2.5,hand);
      }
      gem(bx,by,12,gold,0,hand);
    },
    function mawOfSleep({f,t,color,track}) {
      const q=smooth(.12,.41,f), bite=gate(f,.18,.43,.5,.64), a=gate(f,.1,.26,.69,.84);
      const [x,y]=track(q,20);
      pose(x,y,-.33,.4+.6*q,.4+.6*q,a,()=>{
        const r=12+43*bite;
        vglow(0,0,92,color,.44);
        vdisk(0,0,62,r,black);
        voval(0,0,62,r,color,2);
        for(let j=0;j<28;j++) {
          const th=tau*j/28, len=10+hash(j)*13;
          pose(60*cos(th),r*sin(th),th+PI/2,1,1,1,()=>{
            form([[-6,0],[-3,len*.7,3,len],[2,5,7,0]],facet(0,0,0,len,'#b42b50',light),gold,.65);
            vline([[0,0],[0,-5-7*sin(j+t*.007)]],color,1.2);
          });
        }
        witness(0,0,24,bite,color);
      });
    },
    function hauntParade({f,t,color,track,dir}) {
      for(let i=7;i>=0;i--) {
        const u=f-i*.035, q=smooth(.11,.67,u), a=gate(u,.08,.24,.62,.76);
        const path=z=>track(z*1.1,(i%2?32:-32)+19*sin(11*z+i));
        const [x,y]=path(q), r=.93+hash(i)*.5;
        ribbon(samples(path,Math.max(0,q-.32),q),7,color,a);
        pose(x,y,sin(t*.007+i)*.38,dir*r,r,a,()=>{
          fire(0,-3,12,t*.009+i,color,-.56);
          form([[-11,-4],[-12,-18],[-5,-9],[0,-14,5,-9],[12,-18],[11,-4],[10,9,0,13],[-10,9,-11,-4]],
            facet(-10,0,10,0,'#cd496c',light,'#ffe5bd'),black,.8);
          for(const s of [-1,1]) {
            vline([[s*8,-4],[s*4,0],[s*2,0]],black,2);
            vline([[s*8,2],[s*4,4]],color,1.6);
          }
          gem(0,-6,3,color);
        });
      }
    },
    function dreadMarionette({f,t,color,track}) {
      const q=smooth(.13,.54,f), [x,y]=track(q,21), a=gate(f,.08,.28,.71,.9);
      const pull=smooth(.48,.62,f)-smooth(.66,.89,f), sway=sin(t*.009)*.19;
      pose(x,y+7-11*pull,sway,1,1,a,()=>{
        for(const s of [-1,1]) {
          const hand=s*32, arm=-7-23*pull+s*sway*30;
          vline([[s*41,-37],[-s*41,-54]],black,7);
          vline([[s*41,-37],[-s*41,-54]],gold,2);
          vline([[s*36,-38],[hand,arm]],color,1.3);
          vline([[s*26,-52],[13*s,34]],color,1);
          const limbs=[[0,-6],[17*s,2],[hand,arm]], legs=[[0,12],[12*s,20],[13*s,34]];
          for(const pts of [limbs,legs]){
            vline(pts,color,7);vline(pts,black,5);
            for(const p of pts) vdisk(...p,2.5,2.5,gold);
          }
        }
        vline([[0,-11],[0,12]],black,10);
        vdisk(0,-16,13,13,black); voval(0,-16,13,13,gold,1.6);
        witness(0,-16,10,1,color);
        gem(0,3,6,color);
      });
    },
    function wakebreaker({f,t,color,track,bx,by}) {
      const q=smooth(.12,.56,f), [x,y]=track(q,19), a=gate(f,.08,.26,.61,.72);
      pose(x,y,0,.35+q*.65,.35+q*.65,a,()=>{
        vdisk(0,0,49,49,black,.89);
        voval(0,0,50,50,gold,1.75); voval(0,0,43,43,color,.86);
        for(let i=0;i<60;i++) {
          const th=i*tau/60;
          vline([polar(0,0,47,th),polar(0,0,i%5?44:37,th)],i%5?color:gold,i%5?.7:2);
        }
        for (const n of [1,2]) vbeam([[0,0],polar(0,0,18*n,t*.007*n)],color,2.4);
        gem(0,0,7,gold);
      });
      const h=smooth(.57,.97,f);
      for(let j=0;j<18;j++) {
        const th=tau*j/18, [px,py]=polar(bx,by,24+h*(41+hash(j)*78),th);
        pose(px,py,th+hash(j+4)*h*5,1,1,gate(f,.57,.64,.74,.95),()=>{
          form([[-24,0],[21,-7],[25,2],[19,8]],facet(-24,0,22,0,black,color,'#ffffffaa'),gold,.8);
          vline([[-24,0],[20,3]],light,1);
        });
      }
    },
    function endlessHall({f,t,color,track,ax,ay,bx,by,dir}) {
      const q=smooth(.17,.63,f), a=gate(f,.06,.3,.68,.91);
      const r=79;
      for(const s of [-1,1]) {
        for(const k of [.43,.7]) vline([[ax+s*k*r,ay+r],[bx,by]],color,1.3,a*.74);
        vline([[ax+s*.7*r,ay-r*.61],[bx,by]],gold,.7,a*.46);
      }
      for(let j=0;j<8;j++){
        const z=(j/8+f*.53)%1, [x,y]=track(1-z), height=r*z;
        pose(x,y,0,1,1,a*sin(PI*z),()=>{
          for(const s of [-1,1]){
            const dx=s*height*.7;
            vline([[dx,height],[dx,-height*.61],[dx*.7,-height*.8],[0,-height]],black,6*z);
            vline([[dx,height],[dx,-height*.61],[dx*.7,-height*.8],[0,-height]],j%2?gold:color,1.7*z);
            gem(dx,-height*.46,7*z,color);
            vline([[dx,height],[0,height]],color,1.2);
          }
          witness(0,-height*.69,height*.23,.9,color);
        });
      }
      const [xx,yy]=track(q);
      fire(xx,yy,17,t*.009,color,dir*.8,a);
    },
    function originCollapse({f,t,color,track,bx,by}) {
      const q=smooth(.30,.65,f), h=smooth(.45,.675,f), [x,y]=track(.4+.6*q,-7);
      const a=gate(f,.08,.28,.63,.76), radius=86-80*h;
      for(let j=0;j<28;j++){
        const th=tau*j/28+t*.001, r=radius*(.83+hash(j));
        const path=u=>polar(x,y,r*u,th+u*u*.8);
        vline(samples(path,.23,1,12),j%3?color:gold,1.25,a*.66);
        if(j%4===0) witness(...path(.85),14-11*h,1,color,.14*sin(j+t*.006),a);
      }
      vglow(x,y,radius,color,.38*a);
      voval(x,y,radius*.87,radius*.87,gold,1,a);
      witness(x,y,radius*.77,gate(f,.11,.34,.56,.65),color,0,a);
      for(let i=0;i<9;i++) {
        const u=smooth(.60,.86,f-i*.008);
        const th=tau*i/9+t*.00043;
        vbeam([polar(bx,by,u*17,th),polar(bx,by,u*(73+hash(i)*80),th)],i%3?color:gold,2.7,sin(PI*u));
      }
      voval(bx,by,126*h,12*h,color,1.4,gate(f,.54,.62,.69,.90));
    }
  ];

  return function drawEclipse14(s,f,t,ax,ay,bx,by) {
    const night=s.branch==='nightmare', index=s.index;
    const color=s.color || (night?'#ff657d':'#b695ff');
    const cast={f,t,ax,ay,bx,by,color,index,night,dir:bx>=ax?1:-1,
      track:(u,arch=0)=>[mix(ax,bx,u),mix(ay,by,u)-arch*sin(PI*u)]};
    gather(cast);
    embers(cast);
    (night?nightmare:darkness)[index](cast);
    shatter(cast,night||index===0 ? gold : '#dddcff');
  };
})();
