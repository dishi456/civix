import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Role } from '../../core/models';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, Icon],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  mode = signal<'login' | 'register'>('login');
  loading = signal(false);

  // login fields
  email = 'citizen@civix.app';
  password = 'password123';

  // register fields
  rName = '';
  rEmail = '';
  rPassword = '';
  rRole: Role = 'citizen';
  rLocation = '';
  rOfficialId = '';

  setMode(m: 'login' | 'register') {
    this.mode.set(m);
  }

  login() {
    if (!this.email || !this.password) {
      this.toast.error('Please enter your email and password');
      return;
    }
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Welcome back!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message ?? 'Login failed');
      },
    });
  }

  register() {
    if (!this.rName || !this.rEmail || !this.rPassword || !this.rLocation) {
      this.toast.error('Please fill in all required fields');
      return;
    }
    if (this.rPassword.length < 6) {
      this.toast.error('Password must be at least 6 characters');
      return;
    }
    this.loading.set(true);
    this.auth
      .register({
        name: this.rName,
        email: this.rEmail,
        password: this.rPassword,
        role: this.rRole,
        location: this.rLocation,
        officialId: this.rRole === 'official' ? this.rOfficialId : undefined,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.toast.success('Account created. Welcome to Civix!');
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.loading.set(false);
          this.toast.error(err?.error?.message ?? 'Registration failed');
        },
      });
  }
}
