import manifest from "./thumbnail-manifest.json";
type Entry={width:number;height:number;variants:{slot:number;width:number;height:number;bytes:number}[]};
const sources:Record<string,Entry>=manifest;
export function thumbnailVariants(src:string){
 if(!src.startsWith("/images/")||src.includes(".."))return null;
 let url:URL;try{url=new URL(src,"https://vinprint.vn");}catch{return null;}
 const info=sources[url.pathname];if(!info)return null;
 const image=(slot:number)=>"/images/previews/"+slot+url.pathname.slice("/images".length)+url.search;
 const fallback=info.variants.find(v=>v.slot===480)||info.variants[0];
 return {src:image(fallback.slot),srcSet:info.variants.map(v=>image(v.slot)+" "+v.width+"w").join(", ")};
}
/** Only known build derivatives may resolve to their original admin slot. */
export function thumbnailOriginalPath(pathname:string){
 const shop=/^\/images\/shopee-catalog\/([a-f0-9]{20})-400\.webp$/.exec(pathname);
 if(shop)return "/images/shopee-catalog/"+shop[1]+".webp";
 const m=/^\/images\/previews\/(240|480|768)(\/[^?]+\.webp)$/.exec(pathname);if(!m||pathname.includes(".."))return null;
 const original="/images"+m[2],entry=sources[original];
 return entry?.variants.some(v=>v.slot===Number(m[1]))?original:null;
}
