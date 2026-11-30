# Fish_It

Fish_It is a beginner-friendly coding education app built with React Native and Expo. Its learning experience uses a guided, gamified course path with short lessons, quizzes, XP, and streaks.

## Current app features

- Eight learning tracks: Python, HTML, CSS, JavaScript, Go, Ruby, Rust, and Cybersecurity
- Three progressive beginner lessons per track
- Guided course paths with sequential lesson unlocking
- Editable starter-code area and quiz feedback
- XP rewards and daily streak tracking
- Guest mode with progress saved locally on the device
- Supabase email/password accounts and Google OAuth integration
- Cloud progress synchronization for signed-in learners
- Help center and community forum UI
- Forum topic filtering and user-submitted post reports
- Dark black and toxic-green visual theme

## Run locally

Requirements: Node.js 20.19.4 or newer.

```powershell
npm install
npx expo start
```

Scan the QR code with a development build, or run an Android emulator. Native Google OAuth uses the `fishit://auth/callback` deep-link scheme. For production OAuth, configure a development build rather than relying on Expo Go.

## Backend setup (Supabase)

1. Create a Supabase project.
2. Run the SQL in `supabase/schema.sql` using the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in the project URL and anon/public key.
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

The forum uses Supabase tables with Row Level Security. Signed-in learners can publish posts and submit reports. Reports are stored for moderator review; an actual moderator dashboard, moderation staffing, automated abuse controls, and deletion/appeal workflow are still required before a public launch.

## Ads and subscriptions

Ad placements are currently visual placeholders only. No live ad SDK is active. Before enabling ads, choose an ad provider, create app IDs and ad-unit IDs, configure consent and age-appropriate/non-personalized advertising, use test ads during development, and verify the provider's current Google Play Families and privacy requirements. Do not ship production ads with test IDs.

The planned Pro subscription and daily free limits are not implemented yet.

## Current limitations

- The app's lesson editor is a basic multiline input, not yet a syntax-highlighting editor.
- The code runner is not connected.
- Forum reports are collected, but no moderator console exists yet.
- Streak calendar visualization and reminder notifications are not implemented.
- Ads, subscriptions, purchase validation, and daily lesson limits are not implemented.
- The current lesson curriculum is an initial beginner sequence, not a complete course.
- Apple/Google store release configuration and privacy/legal documents are still required.

## Tests

```powershell
npm test
```

GitHub Actions runs the unit tests and checks an Android Expo bundle on pushes and pull requests to `main`.

## Project layout

- `App.js` — app navigation, learning screens, accounts, help, and forum UI
- `src/components/LearningPath.js` — guided lesson path component
- `src/lessons/lessons.js` — tracks and lesson content
- `src/engine/checker.js` — lesson and quiz checking
- `src/engine/streaks.js` — local-day streak calculation
- `src/services/auth.js` — Supabase email and Google authentication
- `src/services/progressSync.js` — cloud progress synchronization
- `src/services/community.js` — forum operations and reporting
- `supabase/schema.sql` — database schema and Row Level Security policies
