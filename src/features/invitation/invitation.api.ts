import { api } from '../../lib/api';
import type { GuestInvitationResponse } from './invitation.types';

export async function getGuestInvitation(signal: AbortSignal) {
  const { data } = await api.get<GuestInvitationResponse>('/api/guest/invitation', { signal });
  return data;
}
