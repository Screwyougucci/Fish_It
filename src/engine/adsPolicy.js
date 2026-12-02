export const AGE_GROUPS = ["under13", "teen", "adult", "unspecified"];
export const LESSONS_PER_INTERSTITIAL = 2;

export function canShowAdultBanner(ageGroup, adsEnabled, isPro = false) {
  return adsEnabled === true && ageGroup === "adult" && isPro !== true;
}

export function canShowAdultInterstitial(ageGroup, adsEnabled, isPro = false) {
  return adsEnabled === true && ageGroup === "adult" && isPro !== true;
}

export function shouldShowInterstitialAfterCompletion(completedSinceLastAd, interval = LESSONS_PER_INTERSTITIAL) {
  const completed = Math.max(0, Math.floor(Number(completedSinceLastAd) || 0));
  const every = Math.max(1, Math.floor(Number(interval) || LESSONS_PER_INTERSTITIAL));
  return completed + 1 >= every;
}
