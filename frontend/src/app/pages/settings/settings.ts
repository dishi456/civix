import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [Icon],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly user = this.auth.user;

  get initials(): string {
    const name = this.user()?.name ?? '';
    return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  }

  logout() {
    this.auth.logout();
    this.toast.success('You have been signed out');
    this.router.navigate(['/auth']);
  }
}
