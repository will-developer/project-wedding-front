import type { GiftCheckoutOption } from './guestGifts.types';

export interface GiftCheckoutAttempt {
  id: string;
  donorGuestId: string | null;
}

function storageKey(giftId: string, quote: GiftCheckoutOption) {
  return `wedding:gift-checkout:${giftId}:${quote.method}:${quote.totalAmount}`;
}

export function readCheckoutAttempt(giftId: string, quote: GiftCheckoutOption): GiftCheckoutAttempt | null {
  try {
    const stored = sessionStorage.getItem(storageKey(giftId, quote));
    if (!stored) return null;
    if (!stored.startsWith('{')) return { id: stored, donorGuestId: null };
    const value: unknown = JSON.parse(stored);
    if (typeof value !== 'object' || value === null || !('id' in value) || typeof value.id !== 'string'
        || !('donorGuestId' in value) || (value.donorGuestId !== null && typeof value.donorGuestId !== 'string')) return null;
    return { id: value.id, donorGuestId: value.donorGuestId };
  } catch {
    return null;
  }
}

export function writeCheckoutAttempt(giftId: string, quote: GiftCheckoutOption, attempt: GiftCheckoutAttempt | null) {
  try {
    const key = storageKey(giftId, quote);
    if (attempt) sessionStorage.setItem(key, JSON.stringify(attempt));
    else sessionStorage.removeItem(key);
  } catch {
    // The open dialog retains the key when browser storage is unavailable.
  }
}
