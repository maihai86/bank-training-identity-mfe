import { TestBed } from '@angular/core/testing';
import { PkceService } from '../../../../src/app/core/auth/pkce.service';

describe('PkceService', () => {
  let service: PkceService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [PkceService] });
    service = TestBed.inject(PkceService);
    sessionStorage.clear();
  });

  afterEach(() => sessionStorage.clear());

  it('should generate a codeVerifier and codeChallenge', async () => {
    const { codeVerifier, codeChallenge } = await service.generateChallenge();

    expect(codeVerifier).toBeTruthy();
    expect(codeChallenge).toBeTruthy();
    expect(codeVerifier).not.toBe(codeChallenge);
  });

  it('codeVerifier should be URL-safe base64 (no +, /, =)', async () => {
    const { codeVerifier } = await service.generateChallenge();
    expect(codeVerifier).not.toMatch(/[+/=]/);
  });

  it('codeChallenge should be URL-safe base64', async () => {
    const { codeChallenge } = await service.generateChallenge();
    expect(codeChallenge).not.toMatch(/[+/=]/);
  });

  it('should persist verifier in sessionStorage', async () => {
    const { codeVerifier } = await service.generateChallenge();
    expect(service.getStoredVerifier()).toBe(codeVerifier);
  });

  it('should return null when no verifier is stored', () => {
    expect(service.getStoredVerifier()).toBeNull();
  });

  it('should clear the stored verifier', async () => {
    await service.generateChallenge();
    service.clearVerifier();
    expect(service.getStoredVerifier()).toBeNull();
  });

  it('should generate a new verifier each call', async () => {
    const first = await service.generateChallenge();
    const second = await service.generateChallenge();
    expect(first.codeVerifier).not.toBe(second.codeVerifier);
    expect(first.codeChallenge).not.toBe(second.codeChallenge);
  });
});
