export const DAILY_REWARDED_XP = 20;
export const BUILDER_BADGE_ID = "rewarded-builder";

export function canEarnDailyRewardedBonus(state = {}, dateKey) {
  return Boolean(dateKey) && state.rewardedBonusDate !== dateKey;
}

export function grantDailyRewardedBonus(state = {}, dateKey) {
  if (!canEarnDailyRewardedBonus(state, dateKey)) {
    return { state, granted: false, xpGranted: 0, badgeUnlocked: false };
  }

  const badges = Array.isArray(state.unlockedBadges) ? state.unlockedBadges : [];
  const badgeUnlocked = !badges.includes(BUILDER_BADGE_ID);
  return {
    granted: true,
    xpGranted: DAILY_REWARDED_XP,
    badgeUnlocked,
    state: {
      ...state,
      xp: (Number(state.xp) || 0) + DAILY_REWARDED_XP,
      rewardedBonusDate: dateKey,
      unlockedBadges: badgeUnlocked ? [...badges, BUILDER_BADGE_ID] : badges
    }
  };
}
