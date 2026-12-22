/* ---------- বট বুদ্ধি, কঠিনতা, গ্রাফিক্স, মেডকিট ---------- */
const LEVELS=[{n:'সহজ',dmg:.6,spread:1.6,react:1.5,hp:3},{n:'মাঝারি',dmg:1,spread:1,react:1,hp:4},{n:'কঠিন',dmg:1.35,spread:.65,react:.7,hp:6}];
const GFX=[{n:'Low',px:.8,far:90,shadow:false},{n:'Medium',px:1.1,far:130,shadow:true},{n:'High',px:1.6,far:170,shadow:true}];
const DIFF=()=>LEVELS[save.diff??1],gfx=()=>GFX[save.gfx??1];
let reserve=36,helmet=0,bagLv=0,healT=0,healHp=0;

function applyGfx(){
  const q=gfx();
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,q.px));sun.castShadow=q.shadow;
  cam.far=br?q.far:200;cam.updateProjectionMatrix();if(br)scene.fog.far=q.far;resize();
}
function refill(){
  if(!br)return mag;
  const n=Math.min(mag-ammo,reserve);reserve-=n;return ammo+n;
}
function healStep(dt){
  if(!healT)return;
  if(firing||hp<healHp){healT=0;say('মেডকিট বাতিল হলো',1);return;}
  if((healT-=dt)<=0){healT=0;save.med--;hp=Math.min(maxHp,hp+50);store();snd.coin();say('+৫০ জীবন',1);hud();}
}
// গুলি থেকে বাঁচতে কাছের আড়ালের পেছনে যাওয়া
function cover(e,from){
  const at=e.g.position;let best=null,bd=15;
  for(const s of solids){
    if(s.min.y>1)continue;
    const x=(s.min.x+s.max.x)/2,z=(s.min.z+s.max.z)/2,d=Math.hypot(x-at.x,z-at.z);
    if(d<bd&&s.max.x-s.min.x<6){bd=d;const a=Math.atan2(x-from.x,z-from.z),r=Math.max(s.max.x-s.min.x,s.max.z-s.min.z)/2+1;best=V(x+Math.sin(a)*r,0,z+Math.cos(a)*r);}
  }
  return best;
}
function botThink(e){
  const at=e.g.position,mine=V(at.x,1.6,at.z),mp=at.distanceTo(pos);
  e.foe=null;let fd=Math.min(30,mp<26?mp:30);
  for(const o of enemies){
    if(o===e||o.dead)continue;
    const d=at.distanceTo(o.g.position);
    if(d<fd&&!blocked(mine,V(o.g.position.x,1.6,o.g.position.z))){fd=d;e.foe=o;}
  }
  let goal=null;
  const threat=e.foe?e.foe.g.position:mp<26?pos:null;
  if(Math.hypot(at.x-zc.x,at.z-zc.z)>zc.r*.9)goal=V(zc.x,0,zc.z);
  else if(threat&&e.hp<=e.max*.4)goal=cover(e,threat);
  else if(!threat){
    let bd=25;
    for(const l of loot){const d=Math.hypot(l.g.position.x-at.x,l.g.position.z-at.z);if(d<bd){bd=d;goal=V(l.g.position.x,0,l.g.position.z);}}
    if(goal&&bd<1.6){
      const l=loot.find(l=>Math.hypot(l.g.position.x-goal.x,l.g.position.z-goal.z)<.1);
      if(l){
        if(l.k==='gun')e.tier=Math.min(2,(e.tier||0)+1);
        else if(l.k==='med')e.hp=e.max;
        else if(l.k==='vest'&&!e.vest){e.vest=1;e.max+=2;e.hp+=2;}
        drop(l);
      }
    }
  }
  if(goal){e.goal.copy(goal);e.moveT=2;}
}
function botStep(dt){
  for(const e of enemies){
    if(e.dead)continue;
    if(!e.max0){e.max0=1;e.max=e.hp=DIFF().hp;e.think=Math.random()*.5;e.fire=1;}
    const near=e.g.position.distanceTo(pos)<gfx().far;e.g.visible=near;
    if((e.think-=dt)<=0){e.think=.5;botThink(e);}
    const o=e.foe;
    if(!o||o.dead){e.foe=null;continue;}
    e.aimT=0;e.burst=0;e.mark.visible=false;
    const a=e.g.position,b=o.g.position;
    e.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    if((e.fire-=dt)<=0){
      e.fire=R(.7,1.5);
      if(a.distanceTo(pos)<60){e.flashT=.07;tracer(V(a.x,1.6,a.z),V(b.x+R(-.6,.6),1.4,b.z+R(-.6,.6)));snd.shot(.1,.8);}
      if(Math.random()<.45){o.hp-=1+(e.tier||0)*.5;o.flinch=1;if(o.hp<=0){botDie(o,e.name);e.foe=null;}}
    }
  }
}
function settingsUI(){
  $('diffbtn').textContent='⚔ কঠিনতা: '+DIFF().n;$('gfxbtn').textContent='🖥 গ্রাফিক্স: '+gfx().n;
}
$('diffbtn').addEventListener('click',()=>{save.diff=((save.diff??1)+1)%3;store();settingsUI();});
$('gfxbtn').addEventListener('click',()=>{save.gfx=((save.gfx??1)+1)%3;store();settingsUI();applyGfx();});
settingsUI();
