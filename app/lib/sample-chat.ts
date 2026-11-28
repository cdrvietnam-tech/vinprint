export type ChatWindow = {navigate:(url:string)=>void;close:()=>void};
export type SampleChatPorts = {open:()=>ChatWindow|null;copy:(text:string)=>Promise<void>};
export type SampleChatResult = "opened"|"copied"|"copy-failed"|"invalid-chat";
export function sampleChatUrl(value:string):string|null{
 try{const url=new URL(value);return url.protocol==="https:"&&["zalo.me","www.zalo.me"].includes(url.hostname)&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
// Reserve a window during the user's click; never leave it open when copying fails.
export async function copySampleAndOpenChat(text:string,url:string,ports:SampleChatPorts):Promise<SampleChatResult>{
 const target=sampleChatUrl(url);if(!target)return "invalid-chat";
 let chat:ChatWindow|null=null;try{chat=ports.open();}catch{/* A blocked popup still permits copying. */}
 try{await ports.copy(text);}catch{try{chat?.close();}catch{/* The user may have closed it already. */}return "copy-failed";}
 if(!chat)return "copied";
 try{chat.navigate(target);return "opened";}catch{try{chat.close();}catch{/* Already closed. */}return "copied";}
}
