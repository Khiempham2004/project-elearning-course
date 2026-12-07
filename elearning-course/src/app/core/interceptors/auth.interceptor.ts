import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const excludedEndpoint = ['/login', '/register', '/refresh'].some((path) =>
    req.url.endsWith(path),
  );
  if (excludedEndpoint) {
    return next(req);
  }

  const token = authService.getToken();
  const authRequest = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authRequest).pipe(
    catchError((error: unknown) => {
      const tokenExpired =
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        error.error?.code === 'TOKEN_EXPIRED';
      if (!tokenExpired || !token) {
        return throwError(() => error);
      }

      return authService.refreshAccessToken().pipe(
        catchError((refreshError: unknown) => {
          authService.logout();
          void router.navigate(['/login']);
          return throwError(() => refreshError);
        }),
        switchMap((newToken) =>
          next(req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })),
        ),
      );
    }),
  );
};
