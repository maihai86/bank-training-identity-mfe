# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Purpose

Source code for the **Identity MFE** — the Identity Micro-Frontend of UC-01 (Onboarding & Identity). Detailed design: `../docs/design/uc01/uc01-frontend-identity-mfe.md`. Documents are primarily in Vietnamese with technical terms in English.

References:
- UC-01 Overview: `../docs/design/uc01/uc01-overview.md`
- Workspace architecture: `../CLAUDE.md`

## Project Status

See `TASKS.md` for a complete checklist of all implementation tasks. All core features and infrastructure components are complete.

## Build & Test Commands

```bash
npm install                # Install dependencies
npm start                  # Dev server at http://localhost:4201
npm run build              # Development build → dist/identity-mfe/
npm run build:prod         # Production build (optimized, budgets enforced)
npm run test               # Unit tests (Karma + Jasmine) with coverage report
npm run test:ci            # Unit tests headless (ChromeHeadless, no watch)
npm run lint               # Angular ESLint
npm run e2e                # Playwright E2E tests
```

Run a single test file:
```bash
npx ng test --include="tests/unit/features/login/**/*.spec.ts" --watch=false
```

## Architecture

**Angular 19** standalone app served via Native Federation as a Micro-Frontend. The Shell app lazy-loads this MFE at runtime by importing the exposed `./Routes` entry point.

### Module Federation

`federation.config.ts` exposes one entry point:
- `./Routes` → `src/app/identity.routes.ts` (entire routing tree)

All packages are shared as singletons (`strictVersion: true`). The MFE runs on port **4201**.

### Folder Structure

```
src/app/
├── core/            # Singleton services (provided in root)
│   ├── auth/        # TokenStore, PKCE, device fingerprinting, guards
│   ├── errors/      # ApiError model, global error handler
│   └── http/        # Interceptors: correlationId → auth → refresh
├── features/        # Lazy-loaded feature areas (one folder per route)
│   ├── login/       # Credential login + MFA challenge
│   ├── registration/# Multi-step registration flow
│   ├── ekyc/        # 4-step e-KYC wizard
│   ├── mfa-setup/   # TOTP/SMS setup
│   ├── reset-credentials/
│   ├── biometric-auth/   # WebAuthn
│   ├── active-sessions/
│   └── trusted-devices/
└── shared/          # Reusable components, pipes, validators
    └── design-system/   # Banking design system (Material 3 wrapper)
```

Each feature folder follows the same internal layout:
```
features/<name>/
├── components/      # Presentational components
├── services/        # <name>.api.service.ts  (HTTP calls)
├── store/           # <name>.store.ts  (NgRx Signals store)
└── <name>.routes.ts
```

### State Management: NgRx Signals

All feature state uses `signalStore()` from `@ngrx/signals`. There is **no NgRx action/reducer/effects** setup — only signal stores with `withState`, `withComputed`, and `withMethods`. Async operations use `rxMethod` from `@ngrx/operators`.

### Token Management

`TokenStore` (`core/auth/token.store.ts`) holds all tokens in **memory only** (no localStorage/sessionStorage). Three token types:
- `accessToken` — full auth after login
- `provisionalToken` — post-registration, pre-KYC approval; grants access to `/kyc` only
- `mfaSessionToken` — active during MFA challenge

Token expiry is computed with a 30-second buffer. The `refreshInterceptor` handles 401 → refresh → retry automatically.

### HTTP Interceptors

Applied in order in `app.config.ts`:
1. `correlationIdInterceptor` — adds `X-Correlation-ID` (UUID) to every request
2. `authInterceptor` — injects `Authorization: Bearer <token>` from TokenStore
3. `refreshInterceptor` — catches 401, calls refresh endpoint, retries original request

### Routing & Guards

- `authGuard` — requires valid `accessToken`
- `kycStatusGuard` — requires `provisionalToken`; redirects to `/kyc` if KYC pending
- Public routes: `/login`, `/register`, `/reset-password`

### Change Detection

The app uses **zoneless change detection** (`provideZonelessChangeDetection()`). Do not use `ChangeDetectorRef.markForCheck()` or `zone.run()`. Rely on Signals and `AsyncPipe` to drive updates.

## Key Coding Patterns

- **Standalone components only** — no NgModules anywhere
- **Strict TypeScript** — `strict: true`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature`
- **Immutability** — always spread to produce new objects, never mutate state in-place
- **Path aliases** — use `@identity/*` for app-internal imports, `@banking/design-system` for the design system
- **No `console.log`** — use proper Angular logging or omit in production code
- Template validation is strict; all inputs must be typed

## Infrastructure Dependencies

Local services required for full functionality:

| Service | URL | Purpose |
|---------|-----|---------|
| IAM API | `http://localhost:8080/api/v1` | Auth, registration, sessions |
| Keycloak | `http://localhost:9090` | OAuth 2.0 / OIDC (realm: `banking`, client: `identity-mfe`) |

Environment config lives in `src/environments/`.

## Testing Approach

- **Unit tests**: `tests/unit/**/*.spec.ts` — Jasmine + Angular TestBed. Target ≥ 80% coverage.
- **Integration tests**: `tests/integration/**` — API-level tests with real HTTP calls stubbed.
- **E2E tests**: `tests/e2e/**` — Playwright against the running dev server.

Coverage is generated automatically with `npm run test`. Excluded from coverage: `src/environments/**` and `src/main.ts`.
