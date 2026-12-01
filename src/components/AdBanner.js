import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import mobileAds, {
  BannerAd,
  BannerAdSize,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

// Google's public demo banner ID is deliberately used on every build until
// Fish_It has its own reviewed AdMob account and production ad-unit IDs.
const TEST_BANNER_ID = TestIds.ADAPTIVE_BANNER;

export default function AdBanner() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    mobileAds()
      .setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.G,
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
        testDeviceIdentifiers: ["EMULATOR"]
      })
      .then(() => mobileAds().initialize())
      .then(() => {
        if (mounted) setReady(true);
      })
      .catch(() => {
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
