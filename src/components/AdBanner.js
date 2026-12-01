import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { AD_UNIT_IDS, initializeAdsAfterConsent } from "../services/ads";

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

  if (!ready || failed || !AD_UNIT_IDS.banner) return null;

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
