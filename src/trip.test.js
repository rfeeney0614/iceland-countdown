import test from "node:test";
import assert from "node:assert/strict";
import { ARRIVAL, DEPARTURE, DESTINATION, getCountdown, getProgress, isCraneTraveler, planePosition } from "./trip.js";

test("progress is clamped to the trip window", () => {
  assert.equal(getProgress(new Date(DEPARTURE.getTime() - 1)), 0);
  assert.equal(getProgress(new Date((+DEPARTURE + +ARRIVAL) / 2)), 0.5);
  assert.equal(getProgress(new Date(ARRIVAL.getTime() + 1)), 1);
});

test("countdown stops at zero", () => {
  assert.deepEqual(getCountdown(new Date(ARRIVAL.getTime() - 90061000)), {
    days: 1, hours: 1, minutes: 1, seconds: 1,
  });
  assert.deepEqual(getCountdown(new Date(ARRIVAL.getTime() + 1000)), {
    days: 0, hours: 0, minutes: 0, seconds: 0,
  });
});

test("planes travel from each origin to the fixed destination", () => {
  const origin = [-81.6944, 41.4993];
  const start = planePosition(origin, 0);
  assert.ok(Math.abs(start[0] - origin[0]) < 1e-10);
  assert.ok(Math.abs(start[1] - origin[1]) < 1e-10);
  const end = planePosition(origin, 1);
  assert.ok(Math.abs(end[0] - DESTINATION[0]) < 1e-10);
  assert.ok(Math.abs(end[1] - DESTINATION[1]) < 1e-10);
  assert.notDeepEqual(planePosition(origin, 0.5), origin);
});

test("only Lachlan traveling from Australia gets a crane", () => {
  assert.equal(isCraneTraveler({ name: " Lachlan ", city: "Melbourne, Victoria, Australia" }), true);
  assert.equal(isCraneTraveler({ name: "LACHLAN", city: "Perth, Western Australia, australia " }), true);
  assert.equal(isCraneTraveler({ name: "Lachlan", city: "London, United Kingdom" }), false);
  assert.equal(isCraneTraveler({ name: "Alex", city: "Sydney, New South Wales, Australia" }), false);
  assert.equal(isCraneTraveler({ name: "Lachlan", city: "Australia, United States" }), false);
});
