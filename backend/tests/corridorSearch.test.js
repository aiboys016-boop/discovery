import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import Transport from '../models/Transport.js';
import transportRoutes from '../routes/transportRoutes.js';
import { escapeRegex, travelsForward } from '../services/corridorSearch.js';

test('route matching respects stop direction and treats metacharacters literally', () => {
  const route={origin:{name:'Delhi'},stops:['Haldwani','Pithoragarh'],destination:{name:'Dharchula'}};
  assert.equal(travelsForward(route,'Delhi','Pithoragarh'),true);
  assert.equal(travelsForward(route,'Haldwani','Dharchula'),true);
  assert.equal(travelsForward(route,'Pithoragarh','Delhi'),false);
  assert.equal(travelsForward(route,'Delhi','Del'),false);
  const re=new RegExp(`^${escapeRegex('A.*(B)')}$`,'i');
  assert.equal(re.test('A.*(B)'),true); assert.equal(re.test('A123B'),false);
});

test('corridor endpoint validates, filters direction and returns only informational fields', async () => {
  const original=Transport.find; let queries=[], projection='';
  const fixtures=[
    {_id:'1',mode:'Taxi',origin:{name:'Delhi'},stops:['Haldwani','Pithoragarh'],destination:{name:'Dharchula'},source:'Fixture', phone:'private',price:{min:1},isLive:true,availabilityStatus:'available',bookingUrl:'https://example.test'},
    {_id:'2',mode:'Taxi',origin:{name:'Dharchula'},stops:['Pithoragarh','Haldwani'],destination:{name:'Delhi'},source:'Fixture'},
  ];
  try {
    Transport.find=query => { queries.push(query); return {select(fields){projection=fields;return this},limit(){return this},async lean(){return fixtures}}; };
    const app=express(); app.use('/api/transports',transportRoutes);
    const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s))});
    try {
      const url=`http://127.0.0.1:${server.address().port}/api/transports/corridor`;
      for (const qs of ['', '?from=Delhi&to=Delhi', '?from=a&to=Delhi', '?from=Delhi&from=other&to=Haldwani', '?from='+('x'.repeat(81))+'&to=Delhi']) {
        const result=await fetch(url+qs); assert.equal(result.status,400);
      }
      assert.equal(queries.length,0);
      const result=await fetch(url+'?from=Delhi&to=Pithoragarh'); assert.equal(result.status,200);
      const data=await result.json(); assert.equal(data.count,1); assert.equal(data.data[0].id,'1');
      for (const field of ['price','isLive','availabilityStatus','phone','bookingUrl']) assert.equal(field in data.data[0],false);
      assert.equal(data.meta.availability,'UNKNOWN'); assert.equal(data.meta.informational,true); assert.equal(data.meta.truncated,false);
      assert.deepEqual(queries[0].mode.$in,['Taxi','Shared Jeep']); assert.ok(!projection.includes('phone'));
      const reverse=await fetch(url+'?from=Pithoragarh&to=Delhi'); assert.equal((await reverse.json()).data[0].id,'2');
      const empty=await fetch(url+'?from=Delhi&to=Nowhere'); const emptyBody=await empty.json(); assert.equal(emptyBody.count,0); assert.deepEqual(emptyBody.data,[]);
    } finally { await new Promise(resolve=>server.close(resolve)); }
  } finally { Transport.find=original; }
});
