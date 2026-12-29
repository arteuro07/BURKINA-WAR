import {GLTFLoader} from "../vendor/three/examples/jsm/loaders/GLTFLoader.js";
import {ASSET_PACKS} from "./assetPacks.js";

export function createGarageScene({THREE,renderer,models={},modelYaw={}}) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x111820);
  scene.fog=new THREE.Fog(0x111820,42,92);
  const camera=new THREE.PerspectiveCamera(36,1,.1,180);
  camera.position.set(0,7,22);
  camera.lookAt(0,2.4,0);

  scene.add(new THREE.HemisphereLight(0xc8d9eb,0x30251d,1.15));
  const key=new THREE.DirectionalLight(0xffdfb5,2.15);
  key.position.set(-8,13,9); scene.add(key);
  const rim=new THREE.DirectionalLight(0x9bc9e8,1.05);
  rim.position.set(7,8,-10); scene.add(rim);
  const ceilingFill=new THREE.PointLight(0xffd6a1,15,34,2);
  ceilingFill.position.set(0,8,0); scene.add(ceilingFill);
  const sideFill=new THREE.PointLight(0xc5ddf2,7,28,2);
  sideFill.position.set(-9,5,-2); scene.add(sideFill);
  const frontFill=new THREE.PointLight(0xffc77c,5,24,2);
  frontFill.position.set(8,4,8); scene.add(frontFill);

  const warehouseRoot=new THREE.Group();
  warehouseRoot.visible=false;
  scene.add(warehouseRoot);
  let warehouseReady=false,warehousePromise=null;
  const fallbackFloor=new THREE.Mesh(new THREE.CircleGeometry(18,64),new THREE.MeshStandardMaterial({color:0x252a2e,roughness:.88,metalness:.04}));
  fallbackFloor.rotation.x=-Math.PI/2; fallbackFloor.position.y=-.08; scene.add(fallbackFloor);
  const grid=new THREE.GridHelper(34,34,0x52616b,0x34414a);
  grid.position.y=-.065; grid.material.transparent=true; grid.material.opacity=.12; scene.add(grid);

  const turntable=new THREE.Group(); scene.add(turntable);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(3.05,3.22,.16,64),new THREE.MeshStandardMaterial({color:0x343a40,metalness:.48,roughness:.38}));
  base.position.y=.02; turntable.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.05,.025,8,112),new THREE.MeshBasicMaterial({color:0xd3a84f}));
  ring.rotation.x=Math.PI/2; ring.position.y=.105; turntable.add(ring);
  const carRoot=new THREE.Group(); turntable.add(carRoot);

  let activeCar=null,azimuth=.64,velocity=0,targetVelocity=0,autoResume=0,active=false,disposed=false;
  let pointerId=null,lastX=0,listenersAttached=false;
  const canvas=renderer.domElement;
  const previousToneMapping=renderer.toneMapping;
  const previousExposure=renderer.toneMappingExposure;
  function disposeObject(root){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m?.userData?.garageOwned)m.dispose()})});}
  function materialBrightness(color){
    if(!color)return 1;
    return color.r*.2126+color.g*.7152+color.b*.0722;
  }
  function clonePaintMaterial(material,paint,meshName=""){
    const source=material||new THREE.MeshStandardMaterial({color:0xffffff});
    const m=new THREE.MeshPhysicalMaterial().copy(source);
    const n=((source.name||"")+" "+meshName).toLowerCase();
    const color=source.color||new THREE.Color(1,1,1);
    const brightness=materialBrightness(color);
    const alpha=source.opacity??1;
    const glass=/glass|window|windscreen|windshield|screen/.test(n);
    const rubber=/tire|tyre|rubber/.test(n)||brightness<.19;
    const lamp=/lamp|light|headlight|taillight|brake|emissive/.test(n)||!!source.emissiveMap;
    const wheel=/rim|wheel|alloy/.test(n);
    const namedBody=/body|paint|chassis|fender|bumper|hood|bonnet|door|vehicle|car_shell/.test(n);
    const likelyPaint=!glass&&!rubber&&!lamp&&!wheel&&alpha>.96&&brightness>.28&&((source.roughness??.65)<.88||namedBody);
    if(likelyPaint){
      m.color.set(paint.color||"#d9a83f");
      if(paint.finish==="matte"){
        m.metalness=.035;m.roughness=.82;m.clearcoat=.06;m.clearcoatRoughness=.48;
      }else if(paint.finish==="vivid"){
        m.metalness=.38;m.roughness=.24;m.clearcoat=.62;m.clearcoatRoughness=.18;
      }else{
        m.metalness=.68;m.roughness=.27;m.clearcoat=.92;m.clearcoatRoughness=.12;
      }
      m.envMapIntensity=1.25;
    }else if(wheel){
      m.color.set(paint.rimColor||"#b8bdc4");
      m.metalness=.82;m.roughness=.24;m.clearcoat=.28;m.clearcoatRoughness=.2;
    }else if(glass){
      m.color.set(paint.tint||"#263744");
      m.metalness=.18;m.roughness=.16;m.clearcoat=.95;m.clearcoatRoughness=.08;
      m.envMapIntensity=1.35;
    }else if(rubber){
      m.color.copy(source.color||new THREE.Color(0x17191c));
      m.metalness=.02;m.roughness=.94;m.clearcoat=0;
    }else if(lamp){
      m.metalness=source.metalness??.12;m.roughness=Math.min(.42,source.roughness??.35);
    }
    m.userData.garageOwned=true;
    m.needsUpdate=true;
    return m;
  }
  function showCar(carId,paint={}){
    while(carRoot.children.length){const child=carRoot.children[0];carRoot.remove(child);disposeObject(child)}
    activeCar=carId;
    const src=models[carId];
    if(!src){
      const fallback=new THREE.Group();
      const bodyMat=new THREE.MeshPhysicalMaterial({color:paint.color||0xd9a83f,metalness:paint.finish==="metal"?.68:paint.finish==="matte"?.035:.38,roughness:paint.finish==="matte"?.82:paint.finish==="vivid"?.24:.27,clearcoat:paint.finish==="matte"?.06:paint.finish==="vivid"?.62:.92,clearcoatRoughness:.14});
      const glassMat=new THREE.MeshPhysicalMaterial({color:paint.tint||0x263744,metalness:.18,roughness:.16,clearcoat:.95,clearcoatRoughness:.08});
      const rimMat=new THREE.MeshPhysicalMaterial({color:paint.rimColor||0xb8bdc4,metalness:.82,roughness:.24,clearcoat:.28,clearcoatRoughness:.2});
      const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.68,4.15),bodyMat);body.position.y=.76;fallback.add(body);
      const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.52,.68,1.9),glassMat);cabin.position.set(0,1.38,.12);fallback.add(cabin);
      for(const x of [-1.06,1.06])for(const z of [-1.34,1.34]){
        const wheel=new THREE.Group();
        const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,24),new THREE.MeshStandardMaterial({color:0x111318,roughness:.94}));
        tire.rotation.z=Math.PI/2;wheel.add(tire);
        const rimMesh=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.265,20),rimMat);rimMesh.rotation.z=Math.PI/2;wheel.add(rimMesh);
        wheel.position.set(x,.43,z);fallback.add(wheel);
      }
      carRoot.add(fallback);return true;
    }
    const model=src.clone(true);
    model.rotation.y=Number(modelYaw[carId])||0;
    model.traverse(o=>{if(!o.isMesh)return;o.material=Array.isArray(o.material)?o.material.map(m=>clonePaintMaterial(m,paint,o.name||"")):clonePaintMaterial(o.material,paint,o.name||"")});
    const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
    model.scale.setScalar(4.25/Math.max(size.x,size.z,1));
    const fitted=new THREE.Box3().setFromObject(model),center=fitted.getCenter(new THREE.Vector3());
    model.position.set(-center.x,-fitted.min.y+.13,-center.z);
    carRoot.add(model);return true;
  }
  function loadWarehouse(){
    if(warehousePromise)return warehousePromise;
    warehousePromise=(async()=>{
      const url="/assets/showroom/warehouse_lowpoly_garage_carport.glb";
      try{
        await ASSET_PACKS.ensureAssetByUrl(url);
        const objectUrl=await ASSET_PACKS.getAssetObjectURL(url);
        const loader=new GLTFLoader();
        let gltf;
        try{gltf=await loader.loadAsync(objectUrl||url)}
        finally{if(objectUrl)URL.revokeObjectURL(objectUrl)}
        const model=gltf.scene;
        model.traverse(o=>{
          if(!o.isMesh)return;
          o.castShadow=false;o.receiveShadow=true;
          const mats=Array.isArray(o.material)?o.material:[o.material];
          mats.forEach(m=>{if(m&&"roughness"in m){m.roughness=Math.max(.48,m.roughness??.7);m.needsUpdate=true}});
        });
        const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
        const span=Math.max(size.x,size.z);
        if(!Number.isFinite(span)||span<.1)throw new Error("Dimensions du garage GLB invalides");
        model.scale.setScalar(32/span);
        const fitted=new THREE.Box3().setFromObject(model),center=fitted.getCenter(new THREE.Vector3());
        model.position.set(-center.x,-fitted.min.y-.035,-center.z);
        warehouseRoot.add(model);
        warehouseRoot.visible=true;warehouseReady=true;
        fallbackFloor.visible=false;grid.visible=false;
        const horizontal=Math.max(size.x,size.z)*model.scale.x;
        camera.fov=38;camera.updateProjectionMatrix();
        camera.userData.garageRadius=Math.max(19,horizontal*.66);
        camera.userData.garageTargetY=Math.max(2.2,Math.min(5.5,size.y*model.scale.y*.32));
        return true;
      }catch(error){
        console.warn("Garage intérieur indisponible, showroom de secours conservé:",error);
        warehousePromise=null;
        return false;
      }
    })();
    return warehousePromise;
  }

  function pointerDown(e){if(e.button!==undefined&&e.button!==0)return;pointerId=e.pointerId;lastX=e.clientX;targetVelocity=0;autoResume=0;canvas.setPointerCapture?.(pointerId)}
  function pointerMove(e){if(pointerId!==e.pointerId)return;const dx=e.clientX-lastX;lastX=e.clientX;velocity=THREE.MathUtils.clamp(velocity+dx*.006,-.22,.22);autoResume=0}
  function pointerUp(e){if(pointerId!==e.pointerId)return;pointerId=null;autoResume=3.2}
  function attach(){if(listenersAttached)return;listenersAttached=true;canvas.addEventListener("pointerdown",pointerDown,{passive:true});canvas.addEventListener("pointermove",pointerMove,{passive:true});canvas.addEventListener("pointerup",pointerUp,{passive:true});canvas.addEventListener("pointercancel",pointerUp,{passive:true})}
  function detach(){if(!listenersAttached)return;listenersAttached=false;canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointermove",pointerMove);canvas.removeEventListener("pointerup",pointerUp);canvas.removeEventListener("pointercancel",pointerUp);pointerId=null}
  function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function render(dt){
    if(disposed||!active)return;
    const step=Math.min(.05,Math.max(0,dt||0));
    if(pointerId===null){if(autoResume>0)autoResume-=step;else targetVelocity=.22;velocity=THREE.MathUtils.damp(velocity,targetVelocity,2.8,step)}
    azimuth+=velocity*step;turntable.rotation.y+=step*.035;
    const radius=camera.userData.garageRadius||21.5,targetY=camera.userData.garageTargetY||2.4;
    camera.position.set(Math.sin(azimuth)*radius,targetY+Math.max(4,radius*.24),Math.cos(azimuth)*radius);
    camera.lookAt(0,targetY,0);
    renderer.render(scene,camera);
  }
  function enter(){
    if(disposed)return;
    active=true;attach();renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;resize();
    loadWarehouse();
  }
  function exit(){active=false;detach();targetVelocity=0;velocity=0;renderer.toneMapping=previousToneMapping;renderer.toneMappingExposure=previousExposure}
  function setModels(next){models=next||{}}
  function dispose(){if(disposed)return;exit();disposed=true;while(carRoot.children.length){const child=carRoot.children[0];carRoot.remove(child)}scene.clear()}
  return {scene,camera,enter,exit,render,resize,showCar,setModels,dispose,get active(){return active},get warehouseReady(){return warehouseReady}};
}
