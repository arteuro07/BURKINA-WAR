export function createControls({onPause=()=>{}}={}){
  const keys=Object.create(null),touch={left:false,right:false,gas:false,brake:false,hand:false,nitro:false,shift:false};
  const pointers=new Map();
  const clear=()=>{for(const k of Object.keys(keys))keys[k]=false;for(const k of Object.keys(touch))touch[k]=false;pointers.clear();document.querySelectorAll("[data-control]").forEach(b=>b.classList.remove("pressed","is-pressed"))};
  const orientationReset=()=>clear(),visibilityReset=()=>{if(document.hidden)clear()};
  const keydown=e=>{const k=e.key.toLowerCase();if(k==="p"&&!e.repeat){e.preventDefault();onPause();return}keys[k]=true;if([" ","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(k))e.preventDefault()};
  const keyup=e=>{keys[e.key.toLowerCase()]=false};
  window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);
  window.addEventListener("blur",clear);window.addEventListener("pagehide",clear);
  document.addEventListener("visibilitychange",visibilityReset);
  window.addEventListener("orientationchange",orientationReset);
  screen.orientation?.addEventListener?.("change",orientationReset);
  document.addEventListener("contextmenu",e=>e.preventDefault());
  document.querySelectorAll("[data-control]").forEach(button=>{
    const action=button.dataset.control;
    const down=e=>{e.preventDefault();pointers.set(e.pointerId,action);touch[action]=true;button.classList.add("pressed");try{button.setPointerCapture(e.pointerId)}catch{}};
    const up=e=>{e.preventDefault();const held=pointers.get(e.pointerId);if(held){pointers.delete(e.pointerId);touch[held]=[...pointers.values()].includes(held)}if(![...pointers.values()].includes(action))button.classList.remove("pressed")};
    button.addEventListener("pointerdown",down,{passive:false});
    button.addEventListener("pointerup",up,{passive:false});
    button.addEventListener("pointercancel",up,{passive:false});
    button.addEventListener("lostpointercapture",up,{passive:false});
  });
  return {keys,touch,clear,destroy(){clear();window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);window.removeEventListener("blur",clear);window.removeEventListener("pagehide",clear);document.removeEventListener("visibilitychange",visibilityReset);window.removeEventListener("orientationchange",orientationReset);screen.orientation?.removeEventListener?.("change",orientationReset)}};
}
