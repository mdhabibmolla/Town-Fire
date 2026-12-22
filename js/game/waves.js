let zoneR=34,zoneT=0,zoneWave=0;
const zone=new T.Mesh(new T.CylinderGeometry(1,1,14,48,1,true),new T.MeshBasicMaterial({color:0x2a8cff,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}));
zone.position.y=7;
zone.visible=false;
scene.add(zone);
function banner(t,head){
  const d=$('banner');d.textContent=(head?'🎯 HEADSHOT  ':'☠ ')+t;d.className='';void d.offsetWidth;d.className='show';
  if(head)try{tone('triangle',1500,900,.25,.5);}catch(e){}
}
function result(title,rank,bonus=0){
  save.coins+=bonus;store();over(title);
  $('rtitle').textContent=title;
  $('bsub').textContent=(save.name||'আপনি')+(rank?' • র‍্যাঙ্ক #'+rank:'')+' • কিল '+kills+' • ড্যামেজ '+dealt+' • কয়েন '+(earned+bonus);
  $('booyah').hidden=false;
}
function booyah(){if(br)rankAdd(1);result('BOOYAH!',br?1:0,200);}
function proStep(dt){
  if(br)return brStep(dt);
  if(save.mode==='wave'&&wave>5){booyah();return true;}
  if(zoneWave!==wave){zoneWave=wave;zoneR=34;}
  zoneR=Math.max(9,zoneR-dt*.35);zone.visible=true;zone.scale.set(zoneR,1,zoneR);
  if(Math.hypot(pos.x,pos.z)>zoneR){zoneT+=dt;if(zoneT>1){zoneT=0;hp-=5;hurtT=.4;say('Safe Zone-e dhukun!',1);hud();if(hp<=0){over('Zone-e haralen');return true;}}}
  return false;
}
function addHut(x,z){
  const wall=(dx,dz,w,d,h,y=0)=>{const o=box(w,h,d,0xb98a5a,x+dx,y+h/2,z+dz,world);shootable.push(o);if(!y)solid(x+dx,z+dz,w,d,h);};
  wall(-1.8,2.5,1.4,.3,2.8);wall(1.8,2.5,1.4,.3,2.8);wall(0,2.5,2.2,.3,.6,2.2);wall(0,-2.5,5,.3,2.8);
  for(const q of[-2.5,2.5]){wall(q,-1.7,.3,1.6,2.8);wall(q,1.7,.3,1.6,2.8);wall(q,0,.3,1.8,1);}
  box(5.6,.25,5.6,0x8a3b2b,x,2.95,z,world);
}
function decorate(){
  addHut(-17,12);addHut(16,9);
  for(let i=0;i<220;i++){const o=mesh(new T.ConeGeometry(.09,R(.2,.45),4),0x4f9a3c,R(-22,22),.12,R(-22,22),world);o.castShadow=false;}
  for(let i=0;i<14;i++){const c=group(world,R(-60,60),R(20,30),R(-60,60));for(let j=0;j<3;j++){const b=ball(R(1.5,3),glow(0xf4f7ff),j*2.5,R(-.5,.5),0,c);b.castShadow=false;b.scale.y=.5;}}
}
function startWave(){
  toSpawn=save.mode==='time'?999:3+wave*2;spawnT=2;
  say(save.mode==='time'?'90 second!':'Wave '+wave,2);
  if(save.mode==='boss'){toSpawn=2+wave;const d=breakables.filter(b=>b.type==='door'&&!b.busy);spawn(d[Math.random()*d.length|0],true);toSpawn++;say('Sardar ashche!',2);}
  hud();
}
function clearActors(){
  enemies.forEach(freeModel);enemies=[];shots.forEach(dropShot);shots=[];
  litter.forEach(o=>scene.remove(o));litter=[];bits.forEach(p=>scene.remove(p.m));bits=[];
  puffs.forEach(p=>scene.remove(p.o));puffs=[];streaks.forEach(s=>{s.head.children[2].material.dispose();scene.remove(s.o);scene.remove(s.head);});streaks=[];
  debris.forEach(o=>o.parent&&o.parent.remove(o));debris.length=0;holes.forEach(o=>o.parent&&o.parent.remove(o));holes=[];
}
function start(){
  clearActors();buildMap(save.map);skillReset();
  freeModel(me);const main0=save.mode==='sniper'?'sniper':save.gun;me=person(...SKINS[save.skin].c,SKINS[save.skin].o,main0);
  const main=save.mode==='sniper'?'sniper':save.gun,other=main!=='pistol'?'pistol':['m4','ak','rifle','lmg','smg','shotgun','magnum','sniper'].find(k=>save.own[k])||null;
  const bigs=Object.keys(GUNS).filter(k=>!isSmall(k)&&save.own[k]&&k!==main).reverse();
  const small=isSmall(main)?main:save.own.magnum?'magnum':'pistol';
  slots=isSmall(main)?[bigs[0]||null,bigs[1]||null,small]:[main,bigs[0]||null,small];
  cur=slots.indexOf(main);gun=GUNS[main];mag=magOf(main);ammo=mag;clip=slots.map(k=>k?magOf(k):0);jumpY=jumpV=0;
  maxHp=100+25*save.up.health;hp=maxHp;kills=0;$('feed').textContent='';$('nums').textContent='';score=0;earned=0;wave=1;timeLeft=90;waveT=0;
  pos.set(0,0,14);me.g.rotation.y=Math.PI;yaw=0;pitch=.02;crouchOn=false;running=false;glooN=3+(ch().gloo||0);gloos=[];glooAim=false;ghost=null;vest=0;helmet=0;bagLv=0;reserve=36;healT=0;near=null;zoneWave=0;$('booyah').hidden=true;br=save.mode==='br';LIM=24;floors=[];rides=[];extraOff();ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));resize();para=null;chute.visible=plane.visible=false;dealt=0;scene.fog.far=90;zone.position.set(0,7,0);sun.position.set(-14,26,10);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();if(!br){decorate();spawnLoot();}$('bgloo').classList.remove('on');$('take').hidden=true;if(br)spawnLoot();forest();$('gn').textContent=glooN;aimX=aimY=lockT=landT=air=0;crouch=0;scoped=false;reloadT=cool=0;firing=false;
  setScope(false);['bhide','bfire','bfire2'].forEach(i=>$(i).classList.remove('on'));
  $('menu').hidden=true;$('shop').hidden=true;$('pause').hidden=true;$('hud').hidden=false;playing=true;paused=false;if(br)brStart();else startWave();applyGfx();setFists(false);
}
function toMenu(text){
  playing=false;paused=false;firing=false;setScope(false);$('hud').hidden=true;$('pause').hidden=true;$('menu').hidden=false;
  if(text)$('intro').textContent=text;$('go').textContent=text?'Abar kheli':'Shuru';renderMenus();
}
function over(title){toMenu(title+' Score: '+score+(br?'':', Wave: '+wave)+', coin pelen: '+earned);}
