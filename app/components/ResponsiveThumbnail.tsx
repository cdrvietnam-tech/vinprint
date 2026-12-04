/* eslint-disable @next/next/no-img-element -- Build derivatives provide real sizes instead of a runtime image-service dependency. */
import type {ImgHTMLAttributes} from "react";
import {thumbnailVariants} from "../lib/responsive-thumbnails";
type Props=Omit<ImgHTMLAttributes<HTMLImageElement>,"src"|"srcSet"|"alt">&{src:string;alt:string};
export default function ResponsiveThumbnail({src,alt,loading="lazy",decoding="async",...props}:Props){
 const images=thumbnailVariants(src);
 return <img {...props} alt={alt} src={images?.src||src} srcSet={images?.srcSet} loading={loading} decoding={decoding}/>;
}
