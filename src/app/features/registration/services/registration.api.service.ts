import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { RegistrationFormData } from '../store/registration.store';

export interface RegistrationResponse {
  userId: string;
  provisionalToken: string;  // Used to access /kyc/* before full authentication
}

@Injectable({ providedIn: 'root' })
export class RegistrationApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  register(data: RegistrationFormData): Observable<RegistrationResponse> {
    return this.http.post<RegistrationResponse>(`${this.base}/auth/register`, {
      firstName: data.firstName,
      lastName: data.lastName,
      dateOfBirth: data.dateOfBirth,
      email: data.email,
      phoneNumber: data.phoneNumber,
      password: data.password,
    });
  }
}
