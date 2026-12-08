import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { errorMessage } from '../../core/error-message';
import {
  Bill,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MenuItem,
  ORDER_STATUS_LABELS,
  Order,
} from '../../core/models';
import { RestaurantApi } from '../../core/restaurant-api';
import { CopPipe } from '../../shared/cop-pipe';

/**
 * Pantalla del mesero para una mesa: abrir el pedido, agregar productos,
 * enviarlo a cocina, servirlo y cobrar la cuenta.
 */
@Component({
  selector: 'app-order-page',
  imports: [FormsModule, RouterLink, CopPipe],
  templateUrl: './order-page.html',
  styleUrl: './order-page.css',
})
export class OrderPage implements OnInit {
  private readonly api = inject(RestaurantApi);
  private readonly router = inject(Router);

  /** Número de mesa, tomado de la ruta /mesas/:tableNumber */
  readonly tableNumber = input.required<string>();

  protected readonly order = signal<Order | null>(null);
  protected readonly menu = signal<MenuItem[]>([]);
  protected readonly bill = signal<Bill | null>(null);
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly paidBill = signal<Bill | null>(null);

  protected tipPercentage = 10;
  protected splitBetween = 1;
  /** Cantidad y nota que el mesero escribió para cada producto de la carta (por id) */
  protected readonly quantities: Partial<Record<number, number>> = {};
  protected readonly notes: Partial<Record<number, string>> = {};

  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly tableNum = computed(() => Number(this.tableNumber()));

  /** Carta agrupada por categoría, en el orden en que se lee una carta */
  protected readonly menuByCategory = computed(() =>
    CATEGORY_ORDER.map((category) => ({
      label: CATEGORY_LABELS[category],
      items: this.menu().filter((item) => item.category === category),
    })).filter((group) => group.items.length > 0),
  );

  ngOnInit(): void {
    this.api.getMenu(true).subscribe({
      next: (menu) => this.menu.set(menu),
      error: (err) => this.error.set(errorMessage(err)),
    });
    this.loadOrder();
  }

  private loadOrder(): void {
    this.loading.set(true);
    this.api.getActiveOrder(this.tableNum()).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
        if (order.status === 'SERVED') {
          this.refreshBill();
        }
      },
      error: (err: unknown) => {
        // 404 significa que la mesa está libre: no es un error para el mesero
        if (!(err instanceof HttpErrorResponse && err.status === 404)) {
          this.error.set(errorMessage(err));
        }
        this.order.set(null);
        this.loading.set(false);
      },
    });
  }

  openOrder(): void {
    this.run(this.api.openOrder(this.tableNum()));
  }

  addItem(item: MenuItem): void {
    const order = this.order();
    if (!order) return;
    const quantity = this.quantities[item.id] ?? 1;
    const note = this.notes[item.id]?.trim() || null;
    this.run(this.api.addItem(order.id, item.id, quantity, note), () => {
      this.quantities[item.id] = 1;
      this.notes[item.id] = '';
    });
  }

  sendToKitchen(): void {
    const order = this.order();
    if (order) this.run(this.api.sendToKitchen(order.id));
  }

  serve(): void {
    const order = this.order();
    if (order) this.run(this.api.serve(order.id), () => this.refreshBill());
  }

  cancel(): void {
    const order = this.order();
    if (!order || !confirm(`¿Cancelar el pedido de la mesa ${order.tableNumber}?`)) return;
    this.run(this.api.cancel(order.id), () => this.router.navigate(['/mesas']));
  }

  refreshBill(): void {
    const order = this.order();
    if (!order) return;
    this.api.previewBill(order.id, this.tipPercentage, this.splitBetween).subscribe({
      next: (bill) => this.bill.set(bill),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  pay(): void {
    const order = this.order();
    const bill = this.bill();
    if (!order || !bill) return;
    if (!confirm(`¿Cobrar ${new CopPipe().transform(bill.total)} a la mesa ${order.tableNumber}?`)) return;

    this.busy.set(true);
    this.api.pay(order.id, this.tipPercentage).subscribe({
      next: (paid) => {
        this.paidBill.set(paid);
        this.order.set(null);
        this.busy.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }

  /** Ejecuta una operación sobre el pedido y refresca la pantalla con la respuesta */
  private run(request: Observable<Order>, onSuccess?: () => void): void {
    this.busy.set(true);
    this.error.set(null);
    request.subscribe({
      next: (order) => {
        this.order.set(order);
        this.busy.set(false);
        onSuccess?.();
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
