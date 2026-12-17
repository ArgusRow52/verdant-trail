'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(require('node:path').join(__dirname,'..','touch.js'),'utf8');
function boot(query){
  const handlers={},nodes={},moves=[],scheduled=[],held=new Set();
  function node(){
    return {hidden:false,classList:{add(){},toggle(){}},append(){},setAttribute(){},dataset:{},
      querySelector(s){return nodes[s]??=node();},
      querySelectorAll(s){return s==='[data-hold]'?[nodes.pad]:[nodes.move,nodes.dodge];},
      setPointerCapture(){},addEventListener(type,cb){this[type]=cb;}};
  }
  for(const id of ['pad','move','dodge','#demo-end'])nodes[id]=node();
  nodes.pad.dataset.hold='ArrowUp';nodes.move.dataset.key='z';nodes.dodge.dataset.key=' ';
  const realm=vm.createContext({URLSearchParams,location:{search:query},identityReady:true,overlay:null,
    state:'world',dialogue:null,developerMode:true,DEV_ID:'primordial-mimikyu',team:[{d:{id:'primordial-mimikyu'}}],
    document:{body:node(),createElement(){return nodes.panel=node();},querySelector(s){return nodes[s]??=node();},
      addEventListener(){}},
    window:{addEventListener(s,fn){handlers[s]=fn;},dispatchEvent(e){moves.push([e.type,e.key,e.code]);
      if(e.type==='keydown')held.add(e.key);else held.delete(e.key);}},
    KeyboardEvent:class{constructor(type,opts){Object.assign(this,{type,...opts});}},
    requestAnimationFrame:fn=>scheduled.push(fn),performance:{now:()=>100},walk(){}});
  vm.runInContext(code,realm);
  return {nodes,moves,held,realm,handlers,frame(){scheduled.shift()?.();}};
}
assert(!boot('').nodes.panel,'Touch controls activated on desktop');
const t=boot('?touch=1');
assert(!t.nodes.panel.hidden);
t.nodes.pad.pointerdown({preventDefault(){},pointerId:1});
assert(t.held.has('ArrowUp'));
t.nodes.pad.pointercancel({pointerId:1});
assert.equal(t.held.size,0);
t.nodes.pad.pointerdown({preventDefault(){},pointerId:2});
t.realm.state='battle';t.frame();
assert.equal(t.held.size,0,'Movement should release when combat begins');
assert(t.nodes['.vt-world'].hidden&&!t.nodes['.vt-battle'].hidden);
t.nodes.dodge.click();assert.deepEqual(t.moves.at(-2),['keydown',' ','Space']);
assert(t.realm.window.verdantAndroidBack());assert.equal(t.moves.at(-2)[1],'Escape');
t.realm.state='world';t.realm.dialogue={};t.frame();t.nodes.move.click();
assert.equal(t.moves.at(-2)[1],'z');assert.equal(t.nodes['.vt-main'].textContent,'Continue');
t.nodes['#demo-end'].open=true;t.frame();assert(t.nodes.panel.hidden);
console.log('PASS Android touch: hold/release, dodge, dialogue, Android back and modal state.');
