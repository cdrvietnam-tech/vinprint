"use client";
import {useEffect,useId,useRef,useState} from "react";
import {X} from "lucide-react";
import {useSiteContent} from "../SiteContentProvider";
import QuoteRequestForm from "./QuoteRequestForm";
import {newQuoteContext,type QuoteDraft} from "../../lib/quote-request";
import "./quote-request-dialog.css";
export default function QuoteRequestDialog({request,onClose,source}:{request:Partial<QuoteDraft>|null;onClose:()=>void;source:string}){
 const {contact}=useSiteContent(),dialog=useRef<HTMLDialogElement>(null),id=useId();const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!request){if(dialog.current?.open)dialog.current.close();return;}const root=document.documentElement,old=root.style.overflow,oldBody=document.body.style.overflow;root.style.overflow="hidden";document.body.style.overflow="hidden";if(!dialog.current?.open)dialog.current?.showModal();return()=>{root.style.overflow=old;document.body.style.overflow=oldBody;};},[request]);
 return <dialog ref={dialog} className="vp-quote-request-dialog" aria-labelledby={id+"-title"} onClose={onClose} onCancel={e=>{if(busy)e.preventDefault();}} onClick={e=>{if(e.target!==e.currentTarget||busy)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}>
 {request&&<><div className="vp-quote-request-header"><h2 id={id+"-title"}>Nhận báo giá in</h2><button disabled={busy} type="button" onClick={onClose} aria-label="Đóng hộp thoại"><X size={22}/></button></div><div className="vp-quote-request-body"><p>Điền thông số đã biết; chưa rõ kích thước hoặc chất liệu cứ để trống để xưởng tư vấn.</p><QuoteRequestForm key={JSON.stringify(request)} initial={newQuoteContext(request)} productOptions={[request.product||"In theo yêu cầu"]} zaloUrl={contact.zaloUrl} source={source} onBusyChange={setBusy}/></div></>}
 </dialog>;
}
