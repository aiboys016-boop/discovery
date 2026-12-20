import test from 'node:test';
import assert from 'node:assert/strict';
import { localItems, geoPoint, areaDistance, widerDistrictItems } from '../src/utils/travelArea.js';
const area={name:'Nainital',district:'Nainital',location:{coordinates:[79.454,29.392]}};
test('nearby means 25 km straight line, not a whole district',()=>{const items=[{name:'Lake',location:{coordinates:[79.457,29.39]}},{name:'Corbett',district:'Nainital',location:{coordinates:[78.935,29.548]}}];assert.deepEqual(localItems(items,area).map(x=>x.name),['Lake']);});
test('coordinate-less items only match an exact place name or city',()=>{assert.equal(localItems([{name:'Lodge',city:'Nainital'},{name:'Lodge',district:'Nainital'}],area).length,1);});
test('distant coordinates are not overridden by city labels',()=>assert.equal(localItems([{city:'Nainital',location:{coordinates:[78,30]}}],area).length,0));
test('invalid and missing positions do not generate distances',()=>{assert.equal(geoPoint({coordinates:[null,29]}),null);assert.equal(areaDistance(null,[29,79]),null);assert.equal(localItems([{name:'X'}],null).length,1);});

test('wider results are same district, exclude nearby matches and unknown districts', () => { const data=[{name:'Near',district:'Nainital',location:{coordinates:[79.46,29.39]}},{name:'Far',district:'Nainital',location:{coordinates:[78.93,29.54]}},{name:'Unknown place',district:'Nainital'},{name:'Other',district:'Dehradun'}]; assert.deepEqual(widerDistrictItems(data,area).map(x=>x.name),['Far','Unknown place']); assert.deepEqual(widerDistrictItems(data,{name:'Test'}),[]); });

test('different districts are not presented as local even if straight-line distance is small',()=>{const kedarnath={name:'Kedarnath',district:'Rudraprayag',location:{coordinates:[79.07,30.73]}};assert.deepEqual(localItems([{name:'Gaumukh',district:'Uttarkashi',location:{coordinates:[79.17,30.83]}}],kedarnath),[]);});
