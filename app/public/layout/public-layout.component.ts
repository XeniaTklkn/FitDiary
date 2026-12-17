import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

/** Layout №1: верхнее меню + подвал (открытая часть). */
@Component({
  selector: 'app-public-layout',
  standalone: false,
  templateUrl: './public-layout.component.html'
})
export class PublicLayoutComponent {
  constructor(public auth: AuthService) {}
}
