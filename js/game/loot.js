/* loot on the field */
function spawnLoot(){
  loot=[];const kinds=['gun','gun','gun','ammo','ammo','med','vest','gloo',...(br?['helmet','bag']:[])],col={helmet:0xffffff,bag:0xb06cff,gun:0xff5a4a,ammo:0xffc23d,med:0x35e070,vest:0x5a8cff,gloo:0x9fe8ff},guns=Object.keys(GUNS);
  for(let i=0;i<(br?150:21);i++){
    let x,z,n=0;do{x=R(4-LIM,LIM-4);z=R(4-LIM,LIM-4);}while(n++<30&&solids.some(b=>x>b.min.x-.8&&x<b.max.x+.8&&z>b.min.z-.8&&z<b.max.z+.8));
    const k=kinds[i%kinds.length],g=group(world,x,.45,z);
    const w=guns[Math.random()*guns.length|0];
    if(k==='gun'){
      const h=group(g,0,.1,0);h.scale.setScalar(1.5);gunShape(w,h);
      const t=tex(128,32,c=>{c.fillStyle='#000b';c.fillRect(0,0,128,32);c.fillStyle='#ffd45a';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText(GUNS[w].n,64,24);});
      const tag=new T.Sprite(new T.SpriteMaterial({map:t}));tag.position.y=.9;tag.scale.set(1.3,.33,1);g.add(tag);
    }else box(.45,.35,.45,glow(col[k]),0,0,0,g);
    loot.push({k,g,w});
  }
}
function drop(l){world.remove(l.g);l.g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});loot.splice(loot.indexOf(l),1);}
function lootStep(dt){
  near=null;if(glooAim)moveWall(ghost);
  for(const l of[...loot]){
    l.g.rotation.y+=dt*2;if(Math.hypot(l.g.position.x-pos.x,l.g.position.z-pos.z)>1.4)continue;
    if(l.k==='gun'){near=l;continue;}
    if(l.k==='ammo'){
      if(br){const max=120+60*bagLv;if(reserve>=max)continue;reserve=Math.min(max,reserve+30);say('গুলি +৩০');}
      else{ammo=mag;clip=slots.map(k=>k?magOf(k):0);reloadT=0;say('গুলি ভরা হলো');}
    }
    if(l.k==='helmet'){if(helmet>=3)continue;helmet++;say('হেলমেট লেভেল '+helmet);}
    if(l.k==='bag'){if(bagLv>=3)continue;bagLv++;say('ব্যাকপ্যাক লেভেল '+bagLv);}
    if(l.k==='med'){save.med++;store();say('Medkit +1');}
    if(l.k==='vest'){if(vest>=3)continue;vest++;say('Vest Lv '+vest);}
    if(l.k==='gloo'){glooN++;$('gn').textContent=glooN;say('Gloo Wall +1');}
    snd.coin();drop(l);hud();
  }
  $('take').hidden=!near;if(near)$('take').textContent='Nin: '+GUNS[near.w].n;
}
function takeGun(){
  if(!near||!playing||paused)return;const k=near.w;if(fists)setFists(false);clip[cur]=ammo;
  cur=isSmall(k)?2:cur<2&&slots[cur]&&slots[0]&&slots[1]?cur:!slots[0]?0:!slots[1]?1:0;slots[cur]=k;gun=GUNS[k];mag=magOf(k);ammo=clip[cur]=mag;reloadT=0;setScope(false);
  const rot=me.g.rotation.y;freeModel(me);me=person(...SKINS[save.skin].c,SKINS[save.skin].o,k);me.g.rotation.y=rot;me.g.position.set(pos.x,jumpY,pos.z);
  drop(near);near=null;$('take').hidden=true;snd.click(0);hud();
}
function glooStep(dt){
  for(let i=gloos.length-1;i>=0;i--){const g=gloos[i];if((g.t-=dt)>0)continue;
    for(const o of g.m){world.remove(o);o.geometry.dispose();o.material.dispose();}
    solids=solids.filter(b=>!g.b.includes(b));shootable=shootable.filter(o=>!g.m.includes(o));gloos.splice(i,1);}
}
function forest(){
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r=R(34,44),h=R(7,13),x=Math.cos(a)*r,z=Math.sin(a)*r;
    for(const o of[cyl(.3,.4,h*.4,0x5c3a24,x,h*.2,z,world),mesh(new T.ConeGeometry(h*.25,h*.8,8),0x2f6b3a,x,h*.7,z,world)])o.castShadow=false;}
}
function collide(p,r){
  for(const b of solids){
    if(b.min.y>(p===pos?jumpY+1:1))continue;
    if(p===pos&&jumpY>0&&b.max.y<=jumpY+.15)continue;
    const cx=clamp(p.x,b.min.x,b.max.x),cz=clamp(p.z,b.min.z,b.max.z),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d<r){
      if(d>.0001){p.x=cx+dx/d*r;p.z=cz+dz/d*r;}
      else{const a=p.x-b.min.x,c=b.max.x-p.x,e=p.z-b.min.z,f=b.max.z-p.z,m=Math.min(a,c,e,f);if(m===a)p.x=b.min.x-r;else if(m===c)p.x=b.max.x+r;else if(m===e)p.z=b.min.z-r;else p.z=b.max.z+r;}
    }
  }
  p.x=clamp(p.x,.8-LIM,LIM-.8);p.z=clamp(p.z,.8-LIM,LIM-.8);
}
const tmp=V(0,0,0),sight=new T.Ray();
function blocked(a,b){
  const d=b.clone().sub(a),len=d.length();sight.set(a,d.normalize());
  return solids.some(s=>sight.intersectBox(s,tmp)&&tmp.distanceTo(a)<len);
}
