import React, { useEffect, useState } from "react";
import { View } from "react-native";
import mobileAds, {
  AdsConsent,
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
    async function prepareAds() {
      try {
        // UMP checks the user's consent state on each app launch and displays
        // a configured privacy form when Google determines one is required.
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
        // Fail closed: never request an ad if consent/setup cannot be checked.
        if (mounted) setFailed(true);
      }
    }
    prepareAds();
    return () => { mounted = false; };
  }, []);
