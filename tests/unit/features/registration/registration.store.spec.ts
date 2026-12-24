import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RegistrationStore } from '../../../../src/app/features/registration/store/registration.store';
import { TokenStore } from '../../../../src/app/core/auth/token.store';
import { environment } from '../../../../src/environments/environment';

const STEP1 = { firstName: 'Nguyen', lastName: 'Van A', dateOfBirth: '1990-01-15' };
const STEP2 = { email: 'vana@test.com', phoneNumber: '0901234567' };
const STEP3 = { password: 'Test@1234!', agreedToTerms: true };

describe('RegistrationStore', () => {
  let store: InstanceType<typeof RegistrationStore>;
  let tokenStore: InstanceType<typeof TokenStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RegistrationStore,
        TokenStore,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });

    store = TestBed.inject(RegistrationStore);
    tokenStore = TestBed.inject(TokenStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should start with completedStep = 0 and empty formData', () => {
    expect(store.completedStep()).toBe(0);
    expect(store.formData()).toEqual({});
    expect(store.isSubmitting()).toBe(false);
    expect(store.errorMessage()).toBeNull();
  });

  it('should accumulate form data across steps', () => {
    store.saveStep(1, STEP1);
    expect(store.completedStep()).toBe(1);
    expect(store.formData()).toEqual(jasmine.objectContaining(STEP1));

    store.saveStep(2, STEP2);
    expect(store.completedStep()).toBe(2);
    expect(store.formData()).toEqual(jasmine.objectContaining({ ...STEP1, ...STEP2 }));
  });

  it('should not decrease completedStep when saving an earlier step', () => {
    store.saveStep(2, STEP2);
    expect(store.completedStep()).toBe(2);

    store.saveStep(1, STEP1);
    expect(store.completedStep()).toBe(2); // stays at max
  });

  it('canProceedToStep2 should be true after saving step 1', () => {
    expect(store.canProceedToStep2()).toBe(false);
    store.saveStep(1, STEP1);
    expect(store.canProceedToStep2()).toBe(true);
  });

  it('canProceedToStep3 should be true after saving step 2', () => {
    expect(store.canProceedToStep3()).toBe(false);
    store.saveStep(2, STEP2);
    expect(store.canProceedToStep3()).toBe(true);
  });

  it('should set isSubmitting on submit', fakeAsync(() => {
    store.saveStep(1, STEP1);
    store.saveStep(2, STEP2);
    store.saveStep(3, STEP3);
    store.submit(undefined);

    expect(store.isSubmitting()).toBe(true);

    http.expectOne(`${environment.apiBaseUrl}/auth/register`).flush({
      provisionalToken: 'prov-tok-123',
    });
    tick();
  }));

  it('should store provisional token on successful registration', fakeAsync(() => {
    store.saveStep(1, STEP1);
    store.saveStep(2, STEP2);
    store.saveStep(3, STEP3);
    store.submit(undefined);

    http.expectOne(`${environment.apiBaseUrl}/auth/register`).flush({
      provisionalToken: 'prov-tok-123',
    });
    tick();

    expect(store.isSubmitting()).toBe(false);
    expect(tokenStore.provisionalToken()).toBe('prov-tok-123');
  }));

  it('should set errorMessage on EMAIL_EXISTS error', fakeAsync(() => {
    store.saveStep(1, STEP1);
    store.saveStep(2, STEP2);
    store.saveStep(3, STEP3);
    store.submit(undefined);

    http.expectOne(`${environment.apiBaseUrl}/auth/register`).flush(
      { code: 'EMAIL_EXISTS', message: 'Email already exists' },
      { status: 409, statusText: 'Conflict' }
    );
    tick();

    expect(store.isSubmitting()).toBe(false);
    expect(store.errorCode()).toBe('EMAIL_EXISTS');
    expect(store.errorMessage()).toContain('Email này đã được sử dụng');
  }));

  it('should reset state to initial values', () => {
    store.saveStep(2, { ...STEP1, ...STEP2 });
    store.reset();

    expect(store.completedStep()).toBe(0);
    expect(store.formData()).toEqual({});
    expect(store.errorMessage()).toBeNull();
  });
});
