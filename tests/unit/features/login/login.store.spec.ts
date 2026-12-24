import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginStore } from '../../../../src/app/features/login/store/login.store';
import { TokenStore } from '../../../../src/app/core/auth/token.store';
import { LoginRequest, LoginResponse } from '../../../../src/app/features/login/services/login.api.service';
import { environment } from '../../../../src/environments/environment';

// rememberDevice: true keeps the store on the trust-device prompt. Without it a successful login assigns
// window.location.href, which reloads the Karma page and aborts the run.
const REQUEST: LoginRequest = {
  email: 'user@test.com',
  password: 'Test@1234',
  codeChallenge: 'abc',
  codeChallengeMethod: 'S256',
  rememberDevice: true,
};

const SUCCESS: LoginResponse = {
  requiresMfa: false,
  mfaToken: null,
  accessToken: 'at',
  refreshToken: 'rt',
  expiresIn: 300,
  sessionId: 'sess-1',
};

const MFA_REQUIRED: LoginResponse = {
  ...SUCCESS,
  requiresMfa: true,
  mfaToken: 'mfa-tok',
  accessToken: null,
};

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
    store.login(REQUEST);

    expect(store.isLoading()).toBe(true);

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush(SUCCESS);
    tick();

    expect(store.isLoading()).toBe(false);
  }));

  it('should store tokens and prompt to trust the device on login without MFA', fakeAsync(() => {
    store.login(REQUEST);

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush(SUCCESS);
    tick();

    expect(store.phase()).toBe('trust_device_prompt');
    expect(tokenStore.accessToken()).toBe('at');
  }));

  it('should transition to mfa_pending phase when MFA is required', fakeAsync(() => {
    store.login(REQUEST);

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush(MFA_REQUIRED);
    tick();

    expect(store.phase()).toBe('mfa_pending');
    expect(store.isMfaPending()).toBe(true);
    expect(tokenStore.mfaSessionToken()).toBe('mfa-tok');
  }));

  it('should set errorMessage on login failure', fakeAsync(() => {
    store.login({ ...REQUEST, password: 'wrong' });

    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({ code: 'INVALID_CREDENTIALS', message: 'Invalid' }, { status: 401, statusText: 'Unauthorized' });
    tick();

    expect(store.phase()).toBe('error');
    expect(store.errorMessage()).toBeTruthy();
  }));

  it('should reset to idle phase on reset()', fakeAsync(() => {
    store.login(REQUEST);
    const req = http.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush(MFA_REQUIRED);
    tick();

    store.reset();

    expect(store.phase()).toBe('idle');
    expect(store.errorMessage()).toBeNull();
  }));
});
