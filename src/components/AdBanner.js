import React, { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

const TEST_BANNER_ID = TestIds.ADAPTIVE_BANNER;
const ADS_AUDIENCE = process.env.EXPO_PUBLIC_ADS_AUDIENCE;
let adsInitialization;

function initializeAdsAfterConsent() {
  if (!adsInitialization) {
    adsInitialization = (async () => {
      // Do not initialize or request ads until the publisher confirms the app's
      // intended audience. The child-directed flag is a legal declaration.
      if (!["children", "general"].includes(ADS_AUDIENCE)) {
        throw new Error("Set EXPO_PUBLIC_ADS_AUDIENCE to children or general after confirming the target audience.");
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
        // Fail closed if audience, consent, or SDK configuration is missing.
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
