export function stepNitro(charge,dt,{requested=false,clean=false,drifting=false,overtake=false,capacity=100,power=1.42}={}){
  const active=!!requested&&charge>0.5;
  let next=charge;
  if(active)next-=dt*25;
  else if(clean)next+=dt*5.2;
  if(drifting)next+=dt*9;
  if(overtake)next+=dt*7;
  next=Math.max(0,Math.min(capacity,next));
  return {charge:next,active,power:active?power:1};
}
export function offroadMultiplier(spec,offRoad){return offRoad?Math.max(.12,1-(spec.offroadDrag??.8)*.58):1}
export function driftIntensity({speed,hand,steer,grip=2}){
  if(!hand||speed<7||Math.abs(steer)<.25)return 0;
  return Math.max(0,Math.min(1,(speed/28)*Math.abs(steer)*(2.5/Math.max(.5,grip))));
}
export function collisionImpulse(playerMass,otherMass,relativeSpeed){
  const total=Math.max(1,playerMass+otherMass);
  return Math.min(28,Math.max(0,relativeSpeed)*(otherMass/total)*.72);
}
