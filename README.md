# Fish_It

Fish_It is a beginner-friendly coding education app built with React Native and Expo. Its learning experience uses guided course paths, quiz-first lessons, XP, streaks, and hands-on practice.

## Current app features

- Eight language and technical tracks: Python, HTML, CSS, JavaScript, Go, Ruby, Rust, and Cybersecurity
- Five career programs: Developer Foundations, Frontend, Backend, Mobile Apps, and Full Stack
- Visual developer skill tree with career branches, stage groupings, prerequisite locks, completion states, and per-path progress
- Guided course paths with sequential lesson unlocking, staged skill progression, advanced milestones, and capstone projects
- Career programs that progress from beginner concepts to portfolio-ready builds
- Personal project workspace: create, edit, delete, track status, list technologies, and save project notes or code
- Eight-question mastery checks for every lesson, with a visible key idea, randomized question/answer order, a 75% first-try pass threshold, helpful hints, retries, explanations, applied scenarios, expected-result checks, and expandable coding practice
- Editable starter-code area and clear feedback when the secure code runner is not connected
- XP rewards and daily streak tracking; XP is a learning score, not a currency or a way to purchase access
- Microlearning lesson flow: learn a concept, study a worked example, complete an eight-question mastery quiz, and try a hands-on mission
- 75% first-try mastery requirement; retries support learning but do not raise the first-try score
- Local saved quiz sessions so learners can resume a lesson
- Free plan: five new lesson completions per day across all courses. Replaying completed lessons does not use a daily slot. The allowance refreshes at midnight UTC so guest and signed-in limits use the same reset boundary.
- First-launch age-group screen with choices for under 13, 13–17, 18+, and prefer not to say
- Guest mode with progress and personal projects saved locally on the device
- Signed-in project cloud sync with per-user row-level security
- Supabase email/password accounts and Google OAuth integration
- Cloud progress synchronization for signed-in learners
- Help center and community forum UI
- Forum topic filtering, safety filters that hold suspicious posts for moderator review, and user-submitted reports
- Adult-only, non-personalized AdMob banner placements on the home and course-path screens plus a spaced interstitial after two successful lesson completions; no ads during active lessons, no rewarded XP ads, and no forced 15-second ad timer. Ads are disabled by default
- Fish_It Pro subscription screen and RevenueCat entitlement integration for a target price of $0.99/month; store product and API keys still need publisher setup
- Dark black and toxic-green visual theme

## Run locally

Requirements: Node.js 20.19.4 or newer.

```powershell
npm install
npx expo prebuild
npx expo run:android
```

This project includes native AdMob code, so **Expo Go is not supported**. Build and install the Android development app with `npx expo run:android`; for later sessions, start Metro with `npx expo start` and open the installed development build. Native Google OAuth uses the `fishit://auth/callback` deep-link scheme.

## Backend setup (Supabase)

1. Create a Supabase project.
2. Run the complete, rerunnable SQL in `supabase/schema.sql` using the Supabase SQL Editor. This creates the `user_projects` table and updates forum publishing/filter policies.
3. Run `supabase/daily_lesson_cap.sql` after the main schema. It creates the private daily usage table and server-side RPCs used to enforce the five-lesson allowance across a signed-in learner's devices.
4. Copy `.env.example` to `.env` and fill in the project URL and anon/public key. Advertising is disabled by default. Keep `EXPO_PUBLIC_ADULT_ADS_ENABLED=false` and `EXPO_PUBLIC_ADS_USE_TEST_IDS=true` during development.
5. Enable Email authentication in Supabase.
6. Enable Google as an OAuth provider and configure the Google client credentials in Supabase.
7. Add `fishit://auth/callback` to the allowed redirect URLs in Supabase.
8. Restart Expo after changing environment variables.

Only the Supabase anon/public key belongs in the mobile app. Never put a service-role key, database password, OAuth client secret, or other server secret in the app or Git repository.

Email/password signup asks for a username, email, and password. Supabase handles password storage and email verification. Google sign-in creates a profile record. Guest progress stays on the current device; signed-in progress can sync through the RLS-protected `user_progress` table.

## Age groups and advertising

