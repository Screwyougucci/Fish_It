import test from "node:test";
import assert from "node:assert/strict";
import {
  AGE_GROUPS,
  LESSONS_PER_INTERSTITIAL,
  canShowAdultBanner,
  canShowAdultInterstitial,
  shouldShowInterstitialAfterCompletion
} from "./adsPolicy.js";

test("the age screen supports four neutral choices", () => {
  assert.deepEqual(AGE_GROUPS, ["under13", "teen", "adult", "unspecified"]);
});

test("child, teen, and unknown-age users never receive ad requests", () => {
  for (const ageGroup of ["under13", "teen", "unspecified"]) {
    assert.equal(canShowAdultBanner(ageGroup, true), false);
    assert.equal(canShowAdultInterstitial(ageGroup, true), false);
  }
});

test("adult ads remain disabled until explicitly enabled and are disabled for Pro", () => {
  assert.equal(canShowAdultBanner("adult", false), false);
  assert.equal(canShowAdultInterstitial("adult", false), false);
  assert.equal(canShowAdultBanner("adult", true), true);
  assert.equal(canShowAdultInterstitial("adult", true), true);
  assert.equal(canShowAdultBanner("adult", true, true), false);
  assert.equal(canShowAdultInterstitial("adult", true, true), false);
});

test("full-screen interstitial is spaced at a natural transition every two successful lessons", () => {
  assert.equal(LESSONS_PER_INTERSTITIAL, 2);
  assert.equal(shouldShowInterstitialAfterCompletion(0), false);
  assert.equal(shouldShowInterstitialAfterCompletion(1), true);
  assert.equal(shouldShowInterstitialAfterCompletion(2), true);
  assert.equal(shouldShowInterstitialAfterCompletion(0, 3), false);
  assert.equal(shouldShowInterstitialAfterCompletion(2, 3), true);
});
