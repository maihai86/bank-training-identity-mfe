import { Injectable } from '@angular/core';

/**
 * Wrapper around Azure AI Face Liveness SDK (or equivalent).
 * In production, this delegates to the vendor SDK loaded via script tag.
 * The result token is a JWT signed by the vendor that the backend can verify.
 */
@Injectable({ providedIn: 'root' })
export class LivenessSdkService {
  /**
   * Starts an interactive liveness check session.
   * Resolves with a result token to send to the backend.
   */
  async startSession(sessionToken: string): Promise<string> {
    // TODO: Replace with actual Azure AI Face SDK call
    // Example: return await AzureFaceLiveness.start({ sessionToken });
    return new Promise((resolve, reject) => {
      // Stub — will be replaced with vendor SDK integration
      console.warn('[LivenessSdkService] Liveness SDK not yet integrated. Using stub.');
      setTimeout(() => resolve(`stub-result-token-${Date.now()}`), 2000);
    });
  }

  isSupported(): boolean {
    // Camera access required
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }
}
