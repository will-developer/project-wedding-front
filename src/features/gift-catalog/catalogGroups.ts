import type { GiftCategoryGroup, GuestGiftResponse } from './guestGifts.types';

export function groupCatalogGifts(gifts: GuestGiftResponse[]): GiftCategoryGroup[] {
  const groups = new Map<string, GiftCategoryGroup>();
  for (const gift of gifts) {
    const group = groups.get(gift.category.id);
    if (group) group.gifts.push(gift);
    else groups.set(gift.category.id, { category: gift.category, gifts: [gift] });
  }
  return [...groups.values()]
    .sort((a, b) => a.category.displayOrder - b.category.displayOrder
      || a.category.name.localeCompare(b.category.name, 'pt-BR') || a.category.id.localeCompare(b.category.id))
    .map((group) => ({ ...group, gifts: group.gifts.sort((a, b) => a.price - b.price
      || a.name.localeCompare(b.name, 'pt-BR') || a.id.localeCompare(b.id)) }));
}

export const giftCurrency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
