import {icon} from "./icons.js";
export function createModals({UI,tracks={},getTrackSelection=()=>({track:"sahel",mode:"rally"}),getCash=()=>0,onQuality=()=>{},onSound=()=>{},onControlMode=()=>{},onTrack=()=>{},onReset=()=>{},onResume=()=>{},onRestart=()=>{},onGarage=()=>{},onNext=()=>{},onReplay=()=>{},onCareer=()=>{}}){
const nav=document.createElement("nav");nav.id="ui-global-actions";nav.innerHTML='<button data-global="settings">'+icon("settings",18)+'<span>PARAMÈTRES</span></button><button data-global="tracks">'+icon("street",18)+'<span>CIRCUITS</span></button><button data-global="cash">'+icon("cash",18)+'<span>CASH · <b id="ui-cash-balance">0</b></span></button><button data-global="career">'+icon("trophy",18)+'<span>CARRIÈRE</span></button>';document.body.appendChild(nav);
 nav.querySelector('[data-global="settings"]').onclick=()=>open("SETTINGS",{});
 nav.querySelector('[data-global="tracks"]').onclick=()=>open("TRACK_SELECT",getTrackSelection());
 nav.querySelector('[data-global="cash"]').onclick=()=>open("SHOP_CASH",{});\n nav.querySelector('[data-global="career"]').onclick=onCareer;
 const toast=document.createElement("div");toast.id="ui-toast";toast.setAttribute("aria-live","polite");document.body.appendChild(toast);
 const overlay=document.createElement("div");overlay.id="ui-modal-layer";overlay.className="ui-modal-layer";overlay.hidden=true;document.body.appendChild(overlay);
 const settings=()=>{const saved=JSON.parse(localStorage.getItem("euro-ui-settings")||"{}");return {engine:saved.engine??70,effects:saved.effects??70,music:saved.music??45,quality:saved.quality||"high",controls:saved.controls||"buttons",sensitivity:saved.sensitivity??1,sound:saved.sound!==false}};
 let prefs=settings(),current=null;
 const persist=()=>localStorage.setItem("euro-ui-settings",JSON.stringify(prefs));
 const refreshCash=()=>{const el=document.getElementById("ui-cash-balance");if(el)el.textContent=Math.max(0,Number(getCash())||0).toLocaleString("fr-FR")};
 window.addEventListener("garage:cash",refreshCash);
 const close=()=>{UI.closeModal();};
 function button(label,action,cls=""){return '<button class="ui-btn '+cls+'" data-action="'+action+'">'+label+'</button>'}
 function open(name,payload={}){
  current={name,payload};UI.openModal(name,payload);render();
 }
 function render(){
  refreshCash();
  if(!current){overlay.hidden=true;overlay.innerHTML="";return}
  overlay.hidden=false;const {name,payload}=current;let body="",title="";
  if(name==="PAUSE"){title="COURSE EN PAUSE";body='<p>La simulation est suspendue.</p><div class="ui-modal-actions">'+button("REPRENDRE","resume","ui-primary")+button("RECOMMENCER","restart")+button("PARAMÈTRES","settings")+button("RETOUR AU GARAGE","confirm-garage","ui-danger")+'</div>'}
  else if(name==="SETTINGS"){title="PARAMÈTRES";body='<div class="ui-slider-list">'+["engine","effects","music"].map((k)=>'<label>'+({engine:"Volume moteur",effects:"Volume effets",music:"Musique"}[k])+' <b id="val-'+k+'">'+prefs[k]+'%</b><input type="range" min="0" max="100" value="'+prefs[k]+'" data-volume="'+k+'"></label>').join("")+'</div><h3>QUALITÉ GRAPHIQUE</h3><div class="ui-choice-row">'+["low","medium","high"].map(k=>'<button data-quality="'+k+'" class="'+(prefs.quality===k?"active":"")+'">'+({low:"BASSE",medium:"MOYENNE",high:"HAUTE"}[k])+'</button>').join("")+'</div><h3>COMMANDES TACTILES</h3><div class="ui-choice-row"><button data-controls="buttons" class="'+(prefs.controls==="buttons"?"active":"")+'">BOUTONS</button><button data-controls="joystick" class="'+(prefs.controls==="joystick"?"active":"")+'">JOYSTICK</button></div><label>Sensibilité <b id="val-sens">'+prefs.sensitivity.toFixed(1)+'×</b><input type="range" min=".5" max="2" step=".1" value="'+prefs.sensitivity+'" id="ui-sensitivity"></label><div class="ui-modal-actions">'+button(icon(prefs.sound?"soundOn":"soundOff",18)+" SON : "+(prefs.sound?"ON":"OFF"),"toggle-sound")+button("RÉINITIALISER LA SAUVEGARDE","ask-reset","ui-danger")+button("FERMER","close")+'</div>'}
  else if(name==="TRACK_SELECT"){title="CIRCUITS & MODES";let records={};try{records=JSON.parse(localStorage.getItem("euroRallyRecords_v1")||"{}")||{}}catch{};body='<div class="ui-track-grid">'+Object.entries(tracks).map(([id,t])=>{const rec=records[id+":"+(payload.mode||"rally")];const label=Number.isFinite(rec)?(payload.mode==="drift"?Math.round(rec)+" PTS":rec.toFixed(2)+" S"):(t.record||"—");return '<button class="ui-track-card '+(payload.track===id?"active":"")+'" data-track-choice="'+id+'"><b>'+t.label+'</b><small>'+t.surface+' · '+t.difficulty+'</small><small>RECORD : '+label+'</small><strong>+'+(t.reward||500)+' CR</strong></button>'}).join("")+'</div><div class="ui-choice-row">'+["rally","drift","drag"].map(m=>'<button data-mode-choice="'+m+'" class="'+((payload.mode||"rally")===m?"active":"")+'">'+m.toUpperCase()+'</button>').join("")+'</div>'+button("VALIDER LE CIRCUIT","apply-track","ui-primary")+' '+button("FERMER","close")}
  else if(name==="SHOP_CASH"){title="CRÉDITS CASH";body='<p>Les crédits se gagnent en terminant les courses et les défis.</p>'+button("FERMER","close")}
  else if(name==="CONFIRM_DIALOG"){title=payload.title||"CONFIRMATION";body='<p>'+String(payload.message||"Confirmer cette action ?")+'</p><div class="ui-modal-actions">'+button("ANNULER","close")+button("CONFIRMER",payload.action||"confirm","ui-danger")+'</div>'}
  else if(name==="FINISH"){title="RÉSULTATS DE COURSE";const rows=payload.rows||[{rank:payload.position||1,name:"EURO RALLY",time:payload.time||"—"}];body='<div class="ui-result-hero">'+icon("trophy",20)+(payload.success===false?'<span class="ui-record">DÉFI NON VALIDÉ</span>':payload.stars?'<span class="ui-record">'+('★'.repeat(payload.stars))+'</span>':'')+(payload.record?'<span class="ui-record">'+icon("record",18)+' RECORD</span>':"")+'<strong>+'+Math.max(0,payload.reward||0).toLocaleString("fr-FR")+' CR</strong><small>RÉCOMPENSE</small></div><table class="ui-results"><tbody>'+rows.map(r=>'<tr><td>'+r.rank+'</td><td>'+r.name+'</td><td>'+r.time+'</td></tr>').join("")+'</tbody></table><div class="ui-modal-actions">'+button("COURSE SUIVANTE","next","ui-primary")+button("REJOUER","replay")+button("GARAGE","garage")+'</div>'}
  overlay.innerHTML='<div class="ui-modal-backdrop" data-backdrop><section class="ui-modal-card" role="dialog" aria-modal="true" aria-label="'+title+'"><header><div><small>EURO RALLY BURKINA</small><h2>'+title+'</h2></div><button class="ui-close" data-action="'+(name==="FINISH"?"garage":"close")+'" aria-label="Fermer">'+icon("close",20)+'</button></header><div class="ui-modal-body">'+body+'</div></section></div>';
  overlay.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));
  overlay.querySelector("[data-backdrop]")?.addEventListener("click",e=>{if(e.target===e.currentTarget&&current.name!=="FINISH")action(current.name==="PAUSE"?"resume":"close")});
  overlay.querySelectorAll("[data-volume]").forEach(input=>input.addEventListener("input",()=>{prefs[input.dataset.volume]=Number(input.value);overlay.querySelector("#val-"+input.dataset.volume).textContent=input.value+"%";persist();onSound(prefs)}));
  overlay.querySelectorAll("[data-quality]").forEach(b=>b.onclick=()=>{prefs.quality=b.dataset.quality;persist();onQuality(prefs.quality);render()});
  overlay.querySelectorAll("[data-controls]").forEach(b=>b.onclick=()=>{prefs.controls=b.dataset.controls;persist();onControlMode(prefs.controls,prefs.sensitivity);render()});
  const sens=overlay.querySelector("#ui-sensitivity");if(sens)sens.oninput=()=>{prefs.sensitivity=Number(sens.value);overlay.querySelector("#val-sens").textContent=prefs.sensitivity.toFixed(1)+"×";persist();onControlMode(prefs.controls,prefs.sensitivity)};
  overlay.querySelectorAll("[data-track-choice]").forEach(b=>b.onclick=()=>{payload.track=b.dataset.trackChoice;render()});
  overlay.querySelectorAll("[data-mode-choice]").forEach(b=>b.onclick=()=>{payload.mode=b.dataset.modeChoice;render()});
 }
 function action(name){
  if(name==="close"){if(current?.name==="PAUSE"){action("resume");return}current=null;UI.closeModal();render();return}
  if(name==="toggle-sound"){prefs.sound=!prefs.sound;persist();onSound(prefs);render();return}
  if(name==="resume"){current=null;UI.closeAllModals();onResume();render();return}
  if(name==="restart"){current=null;UI.closeAllModals();onRestart();render();return}
  if(name==="settings"){open("SETTINGS",{});return}
  if(name==="confirm-garage"){open("CONFIRM_DIALOG",{title:"QUITTER LA COURSE ?",message:"La course en cours sera abandonnée. Retourner au garage ?",action:"garage-confirm"});return}
  if(name==="garage-confirm"){current=null;UI.closeAllModals();onGarage();render();return}
  if(name==="ask-reset"){open("CONFIRM_DIALOG",{title:"EFFACER LA SAUVEGARDE ?",message:"Le Cash, les voitures achetées et les améliorations seront réinitialisés.",action:"reset-confirm"});return}
  if(name==="reset-confirm"){current=null;UI.closeAllModals();onReset();render();return}
  if(name==="apply-track"){onTrack(payload.track,payload.mode);current=null;UI.closeAllModals();render();return}
  if(name==="next"){current=null;UI.closeAllModals();onNext();render();return}
  if(name==="replay"){current=null;UI.closeAllModals();onReplay();render();return}
  if(name==="garage"){current=null;UI.closeAllModals();onGarage();render();return}
  if(name==="confirm"){current=null;UI.closeAllModals();render()}
 }
 UI.setModalRenderer(entry=>{if(!entry){current=null;render()}else{current=entry;render()}});
 return {open,close,showFinish(results){open("FINISH",results||{})},showPause(){open("PAUSE",{})},showSettings(){open("SETTINGS",{})},showTrackSelect(payload){open("TRACK_SELECT",payload||{})},toast(message,type="info"){const el=document.getElementById("ui-toast");if(!el)return;el.textContent=message;el.dataset.type=type;el.classList.add("visible");clearTimeout(el._timer);el._timer=setTimeout(()=>el.classList.remove("visible"),2100)},getSettings:()=>({...prefs}),refreshCash,destroy(){overlay.remove();nav.remove();toast.remove();window.removeEventListener("garage:cash",refreshCash)}};
}
