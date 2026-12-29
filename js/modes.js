export const MODE_CONFIG={
  rally:{label:"STREET",laps:3,timeLimit:0},
  time:{label:"CHRONO",laps:1,timeLimit:0},
  free:{label:"LIBRE",laps:0,timeLimit:0},
  drift:{label:"DRIFT",laps:0,timeLimit:120},
  drag:{label:"DRAG",laps:0,timeLimit:0,distance:400}
};
export function createModeState(){return {driftScore:0,driftCombo:1,driftTime:0,dragDistance:0,shiftWindow:0,perfectShifts:0,launch:false,launchBonus:1,launchTimer:0,shiftHeld:false,finished:false}}
export function stepDrift(state,intensity,speed,dt){
  if(intensity>.08&&speed>8){state.driftTime+=dt;state.driftCombo=Math.min(5,state.driftCombo+dt*.16);state.driftScore+=Math.round(intensity*speed*dt*8*state.driftCombo)}
  else{state.driftCombo=Math.max(1,state.driftCombo-dt*2);state.driftTime=0}
  return state;
}
export function dragShift(state,rpm,pressed,dt){
  state.shiftWindow=Math.max(0,state.shiftWindow-dt);
  if(rpm>5200&&rpm<6500)state.shiftWindow=.22;
  const justPressed=pressed&&!state.shiftHeld;state.shiftHeld=pressed;
  if(!justPressed)return "";
  if(state.shiftWindow>0){state.perfectShifts++;state.shiftWindow=0;return "PERFECT SHIFT"}
  if(rpm>6800)return "MISSED";
  return "GOOD";
}
export function modeFinished(mode,state,progress,elapsed){
  if(mode==="drift")return elapsed>=120;
  if(mode==="drag")return state.dragDistance>=400;
  if(mode==="free")return false;
  return progress>=(MODE_CONFIG[mode]?.laps||3);
}
