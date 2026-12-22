/* ---------- shooting ---------- */
const ray=new T.Raycaster(),mid={x:0,y:0};
function reload(){if(fists||reloadT>0||ammo>=mag||!playing)return;
  if(br&&reserve<=0){if(!ammo)say('গুলি শেষ! আরও গুলি খুঁজুন',1);return;}reloadT=(gun===GUNS.sniper?1.7:1.2)*(1-.2*save.up.reload)*(ch().reload||1);snd.click(0);snd.click(reloadT*.5);snd.click(reloadT*.85);hud();}
function liveParts(){
  const t=shootable.filter(o=>!(o.userData.br&&(o.userData.br.broken||o.userData.br.open>.5)));
  for(const e of enemies)if(!e.dead)e.g.traverse(o=>{if(o.isMesh&&o.userData.en&&o.visible&&o!==e.mark&&o.parent!==e.mark)t.push(o);});
  return t;
}
function assist(dir){
  let best=null,ba=(lockT?.12:scoped?.02:.055)*aimK();
  for(const e of enemies){
    if(e.dead)continue;
    const p=e.g.position.clone();p.y+=((lockT&&e===lockE?lockH:1.55)-e.sq*.8)*e.size;
    const d=p.sub(cam.position),dist=d.length(),a=d.normalize().distanceTo(dir);
    if(a<ba){ray.set(cam.position,d);ray.far=dist-.6;if(!ray.intersectObjects(shootable.filter(o=>!o.userData.br),false).length){ba=a;best=d;}ray.far=Infinity;}
  }
  return best;
}
function fire(){
  if(glooAim||para)return;
  if(cool>0||reloadT>0||!playing)return;
  if(fists){punch();return;}
  if(ammo<=0){reload();return;}
  ammo--;cool=gun.cd/((gs().rate||1)*(skillOn('rush')?1.4:1));me.flashT=.06;if(!lockT)pitch=clamp(pitch+({pistol:.012,smg:.005,shotgun:.045,rifle:.008,sniper:.06,ak:.014,m4:.006,lmg:.009,magnum:.04}[slots[cur]]||.01)*(scoped?.5:1),-.6,.75);
  const gk=slots[cur];snd.gun(gk);if(!lockT)aimY+=(gs().rec||1)*REC[gk]*(scoped?.5:1);me.g.rotation.y=Math.PI+yaw;me.arms.rotation.x=-pitch;me.recoil=1;kick=1;shake=gun===GUNS.pistol||gun===GUNS.smg?.05:.14;
  snd.shot(1,gun.snd);casing(me);setTimeout(snd.casing,420);
  scene.updateMatrixWorld();
  ray.setFromCamera(mid,cam);
  const aimDir=assist(ray.ray.direction)||ray.ray.direction.clone(),targets=liveParts();
  const from=scoped?cam.position.clone().addScaledVector(aimDir,1).add(V(0,-.2,0)):me.muzzle.getWorldPosition(V(0,0,0));
  const hurtNow=new Map();
  for(let p=0;p<gun.pel;p++){
    const d=aimDir.clone(),sp=gun.spread*(scoped?.35:1)*(lockT?.2:1);d.x+=R(-sp,sp);d.y+=R(-sp,sp);d.z+=R(-sp,sp);d.normalize();
    ray.set(cam.position,d);
    // skip anything between the camera and the player
    ray.near=scoped?0:Math.max(0,cam.position.distanceTo(pos)-1);
    const hit=ray.intersectObjects(targets,false)[0];ray.near=0;
    const end=hit?hit.point.clone():ray.ray.at(50,V(0,0,0));
    tracer(from,end,gs().c?.[1]);
    if(!hit)continue;
    const e=hit.object.userData.en,b=hit.object.userData.br;
    if(e){
      const head=hit.object.userData.head,h=hurtNow.get(e)||{d:0,head:false,end};h.d+=gun.dmg*(head?3:1)*(gs().dmg||1);h.head=h.head||head;hurtNow.set(e,h);
    }else if(b){
      b.hp-=gun.dmg;const door=b.type==='door';burst(end,door?0xc98e4a:0xd8f6ff,5,2.8);sparks(end,2);if(p<2)snd.knock(door);hole(hit);
      if(b.hp<=0)breakOpen(b);
    }else{sparks(end,gun.pel>1?2:6);puff(end,.6,.7,.55,0xd8c4b4);burst(end,0xcbb8a8,3,2.5);hole(hit);if(p===0)snd.ping();}
  }
  hurtNow.forEach((h,e)=>{
    e.hp-=h.d;e.flinch=e.boss?.4:1;if(!e.boss){e.aimT=0;e.cool=Math.max(e.cool,.6);e.mark.visible=false;}
    dealt+=Math.round(h.d*35);hitMark(h.head);damageText(h.end,Math.round(h.d*35),h.head);snd.thud();puff(h.end,.7,.4,.7,0xffe6d0);burst(h.end,0x4a3a44,5,2.5);
    if(e.hp<=0)killEnemy(e,h.head);else snd.grunt(false);
  });
  puff(from,.4,.5,.35);
  if(ammo===0)reload();
  hud();
}
function enemyShot(e){
  scene.updateMatrixWorld();
  const from=e.muzzle.getWorldPosition(V(0,0,0)),sp=(.5+Math.min(.4,from.distanceTo(pos)*.012))*DIFF().spread;
  const v=V(pos.x+R(-sp,sp),R(1.1,2.1)-crouch*.8+jumpY,pos.z+R(-sp,sp)).sub(from).normalize();
  const m=bulletMesh();m.position.copy(from);m.quaternion.setFromUnitVectors(UP,v);
  const o=beam(0xff6a2a,.045,1.5);o.quaternion.setFromUnitVectors(UP,v);o.position.copy(from);
  shots.push({tier:e.tier,from:from.clone(),m,o,v:v.multiplyScalar(22+Math.min(10,wave)),life:3});
  e.flashT=.07;e.recoil=1;casing(e);puff(from,.4,.5,.35);snd.shot(.4,e.boss?.6:.8);
}
function dropShot(s){s.m.children[2].material.dispose();scene.remove(s.m);scene.remove(s.o);s.o.material.dispose();}
