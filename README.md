# Fish_It

Fish_It is a beginner-friendly coding education app built with React Native and Expo. Its learning experience uses a guided, gamified course path with short lessons, quizzes, XP, and streaks.

## Current app features

- Eight language and technical tracks: Python, HTML, CSS, JavaScript, Go, Ruby, Rust, and Cybersecurity
- Five career programs: Developer Foundations, Frontend, Backend, Mobile Apps, and Full Stack
- Visual developer skill tree with five career branches, stage groupings, prerequisite locks, completion states, and per-path progress
- Advanced career curriculum: three additional intermediate/advanced lessons per career path covering testing, code review, CI, TypeScript, performance, component testing, database transactions/indexes, observability, offline-first mobile, accessibility, release quality, API contracts, deployment, and system design
- Guided course paths with sequential lesson unlocking, staged skill progression, advanced milestones, and capstone projects
- Career programs that progress from absolute beginner concepts to portfolio-ready builds
- Personal project workspace: create, edit, delete, track status, list technologies, and save project notes or code
- Editable starter-code area and quiz feedback
- XP rewards and daily streak tracking
- Guest mode with progress and personal projects saved locally on the device
- Signed-in project cloud sync with per-user row-level security
- Supabase email/password accounts and Google OAuth integration
- Cloud progress synchronization for signed-in learners
- Help center and community forum UI
- Forum topic filtering, immediate publishing for ordinary posts, automatic safety filters that hold suspicious posts for moderator review, and user-submitted reports
- Google AdMob banner integration using Google's official test ad units during development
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
2. Run the complete, rerunnable SQL in `supabase/schema.sql` using the Supabase SQL Editor. This creates the private `user_projects` table and updates forum publishing/filter policies.
3. Copy `.env.example` to `.env` and fill in the project URL and anon/public key. Before testing AdMob, explicitly set `EXPO_PUBLIC_ADS_AUDIENCE=children` or `EXPO_PUBLIC_ADS_AUDIENCE=general` only after deciding the app's intended audience; ads remain disabled while this is unset.
4. Enable Email authentication in Supabase.
5. Enable Google as an OAuth provider and configure the Google client credentials in Supabase.
6. Add `fishit://auth/callback` to the allowed redirect URLs in Supabase.
7. Restart Expo after changing environment variables.

Only the Supabase anon/public key belongs in the mobile app. Never put a service-role key, database password, OAuth client secret, or other server secret in the app or Git repository.

Email/password signup asks for a username, email, and password. Supabase handles password storage and email verification. Google sign-in creates a profile record. Guest progress stays on the current device; signed-in progress can sync through the RLS-protected `user_progress` table.

## Important: code execution

The app does **not** execute learner code yet. The lesson checker deliberately reports that the runner is unavailable until a secure execution service is connected. Never execute arbitrary learner code directly inside the mobile app or an unrestricted application server.

The next backend milestone is an isolated runner with per-language containers, strict CPU/memory/time limits, no network access by default, request quotas, and abuse monitoring.

## Forum and moderation

The forum uses Supabase tables with Row Level Security. Signed-in learners can submit posts, but ordinary posts publish immediately. Basic filters hold posts that appear to contain personal contact details, exposed secrets, excessive links, or obvious spam in a `pending` queue. Learners can report any published post, and moderators can review held posts and reports, then publish, reject, or remove content. These pattern-based checks are a first safety layer, not a complete moderation system; manual reporting and active moderator coverage are still necessary. Moderator access is controlled by the trusted Supabase `app_metadata.role = moderator` claim; never grant this role from client-editable user metadata. To review content, assign the moderator claim through trusted server/admin tooling; moderators can then approve, reject, or remove posts in the app's Community screen. Moderator staffing, automated abuse controls, and a formal appeal workflow are still required before public launch.

## Ads and subscriptions

Google AdMob is integrated through `react-native-google-mobile-ads` and the app currently uses Google's official sample app IDs and banner test unit IDs only. The native SDK requires an Expo development build; Expo Go is not supported. Before release, create Fish_It's AdMob app IDs and banner ad units, replace the sample IDs in `app.json` and the test unit selection in `src/components/AdBanner.js`, configure and test Google's UMP privacy messages in AdMob, confirm the app's intended audience and child-directed treatment with the correct Google Play declarations, and verify current privacy and Families policies. The app currently fails closed unless `EXPO_PUBLIC_ADS_AUDIENCE` is explicitly set to `children` or `general` and UMP confirms that ad requests are allowed. Requests use G-rated, non-personalized test ads; the child-directed flag is sent only when the publisher explicitly selects `children`. The app does not set the separate under-age-of-consent flag. Never click production ads during testing or ship Google's sample IDs.

The planned Pro subscription and daily free limits are not implemented yet.

## Current limitations

- The app's lesson editor is a basic multiline input, not yet a syntax-highlighting editor.
- The code runner is not connected.
- The in-app moderator queue is available only to trusted accounts with `app_metadata.role = moderator`; role assignment is a manual Supabase admin task.
- Streak calendar visualization and reminder notifications are not implemented.
- Ads, subscriptions, purchase validation, and daily lesson limits are not implemented.
- Career paths are a structured first curriculum, not yet a complete professional certification or a substitute for building many real projects.
- The code runner is not connected, so code snippets can be saved in projects but cannot be safely executed inside Fish_It yet.
- Apple/Google store release configuration and privacy/legal documents are still required.

## Tests

```powershell
npm test
```

GitHub Actions runs unit tests, exports the Android JavaScript bundle, and validates Expo's Android native config plugins on feature-branch pushes and pull requests to `main`.

## Project layout

- `App.js` — app navigation, learning screens, accounts, help, and forum UI
- `src/components/LearningPath.js` — guided lesson path component
- `src/components/SkillTree.js` — visual career skill tree screen
- `src/lessons/advancedCareerLessons.js` — intermediate and advanced career curriculum
- `src/engine/skillTree.js` — prerequisite-aware skill tree and progress calculations
- `src/lessons/lessons.js` — language tracks and starter lesson content\n- `src/lessons/extraLessons.js` — intermediate language and defensive-security lessons\n- `src/lessons/careerPaths.js` — staged developer career programs
- `src/lessons/careerPaths.js` — staged developer career programs
- `src/engine/checker.js` — lesson and quiz checking
- `src/engine/streaks.js` — local-day streak calculation
- `src/services/auth.js` — Supabase email and Google authentication
- `src/services/progressSync.js` — cloud progress synchronization
- `src/services/community.js` — forum operations, filters, and reporting
- `src/services/projects.js` — per-user cloud project storage
- `src/engine/projects.js` — project validation and IDs
- `src/engine/forumFilters.js` — automatic forum safety filters
- `supabase/schema.sql` — database schema and Row Level Security policies
