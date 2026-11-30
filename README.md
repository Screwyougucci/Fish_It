# Fish_It

Fish_It is a beginner-friendly coding education app built with React Native and Expo.

## Current MVP

- Toxic-green and black visual theme
- Eight learning tracks: Python, HTML, CSS, JavaScript, Go, Ruby, Rust, and Cybersecurity
- Beginner lesson content for every track
- Editable starter-code area
- Multiple-choice quizzes with feedback
- Session-only lesson completion progress
- A reusable checker interface designed to connect to a secure remote runner

## Run locally

Requirements: Node.js 20.19.4 or newer.

```powershell
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for an Android emulator.

## Important: code execution

The app does **not** execute learner code yet. The lesson checker deliberately reports that the runner is unavailable until a secure execution service is connected. Never execute arbitrary code from users directly inside the mobile app or an unrestricted application server.

The next backend milestone is an isolated runner with per-language containers, strict CPU/memory/time limits, no network access by default, and request quotas.

## Current limitations

- Progress is stored only in React state and resets when the app restarts.
- The code editor is a basic multiline input, not yet a syntax-highlighting editor.
- Subscription, ads, account login, offline lesson persistence, and remote code execution are not implemented.
- Lesson checking for HTML/CSS will need language-specific validation rather than plain terminal output comparison.

## Project layout

- `App.js` — home, track selection, lesson screen, editor, and quiz UI
- `src/lessons/lessons.js` — track definitions and starter lessons
- `src/engine/checker.js` — reusable code and quiz checking functions
