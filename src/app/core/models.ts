export type MenuCategory = 'STARTER' | 'MAIN_COURSE' | 'DESSERT' | 'DRINK';
export type TableStatus = 'FREE' | 'OCCUPIED';
export type OrderStatus = 'OPEN' | 'IN_KITCHEN' | 'SERVED' | 'PAID' | 'CANCELLED';

export interface MenuItem {
  id: number;
  name: string;
  category: MenuCategory;
  price: number;
  available: boolean;
}

export interface RestaurantTable {
  id: number;
  number: number;
  capacity: number;
  status: TableStatus;
}

export interface OrderItem {
  menuItemId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  notes: string | null;
  subtotal: number;
}

export interface Order {
  id: number;
  tableNumber: number;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tipPercentage: number | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
}

export interface Bill {
  subtotal: number;
  tipPercentage: number;
  tip: number;
  total: number;
  splitBetween: number;
  amountPerPerson: number[];
}

export interface NewMenuItem {
  name: string;
  category: MenuCategory;
  price: number;
}

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  STARTER: 'Entradas',
  MAIN_COURSE: 'Platos fuertes',
  DESSERT: 'Postres',
  DRINK: 'Bebidas',
};

export const CATEGORY_ORDER: MenuCategory[] = ['STARTER', 'MAIN_COURSE', 'DESSERT', 'DRINK'];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  OPEN: 'Abierto',
  IN_KITCHEN: 'En cocina',
  SERVED: 'Servido',
  PAID: 'Pagado',
  CANCELLED: 'Cancelado',
};
