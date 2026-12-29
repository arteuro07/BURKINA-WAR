export const CAR_SPECS = {
  skyline:{name:"Skyline V38",kind:"Sport",model:"glb",asset:"nissan-skyline-v38.glb",maxSpeed:52,acceleration:31,braking:43,grip:2.65,steering:19,mass:1480,offroadDrag:.72,nitroCapacity:100,nitroPower:1.42,drive:"AWD"},
  mustang:{name:"Fastback 1968",kind:"Muscle",model:"glb",asset:"mustang-fastback-1968.glb",maxSpeed:47,acceleration:27,braking:36,grip:1.85,steering:14.5,mass:1680,offroadDrag:1.08,nitroCapacity:100,nitroPower:1.5,drive:"RWD"},
  rally:{name:"Sahel Rally X",kind:"Rally",model:"procedural",maxSpeed:48,acceleration:29,braking:39,grip:2.35,steering:17,mass:1390,offroadDrag:.38,nitroCapacity:115,nitroPower:1.35,drive:"AWD",price:2200},
  gt:{name:"Desert GT",kind:"Grand Tourer",model:"procedural",maxSpeed:55,acceleration:28,braking:40,grip:2.15,steering:16,mass:1540,offroadDrag:.92,nitroCapacity:95,nitroPower:1.58,drive:"RWD",price:3200},
  bolide:{name:"Bugatti Bolide Concept",kind:"Hypercar",model:"glb",asset:"2020_bugatti_bolide_concept.glb",maxSpeed:62,acceleration:39,braking:48,grip:3.05,steering:20,mass:1240,offroadDrag:1.2,nitroCapacity:110,nitroPower:1.72,drive:"AWD",price:12500},
  tourbillon:{name:"Bugatti Tourbillon 2026",kind:"Hypercar",model:"glb",asset:"2026_bugatti_tourbillon.glb",maxSpeed:61,acceleration:38,braking:49,grip:3.15,steering:20.5,mass:1995,offroadDrag:1.18,nitroCapacity:115,nitroPower:1.68,drive:"AWD",price:14500},
  audi_r8:{name:"Audi R8",kind:"Supercar",model:"glb",asset:"audi_r8.glb",maxSpeed:57,acceleration:35,braking:46,grip:2.85,steering:19,mass:1595,offroadDrag:1.12,nitroCapacity:105,nitroPower:1.58,drive:"AWD",price:9200},
  bmw_e34:{name:"BMW E34 Stance",kind:"Street",model:"glb",asset:"bmw_e34_stance_style.glb",maxSpeed:46,acceleration:27,braking:37,grip:2.05,steering:15.5,mass:1510,offroadDrag:0.98,nitroCapacity:95,nitroPower:1.38,drive:"RWD",price:4800},
  bmw_f22:{name:"BMW F22 Eurofighter",kind:"Sport",model:"glb",asset:"bmw_f22_eurofighter_free.glb",maxSpeed:54,acceleration:33,braking:43,grip:2.55,steering:18,mass:1490,offroadDrag:1.02,nitroCapacity:100,nitroPower:1.5,drive:"RWD",price:7200},
  bmw_m4_wide:{name:"BMW M4 Widebody",kind:"Track",model:"glb",asset:"bmw_m4_widebody__www.vecarz.com.glb",maxSpeed:56,acceleration:34,braking:46,grip:2.9,steering:19,mass:1560,offroadDrag:1.14,nitroCapacity:105,nitroPower:1.52,drive:"RWD",price:8500},
  porsche_911:{name:"Porsche 911 Turbo 930",kind:"Classic Sport",model:"glb",asset:"free_1975_porsche_911_930_turbo.glb",maxSpeed:51,acceleration:31,braking:41,grip:2.35,steering:17,mass:1190,offroadDrag:1.05,nitroCapacity:95,nitroPower:1.44,drive:"RWD",price:6900},
  challenger:{name:"Dodge Challenger SRT",kind:"Muscle",model:"glb",asset:"free__dodge_challenger_srt.glb",maxSpeed:53,acceleration:33,braking:39,grip:2,steering:15,mass:1915,offroadDrag:1.12,nitroCapacity:110,nitroPower:1.55,drive:"RWD",price:7600},
  revuelto:{name:"Lamborghini Revuelto",kind:"Hypercar",model:"glb",asset:"free_lamborghini_revuelto.glb",maxSpeed:60,acceleration:39,braking:48,grip:3.1,steering:20,mass:1772,offroadDrag:1.18,nitroCapacity:110,nitroPower:1.7,drive:"AWD",price:13200},
  bmw_m8:{name:"BMW M8",kind:"Track",model:"glb",asset:"bmw_m8.glb",maxSpeed:57,acceleration:35,braking:47,grip:2.95,steering:19,mass:1625,offroadDrag:1.16,nitroCapacity:105,nitroPower:1.55,drive:"RWD",price:9800},
  aventador_roadster:{name:"Lamborghini Aventador Roadster",kind:"Supercar",model:"glb",asset:"lamborghini_aventador_roadster.glb",maxSpeed:59,acceleration:38,braking:47,grip:3.0,steering:19.5,mass:1625,offroadDrag:1.16,nitroCapacity:108,nitroPower:1.66,drive:"AWD",price:12800},
  venevo:{name:"Lamborghini Veneno",kind:"Hypercar",model:"glb",asset:"lamborghini_venevo.glb",maxSpeed:59,acceleration:38,braking:47,grip:3,steering:19.5,mass:1450,offroadDrag:1.16,nitroCapacity:108,nitroPower:1.68,drive:"AWD",price:11800},
};
export const UPGRADE_KEYS=["engine","turbo","tires","gearbox","nitro"];
export const UPGRADE_LABELS={engine:"Moteur",turbo:"Turbo",tires:"Pneus",gearbox:"Boîte",nitro:"Nitro"};
export const UPGRADE_COSTS=[450,750,1150,1650,2250];
export const CAR_UNLOCK_COSTS=Object.fromEntries(Object.entries(CAR_SPECS).filter(([,v])=>v.price>0).map(([k,v])=>[k,v.price]));
export const GARAGE_KEY="euroRallyGarage_v1";
let cachedGarage=null;
export function loadGarage(){
  if(cachedGarage)return cachedGarage;
  const base={cash:5000,owned:["skyline","mustang"],selected:"skyline",levels:{},colors:{},finishes:{},accessories:{}};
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
