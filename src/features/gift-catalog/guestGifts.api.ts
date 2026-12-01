import { api } from '../../lib/api';
import type { GuestGiftResponse } from './guestGifts.types';

export async function getGuestGifts(signal: AbortSignal): Promise<GuestGiftResponse[]> {
  const { data } = await api.get<GuestGiftResponse[]>('/api/guest/gifts', { signal });
  return data;
}
