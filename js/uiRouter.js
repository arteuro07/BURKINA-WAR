export function createUIRouter({onState=()=>{}}={}){
 let state="BOOT",payload={},modalStack=[],actions=new Map(),modalRenderer=null;
 const valid=new Set(["BOOT","GARAGE","COUNTDOWN","RACE","PAUSE","FINISH"]);
 function emit(name,data){for(const fn of actions.get(name)||[])try{fn(data)}catch(e){console.error("UI action",name,e)}}
 function setState(next,data={}){
  if(!valid.has(next))throw new Error("État UI inconnu: "+next);
  state=next;payload=data||{};document.body.dataset.uiState=state.toLowerCase();
  if(next==="PAUSE")openModal("PAUSE",payload);
  else if(next==="FINISH")openModal("FINISH",payload);
  else if(next==="RACE"||next==="COUNTDOWN"||next==="GARAGE"||next==="BOOT")closeAllModals();
  onState(state,payload);window.dispatchEvent(new CustomEvent("ui:state",{detail:{state,payload}}));return state;
 }
 function openModal(name,data={}){const entry={name,payload:data};modalStack.push(entry);modalRenderer?.(entry,modalStack.length);window.dispatchEvent(new CustomEvent("ui:modal",{detail:entry}));return entry}
 function closeModal(){if(!modalStack.length)return null;const entry=modalStack.pop();modalRenderer?.(modalStack.at(-1)||null,modalStack.length);window.dispatchEvent(new CustomEvent("ui:modal-close",{detail:entry}));return entry}
 function closeAllModals(){while(modalStack.length)modalStack.pop();modalRenderer?.(null,0)}
 function onAction(name,callback){if(typeof callback!=="function")return()=>{};const set=actions.get(name)||new Set();set.add(callback);actions.set(name,set);return()=>set.delete(callback)}
 function back(){if(modalStack.length){const top=modalStack.at(-1);if(top.name==="CONFIRM_DIALOG")closeModal();else if(top.name==="SETTINGS"||top.name==="TRACK_SELECT"||top.name==="SHOP_CASH")closeModal();else if(top.name==="PAUSE")emit("resume");else if(top.name==="FINISH")return;return true}if(state==="RACE"||state==="COUNTDOWN"){emit("pause");return true}return false}
 const keydown=e=>{if(e.key==="Escape"||e.key==="Backspace"){if(back())e.preventDefault()}};
 const pop=()=>{back();history.pushState({ui:true},"","#game")};
 window.addEventListener("keydown",keydown);history.pushState({ui:true},"","#game");window.addEventListener("popstate",pop);
 return {setState,getState:()=>state,getPayload:()=>payload,onAction,emit,openModal,closeModal,closeAllModals,getModals:()=>modalStack.slice(),setModalRenderer(fn){modalRenderer=fn},back,destroy(){window.removeEventListener("keydown",keydown);window.removeEventListener("popstate",pop)}};
}
