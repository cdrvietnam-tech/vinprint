"use client";
import {useEffect,useState} from "react";
import {DEFAULT_MEDIA_COLLECTIONS,type ManagedMediaItem} from "../../lib/media-collections";
import SampleGallery from "./SampleGallery";
export default function ManagedSampleGallery({initialGroup}:{initialGroup?:string}){
 const [items,setItems]=useState<ManagedMediaItem[]>(DEFAULT_MEDIA_COLLECTIONS.gallery);
 useEffect(()=>{const controller=new AbortController();fetch("/api/media/collections?collection=gallery",{signal:controller.signal,cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("unavailable");return r.json() as Promise<{items:ManagedMediaItem[]}>;}).then(data=>{if(Array.isArray(data.items))setItems(data.items.filter(item=>item&&item.kind!=="video"&&typeof item.src==="string"));}).catch(()=>{});return ()=>controller.abort();},[]);
 return <SampleGallery items={items} initialGroup={initialGroup}/>;
}
