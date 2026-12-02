import { api } from '../../lib/api';
import type { GiftCategoryDeletionResponse, GiftCategoryRequest, GiftCategoryResponse } from './giftCategories.types';

function categoriesUrl(eventId: string) {
  return `/api/admin/events/${encodeURIComponent(eventId)}/gift-categories`;
}

export async function getGiftCategories(eventId: string, signal?: AbortSignal): Promise<GiftCategoryResponse[]> {
  const { data } = await api.get<GiftCategoryResponse[]>(categoriesUrl(eventId), { signal });
  return data;
}

export async function createGiftCategory(eventId: string, request: GiftCategoryRequest): Promise<GiftCategoryResponse> {
  const { data } = await api.post<GiftCategoryResponse>(categoriesUrl(eventId), request);
  return data;
}

export async function updateGiftCategory(eventId: string, categoryId: string, request: GiftCategoryRequest): Promise<GiftCategoryResponse> {
  const { data } = await api.put<GiftCategoryResponse>(`${categoriesUrl(eventId)}/${encodeURIComponent(categoryId)}`, request);
  return data;
}

export async function getGiftCategoryDeletionPreview(eventId: string, categoryId: string): Promise<GiftCategoryDeletionResponse> {
  const { data } = await api.get<GiftCategoryDeletionResponse>(`${categoriesUrl(eventId)}/${encodeURIComponent(categoryId)}/deletion-preview`);
  return data;
}

export async function deleteGiftCategory(eventId: string, categoryId: string, expectedGiftCount: number): Promise<void> {
  await api.delete(`${categoriesUrl(eventId)}/${encodeURIComponent(categoryId)}`, { params: { expectedGiftCount } });
}
