"use client";
import {tetCountdown,TET_NEW_YEAR_AT} from "../../lib/tet-countdown";
import {formatVnDate,TET_SEASON} from "../../lib/tet-deadline";
import "./tet-countdown.css";
export default function TetCountdown({now}:{now:number|null}){
 const state=now===null?null:tetCountdown(now);
 if(state?.phase==="hidden")return null;
 if(state?.phase==="new-year")return <div className="vp-tet-countdown vp-tet-greeting" data-tet-countdown><strong>Chúc mừng năm mới {TET_SEASON.newYear.slice(0,4)}!</strong><span>VinPrint kính chúc anh/chị một năm an khang, thịnh vượng.</span></div>;
 const units=state?.phase==="upcoming"?[[state.days,"Ngày"],[state.hours,"Giờ"],[state.minutes,"Phút"],[state.seconds,"Giây"]] as const:null;
 return <div className="vp-tet-countdown" data-tet-countdown><div className="vp-tet-countdown-heading"><h3>Đếm ngược <span>Tết Nguyên đán {TET_SEASON.newYear.slice(0,4)}</span></h3><time dateTime={TET_NEW_YEAR_AT}>Mùng 1 · {formatVnDate(TET_SEASON.newYear)}</time></div><div className="vp-tet-clock" role="timer" aria-live="off" aria-label="Thời gian còn lại tới Tết Nguyên đán, theo giờ Việt Nam">{(units||[[null,"Ngày"],[null,"Giờ"],[null,"Phút"],[null,"Giây"]]).map(([value,label])=><div key={label}><strong>{value===null?"--":String(value).padStart(2,"0")}</strong><span>{label}</span></div>)}</div></div>;
}
