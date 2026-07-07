import { HttpInterceptorFn } from '@angular/common/http';
import { TOKEN_KEY } from './api.config';

/** Attaches the JWT bearer token to outgoing API requests. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return next(req);
};
