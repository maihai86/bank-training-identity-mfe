import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface WebAuthnRegistrationOptions {
  challenge: string;
  rpId: string;
  userId: string;
  userName: string;
  timeout: number;
}

export interface WebAuthnAuthOptions {
  challenge: string;
  rpId: string;
  timeout: number;
  allowCredentials: Array<{ id: string; type: 'public-key' }>;
}

@Injectable({ providedIn: 'root' })
export class WebAuthnService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  readonly isSupported = !!window.PublicKeyCredential;

  /**
   * Fetch registration options from IAM Service, then call browser WebAuthn API.
   * Returns attestation response to send back for server-side verification.
   */
  async register(): Promise<PublicKeyCredential> {
    const options = await this.http
      .post<WebAuthnRegistrationOptions>(`${this.base}/webauthn/register/options`, {})
      .toPromise();

    if (!options) throw new Error('WEBAUTHN_NO_OPTIONS');

    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: this.base64ToBuffer(options.challenge),
        rp: { id: options.rpId, name: 'VietDigiBank' },
        user: {
          id: this.base64ToBuffer(options.userId),
          name: options.userName,
          displayName: options.userName,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },   // ES256
          { type: 'public-key', alg: -257 },  // RS256
        ],
        timeout: options.timeout,
        attestation: 'none',
        authenticatorSelection: {
          userVerification: 'preferred',
          residentKey: 'preferred',
        },
      },
    });

    if (!credential || !(credential instanceof PublicKeyCredential)) {
      throw new Error('WEBAUTHN_REGISTRATION_FAILED');
    }
    return credential;
  }

  /**
   * Authenticate using a previously registered FIDO2 credential.
   */
  async authenticate(challengeOptions: WebAuthnAuthOptions): Promise<PublicKeyCredential> {
    const credential = await navigator.credentials.get({
      publicKey: {
        challenge: this.base64ToBuffer(challengeOptions.challenge),
        rpId: challengeOptions.rpId,
        timeout: challengeOptions.timeout,
        allowCredentials: challengeOptions.allowCredentials.map((c) => ({
          id: this.base64ToBuffer(c.id),
          type: c.type,
        })),
        userVerification: 'preferred',
      },
    });

    if (!credential || !(credential instanceof PublicKeyCredential)) {
      throw new Error('WEBAUTHN_AUTH_FAILED');
    }
    return credential;
  }

  getRegistrationOptions(): Observable<WebAuthnRegistrationOptions> {
    return this.http.post<WebAuthnRegistrationOptions>(
      `${this.base}/webauthn/register/options`, {}
    );
  }

  verifyRegistration(credential: PublicKeyCredential): Observable<void> {
    const response = credential.response as AuthenticatorAttestationResponse;
    return this.http.post<void>(`${this.base}/webauthn/register/verify`, {
      id: credential.id,
      rawId: this.bufferToBase64(credential.rawId),
      response: {
        clientDataJSON: this.bufferToBase64(response.clientDataJSON),
        attestationObject: this.bufferToBase64(response.attestationObject),
      },
    });
  }

  getAuthOptions(): Observable<WebAuthnAuthOptions> {
    return this.http.post<WebAuthnAuthOptions>(
      `${this.base}/webauthn/authenticate/options`, {}
    );
  }

  verifyAuthentication(credential: PublicKeyCredential): Observable<{ accessToken: string; refreshToken: string }> {
    const response = credential.response as AuthenticatorAssertionResponse;
    return this.http.post<{ accessToken: string; refreshToken: string }>(
      `${this.base}/webauthn/authenticate/verify`,
      {
        id: credential.id,
        rawId: this.bufferToBase64(credential.rawId),
        response: {
          clientDataJSON: this.bufferToBase64(response.clientDataJSON),
          authenticatorData: this.bufferToBase64(response.authenticatorData),
          signature: this.bufferToBase64(response.signature),
          userHandle: response.userHandle ? this.bufferToBase64(response.userHandle) : null,
        },
      }
    );
  }

  private base64ToBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  private bufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
}
