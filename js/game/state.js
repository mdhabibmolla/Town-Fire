/* ---------- game state ---------- */
let enemies=[],shots=[],playing=false,paused=false,hp=100,maxHp=100,ammo=12,mag=12,score=0,wave=1,toSpawn=0,spawnT=0,waveT=0,timeLeft=0,earned=0;
let crouchOn=false,crouch=0,scoped=false,reloadT=0,cool=0,firing=false,hurtT=0,msgT=0,shake=0,walk=0,kick=0,markT=0,yaw=0,pitch=.05,gun=GUNS.pistol;
const pos=V(0,0,14),keys={},joy={id:null,x:0,y:0},looks={};
const debris=[];
let running=false,kills=0,hitT=0,dirT=0,dirFrom=null,editing=false,foe=false,frameN=0;
const aimK=()=>[0,.5,1][save.aim??2];
let dealt=0,slideT=0,slots=['pistol',null],cur=0,clip=[0,0],jumpY=0,jumpV=0;
let prevSlot=-1,rMax=0;
function slotsHud(){
  slots.forEach((k,i)=>{
    const el=$('s'+i),on=i===cur&&!fists;
    el.classList.toggle('on',on);el.classList.toggle('prev',i===prevSlot&&!on);
    const svg=k?'<svg viewBox="0 0 78 30"><path d="'+SHAPE[k]+'"/></svg>':'';
    if(!k)el.innerHTML='<em>খালি</em>';
    else if(on)el.innerHTML=svg+'<span><b>'+ammo+'</b>/'+(br?reserve:mag)+'</span><em>'+(reloadT>0?'রিলোড হচ্ছে…':'রিলোড')+'</em><i></i>';
    else el.innerHTML=svg+'<span>'+(br?(i===cur?ammo:clip[i]):'∞')+'</span>';
  });
  const h=$('s3');h.classList.toggle('on',fists);h.innerHTML='<svg viewBox="0 0 24 24">'+FIST+'</svg><span>∞</span>';
}
function switchGun(i){
  if(!playing||!slots[i])return;
  if(fists){setFists(false);if(i===cur)return;}
  if(i===cur){reload();return;}
  prevSlot=cur;clip[cur]=ammo;cur=i;gun=GUNS[slots[i]];mag=magOf(slots[i]);ammo=clip[i];reloadT=0;cool=.35;setScope(false);snd.click(0);snd.click(.18);if(!ammo)reload();hud();
}
function jump(){if(playing&&!paused&&jumpY<=floorY()+.05){ride=null;jumpV=6.5;crouchOn=false;$('bhide').classList.remove('on');}}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').appendChild(d);setTimeout(()=>d.remove(),3000);}
function hitMark(head){hitT=.18;$('hitx').style.setProperty('--x',head?'#ff2a2a':'#fff');}
function damageText(p,n,head){
  const q=p.clone().project(cam);if(q.z>1)return;
  const d=document.createElement('span');d.className='dmg'+(head?' head':'');d.textContent=n;
  d.style.left=(q.x+1)*50+'%';d.style.top=(1-q.y)*50+'%';$('nums').appendChild(d);setTimeout(()=>d.remove(),700);
}
function say(s,t){$('msg').textContent=s;$('msg').style.opacity=1;msgT=t||1.6;}
function hud(){
  $('hpn').textContent=Math.max(0,Math.ceil(hp));const i=$('hp').firstChild,p=Math.max(0,hp/maxHp*100);i.style.width=p+'%';i.style.background=p>50?'#fff':p>25?'#ffc23d':'#ff3b30';
  $('kl').textContent=kills;$('arm').textContent=save.up.armor+(br?' · 🪖'+helmet+' 🦺'+vest+' 🎒'+bagLv:'');slotsHud();$('bre').classList.toggle('busy',reloadT>0);$('sc').textContent=score;$('cn').textContent=save.coins;$('med').textContent=save.med;
  $('info').textContent=br?'বাকি '+aliveN+' জন':save.mode==='time'?'Somoy '+Math.ceil(timeLeft):'Wave '+wave;
}
function reward(n){n=Math.round(n*(gs().coin||1));if(save.mode==='survival')n*=2;save.coins+=n;earned+=n;store();}
function breakOpen(b){
  if(b.broken)return;b.broken=true;b.parts.forEach(p=>p.visible=false);
  const door=b.type==='door',c=b.pos.clone().addScaledVector(b.out,.2);
  burst(c,door?0x9a6238:0xcdf3ff,30,5);
  for(let i=0;i<3;i++)puff(c.clone().addScaledVector(b.side,R(-.6,.6)),R(1,1.7),R(.7,1.2),.5,door?0xc9a888:0xffffff);
  for(let i=0;i<7;i++){
    const m=new T.Mesh(door?new T.BoxGeometry(R(.18,.35),R(.6,1.2),.12):new T.TetrahedronGeometry(R(.1,.24)),mat(door?0x8a5430:0xbfefff));
    m.position.copy(c).addScaledVector(b.side,R(-.4,.4)*b.w);m.position.y+=R(-.35,.35)*b.h;m.castShadow=true;
    const v=b.out.clone().multiplyScalar(R(1,4)).addScaledVector(b.side,R(-2,2));v.y=R(0,3);chunk(m,v,999,{rest:true});litter.push(m);
  }
  for(let i=0,n=door?5:9;i<n;i++){
    const s=i%2?1:-1,m=mesh(new T.ConeGeometry(door?.14:.11,R(.3,door?.75:.55),3),door?0x6b3d22:0x9fdcf5,b.x+s*(b.w/2-.14),b.y+R(-.46,.46)*b.h,.1,b.parent);
    m.rotation.z=s*Math.PI/2+R(-.4,.4);debris.push(m);
  }
  door?snd.wood():snd.glass();
}
function spawn(b,boss){
  const e=boss?person(0x141018,0x5a1020,0xffc23d):person(shirts[Math.random()*shirts.length|0],[0x2a2333,0x314059,0x4a3a2c][Math.random()*3|0],[0x8b1e2d,0x222222,0x6b5a20][Math.random()*3|0]);
  const win=b.type==='window'&&!boss;
  const home=b.pos.clone().addScaledVector(b.out,win?.3:-.05);home.y=win?b.y-1.75:0;
  const step1=b.pos.clone().addScaledVector(b.out,2.2);step1.y=0;
  const max=boss?18+wave*5:3+Math.floor(wave/4);
  Object.assign(e,{b,win,boss,max,hp:max,t:0,cool:R(.8,1.8),aimT:0,burst:0,gap:0,dead:0,flinch:0,duck:0,duckT:R(2,4),walk:0,moveT:0,out:false,
    home,goal:step1,size:boss?1.55:R(.98,1.08)});
  e.g.position.copy(home);e.g.scale.setScalar(e.size);e.g.rotation.y=b.ang;
  if(win)e.legs.forEach(l=>l.traverse(o=>o.visible=false));
  const mark=box(.14,.45,.1,glow(0xff2a2a),0,3.15,0,e.g);box(.14,.14,.1,glow(0xff2a2a),0,-.38,0,mark);mark.visible=false;e.mark=mark;
  e.g.traverse(o=>{if(o.isMesh)o.userData.en=e;});
  b.busy=true;b.want=1;if(!b.broken)snd.creak();toSpawn--;enemies.push(e);
}
function flyOff(o,v){scene.attach(o);bits.push({m:o,v,t:999,spin:V(R(-6,6),R(-6,6),R(-6,6)),rest:true});litter.push(o);}
function killEnemy(e,head){
  banner(e.boss?'Sardar kill!':'Shotru kill!',head);combo(head);
  if(head){tone('sine',1700,1700,.12,.25,0);tone('sine',2500,2500,.18,.2,.09);}
  e.dead=.001;e.mark.visible=false;if(e.tag)e.tag.visible=false;e.b.busy=false;e.b.want=0;
  e.fallDir=Math.random()<.7?-1:1;e.twist=R(-1.6,1.6);
  flyOff(e.gun,V(R(-2,2),R(2,4),R(-2,2)));
  if(head||Math.random()<.35)flyOff(e.hat,V(R(-1.5,1.5),R(3,5),R(-2,2)));
  if(gs().c)burst(e.g.position.clone().add(V(0,1.2,0)),gs().c[1],36,5);
  fxRing(e.g.position,head?0xff2a2a:0xffc23d);mission('kill');
  if(head){slowT=.35;mission('head');}
  kills++;feed((head?'🎯 ':'💀 ')+(save.name||'আপনি')+' ['+(fists?'ঘুষি':GUNS[slots[cur]].n)+'] ▸ '+(e.name||(e.boss?'Sardar':'Shotru')));
  score+=e.boss?1000:head?150:100;const c=e.boss?200:head?35:20;reward(c);
  say((e.boss?'Sardar khotom! ':head?'Headshot! ':'')+'+'+c+' coin',.9);snd.grunt(true);snd.coin();
}
