/* ---------- update ---------- */
function update(dt,now){
  if(proStep(dt))return;
  healStep(dt);skillStep(dt);airStep(dt);
  if(ch().regen&&hp<maxHp){const was=Math.ceil(hp);hp=Math.min(maxHp,hp+dt);if(Math.ceil(hp)!==was)hud();}
  glooStep(dt);lootStep(dt);
  cool-=dt;
  if(reloadT>0){reloadT-=dt;if(reloadT<=0){ammo=refill();hud();}}
  if(save.mode==='time'){const a=Math.ceil(timeLeft);timeLeft-=dt;if(Math.ceil(timeLeft)!==a)hud();if(timeLeft<=0){over('Somoy shesh!');return;}}
  // player
  let mx=joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=joy.y+(keys.KeyS?1:0)-(keys.KeyW?1:0);
  const shooting=firing||cool>0;
  if(shooting||scoped||crouchOn||mz>.5)running=false;$('brun').classList.toggle('on',running);
  slideT-=dt;if((running||slideT>0)&&Math.hypot(mx,mz)<.1)mz=-1;
  const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
  const speed=(slideT>0?13:scoped?2.5:crouchOn?3.2:running?10.5:shooting?4:7)*(fists?1.15:1)*(ch().spd||1)*(skillOn('speed')?1.6:1)*(ride?2.2:1)*(wading()?.55:1)*dt,moving=ml>.08;
  pos.x+=(mx*Math.cos(yaw)+mz*Math.sin(yaw))*speed;pos.z+=(-mx*Math.sin(yaw)+mz*Math.cos(yaw))*speed;collide(pos,.55);
  walk=moving?walk+dt*(shooting||scoped?7:11)*Math.min(1,ml):0;
  crouch+=((crouchOn?1:0)-crouch)*Math.min(1,dt*12);
  step(me,walk,moving?(running?1.45:1):0);
  me.spine.scale.y=1+(moving?0:Math.sin(now*.003)*.012);me.arms.rotation.z=reloadT>0?Math.sin(now*.02)*.12+.35:0;squat(me,crouch);aimStep(dt);
  jumpV-=(jumpV>0?17:24)*dt;const gy=floorY();if(!jumpV&&jumpY-gy<.5)jumpY=gy;jumpY=Math.max(gy,jumpY+jumpV*dt);if(jumpY<=gy)jumpV=0;
  if(air&&jumpY<=gy)landT=.22;air=jumpY>gy;landT=Math.max(0,landT-dt);
  me.g.position.set(pos.x,jumpY+(moving?Math.abs(Math.sin(walk))*(running?.16:.07):0),pos.z);const aiming=firing||cool>0||scoped;
  if(aiming||moving){const d=Math.PI+yaw-me.g.rotation.y;me.g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(aiming?1:Math.min(1,dt*12));}
  me.g.visible=!scoped;
  me.recoil=Math.max(0,me.recoil-dt*7);
  me.arms.rotation.x=(aiming?-pitch:.42)-me.recoil*.28+(reloadT>0?.5:0);me.arms.position.z=-me.recoil*.12;
  const lean=running&&moving?.3:moving?.08:0;
  me.spine.rotation.x+=(lean-me.spine.rotation.x)*Math.min(1,dt*10);me.arms.rotation.x-=me.spine.rotation.x;
  me.spine.rotation.y=running&&moving?Math.sin(walk)*.12:0;
  if(air){const t=clamp(jumpY,0,1);me.legs[0].rotation.x=-1.1*t;me.knees[0].rotation.x=1.6*t;me.legs[1].rotation.x=.25*t;me.knees[1].rotation.x=1.2*t;}
  else if(landT){const q=Math.sin(landT/.22*Math.PI);me.upper.position.y-=q*.22;for(let i=0;i<2;i++){me.legs[i].position.y-=q*.18;me.legs[i].rotation.x-=q*.5;me.knees[i].rotation.x+=q;}}
  me.spine.rotation.x=-me.recoil*.07;me.spine.position.y=1.05+Math.sin(now*.003)*.012;
  fistPose(dt);
  if(firing)fire();

  // spawning
  const alive=enemies.filter(e=>!e.dead).length;
  spawnT-=dt;
  if(toSpawn>0&&spawnT<=0&&alive<Math.min(save.mode==='time'?6:2+wave,6)){
    let free=breakables.filter(b=>!b.busy&&b.pos.distanceTo(pos)>9&&(save.mode!=='sniper'||b.type==='window'));
    // mostly spawn where the player is looking
    const ahead=free.filter(b=>(b.pos.x-pos.x)*-Math.sin(yaw)+(b.pos.z-pos.z)*-Math.cos(yaw)>4);
    if(ahead.length&&Math.random()<.75)free=ahead;
    if(free.length)spawn(free[Math.random()*free.length|0]);
    spawnT=Math.max(1.2,3.6-wave*.3);
  }
  for(const b of breakables){
    b.open+=(b.want-b.open)*Math.min(1,dt*7);
    for(const l of b.leaves)l.pivot.rotation.y=-l.dir*b.open*1.9;
  }

  // enemies
  const eye=V(pos.x,1.8-crouch*.8+jumpY,pos.z);
  for(const e of enemies){
    e.flinch=Math.max(0,e.flinch-dt*3.5);e.recoil=Math.max(0,e.recoil-dt*7);
    if(e.dead){
      e.dead+=dt;const k=Math.min(1,e.dead/.6),fall=k*k;
      e.g.rotation.order='YXZ';e.g.rotation.x=e.fallDir*fall*(e.win?.9:1.5);e.g.rotation.y+=e.twist*dt*(1-k);
      e.arms.rotation.x+=(-1.9-e.arms.rotation.x)*Math.min(1,dt*7);e.head.rotation.x=-.5*k;
      if(!e.win){step(e,0,0);e.legs[0].rotation.x=-.5*k;e.knees[0].rotation.x=1.1*k;e.g.position.y=.22*fall;if(!e.landed&&k>=1){e.landed=true;snd.thud();puff(e.g.position.clone().add(V(0,.3,0)),1.8,.8,.45,0xbfa8a0);}}
      else if(e.dead>.35)e.g.position.y-=dt*2.2;
      if(e.dead>3)e.g.position.y-=dt*1.2;
      if(e.dead>4){freeModel(e);e.gone=true;}
      continue;
    }
    e.t+=dt;
    const at=e.g.position,gunPos=V(at.x,at.y+1.7*e.size-(e.sq||0)*.8,at.z),sees=!blocked(gunPos,eye);
    let move=false;
    if(e.win){at.y=e.home.y-Math.max(0,.6-e.t)*1.8;}
    else if(e.t>.35){
      e.moveT-=dt;
      const d=V(e.goal.x-at.x,0,e.goal.z-at.z),len=d.length();
      if(len<.4)e.out=true;
      if(e.out&&(e.moveT<=0||(len<.4&&!sees))&&e.aimT<=0&&!e.burst){
        const a=Math.random()*6.28,r=sees?R(7,14):R(4,8);
        const c=br&&(!sees||at.distanceTo(pos)>30)?at:pos;e.goal.set(clamp(c.x+Math.sin(a)*r,3-LIM,LIM-3),0,clamp(c.z+Math.cos(a)*r,3-LIM,LIM-3));collide(e.goal,.7);e.moveT=R(2,4);
      }
      if(len>=.4&&e.aimT<=0){move=true;const before=at.clone();d.normalize();at.addScaledVector(d,(e.boss?2.3:3.2)*dt);if(e.out)collide(at,.55);
        if(before.distanceTo(at)<dt*1.2){at.x+=-d.z*3*dt;at.z+=d.x*3*dt;collide(at,.55);}
        e.walk+=dt*10;}
      at.y=move?Math.abs(Math.sin(e.walk))*.08:0;
    }
    e.duckT-=dt;if(e.duckT<=0&&!move&&e.aimT<=0){e.duck=e.duck?0:1;e.duckT=e.duck?R(.6,1.1):R(2,4);}
    if(move||e.aimT>0||e.boss)e.duck=0;
    e.sq=(e.sq||0)+((e.duck&&!e.win?.55:0)-(e.sq||0))*Math.min(1,dt*9);
    step(e,e.walk,move?1:0);squat(e,e.sq);
    const face=move?Math.atan2(e.goal.x-at.x,e.goal.z-at.z):Math.atan2(pos.x-at.x,pos.z-at.z);
    e.g.rotation.y+=Math.atan2(Math.sin(face-e.g.rotation.y),Math.cos(face-e.g.rotation.y))*Math.min(1,dt*9);
    e.spine.position.y=1.05+Math.sin(e.t*3)*.018;
    e.spine.rotation.x=-e.flinch*.55+(move?.18:0);e.spine.rotation.z=Math.sin(e.t*1.7)*.04+e.flinch*.2;
    e.head.rotation.y=e.aimT>0?0:Math.sin(e.t*1.3)*.3;e.head.rotation.x=-e.flinch*.4;
    const aiming=e.aimT>0||e.burst>0,down=Math.atan2(at.y+1.7*e.size-1.6,Math.hypot(pos.x-at.x,pos.z-at.z));
    e.arms.rotation.x+=((aiming?down:.55)-e.arms.rotation.x)*Math.min(1,dt*10);
    e.arms.rotation.x-=e.recoil*.12;e.arms.position.z=-e.recoil*.1;
    e.cool-=dt;
    if(e.burst>0){
      e.gap-=dt;
      if(e.gap<=0){enemyShot(e);e.burst--;e.gap=.2;if(!e.burst)e.cool=R(1.6,3)-Math.min(.8,wave*.1);}
    }else if(e.aimT>0){
      e.aimT-=dt;e.mark.visible=Math.sin(e.aimT*30)>-.3;
      if(e.aimT<=0){e.mark.visible=false;e.burst=e.boss?5:Math.random()<Math.min(.6,.1+wave*.1)?3:1;e.gap=0;}
    }else if(e.cool<=0&&sees&&(!br||at.distanceTo(pos)<26)&&!e.foe&&!e.duck&&e.t>.6){e.aimT=.65*DIFF().react;}
  }
  enemies=enemies.filter(e=>!e.gone);
  if(br)botStep(dt);

  // enemy bullets
  const meBox=new T.Box3(V(pos.x-.45,jumpY,pos.z-.45),V(pos.x+.45,jumpY+2.45-crouch*.85,pos.z+.45));
  const r=new T.Ray(),hitP=V(0,0,0);
  for(const s of shots){
    const prev=s.m.position.clone(),st=s.v.clone().multiplyScalar(dt),len=st.length();
    r.set(prev,st.clone().normalize());
    s.m.position.add(st);s.o.position.copy(s.m.position).addScaledVector(r.direction,-.8);s.life-=dt;
    const touches=bx=>r.intersectBox(bx,hitP)&&hitP.distanceTo(prev)<=len;
    if(solids.some(touches)){s.gone=true;sparks(hitP,6);puff(hitP,.6,.5,.45);snd.ping();}
    else if(touches(meBox)){s.gone=true;hp-=8*DIFF().dmg*(1+(s.tier||0)*.2)*(1-.15*save.up.armor)*(1-.15*vest)*(1-.1*helmet)*(ch().def||1)*(skillOn('shield')?0:1);hurtT=.55;dirT=1;dirFrom=s.from;shake=.3;burst(hitP,0x4a3a44,6,3);puff(hitP,.8,.4,.6,0xffd0c0);snd.thud();snd.grunt(false);hud();}
    else if(!s.near&&s.m.position.distanceTo(pos)<3){s.near=true;snd.whiz();}
    if(!s.gone&&(s.life<=0||s.m.position.y<0)){s.gone=true;if(s.m.position.y<0){sparks(s.m.position,4);puff(s.m.position,.6,.6,.45,0xd8c4b4);}}
    if(s.gone)dropShot(s);
  }
  shots=shots.filter(s=>!s.gone);

  if(hp<=0){if(br)lose('আপনি পড়ে গেছেন!');else over('Apni porey gechen!');return;}
  if(!br&&toSpawn<=0&&!enemies.length){
    const before=waveT;waveT+=dt;
    if(!before){reward(50+wave*10);say('Wave clear! +'+(50+wave*10)+' coin',2);snd.coin();hud();}
    if(waveT>2.5){waveT=0;wave++;if(save.mode!=='survival')hp=Math.min(maxHp,hp+30);ammo=mag;clip=slots.map(k=>k?magOf(k):0);reloadT=0;startWave();}
  }
}
function effects(dt){
  for(const p of bits){
    p.t-=dt;const m=p.m;
    if(!p.still){
      p.v.y-=(p.spark?6:11)*dt;m.position.addScaledVector(p.v,dt);
      if(!m.isSprite){m.rotation.x+=p.spin.x*dt;m.rotation.y+=p.spin.y*dt;m.rotation.z+=p.spin.z*dt;}
      if(m.position.y<.07){
        m.position.y=.07;
        if(Math.abs(p.v.y)>1.2){p.v.y*=-.35;p.v.x*=.6;p.v.z*=.6;}
        else{p.still=true;if(p.shell||p.rest){m.rotation.x=Math.PI/2;}}
      }
    }
    if(p.t<=0){scene.remove(m);if(m.isSprite)m.material.dispose();p.gone=true;}
  }
  bits=bits.filter(p=>!p.gone);
  while(litter.length>60){const o=litter.shift();scene.remove(o);bits=bits.filter(p=>p.m!==o);}
  for(const p of puffs){p.t-=dt;const k=Math.max(0,p.t/p.life);p.o.position.addScaledVector(p.v,dt);const sz=p.size*(2-k);p.o.scale.set(sz,sz,1);p.o.material.opacity=p.op*k;if(p.t<=0){scene.remove(p.o);p.o.material.dispose();}}
  puffs=puffs.filter(p=>p.t>0);
  for(const s of streaks){s.s+=110*dt;moveStreak(s);if(s.s-s.len/2>s.dist){scene.remove(s.o);scene.remove(s.head);s.o.material.dispose();s.head.children[2].material.dispose();s.gone=true;}}
  streaks=streaks.filter(s=>!s.gone);
  let el=null;
  for(const c of[me,...enemies]){
    c.flashT-=dt;c.flash.visible=c.flashT>0;
    if(c.flash.visible){c.flash.material.rotation=R(0,6);const sz=R(.8,1.25);c.flash.scale.set(sz,sz,1);if(c!==me)el=c;}
  }
  myLight.intensity=me.flashT>0?3:0;if(me.flashT>0)me.muzzle.getWorldPosition(myLight.position);
  enLight.intensity=el?2.5:0;if(el)el.muzzle.getWorldPosition(enLight.position);
  kick=Math.max(0,kick-dt*8);
  markT-=dt;
  if(weather){const a=weather.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(builtMap==='desert'?.3:1.8);if(y<0)y=14;a.setY(i,y);if(builtMap==='desert'){let x=a.getX(i)+dt*4;if(x>25)x=-25;a.setX(i,x);}}a.needsUpdate=true;}
  hurtT-=dt;$('hurt').style.opacity=Math.max(0,hurtT*1.8);
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0;}
}
