# Fish_It advertising and age-safety setup

Fish_It uses a neutral age-selection screen and applies conservative ad placements by selected audience. The age choice is self-reported; it is not identity or age verification.

## Current app behavior

- Fish_It Pro users do not receive ads.
- Adult learners may receive non-personalized banners and an interstitial after every three successfully completed new lessons.
- Teen learners may receive non-personalized, G-rated banners only. No teen interstitials are requested.
- Under-13 and "Prefer not to say" learners receive no ad requests unless the Families ads feature flag is enabled. When enabled, requests use child-directed treatment and G-rated inventory. These audiences receive banners only, never full-screen interstitials.
- Consent is gathered before the Mobile Ads SDK is initialized.
- The app uses test ad units by default. Do not switch to live ad units until the publisher setup and policy review are complete.

## Environment flags

```env
EXPO_PUBLIC_ADS_ENABLED=true
EXPO_PUBLIC_FAMILIES_ADS_ENABLED=false
EXPO_PUBLIC_ADS_USE_TEST_IDS=true
```

Set `EXPO_PUBLIC_FAMILIES_ADS_ENABLED=true` only after the publisher has verified the exact installed ads SDK and every ad source/mediation adapter against the current Google Play Families Self-Certified Ads SDK requirements, and completed the required AdMob and Play Console configuration. If that verification is incomplete, leave it false; under-13 and unknown-age ad requests remain disabled.

For live inventory, configure `EXPO_PUBLIC_ADS_USE_TEST_IDS=false` and provide the production banner/interstitial unit IDs. Keep the app IDs and publisher account under the control of an adult publisher/account owner, with correct legal, tax, privacy, consent, and payout details.

## Required publisher-side checks

1. Declare the app's actual target audience in Play Console. Do not choose an audience merely to unlock ad inventory.
2. Review the current Families Self-Certified Ads SDK list and verify the exact SDK versions and mediation sources shipped in the app. A package name alone is not proof that every adapter or version is eligible.
3. For children and users of unknown age, ensure every served ad source is Families-compliant, use child-directed ad treatment, disable personalized advertising/interest-based advertising/remarketing, and enforce a G content rating.
4. For teens, keep personalized ads disabled and restrict sensitive ad categories in the AdMob account. The app currently applies a G maximum content rating as an additional conservative limit.
5. Review the actual creatives, associated offers, consent disclosures, privacy policy, data collection, and any third-party mediation configuration before release.
6. Test each age selection on a development build using test ads. Confirm no child/unknown-age interstitial requests are made and Pro remains ad-free.

Google's rules and the certified SDK/version list can change. Recheck the current official guidance before each release:
- Google Play Families Self-Certified Ads SDK Program: https://support.google.com/googleplay/android-developer/answer/9900633
- Families Self-Certified Ads SDK participation and version list: https://support.google.com/googleplay/android-developer/answer/12955712
- AdMob Families policy guidance: https://support.google.com/admob/answer/6223431
- Google Play Ads policy: https://support.google.com/googleplay/android-developer/answer/9857753

## Ad placement principles

Interstitials are not shown after every lesson. They are considered only at a natural break after three completed new lessons, and only for adult profiles. The app does not impose a 15-second non-dismissible timer; the ad format and dismissal behavior must comply with the current store policies and network requirements. If no eligible ad is ready, the learner continues without interruption.
