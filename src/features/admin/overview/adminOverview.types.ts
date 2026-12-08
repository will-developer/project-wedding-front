export type RsvpStatus = 'pending' | 'confirmed' | 'declined' | 'expired';
export type OrderStatus = 'AWAITING_PAYMENT' | 'PAID' | 'CANCELED' | 'REFUNDED' | 'LATE_PAYMENT';
export type PaymentMethod = 'PIX' | 'CREDIT_CARD';

export interface OverviewData {
  updatedAt: string;
  attendance: {
    invited: number;
    confirmed: number;
    confirmedAdults: number;
    confirmedChildren: number;
    suppliers: number;
    confirmedSuppliers: number;
    pending: number;
    declined: number;
    expired: number;
    families: number;
    familiesAwaitingReply: number;
    partialReplies: number;
  };
  contributions: {
    familiesWithGift: number;
    identifiedDonors: number;
    paidOrdersWithoutDonor: number;
    familiesWithPendingOrder: number;
    paidOrders: number;
    pendingOrders: number;
    expiredReservations: number;
    canceledOrders: number;
    refundedOrders: number;
    pixOrders: number;
    cardOrders: number;
    paidOrderAmount: number;
  };
  inventory: { activeGifts: number; availableUnits: number; reservedUnits: number; soldOutGifts: number };
  lowStock: { id: string; name: string; available: number; reserved: number }[];
  attention: {
    id: string;
    familyId: string;
    familyName: string;
    status: 'AWAITING_PAYMENT' | 'REFUNDED' | 'LATE_PAYMENT';
    amount: number;
    createdAt: string;
    reservationExpired: boolean;
  }[];
}

export interface FamilyFilters {
  search: string;
  gift: 'ALL' | 'RECEIVED' | 'PENDING' | 'NONE' | 'WITHOUT_CONFIRMED';
  rsvp: 'ALL' | Uppercase<RsvpStatus>;
  supplierOnly: boolean;
  page: number;
}

export interface FamilyPage {
  families: {
    id: string;
    name: string;
    members: number;
    suppliers: number;
    confirmed: number;
    pending: number;
    declined: number;
    expired: number;
    paidOrders: number;
    pendingOrders: number;
    receivedUnits: number;
    paidOrderAmount: number;
  }[];
  page: number;
  size: number;
  total: number;
}

export interface FamilyDetails {
  members: { id: string; name: string; rsvpStatus: RsvpStatus; child: boolean; supplier: boolean }[];
  orders: {
    id: string;
    itemId: string;
    giftName: string;
    quantity: number;
    status: OrderStatus;
    method: PaymentMethod | null;
    amount: number;
    createdAt: string;
    gatewayOrderId: string | null;
    donorName: string | null;
  }[];
  moreOrders: boolean;
}

export interface OverviewReport {
  eventTitle: string;
  generatedAt: string;
  families: (FamilyPage['families'][number] & { paidOrdersWithoutDonor: number })[];
  people: {
    familyId: string;
    name: string;
    rsvpStatus: RsvpStatus;
    child: boolean;
    supplier: boolean;
    paidOrders: number;
  }[];
}
