import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceRun, isInsideZone, positionOnRoute, ROUTE, startRun, ZONE } from '../js/systems-lab/model.mjs';
import { copy } from '../js/systems-lab/copy.mjs';

test('route starts outside, ends inside and clamps to endpoints', () => {
  assert.deepEqual(positionOnRoute(-1), ROUTE[0]);
  assert.deepEqual(positionOnRoute(5), ROUTE.at(-1));
  assert.equal(isInsideZone(positionOnRoute(0)), false);
  assert.equal(isInsideZone(positionOnRoute(1)), true);
});

test('geofence includes the boundary', () => {
  assert.equal(isInsideZone(ZONE), true);
  assert.equal(isInsideZone({ x: ZONE.x - 0.1, y: ZONE.y }), false);
});

test('alert is emitted on entry, never repeated on subsequent updates', () => {
  const outside = advanceRun(startRun(), 0.2);
  assert.equal(outside.event, null);
  const entered = advanceRun(outside, 0.8);
  assert.equal(entered.inside, true);
  assert.deepEqual(entered.event, { type: 'geofence.entered', vehicleId: 'DEMO-01', zoneId: 'demo-depot' });
  assert.strictEqual(advanceRun(entered, 1).event, entered.event);
  assert.strictEqual(advanceRun(entered, 0.1).progress, entered.progress);
});

test('reset starts a fresh run and reduced motion can enter in one step', () => {
  const first = advanceRun(startRun(), 1);
  const reset = startRun();
  assert.equal(reset.event, null);
  assert.equal(reset.inside, false);
  assert.notStrictEqual(advanceRun(reset, 1).event, first.event);
});

test('Arabic and English provide the same labels', () => {
  assert.deepEqual(Object.keys(copy.ar).sort(), Object.keys(copy.en).sort());
});
