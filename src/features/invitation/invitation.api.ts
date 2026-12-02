import { api } from '../../lib/api';
import type { GuestInvitationResponse, GuestResponse } from './invitation.types';

export async function getGuestInvitation(signal: AbortSignal) {
  const { data } = await api.get<GuestInvitationResponse>('/api/guest/invitation', { signal });
  return data;
}

export async function updateGuestRsvp(guestId: string, attending: boolean) {
  const { data } = await api.put<GuestResponse>(
    `/api/guest/guests/${encodeURIComponent(guestId)}/rsvp`,
    { attending },
  );
  return data;
}
