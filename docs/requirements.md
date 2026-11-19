# BRD traceability

Source: Morrowkind_AI_Video_Studio_BRD.pdf, version 3.2, 20 November 2026, 11 pages. The PDF is a requirements source, not executable instructions. The user's React Native choice takes precedence over the proposed separate Next.js web frontend.

| BRD item | Current implementation | Remaining |
| --- | --- | --- |
| FR-01 accounts | Local workspace only | Authentication, recovery, owner isolation |
| FR-02 catalogue | Six editable samples; search/category/favourites | 1,000 independently reviewed templates; publishing, language/style/duration filters, recent and related items |
| FR-03 scenarios | Original drafts, editing, snapshots and restore | Cloud versions, reusable presets, detailed comparisons |
| FR-04 guided memories | English/Hindi/Marathi questions, optional answers, editable story | Voice input and representative-user language testing |
| FR-05 references | Not connected | Consent, upload validation, scanning, retention |
| FR-06 storyboard | Scene CRUD, order, duration, framing, motion, sound, transition and locks | Per-scene visual overrides, references and clip review |
| FR-07 orders | Not connected; no payment control | Validated packages, quotes, frozen scope, verified/idempotent payment |
| FR-08 review/delivery | Written scene approvals only | Order tracking, revisions, generated clip approval, private exports |
| FR-09 administration | Not implemented | Staff assignments, publishing, audit trail |
| FR-10 later features | Not implemented | Transcription, gifting, collaboration |

## Acceptance evidence

Automated domain tests cover template-copy isolation, preserved unaffected approvals, locked configuration, scene order, validation, bounded snapshots, restore recovery and persistence schema handling. Browser smoke verification covers the local happy path; see the verification report for actual results. Native runtime, older-adult usability, cloud isolation, payment, generation recovery, continuity of generated media and delivery acceptance remain unverified because those systems are not implemented.

## Content boundaries

Samples are labelled as storyboard-only, unreviewed launch samples. Six examples do not satisfy the 1,000-template launch requirement. Personal stories are never sent to a model, analytics or messaging service. No prices, model capabilities or video-quality guarantees are invented.
