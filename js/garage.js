import {CAR_SPECS,UPGRADE_KEYS,UPGRADE_COSTS,loadGarageData,persistGarageData,getFinalCarStats,purchaseCar,purchaseUpgrade,setGarageSelection,setGarageMode,addRaceReward as addGarageRaceReward} from "./garageData.js";
import {createGarageScene} from "./garageScene.js";
import {icon} from "./icons.js";
const names={engine:"MOTEUR",turbo:"TURBO",tires:"PNEUS",gearbox:"BOÎTE",nitro:"NITRO"};
const gains={engine:"+3,5% VITESSE",turbo:"+5,5% ACCÉL.",tires:"+6,5% ADHÉRENCE",gearbox:"+1,2% VITESSE · +1,8% ACCÉL.",nitro:"+12% CAPACITÉ · +4,5% PUISSANCE"};
const palette=["#d9a83f","#e33d32","#168c76","#2874c7","#eeeeee","#20242a","#8b4ab4","#ff7b26"];
export function createGarage({THREE,renderer,models={},modelYaw={},onSelect=()=>{},onColor=()=>{},onAccessory=()=>{},onPreview=()=>{}}){
 const data=loadGarageData(),view=createGarageScene({THREE,renderer,models,modelYaw});
 let selected=data.selected,tab="style",mode=data.selectedMode||"street";
 const el=id=>document.getElementById(id);
 const root=document.createElement("div");root.id="garage-ui";
 root.innerHTML='<header class="g-top"><div><b>'+icon("garage",16)+' EURO <i>RALLY</i> BURKINA</b><small>SALON AUTOMOBILE · COLLECTION</small></div><div class="g-cash">'+icon("cash",16)+' <span id="g-cash"></span> CR</div><button id="g-settings" class="g-small">'+icon("settings",16)+' PARAMÈTRES</button></header><aside class="g-left"><div class="g-kicker">VÉHICULE SÉLECTIONNÉ</div><h2 id="g-name"></h2><div id="g-category" class="g-category"></div><div id="g-locked" class="g-locked" hidden>'+icon("lock",14)+' VERROUILLÉE</div><div id="g-pr" class="g-pr"></div><div id="g-stats"></div><div class="g-arrows"><button id="g-prev">'+icon("prev",18)+'</button><button id="g-next">'+icon("next",18)+'</button><button id="g-buy" hidden>ACHETER</button></div></aside><section class="g-bottom"><nav class="g-tabs"><button data-tab="style" class="active">'+icon("paint",15)+' PEINTURE & STYLE</button><button data-tab="upgrades">'+icon("engine",15)+' UPGRADES</button><button data-tab="modes">'+icon("street",15)+' MODES</button></nav><div id="g-content"></div></section><button id="g-play" class="g-play">JOUER / COURIR</button><div id="g-message" class="g-message" aria-live="polite"></div><div id="g-settings-panel" class="g-settings" hidden><b>PARAMÈTRES</b><button id="g-sound">SON : ON</button><button id="g-quality">QUALITÉ : HAUTE</button><button id="g-close-settings">FERMER</button></div>';
 const css=document.createElement("style");
 css.textContent=`
 #garage-ui{position:fixed;z-index:12;inset:0;color:#fff;font-family:Arial,sans-serif;pointer-events:none}
 #garage-ui button{min-height:48px;touch-action:manipulation;pointer-events:auto}
 .g-top{position:absolute;top:0;left:0;right:0;padding:12px 16px;display:flex;align-items:center;gap:12px;background:linear-gradient(#080d12e8,transparent);pointer-events:auto}
 .g-top b{font-size:18px;letter-spacing:1.5px}.g-top i{color:#e8b94e;font-style:normal}.g-top small{display:block;font-size:8px;letter-spacing:2px;color:#b7c3ce;margin-top:3px}
 .g-cash{margin-left:auto;color:#ffd36b;background:#111a22df;border:1px solid #e8b94e66;border-radius:8px;padding:10px;font-weight:900;font-size:12px}.g-small{background:#202a33;color:#fff;border:1px solid #ffffff35;border-radius:8px;padding:8px 10px;font-size:9px}
 .g-left{position:absolute;left:14px;top:21%;width:min(240px,34vw);padding:13px;border-radius:12px;background:linear-gradient(110deg,#0a1015ed,#101820c2);border:1px solid #ffffff20;pointer-events:auto;backdrop-filter:blur(8px)}
 .g-kicker{font-size:8px;letter-spacing:2px;color:#e8b94e}.g-left h2{font-size:20px;line-height:1.05;margin:7px 0 4px}.g-category{font-size:10px;color:#b8c5cf}.g-locked{color:#ffb26a;font-size:10px;font-weight:900;margin-top:8px}
 .g-pr{font-size:22px;font-weight:900;color:#e8b94e;margin:10px 0}.g-pr small{font-size:9px;color:#aab5bf}.g-stat{display:grid;grid-template-columns:75px 1fr 26px;gap:5px;align-items:center;margin:9px 0;font-size:9px}.g-stat i{height:5px;background:#ffffff20;border-radius:9px;overflow:hidden}.g-stat b{display:block;height:100%;background:linear-gradient(90deg,#28b8d8,#e8b94e)}.g-stat strong{text-align:right;font-size:9px}
 .g-arrows{display:flex;gap:6px;margin-top:12px}.g-arrows button{flex:1;background:#24323d;color:#fff;border:1px solid #ffffff25;border-radius:7px;font-size:18px}.g-arrows #g-buy{flex:2;background:#e8b94e;color:#16130a;font-size:10px;font-weight:900}
 .g-bottom{position:absolute;left:14px;right:14px;bottom:12px;max-width:620px;padding:9px;border-radius:12px;background:#0a1119ed;border:1px solid #ffffff20;pointer-events:auto;backdrop-filter:blur(9px)}
 .g-tabs{display:flex;gap:5px}.g-tabs button{flex:1;min-height:48px;background:#1d2933;color:#bdc9d3;border:1px solid #ffffff16;border-radius:6px;font-size:8px;padding:6px 4px}.g-tabs button.active{background:#e8b94e;color:#15130d}
 #g-content{padding-top:8px;max-height:140px;overflow:auto}.g-swatches{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.g-swatches button{width:44px;height:44px;min-height:44px;border-radius:50%;border:2px solid #ffffff66;padding:0}.g-style-row{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.g-style-row button,.g-mode{background:#1d2933;color:#fff;border:1px solid #ffffff25;border-radius:6px;padding:6px 9px;font-size:9px}.g-upgrades{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.g-upgrades button{padding:5px 3px;background:#1d2933;color:#fff;border:1px solid #ffffff25;border-radius:6px;font-size:8px}.g-upgrades small{display:block;color:#e8b94e;font-size:8px;margin-top:3px}.g-modes{display:flex;gap:6px}.g-mode.active{background:#e8b94e;color:#17130a}
 .g-play{position:absolute;right:16px;bottom:24px;width:190px;min-height:58px!important;background:linear-gradient(120deg,#f2cb67,#d99a2e);color:#15130d;font-size:13px;font-weight:1000;border-radius:9px;box-shadow:0 8px 25px #0009;pointer-events:auto}.g-play:disabled{opacity:.55}.g-message{position:absolute;right:20px;bottom:92px;color:#ffd36b;font-size:11px;text-shadow:0 2px 6px #000}
 .g-settings{position:absolute;right:14px;top:66px;padding:12px;background:#0a1119f5;border:1px solid #ffffff30;border-radius:9px;display:grid;gap:8px;pointer-events:auto}.g-settings[hidden]{display:none}.g-settings button{background:#26333d;color:white;border-radius:6px;padding:8px}
 @media(max-width:650px){.g-top{padding:9px}.g-top b{font-size:14px}.g-top small{font-size:7px}.g-left{top:17%;left:8px;width:154px;padding:9px}.g-left h2{font-size:15px}.g-stat{grid-template-columns:62px 1fr 22px;font-size:8px;margin:7px 0}.g-pr{font-size:18px;margin:7px 0}.g-bottom{left:8px;right:8px;bottom:8px;padding:7px;max-width:none}.g-tabs button{font-size:7px;min-height:40px}.g-play{right:9px;bottom:190px;width:142px;min-height:52px!important;font-size:10px}.g-message{right:12px;bottom:248px}.g-cash{font-size:10px;padding:8px}.g-small{font-size:8px;padding:6px}}
 @media(max-width:390px){.g-left{width:142px}.g-left h2{font-size:13px}.g-stat{grid-template-columns:56px 1fr 20px}.g-play{width:130px}}
 `;
 document.head.appendChild(css);document.body.appendChild(root);
 const oldPanel=document.querySelector("#menu .panel");if(oldPanel)oldPanel.style.display="none";
 function say(t){el("g-message").textContent=t}
 function owned(){return data.owned.includes(selected)}
 function paint(){return {color:data.colors[selected]||"#d9a83f",finish:data.finishes[selected]||"metal",rimColor:data.rimColors[selected]||"#b8bdc4",tint:data.tints[selected]||"#263744"}}
 function renderStats(){
  const s=getFinalCarStats(selected,data),vals=[["ACCÉL.",s.acceleration,45],["VIT. MAX",s.maxSpeed,70],["ADHÉRENCE",s.grip,3.6],["HORS-PISTE",Math.max(0,2.2-s.offroadDrag),2.2],["NITRO",s.nitroPower,2.1]];
  const pr=Math.round(vals.reduce((n,x)=>n+Math.min(100,x[1]/x[2]*100),0)/5*10);
  el("g-name").textContent=CAR_SPECS[selected].name;el("g-category").textContent=CAR_SPECS[selected].kind+" · "+s.drive;el("g-pr").innerHTML="PR "+pr+" <small>/ 1000</small>";
  el("g-stats").innerHTML=vals.map(([n,v,max])=>'<div class="g-stat"><span>'+n+'</span><i><b style="width:'+Math.min(100,v/max*100)+'%"></b></i><strong>'+v.toFixed(1)+'</strong></div>').join("");
  el("g-cash").textContent=data.cash.toLocaleString("fr-FR");window.dispatchEvent(new CustomEvent("garage:cash",{detail:{cash:data.cash}}));el("g-locked").hidden=owned();el("g-buy").hidden=owned();el("g-buy").textContent="ACHETER · "+(CAR_SPECS[selected].price||0).toLocaleString("fr-FR")+" CR";
  el("g-play").disabled=!owned();el("g-play").textContent=owned()?"JOUER / COURIR":"ACHETER · "+(CAR_SPECS[selected].price||0).toLocaleString("fr-FR")+" CR";view.showCar(selected,paint());
 }
 function renderContent(){
  const host=el("g-content");
  if(tab==="style"){
   host.innerHTML='<div class="g-style-row"><b style="font-size:9px">PEINTURE</b><div class="g-swatches">'+palette.map(c=>'<button data-color="'+c+'" style="background:'+c+'" aria-label="Couleur '+c+'"></button>').join("")+'</div><button class="g-mode" data-finish="metal">MÉTALLIQUE</button><button class="g-mode" data-finish="matte">MAT</button><button class="g-mode" data-finish="vivid">VIF</button><label style="font-size:9px">JANTES <input id="g-rim" type="color" value="'+paint().rimColor+'"></label><label style="font-size:9px">VITRES <input id="g-tint" type="color" value="'+paint().tint+'"></label></div>';
   host.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{data.colors[selected]=b.dataset.color;persistGarageData(data);applyPaint()});
   host.querySelectorAll("[data-finish]").forEach(b=>b.onclick=()=>{data.finishes[selected]=b.dataset.finish;persistGarageData(data);applyPaint()});
   el("g-rim").oninput=e=>{data.rimColors[selected]=e.target.value;persistGarageData(data);applyPaint()};el("g-tint").oninput=e=>{data.tints[selected]=e.target.value;persistGarageData(data);applyPaint()};
  }else if(tab==="upgrades"){
   host.innerHTML='<div class="g-upgrades">'+UPGRADE_KEYS.map(k=>{const lv=data.levels[selected]?.[k]||0,c=UPGRADE_COSTS[lv]||0;return '<button data-upgrade="'+k+'" '+(!owned()||lv>=5?'disabled':'')+''>'+icon(k,15)+' '+names[k]+'<small>NIV '+lv+'/5</small><small>'+(lv>=5?'MAX':c+' CR')+'</small><small>'+gains[k]+'</small></button>'}).join("")+'</div>';
   host.querySelectorAll("[data-upgrade]").forEach(b=>b.onclick=()=>{const r=purchaseUpgrade(selected,b.dataset.upgrade);if(!r.ok){say(r.reason==="cash"?"CRÉDITS INSUFFISANTS":"UPGRADE INDISPONIBLE");return}renderAll();onSelect(selected,getFinalCarStats(selected,data));say("AMÉLIORATION INSTALLÉE")});
  }else{
   host.innerHTML='<div class="g-modes">'+["street","drift","drag"].map(m=>'<button class="g-mode '+(mode===m?'active':'')+'" data-mode-pick="'+m+'">'+(m==="street"?icon("street",15)+" STREET · 3 TOURS":m==="drift"?icon("drift",15)+" DRIFT":icon("drag",15)+" DRAG")+'</button>').join("")+'</div><div style="font-size:9px;color:#c2ccd4;margin-top:6px">CIRCUIT ASSOCIÉ : '+({street:"SAHEL RALLY",drift:"DRIFT DOCK",drag:"BURKINA GP"}[mode])+'</div>';
   host.querySelectorAll("[data-mode-pick]").forEach(b=>b.onclick=()=>{mode=b.dataset.modePick;const track=mode==="drift"?"drift":mode==="drag"?"asphalt":"sahel";setGarageMode(mode,track);window.dispatchEvent(new CustomEvent("garage:mode",{detail:{mode:mode==="street"?"rally":mode,track}}));renderContent()});
  }
 }
 function applyPaint(){view.showCar(selected,paint());onColor(paint().color,paint().finish)}
 function renderAll(){renderStats();renderContent()}
 function move(delta){const ids=Object.keys(CAR_SPECS),i=ids.indexOf(selected);selected=ids[(i+delta+ids.length)%ids.length];if(owned()){setGarageSelection(selected);onSelect(selected,getFinalCarStats(selected,data))}renderAll();onPreview(selected,CAR_SPECS[selected])}
 function select(id){if(!data.owned.includes(id)){say("ACHÈTE D'ABORD CE VÉHICULE");return}selected=id;setGarageSelection(id);renderAll();onSelect(id,getFinalCarStats(id,data));onColor(paint().color,paint().finish)}
 function buy(){const r=purchaseCar(selected);if(!r.ok){say("CRÉDITS INSUFFISANTS · MANQUE "+r.missing+" CR");return}say("ACHAT CONFIRMÉ");renderAll();onSelect(selected,getFinalCarStats(selected,data));onColor(paint().color,paint().finish)}
 el("g-prev").onclick=()=>move(-1);el("g-next").onclick=()=>move(1);el("g-buy").onclick=buy;
 el("g-play").onclick=()=>{if(!owned()){buy();return}persistGarageData(data);window.dispatchEvent(new CustomEvent("garage:launch",{detail:{carId:selected,stats:getFinalCarStats(selected,data),paint:paint(),mode,track:data.selectedTrack}}))};
 root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;root.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));renderContent()});
 el("g-settings").onclick=()=>window.dispatchEvent(new CustomEvent("ui:open-settings"));el("g-close-settings").onclick=()=>el("g-settings-panel").hidden=true;
 el("g-sound").onclick=()=>{const on=el("g-sound").textContent.includes("ON");el("g-sound").textContent=on?"SON : OFF":"SON : ON";window.dispatchEvent(new CustomEvent("garage:sound",{detail:{enabled:!on}}))};
 el("g-quality").onclick=()=>{const high=el("g-quality").textContent.includes("HAUTE");el("g-quality").textContent=high?"QUALITÉ : BASSE":"QUALITÉ : HAUTE";window.dispatchEvent(new CustomEvent("garage:quality",{detail:{high:!high}}))};
 renderAll();view.enter();onSelect(selected,getFinalCarStats(selected,data));onColor(paint().color,paint().finish);
 function setModels(next){models=next||{};view.setModels(models);renderStats()}
 function render(dt){view.render(dt)}
 function resize(){view.resize()}
 function enterGarage(){root.style.display="";view.enter();renderAll()}
 function exitGarage(){view.exit();root.style.display="none";return {carId:selected,stats:getFinalCarStats(selected,data),paint:paint(),mode}}
 function setCar(id,notify=true){if(!CAR_SPECS[id]||!data.owned.includes(id))return;selected=id;setGarageSelection(id);renderAll();if(notify)onSelect(id,getFinalCarStats(id,data))}
 function setMode(next,track){mode=next==="rally"?"street":next;setGarageMode(mode,track);renderContent()}
 return {setModels,setCar,setMode,render,resize,enterGarage,exitGarage,getData:()=>data,getSelected:()=>selected,addCash(n){data.cash+=Math.max(0,Math.floor(n));persistGarageData(data);renderAll()},addRaceReward(position,modeName,score=0){const reward=addGarageRaceReward(position,modeName,score);renderAll();return reward},dispose(){view.dispose();root.remove();css.remove()}};
}
