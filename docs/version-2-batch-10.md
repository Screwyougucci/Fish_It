# Fish_It v2 — ten-change release batch

The team will complete the ten changes below on one feature branch, run the full CI suite, review the diff, and only then create a new Android release build. Do not publish an APK after every individual change.

## Learning quality
- [ ] 1. Replace generic filler quiz prompts with lesson-specific, editorially reviewed question banks across the full curriculum.
- [x] 2. Add a clear mastery score and a 75% first-try pass threshold; XP remains separate from mastery.
- [ ] 3. Add a missed-question review round with explanations and a chance to demonstrate the concept again.
- [x] 4. Vary question order and answer positions without changing correct answers.
- [ ] 5. Save an in-progress lesson locally so closing the app does not erase quiz progress.
- [ ] 6. Add a real lesson structure: concept, worked example, predict-the-result, debugging task, and small build mission.
  
## Free plan and monetization
- [x] 7. Align guest and signed-in daily cap boundaries to UTC; server-side counting and retry handling remain active. Cross-device enforcement still requires the Supabase migration.
- [ ] 8. Keep ad placements limited and clearly labeled; adult-only placements remain disabled until the publisher account, real ad unit IDs, consent, and policy review are ready.
- [ ] 9. Add reliable revenue/placement diagnostics and a release checklist; never reward ad clicks or put ads inside active quizzes.
  
## Release quality
- [ ] 10. Expand automated tests, audit the Android native configuration, update release notes, and produce the new Android build only after the other nine changes pass.

## Monetization facts
- AdMob pays the verified publisher/payee account, not per lesson completed. Earnings are driven by valid ad impressions/clicks and eCPM.
- In the United States, the AdMob payment threshold is $100 USD; payouts are normally issued around the 21st after monthly earnings are finalized, provided verification and payment setup are complete.
- The AdMob publisher must be 18 or older. If the app developer is under 18, a parent or guardian must apply using their own Google Account and receive payments in their own name.
- Google Play Families requirements apply to ads shown to children or users of unknown age. Fish_It currently plans no ads for under-18 or unknown-age selections and must not turn on child ads without a Families-compliant implementation.
- Test ad units and test-app traffic do not earn money.

## Current release base
- PR #7: `feature/daily-cap-deep-learning`
- Base commit: `369f3751c2cbc7f0207f0ff7078896bd8eb87fef`
- This batch is a new branch so the earlier draft PRs remain unchanged.
