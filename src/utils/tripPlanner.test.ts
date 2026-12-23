import test from 'node:test';
import assert from 'node:assert/strict';
import { PAKISTAN_PLACES } from '../data/pakistanGeoData.ts';
import {
  calculateTripEstimate,
  detectProvinceFromCoords,
  findNearestPakistanPlace,
  haversineKm,
  isInsidePakistanBounds,
} from './tripPlanner.ts';

test('haversineKm computes Islamabad to Lahore straight-line distance accurately', () => {
  const isb = { lat: 33.6844, lng: 73.0479 };
  const lhe = { lat: 31.5204, lng: 74.3587 };
  const km = haversineKm(isb, lhe);
  assert.ok(km > 250 && km < 290, `Expected ~269 km, got ${km}`);
});

test('isInsidePakistanBounds distinguishes domestic vs international locations', () => {
  assert.equal(isInsidePakistanBounds({ lat: 33.6844, lng: 73.0479 }), true);
  assert.equal(isInsidePakistanBounds({ lat: 25.1216, lng: 62.3254 }), true);
  assert.equal(isInsidePakistanBounds({ lat: 51.5074, lng: -0.1278 }), false);
});

test('findNearestPakistanPlace resolves closest landmark and province', () => {
  const nearHunza = findNearestPakistanPlace({ lat: 36.32, lng: 74.66 }, PAKISTAN_PLACES);
  assert.equal(nearHunza.place.id, 'pk_place_hunza');
  assert.equal(nearHunza.place.province, 'Gilgit-Baltistan');
  assert.equal(detectProvinceFromCoords(36.32, 74.66), 'Gilgit-Baltistan');
});

test('calculateTripEstimate computes live-route and PKR cost breakdown cleanly', () => {
  const hunza = PAKISTAN_PLACES.find((p) => p.id === 'pk_place_hunza')!;
  const res = calculateTripEstimate({
    origin: { lat: 33.6844, lng: 73.0479 },
    destination: { lat: hunza.lat, lng: hunza.lng },
    nearestPlace: hunza,
    liveRouteMeters: 615000,
    liveDurationMillis: 13 * 3600 * 1000,
    guests: 2,
    days: 5,
    stayTier: 'standard',
    transportChoice: 'car',
  });

  assert.equal(res.usedLiveGoogleRoute, true);
  assert.equal(res.estimatedRoadKm, 615);
  assert.equal(res.durationLabel, '13 hr');
  assert.equal(res.totalPkr, res.transportCostPkr + res.accommodationCostPkr + res.mealsCostPkr + res.permitsAndJeepPkr);
  assert.equal(res.perPersonPkr, Math.round(res.totalPkr / 2));
});
