export interface GuestGiftResponse {
  id: string;
  category: { id: string; name: string; displayOrder: number };
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
  checkoutOptions?: GiftCheckoutOption[];
  availableQuantity: number;
  received?: boolean;
}

export interface GiftCategoryGroup {
  category: GuestGiftResponse['category'];
  gifts: GuestGiftResponse[];
}

export type GiftPaymentMethod = 'PIX' | 'CREDIT_CARD';

export interface GiftCheckoutOption {
  method: GiftPaymentMethod;
  totalAmount: number;
  interestFreeInstallments?: number;
}

export interface GiftCheckoutQuotes {
  available: boolean;
  options: GiftCheckoutOption[];
}

export interface GiftCheckoutResponse {
  checkoutUrl: string;
}
