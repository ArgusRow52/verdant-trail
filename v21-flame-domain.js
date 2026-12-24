/* Domain Expansion • Primordial Flame. The renderer takes normalized battle
   time. Drawing a frame never spends a turn, Pride, health, or PP. */
const FlameDomain=(()=>{
  const zen='Zenith Inferno',crown='Crownfall',hit=.64;
  const {sin,cos,PI,abs,sqrt}=Math,tau=2*PI;
  const dark='#0c0718',white='#fffad9',gold='#ffc759',lava='#ff531c',ruby='#ff214e',violet='#a761ff';
  const has=name=>name===zen||name===crown;
  const duration=name=>name===zen?5800:5120;
  const lin=(a,b,t)=>a+(b-a)*t,win=(a,b,c,d,f)=>smooth(a,b,f)*(1-smooth(c,d,f));
  const pol=(x,y,r,a,k=1)=>[x+cos(a)*r,y+sin(a)*r*k];
  const cache=new Map();
  function scope(fn){
    g.save();try{fn();}finally{g.restore();}
  }
  function place(x,y,r,s,fn){
    if(s<=.0001)return;
    scope(()=>{g.translate(x,y);g.rotate(r);g.scale(s,s);fn();});
  }
  function poly(points,fill,stroke,w=1){
    g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
    g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function gradient(y,h,colors){
    const grad=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
  }
  function veil(c,alpha){
    if(alpha<=0)return;
    scope(()=>{g.globalAlpha*=clamp(alpha);rect(-120,-100,720,435,c);});
  }
  function gem(x,y,size,c,r=0){
    place(x,y,r,size/10,()=>{
      poly([[0,-16],[10,0],[0,16],[-10,0]],c,white,.75);
      poly([[0,-16],[1,1],[0,16],[10,0]],'#2e1129bb');
      poly([[-9,0],[0,-15],[-2,-1]],white);
    });
  }
  function backdrop(red){
    if(cache.has(red))return cache.get(red);
    const surface=document.createElement('canvas');surface.width=1152;surface.height=600;
    const previous=g;g=surface.getContext('2d');
    try{
      g.scale(2,2);g.translate(48,32);
      rect(-48,-32,576,300,gradient(-32,228,red?
        ['#050314','#370e41','#b91649','#ff7951']:['#190d35','#a63739','#ff932b','#ffec97']));
      for(let i=0;i<230;i++)vstar(vhash(i)*560-40,vhash(324+i)*157-24,vhash(i+99)*1.5,white,i,.58);
      if(red){
        for(let j=-1;j<=1;j++)for(let i=-5;i<=5;i++){
          const x=240+i*58+j*18,y=92+j*29+35*vhash(i+24*j);
          rect(x-14,y,28,164,'#251330');
          poly([[x-16,y],[x,y-38],[x+16,y]],'#251330');
          for(let k=0;k<6;k++)rect(x-10+8*(k%3),y+6+12*(k>>1),2,6,'#fa535c');
        }
        // Receding lancet windows, ribs and broken stone piers.
        for(let side of [-1,1])for(let j=0;j<4;j++)place(283+side*(84+j*67),169,0,1+j*.17,()=>{
          g.scale(side,1);
          poly([[-5,4],[-5,-89],[-21,-127],[-57,-155],[-57,-169],[-13,-143],[9,-92],[9,4]],'#170c28','#9e3b62');
          vline([[-2,4],[-2,-88],[-18,-129],[-55,-158]],gold,.7);
          for(let k=0;k<3;k++)rect(-11,-k*43-3,23,5,'#6a2945');
          poly([[11,-117],[40,-105],[40,-21],[26,-36],[11,-18]],'#780e38',gold,.6);
          gem(25,-74,7,ruby);
        });
        rect(-48,166,576,107,gradient(166,105,['#a62549','#351333','#0c0616']));
        for(let i=-13;i<=13;i++)vline([[283+i*11,166],[283+i*59,275]],'#f55b57',.65,.54);
        for(let i=0;i<9;i++)rect(-48,166+i*i*1.43,576,1,'#190921');
        for(let i=0;i<5;i++){
          rect(183+i*9,179-i*4,200-i*18,5,'#240c26');rect(183+i*9,179-i*4,200-i*18,.8,gold);
        }
      }else{
        for(let i=0;i<52;i++)vdisk(vhash(i+3)*575-48,67+62*vhash(i+65),20+vhash(i)*67,1+4*vhash(5*i),white,.12);
        for(let j=0;j<3;j++){
          const pts=[[-48,270]];
          for(let x=-48;x<=533;x+=7){
            const y=99+j*24+sin(x*.029+j)*17+vhash(x+41*j)*16;
            pts.push([x,y]);
          }
          poly([...pts,[535,275]],['#ad4243','#6b1e39','#34142e'][j]);
        }
        rect(-48,167,576,104,gradient(167,104,['#ffdd69','#fc5c11','#c52820','#260c21']));
        for(let i=0;i<260;i++)rect(vhash(i)*576-48,167+vhash(i+900)*100,4+vhash(i*14)*51,.4+vhash(i+2)*2,i%2?'#ffe58799':'#5e0e2099');
        for(const x of [11,42,92,155,193,409,453,500]){
          const y=117+vhash(x)*73,w=18+vhash(x+2)*21;
          poly([[x-w,y+73],[x-w*.5,y],[x+6,y-9],[x+w*.5,y+4],[x+w,y+73]],dark,'#fc6631',1);
          vline([[x+5,y-5],[x-4,y+19],[x+5,y+22],[x-4,y+55]],lava,1.3);
        }
        for(let i=0;i<12;i++){
          const x=217+i*14,y=157+abs(i-6)*1.4;
          poly([[x,y],[x+7,y-4],[x+15,y],[x+18,201],[x-5,201]],'#40152a',lava);
        }
      }
    }finally{g=previous;}
    cache.set(red,surface);return surface;
  }
  function dragon(front,x,y,size,frame,c){
    const im=(front?Flame.front:Flame.frames)[frame];
    vglow(x,y,size*.62,c,.4);
    if(im?.complete&&im.naturalWidth)scope(()=>{
      g.shadowColor=c;g.shadowBlur=9;g.drawImage(im,x-size/2,y-size/2,size,size);
    });
  }
  function victim(x,y,f,target,red){
    const impact=smooth(hit,.682,f)*(1-smooth(.71,.935,f));
    const color=red?ruby:gold;
    voval(x,161,49,8,color,1.5);voval(x,161,38,6,white,.8);
    place(x+18*impact,y-18*impact,.24*impact,1,()=>{
      if(target)sprite(target,'front',-40,-39,80);
      else{
        vglow(0,0,33,'#77dfff',.7);gem(0,0,16,'#70eaff',.04*sin(f*23));
        voval(0,0,24,7,white,1,.8,-.47);
      }
      vglow(0,0,39,color,impact);
    });
  }
  function runes(x,y,r,theta,c,n=24,ratio=1){
    voval(x,y,r,r*ratio,c,1);voval(x,y,r*.905,r*.905*ratio,c,.6,.88);
    for(let i=0;i<n;i++){
      const a=theta+i*tau/n;
      vline([pol(x,y,r*.91,a,ratio),pol(x,y,r*(i%3?1:1.1),a,ratio)],c,i%3?.8:2);
      if(i%3===0)vstar(...pol(x,y,r,a,ratio),4,white,a);
    }
  }
  function solar(x,y,r,t,red){
    if(r<1)return;
    const c=red?ruby:gold;
    vglow(x,y,r*2.6,c,.52);
    for(let i=0;i<46;i++){
      const a=i*tau/46+t*.21,rr=r*(1.08+.17*sin(t*2+i*11)**2);
      poly([pol(x,y,r*.97,a-.064),pol(x,y,rr,a+.033),pol(x,y,r*.97,a+.06)],i%2?c:white);
    }
    vdisk(x,y,r,r,red?'#110619':gold);
    vdisk(x,y,r*.91,r*.91,red?'#1b0822':white);
    voval(x,y,r,r,white,1.3);
    runes(x,y,r*1.35,-t*.33,c,36);
    runes(x,y,r*1.55,t*.25,c,18);
  }
  function crest(x,y,s,t,rank){
    place(x,y,.045*sin(t*2),s,()=>{
      const metallic=gradient(-68,89,['#ffef9a','#fdb733','#802529','#f88429','#ffefa3']);
      const outline=[[-72,-42],[-42,-15],[-36,-53],[-15,-24],[0,-73],[15,-24],[36,-53],[42,-15],[72,-42],[54,12],[0,23],[-54,12]];
      poly(outline,metallic,white,1.3);
      poly([[-62,-26],[-35,-2],[-32,-32],[-12,-10],[0,-47],[12,-10],[32,-32],[35,-2],[62,-26],[49,8],[0,17],[-49,8]],'#501137',gold);
      for(let i=-2;i<=2;i++){
        gem(22*i,4-abs(i)*2,i===0?12:6,abs(i)<=rank?ruby:violet);
        const [dx,dy]=outline[4+i*2];
        vstar(dx,dy,5+sin(t+i)*2,white,t*.3);
      }
      vbeam([[-54,13],[0,24],[54,13]],gold,1.5);
    });
  }
  function invocation(f,red,rank){
    const k=smooth(0,.22,f),t=f*22,c=red?ruby:gold;
    rect(0,0,480,235,gradient(0,235,red?['#070317','#4f092e','#100623']:['#110824','#a82c16','#240920']));
    if(red){
      runes(240,114,98+26*k,t*.4,ruby,36);
      for(const d of [-1,1])for(let j=0;j<14;j++){
        const x=240+d*(44+18*j),y=168-j*8+sin(j*.5+t)*9;
        voval(x,y,11,j%2?4:8,gold,2,.85,-d*.4);
      }
      crest(240,56+9*k,.68,t,rank);
    }else solar(240,116,71+25*k,t,false);
    dragon(true,240,172+31*k,253+92*k,k>.68?4:5,c);
    for(let i=0;i<86;i++){
      const a=i*2.4,r=25+244*((i*.317+1-k*.74)%1);
      vline([pol(240,119,r,a,.7),pol(240,119,r+13,a,.7)],i%2?c:white,.8,.6);
    }
    const bars=36*(1-smooth(0,.14,f));
    rect(0,0,480,bars,dark);rect(0,235-bars,480,bars,dark);
  }


  function inferno(f,t){
    const focus=smooth(.27,.55,f),strike=smooth(.53,hit,f),cool=smooth(.645,.85,f);
    const x=302,y=104-focus*46,r=24+13*focus-22*strike;
    const light=win(.19,.31,.636,.82,f);
    scope(()=>{
      g.globalAlpha*=light;
      solar(x,y,r,t,false);
      for(let i=0;i<7;i++){
        const a=PI*(1.08+i*.14)+.12*sin(t);
        const end=pol(x,y,99-24*focus,a);
        gem(...end,6,gold,a);vline([end,pol(x,y,r,a)],white,1,.7);
      }
      // Helical streams converge from both lava banks before the lens fires.
      for(const side of [-1,1]){
        const pts=[];
        for(let j=0;j<=35;j++){
          const u=j/35,px=x+side*(171+sin(t*4+u*8)*30)*(1-u),py=188+(y-188)*u-89*sin(PI*u);
          pts.push([px,py]);
          if(j%5===0)vstar(px,py,4+sin(t*7+j),white,t);
        }
        vbeam(pts,lava,2,.84);
      }
      for(let i=0;i<3;i++)runes(x,96+i*28,14+26*focus-i*4,t*(i%2?1:-1),gold,18,.2);
      if(strike>0){
        const tip=lin(y,162,strike);
        vbeam([[x,y],[x,tip]],gold,5+strike*18);
        vglow(x,tip,69,gold,.95);vstar(x,tip,27,white,0,1,6);
      }
    });
    if(f<hit)return;
    const rise=smooth(hit,.709,f),fade=1-smooth(.77,.97,f);
    for(let i=-5;i<=5;i++){
      const u=smooth(hit+abs(i)*.016,.735+abs(i)*.017,f);
      if(!u||fade<=0)continue;
      const X=x+34*i,Y=173+abs(i)*3,top=Y-u*(211-abs(i)*23)*fade;
      vbeam([[X,Y],[X+9*i*fade,top]],lava,9*fade+.1,fade);
      for(let j=0;j<3;j++){
        const dx=sin(t*7+i+j)*12*fade;
        poly([[X-12*fade,Y],[X+dx+9*i*fade,top+10*j*fade],[X+9*fade,Y]],j===0?'#ff5719b5':j===1?'#ffb11ec7':'#fffabecc');
      }
    }
    vglow(x,151,130,gold,.8*fade);
    voval(x,163,rise*205,rise*36,white,3,fade);
    if(cool>.7)solar(x,65,21*cool,t,false);
  }
  function blade(x,y,a,s){
    place(x,y,a,s,()=>{
      poly([[-5,0],[0,-79],[6,0],[0,9]],'#ffdc90',white);
      poly([[0,-76],[5,0],[0,8]],'#c42c52');
      vbeam([[-15,2],[0,-4],[15,2]],gold,1.6);
      vline([[0,4],[0,19]],gold,4);gem(0,5,5,ruby);
    });
  }
  function coronation(f,t,rank){
    const fall=smooth(.485,hit,f)**2,breakup=smooth(hit,.86,f),rise=smooth(.21,.35,f);
    const x=283,y=62+18*rise+62*fall;
    const fade=1-smooth(.85,.984,f);
    solar(x,67,42+5*sin(t*.9),t,true);
    // Gold chains buckle, break and fly outwards as the crown falls.
    for(const side of [-1,1]){
      for(let j=0;j<15;j++){
        const u=j/14,dx=63+165*u+breakup*(94-50*u);
        const dy=y-18+u*(8-y)+sin(u*PI)*(32-25*fall)+breakup*(49-130*vhash(j));
        voval(x+side*dx,dy,9,j%2?3:6,gold,1.7,(1-breakup)*.9,-side*u*.76+j*breakup);
      }
      if(rank>=1)for(let j=0;j<3;j++)gem(x+side*(85+14*j),74+j*16+8*sin(t+j),8,ruby,t*.28);
      if(rank>=2)for(let j=0;j<3;j++)blade(x+side*(74+j*37),24+j*10+75*fall+130*breakup,PI+side*.33,.9);
    }
    if(rank>=3){
      runes(x,112,105,t*.18,gold,36,.9);
      for(let i=0;i<12;i++){
        const a=i*tau/12-t*.22;
        vbeam([pol(x,112,108,a,.9),pol(x,112,140,a,.9)],ruby,1.3,.8);
      }
    }
    if(f<hit){
      for(let j=0;j<3;j++)runes(x,160-j*10,65-12*j,(-1)**j*t,ruby,18,.2);
      crest(x,y,.57+.33*rise+.32*fall,t,rank);
      vglow(x,y,61,ruby,.39);
    }else{
      for(let i=0;i<27;i++){
        const a=tau*i/27,r=breakup*(60+149*vhash(i+33));
        const [X,Y]=pol(x,137,r,a,.75);
        place(X,Y+49*breakup**2,a+breakup*6,fade,()=>{
          if(i%3===0)gem(0,0,10,ruby);
          else poly([[-7,0],[0,-19],[10,8]],i%2?gold:'#be2656',white);
        });
      }
      for(let i=0;i<3;i++)voval(x,149,breakup*(115+i*53),breakup*(41+i*21),i%2?gold:ruby,3,fade);
      vbeam([[x,-20],[x,190]],ruby,14*(1-breakup)+.1,1-breakup);
    }
  }
  function blast(f,x,red){
    if(f<hit)return;
    const c=red?ruby:lava,h=smooth(hit,.91,f),b=smooth(hit,.723,f);
    vglow(x,141,167,c,.86*(1-h));
    for(let i=0;i<48;i++){
      const a=i*2.399,r=(79+134*vhash(i+44))*b;
      vline([pol(x,141,r*h,a,.64),pol(x,141,r,a,.64)],i%4?gold:white,1.8,1-b);
    }
    vparticles(x,145,h,c,78,219,13,'shard');
    vstar(x,141,121*(1-b),white,-.2,.85,8);
    veil(red?'#ffaac3':'#fffac7',.55*(1-b));
  }
  function scene(f,red,rank,target){
    scope(()=>{
      g.beginPath();g.rect(0,0,480,235);g.clip();rect(0,0,480,235,dark);
      const t=f*(red?10:12),x=red?283:302,c=red?ruby:gold;
      if(f<.207)invocation(f,red,rank);
      else{
        const open=smooth(.207,.345,f),push=smooth(.38,.636,f),ease=smooth(hit,.92,f);
        const shake=f<hit?0:4*(1-smooth(hit,.75,f))**2;
        const scale=1+.28*(1-open)+.18*push-.17*ease;
        scope(()=>{
          g.translate(x+shake*sin(f*433),119+shake*cos(f*338));g.scale(scale,scale);g.translate(-x,-119);
          g.drawImage(backdrop(red),-48,-32,576,300);
          if(!red)vflames(298,171,t*470,lava,.9,46,182);
          victim(x,125,f,target,red);
          if(red)coronation(f,t,rank);else inferno(f,t);
          blast(f,x,red);
        });
        const size=150+21*push,dx=83-102*(1-open)-23*push+28*ease,dy=red?166:164-42*push+37*ease;
        vfloor(dx,219,64,c,.9);
        dragon(false,dx,dy,size,f<.51?5:f<.8?4:0,c);
        if(!red&&f<.575){
          const pull=win(.27,.34,.51,.575,f);
          for(let j=0;j<3;j++){
            const stream=[];
            for(let k=0;k<=22;k++){
              const u=k/22;
              stream.push([lin(dx+14,302,u),lin(dy-36,104-46*smooth(.27,.55,f),u)-sin(u*PI)*(32+11*sin(u*9+t*4+j*2))]);
            }
            vbeam(stream,j?lava:white,j?1.1:2,pull);
          }
        }
        if(red&&f>.689){
          for(let i=0;i<6;i++){
            const pts=[],q=smooth(.69+i*.017,.887+i*.013,f);
            for(let j=0;j<=10;j++){
              const u=clamp(q-(10-j)*.018);
              pts.push([lin(x,dx,u),lin(141,dy,u)+sin(u*PI)*((i-3)*24+sin(t+i)*14)]);
            }
            if(q>0&&q<1){vbeam(pts,ruby,2);vstar(...pts[10],6,white,t);}
          }
          vglow(dx,dy,72,ruby,.65*win(.82,.89,.94,1,f));
        }
        for(let i=0;i<50;i++){
          const u=(vhash(i+40)+f*(1+vhash(i)))%1;
          vstar(vhash(i+9)*480+14*sin(u*7+i),240-255*u,1+vhash(i+62)*2.5,i%2?gold:c,t+i,sin(PI*u));
        }
      }
      // A narrow iris hides the cut from the invocation to the wide arena.
      const iris=win(.169,.206,.208,.272,f);
      if(iris>0){
        rect(0,0,480,118*iris,dark);rect(0,235-118*iris,480,118*iris,dark);
        vbeam([[0,117],[480,117]],c,1,iris);
      }
      const edge=g.createRadialGradient(240,116,117,240,116,287);
      edge.addColorStop(0,'#04021100');edge.addColorStop(1,'#040211be');rect(0,0,480,235,edge);
      veil(dark,1-win(0,.04,.955,1,f));
    });
  }
  function preview(canvas,name,f,rank=0){
    const prev=g;g=canvas.getContext('2d');
    try{scope(()=>{
      g.setTransform(canvas.width/480,0,0,canvas.height/235,0,0);
      scene(clamp(f),name===crown,rank,null);
    });}finally{g=prev;}
  }


  function theater(tree,first,back){
    const p=team.find(v=>v.d.id==='primordial-charizard');
    let rank=PrideTree.ranks(p)[5];
    const view=name=>{
      const red=name===crown;
      tree.scrollTop=0;
      tree.innerHTML=`
      <header><div><small>DOMAIN EXPANSION / ${red?'SIN OF PRIDE':'PRIMORDIAL FLAME'}</small>
      <h2>${name}</h2></div>
      <button id="fd-sun" aria-pressed="${!red}">Zenith Inferno</button>
      <button id="fd-crown" aria-pressed="${red}">Crownfall</button>
      <button id="fd-back">Back to tree</button></header>
      <section><article><div class="ft-film">
      <strong>Domain Expansion · ${name}</strong>
      <canvas width="960" height="470" aria-label="${name} domain expansion"></canvas>
      <input class="ft-seek" type="range" min="0" max="1000" value="0" aria-label="Animation position">
      <div><button class="ft-play">Pause</button><button class="ft-replay">Replay</button><button class="ft-expand">Expand</button><span class="ft-time"></span></div></div>
      <p>${red?'Berserk · Slot 6. A shattered crown returns HP through Vamp. Deal 40% more damage to a burning foe.':'Signature · Q. Focus the sun into a single strike that burns the foe. Once per battle with 65 friendship.'}</p>
      ${red?'<label>Preview rank <select id="fd-rank">'+['Base',...PrideTree.paths[5][5].map(u=>u[0])].map((n,i)=>'<option value="'+i+'" '+(rank===i?'selected':'')+'>'+i+' · '+n+'</option>').join('')+'</select></label>':''}
      </article></section>`;
      const el=id=>tree.querySelector('#fd-'+id);
      el('back').onclick=back;
      el('sun').onclick=()=>view(zen);el('crown').onclick=()=>view(crown);
      if(red)el('rank').onchange=e=>{rank=Number(e.target.value);view(name);};
      FlameStage.mount(tree,name,rank);
      el(red?'crown':'sun').focus({preventScroll:true});
    };
    view(first);
  }
  // Battle integration
  moveSpecs[zen][1]=duration(zen);
  FlameStage.berserk.get(crown).ms=moveSpecs[crown][1]=duration(crown);
  const baseBattle=battle,baseStrike=strike,field=document.querySelector('#field-ui');
  let hidden=false;
  function reveal(){
    if(hidden&&field?.style)field.style.visibility='';
    hidden=false;
  }
  if(typeof FieldUI!=='undefined'){
    const sync=FieldUI.sync;
    FieldUI.sync=function(t){
      if(state!=='battle')reveal();
      return sync(t);
    };
  }
  strike=function(from,m,done){
    if(from!=='player'||m[0]!==zen||!Wrath.quiet())return baseStrike(from,m,done);
    const spec=moveSpecs[zen],ms=spec[1];spec[1]=1100;
    try{return baseStrike(from,m,done);}finally{spec[1]=ms;}
  };
  battle=function(t){
    const casting=fx?.from==='player'&&has(fx.move);
    const f=casting?clamp((t-fx.start)/fx.dur):1;
    if(!casting||f>=1||fx.dur<=1250||Wrath.quiet()){
      reveal();return baseBattle(t);
    }
    if(field?.style)field.style.visibility='hidden';
    hidden=true;battleTime=t;
    const red=fx.move===crown,rank=red?Wrath.current()?.skills[5]?.rank||0:0;
    scope(()=>{
      rect(0,0,480,320,dark);
      scope(()=>{g.translate(0,42.5);scene(f,red,rank,enemy.d);});
      for(const y of [42,278]){
        vline([[0,y],[480,y]],gold,.8,.6);
        for(const d of [-1,1])vline([[240+d*15,y],[240+d*32,y],[240+d*41,y+(y===42?-5:5)],[240+d*85,y+(y===42?-5:5)]],gold,1,.75);
        vstar(240,y,5,white);
      }
      g.textAlign='center';g.fillStyle=gold;g.font='bold 11px Georgia, serif';
      g.fillText('D O M A I N    E X P A N S I O N',240,25);
      g.fillStyle=white;g.font='bold 18px Georgia, serif';g.fillText(fx.move,240,305);
      if(red&&fx.healed>0&&f>=hit){
        g.fillStyle='#ffaf91';g.font='bold 11px monospace';g.fillText('+'+fx.healed+' HP',76,303);
      }
    });
  };
  return {has,preview,duration,theater};
})();