Fish_It is designed for learners of all ages. On first launch, a neutral age-group screen asks the learner to select **Under 13**, **13–17**, **18 or older**, or **Prefer not to say**. No exact birthday is requested. This selection is stored locally and can be changed in Account settings. Choosing any age group leaves all core courses and lessons available.

The current implementation deliberately uses a conservative ad policy:
- Under-13, teen, and undisclosed-age learners receive **no ads**.
- Only learners who select 18 or older are eligible for one non-personalized, G-rated banner placement on the home screen/course-path screens and a full-screen interstitial after every two successful lesson completions at a natural break. Ads may not always fill. The active lesson and mastery quiz screens contain no ads.
- There is no fixed 15-second ad timer: the ad network controls creative duration and dismiss behavior. Ads do not unlock content, and users are never asked to click an ad.
- Adult banner ads are disabled unless `EXPO_PUBLIC_ADULT_ADS_ENABLED=true`. Keep this false until the Play Console target-audience declaration, privacy disclosures, UMP consent, publisher account, and production ad units have been reviewed.
- Development uses Google's official test banner unit when `EXPO_PUBLIC_ADS_USE_TEST_IDS=true`. Set it to false only after configuring a real `EXPO_PUBLIC_ADMOB_BANNER_ID`. The sample Android/iOS app IDs in `app.json` must also be replaced before release.
- A self-selected age group is not verified age assurance. It is a conservative product control, not a substitute for applicable legal review or platform compliance.

