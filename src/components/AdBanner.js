import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { ADULT_ADS_ENABLED, AD_UNIT_IDS, initializeAdsAfterConsent } from "../services/ads";

export default function AdBanner({ ageGroup, isPro = false }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    setReady(false);
    setFailed(false);
    if (ageGroup !== "adult" || !ADULT_ADS_ENABLED || isPro) return () => { mounted = false; };

    initializeAdsAfterConsent(ageGroup, isPro)
      .then((allowed) => { if (mounted && allowed) setReady(true); })
      .catch(() => { if (mounted) setFailed(true); });

    return () => { mounted = false; };
  }, [ageGroup, isPro]);

  if (ageGroup !== "adult" || !ADULT_ADS_ENABLED || isPro || !ready || failed || !AD_UNIT_IDS.banner) return null;

  return (
    <View style={{ alignItems: "center", minHeight: 50, justifyContent: "center", marginTop: 8 }}>
      <BannerAd
        unitId={AD_UNIT_IDS.banner}
        size={BannerAdSize.BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}
