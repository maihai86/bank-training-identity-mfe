# Identity MFE — Task List

> Last updated: 2026-04-07
> Status legend: ✅ Done · 🔄 In Progress · ⬜ Todo · ❌ Blocked

---

## Phase 0: Project Setup & Infrastructure

| # | Task | Status | Notes |
|---|------|--------|-------|
| 0.1 | Initialize Angular 19 project with Native Federation | ✅ Done | Port 4201, `@angular-architects/native-federation` |
| 0.2 | Configure `federation.config.ts` — expose `./Routes` | ✅ Done | |
| 0.3 | Configure `tsconfig` (strict, path aliases `@identity/*`) | ✅ Done | |
| 0.4 | Set up Angular Material + custom banking theme | ✅ Done | `styles.scss` |
| 0.5 | Configure `angular.json` with production budgets | ✅ Done | |
| 0.6 | Set up Karma + Jasmine (unit tests) | ✅ Done | |
| 0.7 | Set up Playwright (E2E tests) | ✅ Done | `playwright test` |
| 0.8 | Configure ESLint (Angular rules) | ✅ Done | |
| 0.9 | Set up environments (`environment.ts`, `environment.production.ts`) | ✅ Done | |
| 0.10 | Create `CLAUDE.md` for AI assistant guidance | ✅ Done | |
| 0.11 | Create `README.md` (run, debug, publish guide) | ✅ Done | |
| 0.12 | Create `TASKS.md` (this file) | ✅ Done | |

---

## Phase 1: Core Infrastructure

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1.1 | `TokenStore` — in-memory Signal store for access/provisional/mfa tokens | ✅ Done | `core/auth/token.store.ts` |
| 1.2 | `PkceService` — PKCE code_verifier / code_challenge generation | ✅ Done | `core/auth/pkce.service.ts` |
| 1.3 | `DeviceFingerprintService` — browser fingerprint for device trust | ✅ Done | `core/auth/device-fingerprint.service.ts` |
| 1.4 | `authGuard` — redirect to `/auth/login` if no accessToken | ✅ Done | `core/auth/auth.guard.ts` |
| 1.5 | `kycStatusGuard` — redirect to `/auth/kyc` if KYC pending | ✅ Done | `core/auth/kyc-status.guard.ts` |
| 1.6 | `correlationIdInterceptor` — adds `X-Correlation-ID` UUID header | ✅ Done | `core/http/correlation-id.interceptor.ts` |
| 1.7 | `authInterceptor` — injects `Authorization: Bearer` from TokenStore | ✅ Done | `core/http/auth.interceptor.ts` |
| 1.8 | `refreshInterceptor` — catches 401, refreshes token, retries request | ✅ Done | `core/http/refresh.interceptor.ts` |
| 1.9 | `ApiError` model — typed error envelope | ✅ Done | `core/errors/api-error.model.ts` |
| 1.10 | `ErrorHandlerService` — global error handler | ✅ Done | `core/errors/error-handler.service.ts` |
| 1.11 | Configure `app.config.ts` — zoneless CD, interceptor chain, router | ✅ Done | |

---

## Phase 2: Shared Components & Utilities

| # | Task | Status | Notes |
|---|------|--------|-------|
| 2.1 | `StepIndicatorComponent` — progress bar for multi-step wizards | ✅ Done | `shared/components/step-indicator/` |
| 2.2 | `OtpInputComponent` — 6-digit OTP input with auto-advance | ✅ Done | `shared/components/otp-input/` |
| 2.3 | `PasswordStrengthComponent` — visual password strength meter | ✅ Done | `shared/components/password-strength/` |
| 2.4 | `SessionTimerComponent` — countdown timer for session expiry | ✅ Done | `shared/components/session-timer/` |
| 2.5 | `SecurityBadgeComponent` — "Kết nối bảo mật" indicator | ✅ Done | `shared/components/security-badge/` |
| 2.6 | `phoneVnValidator` — validate Vietnamese phone numbers | ✅ Done | `shared/validators/phone-vn.validator.ts` |
| 2.7 | `passwordPolicyValidator` — enforce password complexity rules | ✅ Done | `shared/validators/password-policy.validator.ts` |
| 2.8 | `otpFormatValidator` — validate 6-digit OTP format | ✅ Done | `shared/validators/otp-format.validator.ts` |
| 2.9 | `MaskPhonePipe` — mask phone number (e.g., 0912***456) | ✅ Done | `shared/pipes/mask-phone.pipe.ts` |

---

