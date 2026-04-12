import { ApplicationConfig, provideExperimentalZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideRouter, withPreloading, NoPreloading } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { authInterceptor } from './core/http/auth.interceptor';
import { refreshInterceptor } from './core/http/refresh.interceptor';
import { correlationIdInterceptor } from './core/http/correlation-id.interceptor';
import { IDENTITY_ROUTES } from './identity.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideExperimentalZonelessChangeDetection(),  // Angular v19 — Signals-based, no Zone.js
    provideAnimationsAsync(),
    provideHttpClient(
      withFetch(),                     // Native fetch API
      withInterceptors([
        correlationIdInterceptor,      // Inject X-Correlation-ID header
        authInterceptor,               // Inject Authorization: Bearer
        refreshInterceptor,            // Handle 401 → refresh → retry
      ])
    ),
    provideRouter(IDENTITY_ROUTES, withPreloading(NoPreloading)),
  ],
};
