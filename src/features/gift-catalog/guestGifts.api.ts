import { api } from '../../lib/api';
import type { GiftCheckoutOption, GiftCheckoutQuotes, GiftCheckoutResponse, GuestGiftResponse } from './guestGifts.types';

export async function getGuestGifts(signal: AbortSignal): Promise<GuestGiftResponse[]> {
  const { data } = await api.get<GuestGiftResponse[]>('/api/guest/gifts', { signal });
  return data;
}

export async function getGiftCheckoutQuotes(giftId: string, signal: AbortSignal): Promise<GiftCheckoutQuotes> {
  const { data } = await api.get<GiftCheckoutQuotes>('/api/guest/gift-orders/quotes', { params: { giftId }, signal });
  return data;
}

export async function startGiftCheckout(giftId: string, quote: GiftCheckoutOption, requestId: string): Promise<string> {
  const { data } = await api.post<GiftCheckoutResponse>('/api/guest/gift-orders', {
    giftId,
    method: quote.method,
    expectedTotal: quote.totalAmount,
  }, { headers: { 'Idempotency-Key': requestId } });
  const url = new URL(data.checkoutUrl);
  if (url.protocol !== 'https:' || !['www.mercadopago.com.br', 'mercadopago.com.br'].includes(url.hostname)
      || url.port || url.username || url.password) {
    throw new Error('Invalid Mercado Pago checkout URL.');
  }
  return url.href;
}
