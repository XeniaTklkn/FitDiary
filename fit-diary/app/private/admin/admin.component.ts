import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../core/services/admin.service';
import { User } from '../../core/models/models';

@Component({ selector: 'app-admin', templateUrl: './admin.component.html' })
export class AdminComponent implements OnInit {
  users: User[] = [];
  error = '';
  constructor(private admin: AdminService) {}
  ngOnInit(): void { this.load(); }
  load(): void { this.admin.getUsers().subscribe({ next: users => this.users = users, error: e => this.error = e.message }); }
  changeRole(user: User): void {
    const role = user.role === 'admin' ? 'user' : 'admin';
    this.admin.changeRole(user.id, role).subscribe({ next: () => this.load(), error: e => this.error = e.message });
  }
  deleteUser(user: User): void {
    if (!confirm(`Удалить пользователя ${user.email} и все его записи?`)) return;
    this.admin.deleteUser(user.id).subscribe({ next: () => this.load(), error: e => this.error = e.message });
  }
}
