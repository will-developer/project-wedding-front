import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { useGuestPage } from './guestNavigation';
import { GuestGiftCatalogPage } from '../features/gift-catalog/GuestGiftCatalogPage';
import { GuestAccessExperience } from '../features/session/GuestAccessExperience';
import { getGuestInvitation } from '../features/invitation/invitation.api';
import type { GuestEventResponse, GuestInvitationResponse, GuestResponse } from '../features/invitation/invitation.types';
import { GuestLandingPage } from '../features/wedding-home/GuestLandingPage';
import { GuestRsvpPage } from '../features/invitation/rsvp/GuestRsvpPage';
import { hasCompletedRsvp } from '../features/invitation/rsvp/rsvpStatus';
import styles from './GuestWeddingExperience.module.css';

type AccessState =
  | { status: 'checking' }
  | { status: 'anonymous' }
  | { status: 'forbidden' }
  | { status: 'error' }
  | { status: 'ready'; invitation: GuestInvitationResponse };

export function GuestWeddingExperience() {
  const page = useGuestPage();
  const [access, setAccess] = useState<AccessState>({ status: 'checking' });
  const [attempt, setAttempt] = useState(0);
  const invitationRequest = useRef<AbortController | null>(null);
  const handleCatalogAccessDenied = useCallback((status: 401 | 403) => {
    setAccess({ status: status === 401 ? 'anonymous' : 'forbidden' });
  }, []);
  const handleGuestSaved = useCallback((guest: GuestResponse) => {
    setAccess((current) => current.status === 'ready' ? {
      ...current,
      invitation: { ...current.invitation, guests: current.invitation.guests.map((person) => person.id === guest.id ? guest : person) },
    } : current);
  }, []);
  const handleSessionExpired = useCallback(() => setAccess({ status: 'anonymous' }), []);

  useEffect(() => {
    const controller = new AbortController();
    invitationRequest.current = controller;
    void getGuestInvitation(controller.signal).then(
      (invitation) => {
        if (!controller.signal.aborted) setAccess({ status: 'ready', invitation });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : undefined;
        setAccess({ status: status === 401 ? 'anonymous' : status === 403 ? 'forbidden' : 'error' });
      },
    );
    return () => invitationRequest.current?.abort();
  }, [attempt]);

  async function openInvitation() {
    invitationRequest.current?.abort();
    const controller = new AbortController();
    invitationRequest.current = controller;
    const invitation = await getGuestInvitation(controller.signal);
    if (!controller.signal.aborted) setAccess({ status: 'ready', invitation });
  }

  function renderGuestPage(event: GuestEventResponse | null, children?: ReactNode) {
    if (page === 'invitation') {
      return <GuestRsvpPage invitation={access.status === 'ready' ? access.invitation : null} isRestoring={!event && !children} onGuestSaved={handleGuestSaved} onSessionExpired={handleSessionExpired}>{children}</GuestRsvpPage>;
    }
    if (page === 'gifts') {
      return <GuestGiftCatalogPage isRestoring={!event && !children} canLoadCatalog={event !== null}
        guests={access.status === 'ready' ? access.invitation.guests : []}
        onAccessDenied={handleCatalogAccessDenied}>{children}</GuestGiftCatalogPage>;
    }
    return <GuestLandingPage event={event} hasResponded={access.status === 'ready' && hasCompletedRsvp(access.invitation.guests)}>{children}</GuestLandingPage>;
  }

  if (access.status === 'ready') {
    return renderGuestPage(access.invitation.event);
  }

  if (access.status === 'checking') {
    return renderGuestPage(null);
  }

  if (access.status === 'error' || access.status === 'forbidden') {
    return renderGuestPage(null,
        <div className={styles.restoreError}>
          <p role="alert">
            {access.status === 'forbidden'
              ? 'Esta sessão não tem acesso ao convite de convidado.'
              : 'Não foi possível restaurar seu convite. Confira sua conexão e tente novamente.'}
          </p>
          <button type="button" onClick={() => {
            setAccess({ status: 'checking' });
            setAttempt((value) => value + 1);
          }}>Tentar novamente</button>
          {access.status === 'forbidden' && (
            <button type="button" onClick={() => setAccess({ status: 'anonymous' })}>Entrar com meu convite</button>
          )}
        </div>,
    );
  }

  return <GuestAccessExperience onAuthenticated={openInvitation} />;
}
