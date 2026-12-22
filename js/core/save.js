/* ---------- save ---------- */
const save={coins:0,own:{city:1,wave:1,pistol:1,green:1},up:{armor:0,health:0,mag:0,reload:0},med:1,map:'city',mode:'wave',gun:'pistol',skin:'green'};
try{const d=JSON.parse(localStorage.getItem('goli-save'));if(d){Object.assign(save.own,d.own);Object.assign(save.up,d.up);delete d.own;delete d.up;Object.assign(save,d);}}catch(e){}
save.own.br=1;
if(!save.brSeen){save.brSeen=1;save.mode='br';}
function store(){try{localStorage.setItem('goli-save',JSON.stringify(save));}catch(e){}}
