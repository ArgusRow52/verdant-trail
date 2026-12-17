/* Verdant Trail 1.4 · Illusion and Charms
 * All motion is a function of normalized cast time. No live particles are
 * retained between frames so replays, previews and paused frames stay in sync.
 */
var drawMirage14 = (() => {
  const {sin, cos, PI, atan2, abs} = Math, tau = PI * 2;
  const ice = '#70f8ff', lilac = '#a995ff', indigo = '#292473', navy = '#101839';
  const blush = '#ff96cf', ruby = '#e13877', velvet = '#68134c', gold = '#ffce74';
  const silk = '#fff9dd', mint = '#e7ffff';
  const spectrum = ['#ff84d5', lilac, ice, '#84ffbf', '#fff28c'];
  const phase = (f, start, end) => clamp((f - start) / (end - start));
  const envelope = (f, rise, high, low, fall) => smooth(rise, high, f) * (1 - smooth(low, fall, f));

  // Draw in local coordinates, retaining the outer fade and camera transform.
  function at(x, y, rotation, size, alpha, draw) {
    if (size <= .001 || alpha <= 0) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    g.translate(x, y);
    g.rotate(rotation);
    g.scale(size, size);
    draw();
    g.restore();
  }

  function face(points, fill, edge, width = .75) {
    g.beginPath();
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; ++i) g.lineTo(...points[i]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (edge) {
      g.lineWidth = width;
      g.strokeStyle = edge;
      g.stroke();
    }
  }

  function sheen(x0, y0, x1, y1, ...colors) {
    const gradient = g.createLinearGradient(x0,y0,x1,y1);
    colors.forEach((color,i) => gradient.addColorStop(i/(colors.length-1), color));
    return gradient;
  }

  // A divided wake for glass and silk. Sample along the moving path to
  // keep glitter anchored at its release position even on tight turns.
  function wake(path, u, alpha, color, width = 16) {
    if (alpha <= .01 || u <= .01) return;
    for (let i=1; i<=24; ++i) {
      const lag = i/30;
      if (lag > u) break;
      const [x,y] = path(u-lag);
      const w = sin(PI*lag), d = w * (vhash(i*43)-.5)*width;
      const light = w * alpha;
      if (i%3 === 1) glint(x,y+d,3.5,color,light);
      else vdisk(x,y+d,1.35,.86,i%2?color:silk,light);
    }
  }

  function trace(path, start = 0, end = 1, steps = 28) {
    const points = [];
    for (let i = 0; i <= steps; ++i) points.push(path(vlerp(start, end, i / steps)));
    return points;
  }

  function glint(x, y, radius, color, alpha) {
    vglow(x, y, radius * 2.6, color, alpha * .45);
    vstar(x, y, radius, color, 0, alpha);
    vstar(x, y, radius * .63, silk, 0, alpha);
  }

  // A tapered crystal, oriented along positive X. Countershaded faces
  // keep a sharp silhouette when crossing bright parts of the battlefield.
  function shard(x, y, a, length, color, alpha = 1) {
    at(x, y, a, length, alpha, () => {
      face([[-.46,0],[-.19,-.22],[.72,0],[-.19,.22]], indigo, mint, .05);
      face([[-.46,0],[-.19,-.22],[.72,0]], color);
      face([[-.19,.22],[.72,0],[.04,0]], lilac);
      face([[-.19,-.22],[.72,0],[.02,-.08]], mint);
    });
  }

  function petal(x, y, a, length, color, alpha = 1) {
    at(x, y, a, length, alpha, () => {
      g.beginPath();
      g.moveTo(-.4, 0);
      g.bezierCurveTo(.08, -.52, .73, -.25, .53, 0);
      g.bezierCurveTo(.73, .25, .08, .52, -.4, 0);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = silk;
      g.lineWidth = .045;
      g.stroke();
      vline([[-.36, 0], [.05, -.08], [.37, 0]], velvet, .055, .55);
    });
  }

  function rose(x, y, angle, size, alpha) {
    at(x, y, angle, size, alpha, () => {
      vdisk(0,0,1,1,velvet);
      for (let i = 0; i < 11; ++i) {
        const a = i * 2.39996, r = 1 - i * .066;
        at(0, 0, a, r, 1, () => {
          g.beginPath();
          g.moveTo(-.58, .2);
          g.bezierCurveTo(-1.4, -.65, .27, -1.52, .82, -.34);
          g.quadraticCurveTo(-.15, -.83, -.58, .2);
          g.fillStyle = i < 5 ? ruby : '#ff72af';
          g.fill();
          g.strokeStyle = blush;
          g.lineWidth = .062;
          g.stroke();
        });
      }
      vstar(0,0,.22,gold);
    });
  }

  // The casting gesture winds inwards. Each school sheds its own material
  // after contact, with staggered release, deceleration, spin and gravity.
  function motes(f, ax, ay, bx, by, charms, index) {
    const col = charms ? blush : ice, accent = charms ? gold : lilac;
    const detail = charms ? petal : shard, seed = index * 97;
    if (f < .38) {
      const power = envelope(f, 0, .13, .24, .38);
      const r = 48 - 35 * smooth(.06, .34, f);
      vglow(ax, ay, 61, col, power * .23);
      const twist = .24 + f + .15*sin(index*2);
      for (let j = 0; j < 2; ++j) {
        const a = j ? 1 : -1;
        voval(ax, ay, r * 1.12, r * .41, j ? col : accent, 1, power * .93, a*twist);
        const theta = a*f*18 + index;
        const x = cos(theta)*r*1.12, y = sin(theta)*r*.41;
        glint(ax+x*cos(twist)-a*y*sin(twist), ay+y*cos(twist)+a*x*sin(twist),6,col,power);
      }
      for (let i = 0; i < 14; ++i) {
        const a = i * 2.4 + f * 8;
        const x = ax + cos(a) * r, y = ay + sin(a * 2) * r * .64;
        detail(x, y, a + PI / 2, 4 + 7 * vhash(i + seed), i % 3 ? col : accent, power);
        vstar(x - cos(a) * 7, y - sin(a) * 7, 2, silk, a, power);
      }
    }
    if (f < .58) return;
    const h = phase(f, .6, 1), reach = index === 9 ? 1.36 : 1;
    const flare = envelope(f, .58, .64, .655, .775);
    const tilt = .75 * sin(index*1.46 + .3);
    vglow(bx,by,67*reach,col,flare*.5);
    at(bx,by,tilt,reach,flare,()=>{
      g.scale(1,.57);
      vstar(0,0,29,accent,0,.74,4+index%3);
      vstar(0,0,18,silk,0,.93,4+index%3);
    });
    const shock = 1-(1-h)**2;
    const radius = (4+88*shock)*reach;
    const density = .73*sin(PI*shock)**.65;
    if (charms) {
      const heart = trace(a=>[bx+radius*sin(a)**3, by-radius*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/19],0,tau,58);
      vline(heart,col,1.9-h,density);
    } else {
      const points = 5+index%4;
      const glass = trace(a=>[bx+radius*cos(a), by+radius*.78*sin(a)],tilt+h,tilt+h+tau,points);
      vline(glass,col,1.7-h,density);
      for (let i=0;i<points;++i) vstar(...glass[i],4.5,mint,h,density);
    }
    voval(bx,by,radius,radius*.37,accent,1.3,density*.86,tilt);
    for (let i = 0; i < 32; ++i) {
      const u = phase(f, .615 + .08 * vhash(i + 312), .9 + .13 * vhash(i + 777));
      if (u === 0 || u === 1) continue;
      const a = i * 2.4 + seed;
      const r = (35 + vhash(i + seed) * 71) * (1 - (1-u)**2) * reach;
      const x = bx + r * cos(a), y = by + sin(a) * r * .69 + u*u * 42 - 14*u;
      const length = (1-u) * (6 + vhash(i + 664) * 11);
      if (i % 3) detail(x, y, a + u * (i%2 ? 4 : -5), length, i%2 ? col : accent, 1-u*u);
      else vstar(x, y, length * .47, silk, u, 1-u);
      if (i%2) vline([[x,y],[x-length*cos(a)*1.7,y-length*sin(a)]],col,1.15,(1-u)**2*.85);
    }
  }

  function gate(x, y, r, angle, alpha) {
    at(x, y, angle, r, alpha, () => {
      vglow(0,0,1.6,lilac,.42);
      vdisk(0,0,.34,1,sheen(-.34,0,.34,0,indigo,navy,'#05091d',indigo));
      voval(0,0,.34,1,ice,.053);
      voval(0,0,.45,1.13,lilac,.029,.9);
      for (let i = 0; i < 8; ++i) {
        const a = i * PI / 4;
        vstar(.45*cos(a), 1.13*sin(a), .11, mint, a);
      }
    });
  }

  function crane(x, y, angle, size, wing, alpha) {
    at(x, y, angle, size, alpha, () => {
      face([[-.88,.03],[-.31,-.11],[.05,-wing*.75],[.22,.14]], lilac, mint, .036);
      face([[-.84,.05],[.26,-.07],[.72,-.56],[.5,.14],[-.13,.32]], ice, mint, .036);
      face([[-.06,.26],[-.6,-wing],[.25,-.03]], mint, ice, .04);
      face([[-.06,.26],[-.6,-wing],[-.29,.24]], '#5199d4');
      face([[.55,-.34],[.72,-.56],[1,-.22]], mint);
    });
  }

  function mirror(x, y, size, angle, alpha) {
    at(x, y, angle, size, alpha, () => {
      const border = [[0,-1],[-.45,-.59],[-.45,.59],[0,1],[.45,.59],[.45,-.59]];
      face(border, navy, lilac, .096);
      face(border.map(([x,y]) => [.88*x, .88*y]), sheen(-.3,-.7,.4,.85,indigo,lilac,indigo,navy), ice, .045);
      face([[-.38,.06],[.38,-.53],[.38,-.26],[-.38,.33]], '#83dffc');
      face([[-.38,.42],[.38,-.17],[.38,-.08],[-.38,.51]], mint);
      vstar(0,-1,.2,mint);
      vstar(0,1,.2,mint);
    });
  }

  function illusion(index, f, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, dir = Math.sign(dx) || 1;
    const q = smooth(.22,.64,f), h = smooth(.63,.93,f), fall = 1-smooth(.64,.88,f);
    const show = envelope(f,.12,.27,.57,.75);
    const heading = atan2(dy,dx);
    const path = u => [ax+dx*u, ay+dy*u - 26*sin(PI*u)];
    const [x, y] = path(q);

    switch (index) {
      case 0: { // Shadow Step: open a pair of portals, cross the void, cut out.
        const open = envelope(f,.08,.27,.55,.8);
        for (let i=0; i<6; ++i) {
          const u = smooth(.22+i*.029, .54+i*.027, f);
          const xx = ax + u*dx, yy = ay + dy*u;
          const trail = [[xx-56*dir, yy+12+i*2], [xx-16*dir, yy+i*2], [xx+15*dir, yy-20+i*4]];
          const intensity = show * smooth(0,.23,u);
          vline(trail, navy, 11, intensity*.81);
          vbeam(trail, i%2 ? ice : lilac, 1.6, intensity);
        }
        gate(ax+29*dir, ay-12, 39*open, .38*dir, open);
        gate(bx-36*dir, by+8, 42*open, .38*dir, open);
        for (let i=0;i<3;++i) {
          const cut = phase(f,.42+i*.07,.78+i*.07);
          vcut(bx,by+i*6-6,56, i===1 ? lilac : ice, dir*(i===1 ? .7 : -.87),cut,5);
        }
        break;
      }
      case 1: { // Prism Dart: spectrum converges on a moving cut-glass tip.
        for (let i=0; i<5; ++i) {
          const bend = u => [ax+u*dx, ay+u*dy + (i-2)*20*sin(u*PI)];
          vbeam(trace(bend,Math.max(0,q-.64),q), spectrum[i], 1.6, show);
          if (i%2===0) wake(bend,q,show,spectrum[i]);
          if (h>0) {
            const angle = heading+(i-2)*.37;
            const ray = r => [bx+r*cos(angle), by+r*sin(angle)];
            vbeam([ray(h*h*114),ray(h*114)], spectrum[i], 3, 1-h);
          }
        }
        vglow(ax+q*dx,ay+q*dy,46,ice,show*.55);
        shard(ax+q*dx,ay+q*dy,heading,(19+16*q)*show,ice,show);
        break;
      }
      case 2: { // Paper Double: two cranes circle one another and fold shut.
        for (const side of [-1,1]) {
          const flight = u => [ax+dx*u, ay+dy*u+side*46*sin(tau*u)];
          const angle = atan2(dy+side*46*tau*cos(tau*q),dx);
          const [cx,cy] = flight(q);
          vglow(cx,cy,32,side>0?ice:lilac,show*.54);
          wake(flight,q,show,side>0?ice:lilac,26);
          vbeam(trace(flight,Math.max(0,q-.42),q),side>0?ice:lilac,1.35,show);
          for (let i=1; i<=6; ++i) {
            const u = Math.max(0,q-i*.055);
            shard(...flight(u),angle,11-i,side>0?ice:lilac,show*(1-i*.1));
          }
          crane(cx,cy,angle,21*(1-h),.54+.55*sin(26*f+side),show);
          if (h>0) crane(bx+side*65*h,by-h*44,side>0?-.6:PI+.6,16,.6+.4*cos(h*tau),1-h);
        }
        break;
      }
      case 3: { // Glass Waltz: three rotating lances sweep through a spiral.
        for (let i=0;i<3;++i) {
          const angle = u => u*8.2+i*tau/3;
          const spiral = u => {
            const r = 15+28*sin(u*PI)-14*u;
            return [ax+dx*u+r*cos(angle(u)), ay+dy*u+r*sin(angle(u))];
          };
          vbeam(trace(spiral,Math.max(0,q-.46),q),spectrum[i],2.5,show);
          wake(spiral,q,show,spectrum[i],21);
          vglow(...spiral(q),26,spectrum[i],show*.57);
          shard(...spiral(q),angle(q)+1.38,32*show,spectrum[i],show);
          vcut(bx,by,64,spectrum[i],i*tau/3+f*2,phase(f,.47+i*.05,.81+i*.04),4.5);
        }
        break;
      }
      case 4: { // Vanishing Act: a painted hat casts a cascade of cards.
        at(ax+dir*31,ay-19,.45*dir,show,show,()=>{
          face([[-26,-12],[26,-12],[20,20],[-20,20]],sheen(-24,0,24,0,indigo,navy,lilac,navy),ice,1.4);
          face([[-25,-8],[25,-8],[23,-1],[-23,-1]],lilac);
          vdisk(0,-12,33,7,navy);
          voval(0,-12,33,7,ice,1.4);
          vstar(0,-5,6,mint);
        });
        for (let i=0;i<7;++i) {
          const u = smooth(.14+i*.035,.53+i*.025,f);
          const a = envelope(f,.1+i*.035,.22+i*.035,.54+i*.025,.7+i*.025);
          const cx = vlerp(ax+dir*34,bx,u)+sin(PI*u)*cos(i*5)*34;
          const cy = vlerp(ay-32,by,u)-(15+i*8)*sin(PI*u);
          for(let j=0;j<5;++j) {
            const v=Math.max(0,u-.06*j);
            const xx=vlerp(ax+dir*34,bx,v)+sin(PI*v)*cos(i*5)*34;
            const yy=vlerp(ay-32,by,v)-(15+i*8)*sin(PI*v);
            vstar(xx,yy,4-j*.55,i%2?ice:lilac,v*4,a*.8);
          }
          at(cx,cy,8*u+i, a,a,()=>{
            face([[-8,-12],[8,-12],[8,12],[-8,12]], i%2?indigo:mint,ice);
            vstar(0,0,7,i%2?ice:lilac,0,1,4);
            vdisk(-5,-9,1,1,lilac);
            vdisk(5,9,1,1,lilac);
          });
        }
        for (let i=0;i<10;++i) {
          const r = 39*h;
          vdisk(bx+cos(i*2.4)*r,by+sin(i*2.4)*r*.76,18*h,20*h,i%2?lilac:indigo,fall*.54);
        }
        break;
      }
      case 5: { // Phantom Fan: lacquered pleats open and cast a crescent.
        const open = envelope(f,.07,.36,.46,.73);
        at(ax+dir*19,ay-8,heading-.49+q*.85, .7+.3*open,open,()=>{
          vglow(34,0,56,lilac,.41);
          for (let i=-6;i<6;++i) {
            const rib = (k,r) => [cos(k*.195*open)*r, sin(k*.195*open)*r];
            face([rib(i,14),rib(i,63),rib(i+1,63),rib(i+1,14)],i%2?indigo:'#4a73bd',ice,1);
            face([rib(i,49),rib(i+.5,60),rib(i+1,49),rib(i+.5,39)],i%2?ice:lilac);
            vline([[0,0],rib(i,36)],mint,.7);
            vstar(...rib(i+.5,50),3,mint);
          }
          vdisk(0,0,5,5,indigo);
          voval(0,0,5,5,ice,1.4);
        });
        for (let i=0; i<3; ++i) {
          const u = smooth(.31+i*.04,.61+i*.04,f);
          const alpha = envelope(f,.3,.41,.61+i*.04,.76+i*.04);
          const arc = trace(a=>[ax+dx*u+dir*(24+cos(a)*25-47*u),ay+dy*u+sin(a)*42],-1.2,1.2);
          vbeam(arc,i%2?lilac:ice,3,alpha);
          for (let k=0;k<arc.length;k+=4) vstar(...arc[k],4,mint,f*6,alpha);
        }
        break;
      }
      case 6: { // Mirror Maze: refract a ray down an alternating corridor.
        const nodes = [[ax,ay]];
        for (let i=0;i<5;++i) {
          const u = (i+1)/6, tilt = i%2 ? 1 : -1;
          const xx=ax+dx*u, yy=ay+dy*u+tilt*46;
          const k = envelope(f,.08+i*.045,.21+i*.045,.62,.83+i*.025);
          mirror(xx,yy,29*k,tilt*dir*.63+h*tilt,k);
          nodes.push([xx,yy]);
        }
        nodes.push([bx,by]);
        for (let i=0;i<6;++i) {
          const u = phase(f,.22+i*.07,.29+i*.07);
          const [px,py]=nodes[i], [ex,ey]=nodes[i+1];
          const end = [vlerp(px,ex,u),vlerp(py,ey,u)];
          vbeam([[px,py],end], i%2?lilac:ice, 2.9, fall*u);
          glint(...end,9,i%2?lilac:ice,fall*u);
        }
        break;
      }
      case 7: { // Shard Cyclone: a tilted vortex advances, then implodes.
        const lift = envelope(f,.06,.24,.51,.72);
        at(x,y,.26*dir,lift,lift,()=>{
          vglow(0,-8,71,lilac,.5);
          for (let i=0;i<3;++i) {
            const spiral = u => {
              const angle = tau*(1.4*u+i/3) + f*15;
              return [cos(angle)*(11+48*u), 40-88*u+sin(angle)*12];
            };
            vbeam(trace(spiral,0,1,42),i===1?lilac:ice,1.35,.86);
            for (let j=0;j<8;++j) {
              const u=(j/8+f*.86)%1;
              const a=tau*(1.4*u+i/3)+f*15;
              shard(...spiral(u), atan2(-9+12*cos(a),-(11+48*u)*sin(a)),9+u*15,spectrum[i],sin(PI*u)**.45);
            }
          }
        });
        vcut(bx,by,75,ice,-1.05,phase(f,.55,.84),7);
        break;
      }
      case 8: { // Kaleidoscope: opposing wheels of stained glass interlock.
        const size = envelope(f,.06,.31,.57,.69);
        const center = smooth(.17,.53,f);
        at(ax+dx*center,ay+dy*center,0,size+.9*h,1-h,()=>{
          for (const side of [-1,1]) {
            const r = side<0?56:33;
            for (let i=0;i<12;++i) {
              const a=i*PI/6 + side*f*2.6, col=spectrum[i%5];
              at(0,0,a,r,.93,()=>{
                face([[.07,0],[.6,-.16],[1,0],[.6,.16]],indigo,col,.028);
                face([[.3,0],[.6,-.16],[.72,0],[.6,.16]],col);
                face([[.6,0],[1,0],[.6,-.16]],mint);
                vstar(.9,0,.08,mint);
              });
            }
            voval(0,0,r,r,ice,1,.67);
          }
          glint(0,0,17,ice,1);
        });
        break;
      }
      case 9: { // Palace of Lies: a city of glass unfolds over a mirror floor.
        const rise = smooth(.12,.44,f), collapse = smooth(.56,.8,f);
        const midX=vlerp(ax,bx,.56), baseY=vlerp(ay,by,.5)+52;
        const visible=rise*(1-smooth(.66,.89,f));
        vfloor(midX,baseY,147*rise,lilac,visible);
        for (let i=-4; i<=4; ++i) {
          const peak = 119-abs(i)*14+(i%2)*8;
          const lift = smooth(.09+abs(i)*.048,.34+abs(i)*.04,f);
          const cx=vlerp(midX+i*29,bx,collapse);
          const cy=vlerp(baseY,by+23,collapse);
          const height = peak*lift*(1-.83*collapse);
          at(cx,cy,0,1,visible,()=>{
            face([[-12,0],[-12,-height*.66],[0,-height],[12,-height*.66],[12,0]], navy,ice,1.2);
            face([[0,-height],[12,-height*.66],[12,0],[0,0]],sheen(0,-height,0,0,ice,lilac,indigo,navy));
            face([[-12,-height*.66],[0,-height],[0,-height*.57]],lilac);
            for (let j=1;j<=3;++j) {
              const top = -j*height*.155;
              vline([[-7,top],[-7,top+5]],ice,2,.86);
              vline([[6,top],[6,top+5]],mint,1.6,.78);
            }
            face([[-12,0],[12,0],[0,height*.31]],'#9394ff52');
            glint(0,-height,i===0?13:7,ice,1);
          });
          const beam = smooth(.35+abs(i)*.025,.64,f);
          const tip=[cx,cy-height];
          vbeam([tip,[vlerp(cx,bx,beam),vlerp(cy-height,by,beam)]],i%2?lilac:ice,1.75,beam*fall);
        }
        gate(bx,by,55*envelope(f,.39,.58,.63,.79),0,fall);
        break;
      }
    }
  }

  function ribbon(points, width, alpha, color = ruby) {
    vline(points,velvet,width+2,alpha);
    vline(points,color,width,alpha);
    vline(points.map(([x,y])=>[x,y-width*.32]),gold,1.1,alpha);
    vline(points.map(([x,y])=>[x,y+width*.26]),blush,1.5,alpha);
  }

  function note(x,y,angle,size,alpha) {
    at(x,y,angle,size,alpha,()=>{
      vdisk(0,0,3.7,2.65,gold);
      vline([[3,0],[3,-12],[9,-9],[8,-7]],gold,1.85);
      vstar(3,-12,2.6,silk);
    });
  }

  function bell(x,y,angle,size,alpha) {
    at(x,y,angle,size,alpha,()=>{
      voval(0,-19,5,6,gold,3);
      vdisk(0,14,5,5,gold);
      g.beginPath();
      g.moveTo(-19,11);
      g.bezierCurveTo(-9,-1,-15,-17,0,-17);
      g.bezierCurveTo(15,-17,9,-1,19,11);
      g.closePath();
      g.fillStyle=sheen(-18,0,18,0,'#d97439',gold,'#fff5b5',gold,'#ba4c36');
      g.fill();
      g.strokeStyle=gold;
      g.lineWidth=2.5;
      g.stroke();
      vline([[-8,-1],[-6,-9],[-2,-13]],silk,2);
      vdisk(0,11,19,3.8,velvet);
      voval(0,11,19,3.8,gold,2);
      vheart(2,0,10,blush);
      vheart(2,0,5,silk);
    });
  }

  function charms(index, f, ax, ay, bx, by) {
    const dx = bx-ax, dy = by-ay, dir = Math.sign(dx) || 1;
    const q = smooth(.2,.64,f), h = smooth(.63,.94,f);
    const show = envelope(f,.1,.24,.62,.76);
    const path = u => [ax+dx*u, ay+dy*u-36*sin(PI*u)];
    const [x,y] = path(q);
    const stream = (range, color = gold, width = 2.3) => {
      const start = Math.max(0,q-range);
      vbeam(trace(path,start,q),color,width,show);
      wake(path,q,show,blush,35);
      vglow(x,y,32,blush,.42*show);
      for (let i=0;i<11;++i) {
        const u = vlerp(q,start,i/11), [cx,cy]=path(u);
        vstar(cx,cy+9*sin(i*2.4+f*13),5-i*.38,silk,f*3,show);
      }
    };
    switch (index) {
      case 0: { // Cinder Ward: a heart-forged shield discharges three embers.
        const aura = envelope(f,.04,.27,.6,.95);
        at(ax,ay,0,aura,aura,()=>{
          const shield=[[-35,-28],[0,-39],[35,-28],[32,10],[22,28],[0,45],[-22,28],[-32,10]];
          face(shield,'#9b233856',gold,2);
          face(shield.map(([x,y])=>[x*.86,y*.86]),'#ff914020',blush,1.2);
          for (const side of [-1,1]) {
            for (let i=0;i<5;++i) {
              petal(side*(32-i*3),5+i*6,side*.34-PI/2,11,i%2?gold:blush);
            }
          }
          vflames(0,26,f*1600,'#ff914a',.8,18,34);
          vheart(0,-7,21,ruby);
          vheart(0,-7,15,gold);
          glint(0,-8,7,silk,1);
        });
        for (let i=-1;i<=1;++i) {
          const arc = u => [ax+dx*u, ay+dy*u+i*31*sin(u*PI)];
          vbeam(trace(arc,Math.max(0,q-.36),q),i?gold:blush,2,show);
          wake(arc,q,show,i?gold:blush,24);
          glint(...arc(q),12,i?gold:blush,show);
        }
        break;
      }
      case 1: { // Rose Kiss: a blooming rose leaves a spray of tiny hearts.
        stream(.45,blush);
        for (let i=0; i<10; ++i) {
          const u = Math.max(0,q-i*.054), [cx,cy]=path(u);
          vheart(cx,cy+17*sin(PI*u)*sin(i*2.1+f*9),12-i,i%2?gold:blush,show);
        }
        rose(x,y,f*4,show*(13+q*19),show);
        vheart(bx,by,47*h,blush,1-h);
        vheart(bx,by,39*h,velvet,1-h);
        vheart(bx,by,31*h,gold,1-h);
        break;
      }
      case 2: { // Ribbon Snare: wrap from toe to crown, then tie a bow.
        const k = smooth(.17,.49,f);
        const weave = u => [ax+u*dx, ay+u*dy+29*sin(u*PI*3)-10*u];
        ribbon(trace(weave,Math.max(0,k*1.8-.95),k),7,show);
        wake(weave,k,show,gold,23);
        const knot = envelope(f,.44,.59,.7,.92);
        const wind = smooth(.34,.64,f);
        const wrap = u => [bx+sin(u*tau*2.8)*(52-19*wind), by+35-u*66+cos(u*tau*2.8)*9];
        if(wind>0) ribbon(trace(wrap,0,wind,74),7,1-h);
        for (const side of [-1,1]) {
          ribbon(trace(u=>[bx+side*32*sin(u*PI),by-19-13*sin(u*PI)-10*sin(u*tau)]),7,knot);
          ribbon(trace(u=>[bx+side*(21*u+7*sin(7*u)),by-19+43*u]),6,knot);
        }
        rose(bx,by-19,0,10*knot,knot);
        break;
      }
      case 3: { // Honey Chime: the bell swings and three pitched waves travel.
        bell(ax+dir*36,ay-25,.53*sin(22*f),1.28*show,show);
        for (let i=0;i<3;++i) {
          const u = smooth(.16+i*.09,.53+i*.09,f);
          const a = envelope(f,.15+i*.09,.28+i*.09,.54+i*.09,.76+i*.09);
          const cx = vlerp(ax+dir*36,bx,u), cy=vlerp(ay-25,by,u);
          for(let j=0;j<3;++j) {
            const r = 16+u*25-j*4;
            voval(cx,cy,r*.47,r,j?gold:blush,1.7-j*.44,a,-.34*dir);
          }
          for (let j=0;j<4;++j) {
            const angle=f*7+j*PI/2;
            note(cx+cos(angle)*23,cy+sin(angle)*37,.4*sin(angle),.84,a);
          }
        }
        break;
      }
      case 4: { // Lotus Wish: luminous pond and two unfolding petal crowns.
        const open = smooth(.3,.62,f);
        stream(.65);
        glint(x,y,17,gold,show);
        for (let i=0;i<4;++i) {
          const u=phase(f,.21+i*.09,.7+i*.09);
          voval(bx,by+31,92*u,18*u,i%2?gold:blush,1.6,sin(u*PI));
        }
        at(bx,by+31,0,open,1-h,()=>{
          for (let i=-4; i<=4; ++i) {
            const angle = -PI/2+i*.386*open;
            const reach = 46-abs(i)*2;
            petal(cos(angle)*reach*.41,sin(angle)*reach*.41,angle,reach*1.34,i%2?ruby:velvet);
          }
          for (let i=-3;i<=3;++i) {
            const angle=-PI/2 + i*.59*open;
            petal(cos(angle)*14,sin(angle)*14,angle,34,i%2?blush:ruby);
          }
          for (let i=-4;i<=4;++i) {
            const cy = -55+abs(i)*8;
            vline([[0,0],[i*6,cy]],gold,1.1,.84);
            glint(i*6,cy,4,gold,1);
          }
        });
        if(h>0) vbeam([[bx,by+26],[bx,by-98*h]],blush,7,1-h);
        break;
      }
      case 5: { // Love Letter: a wax seal breaks, releasing a fan of hearts.
        stream(.6,blush,1.6);
        const open=smooth(.49,.67,f);
        at(x,y,.29*sin(q*tau),show*1.13,show,()=>{
          face([[-21,-14],[21,-14],[21,14],[-21,14]],blush,velvet);
          for (const side of [-1,1]) {
            for (let i=0;i<3;++i) {
              const angle = -.65+.33*i+.42*sin(f*26);
              const length = 22-4*i;
              const px = side*(20+.42*length*cos(angle));
              const py = -4+6*i+.42*length*sin(angle);
              petal(px,py,side>0?angle:PI-angle,length,i%2?gold:silk);
            }
          }
          face([[-21,-14],[0,1],[21,-14],[21,14],[-21,14]],silk,gold);
          face([[-21,14],[0,-1],[21,14]],silk,gold);
          face([[-21,-14],[0,3-open*34],[21,-14]],sheen(0,-17,0,2,silk,blush),gold);
          vdisk(0,2-open*27,6,6,ruby);
          vheart(0,2-open*27,5,silk);
        });
        for (let i=-3;i<=3;++i) {
          const u = phase(f,.55+.013*abs(i),.88+.03*abs(i));
          const angle = -PI/2+i*.83;
          const xx = bx+cos(angle)*87*u, yy=by+sin(angle)*73*u+34*u*u;
          vglow(xx,yy,25,blush,sin(u*PI)*.54);
          vheart(xx,yy,23*sin(PI*u),i%2?ruby:gold);
          vheart(xx,yy,18*sin(PI*u),i%2?blush:silk);
        }
        break;
      }
      case 6: { // Thorn Waltz: paired climbing briars, thorns and delayed buds.
        const grow=smooth(.08,.63,f);
        for (const side of [-1,1]) {
          const vine = u=>[
            ax+dx*u+side*13*sin(4*PI*u),
            ay+dy*u+side*32*sin(3*PI*u)
          ];
          const points=trace(vine,0,grow,78);
          vline(points,velvet,6,1-h);
          vline(points,ruby,3.8,1-h);
          vline(points,gold,1,1-h);
          for (let i=1;i<17;++i) {
            const u=i/17, [cx,cy]=vine(u);
            const bloom=smooth(u-.03,u+.06,grow);
            if(i%3===0) rose(cx,cy,i+side*f,10*bloom,1-h);
            else at(cx,cy,i*2.4+f*side,bloom,1-h,()=>{
              face([[-5,0],[5,0],[12,-13]],ruby,gold);
            });
          }
          const [cx,cy]=vine(grow);
          vglow(cx,cy,32,blush,.5*show);
          rose(cx,cy,f*side*6,(9+grow*9)*show,show);
          vcut(bx,by,58,blush,side*(.56+f*.49),phase(f,.51,.84),4);
        }
        break;
      }
      case 7: { // Heartstrings: a plucked array resolves into a single chord.
        const pluck = smooth(.21,.63,f);
        const arc = (u,i) => [
          ax+dx*u, ay+dy*u+i*10*cos(PI*u)*(1-h)
            + 12*sin(PI*u)*sin(14*(u-pluck)+i*.29)*show
        ];
        for (let i=-3;i<=3;++i) {
          const a = envelope(f,.06,.22,.61,.9);
          const length=smooth(.09,.4,f);
          const u=clamp(pluck-.035*abs(i));
          vline(trace(k=>arc(k,i),0,length,56),i%2?blush:gold,i%2?1.35:1.8,a);
          const [cx,cy]=arc(u,i);
          glint(cx,cy,7,gold,a);
          if(i%2) note(cx,cy,.16*i,.97,a);
          else vheart(cx,cy,12,ruby,a);
        }
        for (const side of [-1,1]) {
          const a=side>0 ? envelope(f,.3,.43,.67,.89) : envelope(f,.1,.34,.67,.89);
          const xx=side>0?bx:ax, yy=side>0?by:ay;
          const brace=trace(u=>[xx+side*19*sin(PI*u),yy-39+u*78]);
          vbeam(brace,gold,3,a);
          rose(xx,yy-39,-.3,8,a);
          rose(xx,yy+39,.3,8,a);
        }
        break;
      }
      case 8: { // Velvet Vow: two gem-set bands entwine and tighten.
        const arc=smooth(.17,.56,f);
        const centerX=ax+dx*arc, centerY=ay+dy*arc;
        const twist=sin(f*tau)*.66;
        for(const side of [-1,1]) {
          const xx=centerX+side*(13+16*sin(PI*arc))*(1-h);
          const yy=centerY+side*20*sin(PI*arc);
          const size=envelope(f,.04,.24,.59,.81);
          at(xx,yy,side*(.66+twist),size,size,()=>{
            voval(0,0,29,41,velvet,7);
            voval(0,0,29,41,gold,5);
            voval(0,0,29,41,silk,1.3);
            for (let i=0;i<12;++i) {
              const angle=i*PI/6+f*3;
              vdisk(29*cos(angle),41*sin(angle),1.5,1.5,ruby);
            }
            glint(0,-41,13,blush,.87);
            face([[-10,-42],[0,-53],[10,-42],[0,-32]],ruby,gold,2);
            face([[-8,-42],[0,-51],[0,-41]],blush);
          });
        }
        const seal=envelope(f,.44,.61,.68,.92);
        vheart(bx,by,38*seal,gold);
        vheart(bx,by,31*seal,ruby);
        vheart(bx,by,18*seal,blush);
        break;
      }
      case 9: { // Moonlit Masque: velvet swags part to reveal a feathered mask.
        const stage=envelope(f,.03,.2,.71,.96);
        const reveal=smooth(.13,.46,f);
        const cy=by-12;
        for(const side of [-1,1]) {
          const curtainX=bx+side*(24+68*reveal);
          at(curtainX,cy,0,1,stage,()=>{
            g.scale(side,1);
            for (let i=0;i<5;++i) {
              const x0=i*10;
              const hem=59-abs(2-i)*6+sin(f*10+i)*3;
              const fold=trace(u=>[x0-38*(1-u)**3-15*u*u,-90+(hem+90)*u]);
              vline(fold,i%2?velvet:'#a5265c',13);
              vline(fold,blush,.85,.71);
              vstar(x0-15,hem,4,gold);
            }
            ribbon(trace(u=>[-2+43*u,7+9*sin(u*PI)]),5,1,gold);
            rose(17,15,.13,12,1);
          });
        }
        const moon=44*reveal;
        vglow(bx,cy,moon*1.9,gold,stage*.41);
        vdisk(bx,cy,moon,moon,silk,stage*.85);
        voval(bx,cy,moon+6,moon+6,gold,1.25,stage);
        const maskTravel=smooth(.13,.59,f);
        const maskX=vlerp(ax,bx,maskTravel),maskY=vlerp(ay,by,maskTravel)-sin(maskTravel*PI)*36;
        at(maskX,maskY,.19*sin(maskTravel*tau),(.54+.65*maskTravel)*stage,stage,()=>{
          for (const side of [-1,1]) {
            at(0,0,0,1,1,()=>{
              g.scale(side,1);
              for (let i=0;i<6;++i) {
                const angle = -1.22+i*.267+.12*sin(f*7);
                petal(24+14*cos(angle),-9+18*sin(angle),angle,38-i*2,i%2?blush:ruby);
              }
              face([[0,-10],[17,-20],[40,-11],[28,9],[13,14],[0,19]],sheen(0,-17,22,14,ruby,velvet,'#411837',ruby),gold,1.7);
              face([[5,-3],[14,-9],[28,-7],[19,2],[10,3]],silk,blush,1);
              for (let j=0;j<5;++j) vdisk(9+j*4,11-j,1.3,1.3,gold);
              rose(32,-12,f,8,1);
            });
          }
          vheart(0,-10,10,gold);
          glint(0,-11,5,silk,1);
        });
        for (let i=0;i<14;++i) {
          const angle=i*tau/14+f;
          const r=55+23*h;
          glint(bx+cos(angle)*r,cy+sin(angle)*r,5,gold,stage*reveal);
        }
        break;
      }
    }
  }

  return function drawMirage14(s, f, t, ax, ay, bx, by) {
    const isCharm = s.branch === 'charms';
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (f < .38) motes(f, ax, ay, bx, by, isCharm, s.index);
    (isCharm ? charms : illusion)(s.index, f, ax, ay, bx, by);
    if (f >= .58) motes(f, ax, ay, bx, by, isCharm, s.index);
    g.restore();
  };
})();
