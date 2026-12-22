/* ---------- custom HUD layout: [x,y] are fractions of the screen, then size in px and opacity ---------- */
const PRESETS=[
 {joy:[.29,.73,104,1],brun:[.148,.29,68,1],bfire2:[.249,.455,64,.9],bfire:[.755,.8,76,1],bjump:[.885,.56,74,1],bhide:[.884,.854,72,1],bscope:[.955,.47,48,1],bre:[.73,.62,46,1],bgloo:[.616,.886,58,1],bmed:[.522,.755,44,1],bskill:[.66,.66,56,1],guns2:[1,0,0,1]},
 {joy:[.136,.754,96,1],brun:[.137,.43,50,1],bfire2:[.193,.43,48,1],bfire:[.878,.732,72,1],bjump:[.958,.69,46,1],bhide:[.949,.89,46,1],bscope:[.966,.53,46,1],bre:[.75,.92,42,1],bgloo:[.67,.92,46,1],bmed:[.033,.585,44,1],bskill:[.81,.6,50,1],guns2:[1,0,0,1]}
];
let DEF=PRESETS[save.preset||0];
if(!save.gunUI){if(save.hud3)delete save.hud3.guns2;save.gunUI=1;store();}
const layoutOf=id=>{if(save.hud3&&save.hud3[id])return save.hud3[id];const[x,y,s,a]=DEF[id];return[x,y,Math.round(s*clamp(H/360,.85,1.6)),a];};
function layout(){
  for(const id in DEF){
    const[x,y,s,a]=layoutOf(id),el=$(id);el.style.opacity=a;
    if(s){el.style.width=el.style.height=s+'px';}
    const w=s||236,h=s||127;
    el.style.left=clamp(x*W-w/2,0,Math.max(0,W-w))+'px';el.style.top=clamp(y*H-h/2,0,Math.max(0,H-h))+'px';
  }
}
window.addEventListener('resize',resize);
resize();
let menuSpin=0;
function place(dt){
  $('cross').style.setProperty('--gap',6+(firing?10:0)+(Math.hypot(joy.x,joy.y)>.1?5:0)+'px');
  $('compass').textContent=['উত্তর','উ-প','পশ্চিম','দ-প','দক্ষিণ','দ-পূ','পূর্ব','উ-পূ'][((Math.round(yaw/(Math.PI/4))%8)+8)%8];
  const fov=scoped?(gun===GUNS.sniper?gun.zoom:36):(H/W>.6?66:58)+(running?7:0);
  if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*Math.min(1,dt*14||1);cam.updateProjectionMatrix();}
  shake=Math.max(0,shake-dt);
  if(!playing){menuSpin+=dt*.3;cam.position.set(Math.sin(menuSpin)*.2,1.8,15.8);cam.lookAt(0,1.3,11);cam.updateMatrixWorld();return;}
  const p=pitch+kick*.012,f=V(-Math.sin(yaw)*Math.cos(p),Math.sin(p),-Math.cos(yaw)*Math.cos(p)),right=V(Math.cos(yaw),0,-Math.sin(yaw));
  const headY=2.35-crouch*.8+jumpY;
  let c;
  if(scoped)c=V(pos.x,headY-.25,pos.z).addScaledVector(f,.5);
  else{
    const anchor=V(pos.x,headY+.35,pos.z).addScaledVector(right,.95);
    let dist=5.2;const back=f.clone().multiplyScalar(-1);sight.set(anchor,back);
    for(const b of solids)if(sight.intersectBox(b,tmp))dist=Math.min(dist,Math.max(1.2,tmp.distanceTo(anchor)-.3));
    c=anchor.addScaledVector(back,dist);c.y=Math.max(.5,c.y);
  }
  c.x=clamp(c.x,.2-LIM,LIM-.2);c.z=clamp(c.z,.2-LIM,LIM-.2);
  c.x+=R(-shake,shake)*.5;c.y+=R(-shake,shake)*.5;
  cam.position.copy(c);cam.lookAt(c.x+f.x,c.y+f.y,c.z+f.z);cam.updateMatrixWorld();
}
const radar=$('radar').getContext('2d');
function drawRadar(){
  radar.clearRect(0,0,104,104);radar.save();radar.translate(52,52);radar.rotate(yaw);const k=1.7;
  radar.fillStyle='#ffffff38';for(const b of solids)radar.fillRect((b.min.x-pos.x)*k,(b.min.z-pos.z)*k,(b.max.x-b.min.x)*k,(b.max.z-b.min.z)*k);
  radar.strokeStyle='#ffc23d';radar.lineWidth=2;radar.strokeRect((-LIM-pos.x)*k,(-LIM-pos.z)*k,2*LIM*k,2*LIM*k);
  if(br&&zc)for(const[q,col]of[[zc,'#4aa8ff'],[zc.n,'#fff']]){radar.strokeStyle=col;radar.beginPath();radar.arc((q.x-pos.x)*k,(q.z-pos.z)*k,q.r*k,0,7);radar.stroke();}
  for(const e of enemies){
    if(e.dead)continue;let x=(e.g.position.x-pos.x)*k,y=(e.g.position.z-pos.z)*k;const d=Math.hypot(x,y);if(d>46){x*=46/d;y*=46/d;}
    radar.fillStyle=e.boss?'#ffc23d':'#ff3b30';radar.beginPath();radar.arc(x,y,e.boss?6:4,0,7);radar.fill();
  }
  if(br&&mark){let x=(mark.x-pos.x)*k,y=(mark.z-pos.z)*k;const d=Math.hypot(x,y);if(d>46){x*=46/d;y*=46/d;}radar.fillStyle='#ffd400';radar.fillRect(x-4,y-4,8,8);}
  radar.restore();radar.fillStyle='#4fe0a0';radar.beginPath();radar.moveTo(52,44);radar.lineTo(58,58);radar.lineTo(52,54);radar.lineTo(46,58);radar.fill();
}
function hudFrame(dt){
  rMax=reloadT>0?Math.max(rMax,reloadT):0;
  $('guns2').style.setProperty('--r',100*(rMax?1-reloadT/rMax:ammo/mag)+'%');
  if(++frameN%4===0){scene.updateMatrixWorld();ray.setFromCamera(mid,cam);const d=ray.ray.direction.clone();foe=!!assist(d);$('cross').classList.toggle('foe',foe);}
  $('cross').style.setProperty('--gap',(5+kick*9+gun.spread*180+(walk?4:0))+'px');
  hitT-=dt;$('hitx').style.opacity=hitT>0?1:0;
  dirT-=dt;$('dir').style.opacity=Math.max(0,Math.min(1,dirT*2));
  if(dirT>0&&dirFrom){const a=Math.atan2(dirFrom.x-pos.x,-(dirFrom.z-pos.z))+yaw;$('dir').style.transform='rotate('+a+'rad)';}
}
