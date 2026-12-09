export const AGE_GROUPS = ["under13", "teen", "adult", "unspecified"];
export const LESSONS_PER_INTERSTITIAL = 3;

export function canShowBanner(ageGroup, adsEnabled, isPro = false, familiesAdsEnabled = false) {
  if (adsEnabled !== true || isPro === true) return false;
  if (ageGroup === "adult" || ageGroup === "teen") return true;
  return familiesAdsEnabled === true && (ageGroup === "under13" || ageGroup === "unspecified");
}

export function canShowInterstitial(ageGroup, adsEnabled, isPro = false) {
  return adsEnabled === true && isPro !== true && ageGroup === "adult";
}

export function shouldShowInterstitialAfterCompletion(completedSinceLastAd, interval = LESSONS_PER_INTERSTITIAL) {
  const completed = Math.max(0, Math.floor(Number(completedSinceLastAd) || 0));
  const every = Math.max(1, Math.floor(Number(interval) || LESSONS_PER_INTERSTITIAL));
  return completed + 1 >= every;
}
