# Morrowkind story studio

A React Native + Expo + TypeScript implementation of the local story-planning workflow in the Morrowkind BRD v3.2. The same application targets iOS, Android and web using Expo Router and React Native Web.

This is a working local prototype, **not the complete commercial launch**. It does not generate video, accept payment or provide private cloud accounts.

## Run

Use Node.js 22.13+ (or Node 24.3+). The Node 18 installation on this workstation is too old for Expo SDK 58.

```sh
cd apps/studio
npm ci
npm run web
# Or: npm start, npm run android, npm run ios
```

Native device testing needs a compatible Expo Go/development build. Local iOS builds need macOS; Windows can use a physical device or a cloud build. No cloud build or deployment has been submitted.

```sh
npm run typecheck
npm run lint
npm test
npx expo export --platform web
```

## Included

- Six authored sample templates, storyboard previews, search, categories and persisted favourites.
- Original scenarios and guided questions in English, Hindi and Marathi. Interface text remains English.
- Independent template copies with source version provenance.
- Editable story settings and scenes, duration, camera, sound and transitions.
- Scene add/remove/duplicate/reorder; storyboard approval locks and shared-setting protection.
- Undo/redo during an editing session; autosave; up to 20 manual snapshots and restore with a recovery snapshot.
- Local projects, deletion confirmation, validation and visible storage failure/retry paths.
- Responsive midnight-blue and lavender UI, accessible control labels and minimum 44px targets.

## Structure

```text
apps/studio/src/
  app/          Expo Router screens; composition and navigation
  domain/       Validated records and deterministic business rules
  features/     Templates, memory prompts, storyboard and project editing
  state/        Workspace lifecycle and ordered persistence
  storage/      Repository contract and local adapter
  ui/           Shared controls, screen shell and design tokens
apps/studio/tests/  Domain and persistence regression tests
docs/              Scope traceability and architecture decisions
```

Keep domain code independent of React, storage and provider SDKs. Replace the local repository through the provider boundary when authenticated cloud persistence is available. Do not put provider keys or payment secrets in the app bundle.

## Local data

Drafts use unencrypted AsyncStorage (browser storage on web), not account isolation or cloud backup. Do not use sensitive stories on a shared device. Clearing application/browser data removes drafts. The initial create form saves when “Create local draft” is pressed; project edits autosave afterwards. Wait for the save indicator before closing. A corrupt/unknown persisted schema blocks editing rather than overwriting existing data. Scene approvals refer only to written storyboard settings, never generated media.

## Remaining launch work

Accounts and access controls, encrypted/private assets, consent and uploads, cloud drafts, reusable presets, detailed version diffs, full catalogue filters, 1,000 reviewed templates, orders and quotes, verified payments, production administration, provider capability validation, durable generation, media assembly, secure delivery and native-device accessibility testing. See [requirements](docs/requirements.md) and [architecture](docs/architecture.md).

Dependency selection follows the [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) and [Expo Router installation](https://docs.expo.dev/router/installation/).

See the [verification report](docs/verification.md) for tested flows, native-runtime limits and the three remaining moderate dependency audit entries.
