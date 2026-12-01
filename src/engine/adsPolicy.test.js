import test from "node:test";
import assert from "node:assert/strict";
import { AGE_GROUPS, canShowAdultBanner } from "./adsPolicy.js";

test("the age screen supports all four neutral choices", () => {
  assert.deepEqual(AGE_GROUPS, ["under13", "teen", "adult", "unspecified"]);
});

test("ads remain off for children, teens, and undisclosed ages", () => {
  for (const ageGroup of ["under13", "teen", "unspecified"]) {
    assert.equal(canShowAdultBanner(ageGroup, true), false);
  }
});

test("adult ads are still disabled unless the publisher explicitly enables them", () => {
  assert.equal(canShowAdultBanner("adult", false), false);
  assert.equal(canShowAdultBanner("adult", true), true);
  assert.equal(canShowAdultBanner("unknown", true), false);
});
