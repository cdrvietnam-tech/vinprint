import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareGalleryMigration} from '../scripts/prepare-sample-gallery-migration.mjs';
import proposal from '../docs/proposals/sample-gallery-content.json';
import artwork from '../docs/proposals/sample-gallery-image-manifest.json';
const current=proposal.items.map(r=>({...r.before}));
const hashes=Object.fromEntries(proposal.items.map(r=>[r.id,r.sourceSha256]));
test('release plan preserves IDs/order and nonlabel images, changes nine image references without mutating input',()=>{
 const snapshot=JSON.stringify(current),plan=prepareGalleryMigration(current,proposal,artwork,hashes);
 assert.equal(JSON.stringify(current),snapshot);assert.deepEqual(plan.before,current);
 assert.deepEqual(plan.after.map(i=>i.id),current.map(i=>i.id));
 assert.equal(plan.after.filter(i=>i.src.includes('/sample-gallery-ai/')).length,9);
 for(const index of [0,1,11])assert.equal(plan.after[index].src,current[index].src);
});
test('release plan stops for new/deleted/reordered items, owner edits or replacement image bytes',()=>{
 for(const changed of [[],[...current,current[0]],[current[1],current[0],...current.slice(2)],current.map((i,n)=>n===2?{...i,title:'Owner edit'}:i),current.map((i,n)=>n===2?{...i,poster:'/new.webp'}:i)])assert.throws(()=>prepareGalleryMigration(changed,proposal,artwork,hashes),/Gallery changed/);
 assert.throws(()=>prepareGalleryMigration(current,proposal,artwork,{...hashes,'gallery-3':'new-image'}),/Gallery changed: image/);
});
