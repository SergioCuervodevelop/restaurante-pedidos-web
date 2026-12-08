import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'mesas' },
  {
    path: 'mesas',
    title: 'Mesas · Restaurante',
    loadComponent: () => import('./features/tables/tables-page').then((m) => m.TablesPage),
  },
  {
    path: 'mesas/:tableNumber',
    title: 'Pedido · Restaurante',
    loadComponent: () => import('./features/order/order-page').then((m) => m.OrderPage),
  },
  {
    path: 'cocina',
    title: 'Cocina · Restaurante',
    loadComponent: () => import('./features/kitchen/kitchen-page').then((m) => m.KitchenPage),
  },
  {
    path: 'carta',
    title: 'Carta · Restaurante',
    loadComponent: () => import('./features/menu/menu-page').then((m) => m.MenuPage),
  },
  { path: '**', redirectTo: 'mesas' },
];
