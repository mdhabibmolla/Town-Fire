const $=id=>document.getElementById(id);
if(!window.THREE){$('intro').textContent='3D engine load hoyni. Internet check kore page ti abar kholun.';$('go').hidden=true;throw new Error('THREE load hoyni');}
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const root=$('g');
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
ren.shadowMap.enabled=true;
ren.shadowMap.type=T.PCFSoftShadowMap;
$('view').appendChild(ren.domElement);
const scene=new T.Scene();
scene.fog=new T.Fog(0x8a5a8c,35,90);
const cam=new T.PerspectiveCamera(60,2,.1,200);
/* ---------- textures ---------- */
function tex(w,h,draw,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);}t.anisotropy=4;return t;}
const brick=col=>tex(128,128,g=>{g.fillStyle='#d9c7b4';g.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let i=-1;i<4;i++){g.fillStyle=col;g.fillRect(i*42+(r%2)*21+1,r*16+1,39,13);g.fillStyle='rgba(0,0,0,'+Math.random()*.2+')';g.fillRect(i*42+(r%2)*21+1,r*16+1,39,13);}},3,4);
const noise=(base,n,rx,ry)=>tex(128,128,g=>{g.fillStyle=base;g.fillRect(0,0,128,128);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.15)';g.fillRect(Math.random()*128,Math.random()*128,2,2);}},rx,ry);
/* ---------- helpers ---------- */
const mats={};
const mat=c=>mats[c]||(mats[c]=new T.MeshStandardMaterial({color:c,roughness:.75}));
const glow=c=>new T.MeshBasicMaterial({color:c});
function mesh(geo,m,x,y,z,p){const o=new T.Mesh(geo,typeof m==='number'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||scene).add(o);return o;}
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p)=>mesh(new T.CylinderGeometry(a,b,h,14),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>mesh(new T.SphereGeometry(r,16,12),m,x,y,z,p);
