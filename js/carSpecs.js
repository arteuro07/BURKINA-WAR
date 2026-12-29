export const CAR_SPECS = {
  skyline:{name:"Skyline V38",kind:"Sport",model:"skyline",maxSpeed:52,acceleration:31,braking:43,grip:2.65,steering:19,mass:1480,offroadDrag:.72,nitroCapacity:100,nitroPower:1.42,drive:"AWD"},
  mustang:{name:"Fastback 1968",kind:"Muscle",model:"mustang",maxSpeed:47,acceleration:27,braking:36,grip:1.85,steering:14.5,mass:1680,offroadDrag:1.08,nitroCapacity:100,nitroPower:1.5,drive:"RWD"},
  rally:{name:"Sahel Rally X",kind:"Rally",model:"procedural",maxSpeed:48,acceleration:29,braking:39,grip:2.35,steering:17,mass:1390,offroadDrag:.38,nitroCapacity:115,nitroPower:1.35,drive:"AWD"},
  gt:{name:"Desert GT",kind:"Grand Tourer",model:"procedural",maxSpeed:55,acceleration:28,braking:40,grip:2.15,steering:16,mass:1540,offroadDrag:.92,nitroCapacity:95,nitroPower:1.58,drive:"RWD"}
};
export const UPGRADE_KEYS=["engine","turbo","tires","gearbox","nitro"];
export const UPGRADE_LABELS={engine:"Moteur",turbo:"Turbo",tires:"Pneus",gearbox:"Boîte",nitro:"Nitro"};
export const UPGRADE_COSTS=[450,750,1150,1650,2250];
export const CAR_UNLOCK_COSTS={rally:2200,gt:3200};
export const GARAGE_KEY="euroRallyGarage_v1";
let cachedGarage=null;
export function loadGarage(){
  if(cachedGarage)return cachedGarage;
  const base={cash:1800,owned:["skyline","mustang"],selected:"skyline",levels:{},colors:{},finishes:{},accessories:{}};
  try{
    const saved=JSON.parse(localStorage.getItem(GARAGE_KEY)||"null");
    if(!saved||typeof saved!=="object"){cachedGarage=base;return cachedGarage}
    cachedGarage={...base,...saved,owned:Array.isArray(saved.owned)?saved.owned:base.owned,levels:saved.levels&&typeof saved.levels==="object"?saved.levels:{},colors:saved.colors&&typeof saved.colors==="object"?saved.colors:{},finishes:saved.finishes&&typeof saved.finishes==="object"?saved.finishes:{},accessories:saved.accessories&&typeof saved.accessories==="object"?saved.accessories:{}};return cachedGarage;
  }catch{cachedGarage=base;return cachedGarage}
}
export function saveGarage(data){cachedGarage=data;try{localStorage.setItem(GARAGE_KEY,JSON.stringify(data));return true}catch{return false}}
export function getCarSpec(key,data=loadGarage()){
  const base=CAR_SPECS[key]||CAR_SPECS.skyline, lv=data.levels?.[key]||{};
  const out={...base};
  out.maxSpeed*=1+(lv.engine||0)*.035+(lv.gearbox||0)*.012;
  out.acceleration*=1+(lv.turbo||0)*.055+(lv.gearbox||0)*.018;
  out.grip*=1+(lv.tires||0)*.065;
  out.nitroCapacity*=1+(lv.nitro||0)*.12;
  out.nitroPower*=1+(lv.nitro||0)*.045;
  return out;
}
export function buyUpgrade(data,key,upgrade){
  if(!UPGRADE_KEYS.includes(upgrade))return {ok:false,reason:"invalid"};
  const levels=data.levels[key]||(data.levels[key]={});
  const level=Math.max(0,Math.min(5,levels[upgrade]||0));
  if(level>=5)return {ok:false,reason:"max"};
  const cost=UPGRADE_COSTS[level];
  if(data.cash<cost)return {ok:false,reason:"cash"};
  data.cash-=cost;levels[upgrade]=level+1;saveGarage(data);
  return {ok:true,cost,level:level+1};
}
export function raceReward(position,mode,score=0){
  const base=mode==="drift"?Math.min(1800,Math.floor(score/80)):mode==="drag"?Math.max(250,Math.round(500+score*100)):Math.max(250,1050-(position-1)*210);
  return Math.max(100,base);
}