## Phase 3: Feature — Login (UC01_4)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 3.1 | `LoginApiService` — POST /auth/login, POST /auth/mfa/verify | ✅ Done | |
| 3.2 | `LoginStore` — state machine: idle→loading→mfa_pending→success | ✅ Done | |
| 3.3 | `LoginPageComponent` — page shell with phase switching | ✅ Done | |
| 3.4 | `CredentialFormComponent` — email/password form with PKCE | ✅ Done | |
| 3.5 | `MfaChallengeComponent` — OTP entry for TOTP/SMS | ✅ Done | |
| 3.6 | `TrustedDevicePromptComponent` — post-login trust device dialog | ✅ Done | |
| 3.7 | `login.routes.ts` | ✅ Done | |

---

## Phase 4: Feature — Registration (UC01_1)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 4.1 | `RegistrationApiService` — POST /auth/register | ✅ Done | |
| 4.2 | `RegistrationStore` — multi-step form state accumulation | ✅ Done | |
| 4.3 | `RegistrationPageComponent` — wizard shell with step indicator | ✅ Done | |
| 4.4 | `Step1PersonalInfoComponent` — first/last name, date of birth | ✅ Done | |
| 4.5 | `Step2ContactInfoComponent` — email, phone number | ✅ Done | |
| 4.6 | `Step3CredentialsComponent` — password + confirm + terms | ✅ Done | |
| 4.7 | `RegistrationStepGuard` — prevent skipping steps | ✅ Done | |
| 4.8 | `registration.routes.ts` | ✅ Done | |

---

## Phase 5: Feature — eKYC (UC01_2)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 5.1 | `KycApiService` — POST /kyc/cases, POST /kyc/documents, GET /kyc/cases/:id | ✅ Done | |
| 5.2 | `LivenessSdkService` — Azure AI Face Liveness SDK wrapper | ✅ Done | |
| 5.3 | `EkycStore` — 4-step flow: document_upload→liveness→review→result | ✅ Done | |
| 5.4 | `EkycWizardPageComponent` — wizard shell | ✅ Done | |
| 5.5 | `DocumentUploadComponent` — file upload for CCCD/Passport | ✅ Done | |
| 5.6 | `LivenessCaptureComponent` — camera + liveness SDK integration | ✅ Done | |
| 5.7 | `ReviewExtractedDataComponent` — confirm OCR-extracted data | ✅ Done | |
| 5.8 | `KycResultComponent` — approved/pending/rejected result screen | ✅ Done | |
| 5.9 | `ekyc.routes.ts` | ✅ Done | |

---

## Phase 6: Feature — MFA Setup (UC01_3)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 6.1 | `MfaApiService` — GET /mfa/totp/setup, POST /mfa/totp/verify, POST /mfa/sms/setup | ✅ Done | |
| 6.2 | `MfaSetupStore` — method selection + setup state | ✅ Done | |
| 6.3 | `MfaMethodSelectorComponent` — choose TOTP or SMS | ✅ Done | |
| 6.4 | `TotpSetupComponent` — QR code display + manual entry + verify | ✅ Done | |
| 6.5 | `SmsOtpSetupComponent` — phone number entry + OTP verify | ✅ Done | |
| 6.6 | `MfaCompleteComponent` — success confirmation screen | ✅ Done | |
| 6.7 | `mfa-setup.routes.ts` | ✅ Done | |

---

## Phase 7: Feature — Reset Credentials (UC01_6)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 7.1 | `ResetCredentialsApiService` — POST /auth/reset/initiate, POST /auth/reset/verify-otp, POST /auth/reset/confirm | ✅ Done | |
| 7.2 | `ResetCredentialsStore` — 3-step flow state | ✅ Done | |
| 7.3 | `InitiateResetComponent` — email/phone input | ✅ Done | |
| 7.4 | `OtpVerificationComponent` — OTP entry with resend | ✅ Done | |
| 7.5 | `NewPasswordFormComponent` — new password + confirm | ✅ Done | |
| 7.6 | `ResetCompleteComponent` — success screen | ✅ Done | |
| 7.7 | `reset-credentials.routes.ts` | ✅ Done | |

---

## Phase 8: Feature — Biometric Auth (UC01_5)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 8.1 | `WebAuthnService` — navigator.credentials wrapper (register + authenticate) | ✅ Done | |
| 8.2 | `BiometricPromptComponent` — WebAuthn trigger + states | ✅ Done | |
| 8.3 | `BiometricFallbackComponent` — shown when WebAuthn unsupported | ✅ Done | |
| 8.4 | `biometric-auth.routes.ts` | ✅ Done | |

---

## Phase 9: Feature — Trusted Devices (UC01_7)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 9.1 | `DevicesApiService` — GET /devices, DELETE /devices/:id, DELETE /devices | ✅ Done | |
| 9.2 | `TrustedDevicesStore` — device list + revoke state | ✅ Done | |
| 9.3 | `DeviceListComponent` — list with revoke actions | ✅ Done | |
| 9.4 | `DeviceCardComponent` — single device display | ✅ Done | |
| 9.5 | `RevokeConfirmDialogComponent` — confirmation dialog | ✅ Done | |
| 9.6 | `trusted-devices.routes.ts` | ✅ Done | |

