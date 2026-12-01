import test from "node:test";
import assert from "node:assert/strict";
import {
  BUILDER_BADGE_ID,
  DAILY_REWARDED_XP,
  canEarnDailyRewardedBonus,
  grantDailyRewardedBonus
} from "./adRewards.js";

test("rewarded bonus is available before it has been claimed today", () => {
  assert.equal(canEarnDailyRewardedBonus({ rewardedBonusDate: "2026-12-01" }, "2026-12-02"), true);
});

test("completed rewarded view grants XP and a builder badge", () => {
  const result = grantDailyRewardedBonus({ xp: 30, unlockedBadges: [] }, "2026-12-01");
  assert.equal(result.granted, true);
  assert.equal(result.xpGranted, DAILY_REWARDED_XP);
  assert.equal(result.state.xp, 50);
  assert.deepEqual(result.state.unlockedBadges, [BUILDER_BADGE_ID]);
  assert.equal(result.state.rewardedBonusDate, "2026-12-01");
});

test("the daily bonus cannot be claimed twice", () => {
  const original = { xp: 50, rewardedBonusDate: "2026-12-01", unlockedBadges: [BUILDER_BADGE_ID] };
  const result = grantDailyRewardedBonus(original, "2026-12-01");
  assert.equal(result.granted, false);
  assert.equal(result.state, original);
  assert.equal(result.xpGranted, 0);
});

test("a new day permits another XP bonus without duplicating the badge", () => {
  const original = { xp: 50, rewardedBonusDate: "2026-12-01", unlockedBadges: [BUILDER_BADGE_ID] };
  const result = grantDailyRewardedBonus(original, "2026-12-02");
  assert.equal(result.granted, true);
  assert.equal(result.state.xp, 70);
  assert.deepEqual(result.state.unlockedBadges, [BUILDER_BADGE_ID]);
});
