/* ---------- world ---------- */
const HALF=24;
let world=new T.Group(),solids=[],shootable=[],breakables=[],builtMap='',weather=null;
function solid(cx,cz,w,d,h,y=0){solids.push(new T.Box3(V(cx-w/2,y,cz-d/2),V(cx+w/2,h,cz+d/2)));}
function buildMap(key){
  world.traverse(o=>{if(o.isMesh||o.isPoints)o.geometry.dispose();});scene.remove(world);
  world=new T.Group();scene.add(world);solids=[];shootable=[];breakables=[];weather=null;builtMap=key;
  const M=MAPS[key];
  scene.background=tex(4,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,M.sky[0]);q.addColorStop(.35,M.sky[1]);q.addColorStop(.55,M.sky[2]);g.fillStyle=q;g.fillRect(0,0,w,h);});
  scene.fog.color.setHex(M.fog);hemi.color.setHex(M.hemi);sun.color.setHex(M.sun);sun.intensity=M.power;hemi.intensity=M.neon?.6:.72;
  const fl=mesh(new T.PlaneGeometry(130,130),new T.MeshStandardMaterial({map:noise(M.ground,1500,26,26),roughness:key==='ice'?.45:.95}),0,0,0,world);
  fl.rotation.x=-Math.PI/2;fl.castShadow=false;shootable.push(fl);
  const walls=M.wall.map(c=>new T.MeshStandardMaterial({map:brick(c),roughness:.9}));
  let n=0;
  for(let side=0;side<4;side++){
    const ang=side*Math.PI/2,c=Math.round(Math.cos(ang)),s=Math.round(Math.sin(ang));
    for(const off of[-15,0,15]){
      const h=[7.5,9,8.2][n%3];
      const g=new T.Group();g.position.set(off*c-HALF*s,0,-off*s-HALF*c);g.rotation.y=ang;world.add(g);
      const body=box(11,h,4,walls[n%4],0,h/2,-2,g);body.castShadow=false;shootable.push(body);
      const roof=box(11.5,.4,4.5,M.roof,0,h+.2,-2,g);roof.castShadow=false;
      if(M.neon)box(9,.12,.1,glow([0xff3fa4,0x3fe8ff,0xb0ff4f][n%3]),0,3.6,.08,g);
      opening(g,ang,'door',-2.7,1.45,1.7,2.9,M);
      opening(g,ang,'window',2.5,1.85,2,1.9,M);
      opening(g,ang,'window',n%2?-2:2,5.5,2,1.9,M);
      n++;
    }
    // wall segments closing the gaps and corners
    for(const off of[-23.5,-7.5,7.5,23.5]){
      const x=off*c-(HALF+2)*s,z=-off*s-(HALF+2)*c,w=Math.abs(off)>20?8:4.2;
      const m=box(side%2?1:w,4,side%2?w:1,walls[side],x,2,z,world);m.castShadow=false;shootable.push(m);
    }
  }
  // cover objects in the middle
  const spots=[[-10,-9],[0,-11],[11,-8],[-13,2],[-5,-2],[6,-1],[13,4],[-9,11],[2,9],[10,13],[-1,17],[17,-15],[-17,-16],[16,17],[-17,15]];
  spots.forEach(([x,z],i)=>prop(M.props[i%M.props.length],x,z,i));
  if(M.neon||key==='city')for(const x of[-18,18])for(const z of[-6,8]){cyl(.1,.14,5,0x2b2440,x,2.5,z,world);ball(.3,glow(0xffe9a8),x,5.1,z,world);solid(x,z,.3,.3,5);}
  if(M.fall){
    const p=[];for(let i=0;i<450;i++)p.push(R(-25,25),R(0,14),R(-25,25));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    weather=new T.Points(geo,new T.PointsMaterial({color:M.fall,size:.13,transparent:true,opacity:.8}));world.add(weather);
  }
  scene.updateMatrixWorld();
}
function prop(kind,x,z,i){
  const add=(o)=>{shootable.push(o);return o;};
  if(kind==='car'){
    const col=[0xe8543f,0x3f7fe8,0xf2c14e,0x55b76a][i%4];
    add(box(3.6,.8,1.7,col,x,.8,z,world));add(box(2,.65,1.55,col,x-.2,1.5,z,world));box(1.7,.42,1.6,0x243a5c,x-.2,1.52,z,world);
    for(const a of[-1.2,1.2])for(const b of[-.85,.85]){const t=cyl(.45,.45,.3,0x17131f,x+a,.45,z+b,world);t.rotation.x=Math.PI/2;}
    box(.1,.2,1,glow(0xfff2b0),x+1.82,.9,z,world);box(.1,.2,1,glow(0xff3b30),x-1.82,.9,z,world);solid(x,z,3.6,1.8,1.8);
  }else if(kind==='crates'){
    for(const a of[-.62,.62])add(box(1.2,1.2,1.2,0xb57a3c,x+a,.6,z,world));add(box(1.05,.85,1.05,0xc98e4a,x,1.62,z,world));solid(x,z,2.45,1.2,1.95);
  }else if(kind==='barrels'){
    const col=MAPS[builtMap].neon?0x7a3fb5:0x2f8f6f;
    for(const a of[-.65,.65]){add(cyl(.6,.6,1.8,col,x+a,.9,z,world));for(const y of[.4,1.4])cyl(.63,.63,.12,0x222233,x+a,y,z,world);}solid(x,z,2.5,1.2,1.8);
  }else if(kind==='barrier'){
    add(box(3.4,1.5,.7,0xb9b3c2,x,.75,z,world));for(let k=-1;k<=1;k++)box(.5,1.1,.74,0xf2b01e,x+k*1.1,.85,z,world);solid(x,z,3.4,.75,1.5);
  }else if(kind==='rock'||kind==='ice'){
    const m=kind==='ice'?new T.MeshStandardMaterial({color:0xaee4ff,roughness:.1,transparent:true,opacity:.85,flatShading:true}):new T.MeshStandardMaterial({color:builtMap==='jungle'?0x6f7a68:0xa8744a,roughness:1,flatShading:true});
    for(const[a,y,r]of[[-.7,.8,1.15],[.7,.65,.95],[0,1.4,.8]]){const o=add(mesh(new T.DodecahedronGeometry(r),m,x+a,y,z,world));o.rotation.set(R(0,3),R(0,3),0);}solid(x,z,3,1.8,2);
  }else if(kind==='cactus'){
    const c=0x3f8a4a;add(cyl(.45,.5,3.4,c,x,1.7,z,world));ball(.45,c,x,3.4,z,world);
    for(const s of[-1,1]){add(box(.8,.4,.4,c,x+s*.6,1.6+s*.3,z,world));add(cyl(.24,.24,1.2,c,x+s*.95,2.2+s*.3,z,world));ball(.24,c,x+s*.95,2.8+s*.3,z,world);}solid(x,z,1,1,3.6);
  }else if(kind==='log'){
    const l=add(cyl(.75,.75,3.6,0x70492a,x,.75,z,world));l.rotation.z=Math.PI/2;for(const s of[-1.82,1.82]){const e=cyl(.6,.6,.06,0xc9a064,x+s,.75,z,world);e.rotation.z=Math.PI/2;}solid(x,z,3.6,1.5,1.5);
  }else{
    const pine=kind==='pine';add(cyl(.35,.55,3,0x5c3a24,x,1.5,z,world));
    for(let k=0;k<3;k++){
      if(pine){add(mesh(new T.ConeGeometry(1.9-k*.45,1.7,9),0x2f6b52,x,2.6+k*.95,z,world));mesh(new T.ConeGeometry(.9-k*.2,.6,9),0xf4faff,x,3.25+k*.95,z,world);}
      else add(ball(1.5-k*.2,[0x2f7a2c,0x3f9438,0x55a840][k],x+R(-.8,.8),3.4+k*.6,z+R(-.8,.8),world));
    }
    solid(x,z,1,1,4);
  }
}
/* doors and windows: enemies open them, only bullets break them */
function opening(parent,ang,type,x,y,w,h,M){
  const hole=mesh(new T.PlaneGeometry(w,h),glow(0x140a18),x,y,.02,parent);hole.castShadow=false;
  for(const s of[-1,1])box(.16,h+.16,.24,M.trim,x+s*(w/2+.07),y,.08,parent).castShadow=false;
  box(w+.3,.16,.24,M.trim,x,y+h/2+.08,.08,parent).castShadow=false;
  box(w+.45,.18,.55,M.trim,x,y-h/2-.07,.2,parent).castShadow=false;
  const b={type,y,w,h,parts:[],leaves:[],open:0,want:0,hp:type==='door'?4:2,broken:false,busy:false,pending:0,ang,parent,x};
  const leaf=(hx,lw,dir,m)=>{
    const pivot=new T.Group();pivot.position.set(x+hx,y,.14);parent.add(pivot);
    const p=box(lw,h,.1,m,dir*lw/2,0,0,pivot);p.castShadow=false;b.parts.push(p);
    if(type==='door'){for(const yy of[-.65,.6]){const q=box(lw*.66,h*.3,.05,0x6b3d22,dir*lw/2,yy,.07,pivot);b.parts.push(q);}b.parts.push(ball(.09,0xffd45a,dir*lw*.82,0,.12,pivot));}
    else b.parts.push(box(.07,h,.13,M.trim,dir*lw*.96,0,0,pivot),box(lw,.07,.13,M.trim,dir*lw/2,0,0,pivot));
    b.leaves.push({pivot,dir});
  };
  if(type==='door')leaf(-w/2,w,1,0x8a5430);
  else{const glass=new T.MeshStandardMaterial({color:0x9fe4ff,emissive:Math.random()<.5?0x8a6a20:0x1c4a66,roughness:.15,transparent:true,opacity:.8});leaf(-w/2,w/2,1,glass);leaf(w/2,w/2,-1,glass);}
  b.parts.forEach(p=>{p.userData.br=b;shootable.push(p);});
  parent.updateMatrixWorld();b.pos=V(x,y,.15).applyMatrix4(parent.matrixWorld);
  b.out=V(Math.sin(ang),0,Math.cos(ang));b.side=V(Math.cos(ang),0,-Math.sin(ang));
  breakables.push(b);
}
