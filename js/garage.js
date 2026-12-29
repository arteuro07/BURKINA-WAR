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
 root.innerHTML='<header class="g-top"><div><b>'+icon("garage",16)+' EURO <i>RALLY</i> BURKINA</b><small>SALON AUTOMOBILE · COLLECTION</small></div><span id="g-pack-badge" class="g-pack-badge">PACKS · VÉRIFICATION</span><div class="g-cash">'+icon("cash",16)+' <span id="g-cash"></span> CR</div><button id="g-settings" class="g-small">'+icon("settings",16)+' PARAMÈTRES</button></header><aside class="g-left"><div class="g-kicker">VÉHICULE SÉLECTIONNÉ</div><h2 id="g-name"></h2><div id="g-category" class="g-category"></div><div id="g-locked" class="g-locked" hidden>'+icon("lock",14)+' VERROUILLÉE</div><div id="g-pr" class="g-pr"></div><div id="g-stats"></div><div class="g-arrows"><button id="g-prev">'+icon("prev",18)+'</button><button id="g-next">'+icon("next",18)+'</button><button id="g-buy" hidden>ACHETER</button></div></aside><section class="g-bottom"><nav class="g-tabs"><button data-tab="style" class="active">'+icon("paint",15)+' PEINTURE & STYLE</button><button data-tab="upgrades">'+icon("engine",15)+' UPGRADES</button><button data-tab="modes">'+icon("street",15)+' MODES</button></nav><div id="g-content"></div></section><button id="g-play" class="g-play">JOUER / COURIR</button><div id="g-message" class="g-message" aria-live="polite"></div><div id="g-settings-panel" class="g-settings" hidden><b>PARAMÈTRES</b><button id="g-sound">SON : ON</button><button id="g-quality">QUALITÉ : HAUTE</button><button id="g-close-settings">FERMER</button><button id="g-manage-packs">GESTION DES PACKS</button></div>';
 const css=document.createElement("style");
 css.textContent=`
 #garage-ui{position:fixed;z-index:12;inset:0;width:100%;height:100dvh;overflow:hidden;color:#fff;font-family:Arial,sans-serif;pointer-events:none;box-sizing:border-box}
 #garage-ui *{box-sizing:border-box}
 #garage-ui button,#ui-global-actions button{touch-action:manipulation}
 #garage-ui button{min-height:48px;pointer-events:auto}
 .g-top{position:absolute;z-index:2;top:calc(7px + env(safe-area-inset-top));left:calc(12px + env(safe-area-inset-left));right:calc(10px + env(safe-area-inset-right));max-width:calc(100vw - 22px - env(safe-area-inset-left) - env(safe-area-inset-right));min-width:0;padding:0;display:flex;align-items:center;gap:6px;overflow:hidden;background:none;pointer-events:none}.g-top>div{min-width:0;max-width:100%;overflow:hidden}
 .g-top b{display:block;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;letter-spacing:1.1px;text-shadow:0 2px 8px #000}.g-top i{color:#e8b94e;font-style:normal}.g-top small{display:block;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:7px;letter-spacing:1.3px;color:#d0d9e0;margin-top:2px}
 .g-cash,.g-small{display:none!important}
 .g-left{position:absolute;z-index:2;left:calc(10px + env(safe-area-inset-left));top:calc(58px + env(safe-area-inset-top));width:min(240px,26vw);max-width:260px;max-height:calc(100dvh - 170px - env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;padding:11px;border-radius:11px;background:linear-gradient(110deg,#0a1015ed,#101820c9);border:1px solid #ffffff24;pointer-events:auto;backdrop-filter:blur(8px)}
 .g-kicker{font-size:8px;letter-spacing:1.6px;color:#e8b94e}.g-left h2{font-size:19px;line-height:1.05;margin:6px 0 3px;overflow-wrap:anywhere}.g-category{font-size:9px;color:#b8c5cf}.g-locked{color:#ffb26a;font-size:9px;font-weight:900;margin-top:6px}
 .g-pr{font-size:20px;font-weight:900;color:#e8b94e;margin:7px 0}.g-pr small{font-size:9px;color:#aab5bf}
 .g-stat{display:grid;grid-template-columns:65px minmax(28px,1fr) 24px;gap:5px;align-items:center;margin:7px 0;font-size:8px}.g-stat i{height:5px;background:#ffffff20;border-radius:9px;overflow:hidden;min-width:0}.g-stat b{display:block;height:100%;background:linear-gradient(90deg,#28b8d8,#e8b94e)}.g-stat strong{text-align:right;font-size:8px}
 .g-arrows{display:flex;gap:5px;margin-top:8px}.g-arrows button{flex:1;min-width:0;min-height:32px!important;background:#24323d;color:#fff;border:1px solid #ffffff25;border-radius:6px;font-size:14px;padding:4px}.g-arrows #g-buy{flex:2;background:#e8b94e;color:#16130a;font-size:9px;font-weight:900}
 .g-bottom{position:absolute;z-index:3;left:270px;right:205px;bottom:calc(9px + env(safe-area-inset-bottom));max-width:none;min-width:0;padding:7px;border-radius:11px;background:#0a1119ed;border:1px solid #ffffff24;pointer-events:auto;backdrop-filter:blur(9px)}
 .g-tabs{display:flex;gap:5px;min-width:0;overflow-x:auto;white-space:nowrap;scrollbar-width:thin}
 .g-tabs button{flex:1 0 auto;min-width:0;min-height:34px!important;background:#1d2933;color:#bdc9d3;border:1px solid #ffffff16;border-radius:6px;font-size:9px;padding:5px 8px;white-space:nowrap}
 .g-tabs button.active{background:#e8b94e;color:#15130d}
 #g-content{padding-top:6px;max-height:105px;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
 .g-style-grid{display:grid;gap:5px;min-width:0}.g-style-line{display:flex;align-items:center;gap:7px;min-width:0;max-width:100%;overflow:hidden}.g-style-line> b,.g-style-line>label{flex:0 0 64px;width:64px;font-size:8px;letter-spacing:.4px;color:#dce4eb}.g-swatches,.g-finishes{display:flex;align-items:center;gap:5px;min-width:0;max-width:100%;overflow-x:auto;white-space:nowrap;scrollbar-width:none}.g-swatches button{flex:0 0 24px;width:24px;height:24px;min-height:24px!important;border-radius:50%;border:2px solid #ffffff66;padding:0}.g-style-line .g-mode{flex:0 0 auto;min-height:25px!important;background:#1d2933;color:#fff;border:1px solid #ffffff25;border-radius:5px;padding:4px 7px;font-size:8px;white-space:nowrap}
 .g-style-line input[type=color]{width:36px;height:25px;min-height:25px;padding:1px;border:1px solid #ffffff45;border-radius:5px;background:#1d2933}
 .g-upgrades{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;min-width:0}.g-upgrades button{min-width:0;min-height:54px!important;padding:4px 2px;background:#1d2933;color:#fff;border:1px solid #ffffff25;border-radius:6px;font-size:8px;overflow:hidden}.g-upgrades small{display:block;color:#e8b94e;font-size:7px;margin-top:2px;white-space:normal}
 .g-modes{display:flex;gap:6px;min-width:0;overflow-x:auto}.g-mode{flex:0 0 auto;min-height:30px!important;background:#1d2933;color:#fff;border:1px solid #ffffff25;border-radius:6px;padding:5px 8px;font-size:8px;white-space:nowrap}.g-mode.active{background:#e8b94e;color:#17130a}
 .g-play{position:absolute;z-index:5;right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));width:180px;min-height:52px!important;padding:8px 12px;background:linear-gradient(120deg,#f2cb67,#d99a2e);color:#15130d;font-size:12px;font-weight:1000;border-radius:9px;box-shadow:0 8px 25px #0009;pointer-events:auto;white-space:nowrap}
 .g-play:disabled{opacity:.55}.g-message{position:absolute;z-index:6;right:calc(12px + env(safe-area-inset-right));bottom:calc(70px + env(safe-area-inset-bottom));max-width:180px;color:#ffd36b;font-size:10px;text-align:right;text-shadow:0 2px 6px #000;pointer-events:none}
 .g-settings{position:absolute;z-index:8;right:14px;top:58px;padding:12px;background:#0a1119f5;border:1px solid #ffffff30;border-radius:9px;display:grid;gap:8px;pointer-events:auto}.g-settings[hidden]{display:none}.g-settings button{background:#26333d;color:white;border-radius:6px;padding:8px}
 .g-top>div:first-child{flex:0 1 190px;width:190px;max-width:190px;min-width:0}
 .g-pack-badge{position:absolute;left:0;top:34px;padding:3px 5px;border:1px solid #75d9a255;border-radius:5px;color:#75d9a2;background:#07130fbd;font-size:6px;font-weight:900;letter-spacing:.08em;white-space:nowrap}.g-pack-badge[hidden]{display:none}.g-top{overflow:visible}.g-top>div:first-child b,.g-top>div:first-child small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ui-global-actions{left:205px!important;right:8px!important;max-width:calc(100vw - 213px)!important;min-width:0;display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;gap:5px}#ui-global-actions button{flex:0 0 auto;white-space:nowrap}
 @media (orientation:landscape) and (max-height:520px){
  .g-top{top:calc(5px + env(safe-area-inset-top));left:calc(9px + env(safe-area-inset-left))}.g-top>div:first-child{max-width:185px;width:185px}#ui-global-actions{left:200px!important;max-width:calc(100vw - 208px)!important}
  .g-top b{font-size:14px}.g-top small{font-size:6px}
  .g-left{top:calc(48px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));width:218px;max-height:calc(100dvh - 145px - env(safe-area-inset-bottom));padding:8px}
  .g-left h2{font-size:16px;margin:4px 0 2px}.g-pr{font-size:17px;margin:5px 0}.g-stat{grid-template-columns:58px minmax(25px,1fr) 22px;margin:5px 0;font-size:7px}.g-arrows{margin-top:5px}
  .g-bottom{left:236px;right:190px;bottom:calc(7px + env(safe-area-inset-bottom));padding:6px}
  .g-tabs button{min-height:30px!important;font-size:8px;padding:4px 6px}
  #g-content{max-height:92px;padding-top:5px}.g-style-grid{gap:3px}.g-style-line{gap:5px}.g-style-line> b,.g-style-line>label{flex-basis:55px;width:55px;font-size:7px}.g-swatches button{flex-basis:21px;width:21px;height:21px;min-height:21px!important}.g-style-line .g-mode{min-height:22px!important;padding:3px 5px;font-size:7px}.g-style-line input[type=color]{height:22px;min-height:22px;width:32px}
  .g-play{right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));width:170px;min-height:44px!important;font-size:10px}
  .g-message{right:calc(10px + env(safe-area-inset-right));bottom:calc(57px + env(safe-area-inset-bottom));font-size:9px}
  #ui-global-actions{top:calc(6px + env(safe-area-inset-top))!important;bottom:auto!important;right:calc(8px + env(safe-area-inset-right));left:210px;width:auto;max-width:calc(100vw - 220px - env(safe-area-inset-right));display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;white-space:nowrap;gap:8px;flex-shrink:0;scrollbar-width:none}
  #ui-global-actions button{flex:0 0 auto;min-height:32px;padding:6px 10px;font-size:12px;white-space:nowrap;gap:5px;border-radius:7px}
  #ui-global-actions button span{display:inline!important;font-size:10px;white-space:nowrap}
  #ui-global-actions button svg{width:14px;height:14px}
 }
 @media(max-width:650px) and (orientation:portrait){
  .g-top{top:calc(6px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left))}.g-top>div:first-child{width:135px;max-width:135px}#ui-global-actions{left:150px!important;max-width:calc(100vw - 156px)!important}
  .g-left{top:calc(48px + env(safe-area-inset-top));left:8px;width:min(155px,42vw);max-height:34dvh;padding:8px}
  .g-left h2{font-size:14px}.g-stat{grid-template-columns:52px minmax(20px,1fr) 20px;margin:5px 0}
  .g-bottom{left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));padding:6px}
  #g-content{max-height:100px}.g-play{right:10px;bottom:calc(145px + env(safe-area-inset-bottom));width:145px;min-height:44px!important;font-size:10px}
  #ui-global-actions{top:calc(6px + env(safe-area-inset-top))!important;bottom:auto!important;left:150px;right:6px;max-width:calc(100vw - 156px);overflow-x:auto;flex-wrap:nowrap;white-space:nowrap;gap:5px}
  #ui-global-actions button{flex:0 0 auto;min-height:30px;padding:5px 7px;font-size:10px}
  #ui-global-actions button span{display:inline!important;font-size:8px}
 }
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
   host.innerHTML='<div class="g-style-grid"><div class="g-style-line"><b>PEINTURE</b><div class="g-swatches">'+palette.map(c=>'<button data-color="'+c+'" style="background:'+c+'" aria-label="Couleur '+c+'"></button>').join("")+'</div></div><div class="g-style-line"><b>FINITION</b><div class="g-finishes"><button class="g-mode" data-finish="metal">MÉTALLIQUE</button><button class="g-mode" data-finish="matte">MAT</button><button class="g-mode" data-finish="vivid">VIF</button></div></div><div class="g-style-line"><label for="g-rim">JANTES</label><input id="g-rim" type="color" value="'+paint().rimColor+'"></div><div class="g-style-line"><label for="g-tint">VITRES</label><input id="g-tint" type="color" value="'+paint().tint+'"></div></div>';
   host.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{data.colors[selected]=b.dataset.color;persistGarageData(data);applyPaint()});
   host.querySelectorAll("[data-finish]").forEach(b=>b.onclick=()=>{data.finishes[selected]=b.dataset.finish;persistGarageData(data);applyPaint()});
   el("g-rim").oninput=e=>{data.rimColors[selected]=e.target.value;persistGarageData(data);applyPaint()};el("g-tint").oninput=e=>{data.tints[selected]=e.target.value;persistGarageData(data);applyPaint()};
  }else if(tab==="upgrades"){
   host.innerHTML='<div class="g-upgrades">'+UPGRADE_KEYS.map(k=>{const lv=data.levels[selected]?.[k]||0,c=UPGRADE_COSTS[lv]||0;return '<button data-upgrade="'+k+'" '+(!owned()||lv>=5?'disabled':'')+'>'+icon(k,15)+' '+names[k]+'<small>NIV '+lv+'/5</small><small>'+(lv>=5?'MAX':c+' CR')+'</small><small>'+gains[k]+'</small></button>'}).join("")+'</div>';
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
 el("g-manage-packs").onclick=()=>window.dispatchEvent(new CustomEvent("asset-packs:open"));
 window.addEventListener("asset-packs:status",event=>{const badge=el("g-pack-badge");if(badge&&event.detail?.packId==="core"&&event.detail.installed)badge.textContent="ESSENTIEL · INSTALLÉ";});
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
