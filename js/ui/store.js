/* ---------- স্টোর ও ৩D প্রিভিউ ---------- */
const pScene=new T.Scene(),pCam=new T.PerspectiveCamera(35,2,.1,50);
pScene.background=new T.Color(0x141a2e);
pScene.add(new T.HemisphereLight(0xdfe6ff,0x2a2030,1));
const pSun=new T.DirectionalLight(0xffe0b0,.8);pSun.position.set(3,4,5);pScene.add(pSun);
const stand=new T.Mesh(new T.CylinderGeometry(1,1.15,.15,40),mat(0xffbe1a));stand.position.y=-.1;pScene.add(stand);
let storeOpen=false,mine=false,pItem=null,pTab='char',pSel='rafi',spinAt=null;
const TABS={char:['চরিত্র',CHARS,'char'],skin:['পোশাক',SKINS,'skin'],gskin:['বন্দুক স্কিন',GSKINS,'gskin'],gun:['বন্দুক',GUNS,'gun'],ups:['পাওয়ার',UPS]};
const el=document.createElement('div');el.id='store';el.hidden=true;
el.innerHTML='<div id="stl"><div id="sth"><button id="stx">‹ ফিরুন</button><b id="stc"></b></div><nav id="stt"></nav><div id="stg"></div></div><div id="sti"><h2></h2><p></p><button id="stb"></button></div>';
root.appendChild(el);
function preview(){
  if(pItem){pScene.remove(pItem);pItem.traverse(o=>{if(o.isMesh)o.geometry.dispose();});pItem=null;}
  const gunView=pTab==='gun'||pTab==='gskin';
  if(gunView){
    const w=pTab==='gun'?pSel:save.gun;pItem=new T.Group();pScene.add(pItem);
    const h=new T.Group();pItem.add(h);gunShape(w,h);paintGun(h,pTab==='gskin'?pSel:save.gskins[w]);
    h.scale.setScalar(2);pItem.position.y=1.1;
  }else{
    const k=pTab==='skin'?pSel:save.skin,s=SKINS[k];
    const m=person(...s.c,Object.assign({},s.o,{char:pTab==='char'?pSel:save.char}),save.gun);
    m.arms.rotation.x=.42;m.flash.visible=false;pItem=m.g;pScene.add(pItem);
  }
  pItem.rotation.y=gunView?1.4:.35;stand.visible=!gunView;
  pCam.position.set(0,gunView?1.4:1.6,gunView?5:6);pCam.lookAt(0,1.05,0);
}
const eq=slot=>slot==='gskin'?save.gskins[save.gun]||'s_plain':save[slot];
function detail(){
  const h=el.querySelector('#sti h2'),p=el.querySelector('#sti p'),b=$('stb');
  if(pTab==='ups'){
    const med=pSel==='med',u=UPS[pSel],l=med?0:save.up[pSel];
    h.textContent=med?'Medkit ('+save.med+')':u.n+' '+l+'/3';p.textContent=med?'+৫০ জীবন':u.d;
    b.textContent=med?'🪙 100 কিনুন':l<3?'🪙 '+u.price[l]+' আপগ্রেড':'সর্বোচ্চ';return;
  }
  const[,table,slot]=TABS[pTab],it=table[pSel];
  h.textContent=it.n;
  p.textContent=it.a||(pTab==='gun'?'ড্যামেজ '+it.dmg*it.pel+' • গুলি '+it.mag:'পোশাক');
  b.textContent=!save.own[pSel]?'🪙 '+it.price+' কিনুন':eq(slot)===pSel?'✔ লাগানো আছে':slot==='gskin'?GUNS[save.gun].n+'-এ লাগান':'লাগান';
}
function drawStore(){
  $('stc').textContent=(mine?'আমার জিনিস':'স্টোর')+'  🪙 '+save.coins;
  $('stt').innerHTML='';$('stg').innerHTML='';
  const add=(box,text,on,fn)=>{const b=document.createElement('button');b.innerHTML=text;b.className=on?'on':'';b.onclick=fn;$(box).appendChild(b);};
  for(const t in TABS)if(!(mine&&t==='ups'))add('stt',TABS[t][0],t===pTab,()=>{pTab=t;pSel=t==='ups'?'armor':eq(TABS[t][2]);drawStore();preview();});
  const table=TABS[pTab][1];
  for(const k of pTab==='ups'?[...Object.keys(UPS),'med']:Object.keys(table).filter(k=>!mine||save.own[k])){
    const it=table[k]||{n:'Medkit'},slot=TABS[pTab][2];
    const tag=!slot?'':!save.own[k]?'🔒 '+it.price:eq(slot)===k?'✔':'';
    const col=it.c?'<i style="background:#'+it.c[0].toString(16).padStart(6,'0')+'"></i>':'';
    add('stg',col+it.n+'<small>'+tag+'</small>',k===pSel,()=>{pSel=k;drawStore();preview();});
  }
  detail();
}
$('stb').onclick=()=>{
  try{audioInit();}catch(e){}
  if(pTab==='ups'){
    if(pSel==='med'){if(pay(100))save.med++;}
    else{const l=save.up[pSel];if(l<3&&pay(UPS[pSel].price[l]))save.up[pSel]++;}
  }else{
    const[,table,slot]=TABS[pTab],price=table[pSel].price;
    if(!save.own[pSel]){if(!pay(price)){el.querySelector('#sti p').textContent='আরও '+(price-save.coins)+' কয়েন লাগবে';return;}save.own[pSel]=1;}
    if(slot==='gskin')save.gskins[save.gun]=pSel;else save[slot]=pSel;
  }
  store();renderMenus();drawStore();
};
function openStore(tab,own){
  mine=own;storeOpen=true;el.hidden=false;$('menu').hidden=true;pTab=tab;pSel=eq(TABS[tab][2]);drawStore();preview();
}
$('stx').onclick=()=>{storeOpen=false;el.hidden=true;$('menu').hidden=false;renderMenus();};
$('shopbtn').onclick=()=>openStore('char',false);
$('invbtn').onclick=()=>openStore('skin',true);
el.addEventListener('pointerdown',e=>{if(e.target===el)spinAt=pt(e).x;});
el.addEventListener('pointermove',e=>{if(spinAt===null||!pItem)return;const x=pt(e).x;pItem.rotation.y+=(x-spinAt)*.012;spinAt=x;});
window.addEventListener('pointerup',()=>{spinAt=null;});
function storeRender(){
  if(!storeOpen)return false;
  pCam.aspect=W/H;pCam.setViewOffset(W,H,-W*.23,H*.08,W,H);pCam.updateProjectionMatrix();
  ren.render(pScene,pCam);return true;
}
