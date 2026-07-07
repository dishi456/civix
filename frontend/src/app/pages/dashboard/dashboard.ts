import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { PetitionService } from '../../core/petition.service';
import { ReportService } from '../../core/report.service';
import { CATEGORIES, MyActivity, Petition } from '../../core/models';
import { PetitionCard } from '../../shared/petition-card';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, PetitionCard, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private auth = inject(AuthService);
  private petitions = inject(PetitionService);
  private reports = inject(ReportService);

  readonly user = this.auth.user;
  readonly categories = CATEGORIES;

  activity = signal<MyActivity | null>(null);
  allPetitions = signal<Petition[]>([]);
  activeCategory = signal<string>('All Categories');
  loading = signal(true);

  filtered = computed(() => {
    const cat = this.activeCategory();
    const list = this.allPetitions().filter((p) => p.status === 'active');
    if (cat === 'All Categories') return list;
    return list.filter((p) => p.category === cat);
  });

  successfulCount = computed(() =>
    this.allPetitions().filter(
      (p) => p.creatorId === this.user()?.id && p.signatureCount >= p.signatureGoal,
    ).length,
  );

  constructor() {
    this.reports.myActivity().subscribe({
      next: (a) => this.activity.set(a),
      error: () => {},
    });
    this.petitions.list().subscribe({
      next: (list) => {
        this.allPetitions.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setCategory(c: string) {
    this.activeCategory.set(c);
  }

  clearFilters() {
    this.activeCategory.set('All Categories');
  }
}
