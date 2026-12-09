import test from "node:test";
import assert from "node:assert/strict";
import {
  AGE_GROUPS,
  LESSONS_PER_INTERSTITIAL,
  canShowBanner,
  canShowInterstitial,
  shouldShowInterstitialAfterCompletion
} from "./adsPolicy.js";

test("the audience gate supports four neutral choices", () => {
  assert.deepEqual(AGE_GROUPS, ["under13", "teen", "adult", "unspecified"]);
});

test("child and unknown-age banners require the Families-safe ads gate", () => {
  for (const ageGroup of ["under13", "unspecified"]) {
    assert.equal(canShowBanner(ageGroup, true, false, false), false);
    assert.equal(canShowBanner(ageGroup, true, false, true), true);
    assert.equal(canShowInterstitial(ageGroup, true), false);
  }
});

test("teen banners are non-personalized in the ad component and Pro remains ad-free", () => {
  assert.equal(canShowBanner("teen", true), true);
  assert.equal(canShowInterstitial("teen", true), false);
  assert.equal(canShowBanner("teen", true, true), false);
});

test("adult ads require the global ads switch and are disabled for Pro", () => {
  assert.equal(canShowBanner("adult", false), false);
  assert.equal(canShowInterstitial("adult", false), false);
  assert.equal(canShowBanner("adult", true), true);
  assert.equal(canShowInterstitial("adult", true), true);
  assert.equal(canShowBanner("adult", true, true), false);
  assert.equal(canShowInterstitial("adult", true, true), false);
});

test("interstitials appear only after three completed lessons", () => {
  assert.equal(LESSONS_PER_INTERSTITIAL, 3);
  assert.equal(shouldShowInterstitialAfterCompletion(0), false);
  assert.equal(shouldShowInterstitialAfterCompletion(1), false);
  assert.equal(shouldShowInterstitialAfterCompletion(2), true);
  assert.equal(shouldShowInterstitialAfterCompletion(0, 2), false);
  assert.equal(shouldShowInterstitialAfterCompletion(1, 2), true);
});
