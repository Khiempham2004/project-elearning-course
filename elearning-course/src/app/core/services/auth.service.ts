import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { finalize, map, Observable, shareReplay, throwError } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  ProfileResponse,
  RefreshTokenResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
  UserRole,
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private http: HttpClient) {}
  private readonly apiAuth = 'http://localhost:3001/api/auth';
  private refreshRequest: Observable<string> | null = null;

  register(params: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiAuth}/register`, params);
  }

  login(params: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiAuth}/login`, params, {
      withCredentials: true,
    });
  }

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.apiAuth}/me`);
  }

  refreshAccessToken(): Observable<string> {
    if (this.refreshRequest) {
      return this.refreshRequest;
    }

    this.refreshRequest = this.http
      .post<RefreshTokenResponse>(
        `${this.apiAuth}/refresh`,
        {},
        {
          withCredentials: true,
        },
      )
      .pipe(
        map((response) => {
          if (typeof response?.token !== 'string' || !response.token) {
            throw new Error('Phản hồi refresh token không hợp lệ');
          }
          localStorage.setItem('token', response.token);
          return response.token;
        }),
        finalize(() => {
          this.refreshRequest = null;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    return this.refreshRequest;
  }

  updateProfile(
    params: UpdateProfileRequest,
  ): Observable<UpdateProfileResponse> {
    return this.http.put<UpdateProfileResponse>(`${this.apiAuth}/me`, params);
  }

  saveLoginData(res: AuthResponse) {
    if (typeof res?.token !== 'string' || !res.token) {
      throw new Error('Phản hồi đăng nhập không có token hợp lệ');
    }

    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    const identity = String(
      res.user?.id ?? res.user?._id ?? res.user?.userName ?? 'account',
    );
    const roleLabels: Record<string, string> = {
      admin: 'Quản trị viên',
      teacher: 'Giảng viên',
      student: 'Học viên',
      directory: 'Quản lý danh mục',
      course: 'Quản lý khóa học',
    };
    const key = `notifications-${identity}`;
    let notifications: Array<{
      id: string;
      message: string;
      createdAt: string;
      read: boolean;
    }> = [];
    try {
      notifications = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (!Array.isArray(notifications)) notifications = [];
    } catch {
      notifications = [];
    }
    notifications.unshift({
      id: `login-${Date.now()}`,
      message: `Đăng nhập thành công với vai trò ${roleLabels[res.user?.role] ?? res.user?.role ?? 'người dùng'}.`,
      createdAt: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem(key, JSON.stringify(notifications.slice(0, 30)));
  }
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getHomeForRole(role: UserRole | null): string {
    switch (role) {
      case 'admin':
        return '/admin';
      case 'directory':
        return '/directory';
      case 'teacher':
        return '/teacher';
      case 'student':
        return '/student';
      case 'course':
        return '/courses';
      default:
        return '/login';
    }
  }
  getUserRole(): UserRole | null {
    const user = localStorage.getItem('user');
    if (!user) {
      return null;
    }

    try {
      const parsedUser = JSON.parse(user);
      return typeof parsedUser.role === 'string' ? parsedUser.role : null;
    } catch {
      return null;
    }
  }

  logout(): void {
    this.http
      .delete(
        `${this.apiAuth}/logout`,
        {
          body: {},
          withCredentials: true,
        },
      )
      .subscribe({
        error: (error) => {
          console.error('Lỗi thu hồi phiên đăng nhập:', error);
        },
      });

    this.clearSession();
  }

  clearSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.refreshRequest = null;
  }
}
