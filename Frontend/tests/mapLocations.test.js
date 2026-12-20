import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMapLocation, filterMapLocations } from '../src/utils/mapLocations.js';
test('normalizes valid coordinates, with scoped ids and correct partner links', () => { const p = normalizeMapLocation({ _id:'1', name:'Trek', slug:'trek', district:'Nainital', city:'Haldwani', location:{coordinates:[79.5,29.2]}, isPartnerListing:true }, 'activity'); assert.equal(p.id,'activity:1'); assert.equal(p.link,'/activities/1'); assert.deepEqual(p.coordinates,[29.2,79.5]); assert.equal(filterMapLocations([p],'haldwani','activity').length,1); assert.equal(filterMapLocations([p],'haldwani','stay').length,0); });
test('omits missing, invalid and out-of-region coordinates rather than fabricating them', () => { for(const coords of [undefined,[0,0],[79,91],['79',29]]) assert.equal(normalizeMapLocation({_id:'x',location:{coordinates:coords}},'stay'),null); });

test('fuzzy search tolerates typos while respecting category and short-query precision', () => {
  const places = [{name:'Haldwani', city:'Haldwani', district:'Nainital', region:'Kumaon', categoryLabel:'Town',type:'destination'}, {name:'Kedarnath', city:'', district:'Rudraprayag', region:'Garhwal', categoryLabel:'Temple',type:'spiritual'}];
  assert.equal(filterMapLocations(places,'Haldwanii','all')[0].name,'Haldwani');
  assert.equal(filterMapLocations(places,'Haldwanii','spiritual').length,0);
  assert.equal(filterMapLocations(places,'ke','all')[0].name,'Kedarnath');
  assert.equal(filterMapLocations(places,'zzzzzzzz','all').length,0);
});
test('straight-line distance and district/nearby sorting use valid coordinates', async () => {
  const { straightLineKm, refineMapLocations } = await import('../src/utils/mapLocations.js');
  assert.equal(straightLineKm([29,79],[29,79]), 0);
  assert.ok(Math.abs(straightLineKm([0,0],[0,1]) - 111.2) < .2);
  assert.equal(straightLineKm([91,0],[0,0]), null);
  const places = [{name:'Far',district:'Nainital',coordinates:[30,79]}, {name:'Near',district:'nainital',coordinates:[29.1,79]}, {name:'Other',district:'Almora',coordinates:[29,79]}];
  assert.deepEqual(refineMapLocations(places,'NAINITAL',[29,79]).map(x=>x.name),['Near','Far']);
  assert.deepEqual(refineMapLocations(places,'',null).map(x=>x.name),['Far','Near','Other']);
});
