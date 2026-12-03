import type { GiftCheckoutOption } from './guestGifts.types';

function storageKey(giftId: string, quote: GiftCheckoutOption) {
  return `wedding:gift-checkout:${giftId}:${quote.method}:${quote.totalAmount}`;
}

export function readCheckoutAttempt(giftId: string, quote: GiftCheckoutOption) {
  try {
    return sessionStorage.getItem(storageKey(giftId, quote));
  } catch {
    return null;
  }
}

export function writeCheckoutAttempt(giftId: string, quote: GiftCheckoutOption, requestId: string | null) {
  try {
    const key = storageKey(giftId, quote);
    if (requestId) sessionStorage.setItem(key, requestId);
    else sessionStorage.removeItem(key);
  } catch {
    // The open dialog retains the key when browser storage is unavailable.
  }
}
