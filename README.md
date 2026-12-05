# Morrowkind story studio

A React Native + Expo + TypeScript implementation of the planning workflows in **Morrowkind Complete Product Requirements v1.0, 29 November 2026**. The same application targets iOS, Android and web using Expo Router and React Native Web.

This is a working local prototype, **not the complete commercial launch**. Social studio supports OpenAI script generation and individual Grok video shots through an optional local server. It does not assemble final films, accept payment or provide private cloud accounts. See [Social studio setup and limitations](docs/social-studio.md).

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
npm run build:web
```

## Included

- Social studio for holistic wellness and personal storytelling: alternative hooks, timed narration, overlays, visual directions, captions, editorial checks, script approval and a saved local draft.
- Server-side OpenAI scripting and asynchronous Grok shot generation, authenticated local access, durable request history, request-count limits and explicit paid-call controls. Requires your API credentials; live generation is not verified without them.

- Three entry points: Tell my story, Promote my business, Create from a document.
- Story → People → Preview → Film, with simple cards and an optional advanced shot editor.
- Six authored sample templates; search, categories, region/style/duration filters, favourites and recently used templates.
- Personal templates: save independent copies and reuse them in new projects, with approvals cleared.
- Original scenarios and interview questions in English, Hindi, Marathi and Malayalam. Interface text remains English; speech and narration are not implemented.
- Browser-local PDF/TXT extraction with file/page/text limits, progress, scanned-page recovery and editable page review. Native clients offer pasted source text; native PDF extraction is not implemented.
- Exact source excerpts and page references, explicit creative-addition review, and whole-plan approval snapshots.
- People, relationships, wardrobe, pronunciation and permission notes. These are local planning records, not a completed media-consent or asset system.
- Duration targets up to 60 minutes, audience, captions, faithful/creative modes, explicit cinema/mixed-media selection and optional budgets stored in integer paise.
- Plans support up to 600 scenes, chapter metadata and paginated previews. No long-running generation or chapter scheduler is connected.
- Independent template copies with source version provenance.
- Editable story settings and scenes, duration, camera, sound and transitions.
- Scene add/remove/duplicate/reorder; storyboard approval locks and shared-setting protection.
- Undo/redo during an editing session; autosave; up to 20 manual snapshots and restore with a recovery snapshot.
- “Fix this moment” accepts a correction request and manually entered replacement, snapshots the previous plan and preserves unrelated scene approvals.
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

Drafts use unencrypted AsyncStorage (browser storage on web), not account isolation or cloud backup. Do not use sensitive stories on a shared device. Clearing application/browser data removes drafts. The initial create form saves when “Continue to my story” is pressed; project edits autosave afterwards. Wait for the save indicator before closing. A corrupt/unknown persisted schema blocks editing rather than overwriting existing data. Existing v1 drafts are read without deleting their stories or snapshots; additive fields use defaults. Scene approvals refer only to written storyboard settings, never generated media. Personal templates are independent copies that may contain source text and people notes; delete them separately when removing that content.

PDF processing stays in the browser. The original PDF is not retained, but extracted/corrected text is stored with the draft. The postinstall script prepares a same-origin PDF.js worker and fonts under `public/pdfjs`; generated vendor assets are excluded from Git. Deploy the web build at the origin root and serve those files with their correct MIME types. Deep links need an SPA fallback to `index.html`.

## Remaining launch work

Accounts and access controls, media recording/uploads and protected storage, OCR, cloud drafts and collaboration, 1,000 reviewed templates, generated sample approval, cost estimation and enforced currency budgets, cloud job orchestration, orders/payment/refunds, FFmpeg assembly, final-film QA, production administration and native-device accessibility testing. The original story planner splits existing text; AI scripting is available separately in Social studio. The ₹999/hour figure is a research target, not an offer. See [requirements](docs/requirements.md) and [architecture](docs/architecture.md).

Dependency selection follows the [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) and [Expo Router installation](https://docs.expo.dev/router/installation/).

See the [verification report](docs/verification.md) for tested flows, native-runtime limits and the three remaining moderate dependency audit entries.
