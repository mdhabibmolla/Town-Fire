/* ---------- menus and store ---------- */
function card(parent,title,sub,foot,sel,swatch,onClick){
  const b=document.createElement('button');b.className='card'+(sel?' sel':'');
  b.innerHTML=(swatch?'<span class="sw" style="background:'+swatch+'"></span>':'')+title+(sub?'<small>'+sub+'</small>':'')+'<em>'+foot+'</em>';
  b.addEventListener('click',onClick);$(parent).appendChild(b);
}
function pay(price){
  if(save.coins<price){const t='Aro '+(price-save.coins)+' coin lagbe. Khele coin jomaan.';$('shopmsg').textContent=t;$('intro').textContent=t;return false;}
  save.coins-=price;snd.coin();return true;
}
function items(parent,table,slot,sub,swatch){
  $(parent).innerHTML='';
  for(const k in table){
    const it=table[k],own=save.own[k],sel=save[slot]===k;
    card(parent,parent==='guns'?'<svg class="gi" viewBox="0 0 78 30"><path d="'+SHAPE[k]+'"/></svg>'+it.n:it.n,sub(it),own?(sel?'✔ Bachai kora':'Bachai korun'):'🔒 '+it.price+' coin',sel,swatch&&swatch(it),()=>{
      try{audioInit();}catch(e){}
      if(!save.own[k]){if(!pay(it.price))return;save.own[k]=1;$('intro').textContent=it.n+' unlock holo!';}
      save[slot]=k;store();if(slot==='map')buildMap(k);renderMenus();
    });
  }
}
function lobbyMe(){
  chute.visible=plane.visible=false;extraOff();floors=[];if(br){br=false;LIM=24;scene.fog.far=90;buildMap(save.map);}
  zone.visible=false;
  clearActors();
  freeModel(me);me=person(...SKINS[save.skin].c,SKINS[save.skin].o,save.gun);
  me.g.position.set(0,0,11);me.g.rotation.y=.18;me.arms.rotation.x=.42;me.g.visible=true;
}
function renderMenus(){
  items('maps',MAPS,'map',()=>'',m=>'linear-gradient(90deg,'+m.sky[1]+','+m.ground+')');
  items('modes',MODES,'mode',m=>m.d);
  items('guns',GUNS,'gun',g=>'Guli '+g.mag+', shokti '+g.dmg*g.pel);
  items('skins',SKINS,'skin',()=>'',s=>'#'+s.c[0].toString(16).padStart(6,'0'));
  $('ups').innerHTML='';
  for(const k in UPS){
    const u=UPS[k],l=save.up[k];
    card('ups',u.n+' '+l+'/3',u.d,l<3?u.price[l]+' coin':'Purno',l>=3,null,()=>{if(save.up[k]<3&&pay(u.price[save.up[k]])){save.up[k]++;store();renderMenus();}});
  }
  card('ups','Medkit ('+save.med+')','Khelar majhe +50 jibon','100 coin',false,null,()=>{if(pay(100)){save.med++;store();renderMenus();}});
  $('inv').innerHTML='';
  for(const[slot,t] of[['gun',GUNS],['skin',SKINS],['map',MAPS],['mode',MODES]])for(const k in t)if(save.own[k]){
    const on=save[slot]===k;
    card('inv',t[k].n,{gun:'Bonduk',skin:'Character',map:'Map',mode:'Mode'}[slot],on?'✔ Lagano ache':'Lagan',on,null,()=>{save[slot]=k;store();if(slot==='map')buildMap(k);renderMenus();});
  }
  card('inv','Medkit x'+save.med,'Power',' Armor '+save.up.armor+', Jibon '+save.up.health,false,null,()=>showTab('ups'));
  $('loadout').innerHTML='<div><small>Character</small><b>'+SKINS[save.skin].n+'</b></div><svg viewBox="0 0 78 30"><path d="'+SHAPE[save.gun]+'"/></svg><div><small>Bonduk</small><b>'+GUNS[save.gun].n+'</b></div><div><small>Rank</small><b>'+rankName()+'</b></div>';
  $('pickbtn').textContent=MODES[save.mode].n+' | '+MAPS[save.map].n+' ▲';
  if(!playing)lobbyMe();
  document.querySelectorAll('.bal').forEach(e=>e.textContent=save.coins);
}
$('shopbtn').addEventListener('click',()=>{showTab('guns');$('menu').hidden=true;$('shop').hidden=false;});
$('back').addEventListener('click',()=>{$('shop').hidden=true;$('menu').hidden=false;});
$('go').addEventListener('click',()=>{
  try{audioInit();}catch(e){ac=null;}
  try{const f=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(f)f.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});}catch(e){}
  $('go').blur();start();
});
function showTab(t){
  for(const b of $('tabs').children){const k=b.dataset.t;b.classList.toggle('on',k===t);$(k).style.display=k===t?'':'none';}
}
for(const b of $('tabs').children)b.addEventListener('click',()=>showTab(b.dataset.t));
$('brun').addEventListener('pointerdown',e=>{e.preventDefault();if(editing||!playing||paused)return;running=!running;if(running){crouchOn=false;$('bhide').classList.remove('on');setScope(false);}});
for(const[id,out,key]of[['sens','sv','sens'],['sensS','svS','sensS']]){
  $(id).value=save[key]||1;$(out).textContent=$(id).value;
  $(id).addEventListener('input',e=>{save[key]=+e.target.value;$(out).textContent=e.target.value;store();});
}
const aimText=()=>{$('aimbtn').textContent='🎯 Aim assist: '+['বন্ধ','মাঝারি','বেশি'][save.aim??2];};
aimText();
$('aimbtn').addEventListener('click',()=>{save.aim=((save.aim??2)+1)%3;store();aimText();});
$('pname').value=save.name||'';
$('pname').addEventListener('input',e=>{save.name=e.target.value.trim();store();});
const today=new Date().toDateString();
const dailyText=()=>{$('daily').textContent=save.day===today?'✔ Ajker puroskar neya':'🎁 Daily +100 coin';};
dailyText();
$('daily').addEventListener('click',()=>{if(save.day===today)return;save.day=today;save.coins+=100;store();dailyText();renderMenus();});
$('bok').addEventListener('click',()=>{$('booyah').hidden=true;});
let spin=null;
$('menu').addEventListener('pointerdown',e=>{if(e.target===$('menu'))spin=pt(e);});
$('menu').addEventListener('pointermove',e=>{if(spin===null)return;const p=pt(e);if(spin.x!==undefined)me.g.rotation.y+=(p.x-spin.x)*.012;spin=p;});
for(const n of['pointerup','pointercancel'])window.addEventListener(n,()=>{spin=null;});
showTab('guns');
buildMap(save.map);
renderMenus();
$('pickbtn').addEventListener('click',()=>{$('pick').hidden=!$('pick').hidden;});
$('invbtn').addEventListener('click',()=>{$('menu').hidden=true;$('shop').hidden=false;showTab('inv');});
let last=performance.now();
(function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,Math.max(0,((now||last)-last)/1000));last=now||last;
  if(playing&&!paused&&!document.hidden){update(slowT>0?(slowT-=dt,dt*.35):dt,now);}
  if(!playing&&spin===null)me.g.rotation.y+=dt*.25;
  if(!paused){ringStep(dt);effects(dt);place(dt);if(playing){drawRadar();hudFrame(dt);}}
  if(!(window.storeRender&&storeRender()))ren.render(scene,cam);
})();
