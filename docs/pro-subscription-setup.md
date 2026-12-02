# Fish_It Pro — store and RevenueCat setup

Fish_It Pro's target price is **US$0.99 per month**. The app does not charge a hard-coded amount. Google Play or Apple provides the actual localized product price and displays the final renewal terms at checkout.

## Who must own the accounts

A parent or guardian needs to own and manage the developer/store publisher accounts and any AdMob publisher account because the developer is under 18. The adult must use their own legal name, accurate tax details, address, and payment account. Do not use another person's identity or enter a false age.

The adult should create the Google Play Console developer account and the RevenueCat account. They should own the Android app entry and subscription product in Play Console. For an iOS release, the adult must also own the Apple Developer and App Store Connect accounts.

## Google Play Console product

1. Open the Fish_It app in Google Play Console.
2. Go to **Monetize with Play → Products → Subscriptions**.
3. Create a subscription with product ID **`fishit_pro_monthly`**.
4. Add an **auto-renewing monthly base plan**.
5. Set the target U.S. price to **$0.99 USD/month**, then review the displayed regional prices.
6. Add the subscription description and benefits accurately:
   - Unlimited new lesson completions while active
   - No Fish_It ads while active
   - Extra mastery/review content and advanced project packs as those features become available
7. Activate the base plan and make the product available to the appropriate testing track.
8. Add the adult publisher's tester Google accounts under Play Console license testing / internal testing.

Do not advertise benefits that are not yet present in the live release. The app currently displays some future Pro benefits as planned; these must be implemented before a public release makes them purchase promises.

## RevenueCat configuration

1. The adult account holder creates a project in [RevenueCat](https://app.revenuecat.com/).
2. Add the Google Play app using Fish_It's Android package ID: **`com.screwyougucci.fishit`**.
3. Connect the Google Play service credentials following RevenueCat's official setup instructions.
4. Import or add the Play product **`fishit_pro_monthly`**.
5. Create an entitlement named exactly **`fishit_pro`**.
6. Attach `fishit_pro_monthly` to that entitlement.
7. Create a current offering with a monthly package that contains that product.
8. Copy the **public Android SDK key** into the app environment as `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`. Never put a RevenueCat secret API key in a mobile app.
9. For iOS, add the App Store app, import the matching subscription product, attach the same entitlement, create an offering, and use the public Apple SDK key as `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`.
10. Run an internal/closed test purchase with a tester account and verify that RevenueCat reports the active entitlement **`fishit_pro`**.

RevenueCat verifies purchase receipts and provides entitlement state to the app. Google Play or Apple processes the subscription and pays the publisher according to its own payout rules. RevenueCat does not replace the store account or the bank payout account.

## App configuration

The repository's `.env.example` lists the required public SDK keys. Copy it to a local `.env` file and add the keys. Do not commit `.env`.

The native billing SDK is included in the Android build, so a new native development build is needed after adding or changing native dependencies. Expo Go preview mode cannot complete real store purchases.

## Age and family settings

Fish_It is intended for all ages. The current in-app setting is self-selected and not verified age assurance. The implementation only initializes the subscription SDK or offers checkout on profiles marked **18 or older**. Under-18 and undisclosed-age profiles are directed to involve a parent or guardian; no purchase buttons are exposed in those profiles.

This conservative app gate does not replace accurate Play Console target-audience declarations, the store's family purchase settings, or legal/privacy review. A guardian must make the actual purchase using their own store/payment account and follow Google's family approval controls where applicable.

## Testing checklist

- [ ] Play product ID exactly matches `fishit_pro_monthly`
- [ ] Subscription base plan is monthly and auto-renewing
- [ ] U.S. price is $0.99; other countries display the store-localized price
- [ ] RevenueCat entitlement is exactly `fishit_pro`
- [ ] Monthly package is attached to the current offering
- [ ] Public SDK keys are used in the app; secret API keys stay server-side
- [ ] Test purchase activates the entitlement
- [ ] Cancelled / expired subscription removes Pro access after store state updates
- [ ] Restore Purchases works
- [ ] Active Pro users bypass the five-lesson cap and receive no Fish_It ads
- [ ] Free users still get five new lesson completions per UTC day
- [ ] No checkout or billing SDK initialization is exposed to under-18 or unknown-age profiles
- [ ] Price, monthly renewal, auto-renewal, and cancellation terms are clearly shown before purchase

## Revenue example

If the price is $0.99/month, gross recurring sales are $99 for 100 subscribers and $990 for 1,000 subscribers, before store fees, taxes, refunds, and other costs. Google Play's U.S. 2026 fee table lists 10% service fee plus a 5% billing fee for qualifying auto-renewing subscription transactions; the exact fee depends on the transaction's program and regional eligibility. A rough 15% deduction would leave about $0.84 per $0.99 subscription before taxes and other costs. This is an estimate, not guaranteed net income.

- [Google Play service fees](https://support.google.com/googleplay/android-developer/answer/112622)
- [Google Play subscription policy and disclosures](https://support.google.com/googleplay/android-developer/answer/9900533)
- [RevenueCat React Native installation](https://www.revenuecat.com/docs/getting-started/installation/reactnative)
- [RevenueCat Expo setup](https://www.revenuecat.com/docs/getting-started/installation/expo)
