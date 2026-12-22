/* ---------- controls ---------- */
const pt=e=>rot?{x:e.clientY,y:window.innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
function capture(el,id){try{el.setPointerCapture(id);}catch(e){}}
let aimX=0,aimY=0,lockT=0,lockE=null,lockH=1.55,landT=0,air=0;
function headOf(e,at=lockH){const h=e.g.position.clone();h.y+=(at-e.sq*.8)*e.size;return h;}
function tryLock(at){
  const f=cam.getWorldDirection(V(0,0,0));let ba=(scoped?.12:.22)*aimK(),hit=null;
  for(const e of enemies){
    if(e.dead)continue;
    const d=headOf(e,at).sub(cam.position),dist=d.length(),a=d.normalize().angleTo(f);
    if(a<ba){ray.set(cam.position,d);ray.far=dist-.6;if(!ray.intersectObjects(shootable.filter(o=>!o.userData.br),false).length){ba=a;hit=e;}ray.far=Infinity;}
  }
  if(hit){lockE=hit;lockH=at;lockT=.6;aimX=aimY=0;}
}
function aimStep(dt){
  const k=Math.min(1,dt*28);
  yaw+=aimX*k;pitch=clamp(pitch+aimY*k,-.6,.75);aimX*=1-k;aimY*=1-k;
  lockT=Math.max(0,lockT-dt);if(lockT&&(firing||scoped)&&lockT<.2)lockT=.2;
  const on=lockT>0&&lockE&&!lockE.dead;
  const f0=cam.getWorldDirection(V(0,0,0));
  const found=enemies.find(e=>{if(e.dead)return false;const h=headOf(e,1.55);const v=h.sub(cam.position),dist=v.length();if(v.normalize().angleTo(f0)>.035*aimK())return false;ray.set(cam.position,v);ray.far=dist-.6;const free=!ray.intersectObjects(shootable.filter(o=>!o.userData.br),false).length;ray.far=Infinity;return free;});
  if(found&&!lockT&&!glooAim&&(firing||scoped)){lockE=found;lockH=1.55;lockT=.6;aimX=aimY=0;}
  $('cross').style.setProperty('--c',on||found?'#ff2a2a':'#fff');
  if(!on){lockT=0;return;}
  cam.updateMatrixWorld();
  const f=cam.getWorldDirection(V(0,0,0)),d=headOf(lockE).sub(cam.position).normalize(),m=Math.min(1,dt*16);
  let e=Math.atan2(-d.x,-d.z)-Math.atan2(-f.x,-f.z);e=Math.atan2(Math.sin(e),Math.cos(e));
  yaw+=e*m;pitch=clamp(pitch+(Math.asin(d.y)-Math.asin(f.y))*m,-.6,.75);
}
function look(e){
  const l=looks[e.pointerId];if(!l)return;const p=pt(e),dx=p.x-l.x,dy=p.y-l.y;l.x=p.x;l.y=p.y;
  const k=(!scoped?.0048:gun===GUNS.sniper?.0007:.0023)*((scoped?save.sensS:save.sens)||1)*(1+Math.min(.5,Math.hypot(dx,dy)/50));
  l.up=Math.max(0,(l.up||0)-dy);
  if((firing||scoped)&&l.up>18){l.up=0;if(lockT&&lockE&&!lockE.dead){lockH=2.25;lockT=.6;}else tryLock(2.25);}
  if(lockT){if(Math.abs(dx)>30||dy>16)lockT=0;else return;}
  aimX-=dx*k;aimY-=dy*k;
}
function endPointer(e){
  delete looks[e.pointerId];
  if(joy.id===e.pointerId){joy.id=null;joy.x=joy.y=0;$('joy').firstChild.style.transform='';layout();}
}
function joyMove(e){
  const p=pt(e);const s=layoutOf('joy')[2];let x=(p.x-joy.ox)/(s*.45),y=(p.y-joy.oy)/(s*.45);
  if(y<-1.7){running=true;crouchOn=false;$('bhide').classList.remove('on');}const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}
  joy.x=x;joy.y=y;$('joy').firstChild.style.transform='translate('+x*s*.33+'px,'+y*s*.33+'px)';
}
const view=$('view');
function setScope(v){
  scoped=v;const sn=gun===GUNS.sniper;$('scope').hidden=!(v&&sn);
  if(v&&!sn)$('rds').removeAttribute('hidden');else $('rds').setAttribute('hidden','');
  $('cross').hidden=v;$('bscope').classList.toggle('on',v);
}
view.addEventListener('pointerdown',e=>{
  if(!playing||paused)return;e.preventDefault();capture(view,e.pointerId);const p=pt(e);
  if(e.pointerType==='mouse'){looks[e.pointerId]=p;if(e.button===2)setScope(!scoped);else{firing=true;fire();}return;}
  if(p.x<W*.4&&joy.id===null){joy.id=e.pointerId;joy.ox=p.x;joy.oy=p.y;const j=$('joy'),h=layoutOf('joy')[2]/2;j.style.left=(p.x-h)+'px';j.style.top=(p.y-h)+'px';}
  else looks[e.pointerId]=p;
});
view.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)joyMove(e);else look(e);});
for(const n of['pointerup','pointercancel','lostpointercapture'])view.addEventListener(n,e=>{if(e.pointerType==='mouse')firing=false;endPointer(e);});
function press(id,down,up){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(editing)return;capture(b,e.pointerId);down(e);});
  if(up)for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);
}
// fire buttons also turn the view while held
for(const id of['bfire','bfire2']){
  press(id,e=>{looks[e.pointerId]=pt(e);firing=true;$(id).classList.add('on');tryLock(1.55);fire();},e=>{delete looks[e.pointerId];firing=false;$(id).classList.remove('on');glooPlace();});
  $(id).addEventListener('pointermove',look);
}
press('bscope',()=>setScope(!scoped&&!fists));
press('bhide',()=>{if(running&&!crouchOn)slideT=.6;crouchOn=!crouchOn;$('bhide').classList.toggle('on',crouchOn);});
press('bre',reload);
$('bjump').addEventListener('pointerdown',()=>{if(para&&playing&&!paused)para.fall=true;});
press('bgloo',glooWall);
$('take').addEventListener('pointerdown',e=>{e.preventDefault();takeGun();});
press('bjump',jump);
press('s0',()=>switchGun(0));
press('s1',()=>switchGun(1));
press('s2',()=>switchGun(2));
function heal(){if(playing&&!paused&&!healT&&save.med>0&&hp<maxHp){healT=3;healHp=hp;say('মেডকিট লাগছে… গুলি করবেন না',3);}}
press('bmed',heal);
press('bskill',useSkill);
function pauseGame(){if(!playing)return;paused=true;firing=false;joy.x=joy.y=0;$('pause').hidden=false;}
press('bpause',pauseGame);
$('resume').addEventListener('click',()=>{paused=false;$('pause').hidden=true;});
$('quit').addEventListener('click',()=>toMenu('Main menu te phire elen.'));
window.addEventListener('keydown',e=>{
  if(!playing)return;keys[e.code]=true;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){crouchOn=!crouchOn;$('bhide').classList.toggle('on',crouchOn);}}
  if(e.code==='KeyR')reload();if(e.code==='KeyJ')jump();if(e.code==='Digit1')switchGun(0);if(e.code==='Digit2')switchGun(1);if(e.code==='KeyH')heal();if(e.code==='KeyF')setScope(!scoped&&!fists);if(e.code==='Digit3')setFists(true);if(e.code==='Escape')pauseGame();
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{firing=false;joy.x=joy.y=0;joy.id=null;for(const k in keys)keys[k]=false;});
root.addEventListener('contextmenu',e=>e.preventDefault());
