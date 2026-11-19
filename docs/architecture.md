# Architecture and engineering review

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
