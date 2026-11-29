import Link from "next/link";
import {Scissors} from "lucide-react";
import "./header-tools.css";
export default function HeaderToolsLink({mobile=false}:{mobile?:boolean}){return <Link prefetch={false} href="/cong-cu-mien-phi" aria-label="Công cụ xử lý file" className={"vp-action vp-header-tools"+(mobile?" vp-header-tools-mobile":"")}><i aria-hidden="true"><Scissors/></i><span>{mobile?"Công cụ":"Công cụ xử lý file"}</span></Link>;}
