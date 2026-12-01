export interface GuestGiftResponse {
  id: string;
  category: { id: string; name: string; displayOrder: number };
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
  availableQuantity: number;
}

export interface GiftCategoryGroup {
  category: GuestGiftResponse['category'];
  gifts: GuestGiftResponse[];
}
