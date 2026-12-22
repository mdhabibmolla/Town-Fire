/* ---------- ছাদ-সিঁড়ি, এলাকা, রিকশা, বড় ম্যাপ ---------- */
let floors=[],rides=[],ride=null,mark=null,area='';
function floorY(){let g=0;for(const f of floors)if(pos.x>=f.x0&&pos.x<=f.x1&&pos.z>=f.z0&&pos.z<=f.z1){const h=f.h(pos.z);if(h<=jumpY+.55&&h>g)g=h;}return g;}
function stairs(x,z){
  floors.push({x0:x-6.2,x1:x+6.2,z0:z-4.7,z1:z+4.7,h:()=>4.3});
  floors.push({x0:x+6,x1:x+8,z0:z-4.7,z1:z+4.7,h:q=>clamp(4.3*(z+4.5-q)/7.5,0,4.3)});
  for(let i=0;i<12;i++){const h=4.3*(i+1)/12;box(1.8,h,.65,0x9a9a9a,x+7,h/2,z+4.2-i*.65,world);}
  box(1.8,4.3,1.6,0x9a9a9a,x+7,2.15,z-3.8,world);
  rail(x+8.05,z-3.85,.2,1.7,4.3,world);rail(x+7.1,z-4.6,2,.2,4.3,world);
}
// রেলিং: শুধু ওই উচ্চতায় আটকায়, লাফ দিলে পার হওয়া যায়
function rail(cx,cz,w,d,y,p){
  solid(p.position.x+cx,p.position.z+cz,w,d,y+.75,y);
  shootable.push(box(w,.1,d,0xf2e2c8,cx,y+.7,cz,p));
  const n=Math.ceil(Math.max(w,d)/1.2)+1,posts=new T.InstancedMesh(new T.BoxGeometry(.12,.7,.12),mat(0xd8c4a0),n),o=new T.Object3D();
  for(let i=0;i<n;i++){const k=i/(n-1)-.5;o.position.set(cx+(w>d?k*w:0),y+.35,cz+(w>d?0:k*d));o.updateMatrix();posts.setMatrixAt(i,o.matrix);}
  p.add(posts);
}
function towers(){
  for(const[x,z]of[[-22,22],[-22,-22]]){
    floors.push({x0:x-3,x1:x+3,z0:z-3,z1:z+3,h:()=>5},{x0:x+3,x1:x+5,z0:z-3,z1:z+7,h:q=>clamp(5*(z+7-q)/9,0,5)});
    box(6,.3,6,0x8a5a34,x,4.85,z,world);
    for(const a of[-2.7,2.7])for(const b of[-2.7,2.7]){box(.3,4.8,.3,0x5c3a24,x+a,2.4,z+b,world);solid(x+a,z+b,.3,.3,4.7);}
    for(let i=0;i<15;i++){const h=5*(i+1)/15;box(1.8,.2,.62,0x9a9a9a,x+4,h-.1,z+6.7-i*.6,world);}
    box(2,.2,1,0x9a9a9a,x+4,4.9,z-2.5,world);
    rail(x,z-3,6,.2,5,world);rail(x,z+3,6,.2,5,world);rail(x-3,z,.2,6,5,world);rail(x+3,z+1,.2,4,5,world);rail(x+5,z-2,.2,2,5,world);rail(x+4,z-3,2,.2,5,world);
  }
}
const ROADS=[-66,66];
const onRoad=(x,z)=>ROADS.some(v=>Math.abs(x-v)<4||Math.abs(z-v)<4);
function roads(){
  for(const v of ROADS){
    box(5,.03,236,0x3a3d45,v,.02,0,world);box(236,.035,5,0x3a3d45,0,.02,v,world);
    for(let i=-112;i<=112;i+=8){box(.2,.01,3,0xf4f0e6,v,.045,i,world);box(3,.01,.2,0xf4f0e6,i,.045,v,world);}
  }
}
const areaOf=(x,z)=>x>15&&x<29?'নদী':x<0?(z<0?'বাজার':'পুরান গলি'):(z<0?'গ্রাম':'কারখানা');
const bridges=[-66,0,66];
function areas(){
  const w=box(12,.05,240,new T.MeshStandardMaterial({color:0x2a7fb8,roughness:.2}),22,.04,0,world);w.castShadow=false;
  for(const z of bridges){box(14,.12,7,0x8a5a34,22,.1,z,world);for(const d of[-3.4,3.4])box(14,.7,.2,0x6b3d22,22,.55,z+d,world);}
  const spot=(x0,x1,z0,z1)=>{let x,z,n=0;do{x=R(x0,x1);z=R(z0,z1);}while(n++<30&&solids.some(b=>x>b.min.x-3&&x<b.max.x+3&&z>b.min.z-3&&z<b.max.z+3));return[x,z];};
  const block=(w,h,d,c,x,z)=>{shootable.push(box(w,h,d,c,x,h/2,z,world));solid(x,z,w,d,h);};
  for(let i=0;i<18;i++){const[x,z]=spot(-105,-8,-105,-8);block(2.6,1,1.4,0x6b4a2a,x,z);box(3.2,.15,2.2,[0xd63a4a,0xffc23d,0x2e7d4f][i%3],x,2.3,z,world);box(.12,2.3,.12,0x444444,x-1.4,1.15,z,world);}
  for(let i=0;i<8;i++){const[x,z]=spot(36,105,-105,-8);addHut(x,z);}
  for(let i=0;i<14;i++){const[x,z]=spot(36,105,8,105);if(i%3)block(6,2.6,2.6,[0xb9523f,0x3f7f86,0xc08a3e][i%3],x,z);else{shootable.push(cyl(2.4,2.4,6,0x8898a8,x,3,z,world));solid(x,z,4.2,4.2,6);}}
  for(let i=0;i<3;i++){const[x,z]=spot(36,105,-105,-8);cyl(5,5,.04,0x2a7fb8,x,.05,z,world);
    for(let j=0;j<6;j++){const a=j*1.05,u=x+Math.cos(a)*6,w=z+Math.sin(a)*6;cyl(.12,.18,2.2,0x6b8f3a,u,1.1,w,world);
      for(let k=0;k<4;k++){const l=box(1.5,.05,.45,0x3f9a3c,u,2.3,w,world);l.rotation.set(0,k*1.57,.35);l.translateX(.65);}}}
  sign('বাজার',-55,-55);sign('পুরান গলি',-55,55);sign('গ্রাম',65,-55);sign('কারখানা',65,55);
  for(let i=0;i<8;i++){const[x,z]=spot(-100,100,-100,100),g=group(world,x,0,z);
    for(const[a,b]of[[-.7,-.6],[.7,-.6],[0,1.1]]){const t=mesh(new T.TorusGeometry(.45,.07,6,14),0x15151a,a,.5,b,g);t.rotation.y=Math.PI/2;}
    box(1.5,.2,1,0xd62f3f,0,.75,-.5,g);box(1.5,.9,.15,0x2e7d4f,0,1.3,-1,g);box(1.7,.12,1.3,0xffc23d,0,2.7,-.6,g);box(.08,.08,1.6,0x222222,0,.8,.4,g);rides.push(g);}
}
function ui(id,css,tag){const e=document.createElement(tag||'button');e.id=id;e.style.cssText='position:absolute;z-index:6;display:none;pointer-events:auto;'+css;root.appendChild(e);return e;}
const btnCss='padding:8px 14px;border-radius:8px;border:2px solid #ffc23d;background:#0b1018dd;color:#fff;font-weight:700;';
const rideBtn=ui('rideb',btnCss+'left:50%;top:56%;transform:translateX(-50%);'),mapBtn=ui('mapb',btnCss+'left:50%;top:8px;margin-left:90px;');
const big=ui('bigmap','left:50%;top:50%;transform:translate(-50%,-50%);height:92%;aspect-ratio:1;border:2px solid #fff;border-radius:8px;z-index:15;touch-action:none;','canvas');
big.width=big.height=300;
mapBtn.textContent='🗺 ম্যাপ';
const mapXY=v=>150+v*150/120;
function drawMap(){
  const g=big.getContext('2d'),m=mapXY,dot=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(m(x),m(z),r,0,7);g.fill();};
  g.fillStyle='#2f5a34';g.fillRect(0,0,300,300);g.fillStyle='#2a7fb8';g.fillRect(m(16),0,15,300);g.fillStyle='#8a5a34';for(const z of bridges)g.fillRect(m(15),m(z)-4,18,8);
  g.fillStyle='#d9c7b4';for(const h of houses)g.fillRect(m(h.x)-7,m(h.z)-6,14,12);
  g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='center';for(const[x,z]of[[-55,-55],[-55,55],[65,-55],[65,55]])g.fillText(areaOf(x,z),m(x),m(z));
  g.lineWidth=2;for(const[q,c]of[[zc,'#4aa8ff'],[zc.n,'#fff']]){g.strokeStyle=c;g.beginPath();g.arc(m(q.x),m(q.z),q.r*1.25,0,7);g.stroke();}
  if(para){g.strokeStyle='#ffd400';g.setLineDash([6,4]);g.beginPath();g.moveTo(0,m(para.z));g.lineTo(300,m(para.z));g.stroke();g.setLineDash([]);}
  for(const r of rides)dot(r.position.x,r.position.z,3,'#ff5a4a');
  if(mark)dot(mark.x,mark.z,6,'#ffd400');dot(pos.x,pos.z,5,'#4fe0a0');
}
mapBtn.onclick=()=>{big.style.display=big.style.display==='none'?'block':'none';};
big.addEventListener('pointerdown',e=>{e.preventDefault();const k=300/big.clientWidth;mark={x:(e.offsetX*k-150)*.8,z:(e.offsetY*k-150)*.8};drawMap();setTimeout(()=>big.style.display='none',500);});
rideBtn.addEventListener('pointerdown',e=>{e.preventDefault();if(ride)ride=null;else ride=rides.find(r=>Math.hypot(r.position.x-pos.x,r.position.z-pos.z)<2.6)||null;});
function extraStep(){
  mapBtn.style.display='block';if(big.style.display!=='none')drawMap();
  const near=jumpY<.1&&rides.some(r=>Math.hypot(r.position.x-pos.x,r.position.z-pos.z)<2.6);
  rideBtn.style.display=ride||near?'block':'none';rideBtn.textContent=ride?'রিকশা থেকে নামুন':'🛺 রিকশায় উঠুন';
  if(ride){if(firing)ride=null;else{ride.position.set(pos.x,jumpY,pos.z);ride.rotation.y=yaw+Math.PI;}}
  const a=areaOf(pos.x,pos.z);if(a!==area){area=a;say('📍 '+a,1.5);}
}
function extraOff(){ride=null;mark=null;area='';for(const e of[rideBtn,mapBtn,big])e.style.display='none';}
const wading=()=>br&&jumpY<.3&&pos.x>16&&pos.x<28&&!bridges.some(z=>Math.abs(pos.z-z)<3.5);
