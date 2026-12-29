export const CAREER_CHAPTERS=[
{id:"chapter1",name:"LES RUES DE OUAGA",rival:"Rival de quartier",recommendedPR:120,reward:900,events:["street_01","street_02","drift_01"]},
{id:"chapter2",name:"LA REINE DU DRIFT",rival:"Reine du Drift",recommendedPR:260,reward:1500,events:["drift_02","street_03","drift_03"]},
{id:"chapter3",name:"ROI DU 400 M",rival:"Roi du 400 m",recommendedPR:420,reward:2200,events:["drag_01","drag_02","street_04"]},
{id:"chapter4",name:"L'ULTIME DÉFI",rival:"Boss Final",recommendedPR:600,reward:4000,events:["drift_04","drag_03","street_05"]}
];
export const CAREER_EVENTS=[
{id:"street_01",chapterId:"chapter1",title:"Premier virage",mode:"street",trackId:"sahel",target:{position:3,laps:2},rewardCash:350,firstClearBonus:250,starsThresholds:[3,2,1],aiDifficulty:.78},
{id:"street_02",chapterId:"chapter1",title:"Poussière rouge",mode:"street",trackId:"desert",target:{position:2,laps:2},rewardCash:450,firstClearBonus:300,starsThresholds:[2,1.5,1],aiDifficulty:.84},
{id:"drift_01",chapterId:"chapter1",title:"Initiation à la glisse",mode:"drift",trackId:"drift",target:{score:900},rewardCash:400,firstClearBonus:300,starsThresholds:[1500,1200,900],aiDifficulty:.8},
{id:"drift_02",chapterId:"chapter2",title:"Couronne de fumée",mode:"drift",trackId:"drift",target:{score:2200},rewardCash:600,firstClearBonus:400,starsThresholds:[3200,2700,2200],aiDifficulty:.88},
{id:"street_03",chapterId:"chapter2",title:"La reine du bitume",mode:"street",trackId:"asphalt",target:{position:2,laps:3},rewardCash:650,firstClearBonus:450,starsThresholds:[1,2,3],aiDifficulty:.94},
{id:"drift_03",chapterId:"chapter2",title:"Duel en travers",mode:"drift",trackId:"drift",target:{score:3600},rewardCash:750,firstClearBonus:500,starsThresholds:[5000,4200,3600],aiDifficulty:1},
{id:"drag_01",chapterId:"chapter3",title:"Feux de départ",mode:"drag",trackId:"asphalt",target:{time:14.5,reaction:.45},rewardCash:600,firstClearBonus:400,starsThresholds:[12.8,13.6,14.5],aiDifficulty:.9},
{id:"drag_02",chapterId:"chapter3",title:"La ligne droite",mode:"drag",trackId:"long",target:{time:12.8,reaction:.32},rewardCash:800,firstClearBonus:500,starsThresholds:[11.8,12.3,12.8],aiDifficulty:.98},
{id:"street_04",chapterId:"chapter3",title:"Le roi du 400 m",mode:"street",trackId:"long",target:{position:1,laps:3},rewardCash:950,firstClearBonus:650,starsThresholds:[1,2,3],aiDifficulty:1.04},
{id:"drift_04",chapterId:"chapter4",title:"Dernière danse",mode:"drift",trackId:"drift",target:{score:5200},rewardCash:1100,firstClearBonus:700,starsThresholds:[7000,6000,5200],aiDifficulty:1.08},
{id:"drag_03",chapterId:"chapter4",title:"Départ parfait",mode:"drag",trackId:"asphalt",target:{time:11.9,reaction:.25},rewardCash:1200,firstClearBonus:800,starsThresholds:[10.8,11.4,11.9],aiDifficulty:1.12},
{id:"street_05",chapterId:"chapter4",title:"Boss final",mode:"street",trackId:"asphalt",target:{position:1,laps:4},rewardCash:1600,firstClearBonus:1200,starsThresholds:[1,2,3],aiDifficulty:1.16}
];
export const getCareerEvent=id=>CAREER_EVENTS.find(e=>e.id===id)||null;
export const getChapter=id=>CAREER_CHAPTERS.find(c=>c.id===id)||CAREER_CHAPTERS[0];
