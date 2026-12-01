import type { GiftCategoryResponse } from '../gift-categories/giftCategories.types';

export interface UpdateGiftRequest {
  categoryId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
}

export interface CreateGiftRequest extends UpdateGiftRequest {
  totalQuantity: number;
}

export interface GiftResponse extends Omit<CreateGiftRequest, 'categoryId'> {
  category: GiftCategoryResponse;
  id: string;
  eventId: string;
  availableQuantity: number;
  active: boolean;
}
