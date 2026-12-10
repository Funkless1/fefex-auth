import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service';
import { ErrorService } from '../services/error-service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const errorService = inject(ErrorService);


  function toMessages(error: HttpErrorResponse): string[] {
    if (error.status === 0) {
      return ['Cannot reach server'];
    }

    //the api something
    if (Array.isArray(error.error)) {
      return error.error;
    }

    return [error.message];
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      errorService.issueErrorAlert(toMessages(error));

      if ((error.status === 401 || error.status === 403) && !req.url.endsWith('/auth/login')) {
        authService.logout();
      }

      return throwError(() => error);
    })
  );
};
