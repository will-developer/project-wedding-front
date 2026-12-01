export interface GiftCategoryRequest {
  name: string;
  displayOrder: number;
}

export interface GiftCategoryResponse extends GiftCategoryRequest {
  id: string;
}
