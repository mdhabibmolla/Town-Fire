/* ---------- sprites ---------- */
function radial(stops){return tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);for(const[a,c]of stops)q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,64,64);});}
function sprite(map,size,parent,opt){
  const o=new T.Sprite(new T.SpriteMaterial(Object.assign({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending},opt)));
  o.scale.set(size,size,1);(parent||scene).add(o);return o;
}
const flashTex=tex(128,128,g=>{
  g.translate(64,64);g.fillStyle='#ffb02e';g.beginPath();
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=i%2?16:62;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.fill();
  const q=g.createRadialGradient(0,0,0,0,0,34);q.addColorStop(0,'#fff');q.addColorStop(.5,'#ffe98a');q.addColorStop(1,'rgba(255,160,0,0)');g.fillStyle=q;g.fillRect(-34,-34,68,68);
});
const smokeTex=radial([[0,'rgba(230,220,225,.8)'],[1,'rgba(230,220,225,0)']]);
const sparkTex=radial([[0,'#fff'],[.3,'#ffd15a'],[1,'rgba(255,80,0,0)']]);
const holeTex=radial([[0,'#000'],[.35,'#111'],[.5,'rgba(230,220,210,.9)'],[.62,'rgba(40,30,30,.6)'],[1,'rgba(0,0,0,0)']]);
let me=person(0x2fbf9f,0x2b3466,0xffc23d);
const myLight=new T.PointLight(0xffb45a,0,9),enLight=new T.PointLight(0xff8a3a,0,9);
scene.add(myLight,enLight);
