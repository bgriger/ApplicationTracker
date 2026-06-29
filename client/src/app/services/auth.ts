import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  registerBegin(email: string): Observable<{ otpUri: string; secret: string }> {
    return this.http.post<{ otpUri: string; secret: string }>(
      `${this.apiUrl}/auth/register/begin`, { email });
  }

  registerConfirm(email: string, secret: string, otpCode: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(
      `${this.apiUrl}/auth/register/confirm`, { email, secret, otpCode });
  }

  login(email: string, otpCode: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/auth/login`, { email, otpCode });
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  demoLogin(): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/auth/demo`, {});
  }

  isDemo(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.isDemo === 'true' || payload.isDemo === true;
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.removeItem('token');
  }
}
