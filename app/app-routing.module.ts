import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  authGuard,
  authMatchGuard,
  guestGuard
} from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./public/public.module').then(m => m.PublicModule)
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'app',
    // Проверка выполняется до загрузки закрытого модуля.
    canMatch: [authMatchGuard],
    canActivate: [authGuard],
    loadChildren: () => import('./private/private.module').then(m => m.PrivateModule)
  },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
