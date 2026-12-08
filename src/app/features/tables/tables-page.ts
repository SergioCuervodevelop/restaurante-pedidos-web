import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { errorMessage } from '../../core/error-message';
import { RestaurantTable } from '../../core/models';
import { RestaurantApi } from '../../core/restaurant-api';

@Component({
  selector: 'app-tables-page',
  imports: [RouterLink],
  template: `
    <header class="page-header">
      <h1>Mesas</h1>
      <button type="button" class="secondary" (click)="load()">Actualizar</button>
    </header>

    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }

    @if (loading()) {
      <p class="muted">Cargando mesas...</p>
    } @else {
      <ul class="table-grid">
        @for (table of tables(); track table.id) {
          <li>
            <a
              class="table-card"
              [class.occupied]="table.status === 'OCCUPIED'"
              [routerLink]="['/mesas', table.number]"
              [attr.aria-label]="'Mesa ' + table.number + (table.status === 'OCCUPIED' ? ', ocupada' : ', libre')"
            >
              <span class="table-number">{{ table.number }}</span>
              <span class="table-capacity">{{ table.capacity }} personas</span>
              <span class="badge">{{ table.status === 'OCCUPIED' ? 'Ocupada' : 'Libre' }}</span>
            </a>
          </li>
        } @empty {
          <li class="muted">No hay mesas registradas.</li>
        }
      </ul>
    }
  `,
  styles: `
    .table-grid {
      list-style: none;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
    }
    .table-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 1.25rem 1rem;
      border-radius: var(--radius);
      border: 2px solid var(--free);
      background: var(--surface);
      color: inherit;
      text-decoration: none;
      transition: transform 0.1s;
    }
    .table-card:hover { transform: translateY(-2px); }
    .table-card.occupied { border-color: var(--occupied); }
    .table-number { font-size: 2rem; font-weight: 700; }
    .table-capacity { color: var(--muted); font-size: 0.9rem; }
    .badge { background: var(--free); }
    .occupied .badge { background: var(--occupied); }
  `,
})
export class TablesPage implements OnInit {
  private readonly api = inject(RestaurantApi);

  protected readonly tables = signal<RestaurantTable[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getTables().subscribe({
      next: (tables) => {
        this.tables.set(tables);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
