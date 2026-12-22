/* ---------- চরিত্র ও বন্দুক স্কিন ---------- */
const CHARS={
  rafi:{sk:'speed',sn:'⚡',dur:5,cd:30,n:'রাফি',price:0,a:'দৌড় ১০% দ্রুত',spd:1.1,tone:0xd99a6c,hair:0x231712},
  mitu:{sk:'heal',sn:'✚',dur:6,cd:45,n:'মিতু',price:1200,a:'জীবন ধীরে ধীরে ফিরে আসে',regen:1,tone:0xe8b08a,hair:0x3a1f14,tail:1},
  sohel:{sk:'shield',sn:'🛡',dur:4,cd:50,n:'সোহেল',price:1800,a:'ক্ষতি ২০% কম',def:.8,tone:0xb87a50,hair:0x111111,beard:1},
  nadia:{sk:'rush',sn:'🔥',dur:5,cd:40,n:'নাদিয়া',price:2200,a:'রিলোড ৩৫% দ্রুত',reload:.65,tone:0xe0a57c,hair:0x8a2f3a,tail:1},
  tanvir:{sk:'scan',sn:'👁',dur:6,cd:45,n:'তানভীর',price:2600,a:'২টা বেশি গ্লু ওয়াল',gloo:2,tone:0xc98d62,hair:0xd8d8e0}
};
const GSKINS={
  s_plain:{n:'সাধারণ',price:0,a:'কোনো বাড়তি ক্ষমতা নেই'},
  s_shadow:{n:'ছায়া',price:1600,a:'RARE • রিকয়েল++ ম্যাগাজিন−',rec:.6,mag:.85,c:[0x101018,0x6a3fd0]},
  s_gold:{n:'সোনালি',price:1500,a:'RARE • কয়েন++',coin:1.25,c:[0xffc23d,0xfff0b0]},
  s_ice:{n:'বরফ',price:1800,a:'EPIC • ম্যাগাজিন++ ফায়ার−',mag:1.35,rate:.92,c:[0x8fdcff,0xffffff]},
  s_fire:{n:'আগুন',price:2000,a:'EPIC • ড্যামেজ++ ম্যাগাজিন−',dmg:1.25,mag:.8,c:[0xd62f1f,0xff9d0a]},
  s_neon:{n:'নিয়ন',price:2200,a:'LEGENDARY • ফায়ার++ ড্যামেজ−',rate:1.25,dmg:.92,c:[0x1b1b3a,0x35f0ff]}
};
if(!CHARS[save.char])save.char='rafi';
if(!save.gskins)save.gskins={[save.gun]:save.gskin||'s_plain'};
delete save.gskin;
save.own.rafi=save.own.s_plain=1;
for(const k in GUNS)save.own[k]=1;
for(const k in SKINS)SKINS[k].o=Object.assign(SKINS[k].o||{},{me:1});
const ch=()=>CHARS[save.char],gs=(k=slots[cur])=>GSKINS[save.gskins[k]]||GSKINS.s_plain;
function paintGun(g,k){
  const s=GSKINS[k];if(!s||!s.c)return;
  let i=0;g.traverse(o=>{if(o.isMesh)o.material=i++%3===1?glow(s.c[1]):mat(s.c[0]);});
}
