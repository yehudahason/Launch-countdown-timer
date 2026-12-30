import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INITIAL_DURATION,
  TIME_UNITS,
  formatDuration,
  getRemainingSeconds,
  isValidDuration,
  splitDuration,
  toSeconds,
} from "../src/utils/countdown.ts";

test("the initial countdown is nine days", () => {
  assert.equal(toSeconds(INITIAL_DURATION), 777600);
  assert.deepEqual(splitDuration(777600), INITIAL_DURATION);
});

test("duration conversion round-trips across unit boundaries", () => {
  for (const seconds of [0, 1, 59, 60, 3599, 3600, 86399, 86400, 2678399]) {
    assert.equal(toSeconds(splitDuration(seconds)), seconds);
  }
  assert.deepEqual(splitDuration(86399), {
    days: 0,
    hours: 23,
    minutes: 59,
    seconds: 59,
  });
});

test("settings allow zero and maximum values but reject out-of-range values", () => {
  const zero = splitDuration(0);
  assert.ok(isValidDuration(zero));
  for (const { key, maximum } of TIME_UNITS) {
    assert.ok(isValidDuration({ ...zero, [key]: maximum }));
    for (const invalid of [-1, maximum + 1, 0.5, NaN, Infinity]) {
      assert.equal(isValidDuration({ ...zero, [key]: invalid }), false);
    }
  }
});

test("remaining time uses a deadline, rounds up and never goes negative", () => {
  const deadline = 10000;
  assert.equal(getRemainingSeconds(deadline, 0), 10);
  assert.equal(getRemainingSeconds(deadline, 9501), 1);
  assert.equal(getRemainingSeconds(deadline, 10000), 0);
  assert.equal(getRemainingSeconds(deadline, 50000), 0);
});

test("the accessible timer announces each unit once with correct grammar", () => {
  assert.equal(
    formatDuration({ days: 1, hours: 2, minutes: 0, seconds: 1 }),
    "1 day, 2 hours, 0 minutes, 1 second",
  );
  assert.equal(
    formatDuration(splitDuration(0)),
    "0 days, 0 hours, 0 minutes, 0 seconds",
  );
});
