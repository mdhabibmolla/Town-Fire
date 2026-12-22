/* ---------- movement ---------- */
let glooN=3,gloos=[],glooAim=false,ghost=null,loot=[],vest=0,near=null;
const glooH=i=>2.5-Math.abs(i)*.18;
function glooSpot(i){const d=clamp(4+pitch*8,1.8,10),a=i*.75/d;return{a:yaw+a,x:pos.x-Math.sin(yaw+a)*d,z:pos.z-Math.cos(yaw+a)*d};}
function glooMesh(op){return[-2,-1,0,1,2].map(i=>box(.85,glooH(i),.45,new T.MeshStandardMaterial({color:0xaee4ff,transparent:true,opacity:op,roughness:.15,emissive:0x1b5a80}),0,0,0,world));}
function moveWall(m){m.forEach((o,n)=>{const q=glooSpot(n-2);o.position.set(q.x,glooH(n-2)/2,q.z);o.rotation.y=q.a;});}
function glooOff(){if(ghost)for(const o of ghost){world.remove(o);o.geometry.dispose();o.material.dispose();}ghost=null;glooAim=false;$('bgloo').classList.remove('on');}
function glooWall(){
  if(!playing||paused)return;if(glooAim)return glooOff();if(glooN<=0)return say('Gloo Wall sesh');
  glooAim=true;firing=false;$('bgloo').classList.add('on');ghost=glooMesh(.35);moveWall(ghost);say('Jaygay takan, Fire chere din',2);
}
function glooPlace(){
  if(!glooAim)return;glooOff();glooN--;$('gn').textContent=glooN;snd.click(0);
  const g={t:15,m:glooMesh(.82),b:[]};moveWall(g.m);
  g.m.forEach((o,n)=>{solid(o.position.x,o.position.z,.75,.75,glooH(n-2));g.b.push(solids[solids.length-1]);shootable.push(o);});
  gloos.push(g);
}
