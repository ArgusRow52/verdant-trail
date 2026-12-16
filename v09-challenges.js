/* 0.9 Gym, legendary encounter, quest progression */
let gymStage=0,gymChallenge=false,legendDefeated=false,caveCleared=false,challengeRole='';
const gymRoster=[dex[2],dex[1],dex[3]];
const npc09=npcInteract;npcInteract=function(n){
 if(n.role==='gym'){if(badges){showDialogue(['The Verdant Badge is yours.','Visit the sanctuary north of Moonlight Lake.']);return}gymStage=0;gymChallenge=true;challengeRole='gym';begin(gymRoster[0],true);msg='Gym Leader Iris challenges you!';return}
 if(n.role==='legend'){if(legendDefeated){showDialogue('The sanctuary is quiet. Your legend lives on.');return}challengeRole='legend';begin(mewtwo,false);foeLevel=Math.max(16,team[active].level+3);foeMax=mewtwo.hp+(foeLevel-8)*5;foeHP=foeMax;enemy.shiny=false;msg='The legendary Mewtwo appeared!';return}
 if(n.role==='cavetrainer'){if(caveCleared){showDialogue('You have mastered the shadows.');return}challengeRole='cave';begin(dex[1],true);return}
 npc09(n)
};
const finish09=finish;finish=function(message,won){
 if(gymChallenge&&challengeRole==='gym'){
  if(won){experience(team[active],60+foeLevel*4);coins+=85;gymStage++;if(gymStage<gymRoster.length){busy=true;msg='Gym Leader sends out '+gymRoster[gymStage].name+'!';later(()=>{begin(gymRoster[gymStage],true)},1100);return}
   badges=1;gymChallenge=false;challengeRole='';coins+=350;thunderStones++;message='Verdant Badge earned!';finish09(message,true);return}
  gymChallenge=false;gymStage=0;challengeRole='';
 }
 if(challengeRole==='legend'){if(won||message.startsWith('Caught ')){legendDefeated=true;coins+=300;message=won?'Legendary challenge complete!':message}challengeRole=''}
 if(challengeRole==='cave'){if(won){caveCleared=true;rareBalls+=3;message='Cave cleared! +3 Great Balls.'}challengeRole=''}
 finish09(message,won)
};
const pack09=packProgress;packProgress=function(){return {...pack09(),gymStage:0,legendDefeated,caveCleared}};
const unpack09=unpackProgress;unpackProgress=function(d){unpack09(d);gymStage=0;gymChallenge=false;challengeRole='';legendDefeated=!!d.legendDefeated;caveCleared=!!d.caveCleared};
const rows09=overlayRows;overlayRows=function(){if(overlay==='quest')return ['Route trainer: '+(trainerDone?'Complete':'Pending'),'Cave trainer: '+(caveCleared?'Complete':'Pending'),'Verdant Gym: '+(badges?'Badge earned':'Pending'),'Ancient Sanctuary: '+(legendDefeated?'Complete':'Pending'),'Pokemon caught: '+caughtDex.size+'/'+dex.length,'Back'];if(overlay==='menu'){let a=rows09();a.splice(a.length-1,0,'Adventure journal');return a}return rows09()};
const action09=overlayAction;overlayAction=function(){if(overlay==='menu'&&overlayIndex===6){openOverlay('quest');return}if(overlay==='quest'){if(overlayIndex===overlayRows().length-1)openOverlay('menu');return}action09()};
const draw09=drawOverlay;drawOverlay=function(t){draw09(t);if(overlay==='quest'){r(43,20,395,23,'#f5f2db');text('ADVENTURE JOURNAL',45,38,'#31574b',15)}};
const world09=overworld;overworld=function(t){world09(t);if(!overlay&&!dialogue){text('BADGE '+badges+'/1',240,314,'#f4da87',9,'center')}if(region==='sanctuary'&&!legendDefeated&&!overlay&&!dialogue){ring(14*16+8,7*16+8,13+Math.sin(t/350)*3,'#d2c5f7',2,.8)}};
