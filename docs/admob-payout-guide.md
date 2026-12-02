# Fish_It AdMob earnings and payout setup

This guide explains how money from Fish_It's ads reaches the publisher. It is not a promise of earnings.

## How the money is earned

AdMob does not pay a fixed amount per download, account, lesson, or XP point. Advertisers pay for eligible advertising activity. AdMob reports estimated earnings, then adjusts them for invalid activity before monthly earnings are finalized.

A useful estimate is:

`estimated revenue = (ad impressions / 1,000) × eCPM`

eCPM is the effective revenue per 1,000 impressions. It changes based on ad format, country, advertiser demand, season, user audience, and fill rate.

Example only: if Fish_It records 20,000 valid impressions at a hypothetical $1.50 eCPM, that would estimate to $30 before final adjustments. It is not a guaranteed rate.

Do not ask learners to click ads, tap them to help the app, or repeatedly refresh an ad. Invalid traffic can be removed from earnings and may restrict the account.

## Who receives the money

AdMob publishers must be at least 18. If the developer is under 18, a parent or guardian must apply using their own Google Account. Google issues payments in that adult's name. The adult needs to manage their own accurate identity, tax, address, and bank/payment information. Do not create an account using someone else's identity or pretend the developer is 18.

## Set up the publisher account

The parent or guardian who is the publisher should:

1. Visit [Google AdMob](https://admob.google.com/) and sign in using their own Google Account.
2. Complete the publisher application and select the correct individual or organization account type.
3. Enter their real legal name, mailing address, phone, and payment profile details.
4. Complete any tax information, identity verification, and address PIN verification requested by Google.
5. Add an available payment method for their country.

The account holder's payee name must match their legal/banking information. An individual payment profile is paid in the account holder's name.

## Connect Fish_It

1. Publish Fish_It to a supported app store when it is ready for users. AdMob can hold an unpublished test app during development, but full ad serving requires supported-store linking and an app-readiness review.
2. In AdMob, go to Apps → Add app and add the Android app. Use Fish_It's actual Android package/application ID.
3. Create a Banner ad unit for the Android app.
4. Copy the AdMob Android App ID and Banner Ad Unit ID into the app's native configuration and environment:
   - `EXPO_PUBLIC_ADULT_ADS_ENABLED=true` only after the adult-only ad path and applicable policy requirements are reviewed.
   - `EXPO_PUBLIC_ADS_USE_TEST_IDS=false` only when production IDs are configured.
   - `EXPO_PUBLIC_ADMOB_BANNER_ID=...` for the real banner unit.
   - Replace the sample App IDs in `app.json` with the real Android/iOS app IDs.
5. Build a new native Android app after changing native AdMob App ID configuration. An Expo JavaScript reload is not enough for a native App ID change.
6. Test with Google's test ads/test mode first. Test traffic is not paid traffic. Do not click production ads yourself.

## Fish_It's current all-ages approach

- Under-18 and unknown-age selections receive no ads in the current product design.
- Adult selections can receive a small number of clearly labeled, non-personalized, G-rated banner placements.
- No ads appear during active lessons or quizzes.
- No full-screen ad wall, rewarded XP system, or ad-based lesson unlock is planned.
- The age-group screen is self-selected; it is not verified age assurance. Keep the Play Console target-audience declaration accurate. If the product later serves ads to children or users of unknown age, use the Families-compliant ad SDK and format requirements that apply at that time.

## How and when Google pays

AdMob uses a monthly payment cycle. Estimated earnings are finalized early in the following month. In a U.S.-dollar account, the payment threshold is $100 USD. If the finalized balance reaches the threshold and there are no payment holds, Google normally issues payment around the 21st of the month. A balance below the threshold rolls forward.

For example, eligible earnings accumulated in June are usually finalized in early July and paid around July 21 if the account is fully verified and the threshold is met.

Check the actual account's Payments section for the current balance, verification tasks, payment method, and transaction status.

## Official references

- [AdMob age requirements](https://support.google.com/admob/answer/2785008)
- [AdMob getting started guide](https://support.google.com/admob/answer/15948559)
- [AdMob payment cycle and thresholds](https://support.google.com/admob/answer/2772140)
- [AdMob payment thresholds](https://support.google.com/admob/answer/2772208)
- [Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)
