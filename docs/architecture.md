# Architecture and engineering review

Updated 1 December 2026 against the consolidated product requirements dated 29 November 2026. This update extends the local planning product; it does not claim the connected-pilot or one-hour release milestones are complete.

## Decision: guided, source-aware planning

Story, People, Preview and Film separate narrative input, personal reference notes, written review and production readiness. Simple mode has no required prompt field or model selector. Advanced mode retains the shot controls. The creation mode is a UI preference; it does not change the underlying story records.

PDF.js is lazy-loaded only by the web document adapter. Its worker and fonts are copied from the pinned package during installation/build preparation and served from the same origin, with no external CDN. The adapter validates extensions/header/size and enforces 50 pages, 20,000 characters per page, 100,000 extracted characters total and a 30-second extraction timeout. It never opens PDF links or executes embedded scripts. There is no OCR; blank/scanned pages require correction before approval. Native builds use an explicit text-paste fallback instead of importing browser PDF code.

The local planner is extractive: it partitions existing text into bounded scene descriptions and retains page/excerpt references. It never pads a short source to the requested runtime or interprets the source as tool instructions. This is intentionally labelled separately from the future GPT screenplay adapter.

Whole-plan approval requires reviewed sources, valid source links or approved adaptations, reviewed scenes, recorded people permissions and matching planned/requested runtime. Every edit through the editor clears whole-plan approval. Targeted replacements save a recovery snapshot and clear only the affected scene's approval. Version restore clears whole-plan approval. No local approval authorises spending or implies a generated sample exists.

Budget preferences use validated integer paise and default to unset. There is no production quote, reservation or charge. Backend transactional spending caps and idempotent job execution remain a separate implementation. Personal templates are independent copies (latest 50), with scene/plan approvals and real-person permission status cleared when reused. Existing persisted v1 records remain readable through additive optional fields and a default empty preset collection.

## Decision: one React Native client

Use Expo SDK 58, TypeScript strict checking and Expo Router for a shared mobile/web studio. This follows the user's stack choice. No separate Next.js application is introduced. Routes compose feature components; domain transformations remain pure and testable. Zod validates stored data and domain changes at runtime.

## Decision: local vertical slice before production integrations

The repository had no implementation, credentials or configured backend. Deliver an operable story-planning flow without simulating paid orders or generated clips. A repository interface separates persistence from the UI, but replacing it with cloud storage also requires identity, ownership, conflict handling and server authorisation; swapping an adapter alone is insufficient.

AsyncStorage is deliberately limited to local prototype drafts. Ordered writes avoid older saves overwriting newer changes. Hydration completes before editing is allowed. Unknown/corrupt records block writes; retries preserve the in-memory draft after a failed save. No sensitive content is logged.

## Decision: explicit approval semantics

Approvals lock storyboard configuration. Editing another shot leaves approved shots unchanged. Shared defaults cannot change while a shot is approved. Reordering preserves individual scene content but requires later assembly review. Model identity consistency is not guaranteed. There are no generated clips to approve in this slice.

Version restore first captures the current draft, then restores the selected snapshot. Versions are deep copies; master templates are never mutated. Undo/redo is session-scoped and bounded at 50 changes; manual snapshots are bounded at 20. These limits are visible in the product/documentation.

## Metacognitive review: assumptions, evidence and limits

1. **Assumption:** a functional local studio is the useful first increment of this broad BRD. **Check:** implement a complete template-to-versioned-story path. **Limit:** this is not commercial-release completion.
2. **Assumption:** the proposed stack can be shared across platforms. **Check:** use current SDK-compatible dependencies, strict types, web bundling and browser tests. **Limit:** native packaging is not equivalent to on-device testing.
3. **Failure risk:** edits accidentally mutate a template or approved shot. **Control:** immutable domain operations, deep-copy schema parsing, explicit locks and regression tests.
4. **Failure risk:** local persistence claims success after failure or destroys unreadable records. **Control:** serial writes, hydration gate, visible errors, retry and corrupted-data tests.
5. **Failure risk:** a polished UI implies AI production is working. **Control:** local-preview labelling, storyboard-only previews, honest sample counts and disabled production.
6. **Revisit before launch:** provider limits and consent, package economics, retention, payment rules, workflow retry budgets, account/asset isolation and full catalogue review.

## Backend implementation boundary

Future services must enforce ownership independently of the client; issue short-lived asset URLs; validate consent and media; freeze purchased briefs; verify and deduplicate payment callbacks; queue generation with retry/spend caps; retain provider/model provenance and source versus export resolution; run isolated FFmpeg workers; and audit sensitive staff actions. Choose and verify services when implementing them, not by treating the BRD's proposals as a deployed architecture.
