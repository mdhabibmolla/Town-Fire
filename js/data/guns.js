const GUNS={
  pistol:{n:'Pistol',price:0,mag:12,dmg:1,cd:.26,spread:.004,pel:1,zoom:34,snd:1},
  smg:{n:'SMG',price:700,mag:32,dmg:1,cd:.09,spread:.022,pel:1,zoom:34,snd:1.35,auto:true},
  shotgun:{n:'Shotgun',price:1200,mag:6,dmg:1,cd:.75,spread:.06,pel:7,zoom:42,snd:.55},
  rifle:{n:'Rifle',price:2000,mag:30,dmg:2,cd:.13,spread:.01,pel:1,zoom:28,snd:.85,auto:true},
  sniper:{n:'Sniper',price:2500,mag:5,dmg:6,cd:1,spread:0,pel:1,zoom:13,snd:.6},
  ak:{n:'AK-47',price:2800,mag:30,dmg:3,cd:.15,spread:.018,pel:1,zoom:28,snd:.75,auto:true},
  m4:{n:'M4A1',price:3200,mag:35,dmg:2,cd:.1,spread:.008,pel:1,zoom:26,snd:1,auto:true},
  lmg:{n:'LMG',price:4000,mag:80,dmg:2,cd:.11,spread:.028,pel:1,zoom:32,snd:.7,auto:true},
  magnum:{n:'Magnum',price:1500,mag:6,dmg:4,cd:.55,spread:.003,pel:1,zoom:30,snd:.65}
};
const isSmall=k=>k==='pistol'||k==='magnum';
function gunShape(wpn,gun){
  const L={pistol:.3,magnum:.42,smg:.45,shotgun:.85,rifle:.65,ak:.75,m4:.72,lmg:.8,sniper:1}[wpn];
  const body=wpn==='ak'?0x3a3d45:wpn==='magnum'?0xaab0bd:0x2b2e3a,z=L/2-.26;
  const barrel=(r,len,c,y,bz)=>{const t=cyl(r,r,len,c,0,y,bz,gun);t.rotation.x=Math.PI/2;};
  box(.13,.15,L,body,0,.03,z,gun);box(.09,.05,L*.8,0x767c8c,0,.13,z,gun);box(.11,.28,.15,0x17181f,0,-.16,-.14,gun);
  barrel(wpn==='shotgun'?.07:.04,.22,0x17181f,.05,z+L/2+.08);
  if(wpn!=='pistol'&&wpn!=='magnum')box(.11,.18,.3,wpn==='ak'?0x8a4b22:0x22242c,0,-.02,-.4,gun);
  if(wpn==='ak'){box(.1,.34,.14,0x8a4b22,0,-.2,.14,gun).rotation.x=-.45;box(.15,.13,.24,0x8a4b22,0,0,.35,gun);}
  if(wpn==='m4'||wpn==='rifle'||wpn==='smg')box(.09,.3,.11,0x17181f,0,-.19,.1,gun);
  if(wpn==='lmg')box(.22,.24,.26,0x4f5a32,0,-.17,.12,gun);
  if(wpn==='sniper'||wpn==='m4')barrel(.065,.3,0x101117,.23,.05);
  if(wpn==='magnum')barrel(.1,.14,0x767c8c,.02,0);
  return{L,z};
}
const SHAPE={pistol:'M14 7h40v8H38l-3 3h-5l-3 10H16l4-13h-6z',smg:'M8 8h48V5h6v3h10v6H56v3H44v11h-7V17h-6l-4 9h-8l4-10H8z',shotgun:'M2 9h70v4H2zM6 14h40v4H30l-5 9H10l4-9H6zM50 14h18v4H50z',rifle:'M1 14l12-6h24V4h14v4h25v4H55v3h-8l5 13h-9l-5-12h-6l-4 10h-8l3-10H14L1 19z',sniper:'M1 14l14-5h9V4h24v5h28v3H46v4h-6l-2 7h-6l1-7h-8l-4 8h-7l3-9H14L1 20zM28 6h16v3H28z'};
SHAPE.ak='M2 13l14-5h22V5h4v3h30v4h-20v6h-6c1 6 4 9 7 11l-7 1c-4-4-6-7-6-12h-8l-4 9h-7l3-10H14L2 21z';
SHAPE.m4='M2 10h14v3h10V6h20v3h6V5h3v7h20v4H56v3H46l1 11h-7l-2-11h-8l-4 9h-7l3-9H16l-4 4H2z';
SHAPE.lmg='M2 11l12-4h36v3h26v5H50v4h-4v9H32v-9l-5 9h-7l3-10H14L2 21z';
SHAPE.magnum='M12 7h56v6H42v5h-8l-4 12h-12l6-16h-12z';
const magOf=k=>Math.round(GUNS[k].mag*(1+.25*save.up.mag)*(gs(k).mag||1));
/* ---------- waves ---------- */
const REC={pistol:.014,magnum:.05,smg:.007,shotgun:.06,rifle:.012,ak:.018,m4:.01,lmg:.015,sniper:.07};
