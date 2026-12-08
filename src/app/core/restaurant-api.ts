import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Bill, MenuItem, NewMenuItem, Order, OrderStatus, RestaurantTable } from './models';

/**
 * Cliente HTTP de la API restaurante-pedidos-api.
 */
@Injectable({ providedIn: 'root' })
export class RestaurantApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  // Mesas
  getTables(): Observable<RestaurantTable[]> {
    return this.http.get<RestaurantTable[]>(`${this.baseUrl}/tables`);
  }

  getActiveOrder(tableNumber: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/tables/${tableNumber}/active-order`);
  }

  // Carta
  getMenu(onlyAvailable = false): Observable<MenuItem[]> {
    const params = new HttpParams().set('onlyAvailable', onlyAvailable);
    return this.http.get<MenuItem[]>(`${this.baseUrl}/menu-items`, { params });
  }

  createMenuItem(item: NewMenuItem): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.baseUrl}/menu-items`, item);
  }

  changeAvailability(id: number, available: boolean): Observable<MenuItem> {
    return this.http.patch<MenuItem>(`${this.baseUrl}/menu-items/${id}/availability`, { available });
  }

  // Pedidos
  openOrder(tableNumber: number): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders`, { tableNumber });
  }

  getOrdersByStatus(status: OrderStatus): Observable<Order[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<Order[]>(`${this.baseUrl}/orders`, { params });
  }

  addItem(orderId: number, menuItemId: number, quantity: number, notes: string | null): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders/${orderId}/items`, { menuItemId, quantity, notes });
  }

  sendToKitchen(orderId: number): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/orders/${orderId}/send-to-kitchen`, {});
  }

  serve(orderId: number): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/orders/${orderId}/serve`, {});
  }

  cancel(orderId: number): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/orders/${orderId}/cancel`, {});
  }

  previewBill(orderId: number, tipPercentage: number, splitBetween: number): Observable<Bill> {
    const params = new HttpParams()
      .set('tipPercentage', tipPercentage)
      .set('splitBetween', splitBetween);
    return this.http.get<Bill>(`${this.baseUrl}/orders/${orderId}/bill`, { params });
  }

  pay(orderId: number, tipPercentage: number): Observable<Bill> {
    return this.http.post<Bill>(`${this.baseUrl}/orders/${orderId}/pay`, { tipPercentage });
  }
}
