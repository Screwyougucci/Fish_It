export const AGE_GROUPS = ["under13", "teen", "adult", "unspecified"];

export function canShowAdultBanner(ageGroup, adsEnabled) {
  return adsEnabled === true && ageGroup === "adult";
}
