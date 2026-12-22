/* ---------- camera ---------- */
let W=2,H=1,rot=false;
function resize(){
  const w=window.innerWidth,h=window.innerHeight;rot=h>w;
  W=rot?h:w;H=rot?w:h;
  root.style.width=W+'px';root.style.height=H+'px';root.style.transform=rot?'translate('+w+'px,0) rotate(90deg)':'none';
  ren.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();layout();
}
