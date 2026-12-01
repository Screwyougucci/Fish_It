import React, { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  MaxAdContentRating,
  TestIds
} from "react-native-google-mobile-ads";

// Use Google's public demo banner ID on every build until Fish_It has
// reviewed production IDs and a release-specific advertising configuration.
const TEST_BANNER_ID = TestIds.ADAPTIVE_BANNER;

export default function AdBanner() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function prepareAds() {
      try {
        // UMP checks consent each launch and displays a configured privacy
        // message when Google determines one is required.
        await AdsConsent.gatherConsent();
        const consent = await AdsConsent.getConsentInfo();
        if (!consent.canRequestAds) {
          if (mounted) setFailed(true);
          return;
        }

        await mobileAds().setRequestConfiguration({
          maxAdContentRating: MaxAdContentRating.G,
          tagForChildDirectedTreatment: true,
          tagForUnderAgeOfConsent: true,
          testDeviceIdentifiers: ["EMULATOR"]
        });
        await mobileAds().initialize();
        if (mounted) setReady(true);
      } catch {
        // Fail closed: do not request ads if consent or SDK setup fails.
        if (mounted) setFailed(true);
      }
    }

    prepareAds();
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
