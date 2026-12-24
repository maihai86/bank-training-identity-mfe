import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, ActivatedRouteSnapshot, GuardResult, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { kycStatusGuard } from '../../../../src/app/core/auth/kyc-status.guard';
import { environment } from '../../../../src/environments/environment';

function runGuard() {
  return TestBed.runInInjectionContext(() =>
    kycStatusGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  ) as Observable<GuardResult>;
}

describe('kycStatusGuard', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should return true when KYC status is APPROVED', fakeAsync(() => {
    let result: unknown;
    runGuard().subscribe((r) => (result = r));

    http.expectOne(`${environment.apiBaseUrl}/kyc/status`).flush({ status: 'APPROVED' });
    tick();

    expect(result).toBe(true);
  }));

  it('should redirect to /kyc when KYC status is PENDING', fakeAsync(() => {
    let result: unknown;
    runGuard().subscribe((r) => (result = r));

    http.expectOne(`${environment.apiBaseUrl}/kyc/status`).flush({ status: 'PENDING' });
    tick();

    expect((result as { toString(): string }).toString()).toBe('/kyc');
  }));

  it('should redirect to /kyc when KYC status is NOT_STARTED', fakeAsync(() => {
    let result: unknown;
    runGuard().subscribe((r) => (result = r));

    http.expectOne(`${environment.apiBaseUrl}/kyc/status`).flush({ status: 'NOT_STARTED' });
    tick();

    expect((result as { toString(): string }).toString()).toBe('/kyc');
  }));

  it('should redirect to /login when the API call fails', fakeAsync(() => {
    let result: unknown;
    runGuard().subscribe((r) => (result = r));

    http.expectOne(`${environment.apiBaseUrl}/kyc/status`).flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );
    tick();

    expect((result as { toString(): string }).toString()).toBe('/login');
  }));
});
