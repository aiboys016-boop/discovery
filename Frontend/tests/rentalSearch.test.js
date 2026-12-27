import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyPrice, diversifyProviders, filterRentals, rentalCategory, vehiclePrice } from '../src/utils/rentalSearch.js';
const data = [{name:'Himalayan 450',city:'Haldwani',type:'Motorcycle',price:{amount:1800,unit:'day'}},{name:'TVS Jupiter',city:'Rishikesh',type:'Scooter',price:{amount:600,unit:'day'}},{name:'Unknown car',city:'Haldwani',type:'Car',price:{amount:null}},{name:'Hourly SUV',city:'Haldwani',type:'SUV',price:{amount:200,unit:'hour'}}];
test('location search is case-insensitive and reflects selected city', () => assert.deepEqual(filterRentals(data,{query:' HALDWANI '}).map(x=>x.name), ['Himalayan 450','Unknown car','Hourly SUV']));
test('classifies vehicle types without treating scooters as motorcycles', () => {assert.equal(rentalCategory(data[0]),'bike');assert.equal(rentalCategory(data[1]),'scooter');assert.equal(filterRentals(data,{category:'bike'}).length,1);});
test('budget and sorting do not invent or mislabel unknown/hourly prices', () => {assert.equal(dailyPrice(data[3]),null);assert.deepEqual(filterRentals(data,{maxPrice:'1000'}).map(x=>x.name),['TVS Jupiter']);assert.deepEqual(filterRentals(data,{sort:'price-low'}).map(x=>x.name),['TVS Jupiter','Himalayan 450','Unknown car','Hourly SUV']);});
test('empty and unmatched searches are safe', () => {assert.deepEqual(filterRentals([],{}),[]);assert.equal(filterRentals(data,{query:'nowhere'}).length,0);});

test('does not assign fleet minimum to an individual without a rate', () => { assert.equal(vehiclePrice({}, {pricePerDay:600,price:{amount:600,unit:'day'}}).amount,null); assert.equal(vehiclePrice({pricePerDay:1200}, {}).amount,1200); });
test('partner hourly and custom rates retain their real unit', () => { const price=vehiclePrice({pricePerDay:200},{isPartnerListing:true,price:{amount:200,unit:'hour'}}); assert.equal(price.unit,'hour'); assert.equal(dailyPrice({price}),null); assert.equal(vehiclePrice({}, {isPartnerListing:true,price:{amount:500}}).unit,'custom'); });

test('default results rotate providers without losing listings', () => { const items=[{id:'a',name:'a1'},{id:'a',name:'a2'},{id:'b',name:'b1'},{id:'b',name:'b2'},{id:'c',name:'c1'}]; assert.deepEqual(diversifyProviders(items).map(x=>x.name),['a1','b1','c1','a2','b2']); assert.deepEqual(items.map(x=>x.name),['a1','a2','b1','b2','c1']); });
