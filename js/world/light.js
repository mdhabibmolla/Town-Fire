/* ---------- light ---------- */
const hemi=new T.HemisphereLight(0xffffff,0x4a3040,.75);
scene.add(hemi);
const sun=new T.DirectionalLight(0xffffff,1);
sun.position.set(-14,26,10);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:70});
sun.shadow.bias=-.001;
scene.add(sun);
