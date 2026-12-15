import test from 'node:test';
import assert from 'node:assert/strict';
import { KUMBH_DIRECTORY_PLACES } from '../data/kumbhDirectoryData';
import { computeSmartRoute, filterPlacesByCategoryAndQuery } from './mapNavigation';
import { generateQrMatrix } from './qrMatrix';

test('filterPlacesByCategoryAndQuery filters ghats, temples, transport, accommodation, and emergency POIs', () => {
  const ghats = filterPlacesByCategoryAndQuery(KUMBH_DIRECTORY_PLACES, 'ghat', '');
  assert.ok(ghats.length >= 4);
  assert.ok(ghats.every((p) => p.category === 'ghat'));

  const ramkundSearch = filterPlacesByCategoryAndQuery(KUMBH_DIRECTORY_PLACES, 'all', 'ramkund');
  assert.ok(ramkundSearch.some((p) => p.id === 'ramkund'));
});

test('computeSmartRoute calculates walking route inside core and shuttle route to Trimbakeshwar', () => {
  const ramkund = KUMBH_DIRECTORY_PLACES.find((p) => p.id === 'ramkund')!;
  const kalaram = KUMBH_DIRECTORY_PLACES.find((p) => p.id === 'kalaram-mandir')!;
  const kushavarta = KUMBH_DIRECTORY_PLACES.find((p) => p.id === 'kushavarta-kund')!;

  const walkRoute = computeSmartRoute(ramkund, kalaram);
  assert.equal(walkRoute.mode, 'Walk');
  assert.ok(walkRoute.estimatedMinutes > 0);
  assert.ok(walkRoute.steps.length >= 2);

  const trimbakRoute = computeSmartRoute(ramkund, kushavarta);
  assert.equal(trimbakRoute.mode, 'Shuttle + Walk');
  assert.ok(trimbakRoute.distanceKm >= 26.5);
  assert.ok(trimbakRoute.steps.some((s) => s.includes('Trimbakeshwar')));
});

test('generateQrMatrix produces deterministic 25x25 matrix with 3 finder corners', () => {
  const m1 = generateQrMatrix('OJAS360|KMN-PAS-2708-AB12');
  const m2 = generateQrMatrix('OJAS360|KMN-PAS-2708-AB12');
  const m3 = generateQrMatrix('OJAS360|KMN-PAS-2708-ZZZZ');

  assert.equal(m1.length, 25);
  assert.equal(m1[0].length, 25);
  assert.deepEqual(m1, m2);
  assert.notDeepEqual(m1, m3);
  // Top-left 7x7 finder outer ring corner is filled
  assert.equal(m1[0][0], true);
  assert.equal(m1[3][3], true);
  assert.equal(m1[1][1], false);
});
