/* Primordial Arts. Slot names and the original nine level rewards are part
   of the v1.3 save format. Only purchased IDs need additional storage. */
const NoxArts = (() => {
  const paths = [[], [0], [0], [1], [1], [2], [2], [3,4], [5,6], [7,8]];
  const levels = [5, 5, 5, 7, 7, 7, 7, 9, 9, 13];
  const colors = {darkness:'#ba9aff', nightmare:'#ff7389', illusion:'#69ebfc', charms:'#ff9bda', quasar:'#ffc576'};
  // name, base power, PP, motion clip, cast time (ms), combat description, on-hit rules
  const entries = {
    darkness: [
      ['Ember Fang',20,20,'pounce',1450,'Bite with fangs of shadowfire. Has a 35% chance to burn the foe.'],
      ['Dusk Crescent',24,20,'sweep',1490,'Cut a crescent through the dark. Deals 50% more damage to a burned foe.',{bonus:'BURN',scale:1.5}],
      ['Shade Tether',18,18,'charge',1650,'Bind the foe to its shadow. Recover 60% of the damage dealt as HP.',{drain:.6}],
      ['Black Lantern',26,14,'charge',1840,'Kindle a lantern with the foe’s strength. Burns the foe and drains 1 PP from every move.',{status:'BURN',sap:1}],
      ['Soul Rend',46,10,'sweep',1840,'Tear through the veil. Drain 2 PP from each of the foe’s moves.'],
      ['Raven Swarm',34,13,'sweep',1850,'Send a flock through the foe. Has a 40% chance to make it flinch.',{status:'FLINCH',chance:.4}],
      ['Null Eclipse',34,12,'charge',2100,'Blot out the light. Clear your status and make the foe flinch.'],
      ['Umbral Scythe',43,9,'sweep',2020,'Reap a wounded shadow. Deals 50% more damage when the foe is at half HP or less.',{bonus:'execute',scale:1.5}],
      ['Obsidian Spire',38,10,'charge',2070,'Impale the foe on dark glass. Weaken its attacks and recover 30% of damage as HP.',{status:'WEAK',drain:.3}],
      ['Crown of Night',60,5,'charge',2680,'Summon a crown of black fire. Restore Primordial Veil to block the next damaging hit.',{veil:true}]
    ],
    nightmare: [
      ['Dream Needle',16,22,'sweep',1490,'Prick the edge of a dream. Has a 55% chance to put the foe to sleep.',{status:'SLEEP',chance:.55}],
      ['Hollow Yawn',13,14,'charge',1640,'Pull the foe into a hollow dream and put it to sleep.',{status:'SLEEP'}],
      ['Phobia Bell',25,18,'charge',1570,'Ring a bell only the sleeping can hear. Deals double damage to sleeping foes.',{bonus:'SLEEP',scale:2}],
      ['Crimson Thread',26,15,'charge',1800,'Stitch a curse into the foe. Inflict poison and recover 25% of damage as HP.',{status:'POISON',drain:.25}],
      ['Maw of Sleep',32,12,'pounce',1730,'Devour a nightmare. Drain 40% of damage as HP, or 80% if the foe is asleep.',{drain:.4,dream:true}],
      ['Haunt Parade',33,13,'sweep',1920,'Call a ghostly procession. Has a 70% chance to confuse the foe.',{status:'CONF',chance:.7}],
      ['Dread Marionette',28,12,'charge',2020,'Tug the puppet strings. Paralyze the foe and drain 1 PP from all its moves.',{status:'PAR',sap:1}],
      ['Wakebreaker',42,8,'pounce',1870,'Shatter a dream. Deals double damage to a sleeping foe, then wakes it.',{bonus:'SLEEP',scale:2,wake:true}],
      ['Endless Hall',35,8,'charge',2340,'Trap the foe in a repeating corridor. Put it to sleep and drain 2 PP from each move.',{status:'SLEEP',sap:2}],
      ['Origin Collapse',65,6,'charge',2810,'Open the first nightmare. Weaken the foe, reducing its attack damage by 20%.']
    ],
    illusion: [
      ['Shadow Step',18,25,'pounce',1320,'Slip through an afterimage. Strike with twice the power if your Veil has broken.',{bonus:'broken',scale:2}],
      ['Prism Dart',21,22,'sweep',1470,'Fire a splinter of split light. Has a 45% chance to confuse the foe.',{status:'CONF',chance:.45}],
      ['Paper Double',15,12,'charge',1690,'Fold a decoy from moonlight. Restore Primordial Veil to block the next damaging hit.',{veil:true}],
      ['Glass Waltz',31,15,'sweep',1730,'Dance across the shards. Deals 60% more damage to a confused foe.',{bonus:'CONF',scale:1.6}],
      ['Vanishing Act',28,14,'pounce',1610,'Disappear in a flash. Clear your status and gain a 30% chance to make the foe flinch.',{cleanse:true,status:'FLINCH',chance:.3}],
      ['Phantom Fan',33,14,'sweep',1780,'Scatter razor-edged fans. Drain 3 PP from each of the foe’s moves.',{sap:3}],
      ['Mirror Maze',27,12,'charge',2030,'Lock the foe among its reflections. Confuse it and clear your own status.',{status:'CONF',cleanse:true}],
      ['Shard Cyclone',44,10,'sweep',2040,'Whip up a glass storm. Deals 35% more damage while your Veil is intact.',{bonus:'intact',scale:1.35}],
      ['Kaleidoscope',38,9,'charge',2180,'Fracture the battlefield. Confuse the foe and restore 2 PP to your other equipped skills.',{status:'CONF',recharge:2}],
      ['Palace of Lies',55,5,'charge',2710,'Seal the foe in a crystal palace. Deals 40% more damage to a foe with any status, then makes it flinch.',{bonus:'afflicted',scale:1.4,status:'FLINCH'}]
    ],
    charms: [
      ['Cinder Ward',16,15,'charge',1600,'Wrap yourself in a warm seal. Restore half the damage dealt as HP, with a minimum of 8 HP.'],
      ['Rose Kiss',18,18,'pounce',1500,'Steal a kiss of life. Recover 75% of the damage dealt as HP.',{drain:.75}],
      ['Ribbon Snare',21,17,'sweep',1660,'Tie a satin knot around the foe. Has a 70% chance to paralyze it.',{status:'PAR',chance:.7}],
      ['Honey Chime',23,14,'charge',1800,'Sound a golden bell. Clear your status and restore 12% of your maximum HP.',{cleanse:true,heal:.12}],
      ['Lotus Wish',19,10,'charge',1940,'Bloom under moonlight. Restore 25% of your maximum HP.',{heal:.25}],
      ['Love Letter',24,12,'charge',1810,'Deliver a sealed promise. Weaken the foe and restore 1 PP to your other equipped skills.',{status:'WEAK',recharge:1}],
      ['Thorn Waltz',36,12,'sweep',1880,'Spin a circle of thorns. Deals 50% more damage to a paralyzed foe.',{bonus:'PAR',scale:1.5}],
      ['Heartstrings',36,9,'charge',2020,'Pull on enchanted strings. Weaken the foe and recover 60% of damage as HP.',{status:'WEAK',drain:.6}],
      ['Velvet Vow',32,8,'charge',2110,'Make a vow under falling petals. Clear your status and restore Primordial Veil.',{cleanse:true,veil:true}],
      ['Moonlit Masque',50,5,'charge',2680,'End the dance in a shower of petals. Restore 35% of your maximum HP and confuse the foe.',{heal:.35,status:'CONF'}]
    ],
    quasar: [
      ['Ashen Pulse',22,18,'charge',1600,'Release a wave of stellar ash. Has a 40% chance to weaken the foe.'],
      ['Solar Flare',23,18,'charge',1580,'Hurl a burning solar arc. Has a 65% chance to burn the foe.',{status:'BURN',chance:.65}],
      ['Comet Tail',29,17,'sweep',1520,'Streak past the foe. Deals 35% more damage if it is at full HP.',{bonus:'fresh',scale:1.35}],
      ['Event Horizon',42,15,'charge',2200,'Draw the foe into a black hole. Recover 40% of the damage dealt as HP.'],
      ['Pulsar Lance',37,13,'charge',1800,'Pierce the foe with a pulse of light. Deals 40% more damage if it is weakened.',{bonus:'WEAK',scale:1.4}],
      ['Gravity Well',31,14,'charge',2010,'Crush the foe under gravity. Weaken it and drain 2 PP from each of its moves.',{status:'WEAK',sap:2}],
      ['Binary Star',30,12,'charge',2020,'Collide two stars. Burn the foe and restore 10% of your maximum HP.',{status:'BURN',heal:.1}],
      ['Meteor Choir',46,10,'sweep',2200,'Rain down a constellation. Has a 55% chance to burn the foe and drains 1 PP from every move.',{status:'BURN',chance:.55,sap:1}],
      ['Quasar Jet',55,8,'charge',2210,'Fire a beam of dense starlight. Deals 35% more damage at half HP or less.',{bonus:'desperate',scale:1.35}],
      ['Genesis of Ash',72,6,'charge',2830,'Ignite a newborn sun. Burn the foe and recover 35% of the damage dealt as HP.']
    ]
  };

  // Preserve the original slot order. Both added starters used to cost a
  // point. Sync drops their purchased IDs so old owners get that point back.
  const starters = [...artsTable.slice(0,4).map(row => row[2][0]), 'Dream Needle', 'Dusk Crescent'];
  const slotCount = starters.length;
  const skills = [], byName = new Map(), byId = new Map();
  for (const [branch, rows] of Object.entries(entries)) {
    rows.forEach(([name,power,pp,motion,ms,description,rules={}],index) => {
      const id = branch + '-' + index;
      const reward = artMap[name];
      const s = {id,name,branch,index,power,pp,motion,ms,description,rules,color:colors[branch],
        move:[name,'primordial',power], level:reward?.[0] ?? levels[index], free:!!reward || starters.includes(name),
        parents:paths[index].map(i => branch + '-' + i)};
      skills.push(s);
      byName.set(name,s);
      byId.set(id,s);
      primordialNames.add(name);
      moveType[name] = DEV_TYPE;
      movePP[name] = pp;
      moveSpecs[name] = [motion === 'charge' ? 'cast' : 'dash',ms,s.color];
      attackMotion[name] = motion;
    });
  }
  const limit = skills.filter(s=>!s.free).length;
  const budget = p => Math.min(limit, 3 + Math.max(0,p.level-5)*2);
  const validated = new WeakMap();
  const points = p => budget(p)-p.artTree.nodes.length;
  const knows = (p,s) => s.free ? p.level >= s.level : p.artTree.nodes.includes(s.id);
  const connected = (p,s) => !s.parents.length || s.parents.some(id => knows(p,byId.get(id)));
  const canLearn = (p,s) => !knows(p,s) && !s.free && p.level >= s.level && connected(p,s) && points(p)>0;

  // Run before rebuilding equipped moves, both on load and at level-up. Version 0
  // saves already contain slot names. Preserve those names in their original order.
  function sync(p) {
    if (!p.artTree || p.artTree.version !== 1 || !Array.isArray(p.artTree.nodes)) {
      p.artTree = {version:1,nodes:[]};
    }
    // ensureMon also runs on each battle frame. Revalidate newly loaded data
    // and level changes once. Purchases and refunds check their own prerequisites.
    const prior = validated.get(p);
    if (prior?.nodes !== p.artTree.nodes || prior.level !== p.level) {
      const chosen = new Set(p.artTree.nodes);
      p.artTree.nodes = [];
      for (const s of skills) if (chosen.has(s.id) && canLearn(p,s)) p.artTree.nodes.push(s.id);
      validated.set(p,{nodes:p.artTree.nodes,level:p.level});
    }
    const slots = Array.isArray(p.arts) ? p.arts.slice(0,slotCount) : [];
    while (slots.length < slotCount) slots.push(starters[slots.length]);
    p.arts = [];
    for (let i=0;i<slotCount;i++) {
      const s = byName.get(slots[i]);
      const valid = s && knows(p,s) && !p.arts.includes(s.name);
      p.arts.push(valid ? s.name : starters.find(n => !p.arts.includes(n) && !slots.includes(n)) ||
        starters.find(n => !p.arts.includes(n)));
    }
    p.artsLevel = p.level;
    return p.arts.map(n => byName.get(n).move);
  }
  function learn(p,s) {
    if (!canLearn(p,s)) return false;
    p.artTree.nodes.push(s.id);
    return true;
  }
  function equip(p,s,i) {
    if (!Number.isInteger(i) || i<0 || i>=slotCount || !knows(p,s)) return false;
    const old = p.arts.indexOf(s.name);
    if (old === i) return false;
    if (old !== -1) p.arts[old] = p.arts[i];
    p.arts[i] = s.name;
    ensureMon(p);
    return true;
  }
  function canRefund(p,s) {
    if (s.free || !knows(p,s) || p.arts.includes(s.name)) return false;
    return !skills.some(k => !k.free && knows(p,k) && k.parents.includes(s.id) &&
      !k.parents.some(id => id!==s.id && knows(p,byId.get(id))));
  }
  function refund(p,s) {
    if (!canRefund(p,s)) return false;
    p.artTree.nodes = p.artTree.nodes.filter(id => id!==s.id);
    return true;
  }
  return {skills,byName,byId,colors,slotCount,budget,points,knows,connected,canLearn,learn,equip,canRefund,refund,sync};
})();

