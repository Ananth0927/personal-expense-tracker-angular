import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse } from './models';

const TOKEN_KEY = 'spendwise_token';
const USER_KEY = 'spendwise_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly userState = signal<{ userId: number | null; name: string; email: string } | null>(this.readUser());
  readonly currentUser = this.userState.asReadonly();
  readonly isLoggedIn = computed(() => !!this.getToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(payload: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload).pipe(tap(res => this.saveSession(res)));
  }

  register(payload: { name: string; email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userState.set(null);
    this.router.navigateByUrl('/login');
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    const user = { userId: res.userId, name: res.name, email: res.email };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.userState.set(user);
  }

  private readUser(): { userId: number | null; name: string; email: string } | null {
    try {
      const value = localStorage.getItem(USER_KEY);
      if (!value) return null;
      const user = JSON.parse(value) as { userId?: unknown; name?: unknown; email?: unknown };
      if (typeof user.name !== 'string' || typeof user.email !== 'string') return null;
      return {
        userId: typeof user.userId === 'number' && Number.isInteger(user.userId) ? user.userId : null,
        name: user.name,
        email: user.email
      };
    } catch {
      return null;
    }
  }
}
