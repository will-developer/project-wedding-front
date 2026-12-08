import { api } from '../../lib/api';
import type { CreateInviteGroupRequest, InviteGroupDetails, InviteGroupGuest, InviteGroupResponse } from './inviteGroups.types';

function groupsUrl(eventId: string) {
  return `/api/admin/events/${encodeURIComponent(eventId)}/invite-groups`;
}

export async function rotateInviteCode(eventId: string, groupId: string): Promise<InviteGroupResponse> {
  const { data } = await api.post<InviteGroupResponse>(`${groupsUrl(eventId)}/${encodeURIComponent(groupId)}/rotate-code`);
  return data;
}

export async function getInviteGroups(eventId: string, signal?: AbortSignal): Promise<InviteGroupResponse[]> {
  const { data } = await api.get<InviteGroupResponse[]>(groupsUrl(eventId), { signal });
  return data;
}

export async function createInviteGroup(eventId: string, request: CreateInviteGroupRequest): Promise<InviteGroupResponse> {
  const { data } = await api.post<InviteGroupResponse>(groupsUrl(eventId), request);
  return data;
}

export async function updateInviteGroup(eventId: string, groupId: string, request: InviteGroupDetails): Promise<InviteGroupResponse> {
  const { data } = await api.put<InviteGroupResponse>(`${groupsUrl(eventId)}/${encodeURIComponent(groupId)}`, request);
  return data;
}

export async function updateAdminGuestRsvp(eventId: string, guestId: string, attending: boolean): Promise<InviteGroupGuest> {
  const { data } = await api.put<InviteGroupGuest>(
    `/api/admin/events/${encodeURIComponent(eventId)}/guests/${encodeURIComponent(guestId)}/rsvp`,
    { attending },
  );
  return data;
}

export async function updateAdminGuestSupplier(eventId: string, guestId: string, isSupplier: boolean): Promise<InviteGroupResponse> {
  const { data } = await api.put<InviteGroupResponse>(
    `/api/admin/events/${encodeURIComponent(eventId)}/guests/${encodeURIComponent(guestId)}/supplier`,
    { isSupplier },
  );
  return data;
}

export async function deleteInviteGroup(eventId: string, groupId: string): Promise<void> {
  await api.delete(`${groupsUrl(eventId)}/${encodeURIComponent(groupId)}`);
}

export async function deleteInviteGuest(eventId: string, guestId: string): Promise<InviteGroupResponse> {
  const { data } = await api.delete<InviteGroupResponse>(
    `/api/admin/events/${encodeURIComponent(eventId)}/guests/${encodeURIComponent(guestId)}`,
  );
  return data;
}
