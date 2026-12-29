const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createDriftNitroState(spec={}){return {nitro:Number(spec.nitroCapacity)||100,driftScore:0,driftCombo:1,isDrifting:false,driftAngle:0,comboHold:0,driftHold:0,lastOvertake:0,nitroActive:false,boostTime:0}}
export function stepDriftNitro(state,input={}){
 const dt=clamp(Number(input.dt)||1/60,0,.05),speed=Math.max(0,Number(input.speed)||0),steer=clamp(Number(input.steer)||0,-1,1),slip=Number(input.slipAngle)||0,slipAbs=Math.abs(slip),hand=!!input.hand,brake=!!input.brake;
 const steeringIntent=Math.abs(steer)>.08&&speed>7;
 const handbrakeEntry=hand&&steeringIntent;
 const brakeEntry=brake&&Math.abs(steer)>.16&&speed>10;
 const naturalEntry=speed>16&&Math.abs(steer)>.28&&slipAbs>.095;
 if(handbrakeEntry||brakeEntry)state.driftHold=.32;
 else state.driftHold=Math.max(0,(state.driftHold||0)-dt);
 const continuing=state.isDrifting&&(handbrakeEntry||brakeEntry||naturalEntry||slipAbs>.085||(state.driftHold>0&&slipAbs>.065));
 state.isDrifting=speed>8&&(handbrakeEntry||brakeEntry||naturalEntry||continuing);
 state.driftAngle=slipAbs*180/Math.PI;
 if(state.isDrifting){
  const intensity=clamp((slipAbs-.055)*2.8+Math.abs(steer)*.3,.12,1);
  state.driftCombo=Math.min(5,state.driftCombo+dt*.7);
  state.driftScore+=intensity*speed*dt*5.4*state.driftCombo;
  state.comboHold=1.05;
  state.nitro+=dt*(5+intensity*4.5);
 }else{
  state.comboHold=Math.max(0,state.comboHold-dt);
  if(state.comboHold===0)state.driftCombo=Math.max(1,state.driftCombo-dt*1.8);
 }
 if(speed>(Number(input.maxSpeed)||55)*.68&&!input.offroad)state.nitro+=dt*2.2;
 if(input.rank&&input.rank<input.previousRank&&state.lastOvertake<=0){state.nitro+=8;state.lastOvertake=.8}
 state.lastOvertake=Math.max(0,state.lastOvertake-dt);
 const capacity=Math.max(1,Number(input.capacity)||100);
 state.nitro=clamp(state.nitro,0,capacity);
 state.nitroActive=!!input.nitroRequested&&state.nitro>1;
 if(state.nitroActive){state.nitro=Math.max(0,state.nitro-dt*25);state.boostTime=.15}
 else state.boostTime=Math.max(0,state.boostTime-dt);
 return {nitroActive:state.nitroActive,nitro:state.nitro,driftIntensity:state.isDrifting?clamp((slipAbs-.055)*3,0,1):0,dragTiming:""};
}
