import { strict as assert } from "node:assert";
import { createVehiclePhysics } from "../js/physics.js";

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key)
};

function drive(physics, input, frames, ctx={}) {
  let snapshot;
  for (let i=0;i<frames;i++) snapshot=physics.step(input,1/60,ctx);
  return snapshot;
}

const straight=createVehiclePhysics("skyline");
const launch=drive(straight,{throttle:1},240);
assert.ok(launch.forwardSpeed>25,"Car should accelerate into a usable high-speed range");

const corner=createVehiclePhysics("skyline");
drive(corner,{throttle:1},240);
const yawBefore=corner.state.yaw;
const cornerState=drive(corner,{throttle:1,steer:1},60);
const yawDelta=Math.atan2(Math.sin(corner.state.yaw-yawBefore),Math.cos(corner.state.yaw-yawBefore));
assert.ok(Math.abs(yawDelta)>.65,"Full-speed steering should produce a meaningful cornering response");
assert.ok(cornerState.forwardSpeed>15,"Cornering must not erase all forward speed");

const drift=createVehiclePhysics("skyline");
drive(drift,{throttle:1},180);
const driftState=drive(drift,{throttle:1,steer:1,hand:true},24);
assert.equal(driftState.isDrifting,true,"Handbrake plus steering should initiate a drift promptly");
assert.ok(Math.abs(driftState.lateralSpeed)<driftState.speedKmh/3.6*.9,"Drift lateral speed must remain controllable");
const lateralBefore=Math.abs(driftState.lateralSpeed);
const recovery=drive(drift,{throttle:.7,steer:-1},90);
assert.ok(Math.abs(recovery.lateralSpeed)<lateralBefore+8,"Counter-steering should help recover the car");

const natural=createVehiclePhysics("skyline");
drive(natural,{throttle:1},240);
const naturalState=drive(natural,{throttle:1,steer:1},90);
assert.equal(naturalState.isDrifting,true,"A fast, committed steering input should allow a natural drift");

console.log("Arcade handling and drift regression tests passed");
