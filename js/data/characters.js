const SKINS={
  green:{n:'Sobuj',price:0,c:[0x2fbf9f,0x2b3466,0xffc23d]},
  army:{n:'Army',price:400,c:[0x5d6b32,0x3f4526,0x4a5228]},
  red:{n:'Lal Bagh',price:600,c:[0xd62f3f,0x1c1c26,0x1c1c26]},
  ninja:{n:'Ninja',price:900,c:[0x17181f,0x101117,0xd62f3f],o:{mask:0x101117,band:0xd62f3f}},
  commando:{n:'Commando',price:1400,c:[0x4a5640,0x2e3328,0x333a2a],o:{vest:0x23271d,helmet:0x3b4330,bag:0x2e3328}},
  cyber:{n:'Cyber',price:2600,c:[0x222a4a,0x151a30,0x151a30],o:{vest:0x39405f,visor:0x35f0ff,bag:0x7a3fb5}},
  gold:{n:'Sonali',price:2000,c:[0xffc23d,0xf4f0e6,0xffc23d]}
};
/* ---------- characters ---------- */
const UP=V(0,1,0);
function limb(a,b,r1,r2,m,p){
  const d=b.clone().sub(a),len=d.length();
  const o=cyl(r2,r1,len,m,0,0,0,p);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());
  ball(r2,m,b.x,b.y,b.z,p);return o;
}
function group(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function person(shirt,pants,hatCol,o={},wpn='rifle'){
  const g=group(scene,0,0,0),legs=[],knees=[];
  for(const s of[-.2,.2]){
    const hip=group(g,s,1.04,0);limb(V(0,0,0),V(0,-.5,0),.17,.13,pants,hip);
    const knee=group(hip,0,-.5,0);limb(V(0,0,0),V(0,-.44,0),.13,.1,pants,knee);box(.26,.16,.46,0x191420,0,-.47,.09,knee);
    legs.push(hip);knees.push(knee);
  }
  const upper=group(g,0,0,0),spine=group(upper,0,1.05,0);
  const torso=cyl(.42,.32,.82,shirt,0,.4,0,spine);torso.scale.z=.65;
  const top=ball(.42,shirt,0,.8,0,spine);top.scale.set(1,.45,.65);
  const belt=cyl(.34,.34,.14,0x2a2030,0,0,0,spine);belt.scale.z=.7;
  box(.11,.1,.05,0xffd45a,0,0,.25,spine);
  cyl(.11,.13,.18,0xd99a6c,0,.96,0,spine);
  const head=group(spine,0,1.2,0);
  const hero=o.me?CHARS[o.char||save.char]:null,tone=hero?hero.tone:0xd99a6c,hc=hero?hero.hair:0x231712;
  const skull=ball(.29,tone,0,0,0,head);skull.scale.y=1.08;
  const hair=ball(.3,hc,0,.05,-.04,head);
  if(hero&&hero.tail)limb(V(0,.08,-.26),V(0,-.42,-.42),.11,.06,hc,head);
  if(hero&&hero.beard)box(.3,.13,.1,hc,0,-.2,.22,head);hair.scale.y=1.02;
  for(const s of[-.11,.11]){ball(.065,0xffffff,s,.03,.25,head);ball(.033,0x140f24,s,.03,.31,head);const br=box(.14,.035,.04,0x231712,s,.13,.27,head);br.rotation.z=s>0?.3:-.3;ball(.06,0xd99a6c,s*2.6,0,0,head);}
  ball(.055,0xc4845a,0,-.04,.29,head);box(.2,.055,.05,0x231712,0,-.11,.27,head);
  const hat=group(head,0,.23,0);cyl(.29,.32,.18,hatCol,0,0,0,hat);box(.42,.05,.28,hatCol,0,-.07,.32,hat);
  const arms=group(spine,0,.66,0);
  limb(V(-.43,0,0),V(-.4,-.24,.38),.13,.11,shirt,arms);limb(V(-.4,-.24,.38),V(-.05,-.02,.77),.11,.075,0xd99a6c,arms);
  limb(V(.43,0,0),V(.38,-.22,.4),.13,.11,shirt,arms);limb(V(.38,-.22,.4),V(.07,-.02,.8),.11,.075,0xd99a6c,arms);
  ball(.1,0xd99a6c,-.04,-.01,.8,arms);ball(.1,0xd99a6c,.05,-.03,.86,arms);
  const gun=group(arms,0,.06,.92);
  const{L,z}=gunShape(wpn,gun);if(o.me)paintGun(gun,save.gskins[wpn]);
  const muzzle=group(gun,0,.05,z+L/2+.2);
  const flash=sprite(flashTex,1,muzzle);flash.visible=false;
  if(o.vest){box(.68,.55,.58,o.vest,0,.42,0,spine);for(const x of[-.2,0,.2])box(.15,.17,.08,0x17181f,x,.25,.31,spine);}
  if(o.bag)box(.5,.6,.26,o.bag,0,.42,-.42,spine);
  if(o.mask)box(.46,.2,.14,o.mask,0,-.1,.23,head);
  if(o.band)box(.6,.09,.6,o.band,0,.17,0,head);
  if(o.helmet){const h=ball(.34,o.helmet,0,.1,-.02,head);h.scale.y=.75;}
  if(o.visor)box(.46,.12,.08,glow(o.visor),0,.04,.33,head);
  if(hero){
    const k=o.char||save.char,dk=0x1d2230;
    for(const s of[-.46,.46]){const p=ball(k==='sohel'?.21:.16,dk,s,.66,0,spine);p.scale.y=.7;}
    knees.forEach(n=>box(.2,.18,.08,dk,0,-.02,.13,n));
    for(const s of[-.06,.07])ball(.115,dk,s,-.02,.82,arms);
    if(k==='rafi')box(.62,.07,.62,0xff3b30,0,.15,0,head);
    if(k==='mitu')for(const s of[-.27,.27])ball(.12,hc,s,.14,-.08,head);
    if(k==='nadia')box(.44,.1,.05,glow(0xff4fa0),0,.03,.33,head);
    if(k==='tanvir')for(const s of[-.31,.31])box(.08,.2,.18,0x35f0ff,s,0,0,head);
  }
  g.traverse(o=>{if(o.isMesh){o.userData.head=false;}});head.traverse(o=>o.userData.head=true);
  return{g,upper,spine,head,hat,arms,gun,muzzle,legs,knees,flash,flashT:0,recoil:0};
}
function freeModel(c){scene.remove(c.g);c.g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
function step(c,phase,amt){
  for(let i=0;i<2;i++){const a=phase+i*Math.PI;c.legs[i].rotation.x=Math.sin(a)*.65*amt;c.knees[i].rotation.x=Math.max(0,Math.cos(a))*.9*amt;}
}
function squat(c,k){
  c.upper.position.y=-k*.82;
  for(let i=0;i<2;i++){c.legs[i].position.y=1.04-k*.5;c.legs[i].rotation.x-=k*1.25;c.knees[i].rotation.x+=k*2.2;}
}
const shirts=[0xd63a4a,0x7a3fb5,0x3b3b46,0xd9731f,0x2e7d4f,0x8d6b4f];
