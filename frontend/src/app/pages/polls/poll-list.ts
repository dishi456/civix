import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PollService } from '../../core/poll.service';
import { AuthService } from '../../core/auth.service';
import { Poll } from '../../core/models';
import { Icon } from '../../shared/icon';

type Tab = 'active' | 'voted' | 'mine' | 'closed';

@Component({
  selector: 'app-poll-list',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './poll-list.html',
  styleUrl: './poll-list.css',
})
export class PollList {
  private service = inject(PollService);
  private auth = inject(AuthService);

  readonly user = this.auth.user;

  tab = signal<Tab>('active');
  polls = signal<Poll[]>([]);
  loading = signal(true);

  constructor() {
    this.load();
  }

  setTab(t: Tab) {
    if (this.tab() === t) return;
    this.tab.set(t);
    this.load();
  }

  load() {
    this.loading.set(true);
    const done = (list: Poll[]) => {
      this.polls.set(this.applyTabFilter(list));
      this.loading.set(false);
    };
    const fail = () => {
      this.polls.set([]);
      this.loading.set(false);
    };
    if (this.tab() === 'mine') {
      this.service.mine().subscribe({ next: done, error: fail });
    } else if (this.tab() === 'voted') {
      this.service.voted().subscribe({ next: done, error: fail });
    } else {
      this.service.list().subscribe({ next: done, error: fail });
    }
  }

  private applyTabFilter(list: Poll[]): Poll[] {
    if (this.tab() === 'active') return list.filter((p) => p.status === 'active');
    if (this.tab() === 'closed') return list.filter((p) => p.status === 'closed');
    return list;
  }

  leader(poll: Poll): string {
    if (!poll.options.length) return '—';
    return poll.options.reduce((a, b) => (b.votes > a.votes ? b : a)).text;
  }

  pct(votes: number, total: number): number {
    return total ? Math.round((votes / total) * 100) : 0;
  }
}
