import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { GuestAccessExperience } from '../session/GuestAccessExperience';
import { getGuestInvitation } from './invitation.api';
import type { GuestInvitationResponse } from './invitation.types';
import { GuestLandingPage } from './GuestLandingPage';
import styles from './GuestLandingPage.module.css';

type AccessState =
  | { status: 'checking' }
  | { status: 'anonymous' }
  | { status: 'forbidden' }
  | { status: 'error' }
  | { status: 'ready'; invitation: GuestInvitationResponse };

export function GuestWeddingExperience() {
  const [access, setAccess] = useState<AccessState>({ status: 'checking' });
  const [attempt, setAttempt] = useState(0);
  const invitationRequest = useRef<AbortController | null>(null);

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

  if (access.status === 'ready') {
    return <GuestLandingPage event={access.invitation.event} />;
  }

  if (access.status === 'checking') {
    return <GuestLandingPage event={null} />;
  }

  if (access.status === 'error' || access.status === 'forbidden') {
    return (
      <GuestLandingPage event={null}>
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
        </div>
      </GuestLandingPage>
    );
  }

  return <GuestAccessExperience onAuthenticated={openInvitation} />;
}
