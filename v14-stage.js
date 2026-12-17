/* A shared 480 x 235 stage for live casts and inspectable skill previews. */
const NoxStage = (() => {
  const painters = {
    quasar:drawQuasar14, darkness:drawEclipse14, nightmare:drawEclipse14,
    illusion:drawMirage14, charms:drawMirage14
  };
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const still = name => NoxArts.byName.has(name) && (!cinematicVfx || !!motion?.matches);
  const fields = new Map();

  // The v1.3 drawing vocabulary uses one current context. Redirect it for
  // synchronous offscreen passes only, with no mutation of live battle state.
  function onCanvas(ctx,paint) {
    const prior = g;
    g = ctx;
    ctx.save();
    try { paint(); } finally { ctx.restore(); g = prior; }
  }
  function night(s,combat=false) {
    const key = s.branch+(combat?'-combat':'');
    if (fields.has(key)) return fields.get(key);
    const layer = document.createElement('canvas');
    layer.width = 960;
    layer.height = 470;
    onCanvas(layer.getContext('2d'), () => {
      g.scale(2,2);
      const sky = g.createLinearGradient(0,0,0,222);
      sky.addColorStop(0,'#050922');
      sky.addColorStop(.65,'#202043');
      sky.addColorStop(.76,'#383051');
      sky.addColorStop(1,'#0a0d24');
      g.fillStyle=sky;
      g.fillRect(0,0,480,235);
      vglow(260,166,175,s.color,.36);
      vglow(65,96,110,'#5b65da',.22);
      for (let i=0;i<250;i++) {
        const x=480*vhash(i), y=158*vhash(i+592);
        vdisk(x,y,.3+vhash(288+i)*.45,.54,'#fff9eb',.22+.65*vhash(i+55));
        if(i%14===0) vstar(x,y,2+vhash(i)*2,s.color,0,.7);
      }
      g.save();
      if(combat) g.translate(133,0);
      vglow(95,49,58,s.color,.26);
      vdisk(95,49,23,23,'#fff1de',.88);
      vdisk(101,44,23.6,23.6,'#101330');
      voval(95,49,28,28,s.color,.5,.42);
      g.restore();
      for (let i=0;i<30;i++) {
        const x=vhash(4+i)*480,y=50+vhash(511+i)*103;
        vdisk(x,y,32+vhash(i)*55,1+vhash(42+i)*2,s.color,.05);
      }
      for (let j=0;j<3;j++) {
        const color=['#252341','#151830','#0b0f25'][j];
        g.fillStyle=color;
        g.beginPath();g.moveTo(0,235);
        for(let x=0;x<=486;x+=3) {
          const y=108+j*33+Math.sin(x/48+j)*19+Math.sin(x/13+j*13)*6+vhash(x+j)*6;
          g.lineTo(x,y);
          if (j && x%6===0) {
            const h=6+vhash(x+j*21)*19;
            for(let k=0;k<3;k++){
              g.lineTo(x-4+k,y-k*h*.23);
              g.lineTo(x,y-h*(.57+k*.23));
              g.lineTo(x+4-k,y-k*h*.23);
            }
          }
        }
        g.lineTo(490,235);g.fill();
      }
      for(const [x,y,r] of [[352,112,73],[124,211,98]]) {
        vdisk(x,y+7,r,16,'#070922');
        vdisk(x,y,r,15,'#252447');
        voval(x,y,r,15,s.color,1,.54);
        voval(x,y,r*.88,12,s.color,.65,.42);
        for(let i=0;i<32;i++){
          const th=i*Math.PI/16;
          vdisk(x+Math.cos(th)*r*.93,y+Math.sin(th)*13.5,1,.55,s.color,.75);
        }
      }
    });
    fields.set(key,layer);
    return layer;
  }
  function backdrop(name,f) {
    const s=NoxArts.byName.get(name);
    if(!s || still(name)) return;
    g.save();
    g.globalAlpha=smooth(0,.19,f)*(1-smooth(.77,1,f));
    g.drawImage(night(s,true),0,0,480,235);
    const [x,y]=motionOffset(s.motion,f,'back');
    vglow(124+x,159+y,80,s.color,.4);
    vglow(352,68,66,s.color,.20);
    g.restore();
  }
  function cast(s,f,player=true,quiet=false) {
    if(f<=0 || f>=1) return;
    const a=player?[132,151]:[352,68], b=player?[352,68]:[132,151];
    g.save();
    g.beginPath();g.rect(0,0,480,235);g.clip();
    g.globalAlpha *= smooth(0,.06,f)*(1-smooth(.91,1,f));
    if(quiet) {
      voval(...a,32,8,s.color,2,.7);
      voval(...b,34,34,s.color,2,.85);
      vstar(...b,12,s.color,0,.8);
    } else {
      painters[s.branch](s,f,f*s.ms,...a,...b);
    }
    g.restore();
  }
  function preview(canvas,s,f,{berserk=false,signature=false,stage=0}={}) {
    onCanvas(canvas.getContext('2d'),()=>{
      g.setTransform(canvas.width/480,0,0,canvas.height/235,0,0);
      if(signature || (berserk && s.skill===3)){
        NoxDomain.preview(g,f,berserk,stage);
        return;
      }
      if(berserk){
        g.fillStyle='#0a0715';
        g.fillRect(0,0,480,235);
        WrathFX.aura(250+f*moveSpecs[Wrath.skills[s.skill].name][1]);
        s={...s,color:'#ff4366'};
      }else g.drawImage(night(s),0,0,480,235);
      const glow=1-Math.min(1,Math.abs(f-.64)*10);
      const y=151+3*Math.sin(f*TAU13);
      vglow(132,y,52,s.color,.42);
      vsigil(132,y,30,s.color,f*1500,.85,8);
      vdisk(132,y,18,18,'#070b1d',.92);
      vstar(132,y,17,s.color,-f*1.57,1);
      vstar(132,y,8,'#fffaec',0,1);
      // Faceted practice target. Its recoil peaks at the same instant as damage.
      g.save();
      g.translate(352+glow*6,68+Math.cos(f*TAU13)*3);
      g.rotate(glow*.24);
      vglow(0,0,42,s.color,.32+glow*.4);
      const points=[[0,-25],[15,-4],[0,25],[-15,-4],[0,-25]];
      for(let i=0;i<4;i++){
        g.beginPath();g.moveTo(...points[i]);g.lineTo(...points[i+1]);g.lineTo(-3,3);
        g.fillStyle=['#646ba3','#1e2652','#404a86','#adcbff'][i];g.fill();
      }
      vline(points,'#d0deff',1);
      voval(0,0,25,6,s.color,1,.85,-.4);
      g.restore();
      if(berserk) WrathFX.cast(s.skill,f);
      else cast(s,f);
    });
  }
  return {backdrop,cast,preview,still};
})();

const drawBeforeArts14 = drawFX;
drawFX = function(f,t) {
  const s=NoxArts.byName.get(fx?.move);
  if(!s) return drawBeforeArts14(f,t);
  NoxStage.cast(s,clamp(f),fx.from==='player',NoxStage.still(s.name));
};
