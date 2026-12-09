import AsyncStorage from "@react-native-async-storage/async-storage";
import { canShowBanner, canShowInterstitial, shouldShowInterstitialAfterCompletion } from "../engine/adsPolicy";
import { normalizeAdDiagnostic } from "../engine/adDiagnostics";
import mobileAds, {
  AdsConsent,
  AdEventType,
  InterstitialAd,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

export const ADS_ENABLED =
  process.env.EXPO_PUBLIC_ADS_ENABLED === "true" ||
  process.env.EXPO_PUBLIC_ADULT_ADS_ENABLED === "true";
export const FAMILIES_ADS_ENABLED = process.env.EXPO_PUBLIC_FAMILIES_ADS_ENABLED === "true";
export const ADULT_ADS_ENABLED = ADS_ENABLED;
export const USE_TEST_ADS = process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS !== "false";
export const AD_UNIT_IDS = {
  banner: USE_TEST_ADS ? TestIds.ADAPTIVE_BANNER : process.env.EXPO_PUBLIC_ADMOB_BANNER_ID,
  interstitial: USE_TEST_ADS ? TestIds.INTERSTITIAL : process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID
};

const INTERSTITIAL_COUNT_KEY = "fishit-interstitial-completion-count-v2";

export function recordAdDiagnostic(event) {
  const normalized = normalizeAdDiagnostic(event);
  if (!normalized) return;
  if (__DEV__) console.info("[Fish_It ads]", normalized);
}

let adsInitialization;
let interstitialAd = null;
let interstitialLoaded = false;
let interstitialLoading = false;
let interstitialUnsubscribers = [];

export function canRequestAdsForAgeGroup(ageGroup, isPro = false) {
  return canShowBanner(ageGroup, ADS_ENABLED, isPro, FAMILIES_ADS_ENABLED);
}

export async function initializeAdsAfterConsent(ageGroup, isPro = false, placement = "home_banner") {
  if (!canRequestAdsForAgeGroup(ageGroup, isPro)) return false;

  const childOrUnknown = ageGroup === "under13" || ageGroup === "unspecified";
  recordAdDiagnostic({ placement, format: "banner", outcome: "request_started" });

  await AdsConsent.gatherConsent();
  const consent = await AdsConsent.getConsentInfo();
  if (!consent.canRequestAds) {
    recordAdDiagnostic({ placement, format: "banner", outcome: "consent_denied" });
    return false;
  }
  recordAdDiagnostic({ placement, format: "banner", outcome: "consent_ready" });

  // Unknown-age and under-13 requests receive child-directed treatment and G-rated inventory.
  // Every banner request is also explicitly non-personalized.
  await mobileAds().setRequestConfiguration({
    maxAdContentRating: MaxAdContentRating.G,
    tagForChildDirectedTreatment: childOrUnknown,
    testDeviceIdentifiers: ["EMULATOR"]
  });

  if (!adsInitialization) {
    adsInitialization = mobileAds().initialize().then(() => true).catch((error) => {
      adsInitialization = null;
      throw error;
    });
  }

  const ready = await adsInitialization;
  // Full-screen ads are adult-only; children, unknown-age learners, and teens see banners only.
  if (ready && ageGroup === "adult") preloadLessonInterstitial();
  return ready;
}

function clearInterstitialListeners() {
  interstitialUnsubscribers.forEach((unsubscribe) => {
    try { unsubscribe(); } catch (_) {}
  });
  interstitialUnsubscribers = [];
}

export function preloadLessonInterstitial() {
  if (!ADS_ENABLED || !AD_UNIT_IDS.interstitial || interstitialLoaded || interstitialLoading) return;
  interstitialLoading = true;
  interstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial, {
    requestNonPersonalizedAdsOnly: true
  });

  const ad = interstitialAd;
  interstitialUnsubscribers.push(
    ad.addAdEventListener(AdEventType.LOADED, () => {
      recordAdDiagnostic({ placement: "lesson_interstitial", format: "interstitial", outcome: "load_success" });
      interstitialLoaded = true;
      interstitialLoading = false;
    }),
    ad.addAdEventListener(AdEventType.ERROR, (error) => {
      recordAdDiagnostic({ placement: "lesson_interstitial", format: "interstitial", outcome: "load_failure", errorCode: String(error?.code || "unknown") });
      interstitialLoaded = false;
      interstitialLoading = false;
      clearInterstitialListeners();
      interstitialAd = null;
    })
  );
  ad.load();
}

async function shouldServeNextInterstitial() {
  let completed = 0;
  try {
    completed = Math.max(0, Number(await AsyncStorage.getItem(INTERSTITIAL_COUNT_KEY)) || 0);
  } catch (_) {}

  if (!shouldShowInterstitialAfterCompletion(completed)) {
    try { await AsyncStorage.setItem(INTERSTITIAL_COUNT_KEY, String(completed + 1)); } catch (_) {}
    return false;
  }

  try { await AsyncStorage.setItem(INTERSTITIAL_COUNT_KEY, "0"); } catch (_) {}
  return true;
}

export async function showLessonInterstitialAfterCompletion({ ageGroup, isPro = false }) {
  if (!canShowInterstitial(ageGroup, ADS_ENABLED, isPro)) return false;
  const due = await shouldServeNextInterstitial();
  if (!due) return false;

  if (!interstitialAd || !interstitialLoaded) {
    preloadLessonInterstitial();
    return false;
  }

  const ad = interstitialAd;
  recordAdDiagnostic({ placement: "lesson_interstitial", format: "interstitial", outcome: "show_started" });
  interstitialAd = null;
  interstitialLoaded = false;
  interstitialLoading = false;
  clearInterstitialListeners();

  return new Promise((resolve) => {
    let settled = false;
    const finish = (shown) => {
      if (settled) return;
      settled = true;
      unsubscribeClosed();
      unsubscribeError();
      recordAdDiagnostic({ placement: "lesson_interstitial", format: "interstitial", outcome: shown ? "show_closed" : "show_failure" });
      preloadLessonInterstitial();
      resolve(shown);
    };
    const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => finish(true));
    const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, () => finish(false));
    ad.show().catch(() => finish(false));
  });
}

export function resetAdStateForTests() {
  clearInterstitialListeners();
  interstitialAd = null;
  interstitialLoaded = false;
  interstitialLoading = false;
  adsInitialization = null;
}
