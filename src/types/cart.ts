import type { PaymentMethodId, Product } from '../data/products';

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  metalChoice: 'platinum' | 'white-gold';
  engraving: string;
  unitPriceEGP: number;
  quantity: number;
}

export interface ConfirmedOrder {
  orderNumber: string;
  certificateSerial: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentSummaryAr: string;
  items: CartItem[];
  subtotalEGP: number;
  discountEGP: number;
  shippingEGP: number;
  totalEGP: number;
}
