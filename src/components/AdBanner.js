import React, { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

// Keep Google's public demo ID in all builds until Fish_It has reviewed IDs.
const TEST_BANNER_ID = TestIds.ADAPTIVE_BANNER;
let adsInitialization;

function initializeAdsAfterConsent() {
  if (!adsInitialization) {
    adsInitialization = (async () => {
      // UMP checks consent and shows a configured privacy form when required.
      await AdsConsent.gatherConsent();
      const consent = await AdsConsent.getConsentInfo();
      if (!consent.canRequestAds) throw new Error("Ad consent does not allow ad requests.");

      await mobileAds().setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.G,
        tagForChildDirectedTreatment: true,
        testDeviceIdentifiers: ["EMULATOR"]
      });
      await mobileAds().initialize();
    })();
  }
  return adsInitialization;
}

export default function AdBanner() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    initializeAdsAfterConsent()
      .then(() => { if (mounted) setReady(true); })
      .catch(() => {
        // Fail closed: do not request ads if consent or SDK setup fails.
        if (mounted) setFailed(true);
      });
    return () => { mounted = false; };
  }, []);

  if (!ready || failed) return null;

  return (
    <View style={{ alignItems: "center", minHeight: 50, justifyContent: "center", marginTop: 8 }}>
      <BannerAd
        unitId={TEST_BANNER_ID}
        size={BannerAdSize.BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}
