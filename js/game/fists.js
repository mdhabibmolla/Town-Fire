/* ---------- খালি হাত: ঘুষি ও দৌড় ---------- */
let fists=false,punchT=0;
const FIST='<path d="M5 8h3v5H5zM9 6h3v7H9zM13 6h3v7h-3zM17 8h3v5h-3zM5 14h15v3l-3 4H9l-4-4z"/>';
const fireIcons={};
for(const id of['bfire','bfire2'])fireIcons[id]=$(id).innerHTML;
function setFists(v){
  fists=v;punchT=0;reloadT=0;setScope(false);me.gun.visible=!v;
  for(const id in fireIcons)$(id).innerHTML=v?'<svg viewBox="0 0 24 24">'+FIST+'</svg>':fireIcons[id];
  hud();
}
function punch(){
  cool=.45;punchT=.25;me.g.rotation.y=Math.PI+yaw;snd.whiz();
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  // সামনে এবং হাতের নাগালে কি না
  const inReach=(p,r)=>{const x=p.x-pos.x,z=p.z-pos.z,d=Math.hypot(x,z);return d<r&&(d<.8||(x*fx+z*fz)/d>.5);};
  for(const e of enemies){
    if(e.dead||Math.abs(e.g.position.y-jumpY)>1.5||!inReach(e.g.position,2.4))continue;
    const p=e.g.position.clone();p.y+=1.5;
    e.hp-=1.5;e.flinch=1;e.aimT=0;e.mark.visible=false;hitMark(false);damageText(p,50,false);snd.thud();buzz(40);
    if(e.hp<=0)killEnemy(e,false);
    hud();return;
  }
  for(const b of breakables){
    if(!b.broken&&inReach(b.pos,2.2)){b.hp-=1;snd.knock(b.type==='door');if(b.hp<=0)breakOpen(b);return;}
  }
}
function fistPose(dt){
  if(!fists)return;
  me.gun.visible=false;punchT=Math.max(0,punchT-dt);
  const k=Math.sin(punchT/.25*Math.PI);
  me.arms.rotation.x=punchT?-pitch:1.05+Math.sin(walk)*(running?.45:.2);
  me.arms.position.z=k*.5;
}
press('s3',()=>{if(playing&&!paused&&!fists){snd.click(0);setFists(true);}});
