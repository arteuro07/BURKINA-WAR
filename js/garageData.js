import { CAR_SPECS, UPGRADE_KEYS, UPGRADE_COSTS, GARAGE_KEY } from "./carSpecs.js";

export { CAR_SPECS, UPGRADE_KEYS, UPGRADE_COSTS };
const DEFAULT_STATE = { cash:5000, owned:["skyline","mustang"], selected:"skyline", selectedMode:"street", selectedTrack:"sahel", levels:{}, colors:{}, finishes:{}, rimColors:{}, tints:{}, accessories:{} };
let state = null;

function normalize(raw) {
  const s = { ...DEFAULT_STATE, ...(raw || {}) };
  s.owned = Array.isArray(s.ownedCars) ? s.ownedCars : Array.isArray(s.owned) ? s.owned : [...DEFAULT_STATE.owned];
  if (!s.owned.length) s.owned = ["skyline"];
  s.ownedCars = s.owned;
  s.selected = s.selectedCarId || s.selected || s.owned[0];
  if (!s.owned.includes(s.selected)) s.selected = s.owned[0];
  s.selectedCarId = s.selected;
  s.selectedMode = ["street","drift","drag"].includes(s.selectedMode) ? s.selectedMode : "street";
  for (const k of ["levels","colors","finishes","rimColors","tints","accessories"]) if (!s[k] || typeof s[k] !== "object") s[k] = {};
  for (const id of Object.keys(CAR_SPECS)) {
    s.levels[id] ||= {};
    for (const key of UPGRADE_KEYS) s.levels[id][key] = Math.max(0,Math.min(5,Number(s.levels[id][key])||0));
    s.colors[id] ||= "#d9a83f";
    s.finishes[id] ||= "metal";
    s.rimColors[id] ||= "#b8bdc4";
    s.tints[id] ||= "#263744";
  }
  return s;
}
export function loadGarageData() {
  if (state) return state;
  try { state = normalize(JSON.parse(localStorage.getItem(GARAGE_KEY) || "null")); }
  catch { state = normalize(null); }
  persistGarageData();
  return state;
}
export function persistGarageData(next = loadGarageData()) {
  state = normalize(next);
  try { localStorage.setItem(GARAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
export function getFinalCarStats(carId, saveState = loadGarageData()) {
  const base = CAR_SPECS[carId] || CAR_SPECS.skyline;
  const lv = saveState.levels?.[carId] || {};
  const engine = Math.max(0,Math.min(5,Number(lv.engine)||0));
  const turbo = Math.max(0,Math.min(5,Number(lv.turbo)||0));
  const tires = Math.max(0,Math.min(5,Number(lv.tires)||0));
  const gearbox = Math.max(0,Math.min(5,Number(lv.gearbox)||0));
  const nitro = Math.max(0,Math.min(5,Number(lv.nitro)||0));
  return {
    ...base,
    maxSpeed: base.maxSpeed * (1 + engine*.035 + gearbox*.012),
    acceleration: base.acceleration * (1 + turbo*.055 + gearbox*.018),
    grip: base.grip * (1 + tires*.065),
    nitroCapacity: base.nitroCapacity * (1 + nitro*.12),
    nitroPower: base.nitroPower * (1 + nitro*.045),
    offroadDrag: base.offroadDrag
  };
}
export function purchaseCar(carId) {
  const s=loadGarageData(), car=CAR_SPECS[carId];
  if (!car) return {ok:false,reason:"unknown"};
  if (s.owned.includes(carId)) return {ok:true,alreadyOwned:true};
  const price=Math.max(0,Number(car.price)||0);
  if (s.cash<price) return {ok:false,reason:"cash",missing:price-s.cash};
  s.cash-=price; s.owned.push(carId); s.ownedCars=s.owned; s.selected=carId; s.selectedCarId=carId;
  persistGarageData(s); return {ok:true,price};
}
export function purchaseUpgrade(carId, upgrade) {
  const s=loadGarageData();
  if (!UPGRADE_KEYS.includes(upgrade)) return {ok:false,reason:"invalid"};
  if (!s.owned.includes(carId)) return {ok:false,reason:"locked"};
  const levels=s.levels[carId] ||= {};
  const level=levels[upgrade]||0;
  if (level>=5) return {ok:false,reason:"max"};
  const cost=UPGRADE_COSTS[level];
  if (s.cash<cost) return {ok:false,reason:"cash",missing:cost-s.cash};
  const before=getFinalCarStats(carId,s);
  s.cash-=cost; levels[upgrade]=level+1;
  const after=getFinalCarStats(carId,s);
  persistGarageData(s);
  return {ok:true,cost,level:level+1,before,after};
}
export function setGarageSelection(carId) {
  const s=loadGarageData();
  if (!s.owned.includes(carId)) return false;
  s.selected=carId; s.selectedCarId=carId; persistGarageData(s); return true;
}
export function addRaceReward(position, mode, score=0) {
  const s=loadGarageData();
  const reward = mode==="drift" ? Math.min(1800,Math.max(100,Math.floor(score/80))) :
    mode==="drag" ? Math.max(250,Math.round(500+score*100)) :
    Math.max(250,1050-(Math.max(1,Number(position)||1)-1)*210);
  s.cash += reward; persistGarageData(s); return reward;
}
export function setGarageMode(mode, track) {
  const s=loadGarageData();
  if (!["street","drift","drag"].includes(mode)) return false;
  s.selectedMode=mode;
  s.selectedTrack=track || (mode==="drift"?"drift":mode==="drag"?"asphalt":"sahel");
  persistGarageData(s); return true;
}
