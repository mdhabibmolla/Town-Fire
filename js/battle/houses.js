/* ---------- বড় ঘর: দরজা দিয়ে হেঁটে, জানালা দিয়ে লাফিয়ে ঢোকা যায় ---------- */
let houses=[];
function bigHouse(x,z,col,type){
  const W=12,D=9,Y=4,m=new T.MeshStandardMaterial({map:brick(col),roughness:.9}),h={x,z,doors:[],roof:null};
  const part=(cx,cz,w,d,y,ht,mt,block)=>{const o=box(w,ht,d,mt||m,x+cx,y+ht/2,z+cz,world);shootable.push(o);if(block)solid(x+cx,z+cz,w,d,y+ht);return o;};
  // len লম্বা দেয়াল; ফাঁক: [মাঝখান, চওড়া, জানালা কিনা]
  const side=(along,at,len,gaps)=>{
    const put=(a,w,y,ht,mt,block)=>along?part(a,at,w,.3,y,ht,mt,block):part(at,a,.3,w,y,ht,mt,block);
    let from=-len/2;
    for(const[c,w,win]of gaps){const l=c-w/2;put((from+l)/2,l-from,0,Y,0,true);put(c,w,2.7,Y-2.7);
      if(win){put(c,w,0,.9,0,true);for(const y of[.9,2.65])put(c,w+.3,y,.08,mat(0xf2e2c8));put(c,.08,.9,1.8,mat(0xf2e2c8));}from=c+w/2;}
    put((from+len/2)/2,len/2-from,0,Y,0,true);
  };
  side(true,D/2,W,[[-3.6,2,1],[0,2.2],[3.6,2,1]]);
  side(true,-D/2,W,[[-3,2,1],[3,2.2]]);
  side(false,-W/2,D,[[0,2.4,1]]);side(false,W/2,D,[[0,2.4,1]]);
  side(false,1,D,[[1.5,2.2]]);
  for(const[dx,dz]of[[0,D/2],[3,-D/2]]){const g=group(world,x+dx-1.1,0,z+dz);box(2.2,2.65,.1,0x6b3d22,1.1,1.33,0,g);box(.1,.1,.2,0xffc23d,1.95,1.3,0,g);h.doors.push({g,x:x+dx,z:z+dz});}
  box(W-.4,.04,D-.4,0x8a6a4a,x,.03,z,world);
  // খাট, টেবিল, আলমারি
  part(-4,-3,2.8,1.8,0,.5,mat(0x6b4a2a),true);part(-4,-3,2.6,1.6,.5,.2,mat(0x2e6f9a));part(-5,-3,.6,1.3,.7,.15,mat(0xf4f0e6));
  part(-4,2.5,1.6,1.2,.8,.1,mat(0x8a5a34),true);part(-4,2.5,.25,.25,0,.8,mat(0x4a2f1c));
  part(4.8,0,.8,2.4,0,2.2,mat(0x5a3620),true);part(4.38,0,.05,.1,1,.4,mat(0xffc23d));
  h.roof=group(world,x,0,z);
  if(type===1){
    const tin=mat(0x9aa7b2);
    for(const q of[-1,1])box(W+1,.12,5.6,tin,0,Y+.95,q*2.45,h.roof).rotation.x=q*.37;
    for(const q of[-W/2,W/2])for(const[d,y]of[[6.6,.3],[3,1]])box(.2,.7,d,m,q,Y+y,0,h.roof);
    box(W+1,.16,.3,0x8a3b2b,0,Y+1.95,0,h.roof);
  }else{
    box(W+.8,.3,D+.8,type===2?0x35506a:0x8a3b2b,0,Y+.15,0,h.roof);
    rail(0,4.6,12.2,.2,Y+.3,h.roof);rail(0,-4.6,12.2,.2,Y+.3,h.roof);rail(-6.1,0,.2,9,Y+.3,h.roof);rail(6.1,.8,.2,7.6,Y+.3,h.roof);
    cyl(.9,.9,1.4,0x1c2430,-3.8,Y+1,-2.4,h.roof);
    stairs(x,z);
  }
  if(type===2){box(W,.15,1.2,0xf2e2c8,0,2.75,D/2+.6,h.roof);for(const q of[-5.8,-1.8,1.8,5.8])box(.15,2.7,.15,0xf2e2c8,q,1.35,D/2+1.1,h.roof);}
  if(type===3){for(let i=0;i<10;i++)box(1.2,.1,1.4,i%2?0xf4f0e6:0xd63a4a,-5.4+i*1.2,2.9,D/2+.7,h.roof).rotation.x=.25;sign('দোকান',x,z+D/2+.4);}
  houses.push(h);
}
function houseStep(dt){
  const near=(q,d)=>Math.hypot(pos.x-q.x,pos.z-q.z)<d||enemies.some(e=>!e.dead&&Math.hypot(e.g.position.x-q.x,e.g.position.z-q.z)<d);
  for(const h of houses){
    h.roof.visible=!(jumpY<3&&Math.abs(pos.x-h.x)<6.4&&Math.abs(pos.z-h.z)<4.9);
    if(Math.hypot(pos.x-h.x,pos.z-h.z)>40)continue;
    for(const d of h.doors)d.g.rotation.y+=((near(d,2.6)?-1.7:0)-d.g.rotation.y)*Math.min(1,dt*8);
  }
}
function brStart(){
  LIM=120;houses=[];
  for(const o of world.children.slice(1))world.remove(o);
  solids=[];shootable=[world.children[0]];breakables=[];weather=null;world.children[0].scale.set(2.3,2.3,1);scene.fog.far=160;
  const names=['চা স্টল','মুদি দোকান','বাজার','পুরান গলি'];
  let n=0;
  for(let x=-88;x<=88;x+=44)for(let z=-88;z<=88;z+=44){
    const a=x+R(-7,7),b=z+R(-7,7);bigHouse(a,b,['#b9523f','#3f7f86','#c08a3e','#6d5a9c','#4f8a5a'][n%5],n%4);
    if(n%3===0)sign(names[n/3%4|0],a,b+7);n++;
  }
  roads();towers();
  for(let i=0;i<240;i++){const x=R(-116,116),z=R(-116,116);if(solids.some(q=>x>q.min.x-2&&x<q.max.x+2&&z>q.min.z-2&&z<q.max.z+2)||onRoad(x,z))continue;
    if(i%3){shootable.push(cyl(.25,.35,2.6,0x5c3a24,x,1.3,z,world));mesh(new T.ConeGeometry(1.6,3,8),0x2f6b3a,x,3.8,z,world).castShadow=false;solid(x,z,.6,.6,2.6);}
    else{shootable.push(box(3.2,1.6,.4,0x7d8a92,x,.8,z,world));solid(x,z,3.2,.4,1.6);}}
  areas();spawnLoot();world.traverse(o=>{if(o.isMesh)o.castShadow=false;});ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.1));resize();
  for(let i=0;i<24;i++){
    const e=person(shirts[i%6],0x2a2333,0x222222);let x,z;
    do{x=R(-110,110);z=R(-110,110);}while(Math.hypot(x,z)<14);
    Object.assign(e,{b:{busy:false,want:0},win:false,boss:false,max:4,hp:4,t:1,cool:R(1,3),aimT:0,burst:0,gap:0,dead:0,flinch:0,duck:0,duckT:R(2,4),walk:0,moveT:R(0,3),out:true,size:1});
    e.g.position.set(x,0,z);collide(e.g.position,.7);e.home=e.g.position.clone();e.goal=e.home.clone();
    e.mark=box(.14,.45,.1,glow(0xff2a2a),0,3.15,0,e.g);e.mark.visible=false;
    e.g.traverse(o=>{if(o.isMesh){o.userData.en=e;o.castShadow=false;}});e.name=BOTS[i];e.tag=sign(e.name,0,0,e.g,2.8,1.6);enemies.push(e);
  }
  slots=[null,null,'pistol'];cur=2;gun=GUNS.pistol;mag=magOf('pistol');ammo=mag;clip=[0,0,mag];
  freeModel(me);me=person(...SKINS[save.skin].c,SKINS[save.skin].o,'pistol');
  toSpawn=0;aliveN=25;fightT=8;comboAt=0;
  zc={x:0,z:0,r:170,stage:0,t:30,shrink:false,tick:0};nextZone();
  para={fall:false,alt:60,t:0,z:0,snd:0,dir:Math.random()<.5?1:-1};pos.set(-105*para.dir,0,R(-60,60));para.z=pos.z;plane.rotation.y=para.dir>0?0:Math.PI;plane.visible=true;yaw=-Math.PI/2*para.dir;pitch=-.35;
  say('প্লেন থেকে লাফ দিতে লাফ বাটন চাপুন',4);hud();
}
function nextZone(){const nr=Math.max(6,zc.r*(zc.r>90?.6:.55)),d=Math.min(zc.r-nr,30)*Math.random(),a=R(0,6.28);zc.n={x:clamp(zc.x+Math.cos(a)*d,-90,90),z:clamp(zc.z+Math.sin(a)*d,-90,90),r:nr};}
function lose(why){const r=aliveN;rankAdd(r);result(why,r);}
function brStep(dt){
  sun.position.set(pos.x-14,26,pos.z+10);sun.target.position.copy(pos);sun.target.updateMatrixWorld();
  if(para){
    para.t+=dt;plane.position.set(para.dir*(30*para.t-105),62.5,para.z);
    if((para.snd-=dt)<=0){para.snd=.25;tone('sawtooth',95,80,.3,.07);}
    const open=para.alt<18;
    if(!para.fall){pos.x+=para.dir*30*dt;if(para.t>7)para.fall=true;}
    else{const mx=joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=joy.y+(keys.KeyS?1:0)-(keys.KeyW?1:0),sp=(open?9:16)*dt;
      pos.x+=(mx*Math.cos(yaw)+mz*Math.sin(yaw))*sp;pos.z+=(-mx*Math.sin(yaw)+mz*Math.cos(yaw))*sp;para.alt-=(open?6:14+Math.max(0,-pitch)*16)*dt;}
    me.g.visible=para.fall;$('info').textContent='উচ্চতা '+Math.max(0,Math.round(para.alt*5))+' m';
    pos.x=clamp(pos.x,-116,116);pos.z=clamp(pos.z,-116,116);jumpY=Math.max(0,para.alt);
    me.g.position.set(pos.x,jumpY,pos.z);me.g.rotation.y=Math.PI+yaw;chute.visible=para.fall&&open;chute.position.set(pos.x,jumpY+3.6,pos.z);
    if(para.alt<=0){para=null;chute.visible=plane.visible=false;hud();jumpY=jumpV=0;pitch=0;collide(pos,.55);say('নেমে গেছেন! অস্ত্র খুঁজুন',2);}
    return true;
  }
  houseStep(dt);extraStep();const z=zc;z.t-=dt;
  if(!z.shrink){if(z.t<=0&&z.stage<5){z.shrink=true;z.t=18;z.from={x:z.x,z:z.z,r:z.r};say('জোন ছোট হচ্ছে!',2);}}
  else{const k=clamp(1-z.t/18,0,1);for(const q of['x','z','r'])z[q]=z.from[q]+(z.n[q]-z.from[q])*k;if(z.t<=0){z.shrink=false;z.stage++;z.t=22;nextZone();}}
  zone.visible=true;zone.position.set(z.x,7,z.z);zone.scale.set(z.r,1,z.r);
  z.tick+=dt;
  if(z.tick>=1){z.tick=0;
    if(Math.hypot(pos.x-z.x,pos.z-z.z)>z.r){hp-=3+z.stage*2;hurtT=.4;say('জোনের ভেতরে যান!',1);hud();}
    for(const e of enemies)if(!e.dead&&Math.hypot(e.g.position.x-z.x,e.g.position.z-z.z)>z.r){e.goal.set(z.x,0,z.z);e.moveT=3;if((e.hp-=.3)<=0)botDie(e,'জোন');}
  }
  const live=enemies.filter(e=>!e.dead);
  const n=enemies.filter(e=>!e.dead).length+1;if(n!==aliveN){aliveN=n;hud();}
  if(hp<=0){lose('আপনি পড়ে গেছেন!');return true;}
  if(n===1){booyah();return true;}
  return false;
}
function botDie(e,by){e.dead=.001;e.mark.visible=false;e.tag.visible=false;flyOff(e.gun,V(R(-2,2),3,R(-2,2)));feed('☠ '+by+' ▸ '+e.name);}
function combo(head){const t=performance.now();comboN=t-comboAt<5000?comboN+1:1;comboAt=t;if(comboN>1)setTimeout(()=>banner(['ডাবল কিল!','ট্রিপল কিল!','আনস্টপেবল!'][Math.min(comboN,4)-2],head),350);buzz(head?[30,30,60]:30);}
function buzz(p){if(navigator.vibrate)navigator.vibrate(p);}
