/* Sin of Pride — the Fire Core grants six fixed slots and an independent
   progression budget. Only the six purchased depths belong in the save. */
const PrideTree=(()=>{
  const paths=[
    ['Sun Devourer',49,'fang',.8,'Devour a captive sun and recover HP.',[
      ['Solar Hunger','Raise life drain to 100%.',{vamp:1}],
      ['Heart of Noon','Also recover 8% of maximum HP on a hit.',{heal:.08}],
      ['Starvation','Gain 22 power at half HP or less.',{bonus:'low',extra:22}]]],
    ['Ash Typhoon',51,'run',.4,'Weaken the foe in a vortex of ash.',[
      ['Scouring Wind','Strip 2 PP from every enemy move.',{sap:2}],
      ['Breath Tax','Raise life drain to 65%.',{vamp:.65}],
      ['Eye of Ruin','Gain 22 power against a weakened foe.',{bonus:'weak',extra:22}]],'WEAK'],
    ['Wildfire',53,'flame',.4,'Ignite the foe with an advancing firestorm.',[
      ['Kindled Blood','Raise life drain to 60%.',{vamp:.6}],
      ['Smoke Veil','A foe burned by Wildfire deals 20% less attack damage during Berserk.',{cloak:true}],
      ['Flashover','Gain 25 power against a burning foe.',{bonus:'burn',extra:25}]],'BURN'],
    ['Rift Talon',66,'fight',.4,'Rip three glowing fissures across the battlefield.',[
      ['Fracture','Strip 1 PP from every enemy move.',{sap:1}],
      ['Split Horizon','Raise life drain to 60%.',{vamp:.6}],
      ['Sever Fate','Gain 30 power against a foe at half HP or less.',{bonus:'finish',extra:30}]]],
    ['Rebirth',45,'thorn',.4,'Rise from the ashes. Clear ailments and recover 15% of maximum HP.',[
      ['Warm Ash','Also recover 5% of maximum HP on a hit.',{heal:.05}],
      ['Phoenix Heart','Raise life drain to 75%.',{vamp:.75}],
      ['Second Dawn','Increase total maximum HP recovery to 30%.',{heal:.15}]]],
    ['Crownfall',60,'eclipse',.4,'Shatter the solar crown. Deal 40% more damage to a burning foe.',[
      ['Broken Oath','Strip 3 PP from every enemy move.',{sap:3}],
      ['Royal Tribute','Raise life drain to 65%.',{vamp:.65}],
      ['Absolute Rule','Gain 18 power against a foe with any status.',{bonus:'status',extra:18}]]]
  ];
  const available=p=>p?.d?.id==='primordial-charizard'&&Flame.core;
  const budget=p=>available(p)?Math.min(18,3+Math.max(0,Math.floor(p.level||5)-5)):0;
  function ranks(p){
    let left=budget(p);
    const saved=p?.prideTree?.version===1?p.prideTree.ranks:null;
    return paths.map((_,i)=>{
      const n=saved?.[i],v=Number.isInteger(n)&&n>0?Math.min(3,n,left):0;
      left-=v;return v;
    });
  }
  const points=p=>budget(p)-ranks(p).reduce((a,b)=>a+b,0);
  function change(p,i,depth,refund=false){
    if(state!=='world'||!available(p)||!Number.isInteger(i)||!paths[i]||
       !Number.isInteger(depth)||depth<1||depth>3)return false;
    const values=ranks(p);
    if(refund?values[i]!==depth:values[i]+1!==depth||!points(p))return false;
    values[i]+=refund?-1:1;
    p.prideTree={version:1,ranks:values};
    return true;
  }
  function skill(p,i,rank=ranks(p)[i]){
    const [name,base,glyph,drain,desc,steps,status]=paths[i];
    const rules=Object.assign({},...steps.slice(0,rank).map(x=>x[2]));
    const bonus=Wrath.current()?.p===p&&({
      low:p.hp*2<=p.max,weak:enemyStatus==='WEAK',burn:enemyStatus==='BURN',
      finish:foeHP*2<=foeMax,status:!!enemyStatus
    })[rules.bonus];
    const power=base+8*rank+(bonus?rules.extra:0),vamp=rules.vamp??drain;
    const description=[
      ['Devour a captive sun.','Weaken the foe.','Burn the foe.','Rend the foe.',
       'Cleanse and heal '+(15+Math.round((rules.heal||0)*100))+'% max HP.',
       '+40% damage against burning foes.'][i],
      rules.sap&&'Strip '+rules.sap+' PP per move.',
      rules.cloak&&'Burned foe deals 20% less damage.',
      i===0&&rules.heal&&'Heal 8% max HP.',
      rules.bonus&&steps[2][1]
    ].filter(Boolean).join(' ');
    return {name,i,rank,power,vamp,description,status,glyph,rules,move:[name,'fire',power]};
  }
  function panel(tree,p,i,depth,choose,toggle,note){
    const [name,,,,desc,steps]=paths[i],values=ranks(p),rank=values[i];
    const active=available(p),remaining=points(p),shown=skill(p,i,depth);
    const canLearn=active&&depth===rank+1&&remaining>0;
    const canRefund=active&&depth>0&&depth===rank;
    const req=!active?'Claim the Fire Core at the Altar of Fire.':
      depth===0?'Available automatically in Berserk mode.':
      depth<rank?'Refund later upgrades first.':canRefund?'Active · Refund for one point.':
      depth>rank+1?'Requires '+steps[depth-2][0]+'.':remaining?'Ready to unlock.':'Earn another point by leveling up.';
    const rows=paths.map(([title,,icon,,,upgrades],j)=>{
      const nodes=[title,...upgrades.map(u=>u[0])];
      return `<div class="pt-line" data-focus="${j===i}">
        ${nodes.map((n,k)=>`<button class="pt-node" data-node="${j*4+k}" aria-pressed="${j===i&&k===depth}" data-owned="${active&&values[j]>=k}" title="${n}">
          <span>${k?['','I','II','III'][k]:battleGlyph(icon)}</span>${n}</button>`).join('')}
      </div>`;
    }).join('');
    tree.innerHTML=`
      <header><div><small>PRIMORDIAL FLAME / BERSERK</small><h2>Sin of Pride</h2></div>
      <button id="fd-open">Crownfall · Domain</button><button id="ft-toggle">Dragon tree · E</button><div class="ft-level">${active?remaining+' Pride points · '+(budget(p)-remaining)+'/18 learned':'Fire Core required'}</div>
      <button id="ft-close">Close ×</button></header>
      <section>
        <div class="pt-paths"><div class="pt-key"><small>Attack</small><small>Rank I</small><small>Rank II</small><small>Rank III</small></div>${rows}</div>
        <article><small>SLOT ${i+1} · ${name.toUpperCase()} · ${depth?'RANK '+depth:'BASE'}</small>
          <h2>${depth?steps[depth-1][0]:name}</h2>
          <b>Power ${shown.power} · Vamp ${Math.round(shown.vamp*100)}%</b>
          <p>${depth?steps[depth-1][1]:desc}</p>
          <div class="ft-film"><strong>${name} · ${depth?steps[depth-1][0]:'Base'}</strong>
          <canvas width="960" height="470" aria-label="${name} preview"></canvas>
          <input class="ft-seek" type="range" min="0" max="1000" value="0" aria-label="Animation position">
          <div><button class="ft-play">Pause</button><button class="ft-replay">Replay</button><button class="ft-expand">Expand</button><span class="ft-time"></span></div></div>
          <p>${req}</p>
          <button id="ft-add" ${canLearn?'':'disabled'}>Learn · 1 point</button>
          <button id="ft-sub" ${canRefund?'':'disabled'}>Refund</button>
          <p aria-live="polite">${note||'Preview any rank. Use 1–6 to select an attack and ← → to compare ranks.'}</p>
        </article>
      </section>
      <small class="ft-guide">A fatal hit triggers six strikes, then 12 seconds to choose Berserk attacks. Vamp heals you for a share of damage dealt. Each rank adds 8 power and the listed effect. Start with 3 points at level 5 and gain 1 per level through level 20. These points are separate from battle Pride.</small>`;
    tree.querySelector('#ft-close').onclick=()=>tree.close();
    tree.querySelector('#ft-toggle').onclick=toggle;
    tree.querySelectorAll('[data-node]').forEach(btn=>btn.onclick=()=>{
      const n=Number(btn.dataset.node);choose(Math.floor(n/4),n%4);
    });
    for(const refund of [false,true]){
      tree.querySelector(refund?'#ft-sub':'#ft-add').onclick=()=>{
        if(!change(p,i,depth,refund))return;
        const msg=saveGame()?(refund?'Point refunded.':'Upgrade learned.')+' Saved to Red-Samur.':'Changed in memory. Save again from the menu.';
        choose(i,depth,msg);
      };
    }
    FlameStage.mount(tree,name,depth);
    tree.querySelector('[data-node="'+(4*i+depth)+'"]').focus({preventScroll:true});
  }
  return {panel,paths,skill,change,available,budget,ranks,points};
})();
