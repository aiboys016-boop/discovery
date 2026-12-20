// Explicit maintenance task: npm run snapshots:destinations (requires configured public API URL).
// Only allowlisted PUBLIC editorial fields are written. Do not point at authenticated APIs.
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { cleanDestinationPhotos } from '../src/utils/destinationImages.js';
const base = process.env.DESTINATION_PUBLIC_API;
if (!base || !/^https?:\/\//.test(base)) throw new Error('Set DESTINATION_PUBLIC_API to the public destinations endpoint.');
const response = await fetch(base, { signal: AbortSignal.timeout(45000) });
if (!response.ok) throw new Error(`Public catalog request failed: ${response.status}`);
const json = await response.json();
if (!json?.success || !Array.isArray(json.data) || !json.data.length) throw new Error('Empty or invalid public catalog; existing files left unchanged.');
const fields = ['_id','slug','name','district','region','category','shortDescription','description','bestTimeToVisit','idealDuration','duration','highlights','experiences','coverImage','gallery','images','sourcePageUrl','sourceUrl','contentLicense','updatedAt'];
const imageFields = ['url','source','sourcePage','license','attribution','alt'];
const image = x => typeof x === 'string' ? x : x && typeof x === 'object' ? Object.fromEntries(imageFields.filter(k => typeof x[k] === 'string').map(k => [k,x[k]])) : null;
const safeSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const output = new Map();
const capturedAt = new Date().toISOString();
for (const raw of json.data) {
 const entry = cleanDestinationPhotos(raw);
 if (!entry?.slug || !safeSlug.test(entry.slug) || typeof entry.name !== 'string') continue;
 const data = Object.fromEntries(fields.filter(k => entry[k] !== undefined).map(k => [k,entry[k]]));
 data.coverImage = image(data.coverImage);
 for (const key of ['gallery','images']) if (Array.isArray(data[key])) data[key] = data[key].slice(0,6).map(image).filter(Boolean);
 output.set(`${entry.slug}.json`, JSON.stringify({ capturedAt, data }));
}
const summary = [...output.values()].map(value => { const item = JSON.parse(value).data; return Object.fromEntries(['_id','slug','name','district','region','category','shortDescription','description','experiences','highlights','coverImage'].filter(k => item[k] !== undefined).map(k => [k,item[k]])); });
output.set('_index.json', JSON.stringify({ capturedAt, data: summary }));
if (output.size - 1 < json.data.length * .9) throw new Error('Too many invalid slugs; refusing to replace snapshots.');
const dir = new URL('../public/destination-snapshots/', import.meta.url);
await mkdir(dir, { recursive: true });
for (const [name, contents] of output) await writeFile(new URL(name,dir), contents);
for (const name of await readdir(dir)) if (name.endsWith('.json') && !output.has(name)) await unlink(new URL(name,dir));
console.log(`Wrote ${output.size - 1} public destination snapshots captured ${capturedAt}.`);
