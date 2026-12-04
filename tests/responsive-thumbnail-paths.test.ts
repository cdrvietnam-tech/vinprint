import test from "node:test";import assert from "node:assert/strict";
import {thumbnailVariants,thumbnailOriginalPath} from "../app/lib/responsive-thumbnails";
test("responsive srcset có URL/kích thước thật, không áp vào bìa/logo hay nguồn ngoài",()=>{
 const source="/images/tet-2027/products/tem-bao-hanh.webp",v=thumbnailVariants(source)!;assert.ok(v);const candidates=v.srcSet.split(", ");assert.equal(candidates.length,3);assert.equal(new Set(candidates.map(c=>c.split(" ")[0])).size,3);assert.ok(candidates[0].endsWith("240w"));assert.equal(thumbnailOriginalPath(v.src),source);
 for(const src of ["https://outside.example/test.webp","/images/tet-2027/crops/hero.webp","/images/tet-2027/crops/logo.webp","/images/missing.webp"])assert.equal(thumbnailVariants(src),null);
 assert.equal(thumbnailOriginalPath("/images/previews/240/../../secret.webp"),null);assert.equal(thumbnailOriginalPath("/images/previews/240/missing.webp"),null);
});
