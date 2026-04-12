import { Injectable } from '@angular/core';

/**
 * PKCE (Proof Key for Code Exchange) helper for OAuth 2.0 authorization code flow.
 * code_verifier is stored in sessionStorage (not memory) because it must survive
 * the redirect back from the authorization server.
 */
@Injectable({ providedIn: 'root' })
export class PkceService {
  private readonly VERIFIER_KEY = 'pkce_code_verifier';

  async generateChallenge(): Promise<{ codeVerifier: string; codeChallenge: string }> {
    const codeVerifier = this.generateVerifier();
    const codeChallenge = await this.deriveChallenge(codeVerifier);
    sessionStorage.setItem(this.VERIFIER_KEY, codeVerifier);
    return { codeVerifier, codeChallenge };
  }

  getStoredVerifier(): string | null {
    return sessionStorage.getItem(this.VERIFIER_KEY);
  }

  clearVerifier(): void {
    sessionStorage.removeItem(this.VERIFIER_KEY);
  }

  private generateVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return this.base64UrlEncode(array);
  }

  private async deriveChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return this.base64UrlEncode(new Uint8Array(digest));
  }

  private base64UrlEncode(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }
}
