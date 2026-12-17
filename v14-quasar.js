/* Quasar arts. All geometry is sampled from cast time, including the trails.
   Rewinding a preview and skipping a frame need no particle state. */
var drawQuasar14 = (() => {
  const { PI, cos, sin, atan2, hypot, pow } = Math;
  const TAU = 2 * PI, gold = '#ffbf6b', copper = '#ff763d', ice = '#64daff';
  const pearl = '#fff8dc', ink = '#100e25', ember = '#cc4025';
  const windowed = (f, a, b, c, d) => smooth(a, b, f) * (1 - smooth(c, d, f));
  const path = (n, at) => Array.from({ length:n + 1 }, (_, i) => at(i / n));

  function fill(points, color, alpha) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= alpha;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    g.closePath();
    g.fill();
    g.restore();
  }

  // Tapered plasma ribbons have a soft outer edge and a thin white filament.
  function ribbon(at, width, color, alpha, n = 18) {
    if (alpha <= .005 || width <= .01) return;
    const p = path(n, at), l = [], r = [];
    for (let i = 0; i <= n; i++) {
      const [x,y] = p[i], a = p[i - 1] || p[i], b = p[i + 1] || p[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const k = width * sin(PI*i/n) * (.4 + i/n) / (hypot(dx, dy) || 1);
      l.push([x-dy*k, y+dx*k]);
      r.push([x+dy*k, y-dx*k]);
    }
    vline(p, color, width * 2.6, alpha * .14);
    fill(l.concat(r.reverse()), color, alpha * .9);
    vline(p, pearl, Math.max(.45, width * .34), alpha);
  }

  function glint(x, y, r, color, alpha, angle = 0) {
    if (alpha <= 0 || r < .2) return;
    vglow(x,y,r*1.9,color,.54*alpha);
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(1,.095);
    vstar(0,0,r*2.6,color,0,alpha*.73);
    vstar(0,0,r*1.9,pearl,0,alpha);
    g.restore();
    vstar(x,y,r*.72,pearl,angle,alpha);
  }

  // Curved, expanding ejecta. Velocity drops quickly while gravity persists.
  function spray(x,y,h,r,color,seed,aspect = .79) {
    if (h <= 0 || h >= 1) return;
    const e = 1 - pow(1-h,3);
    for (let i = 0; i < 32; i++) {
      const u = vhash(i+seed), a = i*2.39996 + u*.3, b = (i%2 ? 1 : -1)*h*.18;
      const d = (u*.82+.18)*r, px = x + cos(a+b)*d*e, py = y + sin(a+b)*d*e*aspect + h*h*r*.29;
      const fade = (1-h)*(1-h*.35), size = 1.6 + vhash(67+i)*2.8;
      if (i%5 === 0) vstar(px,py,size*1.5,pearl,a+h*5,fade);
      else {
        const tail = Math.min(e*d,(1-e)*r*.27+size);
        vline([[px-cos(a+b*2)*tail,py-sin(a+b*2)*tail*aspect],[px,py]],i%4 ? color : pearl,size*.55,fade);
      }
    }
  }

  function shock(x,y,h,size,color,tilt) {
    if (h <= 0 || h >= 1) return;
    const r = size * (1 - pow(1-h, 2.6)), fade = pow(1-h,1.6);
    voval(x,y,r,r*.36,color,4*fade+.4,fade*.7,tilt);
    voval(x,y,r*1.12,r*.4,pearl,1,fade,tilt);
    voval(x,y,r*.76,r*.27,color,.65,fade,tilt);
    glint(x,y,23*(1-h),color,fade,tilt);
  }

  function sun(x,y,r,color,f,alpha) {
    if (alpha <= 0 || r <= .1) return;
    vglow(x,y,r*3.8,color,.53*alpha);
    const light = g.createRadialGradient(x-r*.28,y-r*.2,0,x,y,r);
    light.addColorStop(0,pearl);
    light.addColorStop(.48,color);
    light.addColorStop(.91,color === ice ? '#2e72ef' : ember);
    light.addColorStop(1,pearl);
    vdisk(x,y,r,r,light,alpha);
    voval(x,y,r,r,pearl,1.15,alpha);
    for (let j = 0; j < 13; j++) {
      const a = j*TAU/13+f*2, flare = r*(.15+.4*vhash(j)+.11*sin(j*8+f*23));
      const arc = path(9, u => {
        const d = r*.97+sin(PI*u)*flare, w = a+u*.59;
        return [x+cos(w)*d,y+sin(w)*d];
      });
      vline(arc,color,2.4,alpha*.32);
      vline(arc,pearl,.58,alpha*.8);
    }
  }

  // Foreshortened accretion disk. The far side bends up and around the
  // shadow, and the near side crosses in front of it.
  function horizon(x,y,r,tilt,f,alpha) {
    if (r <= .1 || alpha <= .001) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x,y);
    g.rotate(tilt);
    vglow(0,0,3.8*r,copper,.5);
    const ring = (a, d) => {
      const px = cos(a)*d, bend = Math.sqrt(Math.max(0,1-px*px/(1.15*r*r)));
      return [px, sin(a)*d*.15 - (sin(a)<0 ? r*bend*.85 : 0)];
    };
    for (let side = 0; side < 2; side++) {
      if (side === 1) {
        vdisk(0,0,r,r,'#070512',1);
        voval(0,0,r*1.07,r*1.07,gold,r*.13,.34);
        voval(0,0,r,r,pearl,1.35);
        voval(0,0,r*.87,r*.87,copper,.5,.5);
      }
      for (let i = 0; i < 10; i++) {
        const d = r*(1.33+i*.153), a = (1-side)*PI;
        const track = path(50,u => ring(a+u*PI,d));
        vline(track, i<3 ? pearl : i<6 ? gold : copper, r*.09, (.85-i*.074));
        const u = (f*2.7 + vhash(i))%1;
        vline(path(8,v => ring(a+(u*.81+v*.19)*PI,d)),i%3 ? gold : ice,.87,.92);
      }
    }
    glint(-r*1.54,0,r*.78,gold,.84);
    g.restore();
  }

  function pulse({f,at,angle,ax,ay,bx,by,hit}) {
    const cast = windowed(f,0,.19,.3,.48);
    sun(ax,ay,13*cast,copper,f,cast);
    for (let j = 0; j < 4; j++) {
      const u = clamp((f-.11-j*.054)/.51), a = windowed(u,0,.12,.79,1);
      if (a <= 0) continue;
      const [x,y] = at(u**1.27*1.1), r = 14+u*36-j*2;
      g.save();
      g.translate(x,y);
      g.rotate(angle);
      vdisk(0,0,r*.29,r,ink,a*.34);
      voval(0,0,r*.29,r,copper,5,a*.52);
      voval(0,0,r*.29,r,gold,2,a);
      voval(0,0,r*.23,r*.83,pearl,.9,a);
      for (let i = 0; i < 10; i++) {
        const w = i*TAU/10 + f*5 + j;
        const px = cos(w)*r*.29, py = sin(w)*r, tail = (7+vhash(j*10+i)*32)*a;
        vline([[px-tail,py*.88],[px,py]],i%4 ? copper : ink,i%3 ? 1.4 : 2.6,a*.77);
        vdisk(px,py,1.6,1.3,pearl,a);
        const drift = (2*f + vhash(j+i*4))%1;
        const dx = px-tail*drift*2, dy = py*(1+drift*.39);
        vstar(dx,dy,i%3 ? 1.6 : 3.4,i%3 ? gold : copper,w,sin(drift*PI)*a);
      }
      g.restore();
    }
    shock(bx,by,hit,75,gold,angle+PI/2);
    spray(bx,by,hit,91,copper,30);
  }

  function flare({f,at,ax,ay,bx,by,hit}) {
    const cast = windowed(f,0,.25,.33,.66);
    sun(ax,ay,25*cast,gold,f,cast);
    for (let i = 0; i < 7; i++) {
      const u = clamp((f-.22-i*.019)/.37), start = smooth(.48,.77,f-i*.012);
      if (u <= start) continue;
      const curve = v => {
        const q = vlerp(start,u,v);
        const offset = (i-3)*18 + 8*sin(TAU*q*1.5+f*8+i);
        return at(q,sin(PI*q)*offset);
      };
      const a = windowed(f,.22,.34,.62,.83);
      ribbon(curve,i%2? 3.3 : 5.2,i%2?gold:copper,a,26);
      glint(...curve(1),7,gold,a);
    }
    const blast = windowed(f,.54,.65,.69,.95);
    sun(bx,by,blast*23,copper,f,blast);
    spray(bx,by,hit,106,gold,62);
    for (let i = 0; i < 12; i++) {
      const theta = i*PI/6 + vhash(i)*.19;
      ribbon(u => {
        const a = theta + u*(.67+vhash(i+41)*.42) - hit*.91;
        const d = 14 + sin(u*PI)*(15+24*vhash(i)) + hit*35;
        return [bx+cos(a)*d,by+sin(a)*d];
      },2.45,i%2 ? gold : copper,blast);
    }
  }

  function comet({f,at,bx,by,hit}) {
    const u = clamp((f-.13)/.51), head = u*u, fade = windowed(f,0,.15,.64,.79);
    const track = (q,offset) => at(q, -53*sin(PI*q) + offset);
    const [x,y] = track(head,0);
    for (let i = -3; i <= 3; i++) {
      const end = Math.max(smooth(.55,.77,f), head-(.52+.12*cos(i*4)));
      if (end >= head) continue;
      ribbon(v => track(vlerp(end,head,v),(1-v)*(i*10+sin(v*9+f*15+i)*7)),
        i===0 ? 9 : 3.2, i%2 ? copper : i ? ice : gold,fade,30);
    }
    for (let i = 0; i < 30; i++) {
      const tail = (f*3.6+vhash(i))%1, q = head-tail*.52;
      if (q < 0) continue;
      const p = track(q,(vhash(i+73)-.5)*tail*64);
      vstar(...p,1.5+vhash(i+7)*3,i%2?ice:pearl,f*6+i,fade*(1-tail));
    }
    sun(x,y,13*fade,ice,f,fade);
    glint(x,y,18,pearl,fade);
    spray(bx,by,hit,112,ice,127);
    shock(bx,by,hit,89,gold,.42);
    if (hit>0) for (let i = 0; i < 6; i++) {
      const point = u => [bx+u*(42+vhash(i)*110),by+u*(i-2)*40+u*u*37];
      ribbon(v=>point(hit*(.46+v*.54)),2.1,i%2?ice:gold,1-hit);
      glint(...point(hit),5,pearl,1-hit);
    }
  }

  function eclipse({f,at,bx,by,hit}) {
    const cast = windowed(f,.07,.41,.57,.69), collapse = smooth(.48,.66,f);
    for (let i = 0; i < 6; i++) {
      const head = smooth(.01,.44,f-i*.014), tail = smooth(.38,.64,f-i*.012);
      if (head <= tail) continue;
      ribbon(u => {
        const q = vlerp(tail,head,u);
        return at(q,sin(q*PI)*sin(i*1.047+q*6+f*7)*31);
      },2.3,i%2 ? gold : copper,windowed(f,0,.22,.54,.67),28);
    }
    for (let i = 0; i < 34; i++) {
      const phase = (vhash(i)+f*1.91)%1, d = (1-phase)*111*(1-collapse);
      const a = i*2.4 + phase*2.5;
      vline(path(4,v => [bx+cos(a+v*.12)*d*(1-v*.14),by+sin(a+v*.12)*d*.71*(1-v*.14)]),
        i%4 ? gold : ice,1.3,sin(phase*PI)*cast);
    }
    horizon(bx,by,34*cast,-.46+f*.48,f,cast);
    shock(bx,by,hit,77,ice,-.17);
    // Stolen light winds back along the original path to heal the caster.
    for (let i = 0; i < 5; i++) {
      const u = clamp((f-.62-.022*i)/.29);
      if (u <= 0 || u >= 1) continue;
      const mote = q => at(1-q,sin(q*PI)*(i-2)*21);
      ribbon(v=>mote(Math.max(0,u-(1-v)*.3)),1.7,i%2 ? ice : gold,1);
      glint(...mote(u),8,pearl,sin(PI*u));
    }
  }

  function lance({f,at,angle,bx,by,hit}) {
    const aim = windowed(f,0,.26,.49,.68), thrust = windowed(f,.26,.43,.65,.81);
    const tip = .13 + .87*pow(clamp((f-.29)/.35),2) + hit*.55;
    for (let i = 0; i < 3; i++) {
      const [x,y] = at(.14+i*.105), r = 9 + (16-i*3)*sin(PI*aim) + 12*aim;
      voval(x,y,r*.33,r,ice,2,aim,angle);
      voval(x,y,r*.25,r*.8,pearl,.9,aim,angle);
      for (let j = 0; j < 6; j++) {
        const a = j*PI/3+f*6+i;
        vstar(...at(.14+i*.105+cos(a)*.035,sin(a)*r),3.6,gold,a,aim);
      }
    }
    for (let i = 0; i < 15; i++) {
      const q = (f*3.9 + vhash(i))%1;
      const y = (vhash(i+11)-.5)*83, h = (1-q)*y;
      vline([at(.31*q-.03,h),at(.31*q,h*.86)],i%3?ice:pearl,1.4,sin(PI*q)*aim);
    }
    glint(...at(.13),19,ice,aim,angle);
    vline([at(.15),at(1.34)],ice,.8,aim*.67);
    const tail = smooth(.47,.85,f)*1.18;
    if (tip > tail && thrust > 0) {
      vbeam([at(tail),at(tip)],ice,4.6,thrust);
      for (let i = 0; i < 2; i++) {
        ribbon(u => at(vlerp(tail,tip,u),sin(u*PI)*cos(6*PI*u-f*19+i*PI)*17),
          2.35,i ? ice : gold,thrust,44);
      }
      for (const sign of [-1,1]) {
        fill([at(tip),at(tip-.28,sign*17),at(tip-.21,sign*5),at(tip-.34)],ice,thrust*.77);
        vline([at(tip-.23,sign*19),at(tip),at(tip-.18,0)],pearl,1,thrust);
      }
      glint(...at(tip),15,pearl,thrust,angle);
    }
    shock(bx,by,hit,74,ice,angle+PI/2);
    spray(bx,by,hit,91,gold,52);
  }

  function well({f,at,bx,by,hit}) {
    const cast = windowed(f,.07,.36,.57,.73), sink = smooth(.39,.65,f);
    const radius = 95 * (1-sink*.81) * smooth(.04,.34,f);
    const height = 46*cast, y = by + 38 - height;
    for (let i = 0; i < 3; i++) {
      const q = smooth(0,.31,f-.034*i), tail = smooth(.19,.43,f-.03*i);
      if (q > tail) ribbon(v => {
        const u = vlerp(tail,q,v);
        return at(u,u*29-sin(u*PI)*(33+i*22));
      },2.1,i%2 ? gold : ice,1);
    }
    // Perspective funnel, winding more sharply as the radius contracts.
    const mesh = (r,a) => [bx+cos(a)*r*radius,y+sin(a)*r*radius*.41 + height*pow(1-r,2)];
    for (let i = 9; i >= 1; i--) {
      const d = i*.108, [x0,y0] = mesh(d,0);
      vdisk(bx,y0,x0-bx,(x0-bx)*.41,ink,.24*cast);
      voval(bx,y0,x0-bx,(x0-bx)*.41,i%3?ice:gold,i%3?.66:1.6,cast*(1-i*.045));
    }
    for (let j = 0; j < 16; j++) {
      const a = j*PI/8+f*4;
      vline(path(27,r => mesh(r,a+r*r*3.6)),j%2 ? copper : ice,.95,cast*.71);
    }
    for (let i = 0; i < 18; i++) {
      const a = i*2.4 + f*7 + sink*2;
      const [x,p] = mesh(.55+.51*vhash(31+i),a);
      const y0 = p - cast*(4+vhash(i)*12), r = 1.7+vhash(i+50)*4.6;
      const rock = path(5,j => [x+cos(j*TAU+a)*r,y0+sin(j*TAU+a)*r*.87]);
      fill(rock,ink,cast);
      vline(rock,gold,.8,cast);
      vline(rock.slice(1,3),pearl,1.7,cast);
    }
    glint(bx,y+height,22,ice,cast);
    shock(bx,by+27,hit,113,copper,0);
    spray(bx,by+17,hit,102,ice,79,1.08);
  }

  function binary({f,at,ax,ay,bx,by,hit}) {
    const cast = windowed(f,0,.12,.619,.68), q = smooth(.13,.65,f);
    const track = (v,i) => {
      const a = v*PI*5+i*PI, r = 13 + sin(PI*v*1.5)*34;
      const d = Math.max(0,r)*(1-smooth(.5,.64,v));
      return at(smooth(.13,.65,v) + cos(a)*d*.0029,sin(a)*d);
    };
    voval(...at(q),46*cast,21*cast,pearl,.74,cast*.46,f*6);
    for (let i = 0; i < 2; i++) {
      const color = i ? ice : copper;
      const [x,y] = track(f,i);
      ribbon(v => track(Math.max(0,f-(1-v)*.25),i),6,color,cast,31);
      for (let j = 1; j <= 10; j++) {
        const p = track(Math.max(0,f-j*.022),i);
        vstar(p[0]+7*cos(j*3),p[1]+7*sin(j*3),3,color,j,cast*(1-j*.075));
      }
      sun(x,y,(13+3*sin(f*15+i*PI))*cast,color,f,cast);
      glint(x,y,9,color,cast);
    }
    shock(bx,by,hit,116,gold,-.54);
    shock(bx,by,hit,111,ice,.54);
    spray(bx,by,hit,112,pearl,177);
    const nova = windowed(f,.57,.653,.676,.91);
    vstar(bx,by,50*nova,gold,hit,nova*.8,8);
    glint(bx,by,36,ice,nova);
    // The second star sheds its light on the caster at the end of the arc.
    const heal = windowed(f,.66,.79,.86,.98);
    for (let i = 0; i < 8; i++) {
      const a = f*4+i*PI/4, r = 23+hit*25;
      vstar(ax+r*cos(a),ay+29-hit*42+r*.3*sin(a),heal*4,pearl,0,heal);
    }
    voval(ax,ay+29-hit*42,23+hit*25,(23+hit*25)*.3,ice,1.4,heal*.87);
  }

  function choir({f,at,bx,by,hit}) {
    const notes = path(8, u => at(u,-31-42*sin(u*PI)+9*cos(u*PI*8)));
    const cast = windowed(f,0,.22,.4,.56);
    for (let i = 0; i < notes.length; i++) {
      const a = cast*smooth(.02*i,.02*i+.09,f);
      if (i) vline([notes[i-1],notes[i]],ice,.8,a);
      glint(...notes[i],i%2 ? 4 : 9,i%2 ? ice : gold,a);
      voval(...notes[i],5,5,gold,.72,a);
    }
    for (let i = 0; i < 9; i++) {
      const fall = .64 + (i-4)*.039, v = (f-fall)/.29+1;
      if (v<=0 || v>=1.56) continue;
      const x = bx + (i===4 ? 0 : (vhash(i+17)-.5)*101), y = by+(i===4 ? 0 : 24);
      const color = i%3 ? copper : ice, size = i===4 ? 12 : 3.3+vhash(i)*2.7;
      const track = u => [x-(1-u)*(130+i*12),y-(1-u)*161];
      const q = Math.min(1,v*v), start = Math.max(0,v*v-.69), a = 1-smooth(1,1.21,v);
      if (a>0) {
        ribbon(j=>track(vlerp(start,q,j)),size,color,a);
        for (let j = 0; j < 7; j++) {
          const u = (vhash(i+j)+v*2.4)%1;
          const [x1,y1] = track(vlerp(start,q,u)), spread = (vhash(j+21)-.5)*size*5.4;
          vline([[x1-spread,y1+spread],[x1-spread+8,y1+spread+6]],color,1.35,sin(u*PI)*a);
        }
        const [px,py] = track(q);
        vglow(px,py,size*3.7,color,a*.81);
        vdisk(px,py,size,size,color,a);
        vstar(px,py,1.2*size,pearl,f+i,a);
      }
      const h = clamp((v-1)*1.8);
      if (h>0) {
        shock(x,y,h,38,color,0);
        for (let j = 0; j < 8; j++) {
          const angle = vhash(j)*PI;
          vstar(x+cos(angle)*h*38,y-sin(angle)*h*61+h*h*29,2.6,color,j+h,1-h);
        }
      }
    }
    spray(bx,by,hit,113,gold,9);
  }

  function jet({f,at,angle,bx,by,hit}) {
    const cast = windowed(f,0,.3,.66,.85), beam = windowed(f,.32,.58,.708,.9);
    const q = .18 + smooth(.34,.75,f)*1.02, [x,y] = at(.18);
    const radius = cast*(24+sin(PI*f)*8);
    for (let i = -2; i <= 2; i++) {
      const d = i*radius*.87;
      vline(path(28,u=>at(.18+sin(u*TAU)*.15,d*cos(PI*u))),
        i%2 ? gold : ice,1.1,cast*.6);
    }
    ribbon(v=>at(.18-v*.49,0),9,copper,cast*.76);
    horizon(x,y,radius,angle+PI/2,f,cast);
    if (beam > 0) {
      const end = at(q);
      vline([[x,y],end],ice,35,beam*.21);
      for (let i = -3; i <= 3; i++) {
        ribbon(v => at(.18+(q-.18)*v,i*(2.6+v*6+1.75*cos(v*22-f*16+i))),
          i===0 ? 13 : 3.1,i%2 ? ice : gold,beam,33);
      }
      vbeam([[x,y],end],ice,8,beam);
      for (let i = 0; i < 4; i++) {
        const u = (i/4+f*1.9)%1, r = 10+u*34;
        const pos = at(vlerp(.18,q,u));
        voval(...pos,r*.24,r,ice,2.3,beam*sin(u*PI),angle);
        voval(...pos,r*.31,r*1.2,pearl,.8,beam*sin(u*PI),angle);
      }
      for (let i = 0; i < 18; i++) {
        const u = (f*4.4+vhash(i))%1, r = (i%2?1:-1)*(8+u*(19+vhash(i+49)*28));
        const d = vlerp(.18,q,u);
        vline([at(d,r),at(d-.095,r*.81)],i%3?ice:gold,1.3,sin(u*PI)*beam*.88);
      }
      glint(...end,39,ice,beam,angle+PI/2);
      glint(x,y,22,gold,beam,angle+PI/2);
    }
    spray(bx,by,hit,122,ice,5);
    shock(bx,by,hit,101,copper,angle+PI/2);
  }

  function genesis({f,ax,ay,bx,by,hit}) {
    const x = vlerp(ax,bx,.51), y = vlerp(ay,by,.51)+22-29*smooth(0,.37,f);
    const cast = windowed(f,0,.37,.615,.802), r = 43*cast;
    const blaze = windowed(f,.41,.62,.695,.825);
    for (let i = 0; i < 48; i++) {
      const drift = (vhash(i)+f*(.48+vhash(i+12)*.48))%1;
      const px = x+(vhash(i+26)-.5)*486 + 8*sin(i+drift*7), py = drift*244;
      const c = i%3 ? copper : gold, a = sin(PI*drift);
      vline([[px,py],[px-2,py+4]],c,.7+vhash(i)*1.6,a);
      if (i%4===0) vglow(px,py,6,c,.4*a);
    }
    // The hand of the dial winds up, unfolds into blades and closes on impact.
    if (cast>0) {
      vglow(x,y,r*3.3,copper,cast*.71);
      for (let j = 0; j < 3; j++) {
        const d = r*(1.18+j*.29);
        voval(x,y,d,d,j===0 ? copper : gold,j ? .6 : 2,cast);
      }
      for (let i = 0; i < 12; i++) {
        const a = i*PI/6 + f*1.8 + (1-cast)*.79;
        const p = (u,v) => [x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a))];
        const length = 1.65 + (i%3===0 ? .72 : .29)*smooth(.23,.51,f);
        const blade = [p(.94,0),p(1.39,-.143),p(length,0),p(1.4,.143),p(.94,0)];
        fill(blade,ink,cast);
        fill(blade.slice(0,3),copper,cast*.79);
        vline(blade,gold,1,cast);
        vstar(...p(1.46,0),3,pearl,a,cast);
        for (let k = 1; k < 4; k++) {
          const u = k*PI/24;
          vline([p(1.68*cos(u),1.68*sin(u)),p(1.76*cos(u),1.76*sin(u))],gold,.9,cast);
        }
      }
      sun(x,y,r,copper,f,cast);
      vdisk(x,y,r*.935,r*.935,'#0f0917',cast);
      voval(x,y,r*.921,r*.921,gold,.88,cast);
      glint(x-r*.68,y+r*.62,19,gold,cast);
      const seed = smooth(.34,.615,f);
      vstar(x,y,r*.7*seed,gold,f*PI,cast);
      glint(x,y,18*seed,pearl,cast);
    }
    if (blaze>0) {
      for (let i = -3; i <= 3; i++) {
        const q = smooth(.4+Math.abs(i)*.026,.64+.01*Math.abs(i),f);
        ribbon(u => {
          const v = q*u;
          return [vlerp(x,bx,v)+i*11*sin(PI*v),vlerp(y,by,v)-sin(PI*v)*(28+i*15)];
        },i===0 ? 9 : 3.2,i%2?copper:gold,blaze,26);
      }
    }
    shock(bx,by,hit,156,gold,-.22);
    spray(bx,by,hit,171,copper,91);
    spray(bx,by,hit,98,pearl,336);
    const rebirth = windowed(f,.59,.69,.724,.955);
    sun(bx,by,30*rebirth,gold,f,rebirth);
    glint(bx,by,38,gold,rebirth);
    const ret = smooth(.68,.98,f);
    if (ret>0) for (let i = 0; i < 3; i++) {
      const flight = q => [vlerp(bx,ax,q),vlerp(by,ay,q)+sin(PI*q)*(i*46-49)];
      ribbon(v => flight(Math.max(0,ret-(1-v)*.29)),2.6,gold,1-ret*.7);
      glint(...flight(ret),10,gold,1-ret*.6);
    }
  }

  const scenes = [pulse,flare,comet,eclipse,lance,well,binary,choir,jet,genesis];
  return function drawQuasar14(s,f,t,ax,ay,bx,by) {
    const angle = atan2(by-ay,bx-ax), dx = cos(angle), dy = sin(angle);
    const at = (u,h=0) => [vlerp(ax,bx,u)-dy*h,vlerp(ay,by,u)+dx*h];
    scenes[s.index]({f,ax,ay,bx,by,angle,at,hit:clamp((f-.625)/.375)});
  };
})();
