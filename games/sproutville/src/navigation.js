export const FARM_PLAY_ORDER=['seed-tray','farm-beds','crop-field','market-stall','grow-a-plant'];
export function normalizeFarmNavigation(raw){return{activityId:FARM_PLAY_ORDER.includes(raw?.activityId)?raw.activityId:FARM_PLAY_ORDER[0],round:Math.max(0,Math.min(7,Math.trunc(Number(raw?.round)||0))) };}
export function nextFarmPlace(id){return FARM_PLAY_ORDER[(FARM_PLAY_ORDER.indexOf(id)+1)%FARM_PLAY_ORDER.length]||FARM_PLAY_ORDER[0];}
