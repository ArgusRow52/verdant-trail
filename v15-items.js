/* Original jewel illustrations for Verdant Trail. The atlas stores templates,
   not SVG nodes. Each copy gets its own paint IDs, even across multiple grids. */
const relicAtlas15 = (() => {
  const stops = colors => colors.split(' ').map((c,i,a) =>
    `<stop offset="${i / (a.length-1)}" stop-color="#${c}"/>`).join('');
  const metal = (id,colors,axis='x1=".22" y1="0" x2=".67" y2="1"') =>
    `<linearGradient id="@${id}" ${axis}>${stops(colors)}</linearGradient>`;
  const gem = (id,colors,axis='cx=".32" cy=".23" r=".8"') =>
    `<radialGradient id="@${id}" ${axis}>${stops(colors)}</radialGradient>`;
  const gold = metal('gold','fff9c9 ffdc72 ae5d22 ffe995 c08435 633025 f1c960');
  const silver = metal('silver','d6fbff ffffff b9d1df 7e8dab 424467 9298b3');
  const glow = (color,x,y,r,opacity=.6) =>
    `<circle transform="translate(${x} ${y}) scale(${r})" r="1" fill="url(#@${color})" opacity="${opacity}"/>`;
  const halo = (id,c) =>
    `<radialGradient id="@${id}"><stop stop-color="#${c}"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient>`;
  const glint = (x,y,size=1,color='#fff9cc') =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M0 -10L1.45 -1.7 8 0 1.45 1.7 0 10 -1.45 1.7 -8 0 -1.45 -1.7Z" fill="${color}"/>`;
  const diamond = (x,y,w,h,fill) =>
    `<path d="M${x} ${y-h}l${w} ${h} -${w} ${h} -${w} -${h}Z" fill="${fill}"/>`;
  const reflection = `<path d="M22 35Q31 10 60 18Q37 17 30 36Q27 43 23 41Q20 40 22 35" fill="#fff" opacity=".73"/>
    <path d="M18 48Q23 71 56 81Q32 80 22 66Z" fill="#fff" opacity=".24"/>`;
  const jewel = (x,y,r) =>
    `<g transform="translate(${x} ${y}) scale(${r/10})">
      <path d="M0 -11L9 -4V4L0 11 -9 4V-4Z" fill="#7322a5" stroke="url(#@gold)" stroke-width="2.8"/>
      <path d="M0 -9L-8 -3 -3 2 0 -3 4 3 8 -3Z" fill="#e8acff"/>
      <path d="M0 -8L-3 1 0 8 4 0Z" fill="#bc64ff"/>
      <path d="M-8 3L-3 1 0 9 7 3 4 0 8 -3 8 4 0 10 -8 4Z" fill="#3c166c"/>
      <path d="M-7 -3L0 -8 -2 -4 -5 -1Z" fill="#fff6ff"/>
    </g>`;
  const atlas = Object.create(null);
  const add = (id,defs,body) => {
    atlas[id]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" stroke="none" stroke-linejoin="round" stroke-linecap="round">
      <defs>${defs}</defs>${body}</svg>`;
  };

  add('potion', gold+silver+halo('rose','ff2151')+
    metal('glass','fcfcff90 98dbff73 1d24557b 887aaf7d c5f2ff9e')+
    gem('ruby','ffdda8 ff5751 dd083b 740831 280d26 ff527d','cx=".34" cy=".28" r=".98"')+
    metal('cork','4f1f1a c9823d eba55e 7d3822 40191c','x2="1" y2="0"'),
    glow('rose',42,62,37,.4)+
    `<g transform="rotate(18 50 50)">
      <path d="M39 12L60 12 58 29H41Z" fill="url(#@cork)" stroke="#4a2824" stroke-width="2"/>
      <ellipse cx="49.5" cy="12" rx="10.5" ry="3.7" fill="#edb27c" stroke="#6c3923" stroke-width="1.6"/>
      <path d="M43 11L45 11M51 13L53 12M49 10L51 10" stroke="#a25229" stroke-width="1.6"/>
      <path d="M39 22H60L59 35 77 45 85 61 79 80 63 91H36L20 80 14 61 22 45 40 35Z"
        fill="#100d28" fill-opacity=".53" stroke="#111727" stroke-width="4.6"/>
      <path d="M39 22H60L59 35 77 45 85 61 79 80 63 91H36L20 80 14 61 22 45 40 35Z"
        fill="url(#@glass)" stroke="url(#@silver)" stroke-width="2.5"/>
      <path d="M19 59Q30 50 46 48Q64 45 71 41L76 49 81 62 75 77 62 87H37L24 78Z"
        fill="url(#@ruby)" stroke="#ff7180" stroke-width="1.4"/>
      <path d="M20 58Q28 51 47 47T72 42Q69 48 48 52T20 58" fill="#ff9385" stroke="#fff8ba" stroke-width="1.2"/>
      <path d="M24 47L36 52 30 71 36 87 21 77 15 61ZM67 42L76 46 84 61 77 79 63 89 71 69Z" fill="#ffc9db" opacity=".24"/>
      <path d="M22 76L38 79 50 87 72 73 62 88 37 89Z" fill="#ff3968" opacity=".87"/>
      <path d="M43 27V39L28 47 22 60 25 70" fill="none" stroke="white" stroke-opacity=".85" stroke-width="3.6"/>
      <path d="M61 38L73 48 78 60M22 81L36 90H56" fill="none" stroke="#eaffff" stroke-width="1.9"/>
      <g fill="#ffeec7"><circle cx="35" cy="59" r="2.9"/><circle cx="61" cy="76" r="2.5"/><circle cx="65" cy="57" r="1.7"/><circle cx="39" cy="73" r="1.4"/></g>
      <path d="M34 20Q50 25 65 20V29Q54 34 34 29Z" fill="url(#@gold)" stroke="#54241d" stroke-width="1.7"/>
      <ellipse cx="49.5" cy="20" rx="15.5" ry="3.1" fill="none" stroke="#ffe99d" stroke-width="2"/>
      <path d="M37 32Q50 38 62 32" stroke="url(#@gold)" stroke-width="5" fill="none"/>
      <path d="M38 35L48 49 61 35" fill="none" stroke="#f9d880" stroke-width="1.6"/>
      <path d="M49 44L63 62 49 80 35 62Z" fill="#830d2d" stroke="url(#@gold)" stroke-width="3"/>
      <path d="M46 53H52V59H58V65H52V71H46V65H40V59H46Z" fill="#fff7cc"/>
    </g>`+glint(19,45,.74,'#f2fdff')+glint(77,22,.55)+glint(65,79,.45));

  function captureOrb(rare) {
    const enamel = rare?'d2fdff 48bdff 2263ea 123298 091034 5e72d7':'ffe3ab ff7462 e62934 8b1028 300e22 f54b46';
    const metalFill=rare?'url(#@gold)':'url(#@silver)';
    const stone=rare?'#0b397a':'#6f1220';
    const trim=rare?'#ffe193':'#fff7de';
    const gemColor=rare?'#00edff':'#ff6364';
    add(rare?'rare':'ball',gold+silver+gem('orb',enamel,'cx=".3" cy=".18" r=".88"')+
      halo('glint',gemColor.slice(1)),
      `<circle cx="50" cy="51" r="39" fill="#0b1022" stroke="#161523" stroke-width="3.3"/>
      <circle cx="50" cy="51" r="38" fill="url(#@orb)" stroke="${metalFill}" stroke-width="2.2"/>
      ${reflection}
      <path d="M16 39Q47 29 69 17M72 22Q60 34 60 50M46 70Q26 66 13 51" stroke="#371731" stroke-opacity=".54" stroke-width="1.6" fill="none"/>
      <path d="M11 51Q20 63 43 66Q60 67 73 50L89 42C90 70 77 88 50 91C32 90 12 76 11 51Z"
        fill="${metalFill}" stroke="#1c1829" stroke-width="2.3"/>
      <path d="M13 52Q38 74 60 61L82 46Q78 59 60 68T24 66L13 58Z" fill="#1e1a36"/>
      <path d="M18 67Q36 84 61 77Q48 91 29 80Z" fill="${trim}" opacity=".7"/>
      <path d="M21 74Q35 84 51 84M64 81Q79 76 84 60" stroke="#fff" stroke-width="1.6" fill="none" opacity=".82"/>
      ${rare ? `<path d="M60 55Q79 36 88 15L90 35 86 47 95 38Q87 56 67 63M46 62Q21 56 7 30L9 43 4 40Q10 60 44 71Z"
        fill="url(#@gold)" stroke="#432522" stroke-width="2"/>
      <path d="M84 30L65 55 86 40M16 46L32 59 19 55" fill="#fff9af"/>` :
        `<path d="M13 40C36 60 78 43 79 25Q89 32 89 41Q85 58 61 66L43 65Q82 55 82 33C76 56 32 61 13 48Z"
          fill="#232438" stroke="url(#@silver)" stroke-width="2"/>
        <path d="M19 45Q50 61 77 38" fill="none" stroke="#ffdb87" stroke-width="1.8"/>`}
      <g transform="translate(${rare?54:59} ${rare?56:55}) rotate(${rare?10:21})">
        <path d="M0 -23L8 -9 18 -4 14 12 0 24 -14 12 -18 -4 -8 -9Z" fill="#1a1730" stroke="#1d1521" stroke-width="3.6"/>
        <path d="M0 -23L8 -9 18 -4 14 12 0 24 -14 12 -18 -4 -8 -9Z" fill="url(#@gold)" stroke="${trim}" stroke-width="1.2"/>
        <path d="M0 -15L11 0 0 17 -11 0Z" fill="${stone}" stroke="#433037" stroke-width="2"/>
        ${glow('glint',0,0,14,.92)}
        <path d="M0 -11L3 -2 9 0 3 2 0 11 -3 2 -9 0 -3 -2Z" fill="#fff"/>
      </g>
      ${glint(26,27,.76)}${glint(77,70,.55,trim)}${glint(73,19,.31)}`);
  }
  captureOrb(false);
  captureOrb(true);

  add('stone', halo('sun','ffd21a')+gem('amber','fffdd9 ffe64d f48a0a 932705'),
    glow('sun',53,49,45,.61)+
    `<g stroke="#ffde49" stroke-width="1.35" fill="none"><circle cx="51" cy="50" r="34" opacity=".48"/>
    <path d="M36 35L24 23 23 36 7 29M62 66L70 81 75 73 82 85M65 45L88 36 79 48 96 44M29 70L16 81 12 68"/></g>
    <path d="M20 40L51 13 75 10 82 39 67 72 43 91 19 83 13 59Z" fill="url(#@amber)" stroke="#4a2320" stroke-width="3"/>
    <path d="M20 40L52 14 75 11 82 39 67 72 43 91 19 83 13 59Z" fill="none" stroke="#ffed80" stroke-width="1.4"/>
    <path fill="#fff491" d="M21 40L52 15 73 12 49 28 38 45 21 61Z"/>
    <path fill="#de6800" d="M20 81L14 59 21 40 23 65 41 88Z"/>
    <path fill="#ffc113" d="M24 66L38 45 51 29 75 11 65 42 46 73 41 87Z"/>
    <path fill="#a84c00" d="M67 70L82 39 74 12 68 42 51 67 58 71Z"/>
    <path fill="#f8ac26" d="M74 12L82 40 69 47 61 42Z"/>
    <path fill="#fffaca" d="M43 89L49 71 66 70ZM21 41L18 60 14 58ZM56 17L48 29 72 12Z"/>
    <path fill="none" stroke="#fffccb" stroke-width="1.35" d="M22 42L48 29 68 43 46 71 23 65"/>
    <path fill="#9d4707" d="M66 19L31 54 44 54 27 83 68 42 51 43Z"/>
    <path fill="#fffeee" d="M66 16L29 51 45 51 27 81 66 41 51 41Z"/>`+
    glint(66,17,1.05)+glint(24,66,.72)+glint(82,59,.51)+glint(31,23,.42));

  function stack(x,y,count) {
    let coins='';
    for(let j=0;j<count;j++){
      const dx=(j%3)*1.5;
      coins+=`<g transform="translate(${dx} ${-j*8})">
        <path d="M-21 -1V7A21 7 0 0 0 21 7V-1Z" fill="url(#@side)" stroke="#4b220e" stroke-width="1.8"/>
        <path d="M-18 3V9M-13 6V11M-7 7V13M0 7V13M7 7V12M13 5V11M18 3V9" stroke="#5b2e16" opacity=".56" stroke-width="1.2"/>
        <ellipse rx="21" ry="7.6" fill="url(#@face)" stroke="#572c1b" stroke-width="1.6"/>
        <ellipse rx="16.5" ry="5.5" fill="none" stroke="#ffffad" stroke-width="1.2"/>
        ${diamond(0,0,9,4,'#a96013')}${diamond(0,-1,5,2.7,'#fee075')}
      </g>`;
    }
    return `<g transform="translate(${x} ${y})">${coins}</g>`;
  }
  add('coins',gold+metal('face','fff6b7 ffda6b de7b0b 94430d ffd74d')+
    metal('side','965219 ffe796 eca62b 814225 66301b bf7326 fff08c','x2="1" y2="0"'),
    stack(33,67,7)+stack(67,71,4)+stack(33,78,2)+
    `<g transform="translate(60 63) rotate(22)">
      <ellipse cx="4" rx="20" ry="24" fill="url(#@gold)" stroke="#371c1f" stroke-width="2.8"/>
      <ellipse rx="19.5" ry="24" fill="url(#@face)" stroke="#f7c75f" stroke-width="2"/>
      <ellipse rx="16" ry="20.5" fill="none" stroke="#8e421e" stroke-width="1.2"/>
      <ellipse rx="14" ry="18.7" fill="none" stroke="#fff3a7" stroke-width="1.3" stroke-dasharray="1.2 3"/>
      <path d="M0 -15L5 -4 11 0 5 4 0 15 -5 4 -11 0 -5 -4Z" fill="#97400f" stroke="#fff4bd" stroke-width="1.6"/>
      ${diamond(0,0,4,8,'#ffc440')}
    </g>`+glint(19,17,1.05)+glint(75,50,.64)+glint(14,80,.55));

  add('key',gold+metal('rod','81431d ffe097 fff8e1 d7983a 5e2b24','x2="1" y2="0"')+halo('aura','a345ff'),
    glow('aura',66,32,33,.62)+
    `<g transform="rotate(45 50 50)">
      <path d="M44 45H56V75H69V85H62V81H55V88H65V99H56V95H52L49 106 44 102Z"
        fill="url(#@rod)" stroke="#42201b" stroke-width="2.6"/>
      <path d="M46 54V100L49 102 50 57" fill="#fff7b3"/>
      <path d="M55 76H67V80M54 90H63V96" fill="none" stroke="#ffdc75" stroke-width="2.2"/>
      <path d="M27 23L27 13 36 8 43 8 50 -5 57 8 64 8 73 13 73 23 79 27 70 41 58 44 56 52 44 52 42 44 30 41 21 27Z
        M30 26L34 33 41 35 38 15 32 19Z M59 35L67 33 70 26 68 19 62 15Z"
        fill="url(#@gold)" fill-rule="evenodd" stroke="#41241e" stroke-width="2.15"/>
      <path d="M24 26L29 24 29 15 36 11 44 10 50 -2 56 10 66 11 71 14M42 41L51 46 60 41"
        fill="none" stroke="#fffbc3" stroke-width="1.7"/>
      ${jewel(50,24,13)}
      <path d="M41 51H59M42 58H58M42 68H58" fill="none" stroke="#50201e" stroke-width="6"/>
      <path d="M41 50H59M42 57H58M42 67H58" fill="none" stroke="#ffde84" stroke-width="3.6"/>
      ${diamond(50,5,3,5,'#722495')}
    </g>`+glint(65,22,1.08)+glint(36,59,.71)+glint(19,82,.42));

  const spine=`<g stroke="#180f28" stroke-width="2">
      <path d="M43 83Q9 77 5 42L18 52Q11 35 16 16L40 39 29 64Z" fill="url(#@onyx)"/>
      <path d="M9 49L28 61 20 60 27 74M18 21L38 41 25 47Z" fill="#8e50bc" stroke="none"/>
      <path d="M17 21L18 34 27 50M9 48L19 58 25 58" fill="none" stroke="#f2a8ff" stroke-width="1.5"/>
    </g>`;
  add('core',halo('aura','bf00fa')+halo('blood','ff0e44')+
    metal('onyx','c9a8ec 342148 0c0a1b 58345e 150f2b')+
    gem('eye','02010e 0c0625 330a27 a40c45 e91b44 29091c','cx=".48" cy=".52" r=".55"'),
    glow('aura',50,51,47,.77)+
    `<g fill="#ca72ff" opacity=".92">
      <path d="M39 37Q19 15 37 8Q35 21 45 20L54 2Q53 20 64 18L71 9Q72 26 60 36Z" fill="#7d32bd"/>
      <path d="M43 29Q37 19 47 12L48 20 53 13 57 27 64 23 61 35Z"/>
      <path d="M13 70L7 76 4 66ZM91 33L94 19 86 26ZM9 26L5 17 12 21Z"/>
    </g>
    ${spine}<g transform="translate(100 0) scale(-1 1)">${spine}</g>
    <path d="M50 15L67 31 79 40 78 66 63 80 50 96 37 80 22 66 21 40 33 31Z"
      fill="url(#@onyx)" stroke="#be7699" stroke-width="1.4"/>
    <circle cx="50" cy="52" r="26" fill="url(#@eye)" stroke="#ff4869" stroke-width="2"/>
    <path d="M28 42Q54 33 70 59L65 54Q50 54 43 69L42 61Q34 59 28 42Z" fill="#ae0b41"/>
    <path d="M26 51Q47 35 74 50Q50 72 26 51Z" fill="#ff315f"/>
    ${glow('blood',50,51,29,.6)}
    <path d="M31 50Q50 40 70 50Q53 65 31 50Z" fill="#ffac91"/>
    <path d="M50 32L58 51 50 71 42 51Z" fill="#130c1c" stroke="#ffd59f" stroke-width="1.8"/>
    ${diamond(50,51,2.6,9,'#ff3058')}
    <path d="M28 59L20 53Q18 76 43 80L33 71 36 65Z M72 59L80 53Q82 76 57 80L67 71 64 65Z" fill="url(#@onyx)" stroke="#bc71cb" stroke-width="1.5"/>
    <path d="M20 44L12 37 17 47 28 51M80 44L88 37 83 47 72 51" fill="#ff97c7"/>
    ${jewel(50,81,6)}${glint(69,34,.71,'#ffccc5')}${glint(35,53,.52,'#fff')}${glint(16,28,.47,'#eccaff')}`);
  const fireGold=metal('fireGold','8a2619 ff9034 fff8ad f9952a 962522')+halo('burn','ff5817');
  const flameGem=`<path d="M48 5 Q77 25 66 46 L79 30 C113 92 45 108 20 73 Q7 56 31 28 L34 47 Q52 31 48 5Z" fill="url(#@fireGold)" stroke="#ffc468" stroke-width="2"/>
    <path d="M51 29 Q56 47 70 59 Q78 84 50 87 Q21 82 32 57 L39 64Z" fill="#bd2416"/>
    <path d="M51 45L62 68 50 84 40 67Z" fill="#fff097"/>`;
  add('firecore',fireGold,glow('burn',50,50,49)+flameGem+glint(64,29,9));
  add('firekey',fireGold,glow('burn',43,39,38)+`<g transform="rotate(36 50 50)"><path d="M45 31H55V76H67V83H56V89H64V96H45Z" fill="url(#@fireGold)" stroke="#ffda80" stroke-width="2"/><g transform="translate(23 0) scale(.54)">${flameGem}</g></g>`);
  let serial=0;
  return id => (atlas[id] || '').replaceAll('@','vt-relic-'+(++serial)+'-');
})();
function relicIcon(id) {
  return relicAtlas15(id);
}

/* Single-color silhouettes are readable both on the dark wheel and on
   the gold active sector. All holes are cut with the even-odd fill rule. */
const battleMarks15 = {
  bag:'M10 8V6Q10 3 13 3H19Q22 3 22 6V8L28 11V26L24 29H8L4 26V11ZM13 8H19V6H13ZM7 13V16L13 18V21H19V18L25 16V13L19 15V13H13V15ZM15 16H17V19H15ZM7 20V25L9 26H11V21ZM25 20V25L23 26H21V21Z',
  swap:'M3 18Q1 5 17 6V2L26 9 17 16V12Q8 11 3 18ZM29 14Q31 27 15 26V30L6 23 15 16V20Q24 21 29 14Z',
  back:'M2 15L15 3V10H21Q30 10 30 20V28Q26 18 19 18H15V25Z',
  run:'M22 2A3.6 3.6 0 1 0 22.1 2ZM17 8L23 10 25 14 30 12 31 15 23 18 20 14 17 19 22 22 20 31 16 30 17 24 12 22 9 27 1 26 1 23 7 23 11 16 14 12 10 12 6 17 3 15 8 8Z',
  fight:'M29 2L26 12 15 22 18 25 16 27 11 23 6 29 2 30 3 26 9 20 5 15 7 13 10 16 20 5ZM25 6L12 18 13 19Z',
  flame:'M16 1Q26 7 23 16Q26 15 26 11C34 21 25 30 16 30C5 30 1 19 8 10Q8 14 11 15Q9 9 16 1ZM16 27C23 25 19 20 16 15Q15 20 12 22Q11 26 16 27Z',
  ghost:'M4 28V14C4 -1 28 -1 28 14V28L22 24 16 30 10 24ZM8 12Q9 20 14 16L14 14ZM24 12Q23 20 18 16L18 14ZM13 22L16 19 19 22Z',
  electric:'M19 1L3 18H13L9 31 29 11H18Z M7 4L2 12 11 4Z M25 28L30 20 21 28Z',
  fairy:'M16 2L20 12 30 16 20 20 16 30 12 20 2 16 12 12ZM16 11L13 16 16 21 19 16ZM5 1L7 5 11 6 7 7 5 11 4 7 1 6 4 5ZM26 21L27 25 31 26 27 27 26 31 24 27 21 26 24 25Z',
  steel:'M8 3H24L31 16 24 29H8L1 16ZM12 8L7 16 12 24H20L25 16 20 8ZM16 10L21 16 16 22 11 16Z',
  normal:'M16 3A13 13 0 1 1 15.9 3ZM16 7A9 9 0 1 0 16.1 7ZM16 10L22 16 16 22 10 16Z',
  dark:'M20 2A14 14 0 1 0 30 19Q13 25 20 2ZM25 4L27 9 31 11 27 12 25 17 23 12 19 11 23 9Z',
  psychic:'M1 16Q16 -2 31 16Q16 34 1 16ZM16 9A7 7 0 1 1 15.9 9ZM16 12A4 4 0 1 0 16.1 12ZM10 5L16 1 22 5 16 3ZM10 27L16 31 22 27 16 29Z',
  poison:'M16 3C0 3 0 22 9 22V28H13V24H15V28H17V24H19V28H23V22C32 22 32 3 16 3ZM7 12L14 15C14 21 6 20 7 12ZM25 12L18 15C18 21 26 20 25 12ZM16 18L14 22H18Z',
  fighting:'M4 13V7L8 5V12ZM10 12V4L14 2V12ZM16 12V3L20 4V12ZM22 13V5L26 7V14ZM3 16L12 13 21 14 18 18 11 19 17 21 21 19 24 15 28 17 22 29H10L8 25Z',
  fang:'M2 5Q16 0 30 5L25 25 20 10 16 16 12 10 7 25ZM8 7L16 9 24 7 16 6ZM11 20L16 25 21 20 19 28 16 31 13 28Z',
  chains:'M12 8L16 4C25 -4 36 8 27 16L23 20 20 17 24 13C29 8 23 3 19 7L15 11ZM20 24L16 28C7 36 -4 24 5 16L9 12 12 15 8 19C3 24 9 29 13 25L17 21ZM9 20L20 9 23 12 12 23Z',
  thorn:'M4 3L14 14 13 5 21 1 28 6 29 14 22 20 16 17 13 21 23 22 16 25 9 24 3 31 1 28 8 20 5 13 10 15ZM16 7L21 5 26 9 24 14 20 16 17 13 21 12 22 9 17 10Z',
  eclipse:'M16 3A13 13 0 1 0 16.1 3ZM16 6A10 10 0 1 1 15.9 6ZM15 8Q7 19 23 23Q13 28 9 17Q7 12 15 8ZM25 1L26 5 31 6 27 8 26 12 24 7 21 6 24 5Z'
};
function battleGlyph(id) {
  const path=Object.hasOwn(battleMarks15,id) ? battleMarks15[id] : battleMarks15.fight;
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 32 32" fill="currentColor" stroke="none"><path d="${path}" fill-rule="evenodd"/></svg>`;
}
