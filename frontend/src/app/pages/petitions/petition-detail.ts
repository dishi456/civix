import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PetitionService } from '../../core/petition.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Petition, Signature } from '../../core/models';
import { Icon } from '../../shared/icon';
import { StatusBadge } from '../../shared/status-badge';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-petition-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, Icon, StatusBadge, DatePipe],
  templateUrl: './petition-detail.html',
  styleUrl: './petition-detail.css',
})
export class PetitionDetail {
  private service = inject(PetitionService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly user = this.auth.user;
  readonly isOfficial = this.auth.isOfficial;

  petition = signal<Petition | null>(null);
  signatures = signal<Signature[]>([]);
  hasSigned = signal(false);
  loading = signal(true);
  working = signal(false);

  responseMessage = '';
  responseStatus = '';

  isOwner = computed(() => this.petition()?.creatorId === this.user()?.id);
  progress = computed(() => {
    const p = this.petition();
    if (!p || !p.signatureGoal) return 0;
    return Math.min(100, Math.round((p.signatureCount / p.signatureGoal) * 100));
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  load(id: string) {
    this.loading.set(true);
    this.service.get(id).subscribe({
      next: ({ petition, hasSigned }) => {
        this.petition.set(petition);
        this.hasSigned.set(hasSigned);
        this.responseStatus = petition.status;
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Petition not found');
        this.loading.set(false);
        this.router.navigate(['/petitions']);
      },
    });
    this.service.signatures(id).subscribe({
      next: (s) => this.signatures.set(s),
      error: () => {},
    });
  }

  sign() {
    const p = this.petition();
    if (!p) return;
    this.working.set(true);
    this.service.sign(p.id).subscribe({
      next: (updated) => {
        this.petition.set(updated);
        this.hasSigned.set(true);
        this.working.set(false);
        this.toast.success('Thank you for signing!');
        this.service.signatures(p.id).subscribe((s) => this.signatures.set(s));
      },
      error: (err) => {
        this.working.set(false);
        this.toast.error(err?.error?.message ?? 'Could not sign petition');
      },
    });
  }

  submitResponse() {
    const p = this.petition();
    if (!p) return;
    if (!this.responseMessage.trim()) {
      this.toast.error('Please write a response');
      return;
    }
    this.working.set(true);
    this.service.respond(p.id, this.responseMessage.trim(), this.responseStatus).subscribe({
      next: (updated) => {
        this.petition.set(updated);
        this.responseMessage = '';
        this.working.set(false);
        this.toast.success('Response posted');
      },
      error: (err) => {
        this.working.set(false);
        this.toast.error(err?.error?.message ?? 'Could not post response');
      },
    });
  }

  remove() {
    const p = this.petition();
    if (!p) return;
    this.service.remove(p.id).subscribe({
      next: () => {
        this.toast.success('Petition deleted');
        this.router.navigate(['/petitions']);
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Could not delete'),
    });
  }
}
