import mobileAds, {
  AdsConsent,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

export const ADS_AUDIENCE = process.env.EXPO_PUBLIC_ADS_AUDIENCE;
export const USE_TEST_ADS = process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS !== "false";

export const AD_UNIT_IDS = {
  banner: USE_TEST_ADS ? TestIds.ADAPTIVE_BANNER : process.env.EXPO_PUBLIC_ADMOB_BANNER_ID,
  interstitial: USE_TEST_ADS ? TestIds.INTERSTITIAL : process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID,
  rewarded: USE_TEST_ADS ? TestIds.REWARDED : process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID
};

let adsInitialization;

export function initializeAdsAfterConsent() {
  if (!adsInitialization) {
    adsInitialization = (async () => {
      if (!["children", "general"].includes(ADS_AUDIENCE)) {
        throw new Error("Ads are disabled until the app's intended audience is confirmed.");
      }

      await AdsConsent.gatherConsent();
      const consent = await AdsConsent.getConsentInfo();
      if (!consent.canRequestAds) throw new Error("Ad consent does not allow ad requests.");

      const requestConfiguration = {
        maxAdContentRating: MaxAdContentRating.G,
        testDeviceIdentifiers: ["EMULATOR"]
      };
      if (ADS_AUDIENCE === "children") {
        requestConfiguration.tagForChildDirectedTreatment = true;
      }

      await mobileAds().setRequestConfiguration(requestConfiguration);
      await mobileAds().initialize();
    })().catch((error) => {
      // Permit a later retry if consent was temporarily unavailable.
      adsInitialization = null;
      throw error;
    });
  }
  return adsInitialization;
}
