import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { PollService } from '../../core/poll.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Poll } from '../../core/models';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-poll-detail',
  standalone: true,
  imports: [RouterLink, Icon, DatePipe],
  templateUrl: './poll-detail.html',
  styleUrl: './poll-detail.css',
})
export class PollDetail {
  private service = inject(PollService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly user = this.auth.user;

  poll = signal<Poll | null>(null);
  hasVoted = signal(false);
  selectedOption = signal<string>('');
  chosen = signal<string>('');
  loading = signal(true);
  working = signal(false);

  isOwner = computed(() => this.poll()?.createdBy === this.user()?.id);
  showResults = computed(() => this.hasVoted() || this.poll()?.status === 'closed');
  canVote = computed(() => !this.hasVoted() && this.poll()?.status === 'active');

  constructor() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.service.get(id).subscribe({
      next: ({ poll, hasVoted, selectedOption }) => {
        this.poll.set(poll);
        this.hasVoted.set(hasVoted);
        this.selectedOption.set(selectedOption);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Poll not found');
        this.loading.set(false);
        this.router.navigate(['/polls']);
      },
    });
  }

  pct(votes: number): number {
    const total = this.poll()?.totalVotes ?? 0;
    return total ? Math.round((votes / total) * 100) : 0;
  }

  vote() {
    const p = this.poll();
    if (!p || !this.chosen()) {
      this.toast.error('Select an option to vote');
      return;
    }
    this.working.set(true);
    this.service.vote(p.id, this.chosen()).subscribe({
      next: (updated) => {
        this.poll.set(updated);
        this.hasVoted.set(true);
        this.selectedOption.set(this.chosen());
        this.working.set(false);
        this.toast.success('Your vote has been recorded');
      },
      error: (err) => {
        this.working.set(false);
        this.toast.error(err?.error?.message ?? 'Could not record vote');
      },
    });
  }

  remove() {
    const p = this.poll();
    if (!p) return;
    this.service.remove(p.id).subscribe({
      next: () => {
        this.toast.success('Poll deleted');
        this.router.navigate(['/polls']);
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Could not delete'),
    });
  }
}
