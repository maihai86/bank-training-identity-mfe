import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { provideRouter } from '@angular/router';
import { authGuard } from '../../../../src/app/core/auth/auth.guard';
import { TokenStore } from '../../../../src/app/core/auth/token.store';

function runGuard(): ReturnType<typeof authGuard> {
  return TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  );
}

describe('authGuard', () => {
  let tokenStore: InstanceType<typeof TokenStore>;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TokenStore,
        provideRouter([]),
      ],
    });

    tokenStore = TestBed.inject(TokenStore);
    router = TestBed.inject(Router);
  });

  it('should return true when a valid accessToken is present', () => {
    tokenStore.setTokens({ accessToken: 'at', refreshToken: 'rt', expiresIn: 300 });
    const result = runGuard();
    expect(result).toBe(true);
  });

  it('should return true when a valid provisionalToken is present', () => {
    tokenStore.setProvisionalToken('prov-tok');
    const result = runGuard();
    expect(result).toBe(true);
  });

  it('should redirect to /auth/login when no token is present', () => {
    const result = runGuard();
    expect(result).not.toBe(true);

    const urlTree = router.createUrlTree(['/auth/login']);
    // Result should be a UrlTree pointing to login
    expect(result.toString()).toContain('auth/login');
  });

  it('should redirect to /auth/login after tokens are cleared', () => {
    tokenStore.setTokens({ accessToken: 'at', refreshToken: 'rt', expiresIn: 300 });
    tokenStore.clearTokens();

    const result = runGuard();
    expect(result.toString()).toContain('auth/login');
  });
});
