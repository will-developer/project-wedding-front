export interface GuestEventResponse {
  title: string;
  eventDate: string;
  ceremonyLocation: string;
  receptionLocation: string | null;
  ceremonyMapsUrl: string | null;
  receptionMapsUrl: string | null;
  rsvpDeadline: string;
}

export interface GuestResponse {
  id: string;
  name: string;
  isChild: boolean;
  rsvpStatus: 'pending' | 'confirmed' | 'declined' | 'expired';
  respondedAt: string | null;
}

export interface GuestInvitationResponse {
  event: GuestEventResponse;
  groupName: string;
  guests: GuestResponse[];
}
