# Assessment verification

Executed locally on 1 December 2026 with Node.js 24.2.0 and npm 11.3.0.

| Check | Result |
| --- | --- |
| `npm run lint` | Passed with no reported lint errors |
| `npm run build` | Passed strict TypeScript checks and production bundling |
| `npm test` | 47 tests passed across 2 files |
| `npm run test:e2e` | 4 tests passed across Chromium desktop and Pixel 7 emulation |
| Browser runtime errors | None observed during the creation/filtering journeys |
| Visual review | Inspected desktop and mobile screenshots; form, list, badges and contact/time fields render without clipping |

Coverage includes minimum/maximum amount, excess precision, nonnumeric and exponential inputs, description boundaries, email/phone validation, optional/future/past expiry, UTC conversion, Paid precedence, expiry boundary, all filters, newest-first sorting, empty states, failed save and retry, duplicate prevention, live expiry refresh, creation and keyboard submission.

The first build identified missing DOM types in the E2E TypeScript configuration; adding DOM library types fixed it. The first E2E launch was blocked by the sandbox's local-port restriction; rerunning with the required execution permission passed. No tests were deleted or disabled. Playwright printed environment color-setting warnings; these did not affect results.

GitHub publishing could not proceed: GitHub CLI is absent, the Git credential helper returned no saved GitHub credential, no GitHub token environment variables were configured, and the SSH agent had no identities. No public repository or deployment URL is claimed. The exposed PAT was not used or placed in project files. Revoke and rotate it before configuring future authentication.

Remaining product decisions: phone-number format and Paid-over-Expired precedence. Cross-browser testing beyond Chromium and a full accessibility audit were outside this POC verification.
