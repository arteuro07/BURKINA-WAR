import {CAR_SPECS,UPGRADE_KEYS,UPGRADE_LABELS,CAR_UNLOCK_COSTS,loadGarage,saveGarage,buyUpgrade,getCarSpec} from "./carSpecs.js";
export function createGarage({THREE,renderer,models={},modelYaw={},onSelect=()=>{},onColor=()=>{},onAccessory=()=>{}}){
  const data=loadGarage();let selected=data.owned.includes(data.selected)?data.selected:"skyline",finish="metal",color=data.colors[selected]||"#d9a83f",previewModel=null;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x111511);
  scene.fog=new THREE.Fog(0x111511,18,45);
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(5,3.2,8);camera.lookAt(0,1,0);
  scene.add(new THREE.HemisphereLight(0xc8d8e8,0x352719,2.2));
  const key=new THREE.DirectionalLight(0xffd59b,2.5);key.position.set(-5,9,5);scene.add(key);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(11,48),new THREE.MeshStandardMaterial({color:0x252a25,metalness:.55,roughness:.28}));floor.rotation.x=-Math.PI/2;floor.position.y=-.06;scene.add(floor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.035,6,80),new THREE.MeshBasicMaterial({color:0xb98a3d}));ring.rotation.x=Math.PI/2;ring.position.y=.01;scene.add(ring);
  const stand=new THREE.Mesh(new THREE.CylinderGeometry(2.8,3.2,.16,48),new THREE.MeshStandardMaterial({color:0x383a34,metalness:.65,roughness:.3}));stand.position.y=.02;scene.add(stand);
  const carRoot=new THREE.Group();scene.add(carRoot);
  function fallbackCar(){
    const g=new THREE.Group(),rally=selected==="rally",gt=selected==="gt",paint=new THREE.MeshStandardMaterial({color,metalness:finish==="metal"?.72:finish==="matte"?.08:.25,roughness:finish==="matte"?.82:.34});paint.name="body-paint";
    const body=new THREE.Mesh(new THREE.BoxGeometry(rally?2.38:gt?2.08:2.15,rally?.72:.62,gt?4.55:rally?4.45:4.2),paint);body.position.y=.8;g.add(body);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(gt?1.5:rally?1.72:1.55,rally?.78:.7,gt?1.55:1.8),paint);cabin.position.set(0,rally?1.48:1.4,.1);g.add(cabin);
    if(rally){const rack=new THREE.Mesh(new THREE.BoxGeometry(1.5,.1,.5),new THREE.MeshStandardMaterial({color:0x17191a}));rack.position.set(0,2,.1);g.add(rack);for(const x of [-.48,0,.48]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:0xf4d36c}));lamp.position.set(x,2.08,-.1);g.add(lamp)}}
    if(gt||rally){const wing=new THREE.Mesh(new THREE.BoxGeometry(rally?2.05:1.7,.13,.4),new THREE.MeshStandardMaterial({color:0x17191a}));wing.position.set(0,rally?1.82:1.5,2);wing.name="spoiler";g.add(wing)}
    const glass=new THREE.Mesh(new THREE.BoxGeometry(1.42,.48,.06),new THREE.MeshStandardMaterial({color:0x91aab2,metalness:.4,roughness:.2}));glass.position.set(0,1.46,-.83);g.add(glass);
    for(const x of [-1.12,1.12])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.26,14),new THREE.MeshStandardMaterial({color:0x101010,roughness:1}));w.rotation.z=Math.PI/2;w.position.set(x,.48,z);g.add(w)}
    return g;
  }
  function setCar(key,notify=true){
    const next=CAR_SPECS[key]?key:"skyline";if(!data.owned.includes(next)){const cost=CAR_UNLOCK_COSTS[next]||0;if(data.cash<cost){notifyUser("Il faut "+cost+" CR pour débloquer cette voiture");return}data.cash-=cost;data.owned.push(next);notifyUser("VOITURE DÉBLOQUÉE")}selected=next;data.selected=selected;color=data.colors[selected]||color;finish=data.finishes[selected]||"metal";saveGarage(data);
    carRoot.clear();const src=models[selected];
    if(src){previewModel=src.clone(true);previewModel.rotation.y=modelYaw[selected]||0;previewModel.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();const materials=Array.isArray(o.material)?o.material:[o.material];for(const material of materials){const name=((o.name||"")+" "+(material.name||"")).toLowerCase();if(!/glass|window|wheel|tire|tyre|rim|lamp|light|brake|rubber|trim|black/.test(name))material.color?.set(color)}}});const box=new THREE.Box3().setFromObject(previewModel);const size=box.getSize(new THREE.Vector3());const len=Math.max(size.x,size.z)||1;previewModel.scale.setScalar(4.2/len);const b=new THREE.Box3().setFromObject(previewModel);const c=b.getCenter(new THREE.Vector3());previewModel.position.set(-c.x,-b.min.y,-c.z);carRoot.add(previewModel)}
    else carRoot.add(fallbackCar());
    if(notify)onSelect(selected,getCarSpec(selected,data));
    onColor(color,finish);
    renderStats();renderUpgrades();renderSelection();
  }
  function el(id){return document.getElementById(id)}
  function renderSelection(){document.querySelectorAll("[data-garage-car]").forEach(b=>{const key=b.dataset.garageCar,owned=data.owned.includes(key);b.classList.toggle("selected",key===selected);b.textContent=CAR_SPECS[key].name+(owned?"":" · "+(CAR_UNLOCK_COSTS[key]||0)+" CR")})}
  function renderStats(){
    const spec=getCarSpec(selected,data),stats=[["Vitesse max",spec.maxSpeed],["Accélération",spec.acceleration],["Adhérence",spec.grip],["Hors-piste",1/spec.offroadDrag],["Nitro",spec.nitroPower],["Capacité nitro",spec.nitroCapacity]];
    const host=el("garage-stats");if(!host)return;
    host.innerHTML=stats.map(([name,value])=>{const pct=Math.max(8,Math.min(100,value/(name==="Vitesse max"?60:name==="Accélération"?38:name==="Adhérence"?3.4:name==="Hors-piste"?3:name==="Capacité nitro"?140:2)*100));return '<div class="gstat"><span>'+name+'</span><i><b style="width:'+pct+'%"></b></i><strong>'+Number(value).toFixed(1)+'</strong></div>'}).join("");
    const cash=el("garage-cash");if(cash)cash.textContent=Math.floor(data.cash).toLocaleString("fr-FR")+" CR";
  }
  function renderUpgrades(){const host=el("garage-upgrades");if(!host)return;host.innerHTML=UPGRADE_KEYS.map(k=>{const lv=data.levels[selected]?.[k]||0;const cost=[450,750,1150,1650,2250][lv]||0;return '<button type="button" class="gupgrade" data-upgrade="'+k+'" '+(lv>=5?'disabled':'')+'><span>'+UPGRADE_LABELS[k]+'</span><small>NIVEAU '+lv+'/5 · '+(lv>=5?'MAX':cost+' CR')+'</small></button>'}).join("");host.querySelectorAll("[data-upgrade]").forEach(b=>b.onclick=()=>{const result=buyUpgrade(data,selected,b.dataset.upgrade);if(!result.ok){if(result.reason==="cash")notifyUser("Crédits insuffisants");return}renderStats();renderUpgrades();notifyUser("AMÉLIORATION INSTALLÉE")})}
  function notifyUser(message){const node=el("garage-message");if(node)node.textContent=message}
  const style=document.createElement("style");style.textContent='#garage-extra{margin-top:12px;padding:12px;background:#ffffff0c;border:1px solid #ffffff24;border-radius:9px}#garage-extra h3{font:800 12px sans-serif;letter-spacing:2px;color:#e8b94e;margin:4px 0 9px}.garage-cars,.garage-colors{display:flex;gap:6px;flex-wrap:wrap}.garage-cars button,.garage-colors button,.gupgrade{padding:8px 10px;font-size:10px;min-width:0;flex:1;background:#ffffff12;color:white;border:1px solid #ffffff30;border-radius:6px}.garage-cars button.selected{border-color:#e8b94e;background:#e8b94e22}.gstat{display:grid;grid-template-columns:82px 1fr 32px;gap:7px;align-items:center;font-size:10px;margin:6px 0}.gstat i{height:5px;background:#ffffff20;border-radius:9px;overflow:hidden}.gstat b{display:block;height:100%;background:#e8b94e}.gstat strong{text-align:right;color:#e8b94e}.garage-upgrades{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.gupgrade{display:flex;flex-direction:column;gap:4px;text-align:left}.gupgrade small{font-size:8px;color:#d2c8b4}.gupgrade:disabled{opacity:.45}#garage-message{font-size:10px;color:#e8b94e;min-height:14px;margin-top:7px}#garage-extra input{accent-color:#e8b94e;max-width:100%}';
  document.head.appendChild(style);
  const panel=document.createElement("section");panel.id="garage-extra";panel.innerHTML='<h3>GARAGE · '+(data.cash||0)+' CRÉDITS</h3><div id="garage-cash" style="color:#e8b94e;font-weight:900;font-size:13px;margin-bottom:8px"></div><div class="garage-cars">'+Object.entries(CAR_SPECS).map(([k,v])=>'<button type="button" data-garage-car="'+k+'">'+v.name+'</button>').join("")+'</div><h3>CONFIGURATION · STATS</h3><div id="garage-stats"></div><h3>PEINTURE</h3><div class="garage-colors"><input id="garage-color" type="color" value="'+color+'"><button type="button" data-finish="metal">MÉTALLIQUE</button><button type="button" data-finish="matte">MAT</button><button type="button" data-finish="vivid">VIF</button></div><h3>OPTIONS VISUELLES</h3><button id="garage-spoiler" type="button" class="gupgrade">AILERON</button><h3>AMÉLIORATIONS</h3><div id="garage-upgrades" class="garage-upgrades"></div><div id="garage-message"></div>';
  const menu=document.querySelector("#menu .panel");if(menu)menu.appendChild(panel);
  panel.querySelectorAll("[data-garage-car]").forEach(b=>b.onclick=()=>setCar(b.dataset.garageCar));
  el("garage-color").addEventListener("input",e=>{color=e.target.value;data.colors[selected]=color;saveGarage(data);setCar(selected)});
  panel.querySelectorAll("[data-finish]").forEach(b=>b.onclick=()=>{finish=b.dataset.finish;data.finishes[selected]=finish;saveGarage(data);setCar(selected)});\n  el("garage-spoiler").onclick=()=>{data.accessories[selected]??={};data.accessories[selected].spoiler=data.accessories[selected].spoiler===false;saveGarage(data);applyAccessories();onAccessory("spoiler",data.accessories[selected].spoiler)};
  function setModels(next){models=next||{};setCar(selected,false)}
  function render(dt){carRoot.rotation.y+=dt*.28;const menuVisible=el("menu")?.style.display!=="none";if(menuVisible){renderer.setScissorTest(false);renderer.render(scene,camera)}}
  function resize(){const w=Math.max(1,renderer.domElement.clientWidth),h=Math.max(1,renderer.domElement.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix()}
  setCar(selected);return {setModels,setCar,render,resize,getData:()=>data,getSelected:()=>selected,addCash(amount){data.cash+=Math.max(0,Math.floor(amount));saveGarage(data);renderStats()}};
}
