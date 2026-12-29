export function createGarageScene({THREE, renderer, models={}, modelYaw={}}) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x10151b);
  scene.fog=new THREE.Fog(0x10151b,22,55);
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);
  camera.position.set(6,3.4,8); camera.lookAt(0,.85,0);
  scene.add(new THREE.HemisphereLight(0xb9d5ef,0x171b22,.8));
  const key=new THREE.DirectionalLight(0xffe2bd,2.1); key.position.set(-5,8,6); scene.add(key);
  const rim=new THREE.DirectionalLight(0x43c9ff,1.8); rim.position.set(5,4,-6); scene.add(rim);
  const fill=new THREE.PointLight(0xe8b94e,.65,18); fill.position.set(0,3,4); scene.add(fill);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(18,48),new THREE.MeshStandardMaterial({color:0x171c22,roughness:.72,metalness:.18}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-.08; scene.add(floor);
  const grid=new THREE.GridHelper(34,34,0x33424c,0x26313a); grid.position.y=-.065; grid.material.transparent=true; grid.material.opacity=.22; scene.add(grid);
  const turntable=new THREE.Group(); scene.add(turntable);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(3.05,3.25,.18,48),new THREE.MeshStandardMaterial({color:0x252d35,metalness:.55,roughness:.32}));
  base.position.y=.03; turntable.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.05,.035,6,96),new THREE.MeshBasicMaterial({color:0x36c8f2}));
  ring.rotation.x=Math.PI/2; ring.position.y=.14; turntable.add(ring);
  const blobCanvas=document.createElement("canvas"); blobCanvas.width=128; blobCanvas.height=128;
  const ctx=blobCanvas.getContext("2d"); const grad=ctx.createRadialGradient(64,64,5,64,64,62);
  grad.addColorStop(0,"rgba(0,0,0,.42)"); grad.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=grad; ctx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5.8,3.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(blobCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=.151; turntable.add(shadow);
  const carRoot=new THREE.Group(); turntable.add(carRoot);
  let activeCar=null, azimuth=.64, velocity=0, targetVelocity=0, autoResume=0, lastTime=0, raf=0, active=false, disposed=false;
  let pointerId=null,lastX=0;
  const canvas=renderer.domElement;
  function disposeObject(root){root.traverse(o=>{if(!o.isMesh)return; const mats=Array.isArray(o.material)?o.material:[o.material]; mats.forEach(m=>{if(m?.userData?.garageOwned)m.dispose()})});}
  function clonePaintMaterial(material,paint,meshName="") {
    const m=material.clone(); const n=((m.name||"")+" "+meshName).toLowerCase();
    if(!/glass|window|tire|tyre|rubber|lamp|light|brake/.test(n)){m.color?.set(paint.color);m.metalness=paint.finish==="metal"?.78:paint.finish==="matte"?.08:.28;m.roughness=paint.finish==="matte"?.82:.3}
    if(/rim|wheel/.test(n))m.color?.set(paint.rimColor);
    if(/glass|window/.test(n))m.color?.set(paint.tint);
    m.userData.garageOwned=true; return m;
  }
  function showCar(carId,paint={}) {
    while(carRoot.children.length){const child=carRoot.children[0];carRoot.remove(child);disposeObject(child)}
    activeCar=carId;
    const src=models[carId];
    if(!src){
      const fallback=new THREE.Group();
      const bodyMat=new THREE.MeshStandardMaterial({color:paint.color||0xd9a83f,metalness:paint.finish==="metal"?.72:.18,roughness:paint.finish==="matte"?.82:.34});
      const glassMat=new THREE.MeshStandardMaterial({color:paint.tint||0x263744,metalness:.35,roughness:.22});
      const rimMat=new THREE.MeshStandardMaterial({color:paint.rimColor||0xb8bdc4,metalness:.78,roughness:.25});
      const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.68,4.15),bodyMat);body.position.y=.76;fallback.add(body);
      const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.52,.68,1.9),glassMat);cabin.position.set(0,1.38,.12);fallback.add(cabin);
      for(const x of [-1.06,1.06])for(const z of [-1.34,1.34]){
        const wheel=new THREE.Group();
        const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,16),new THREE.MeshStandardMaterial({color:0x111318,roughness:.9}));
        tire.rotation.z=Math.PI/2;wheel.add(tire);
        const rim=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.265,12),rimMat);rim.rotation.z=Math.PI/2;wheel.add(rim);
        wheel.position.set(x,.43,z);fallback.add(wheel);
      }
      carRoot.add(fallback);return true;
    }
    const model=src.clone(true);
    model.rotation.y=Number(modelYaw[carId])||0;
    model.traverse(o=>{if(!o.isMesh)return;o.material=Array.isArray(o.material)?o.material.map(m=>clonePaintMaterial(m,paint,o.name||"")):clonePaintMaterial(o.material,paint,o.name||"")});
    const bounds=new THREE.Box3().setFromObject(model), size=bounds.getSize(new THREE.Vector3());
    model.scale.setScalar(4.25/Math.max(size.x,size.z,1));
    const fitted=new THREE.Box3().setFromObject(model),center=fitted.getCenter(new THREE.Vector3());
    model.position.set(-center.x,-fitted.min.y+.17,-center.z);
    carRoot.add(model); return true;
  }
  function pointerDown(e){if(e.button!==undefined&&e.button!==0)return;pointerId=e.pointerId;lastX=e.clientX;targetVelocity=0;autoResume=0;canvas.setPointerCapture?.(pointerId)}
  function pointerMove(e){if(pointerId!==e.pointerId)return;const dx=e.clientX-lastX;lastX=e.clientX;velocity=THREE.MathUtils.clamp(velocity+dx*.006,-.22,.22);autoResume=0}
  function pointerUp(e){if(pointerId!==e.pointerId)return;pointerId=null;autoResume=3.2}
  let listenersAttached=false;
  function attach(){if(listenersAttached)return;listenersAttached=true;canvas.addEventListener("pointerdown",pointerDown,{passive:true});canvas.addEventListener("pointermove",pointerMove,{passive:true});canvas.addEventListener("pointerup",pointerUp,{passive:true});canvas.addEventListener("pointercancel",pointerUp,{passive:true});}
  function detach(){if(!listenersAttached)return;listenersAttached=false;canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointermove",pointerMove);canvas.removeEventListener("pointerup",pointerUp);canvas.removeEventListener("pointercancel",pointerUp);pointerId=null;}
  function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function render(dt) {
    if(disposed||!active)return;
    const step=Math.min(.05,Math.max(0,dt||0));
    if(pointerId===null){if(autoResume>0)autoResume-=step;else targetVelocity=.28;velocity=THREE.MathUtils.damp(velocity,targetVelocity,2.8,step)}
    azimuth+=velocity*step; turntable.rotation.y+=step*.055;
    camera.position.set(Math.sin(azimuth)*10,3.45,Math.cos(azimuth)*10); camera.lookAt(0,.9,0);
    renderer.render(scene,camera);
  }
  function enter(){if(disposed)return;active=true;attach();lastTime=performance.now();resize()}
  function exit(){active=false;detach();targetVelocity=0;velocity=0}
  function setModels(next){models=next||{}}
  function dispose(){if(disposed)return;exit();disposed=true;while(carRoot.children.length){const child=carRoot.children[0];carRoot.remove(child)}scene.clear()}
  return {scene,camera,enter,exit,render,resize,showCar,setModels,dispose,get active(){return active}};
}
