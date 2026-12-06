import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const token = localStorage.getItem('spendwise_token');
  return token ? true : inject(Router).createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const token = localStorage.getItem('spendwise_token');
  return token ? inject(Router).createUrlTree(['/overview']) : true;
};
