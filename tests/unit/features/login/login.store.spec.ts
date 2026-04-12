import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginStore } from '../../../../src/app/features/login/store/login.store';
import { TokenStore } from '../../../../src/app/core/auth/token.store';
import { environment } from '../../../../src/environments/environment';

describe('LoginStore', () => {
  let store: InstanceType<typeof LoginStore>;
  let tokenStore: InstanceType<typeof TokenStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginStore,
        TokenStore,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    store = TestBed.inject(LoginStore);
    tokenStore = TestBed.inject(TokenStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should start in idle phase', () => {
    expect(store.phase()).toBe('idle');
    expect(store.isLoading()).toBe(false);
    expect(store.errorMessage()).toBeNull();
  });

  it('should set loading state on login', fakeAsync(() => {
    store.login({ email: 'user@test.com', password: 'Test@1234', codeChallenge: 'abc' });

    expect(store.isLoading()).toBe(true);

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ status: 'SUCCESS', tokens: { accessToken: 'at', refreshToken: 'rt', expiresIn: 300 } });
    tick();

    expect(store.isLoading()).toBe(false);
  }));

  it('should transition to success phase on successful login without MFA', fakeAsync(() => {
    store.login({ email: 'user@test.com', password: 'Test@1234', codeChallenge: 'abc' });

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ status: 'SUCCESS', tokens: { accessToken: 'at', refreshToken: 'rt', expiresIn: 300 } });
    tick();

    expect(store.phase()).toBe('success');
    expect(tokenStore.accessToken()).toBe('at');
  }));

  it('should transition to mfa_pending phase when MFA is required', fakeAsync(() => {
    store.login({ email: 'user@test.com', password: 'Test@1234', codeChallenge: 'abc' });

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ status: 'MFA_REQUIRED', mfaSessionToken: 'mfa-tok', mfaType: 'TOTP' });
    tick();

    expect(store.phase()).toBe('mfa_pending');
    expect(store.isMfaPending()).toBe(true);
    expect(tokenStore.mfaSessionToken()).toBe('mfa-tok');
  }));

  it('should set errorMessage on login failure', fakeAsync(() => {
    store.login({ email: 'user@test.com', password: 'wrong', codeChallenge: 'abc' });

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ code: 'INVALID_CREDENTIALS', message: 'Invalid' }, { status: 401, statusText: 'Unauthorized' });
    tick();

    expect(store.phase()).toBe('error');
    expect(store.errorMessage()).toBeTruthy();
  }));

  it('should reset to idle phase on reset()', fakeAsync(() => {
    store.login({ email: 'u@t.com', password: 'p', codeChallenge: 'c' });
    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ status: 'MFA_REQUIRED', mfaSessionToken: 't', mfaType: 'TOTP' });
    tick();

    store.reset();

    expect(store.phase()).toBe('idle');
    expect(store.errorMessage()).toBeNull();
  }));
});
