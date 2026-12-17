import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/** Layout №3: боковое меню (закрытая часть). */
@Component({
  selector: 'app-private-layout',
  standalone: false,
  templateUrl: './private-layout.component.html'
})
export class PrivateLayoutComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout(): void { this.auth.logout(); this.router.navigate(['/']); }
}