Google Play's Families policy requires a neutral age screen for mixed child-and-older-audience apps and requires ads shown to children or users of unknown age to come exclusively from Families Self-Certified Ads SDK versions. This app currently avoids that ad path by not showing ads to under-18 or undisclosed-age users. Before publishing, verify the target-audience declaration and all applicable policies; don't enable ads merely to make test units appear. See the [Google Play Families policy](https://support.google.com/googleplay/android-developer/answer/9893335) and the [Families Self-Certified Ads SDK list](https://support.google.com/googleplay/android-developer/answer/9900633).

## How Fish_It can make money

Fish_It has a daily free-lesson cap and adult-only banner placements, but it does **not** have production advertising revenue or live subscription checkout configured yet. Google test ads do not pay the developer. The planned model is:

1. **Free plan:** five new lesson completions per day. Each lesson now takes about 10–15 minutes and includes eight questions plus a practice mission. Previously completed lessons can be replayed without using another daily slot. XP remains a progress score, never a currency.
2. **Adult-only advertising:** one standard banner is eligible on the home screen and one on each course-path screen for learners who select 18+. No ads interrupt active quizzes. Banners pay for valid impressions, but revenue depends on real traffic, ad fill, geography, and advertiser demand. A small audience may earn very little, so ads alone cannot be assumed to cover hosting costs.
3. **Fish_It Pro:** the target price is $0.99/month. Pro removes the daily lesson cap and Fish_It ads, with extra mastery/review packs, project challenges, and offline packs planned. The app now has a RevenueCat integration for the `fishit_pro` entitlement, but store products, SDK keys, test purchases, and live checkout are not configured yet. Do not call Pro sales live until the Play Console/RevenueCat setup and purchase tests pass.
4. **School or club plans:** a later educator version could offer class progress views and group management to schools, libraries, and coding clubs.

Subscriptions and purchases must use the appropriate Apple/Google billing systems, have clear renewal/cancellation terms, and be age-appropriate. Do not build a fake purchase button or promise that payments work until purchase validation and backend entitlements are implemented and tested.

AdMob publishers must be at least 18. If the developer is under 18, a parent or guardian must apply using their own Google Account and receive payments in their own name.

## Important: code execution

The app does **not** execute learner code yet. The lesson checker deliberately reports that the runner is unavailable until a secure execution service is connected. Never execute arbitrary learner code directly inside the mobile app or an unrestricted application server.

The next backend milestone is an isolated runner with per-language containers, strict CPU/memory/time limits, no network access by default, request quotas, and abuse monitoring.

## Forum and moderation

The forum uses Supabase tables with Row Level Security. Signed-in learners can submit posts, but ordinary posts publish immediately. Basic filters hold posts that appear to contain personal contact details, exposed secrets, excessive links, or obvious spam in a `pending` queue. Learners can report any published post, and moderators can review held posts and reports, then publish, reject, or remove content. These pattern-based checks are a first safety layer, not a complete moderation system; manual reporting and active moderator coverage are still necessary. Moderator access is controlled by the trusted Supabase `app_metadata.role = moderator` claim; never grant this role from client-editable user metadata.

## Current limitations

- All current lessons are presented as eight-question mastery checks. Introductory tracks use authored question banks; other lessons combine their existing knowledge question with lesson-specific mission, concept, expected-result, debugging, verification, and learning-strategy questions. These generated application prompts still need editorial review as the curriculum grows. A learner must answer at least 6 of 8 correctly on the first attempt to pass; retries are encouraged but do not inflate the mastery score.
- The age-group choice is self-selected and stored locally; it is not verified age assurance.
- Advertising defaults to off. Production AdMob app IDs, banner unit, account, consent messages, and policy review are not configured.
- Subscription UI and RevenueCat integration are committed, but the Play Console product, RevenueCat offering/entitlement, public SDK keys, and test purchase verification are not configured. The daily cap currently limits use; it does not itself collect payment.
- The lesson editor is a basic multiline input, not yet a syntax-highlighting editor.
- The secure code runner is not connected, so code snippets can be saved in projects but cannot be executed inside Fish_It yet.
- The in-app moderator queue is available only to trusted accounts with `app_metadata.role = moderator`; role assignment is a manual Supabase admin task.
- Streak calendar visualization and reminder notifications are not implemented.
- Career paths are a structured curriculum, not yet a complete professional certification or a substitute for building many real projects.
- Apple/Google store release configuration and privacy/legal documents are still required.

## Tests

```powershell
npm test
```

GitHub Actions runs unit tests, exports the Android JavaScript bundle, and validates Expo's Android native config plugins on feature-branch pushes and pull requests to `main`.

## Project layout

- `App.js` — app navigation, age-group screen, accounts, learning screens, help, and forum UI
- `src/components/AudienceGate.js` — neutral all-ages setting
- `src/components/LearningPath.js` — guided lesson path, daily allowance, and adult banner placement
- `src/components/QuizLesson.js` — eight-question mastery lesson experience
- `src/components/DailyLimitScreen.js` — daily free-lesson limit screen
- `src/components/LessonComplete.js` — lesson completion screen
- `src/components/AdBanner.js` — optional adult-only banner
- `src/services/ads.js` — consent, adult-only banner/interstitial requests, and ad cadence
- `src/services/subscriptions.js` — RevenueCat SDK setup, Pro package purchase, and entitlement checks
- `src/components/ProScreen.js` — Fish_It Pro paywall/restore screen
- `docs/pro-subscription-setup.md` — Google Play and RevenueCat configuration
- `src/engine/lessonQuiz.js` — eight-question generation, quiz normalization, and answer checking
- `src/engine/dailyLessonCap.js` — guest daily lesson allowance
- `supabase/daily_lesson_cap.sql` — server-side daily allowance for signed-in learners
- `docs/admob-payout-guide.md` — publisher setup, revenue estimates, verification, and payout guide
- `src/lessons/quizBanks.js` — expanded introductory question banks
- `src/components/SkillTree.js` — visual career skill tree screen
- `src/lessons/advancedCareerLessons.js` — intermediate and advanced career curriculum
- `src/engine/skillTree.js` — prerequisite-aware skill tree and progress calculations
- `src/lessons/lessons.js` — language tracks and starter lesson content
- `src/lessons/extraLessons.js` — intermediate language and defensive-security lessons
- `src/lessons/careerPaths.js` — staged developer career programs
- `src/engine/checker.js` — code lesson output checks and legacy quiz checks
- `src/engine/streaks.js` — local-day streak calculation
- `src/services/auth.js` — Supabase email and Google authentication
- `src/services/progressSync.js` — cloud progress synchronization
- `src/services/community.js` — forum operations, filters, and reporting
- `src/services/projects.js` — per-user cloud project storage
- `src/engine/projects.js` — project validation and IDs
- `src/engine/forumFilters.js` — automatic forum safety filters
- `supabase/schema.sql` — database schema and Row Level Security policies
