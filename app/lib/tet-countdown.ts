import {TET_SEASON} from "./tet-deadline";
export const TET_NEW_YEAR_AT=`${TET_SEASON.newYear}T00:00:00+07:00`;
export type TetCountdownState={phase:"hidden"}|{phase:"new-year"}|{phase:"upcoming";days:number;hours:number;minutes:number;seconds:number};
export function tetCountdown(now:number):TetCountdownState{
 const target=Date.parse(TET_NEW_YEAR_AT);
 if(!Number.isFinite(now)||now<Date.parse(`${TET_SEASON.showFrom}T00:00:00+07:00`)||now>=target+7*86400000)return{phase:"hidden"};
 if(now>=target)return{phase:"new-year"};
 const total=Math.ceil((target-now)/1000);
 return{phase:"upcoming",days:Math.floor(total/86400),hours:Math.floor(total%86400/3600),minutes:Math.floor(total%3600/60),seconds:total%60};
}
