/* ---------- daily missions ---------- */
const MISSIONS={kill:['৫টা কিল করুন',5,200],head:['৩টা হেডশট দিন',3,150],skill:['৩ বার স্কিল চালান',3,100],air:['১টা এয়ারড্রপ নিন',1,200],top:['Battle Royale-এ টপ ৫',1,250]};
function missionData(){
  const d=new Date().toDateString();
  if(!save.ms||save.ms.day!==d)save.ms={day:d,n:{}};
  return save.ms.n;
}
function mission(id){
  const n=missionData(),[name,goal,prize]=MISSIONS[id];
  if((n[id]||0)>=goal)return;
  n[id]=(n[id]||0)+1;
  if(n[id]===goal){save.coins+=prize;if(playing)say('মিশন পূরণ! +'+prize+' কয়েন',2);snd.coin();}
  store();
}
$('mbtn').onclick=()=>{
  const box=$('mlist'),n=missionData();box.hidden=!box.hidden;
  box.innerHTML=Object.entries(MISSIONS).map(([k,[name,goal,prize]])=>'<div>'+name+' ('+(n[k]||0)+'/'+goal+')<b>'+((n[k]||0)>=goal?'✔':'🪙 '+prize)+'</b></div>').join('');
};
$('go').addEventListener('click',()=>{$('mlist').hidden=true;});
