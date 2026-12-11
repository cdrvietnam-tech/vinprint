import JSZip from "jszip";
import {downloadFileName} from "./free-tools";
export const RESULT_ZIP_MAX_BYTES=150*1024*1024;
export class ResultZipLimitError extends Error {
 constructor(){super("Tổng kết quả vượt 150 MB. Anh chia nhỏ lượt tải hoặc tải từng file nhé.");this.name="ResultZipLimitError";}
}
export type ZipResult={name:string;url:string};
function uniqueName(name:string,mime:string,used:Set<string>){
 const clean=downloadFileName(name||"vinprint-ket-qua",mime).normalize("NFC").replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,"-").replace(/^\.+/,"").replace(/[. ]+$/g,"").trim()||downloadFileName("vinprint-ket-qua",mime);
 const dot=clean.lastIndexOf("."),stem=dot>0?clean.slice(0,dot):clean,ext=dot>0?clean.slice(dot):"";let next=clean,index=2;
 while(used.has(next.toLowerCase()))next=stem+" ("+(index++)+")"+ext;
 used.add(next.toLowerCase());return next;
}
/** Input bytes avoid JSZip's FileReader path; import eagerly so an old tab needs no late hashed chunk. */
export async function buildResultZip(results:readonly ZipResult[],loadBlob:(url:string)=>Promise<Blob>,options:{maxBytes?:number;signal?:AbortSignal}={}):Promise<Blob>{
 if(!results.length)throw new Error("No results to archive");
 const zip=new JSZip(),used=new Set<string>();let size=0;
 const checkAbort=()=>{if(options.signal?.aborted)throw new DOMException("Aborted","AbortError");};
 for(const result of results){checkAbort();const blob=await loadBlob(result.url);size+=blob.size;if(size>(options.maxBytes??RESULT_ZIP_MAX_BYTES))throw new ResultZipLimitError();const bytes=new Uint8Array(await blob.arrayBuffer());checkAbort();zip.file(uniqueName(result.name,blob.type,used),bytes);}
 const archive=await zip.generateAsync({type:"blob",compression:"STORE"});checkAbort();return archive;
}
