import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, switchMap, timer } from 'rxjs';

import { errorMessage } from '../../core/error-message';
import { Order } from '../../core/models';
import { RestaurantApi } from '../../core/restaurant-api';

/** Cada cuánto se actualiza la pantalla de cocina */
export const KITCHEN_REFRESH_MS = 10_000;

/**
 * Pantalla de cocina: muestra los pedidos pendientes de preparar
 * (del más antiguo al más nuevo) y se actualiza sola.
 */
@Component({
  selector: 'app-kitchen-page',
  imports: [DatePipe],
  template: `
    <header class="page-header">
      <h1>Cocina</h1>
      <span class="muted">Se actualiza cada {{ refreshSeconds }} segundos</span>
    </header>

    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }

    <ul class="tickets">
      @for (order of orders(); track order.id) {
        <li class="ticket">
          <header>
            <strong>Mesa {{ order.tableNumber }}</strong>
            <span class="muted">Pedido #{{ order.id }} · {{ order.updatedAt | date: 'HH:mm' }}</span>
          </header>
          <ul>
            @for (item of order.items; track $index) {
              <li>
                <span class="qty">{{ item.quantity }}×</span> {{ item.name }}
                @if (item.notes) { <em class="notes">{{ item.notes }}</em> }
              </li>
            }
          </ul>
          <button type="button" (click)="serve(order)">Listo para servir</button>
        </li>
      } @empty {
        <li class="muted">No hay pedidos pendientes.</li>
      }
    </ul>
  `,
  styles: `
    .tickets {
      list-style: none;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }
    .ticket {
      background: var(--surface);
      border-radius: var(--radius);
      border-top: 6px solid var(--accent);
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .ticket header { display: flex; flex-direction: column; }
    .ticket ul { padding-left: 1rem; margin: 0; }
    .qty { font-weight: 700; }
    .notes { display: block; color: var(--occupied); }
  `,
})
export class KitchenPage implements OnInit {
  private readonly api = inject(RestaurantApi);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly orders = signal<Order[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly refreshSeconds = KITCHEN_REFRESH_MS / 1000;

  ngOnInit(): void {
    timer(0, KITCHEN_REFRESH_MS)
      .pipe(
        // El error se maneja en cada consulta para que una falla no detenga la actualización automática
        switchMap(() =>
          this.api.getOrdersByStatus('IN_KITCHEN').pipe(
            catchError((err) => {
              this.error.set(errorMessage(err));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((orders) => {
        this.orders.set(orders);
        this.error.set(null);
      });
  }

  serve(order: Order): void {
    this.api.serve(order.id).subscribe({
      next: () => this.orders.update((list) => list.filter((o) => o.id !== order.id)),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
