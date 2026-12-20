import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterExperiences, experienceOptions, experienceImage, safeExternalUrl } from '../src/utils/experienceSearch.js';
const records = [{name:'Boating on Naini Lake',category:'Boating',region:'Kumaon',district:'Nainital'}, {name:'Auden Trek',category:'Trekking',region:'Garhwal',district:'Uttarkashi'}, {name:'Partner trek',category:'Trekking',region:'Kumaon',district:'Nainital',isPartnerListing:true}];
test('keyword terms and exact filters compose without dropping partners', () => {
 assert.deepEqual(filterExperiences(records,{query:'trek partner',region:'Kumaon',category:'Trekking'}).map(x=>x.name),['Partner trek']);
 assert.equal(filterExperiences(records,{region:'naini'}).length,0);
});
test('sorting does not mutate source and options are deduplicated', () => {
 assert.equal(filterExperiences(records,{sort:'name'})[0].name,'Auden Trek');
 assert.equal(records[0].name,'Boating on Naini Lake');
 assert.deepEqual(experienceOptions(records,'category'),['Boating','Trekking']);
});
test('rejects invalid image protocols and malformed optional fields', () => {
 assert.equal(experienceImage({coverImage:{url:'javascript:alert(1)'}}),null);
 assert.equal(safeExternalUrl('data:text/html,x'),'');
 assert.equal(filterExperiences([{name:null,experiences:[null,{}]}],{query:'trek'}).length,0);
});
