import {icon} from "./icons.js";
export function createRaceHUD({onPause=()=>{},onCamera=()=>{}}={}){
 const touch=document.getElementById("touch"),oldSpeed=document.getElementById("speed");
 if(oldSpeed)oldSpeed.style.display="none";
 touch.innerHTML='<div class="hud-steer"><button data-control="left" aria-label="Tourner à gauche">'+icon("left",38)+'</button><button data-control="right" aria-label="Tourner à droite">'+icon("right",38)+'</button></div><div class="pedals"><button class="brake" data-control="brake" aria-label="Freiner">'+icon("brake",34)+'</button><button class="hand" data-control="hand" aria-label="Frein à main">HB</button><button class="shift" data-control="shift" aria-label="Perfect shift">SHIFT</button><button class="gas" data-control="gas" aria-label="Accélérer">'+icon("gas",38)+'</button><button class="nitro" data-control="nitro" aria-label="Nitro">'+icon("nitro",34)+'</button></div>';
 const root=document.createElement("section");root.id="hud-race";root.innerHTML='<div class="hud-top"><div style="display:flex;gap:5px"><div class="hud-box"><span class="hud-label" id="hud-rank-label">POSITION</span><strong class="hud-value" id="hud-rank">1/4</strong></div><div class="hud-box" id="hud-lap-box"><span class="hud-label">TOUR</span><strong class="hud-value" id="hud-lap">1/3</strong></div><div class="hud-box"><span class="hud-label" id="hud-time-label">TEMPS</span><strong class="hud-value" id="hud-time">00:00</strong></div></div><div class="hud-actions"><button class="hud-icon-btn" id="hud-camera" aria-label="Changer caméra">'+icon("camera",20)+'<small>EXT</small></button><button class="hud-icon-btn" id="hud-pause" aria-label="Pause">'+icon("pause",20)+'</button></div></div><div class="hud-mode" id="hud-mode">STREET</div><div class="hud-combo" id="hud-combo" hidden></div><div class="hud-drag" id="hud-drag" hidden></div><div class="hud-nitro"><i id="hud-nitro-fill"></i></div><div class="hud-speed"><strong id="hud-speed">0</strong><small>KM/H</small><span class="hud-gear" id="hud-gear">1 · 900 RPM</span></div>';
 document.body.appendChild(root);
 const $=id=>document.getElementById(id);
 let mode="rally",input=null,cameraNames=["EXT","CAPOT","DYN"],cameraIndex=0,controlMode="buttons",sensitivity=1,stickPointer=null;
 $("hud-pause").addEventListener("click",onPause);
 $("hud-camera").addEventListener("click",()=>{cameraIndex=(cameraIndex+1)%3;$("hud-camera").querySelector("small").textContent=cameraNames[cameraIndex];onCamera(cameraIndex)});
 document.querySelectorAll("#touch [data-control]").forEach(b=>{b.addEventListener("pointerdown",()=>b.classList.add("is-pressed"));["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove("is-pressed")))});
 function setInput(value){input=value}
 function setMode(value){mode=value;const drag=mode==="drag",drift=mode==="drift";$("hud-mode").textContent=drag?"DRAG":drift?"DRIFT":mode==="free"?"CONDUITE LIBRE":mode==="time"?"CONTRE-LA-MONTRE":"STREET";$("hud-lap-box").hidden=drag||drift;$("hud-rank-label").textContent=drift?"SCORE":"POSITION";$("hud-time-label").textContent=drift?"TEMPS RESTANT":"TEMPS";$("hud-combo").hidden=!drift;$("hud-drag").hidden=!drag;const shift=document.querySelector('[data-control="shift"]');if(shift)shift.style.display=drag?"grid":"none"}
 function updateRaceHUD(data={}){
  const v=data||{};$("hud-speed").textContent=Math.max(0,Math.round(v.speedKmh||0));$("hud-gear").textContent=(v.gear||1)+" · "+Math.round(v.rpm||0)+" RPM";$("hud-rank").textContent=mode==="drift"?Math.round(v.driftScore||0):((v.rank||1)+"/"+(v.totalCars||4));$("hud-lap").textContent=(v.lap||1)+"/"+(v.totalLaps||3);$("hud-time").textContent=v.timeText||"00:00";$("hud-nitro-fill").style.width=Math.max(0,Math.min(100,Number(v.nitro)||0))+"%";$("hud-combo").textContent="COMBO ×"+(Number(v.driftCombo)||1).toFixed(1);$("hud-drag").textContent=v.dragTiming||"LAUNCH CONTROL";$("hud-drag").style.color=(v.dragTiming||"").includes("PERFECT")?"#22c55e":"#ffd166";
  $("hud-mode").textContent=v.modeLabel||$("hud-mode").textContent;
 }
 function setControlMode(next,level=1){
  controlMode=next;sensitivity=Math.max(.5,Math.min(2,Number(level)||1));touch.classList.toggle("joystick-mode",next==="joystick");
  if(next!=="joystick"){const pad=touch.querySelector(".virtual-stick");pad?.remove();touch.querySelector(".hud-steer")?.removeAttribute("hidden");return}
  let pad=touch.querySelector(".virtual-stick");if(!pad){pad=document.createElement("div");pad.className="virtual-stick";pad.innerHTML='<div class="stick-knob"></div>';touch.appendChild(pad);const knob=pad.querySelector(".stick-knob");const move=e=>{if(stickPointer!==e.pointerId||!input)return;const r=pad.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2),x=Math.max(-1,Math.min(1,dx)),y=Math.max(-1,Math.min(1,dy));knob.style.transform="translate("+x*25+"px,"+y*25+"px)";input.touch.left=x<-.18/sensitivity;input.touch.right=x>.18/sensitivity;input.touch.gas=y<-.18/sensitivity;input.touch.brake=y>.55/sensitivity};const end=e=>{if(stickPointer!==e.pointerId)return;stickPointer=null;knob.style.transform="";if(input){input.touch.left=input.touch.right=input.touch.gas=input.touch.brake=false}};pad.addEventListener("pointerdown",e=>{stickPointer=e.pointerId;pad.setPointerCapture(e.pointerId);move(e)});pad.addEventListener("pointermove",move);["pointerup","pointercancel","lostpointercapture"].forEach(ev=>pad.addEventListener(ev,end))}
  touch.querySelector(".hud-steer").hidden=true;
 }
 function setCamera(index){cameraIndex=index%3;$("hud-camera").querySelector("small").textContent=cameraNames[cameraIndex]}
 function show(value){root.style.display=value?"block":"none";touch.style.display=value?"flex":"none"}
 function destroy(){root.remove()}
 setMode("rally");show(false);
 return {updateRaceHUD,setMode,setInput,setControlMode,setCamera,show,destroy,root};
}
