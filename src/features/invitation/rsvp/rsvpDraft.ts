import type { GuestInvitationResponse } from '../invitation.types';

export type RsvpDraft = Record<string, boolean | undefined>;

export function rsvpDraftKey(invitation: GuestInvitationResponse) {
  const guestIds = invitation.guests.map((guest) => guest.id).sort();
  return `wedding:rsvp-draft:v1:${JSON.stringify([invitation.event.eventDate, guestIds])}`;
}

export function readRsvpDraft(key: string, guestIds: string[]): RsvpDraft {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    return Object.fromEntries(guestIds.flatMap((id) => {
      const answer: unknown = Object.hasOwn(stored, id) ? (stored as Record<string, unknown>)[id] : undefined;
      return typeof answer === 'boolean' ? [[id, answer]] : [];
    }));
  } catch {
    return {};
  }
}

export function persistRsvpDraft(key: string, draft: RsvpDraft | null) {
  try {
    if (draft && Object.keys(draft).length) sessionStorage.setItem(key, JSON.stringify(draft));
    else sessionStorage.removeItem(key);
  } catch {
    // Storage may be disabled. The form still works with its in-memory draft.
  }
}
