# Verification report — 20 November 2026

Story: choose a sample template, personalise an independent draft, approve a storyboard scene, edit another scene, save on the device, reload, and restore a previous version.

| Boundary / check | Result | Evidence |
| --- | --- | --- |
| TypeScript | Pass | `tsc --noEmit`, strict and unchecked indexed access enabled |
| ESLint | Pass | Zero errors and zero warnings |
| Formatting | Pass | Prettier check on source and tests |
| Domain and storage | Pass | 10 tests across 2 files, Vitest 4.1.12 |
| SDK dependency compatibility | Pass | `expo install --check`: dependencies are up to date |
| Web production bundle | Pass | Expo export, 910 modules |
| Native JS bundles | Pass | iOS 1,246 modules and Android 1,250 modules, Hermes bytecode exported |
| Browser rendering | Pass | Headless Microsoft Edge, desktop 1440×1000 and mobile viewport 390×844 |
| UI to local state | Pass | Template copy, title edit, scene approval and independent scene edit |
| State to persistence | Pass | Browser storage contains the edited scene |
| Persistence to UI | Pass | Reload and reopen preserve the draft and edited scene |
| Version recovery | Pass | Earlier scene content restored after explicit confirmation |
| Guided memory | Pass | Marathi answer preserved in the created scenario |
| Browser runtime errors | Pass | None captured during the tested flow |
| Native device runtime | Not tested | Bundle export does not validate installation, keyboard behaviour or device accessibility |
| API, payments, providers and delivery | Not implemented | No external service calls, orders or generation jobs |

The browser test used a local static server with SPA fallback. Hosting the web export requires that unknown application routes fall back to `index.html`; a plain file server without fallback will return 404 on deep-link refresh.

## Dependency review

The resolved SDK tree reports three **moderate** npm audit entries: `minimatch`, `@expo/fingerprint`, and `expo`, all arising from the same transitive minimatch advisory, [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249). No high or critical entries remain after updating the test tooling. The suggested automatic fix downgrades Expo to SDK 52, so it was not applied. Review an upstream SDK fix or a tested targeted dependency override before release. ESLint 9 is retained for compatibility with the current Expo React lint plugin; migrate when that plugin supports ESLint 10.

## Environment observations

The workstation's system Node 18/npm 8 combination is incompatible with the generated SDK 58 toolchain. Checks used the bundled Node 24 runtime and a temporary current npm CLI; system installations were not changed. Use a supported Node version and a current npm release for normal development.

CI configuration has been added but has not run on a hosted runner. No signed native application, deployment, or paid service was created.
