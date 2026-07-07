import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly user = this.auth.user;
  menuOpen = false;

  get initials(): string {
    const name = this.user()?.name ?? '';
    return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'U';
  }

  get roleLabel(): string {
    const u = this.user();
    if (!u) return '';
    if (u.role === 'official') return u.verified ? 'Verified Official' : 'Unverified Official';
    return 'Citizen';
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  help() {
    this.toast.info('Help & Support: email support@civix.app');
  }

  logout() {
    this.auth.logout();
    this.toast.success('You have been signed out');
    this.router.navigate(['/auth']);
  }
}
