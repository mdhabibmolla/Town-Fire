/* ---------- active skill, airdrop, rank ---------- */
let slowT=0,rings=[],skT=0,skCd=0,skMarks=[],airT=25,air1=null;
const skillOn=k=>skT>0&&ch().sk===k;
const SKC={speed:0xffc23d,heal:0x35e070,shield:0x4aa8ff,rush:0xff5a2a,scan:0xd06bff};
function fxRing(p,col,follow){
  const m=new T.Mesh(new T.TorusGeometry(1,.08,8,40),new T.MeshBasicMaterial({color:col,transparent:true,depthWrite:false}));
  m.rotation.x=Math.PI/2;m.position.copy(p);scene.add(m);rings.push({m,t:0,follow});
}
function dropRing(x){scene.remove(x.m);x.m.geometry.dispose();x.m.material.dispose();}
function ringStep(dt){
  rings=rings.filter(x=>{
    x.t+=dt;const live=x.follow?skT>0:x.t<.6;
    if(!live){dropRing(x);return false;}
    if(x.follow){x.m.position.set(pos.x,jumpY+1+Math.sin(x.t*4)*.8,pos.z);x.m.scale.setScalar(.9);}
    else{x.m.scale.setScalar(.4+x.t*4);x.m.position.y+=dt*2;x.m.material.opacity=1-x.t/.6;}
    return true;
  });
}
function skillHud(){const b=$('bskill');b.textContent=skCd>0?Math.ceil(skCd):ch().sn;b.classList.toggle('on',skT>0);b.style.filter=skCd>0&&skT<=0?'grayscale(1)':'';}
function clearMarks(){skMarks.forEach(m=>{m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose();});skMarks=[];}
function skillReset(){rings.forEach(dropRing);rings=[];slowT=0;skT=skCd=0;airT=25;air1=null;clearMarks();skillHud();}
function useSkill(){
  if(!playing||paused||skCd>0)return;
  const c=ch();skT=c.dur;skCd=c.cd;
  if(c.sk==='rush'){reloadT=0;ammo=refill();hud();}
  if(c.sk==='scan')for(const e of enemies)if(!e.dead){
    const m=new T.Mesh(new T.OctahedronGeometry(.3),new T.MeshBasicMaterial({color:0xff2a2a,depthTest:false}));
    m.position.y=2.8;m.renderOrder=9;e.g.add(m);skMarks.push(m);e.g.visible=true;
  }
  fxRing(pos,SKC[c.sk]);fxRing(pos,SKC[c.sk],true);
  tone('sawtooth',200,900,.35,.25,0,true);tone('sine',600,1400,.4,.3,.08,true);
  say(c.n+' স্কিল চালু!',1);mission('skill');skillHud();
}
function skillStep(dt){
  if(skillOn('heal')&&hp<maxHp){hp=Math.min(maxHp,hp+12*dt);hud();}
  if(skT>0&&(skT-=dt)<=0)clearMarks();
  if(skCd>0)skCd-=dt;
  skillHud();
}
function airStep(dt){
  if(!br||para)return;
  if(!air1){
    if((airT-=dt)>0)return;
    air1=group(world,clamp(pos.x+R(-12,12),3-LIM,LIM-3),30,clamp(pos.z+R(-12,12),3-LIM,LIM-3));
    box(1.3,1,1.3,0xd62f3f,0,.5,0,air1);box(1.4,.2,1.4,glow(0xffc23d),0,1,0,air1);box(.15,8,.15,glow(0xffc23d),0,5,0,air1);
    say('Airdrop আসছে!',2);
  }
  air1.position.y=Math.max(0,air1.position.y-6*dt);
  if(!air1.position.y&&Math.hypot(air1.position.x-pos.x,air1.position.z-pos.z)<1.8){
    world.remove(air1);mission('air');air1=null;airT=60;vest=helmet=3;reserve+=90;save.med+=2;store();snd.coin();say('Airdrop: Lv3 armor + গুলি + medkit',2);hud();
  }
}
const RANKS=['Bronze','Silver','Gold','Platinum','Diamond','Heroic'];
const rankName=()=>RANKS[Math.min(5,(save.rp||0)/300|0)];
function rankAdd(place){if(place<=5)mission('top');
  save.rp=(save.rp||0)+kills*10+Math.max(0,26-place)*4;store();}
