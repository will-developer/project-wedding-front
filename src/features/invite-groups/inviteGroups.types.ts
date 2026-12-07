export interface InviteGroupGuest {
  id: string;
  name: string;
  isChild: boolean;
  isSupplier: boolean;
  rsvpStatus: string;
  respondedAt: string | null;
}

export interface InviteGroupResponse {
  id: string;
  eventId: string;
  groupName: string;
  inviteCode: string | null;
  notes: string | null;
  createdAt: string;
  guests: InviteGroupGuest[];
}

export interface InviteGroupDetails {
  groupName: string;
  notes: string | null;
}

export interface CreateInviteGroupRequest extends InviteGroupDetails {
  guests: { name: string; isChild: boolean; isSupplier: boolean }[];
}