---

## Phase 10: Feature — Active Sessions (UC01_7 extended)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 10.1 | `SessionsApiService` — GET /sessions, DELETE /sessions/:id, DELETE /sessions | ✅ Done | |
| 10.2 | `SessionsStore` — session list + terminate state | ✅ Done | |
| 10.3 | `SessionListComponent` — list with terminate actions | ✅ Done | |
| 10.4 | `RevokeSessionDialogComponent` — confirmation dialog for terminating session | ✅ Done | |
| 10.5 | `active-sessions.routes.ts` | ✅ Done | |

---

## Phase 11: Routing

| # | Task | Status | Notes |
|---|------|--------|-------|
| 11.1 | `identity.routes.ts` — export IDENTITY_ROUTES, DEVICE_ROUTES, SESSION_ROUTES | ✅ Done | Native Federation entry point |

---

## Phase 12: Internationalisation

| # | Task | Status | Notes |
|---|------|--------|-------|
| 12.1 | `vi.json` — Vietnamese translations | ✅ Done | `src/assets/i18n/vi.json` |
| 12.2 | `en.json` — English translations | ✅ Done | `src/assets/i18n/en.json` |

---

## Phase 13: Unit Tests (Target: ≥ 80% coverage)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 13.1 | `token.store.spec.ts` | ✅ Done | |
| 13.2 | `password-policy.validator.spec.ts` | ✅ Done | |
| 13.3 | `login.store.spec.ts` | ✅ Done | |
| 13.4 | `registration.store.spec.ts` | ✅ Done | 8 test cases |
| 13.5 | `trusted-devices.store.spec.ts` | ✅ Done | 8 test cases |
| 13.6 | `sessions.store.spec.ts` | ✅ Done | 8 test cases |
| 13.7 | `auth.guard.spec.ts` | ✅ Done | 4 test cases |
| 13.8 | `kyc-status.guard.spec.ts` | ✅ Done | 4 test cases |
| 13.9 | `pkce.service.spec.ts` | ✅ Done | 7 test cases |
| 13.10 | `ekyc.store.spec.ts` | ⬜ Todo | |
| 13.11 | `mfa-setup.store.spec.ts` | ⬜ Todo | |
| 13.12 | `reset-credentials.store.spec.ts` | ⬜ Todo | |
| 13.13 | `phone-vn.validator.spec.ts` | ✅ Done | 9 test cases |
| 13.14 | `otp-format.validator.spec.ts` | ✅ Done | 7 test cases |
| 13.15 | `mask-phone.pipe.spec.ts` | ✅ Done | 8 test cases |

---

## Phase 14: E2E Tests (Playwright)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 14.1 | `login.spec.ts` — happy path login + MFA challenge | ✅ Done | 8 scenarios |
| 14.2 | `registration.spec.ts` — 3-step registration flow | ✅ Done | 8 scenarios |
| 14.3 | `reset-password.spec.ts` — reset password flow | ✅ Done | 5 scenarios |
| 14.4 | `ekyc.spec.ts` — eKYC wizard flow (mocked SDK) | ⬜ Todo | Requires mocking Azure SDK |
| 14.5 | `devices.spec.ts` — trusted device management | ⬜ Todo | |
| 14.6 | `sessions.spec.ts` — session management | ⬜ Todo | |

---

## Phase 15: Documentation

| # | Task | Status | Notes |
|---|------|--------|-------|
| 15.1 | `CLAUDE.md` — AI assistant guidance | ✅ Done | |
| 15.2 | `README.md` — run, debug, publish guide | ✅ Done | |
| 15.3 | `TASKS.md` — this file | ✅ Done | |

---

## Backlog / Future

| # | Task | Notes |
|---|------|-------|
| B.1 | Accessibility audit (WCAG 2.1 AA) | Screen reader, keyboard navigation |
| B.2 | `ErrorBoundaryComponent` — page-level error display | Currently each component handles its own errors |
| B.3 | Dark mode support | Design system tokens ready; Angular CDK theming needed |
| B.4 | Performance budget enforcement | LCP < 2.5s, INP < 200ms, CLS < 0.1 |
| B.5 | Visual regression tests | Playwright screenshots for key screens |
| B.6 | Storybook integration | Component development in isolation |
| B.7 | i18n runtime switching (vi ↔ en) | Currently static JSON; needs `@angular/localize` or `transloco` |
| B.8 | Biometric registration flow | Currently only biometric auth (login); add WebAuthn registration |
