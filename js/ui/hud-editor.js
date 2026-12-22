/* ---------- HUD editor ---------- */
let sel='bfire',drag=null,back='menu',before=null;
const NAMES={joy:'Joystick',bfire:'Guli button',bfire2:'Baam guli button',bscope:'Scope',bjump:'Laf',bhide:'Boshun',brun:'Dour',bre:'Reload',bgloo:'Gloo Wall',bmed:'Medkit',bskill:'Skill',guns2:'Bonduk slot'};
function editHud(from){
  back=from;editing=true;before=JSON.stringify(save.hud3||null);$(from).hidden=true;$('hud').hidden=false;$('edtop').hidden=$('edpanel').hidden=false;$('hud').classList.add('editing');slotsHud();layout();pick(sel);
}
function pick(id){sel=id;for(const k in DEF)$(k).classList.toggle('sel',k===id);sliders();}
function sliders(){
  const v=layoutOf(sel);$('edname').textContent=NAMES[sel];
  $('tsize').firstChild.style.left=(v[2]?(v[2]-40)/110*100:50)+'%';$('tsize').style.opacity=v[2]?1:.3;
  $('topa').firstChild.style.left=(v[3]-.2)/.8*100+'%';
}
function change(fn){const v=layoutOf(sel).slice();fn(v);save.hud3=save.hud3||{};save.hud3[sel]=v;layout();sliders();}
for(const id in DEF){
  const el=$(id);
  el.addEventListener('pointerdown',e=>{if(!editing)return;e.preventDefault();capture(el,e.pointerId);pick(id);drag=e.pointerId;});
  el.addEventListener('pointermove',e=>{if(!editing||e.pointerId!==drag)return;const p=pt(e);change(v=>{v[0]=clamp(p.x/W,.02,.98);v[1]=clamp(p.y/H,.04,.96);});});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>drag=null);
}
function slider(id,set){
  const t=$(id);let on=null;
  const move=e=>{const r=t.getBoundingClientRect(),p=pt(e),x0=rot?r.top:r.left,len=rot?r.height:r.width,k=clamp((p.x-x0)/len,0,1);change(v=>set(v,k));};
  t.addEventListener('pointerdown',e=>{e.preventDefault();on=e.pointerId;capture(t,on);move(e);});
  t.addEventListener('pointermove',e=>{if(e.pointerId===on)move(e);});
  for(const n of['pointerup','pointercancel'])t.addEventListener(n,()=>on=null);
}
slider('tsize',(v,k)=>{if(v[2])v[2]=Math.round(40+k*110);});
slider('topa',(v,k)=>{v[3]=Math.round((.2+k*.8)*100)/100;});
function closeEditor(keep){
  if(!editing)return;editing=false;drag=null;
  if(!keep){const v=JSON.parse(before);if(v)save.hud3=v;else delete save.hud3;layout();}
  store();$('edtop').hidden=$('edpanel').hidden=true;$('hud').classList.remove('editing');for(const k in DEF)$(k).classList.remove('sel');
  $('hud').hidden=back==='menu';$(back).hidden=false;
}
$('epre').addEventListener('click',()=>{save.preset=save.preset?0:1;DEF=PRESETS[save.preset];delete save.hud3;layout();sliders();});
$('ers').addEventListener('click',()=>{delete save.hud3;layout();sliders();});
$('eok').addEventListener('click',()=>closeEditor(true));
$('ex').addEventListener('click',()=>closeEditor(false));
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&editing)closeEditor(false);});
$('hudbtn').addEventListener('click',()=>editHud('menu'));
$('hudbtn2').addEventListener('click',()=>editHud('pause'));
