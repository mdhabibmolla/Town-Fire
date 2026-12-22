/* ---------- ব্যাটল রয়্যাল ---------- */
let LIM=24,br=false,para=null,zc=null,aliveN=0,fightT=6,comboN=0,comboAt=0;
const chute=new T.Mesh(new T.SphereGeometry(1.6,16,8,0,6.283,0,1.3),new T.MeshStandardMaterial({color:0xff5a3a,side:T.DoubleSide}));
chute.visible=false;
scene.add(chute);
const plane=new T.Group();plane.visible=false;scene.add(plane);
for(const[w,h,d,c,x,y]of[[9,1.8,2,0xd8dde6,0,0],[2.2,.2,11,0x8a94a8,0,0],[1.2,2,.2,0xd63a4a,-4,1.6],[1.4,.2,4,0x8a94a8,-4,.4],[1,1.2,1.6,0x2a6f9a,4.6,.1]])box(w,h,d,c,x,y,0,plane);
function sign(t,x,z,p=world,y=3.6,w=4){const m=new T.Sprite(new T.SpriteMaterial({map:tex(256,64,g=>{g.fillStyle='#0b5d3bcc';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(t,128,44);})}));m.position.set(x,y,z);m.scale.set(w,w/4,1);p.add(m);return m;}
const BOTS=['রকি','সাগর','টাইগার','মিন্টু','শুভ','জনি','রাজা','বাদল','নীল','ঝড়','সুমন','পিয়াস','আকাশ','রনি','তুফান','ইমন','বাবু','শান্ত','রিদম','ফাহিম','লিমন','অর্ক','জয়','সিয়াম'];
