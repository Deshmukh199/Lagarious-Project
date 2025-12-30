import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Exclude login endpoint from adding token
  if (req.url.includes('/auth/login')) {
    return next(req);
  }

  const authService = inject(AuthService);
  // Get token - try service first, then localStorage directly as fallback
  let token = authService.getToken();
  if (!token) {
    // Fallback: read directly from localStorage
    token = localStorage.getItem('auth_token');
  }

  if (token && token.trim()) {
    const trimmedToken = token.trim();
    
    // Try with Bearer prefix first (standard JWT format)
    // If server expects different format, you can change this
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${trimmedToken}`
      }
    });
    
    return next(clonedReq);
  }

  // If no token, proceed without authorization header
  return next(req);
};

