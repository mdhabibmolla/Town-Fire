/* ---------- effects ---------- */
let bits=[],puffs=[],streaks=[],holes=[],litter=[];
const bitGeo=new T.BoxGeometry(.14,.14,.05),shellGeo=new T.CylinderGeometry(.035,.035,.14,8),holeGeo=new T.PlaneGeometry(.24,.24);
const shellMat=new T.MeshStandardMaterial({color:0xffc94a,metalness:.6,roughness:.3,emissive:0x4a3000});
const holeMat=new T.MeshBasicMaterial({map:holeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
function chunk(o,v,t,opt){scene.add(o);bits.push(Object.assign({m:o,v,t,spin:V(R(-9,9),R(-9,9),R(-9,9))},opt));}
function burst(p,col,n,spd){for(let i=0;i<n;i++){const m=new T.Mesh(bitGeo,mat(col));m.position.copy(p);m.scale.setScalar(R(.4,1.6));chunk(m,V(R(-1,1)*spd,R(-.2,1)*spd,R(.1,1)*spd),R(.6,1.4));}}
function puff(p,size,life,op,col){const o=sprite(smokeTex,size,null,{blending:T.NormalBlending,opacity:op,color:col||0xffffff});o.position.copy(p);puffs.push({o,t:life,life,size,op,v:V(R(-.3,.3),R(.3,.8),R(-.1,.4))});}
function sparks(p,n){for(let i=0;i<n;i++){const o=sprite(sparkTex,R(.12,.28));o.position.copy(p);chunk(o,V(R(-5,5),R(-1,6),R(0,5)),R(.12,.35),{spark:true});}const f=sprite(sparkTex,1.1);f.position.copy(p);chunk(f,V(0,0,0),.06,{spark:true});}
const beamGeo=new T.CylinderGeometry(1,1,1,6,1,true);
function beam(col,r,len){const o=new T.Mesh(beamGeo,new T.MeshBasicMaterial({color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.scale.set(r,len,r);scene.add(o);return o;}
const slugGeo=new T.CylinderGeometry(.055,.055,.2,10),tipGeo=new T.ConeGeometry(.055,.13,10),brass=new T.MeshStandardMaterial({color:0xe8a93a,metalness:.7,roughness:.25,emissive:0x6a3c00}),copper=new T.MeshStandardMaterial({color:0xc4673a,metalness:.7,roughness:.3,emissive:0x4a1800});
function bulletMesh(){const g=new T.Group();g.add(new T.Mesh(slugGeo,brass));const t=new T.Mesh(tipGeo,copper);t.position.y=.16;g.add(t);const gl=sprite(sparkTex,.34,g);gl.position.y=-.1;scene.add(g);return g;}
function tracer(a,b,col=0xffe08a){
  const d=b.clone().sub(a),dist=d.length();d.normalize();
  const len=Math.min(4,dist),o=beam(col,.035,len),head=bulletMesh();head.quaternion.setFromUnitVectors(UP,d);
  o.quaternion.setFromUnitVectors(UP,d);
  const s={o,head,a:a.clone(),d,dist,len,s:len*.5};moveStreak(s);streaks.push(s);
}
function moveStreak(s){s.head.position.copy(s.a).addScaledVector(s.d,Math.min(s.s,s.dist));s.o.position.copy(s.a).addScaledVector(s.d,Math.max(s.len/2,Math.min(s.s,s.dist)-s.len/2));}
function casing(c){
  const m=new T.Mesh(shellGeo,shellMat);c.gun.getWorldPosition(m.position);
  const side=V(1,0,0).applyQuaternion(c.g.quaternion).multiplyScalar(-R(1.5,2.6));
  chunk(m,side.add(V(0,R(2,3.5),R(-.4,.4))),2.2,{shell:true});
}
function hole(hit){
  if(!hit.face)return;
  const o=new T.Mesh(holeGeo,holeMat),n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  o.position.copy(hit.point).addScaledVector(n,.012);o.lookAt(hit.point.clone().add(n));o.rotateZ(R(0,6));
  scene.add(o);hit.object.attach(o);holes.push(o);
  if(holes.length>70){const old=holes.shift();old.parent.remove(old);}
}
