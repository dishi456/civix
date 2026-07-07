import { Component, inject, signal } from '@angular/core';
import { ReportService } from '../../core/report.service';
import { User } from '../../core/models';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-officials',
  standalone: true,
  imports: [Icon],
  templateUrl: './officials.html',
  styleUrl: './officials.css',
})
export class Officials {
  private reports = inject(ReportService);

  officials = signal<User[]>([]);
  loading = signal(true);

  constructor() {
    this.reports.officials().subscribe({
      next: (list) => {
        this.officials.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  initials(name: string): string {
    return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  }
}
