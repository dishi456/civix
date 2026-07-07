import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Petition } from '../core/models';
import { StatusBadge } from './status-badge';

@Component({
  selector: 'app-petition-card',
  standalone: true,
  imports: [RouterLink, StatusBadge],
  template: `
    <div class="pc">
      <div class="pc-top">
        <span class="badge badge-cat">{{ petition.category }}</span>
        <app-status-badge [status]="petition.status"></app-status-badge>
      </div>
      <a class="pc-title" [routerLink]="['/petitions', petition.id]">{{ petition.title }}</a>
      <p class="pc-desc">{{ petition.description }}</p>
      <div class="pc-meta">
        <span>{{ petition.location }}</span>
        <span>{{ petition.signatureCount }} of {{ petition.signatureGoal }} signatures</span>
      </div>
      <div class="pc-bar">
        <div class="pc-bar-fill" [style.width.%]="progress"></div>
      </div>
      <a class="pc-link" [routerLink]="['/petitions', petition.id]">View Details →</a>
    </div>
  `,
  styles: [`
    .pc {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 10px;
      height: 100%;
    }
    .pc-top { display: flex; justify-content: space-between; align-items: center; }
    .pc-title { font-size: 16px; font-weight: 700; color: var(--ink); }
    .pc-title:hover { color: var(--primary); text-decoration: none; }
    .pc-desc {
      color: var(--muted);
      font-size: 13.5px;
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .pc-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      color: var(--muted);
      margin-top: auto;
    }
    .pc-bar { height: 6px; background: #eef2f7; border-radius: 999px; overflow: hidden; }
    .pc-bar-fill { height: 100%; background: var(--primary); border-radius: 999px; }
    .pc-link { font-size: 13.5px; font-weight: 600; }
  `],
})
export class PetitionCard {
  @Input({ required: true }) petition!: Petition;
  get progress(): number {
    if (!this.petition.signatureGoal) return 0;
    return Math.min(100, Math.round((this.petition.signatureCount / this.petition.signatureGoal) * 100));
  }
}
