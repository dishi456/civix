import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PetitionService } from '../../core/petition.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { CATEGORIES } from '../../core/models';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-petition-form',
  standalone: true,
  imports: [FormsModule, Icon],
  templateUrl: './petition-form.html',
  styleUrl: './petition-form.css',
})
export class PetitionForm {
  private service = inject(PetitionService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly categories = CATEGORIES;

  editId = signal<string | null>(null);
  saving = signal(false);

  title = '';
  category = '';
  location = this.auth.user()?.location ?? '';
  signatureGoal = 100;
  description = '';

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editId.set(id);
      this.service.get(id).subscribe({
        next: ({ petition }) => {
          this.title = petition.title;
          this.category = petition.category;
          this.location = petition.location;
          this.signatureGoal = petition.signatureGoal;
          this.description = petition.description;
        },
        error: () => this.toast.error('Could not load petition'),
      });
    }
  }

  submit() {
    if (!this.title.trim() || !this.category || !this.location.trim() || !this.description.trim()) {
      this.toast.error('Please complete all fields');
      return;
    }
    this.saving.set(true);
    const payload = {
      title: this.title.trim(),
      description: this.description.trim(),
      category: this.category,
      location: this.location.trim(),
      signatureGoal: Number(this.signatureGoal) || 100,
    };
    const id = this.editId();
    const req = id ? this.service.update(id, payload) : this.service.create(payload);
    req.subscribe({
      next: (p) => {
        this.saving.set(false);
        this.toast.success(id ? 'Petition updated' : 'Petition created');
        this.router.navigate(['/petitions', p.id]);
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message ?? 'Could not save petition');
      },
    });
  }

  cancel() {
    this.router.navigate(['/petitions']);
  }
}
