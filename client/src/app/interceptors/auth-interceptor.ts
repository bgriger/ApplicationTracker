import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../services/auth';

// Attaches the JWT to every outgoing request that has one.
// Functional interceptor (modern standalone/zoneless Angular).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const token = auth.getToken();

  // No token (e.g. login/register calls before auth) — pass through untouched.
  if (!token) {
    return next(req);
  }

  // Clone the request adding the Authorization header.
  // Requests are immutable, so we clone rather than mutate.
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq);
};