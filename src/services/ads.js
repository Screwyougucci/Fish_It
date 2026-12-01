import { canShowAdultBanner } from "../engine/adsPolicy";
import mobileAds, {
  AdsConsent,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

export const ADULT_ADS_ENABLED = process.env.EXPO_PUBLIC_ADULT_ADS_ENABLED === "true";
export const USE_TEST_ADS = process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS !== "false";

export const AD_UNIT_IDS = {
  banner: USE_TEST_ADS ? TestIds.ADAPTIVE_BANNER : process.env.EXPO_PUBLIC_ADMOB_BANNER_ID
};

export function canRequestAdsForAgeGroup(ageGroup) {
  return canShowAdultBanner(ageGroup, ADULT_ADS_ENABLED);
}

let adsInitialization;

export function initializeAdsAfterConsent(ageGroup) {
  if (!canRequestAdsForAgeGroup(ageGroup)) return Promise.resolve(false);

  if (!adsInitialization) {
    adsInitialization = (async () => {
      await AdsConsent.gatherConsent();
      const consent = await AdsConsent.getConsentInfo();
      if (!consent.canRequestAds) {
        adsInitialization = null;
        return false;
      }

      // Fish_It intentionally serves no ads to child, teen, or unknown-age users.
      // Adult ad requests are still limited to G-rated, non-personalized inventory.
      await mobileAds().setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.G,
        testDeviceIdentifiers: ["EMULATOR"]
      });
      await mobileAds().initialize();
      return true;
    })().catch((error) => {
      adsInitialization = null;
      throw error;
    });
  }
  return adsInitialization;
}
