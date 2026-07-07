import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PetitionService } from '../../core/petition.service';
import { AuthService } from '../../core/auth.service';
import { CATEGORIES, Petition } from '../../core/models';
import { PetitionCard } from '../../shared/petition-card';
import { Icon } from '../../shared/icon';

type Tab = 'all' | 'mine' | 'signed';

@Component({
  selector: 'app-petition-list',
  standalone: true,
  imports: [FormsModule, RouterLink, PetitionCard, Icon],
  templateUrl: './petition-list.html',
  styleUrl: './petition-list.css',
})
export class PetitionList {
  private service = inject(PetitionService);
  private auth = inject(AuthService);

  readonly categories = CATEGORIES;
  readonly user = this.auth.user;

  tab = signal<Tab>('all');
  petitions = signal<Petition[]>([]);
  loading = signal(true);

  // form filter inputs (plain fields; input events drive change detection)
  filterLocation = '';
  filterCategory = '';
  filterStatus = '';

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
    const source =
      this.tab() === 'mine' ? this.service.mine()
      : this.tab() === 'signed' ? this.service.signed()
      : this.service.list();
    source.subscribe({
      next: (list) => {
        this.petitions.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.petitions.set([]);
        this.loading.set(false);
      },
    });
  }

  filtered(): Petition[] {
    const loc = this.filterLocation.toLowerCase().trim();
    return this.petitions().filter((p) => {
      if (loc && !p.location?.toLowerCase().includes(loc)) return false;
      if (this.filterCategory && p.category !== this.filterCategory) return false;
      if (this.filterStatus && p.status !== this.filterStatus) return false;
      return true;
    });
  }

  clearFilters() {
    this.filterLocation = '';
    this.filterCategory = '';
    this.filterStatus = '';
  }
}
