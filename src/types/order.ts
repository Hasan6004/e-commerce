export interface OrderItem {
  productId: string;
  quantity: number;
  name?: string;
  image?: string;
  price?: number;
}

export type OrderStatus =
  | "در حال پردازش"
  | "لغو شده"
  | "تحویل داده شده"
  | "حمل شده";

export interface Order {
  orderId: string;
  userId: string;
  customerName?: string;
  products: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  date: string;
}
