import type { GuestResponse } from '../invitation.types';

export function hasCompletedRsvp(guests: GuestResponse[]) {
  return guests.length > 0 && guests.every((guest) => guest.rsvpStatus === 'confirmed' || guest.rsvpStatus === 'declined');
}
