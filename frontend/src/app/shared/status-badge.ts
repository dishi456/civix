import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="cls">{{ label }}</span>`,
  styles: [':host { display: inline-flex; }'],
})
export class StatusBadge {
  @Input({ required: true }) status!: string;

  get cls(): string {
    switch (this.status) {
      case 'active': return 'badge-active';
      case 'under_review': return 'badge-review';
      case 'closed': return 'badge-closed';
      default: return 'badge-cat';
    }
  }

  get label(): string {
    switch (this.status) {
      case 'active': return 'Active';
      case 'under_review': return 'Under Review';
      case 'closed': return 'Closed';
      default: return this.status;
    }
  }
}
