import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Bill, MenuItem, Order } from '../../core/models';
import { RestaurantApi } from '../../core/restaurant-api';
import { OrderPage } from './order-page';

const menu: MenuItem[] = [
  { id: 3, name: 'Bandeja paisa', category: 'MAIN_COURSE', price: 32000, available: true },
  { id: 8, name: 'Limonada de coco', category: 'DRINK', price: 9000, available: true },
];

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    tableNumber: 2,
    status: 'OPEN',
    items: [],
    subtotal: 0,
    tipPercentage: null,
    createdAt: '2026-01-01T12:00:00',
    updatedAt: '2026-01-01T12:00:00',
    paidAt: null,
    ...overrides,
  };
}

const bill: Bill = {
  subtotal: 82000,
  tipPercentage: 10,
  tip: 8200,
  total: 90200,
  splitBetween: 1,
  amountPerPerson: [90200],
};

describe('OrderPage', () => {
  let fixture: ComponentFixture<OrderPage>;
  let api: Record<string, ReturnType<typeof vi.fn>>;

  async function render(activeOrder: Order | null): Promise<HTMLElement> {
    api = {
      getMenu: vi.fn(() => of(menu)),
      getActiveOrder: vi.fn(() =>
        activeOrder ? of(activeOrder) : throwError(() => new HttpErrorResponse({ status: 404 })),
      ),
      openOrder: vi.fn(() => of(buildOrder())),
      addItem: vi.fn(),
      previewBill: vi.fn(() => of(bill)),
      pay: vi.fn(() => of(bill)),
    };

    await TestBed.configureTestingModule({
      imports: [OrderPage],
      providers: [provideRouter([]), { provide: RestaurantApi, useValue: api }],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderPage);
    fixture.componentRef.setInput('tableNumber', '2');
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('ofrece abrir un pedido cuando la mesa está libre, sin mostrar error', async () => {
    const page = await render(null);

    expect(page.textContent).toContain('La mesa está libre');
    expect(page.querySelector('[role="alert"]')).toBeNull();
  });

  it('abre el pedido y muestra la carta agrupada por categoría', async () => {
    const page = await render(null);

    const openButton = Array.from(page.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Abrir pedido'),
    )!;
    openButton.click();
    await fixture.whenStable();

    expect(api['openOrder']).toHaveBeenCalledWith(2);
    expect(page.textContent).toContain('Platos fuertes');
    expect(page.textContent).toContain('Bebidas');
    expect(page.textContent).toContain('Bandeja paisa');
  });

  it('no permite enviar a cocina un pedido vacío', async () => {
    const page = await render(buildOrder());

    const sendButton = Array.from(page.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Enviar a cocina'),
    ) as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);
  });

  it('muestra la cuenta con propina cuando el pedido está servido', async () => {
    const page = await render(
      buildOrder({
        status: 'SERVED',
        subtotal: 82000,
        items: [
          { menuItemId: 3, name: 'Bandeja paisa', unitPrice: 32000, quantity: 2, notes: null, subtotal: 64000 },
          { menuItemId: 8, name: 'Limonada de coco', unitPrice: 9000, quantity: 2, notes: null, subtotal: 18000 },
        ],
      }),
    );

    expect(api['previewBill']).toHaveBeenCalledWith(1, 10, 1);
    expect(page.textContent?.replace(/\s/g, ' ')).toContain('Cobrar $ 90.200');
  });
});
