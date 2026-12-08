import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { RestaurantApi } from '../../core/restaurant-api';
import { TablesPage } from './tables-page';

describe('TablesPage', () => {
  async function render(getTables: () => unknown): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [TablesPage],
      providers: [provideRouter([]), { provide: RestaurantApi, useValue: { getTables } }],
    }).compileComponents();

    const fixture = TestBed.createComponent(TablesPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra cada mesa con su estado y enlace a su pedido', async () => {
    const page = await render(() =>
      of([
        { id: 1, number: 1, capacity: 2, status: 'FREE' },
        { id: 2, number: 2, capacity: 4, status: 'OCCUPIED' },
      ]),
    );

    const cards = page.querySelectorAll('a.table-card');
    expect(cards.length).toBe(2);
    expect(cards[1].classList).toContain('occupied');
    expect(cards[1].getAttribute('href')).toBe('/mesas/2');
    expect(cards[1].textContent).toContain('Ocupada');
  });

  it('muestra el error cuando la API no responde', async () => {
    const page = await render(() => throwError(() => new HttpErrorResponse({ status: 0 })));

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('No hay conexión');
  });
});
