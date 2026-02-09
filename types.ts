
export interface Product {
  id: string;
  name: string;
  defaultPrice: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface MarketLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface Market {
  id: string;
  name: string;
  phone: string;
  location: MarketLocation;
  photo?: string;
  items: OrderItem[];
  totalAmount: number;
  paidAmount: number;
  debtAmount: number;
  dueDate?: string;
  status: 'paid' | 'partial' | 'debt';
  createdAt: string; // ISO string
}
