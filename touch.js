/* Optional Android controls; desktop keeps its existing keyboard interface. */
(() => {
  if (typeof location==='undefined'||new URLSearchParams(location.search).get('touch')!=='1')return;
  document.body.classList.add('touch-client');
  const panel=document.createElement('section');
  panel.id='vt-touch';
  panel.setAttribute('aria-label','Touch controls');
  panel.innerHTML=`<div class="vt-pad" aria-label="Move">
    <button data-hold="ArrowUp" aria-label="Move up">▲</button>
    <button data-hold="ArrowLeft" aria-label="Move left">◀</button>
    <button data-hold="ArrowDown" aria-label="Move down">▼</button>
    <button data-hold="ArrowRight" aria-label="Move right">▶</button>
  </div>
  <div class="vt-buttons vt-world">
    <button data-key="z" class="vt-main">Interact</button>
    <button data-key="m">Menu</button><button data-key="p">Arts</button>
    <button data-key="Escape">Back</button>
  </div>
  <div class="vt-buttons vt-battle" hidden>
    <button data-key=" " class="vt-main">Dodge</button>
    <button data-key="b">Bond</button><button data-key="q">Signature</button>
    <button data-key="Escape">Back</button>
  </div>`;
  document.body.append(panel);
  const emit=(type,key)=>window.dispatchEvent(new KeyboardEvent(type,{
    key,code:key===' '?'Space':key,bubbles:true,cancelable:true
  }));
  const tap=key=>{emit('keydown',key);emit('keyup',key);};
  for(const button of panel.querySelectorAll('[data-key]'))
    button.addEventListener('click',()=>tap(button.dataset.key));
  const pointers=new Map();
  function release(id){
    const key=pointers.get(id);
    if(!key)return;
    pointers.delete(id);
    if(![...pointers.values()].includes(key))emit('keyup',key);
  }
  function releaseAll(){for(const id of pointers.keys())release(id);}
  for(const button of panel.querySelectorAll('[data-hold]')){
    button.addEventListener('pointerdown',event=>{
      if(state!=='world'||overlay||dialogue)return;
      event.preventDefault();
      const key=button.dataset.hold;
      const wasHeld=[...pointers.values()].includes(key);
      pointers.set(event.pointerId,key);
      button.setPointerCapture(event.pointerId);
      if(!wasHeld)emit('keydown',key);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])
      button.addEventListener(name,event=>release(event.pointerId));
    button.addEventListener('click',event=>{if(event.detail===0&&state==='world'&&!overlay&&!dialogue){
      const key=button.dataset.hold;
      emit('keydown',key);
      walk(performance.now());
      emit('keyup',key);
    }});
  }
  window.addEventListener('blur',releaseAll);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll();});
  const world=panel.querySelector('.vt-world'),combat=panel.querySelector('.vt-battle');
  const pad=panel.querySelector('.vt-pad'),interactButton=world.querySelector('.vt-main');
  const arts=world.querySelector('[data-key="p"]');
  function sync(){
    const ending=document.querySelector('#demo-end').open;
    const battle=state==='battle';
    panel.hidden=!identityReady||state==='choose'||ending;
    panel.classList.toggle('vt-combat',battle);
    world.hidden=battle;combat.hidden=!battle;
    pad.hidden=battle;
    if((battle||dialogue||overlay||panel.hidden)&&pointers.size)releaseAll();
    interactButton.textContent=dialogue?'Continue':'Interact';
    arts.hidden=!developerMode||!team.some(p=>p.d.id===DEV_ID);
    requestAnimationFrame(sync);
  }
  window.verdantAndroidBack=()=>{
    if(document.querySelector('#demo-end').open||overlay||state==='battle'){tap('Escape');return true;}
    return !!dialogue;
  };
  sync();
})();
