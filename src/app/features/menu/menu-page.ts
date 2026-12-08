import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { errorMessage } from '../../core/error-message';
import { CATEGORY_LABELS, CATEGORY_ORDER, MenuCategory, MenuItem } from '../../core/models';
import { RestaurantApi } from '../../core/restaurant-api';
import { CopPipe } from '../../shared/cop-pipe';

/**
 * Administración de la carta: crear productos y marcarlos como agotados.
 */
@Component({
  selector: 'app-menu-page',
  imports: [ReactiveFormsModule, CopPipe],
  template: `
    <header class="page-header">
      <h1>Carta</h1>
    </header>

    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }

    <section class="card">
      <h2>Nuevo producto</h2>
      <form [formGroup]="form" (ngSubmit)="create()" class="new-item">
        <label>
          Nombre
          <input formControlName="name" maxlength="100" />
        </label>
        <label>
          Categoría
          <select formControlName="category">
            @for (category of categories; track category) {
              <option [value]="category">{{ labels[category] }}</option>
            }
          </select>
        </label>
        <label>
          Precio
          <input type="number" formControlName="price" min="1" step="100" />
        </label>
        <button type="submit" [disabled]="form.invalid || saving()">Agregar</button>
      </form>
    </section>

    <section class="card">
      <table>
        <thead>
          <tr><th>Producto</th><th>Categoría</th><th class="num">Precio</th><th>Disponible</th></tr>
        </thead>
        <tbody>
          @for (item of sortedMenu(); track item.id) {
            <tr [class.unavailable]="!item.available">
              <td>{{ item.name }}</td>
              <td>{{ labels[item.category] }}</td>
              <td class="num">{{ item.price | cop }}</td>
              <td>
                <label class="switch">
                  <input
                    type="checkbox"
                    [checked]="item.available"
                    (change)="toggle(item)"
                    [attr.aria-label]="'Disponibilidad de ' + item.name"
                  />
                  {{ item.available ? 'Sí' : 'Agotado' }}
                </label>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
  styles: `
    .new-item {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: end;
    }
    .new-item label { display: flex; flex-direction: column; gap: 0.25rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.5rem; border-bottom: 1px solid var(--border); text-align: left; }
    .num { text-align: right; }
    .unavailable td { color: var(--muted); text-decoration: line-through; }
    .unavailable td:last-child { text-decoration: none; }
    .switch { display: inline-flex; gap: 0.4rem; align-items: center; }
  `,
})
export class MenuPage implements OnInit {
  private readonly api = inject(RestaurantApi);
  private readonly fb = inject(FormBuilder);

  protected readonly menu = signal<MenuItem[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly categories = CATEGORY_ORDER;
  protected readonly labels = CATEGORY_LABELS;

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    category: ['MAIN_COURSE' as MenuCategory, Validators.required],
    price: [0, [Validators.required, Validators.min(1)]],
  });

  protected readonly sortedMenu = computed(() =>
    [...this.menu()].sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
        a.name.localeCompare(b.name),
    ),
  );

  ngOnInit(): void {
    this.api.getMenu().subscribe({
      next: (menu) => this.menu.set(menu),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  create(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    this.api.createMenuItem(this.form.getRawValue()).subscribe({
      next: (item) => {
        this.menu.update((menu) => [...menu, item]);
        this.form.reset({ name: '', category: 'MAIN_COURSE', price: 0 });
        this.saving.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.saving.set(false);
      },
    });
  }

  toggle(item: MenuItem): void {
    this.api.changeAvailability(item.id, !item.available).subscribe({
      next: (updated) => this.menu.update((menu) => menu.map((m) => (m.id === updated.id ? updated : m))),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
