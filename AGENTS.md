# AGENTS.md

Next.js 15 (App Router) + strict TypeScript + React 19 ERP for construction/project management (Guatemala). Firebase (Auth/Firestore/Storage) backend. Business logic in `lib/`, routes/UI in `app/`, shared UI in `components/`, feature modules in `features/`.

## Commands
- Install: `npm install` (CI uses `npm ci --no-audit --no-fund`). Node **24** (`.nvmrc`, `engines`, CI). npm is the source of truth (`package-lock.json`); ignore `bun.lock`.
- Dev: `npm run dev` (`scripts/dev.mjs` → `next dev`, defaults `-p 3000 -H 0.0.0.0`). Emulated: `npm run dev:emulated` (needs `npm run emulators`); Firebase emulators only: `npm run emulators`.
- Build/start: `npm run build` (`scripts/build.mjs`, sets `NODE_ENV=production` + `--max-old-space-size=1024`, `output: 'standalone'`); prod: `npm run start`.
- Verify: `npm run lint` (`eslint .`), `npm run type-check` (`tsc --noEmit`), `npm run format:check`.
- Unit tests (Vitest, jsdom): `npm run test`. Focused: `npm run test -- <pattern|path>` (e.g. `npm run test -- calculations`, `npm run test -- lib/utils/foo.test.ts`).
- Emulator tests: `npm run test:firebase` (separate config, `fileParallelism: false`; excluded from default run).
- E2E: `npm run test:e2e` (needs `.env.e2e` + emulator seeded via `npm run e2e:seed`; base `http://localhost:3000` or `E2E_BASE_URL`; 60s timeout, workers=1/retries=2 in CI).

## Traps that will cost you time
- **Two `MainApp` and two `useProjectData` exist. Only one path is live.** Active app: `app/page.tsx` → `components/ClientOnlyApp` → `components/main-app/MainApp.tsx` → `useProjectData` from `@/lib/hooks/data` (object arg `{ companyId, currentUserId, role }`). The legacy `components/MainApp.tsx` → `@/lib/services/projectData` → `lib/hooks/useProjectData.ts` (positional args `(companyId, currentUserId, role)`) is **not** wired into the app. Editing the legacy hook/`MainApp` changes nothing the user sees. `@/lib/hooks/data` barrel and `lib/hooks/data/useProjectData.ts` both export the object-arg hook; import the barrel.
- **Firebase init is null-safe.** `lib/firebaseService.ts` exports `app`/`db`/`auth`/`storage` that are `null` when `NEXT_PUBLIC_FIREBASE_*` is incomplete (build/CI has no env and must not throw at module eval). Always use `getAuthOrThrow()` / `getDbOrThrow()` / `getStorageOrThrow()` instead of the exported values.
- **Emulator mode is decided ONLY by `NEXT_PUBLIC_USE_FIREBASE_EMULATORS === 'true'`** (not `NODE_ENV`). A production build can intentionally run against emulators for validation; don't "fix" this by adding a NODE_ENV check.
- **API routes have no service account.** `lib/apiAuth.ts` `requireApiUser()` verifies the Firebase ID token via Identity Toolkit `accounts:lookup` with the public API key (fail-closed). Uploads (`app/api/upload-project-photo`) write to Storage over REST with the user's token so `storage.rules` authorize. Keep this pattern; don't introduce `firebase-admin` writes.
- **Firestore rules are deny-by-default** (`firestore.rules`) with one `match` block per collection. `felInvoices` now has a block (owner/admin/finance) + a composite index; the FEL pages read `companyId` from `useCompanyWorkspace`. Adding a new collection still requires adding rules + indexes (`firestore.indexes.json`), or every client read/write is silently denied.
- **Rules require immutable ownership on update** (`authorId`/`createdBy`/`ownerId`/`companyId`). Service update helpers must preserve the original author and only set `updatedBy`/`updatedAt` (see `updateFieldVisitToFirestore`, `updateExpenseToFirestore`, etc.). Overwriting the editor's uid into `authorId` breaks the write.
- **Rejected expenses don't count as spend.** Use `isCountableExpense` / `sumCountableExpenses` / `deriveProjectsFinancials` in `lib/projectCalculations.ts` for any executed-spend total (dashboard, projects list, reports). Don't sum `expense.amount` directly.
- **Two payroll engines and two APU validators with different rules.** Payroll: `lib/utils/calculations.ts` vs `lib/guatemalanPayroll.ts`. APU tolerance: `lib/domain/apu.ts` (±0.01) vs `lib/validation/entity.schemas.ts` (±2%). Pick the canonical one per feature and keep UI/PDF/tests on it.
- **Company/workspace model:** `companies/{companyId}` + `members/{uid}` subcollection, discovered via `collectionGroup('members')` (`lib/companyWorkspace.ts`). Onboarding (`useCompanyOnboarding`) keys `companySettings/{uid}` by uid — a legacy path that can diverge from the workspace model; reconcile before changing either.
- **Middleware origins are hard-coded** (`middleware.ts` `ALLOWED_ORIGINS` + loopback regex). New preview/prod origins and state-changing `/api` calls need entries there; emulator hosts are only allowed in CSP when the emulator flag is on.
- **`scripts/dev.mjs` mutates `/app`** (auto-heals symlinks, copies `package.json`) and maps `--host`→`--hostname`. This is a runtime/cloud artifact; preserve it.

## Conventions
- Keep domain/calculation logic in `lib/` with typed helpers (avoid `any`); respect Next.js server/client boundaries for Firebase/auth/data.
- Add/extend focused tests near existing ones (`lib/**/*.test.ts`, `*.integration.test.ts`, `app/api/**/*.test.ts`); verify with the smallest single-file/pattern run, not the full suite. Report the exact command and result.
- CI (`.github/workflows/ci.yml`, push/PR to `main`): `lint` → `test` → `build` (build needs `NEXT_PUBLIC_FIREBASE_*` secrets). **No `type-check` step** — run it locally. `next.config.ts` sets `eslint.ignoreDuringBuilds: true`, so lint won't fail a build; type errors still can.
- Commits: Husky `pre-commit` runs `lint-staged` (eslint --fix + prettier); `commit-msg` enforces Conventional Commits (`commitlint.config.js`). `prepare` intentionally skips husky install.
- Env: copy `.env.example` → `.env.local` (`.env*` is gitignored except the example). Client vars `NEXT_PUBLIC_FIREBASE_*` (+ optional App Check/VAPID/emulator flags); server-only `GEMINI_API_KEY` (Gemini routes use model `gemini-2.0-flash`), `PRIMARY_ADMIN_EMAIL`, `ALLOWED_ORIGINS`. Never commit real secrets.