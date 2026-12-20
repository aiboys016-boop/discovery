// Regression checks for the legacy generator's data structure only.
// Passing does not validate routes, accommodation, safety advice, or real-world availability.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePersonalizedTripPlan, buildJourneySegment } from '../../Frontend/src/utils/itineraryGenerator.js';

const destination = { id: 'dest-adi-kailash', name: 'Adi Kailash', district: 'Pithoragarh', coordinates: [30.3165, 80.6385] };
const makePlan = (duration = '7 Days') => generatePersonalizedTripPlan({
  startingLocation: { name: 'Agra', coordinates: [27.1767, 78.0081] },
  destination,
  preferences: { duration, tripType: ['Trek', 'Spiritual'], transport: 'Train + Local Taxi', pace: 'Balanced' },
  routeData: { totalDistanceKm: 620, estimatedTime: '15 hrs', isRoadRoute: true },
  allActivities: [], allSpiritual: [], allStays: [],
});

test('legacy seven-day plan contains sequential days and journey segments', () => {
  const days = makePlan();
  assert.equal(days.length, 7);
  days.forEach((day, index) => {
    assert.equal(day.dayNumber, index + 1);
    assert.ok(Array.isArray(day.journeySegments) && day.journeySegments.length > 0);
    for (const leg of day.journeySegments) {
      assert.ok(leg.from && leg.to && leg.mode);
      if (!leg.isVerified) {
        assert.equal(leg.operator, null);
        assert.equal(leg.departureTime, null);
        assert.equal(leg.arrivalTime, null);
        assert.equal(leg.price, null);
      }
    }
  });
  assert.equal(days[0].journeySegments[0].from, 'Agra');
  assert.equal(days.at(-1).journeySegments[0].to, 'Agra');
});

test('one-day plan and missing destination are handled', () => {
  assert.equal(makePlan('1 Day').length, 1);
  assert.deepEqual(generatePersonalizedTripPlan({ destination: null }), []);
});

test('an unverified segment does not invent a timetable or fare', () => {
  const leg = buildJourneySegment({ from: 'Agra', to: 'Adi Kailash', mode: 'Train' });
  assert.equal(leg.isVerified, false);
  assert.equal(leg.departureTime, null);
  assert.equal(leg.arrivalTime, null);
  assert.equal(leg.operator, null);
  assert.equal(leg.price, null);
});
