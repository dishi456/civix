import { Component, Input, computed, signal } from '@angular/core';

export interface Segment {
  label: string;
  value: number;
  color: string;
}

interface Arc {
  label: string;
  color: string;
  value: number;
  pct: number;
  d: string;
}

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    @if (total() === 0) {
      <div class="donut-empty">No data yet</div>
    } @else {
      <div class="donut-wrap">
        <svg viewBox="0 0 120 120" width="180" height="180">
          @for (arc of arcs(); track arc.label) {
            <path [attr.d]="arc.d" [attr.fill]="arc.color"></path>
          }
          <circle cx="60" cy="60" r="34" fill="#fff"></circle>
          <text x="60" y="56" text-anchor="middle" class="donut-total">{{ total() }}</text>
          <text x="60" y="72" text-anchor="middle" class="donut-cap">total</text>
        </svg>
        <ul class="legend">
          @for (arc of arcs(); track arc.label) {
            <li>
              <span class="dot" [style.background]="arc.color"></span>
              <span class="lg-label">{{ arc.label }}</span>
              <span class="lg-val">{{ arc.value }} ({{ arc.pct }}%)</span>
            </li>
          }
        </ul>
      </div>
    }
  `,
  styles: [`
    .donut-wrap { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; }
    .donut-total { font-size: 22px; font-weight: 800; fill: var(--ink); }
    .donut-cap { font-size: 9px; fill: var(--muted); text-transform: uppercase; letter-spacing: .5px; }
    .legend { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 9px; min-width: 160px; }
    .legend li { display: flex; align-items: center; gap: 9px; font-size: 13.5px; }
    .dot { width: 11px; height: 11px; border-radius: 3px; flex: none; }
    .lg-label { color: var(--text); }
    .lg-val { margin-left: auto; color: var(--muted); font-weight: 600; }
    .donut-empty { padding: 40px 0; text-align: center; color: var(--muted); }
  `],
})
export class DonutChart {
  private _segments = signal<Segment[]>([]);

  @Input({ required: true }) set segments(v: Segment[]) {
    this._segments.set(v ?? []);
  }

  total = computed(() => this._segments().reduce((s, x) => s + x.value, 0));

  arcs = computed<Arc[]>(() => {
    const segs = this._segments().filter((s) => s.value > 0);
    const total = this.total();
    if (total === 0) return [];
    // Single-segment case: draw a full ring.
    if (segs.length === 1) {
      return [{
        label: segs[0].label, color: segs[0].color, value: segs[0].value, pct: 100,
        d: 'M60 6 A54 54 0 1 1 59.99 6 Z',
      }];
    }
    let angle = -Math.PI / 2;
    return segs.map((s) => {
      const frac = s.value / total;
      const start = angle;
      const end = angle + frac * Math.PI * 2;
      angle = end;
      const large = end - start > Math.PI ? 1 : 0;
      const x1 = 60 + 54 * Math.cos(start);
      const y1 = 60 + 54 * Math.sin(start);
      const x2 = 60 + 54 * Math.cos(end);
      const y2 = 60 + 54 * Math.sin(end);
      return {
        label: s.label,
        color: s.color,
        value: s.value,
        pct: Math.round(frac * 100),
        d: `M60 60 L ${x1.toFixed(2)} ${y1.toFixed(2)} A54 54 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
      };
    });
  });
}
