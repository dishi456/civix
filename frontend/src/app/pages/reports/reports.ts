import { Component, computed, inject, signal } from '@angular/core';
import { ReportService } from '../../core/report.service';
import { ToastService } from '../../core/toast.service';
import { MyActivity, ReportOverview } from '../../core/models';
import { DonutChart, Segment } from '../../shared/donut-chart';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [DonutChart, Icon],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {
  private reports = inject(ReportService);
  private toast = inject(ToastService);

  tab = signal<'overview' | 'activity'>('overview');
  overview = signal<ReportOverview | null>(null);
  activity = signal<MyActivity | null>(null);
  loading = signal(true);
  exporting = signal(false);

  petitionSegments = computed<Segment[]>(() => {
    const b = this.overview()?.petitionStatusBreakdown ?? {};
    return [
      { label: 'Active', value: b['active'] ?? 0, color: '#2563eb' },
      { label: 'Under Review', value: b['under_review'] ?? 0, color: '#16a34a' },
      { label: 'Closed', value: b['closed'] ?? 0, color: '#dc2626' },
    ];
  });

  pollSegments = computed<Segment[]>(() => {
    const b = this.overview()?.pollStatusBreakdown ?? {};
    return [
      { label: 'Active', value: b['active'] ?? 0, color: '#2563eb' },
      { label: 'Closed', value: b['closed'] ?? 0, color: '#16a34a' },
    ];
  });

  categoryBars = computed(() => {
    const b = this.overview()?.categoryBreakdown ?? {};
    const entries = Object.entries(b).sort((a, c) => c[1] - a[1]);
    const max = Math.max(1, ...entries.map((e) => e[1]));
    return entries.map(([label, value]) => ({ label, value, pct: Math.round((value / max) * 100) }));
  });

  constructor() {
    this.reports.overview().subscribe({
      next: (o) => {
        this.overview.set(o);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.reports.myActivity().subscribe({
      next: (a) => this.activity.set(a),
      error: () => {},
    });
  }

  exportCsv() {
    this.exporting.set(true);
    this.reports.exportCsv().subscribe({
      next: (blob) => {
        this.exporting.set(false);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'civix-petitions-report.csv';
        a.click();
        URL.revokeObjectURL(url);
        this.toast.success('Report exported');
      },
      error: () => {
        this.exporting.set(false);
        this.toast.error('Could not export report');
      },
    });
  }
}
