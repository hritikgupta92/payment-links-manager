# Payment Links Manager

A responsive merchant dashboard POC built with Vite, React and strict TypeScript. Records live in memory; refreshing restores the sample data. No payment processor, backend, checkout URL or real payment collection is included.

## Run locally

Use Node.js 24.2+ (tested with 24.2.0) and npm (tested with 11.3.0).

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite. To serve the production build:

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

## Verification

```sh
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Lint uses the Vite template's Oxlint with explicit `any` forbidden. Build runs TypeScript checks for application code, tests, and tooling before bundling. Vitest and React Testing Library cover validation, status, filtering, creation, empty states, pending saves, failed saves and retry. Playwright runs creation/filtering and keyboard/boundary journeys in Chromium desktop and Pixel 7 mobile emulation. E2E starts its own server on port 4173; that port must be free. Screenshots are saved under ignored `test-results/`; failing tests retain traces.

## Rules and assumptions

- Amount is required, positive and at most INR 500000, with up to two decimal places. Decimal notation only: `0.50` is valid, `.50`, `1.`, exponent notation and thousands separators are rejected. Money is stored as integer paise.
- Description is trimmed and must contain 1–100 characters after trimming.
- At least one trimmed contact is required; both are validated when supplied. Email uses a pragmatic syntax check, not mailbox verification. Phone accepts 10–15 digits, first digit nonzero, with an optional leading `+`; spaces and punctuation are rejected. Phone format is an explicit POC assumption pending product confirmation.
- Optional `datetime-local` expiry is interpreted in the user's local timezone, must be strictly in the future at creation, and is stored as an ISO UTC timestamp. Creation timestamps are UTC; the UI renders creation time locally.
- Paid takes precedence over Expired, pending PM confirmation. Unpaid links expire at `expiry <= now`. The displayed status refreshes every second.
- New links are Active when created. Paid records are mocked. All is the default filter; newest records appear first. Successful creation switches to All so the new record is visible.
- In-memory persistence only. The demo service succeeds normally; tests inject rejected saves to verify visible error messaging, preserved input, and retry without adding artificial failure controls to the product.

## Structure

- `src/domain/payment.ts`: pure validation, status, filtering and creation functions.
- `src/data/mock.ts`: sample records and replaceable asynchronous mock save boundary.
- `src/components/PaymentForm.tsx`: labeled reusable fields, validation and save feedback.
- `src/components/PaymentList.tsx`: responsive records and empty states.
- `src/App.tsx`: in-memory state, filters and status refresh.
- `src/domain/payment.test.ts`, `src/App.test.tsx`: unit and component tests.
- `e2e/payments.spec.ts`: browser journeys on both viewport profiles.

## Accessibility and scope

Semantic headings, lists, forms, explicit labels, field error associations, invalid-field focus, visible keyboard focus, pressed filter states, live success/error feedback, and disabled pending submissions are included. The layout becomes a single column on mobile. Automated tests verify keyboard submission and horizontal overflow; this is not a comprehensive accessibility audit.

## Publishing

The previously exposed GitHub PAT must be revoked and rotated. Never put tokens in source, command arguments, URLs or Git history. Publishing requires separately configured secure authentication, such as `gh auth login` with browser authentication and a credential helper. The source can then be published from this directory using:

```sh
gh repo create hritikgupta92/payment-links-manager --public --source=. --remote=origin --push
```

This command is a follow-up instruction, not a claim that a remote repository exists. No deployment is required for the local POC.