const basePower14 = combatPower;
combatPower = function(from,m,p) {
  const base = basePower14(from,m,p);
  const s = NoxArts.byName.get(m[0]);
  if (from !== 'player' || p.d.id !== DEV_ID || !s?.rules.bonus) return base;
  const {bonus,scale} = s.rules;
  const activeBonus = {
    broken:p.shield, intact:!p.shield, fresh:foeHP===foeMax, desperate:p.hp*2<=p.max,
    execute:foeHP*2<=foeMax, afflicted:!!enemyStatus
  }[bonus] ?? (enemyStatus===bonus);
  return activeBonus ? base*scale : base;
};

const baseHit14 = onPrimordialHit;
onPrimordialHit = function(from,m,p,target,damage) {
  baseHit14(from,m,p,target,damage);
  const s = NoxArts.byName.get(m[0]);
  if (!developerMode || from!=='player' || p.d.id!==DEV_ID || !s || damage<=0) return;
  const rule = s.rules, events = [];
  if (rule.drain || rule.heal) {
    const amount = rule.heal ? p.max*rule.heal : damage*rule.drain*(rule.dream && enemyStatus==='SLEEP' ? 2 : 1);
    const heal = Math.min(p.max-p.hp, Math.round(amount));
    p.hp += heal;
    if (heal) events.push('+'+heal+' HP');
  }
  if (rule.cleanse && p.status) { p.status=''; events.push('Cleansed'); }
  if (rule.veil) { p.shield=false; events.push('Veil restored'); }
  if (rule.recharge) {
    for (const n of p.arts) if (n!==s.name) p.pp[n]=Math.min(movePP[n],p.pp[n]+rule.recharge);
    events.push('PP restored');
  }
  if (foeHP>0) {
    if (rule.wake && enemyStatus==='SLEEP') { enemyStatus=''; events.push('Awake'); }
    if (rule.status && (!rule.chance || Math.random()<rule.chance)) {
      enemyStatus=rule.status;
      events.push(enemyStatus);
    }
    if (rule.sap) {
      for (const n of Object.keys(foePP)) foePP[n]=Math.max(0,foePP[n]-rule.sap);
      events.push('Foe −'+rule.sap+' PP');
    }
  }
  if (events.length) msg=s.name+'  /  '+damage+' dmg  /  '+events.join(' + ');
};
