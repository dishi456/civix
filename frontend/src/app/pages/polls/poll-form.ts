import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PollService } from '../../core/poll.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-poll-form',
  standalone: true,
  imports: [FormsModule, Icon],
  templateUrl: './poll-form.html',
  styleUrl: './poll-form.css',
})
export class PollForm {
  private service = inject(PollService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  saving = signal(false);
  options = signal<string[]>(['', '']);

  title = '';
  description = '';
  targetLocation = this.auth.user()?.location ?? '';
  closesAt = '';

  addOption() {
    if (this.options().length >= 10) {
      this.toast.info('You can add up to 10 options');
      return;
    }
    this.options.update((o) => [...o, '']);
  }

  removeOption(i: number) {
    if (this.options().length <= 2) return;
    this.options.update((o) => o.filter((_, idx) => idx !== i));
  }

  trackByIndex(i: number) {
    return i;
  }

  updateOption(i: number, value: string) {
    this.options.update((o) => o.map((v, idx) => (idx === i ? value : v)));
  }

  submit() {
    const opts = this.options().map((o) => o.trim()).filter((o) => o.length > 0);
    if (!this.title.trim()) {
      this.toast.error('Please enter a poll question');
      return;
    }
    if (opts.length < 2) {
      this.toast.error('Provide at least 2 non-empty options');
      return;
    }
    if (!this.targetLocation.trim()) {
      this.toast.error('Please enter a target location');
      return;
    }
    this.saving.set(true);
    this.service
      .create({
        title: this.title.trim(),
        description: this.description.trim() || undefined,
        options: opts,
        targetLocation: this.targetLocation.trim(),
        closesAt: this.closesAt ? new Date(this.closesAt + 'T23:59:59').toISOString() : undefined,
      })
      .subscribe({
        next: (poll) => {
          this.saving.set(false);
          this.toast.success('Poll created');
          this.router.navigate(['/polls', poll.id]);
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(err?.error?.message ?? 'Could not create poll');
        },
      });
  }

  cancel() {
    this.router.navigate(['/polls']);
  }
}
