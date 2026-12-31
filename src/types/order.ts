export interface OrderItem {
  productId: string;
  quantity: number;
  selectedSize?: string;
  name?: string;
  image?: string;
  price?: number;
}

export interface ShippingAddressSnapshot {
  addressId?: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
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
  shippingAddress?: ShippingAddressSnapshot;
  couponCode?: string;
  couponDiscount?: number;
  paymentStatus?: string;
}
