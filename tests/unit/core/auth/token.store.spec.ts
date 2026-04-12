import { TestBed } from '@angular/core/testing';
import { TokenStore } from '../../../../src/app/core/auth/token.store';

describe('TokenStore', () => {
  let store: InstanceType<typeof TokenStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [TokenStore] });
    store = TestBed.inject(TokenStore);
  });

  it('should start with no tokens', () => {
    expect(store.accessToken()).toBeNull();
    expect(store.refreshToken()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('should set tokens correctly', () => {
    store.setTokens({
      accessToken: 'access-123',
      refreshToken: 'refresh-456',
      expiresIn: 300,
    });

    expect(store.accessToken()).toBe('access-123');
    expect(store.refreshToken()).toBe('refresh-456');
    expect(store.isAuthenticated()).toBe(true);
  });

  it('should clear tokens', () => {
    store.setTokens({
      accessToken: 'access-123',
      refreshToken: 'refresh-456',
      expiresIn: 300,
    });

    store.clearTokens();

    expect(store.accessToken()).toBeNull();
    expect(store.refreshToken()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('should set provisional token for KYC flow', () => {
    store.setProvisionalToken('provisional-abc');
    expect(store.provisionalToken()).toBe('provisional-abc');
    expect(store.isAuthenticated()).toBe(false); // provisional ≠ authenticated
  });

  it('should detect expired token', () => {
    // Set token expiring in the past
    store.setTokens({
      accessToken: 'access-123',
      refreshToken: 'refresh-456',
      expiresIn: -1,   // already expired
    });

    expect(store.isTokenExpired()).toBe(true);
  });

  it('should detect valid (non-expired) token', () => {
    store.setTokens({
      accessToken: 'access-123',
      refreshToken: 'refresh-456',
      expiresIn: 300,  // 5 minutes from now
    });

    expect(store.isTokenExpired()).toBe(false);
  });
});
