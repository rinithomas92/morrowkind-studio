# Social studio

Open `/social` in the Expo app. The default is holistic wellness and personal storytelling. A clearly labelled manual starter works without provider credentials. Edit hooks, narration, overlays, visual direction, shot lengths and captions. Save the current social draft locally; saving replaces the previous social draft. Existing story-library data is separate and unchanged.

## Run the provider server

Requires Node 24.3+ (Node 24 recommended). From `apps/studio`, copy `.env.example` to `.env.local`, set a random `STUDIO_API_TOKEN` of at least 24 characters, and add your provider credentials. Set `OPENAI_SCRIPT_MODEL` to a structured-output-capable model available to your OpenAI project. The app uses the OpenAI API, not a ChatGPT browser session or subscription. Grok defaults to `grok-imagine-video-1.5`.

Run `npm run server`, then `npm run web` in another terminal. The server binds only to `127.0.0.1:8787`. Enter its URL and access token in Social studio and connect. Tokens are kept in UI memory, never stored with drafts. Provider keys must never be entered into the app or committed. `.env.local` and `server/data` are ignored by Git.

The local server is intended for a single user on the same computer. A physical phone requires a separately secured HTTPS deployment with authentication and appropriate CORS; changing the loopback address alone is insufficient. This is not a multi-user production backend.

## Generate and recover

1. Enter your topic, audience, language and true personal details. Supplied sources are context, not independently verified citations.
2. Enable paid calls for the session, then generate an OpenAI script. Each click is a separate billable request. Costs depend on your provider/model; configure spending controls in your provider accounts. Server caps limit request counts, not currency spend.
3. Review and edit the script. Pacing and claim checks are heuristics, not clinical review, guaranteed retention or a virality prediction. Approve the script; any content edit invalidates approval.
4. Generate individual Grok shots. Each shot is vertical 720p, 1–15 seconds. The server records the request before contacting the provider. Unknown submissions are never automatically retried, since they may have been billed.
5. Recover generation history after reloading. Refresh pending videos to poll the provider. Download completed video from its temporary provider link promptly. Generated speech and text require human review.
6. Assemble shots in a video editor, then use the copyable script, caption and SRT text. SRT follows planned timing and may need retiming against generated speech. Final stitching, subtitle burning, music mixing, automatic posting and metrics ingestion are not implemented.

The SQLite ledger preserves accepted request IDs across server restarts. Polling is explicitly user-triggered. If the server loses a response while submitting, the job becomes `unknown`; check provider usage before creating another. The ledger contains prompts and generated scripts in plaintext on this device. Do not run multiple server processes against the same ledger.

## Architecture and checks

`src/features/social/schema.ts` is shared validation without React dependencies. The editor, API client, draft persistence and review heuristics are separate modules. `server/providers.mjs` contains provider adapters; `server/ledger.mjs` owns durable request state. Provider modules never enter the client import graph. Direct provider adapters are intentional for this local application; no Vercel project or gateway is required.

Run `npm test`, `npm run test:server`, `npm run typecheck`, `npm run lint`, and `npm run build:web`. Provider tests use mocked network responses; they do not establish account access or live generation quality.

API references: [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [Grok video generation](https://docs.grok.com/developers/model-capabilities/video/generation). SDK calls were checked against the installed AI SDK documentation.

## Verification for this update

- 24 app/domain/storage tests and 3 server tests passed. Server tests cover request idempotency, caps, recovery after restart, Grok request shape, polling, provider errors and rejected output URLs.
- TypeScript and strict ESLint checks passed. Expo compatibility checks passed after updating Expo to 58.1.1 and Expo Router to 58.0.34.
- Browser checks exercised local save/reload, approval invalidation, claim flags, subtitle text, mobile overflow, real API authentication/CORS and missing-credential behavior. Mocked provider responses exercised the script-to-shot workflow and completion polling without paid calls.
- Provider credentials were unavailable. Actual OpenAI output, Grok rendering quality, provider billing and native-device runtime behavior remain unverified.
- A compatible dependency audit fix removed the Terser finding. Three moderate audit entries remain in Expo's fingerprint/minimatch chain; the suggested forced fix downgrades Expo to SDK 52 and was not applied.
