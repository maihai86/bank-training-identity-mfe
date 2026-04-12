# Identity MFE

Micro-frontend for UC-01 (Onboarding & Identity) of the VietDigiBank Digital Banking Ecosystem.

Handles all user identity flows: registration, eKYC, MFA setup, login, biometric auth, password reset, trusted device management, and session management. Runs on port **4201** and is lazy-loaded by the Shell App via Native Federation.

---

## Architecture Overview

```
Shell App (host)
└── identity-mfe (remote @ http://localhost:4201)
    ├── /auth/login           → LoginPageComponent
    ├── /auth/register        → RegistrationPageComponent (3-step wizard)
    ├── /auth/kyc             → EkycWizardPageComponent (4-step wizard)
    ├── /auth/mfa-setup       → MFA setup flow
    ├── /auth/reset-password  → Reset credentials flow
    ├── /account/devices      → DeviceListComponent
    └── /account/sessions     → SessionListComponent
```

**Tech stack:** Angular 19 · Native Federation · NgRx Signals · Angular Material 3 · Zoneless CD · Playwright E2E

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | ≥ 20 LTS | |
| Angular CLI | ≥ 19 | `npm i -g @angular/cli` |
| Docker | Any recent | For local backend services |
| Chrome / Chromium | Latest | Required for Karma tests |

Master repository (for documentation and context when using Claude Code): https://github.com/maihai86/Banking-Training

Clone the master repository:
```bash
git clone https://github.com/maihai86/Banking-Training.git
cd base-training
```

Then clone this repository into the same directory.
```bash
git clone https://github.com/maihai86/bank-training-identity-mfe.git frontend-identity-mfe
```

**Local backend services** (required for full functionality):

| Service | URL | How to start |
|---------|-----|-------------|
| IAM Service (.NET 9) | `http://localhost:8080` | `cd ../backend-iam && dotnet run` |
| Keycloak | `http://localhost:9090` | `docker compose up keycloak` |
| KYC Service (.NET 9) | `http://localhost:8081` | `cd ../backend-kyc && dotnet run` |

> The MFE starts without backend services but all API calls will fail.

---

## Run

### Install dependencies

```bash
npm install
```

### Development server

```bash
npm start
# Dev server at http://localhost:4201
# Hot reload enabled
```

The MFE runs standalone with its own `index.html`. To load it inside the Shell App, start the Shell separately and it will fetch `remoteEntry.json` from port 4201.

### Environment configuration

Environment config is in `src/environments/`:

```typescript
// src/environments/environment.ts  (development)
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api/v1',
  keycloakUrl: 'http://localhost:9090',
  keycloakRealm: 'banking',
  keycloakClientId: 'identity-mfe',
};
```

To point at a different backend, edit `environment.ts` — no rebuild needed in dev mode.

---

## Debug

### VS Code

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Debug Identity MFE",
      "url": "http://localhost:4201",
      "webRoot": "${workspaceFolder}/src",
      "sourceMapPathOverrides": {
        "webpack:///./src/*": "${webRoot}/*"
      }
    }
  ]
}
```

Start the dev server (`npm start`) then press F5.

### Angular DevTools

Install the [Angular DevTools](https://angular.dev/tools/devtools) Chrome extension. It provides:
- Component tree inspection
- Signal values in real time
- Change detection profiling

### NgRx Signals DevTools

Use the [Redux DevTools Extension](https://chrome.google.com/webstore/detail/redux-devtools/) browser extension. NgRx Signals stores expose their state when devtools is installed.

### Debugging HTTP requests

All requests include an `X-Correlation-ID` header (UUID per request). Use browser DevTools → Network tab → filter by the correlation ID to trace a request across services.

### Debugging token state

Open browser console and run:

```javascript
// Inspect token store (Angular DI is accessible via ng.getComponent)
// Use Angular DevTools instead for a proper UI
```

### Single test file

```bash
npx ng test --include="tests/unit/features/login/**/*.spec.ts" --watch=false
```

---

## Test

```bash
npm run test          # Unit tests + coverage report (Karma + Jasmine)
npm run test:ci       # Headless unit tests (for CI pipelines)
npm run e2e           # Playwright E2E tests (requires running dev server)
```

Coverage report is generated at `coverage/identity-mfe/index.html`.

For E2E tests, the dev server must be running first:

```bash
# Terminal 1
npm start

# Terminal 2
npm run e2e
```

---

## Lint & Type Check

```bash
npm run lint          # Angular ESLint
npx tsc --noEmit      # TypeScript type check without emitting files
```

---

## Publish / Deploy

### 1. Production build

```bash
npm run build:prod
# Output: dist/identity-mfe/
```

The build outputs:
- `remoteEntry.json` — Native Federation manifest (must be publicly accessible)
- Static JS/CSS chunks with content hashes

### 2. Configure the Shell App

The Shell App needs to know the production URL of this MFE. Set the remote URL in the Shell's `federation.config.ts` or via environment variable:

```typescript
// shell/federation.config.ts
remotes: {
  'identity-mfe': process.env['IDENTITY_MFE_URL'] + '/remoteEntry.json',
  // e.g. https://identity.vietdigibank.com/remoteEntry.json
}
```

### 3. Deploy

```bash
# Copy dist/identity-mfe/ to your static hosting (S3, Azure Blob, NGINX, etc.)
# Ensure remoteEntry.json is served with:
#   Cache-Control: no-cache   (so Shell always fetches latest manifest)
#   CORS: Access-Control-Allow-Origin: <shell-domain>

# Example: upload to Azure Blob Storage
az storage blob upload-batch \
  --source dist/identity-mfe \
  --destination '$web' \
  --account-name vietdigibank-identity-mfe \
  --overwrite
```

### 4. Required HTTP headers for hosting

```
# remoteEntry.json
Cache-Control: no-cache, no-store, must-revalidate
Access-Control-Allow-Origin: https://app.vietdigibank.com

# JS/CSS chunks (content-hashed filenames)
Cache-Control: public, max-age=31536000, immutable
```

### 5. Production environment

Set environment variables at build time or use Angular's file replacement in `angular.json`:

```bash
ng build --configuration production
# Uses src/environments/environment.production.ts
```

### 6. Docker (optional)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:prod

FROM nginx:alpine
COPY --from=build /app/dist/identity-mfe /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

---

## Project Structure

```
src/app/
├── core/            # Singleton services (auth guards, interceptors, token store)
├── features/        # Lazy-loaded feature areas (one folder per use case)
│   ├── login/
│   ├── registration/
│   ├── ekyc/
│   ├── mfa-setup/
│   ├── reset-credentials/
│   ├── biometric-auth/
│   ├── trusted-devices/
│   └── active-sessions/
└── shared/          # Reusable components, validators, pipes
tests/
├── unit/            # Jasmine specs (mirrors src/app structure)
├── integration/     # TestBed integration tests
└── e2e/             # Playwright tests
```

See `CLAUDE.md` for full architecture details and coding conventions.

---

## Related Documentation

| Document | Location |
|----------|----------|
| UC-01 Frontend Design | `../docs/design/uc01/uc01-frontend-identity-mfe.md` |
| UC-01 Overview | `../docs/design/uc01/uc01-overview.md` |
| IAM Service Design | `../docs/design/uc01/uc01-backend-iam-service.md` |
| KYC Service Design | `../docs/design/uc01/uc01-backend-kyc-service.md` |
| UI Design System | `../docs/design/ui-design-proposal.md` |
| UI Mockups | `../docs/design/uc01/ui-mockups/` |
| System Architecture | `../docs/architecture/digital-banking-architecture-design.md` |
