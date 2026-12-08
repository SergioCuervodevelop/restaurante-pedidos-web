import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { RestaurantApi } from './restaurant-api';

describe('RestaurantApi', () => {
  let api: RestaurantApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(RestaurantApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta el pedido activo de una mesa', () => {
    api.getActiveOrder(3).subscribe();

    const request = http.expectOne('/api/tables/3/active-order');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('agrega un producto con cantidad y nota', () => {
    api.addItem(7, 2, 3, 'sin cebolla').subscribe();

    const request = http.expectOne('/api/orders/7/items');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ menuItemId: 2, quantity: 3, notes: 'sin cebolla' });
    request.flush({});
  });

  it('pide la cuenta con propina y división como parámetros', () => {
    api.previewBill(7, 15, 4).subscribe();

    const request = http.expectOne((req) => req.url === '/api/orders/7/bill');
    expect(request.request.params.get('tipPercentage')).toBe('15');
    expect(request.request.params.get('splitBetween')).toBe('4');
    request.flush({});
  });

  it('cobra el pedido enviando la propina', () => {
    api.pay(7, 10).subscribe();

    const request = http.expectOne('/api/orders/7/pay');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ tipPercentage: 10 });
    request.flush({});
  });

  it('lista los pedidos de cocina filtrando por estado', () => {
    api.getOrdersByStatus('IN_KITCHEN').subscribe();

    const request = http.expectOne((req) => req.url === '/api/orders');
    expect(request.request.params.get('status')).toBe('IN_KITCHEN');
    request.flush([]);
  });
});
