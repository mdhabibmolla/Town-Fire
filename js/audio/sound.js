/* ---------- sound (synthesised) ---------- */
let ac=null,out=null,verb=null,white=null;
function audioInit(){
  if(ac){ac.resume();return;}
  ac=new(window.AudioContext||window.webkitAudioContext)();
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=8;comp.connect(ac.destination);
  out=ac.createGain();out.gain.value=.9;out.connect(comp);
  const sr=ac.sampleRate;
  white=ac.createBuffer(1,sr*2,sr);const w=white.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1;
  const ir=ac.createBuffer(2,sr*1.4,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*Math.exp(-t*4.5)*.5;}
    for(const e of[.055,.11+c*.013,.19])for(let i=0;i<300;i++)d[(e*sr|0)+i]+=(Math.random()*2-1)*.7*(1-i/300);}
  verb=ac.createConvolver();verb.buffer=ir;const wet=ac.createGain();wet.gain.value=.45;verb.connect(wet);wet.connect(comp);
}
function env(vol,dur,at,echo){const g=ac.createGain();g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(vol,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+dur);g.connect(out);if(echo)g.connect(verb);return g;}
function hiss(type,f0,f1,dur,vol,delay,echo){
  if(!ac)return;const t=ac.currentTime+(delay||0),src=ac.createBufferSource(),fl=ac.createBiquadFilter();
  src.buffer=white;fl.type=type;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
  src.connect(fl);fl.connect(env(vol,dur,t,echo));src.start(t,Math.random());src.stop(t+dur+.05);
}
function tone(type,f0,f1,dur,vol,delay,echo){
  if(!ac)return;const t=ac.currentTime+(delay||0),o=ac.createOscillator();o.type=type;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(env(vol,dur,t,echo));o.start(t);o.stop(t+dur+.05);
}
const snd={
  shot(v,pitch){const k=pitch*R(.93,1.07);
    hiss('highpass',2500*k,1500,.035,.9*v,0,true);
    hiss('lowpass',5200*k,300,.22,1.1*v,0,true);
    tone('sine',170*k,42,.16,1.1*v);
    tone('square',320*k,60,.05,.35*v);
    hiss('bandpass',900*k,350,.4,.18*v,.03,true);},
  gun(k){
    const[f,len]={pistol:[220,.12],magnum:[110,.3],smg:[260,.07],shotgun:[80,.38],rifle:[170,.14],ak:[130,.2],m4:[190,.11],lmg:[100,.18],sniper:[65,.6]}[k];
    tone('sine',f,35,len,.7);hiss('bandpass',f*9,f*2,len*1.6,.35,.01,len>.25);
    if(k==='shotgun'||k==='sniper'){this.click(.35);this.click(.5);}},
  casing(){const f=R(3800,5200);tone('sine',f,f*.96,.09,.07);tone('sine',f*1.34,f*1.3,.06,.05,.07);},
  glass(){hiss('highpass',3000,6000,.3,.6,0,true);for(let i=0;i<14;i++){const f=R(2200,7500);tone('sine',f,f*.9,R(.05,.2),.1,R(0,.45),true);}},
  wood(){hiss('lowpass',2200,150,.3,.9,0,true);tone('triangle',150,55,.2,.6);for(let i=0;i<5;i++)hiss('bandpass',R(500,1600),300,.05,.5,R(.03,.35),true);},
  knock(wood){if(wood){tone('triangle',R(180,230),80,.09,.4);hiss('bandpass',1200,400,.07,.4);}else{const f=R(2400,3200);tone('sine',f,f*.8,.12,.18,0,true);hiss('highpass',4000,3000,.06,.3);}},
  thud(){tone('sine',130,45,.14,.7);hiss('lowpass',900,200,.1,.5);},
  ping(){const f=R(1800,3200);tone('sine',f,f*.45,.3,.14,0,true);hiss('highpass',3000,2000,.04,.35);},
  whiz(){hiss('bandpass',3500,700,.18,.35);},
  coin(){tone('square',990,980,.07,.12);tone('square',1480,1470,.14,.12,.07);},
  creak(){tone('sawtooth',210,120,.28,.12);hiss('lowpass',600,250,.12,.3,.22);},
  grunt(long){const f=R(110,170);tone('sawtooth',f*1.5,f*.6,long?.45:.18,.22,.02);tone('square',f*.75,f*.35,long?.4:.15,.12,.02);},
  click(d){hiss('highpass',2500,2000,.03,.4,d);tone('square',700,300,.03,.1,d);}
};
