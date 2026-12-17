import { inject } from '@angular/core';
import {
  CanActivateChildFn,
  CanActivateFn,
  CanMatchFn,
  Router
} from '@angular/router';
import { AuthService } from '../services/auth.service';

function redirectToLogin(router: Router, url = '/app') {
  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: url }
  });
}

/** Проверяет доступ до загрузки закрытого модуля (lazy loading). */
export const authMatchGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn ? true : redirectToLogin(router);
};

/** Защищает переход в закрытую часть приложения. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn ? true : redirectToLogin(router, state.url);
};

/** Дополнительно защищает все дочерние страницы личного кабинета. */
export const authChildGuard: CanActivateChildFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn ? true : redirectToLogin(router, state.url);
};

/** Авторизованный пользователь не должен открывать форму входа/регистрации. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn ? router.createUrlTree(['/app']) : true;
};

/** Разрешает административные страницы только пользователям с ролью admin. */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user?.role === 'admin' ? true : router.createUrlTree(['/app/dashboard']);
};
