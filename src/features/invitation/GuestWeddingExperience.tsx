import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const controller = new AbortController();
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
    return () => controller.abort();
  }, [attempt]);

  function refreshInvitation() {
    setAccess({ status: 'checking' });
    setAttempt((value) => value + 1);
  }

  if (access.status === 'anonymous') {
    return <GuestAccessExperience onAuthenticated={refreshInvitation} />;
  }
  if (access.status === 'ready') {
    return <GuestLandingPage event={access.invitation.event} />;
  }

  return (
    <main className={styles.accessState} aria-labelledby="guest-session-title">
      <div>
        <h1 id="guest-session-title">
          {access.status === 'checking' ? 'Abrindo seu convite…' : 'Vamos tentar de novo?'}
        </h1>
        {access.status === 'checking' ? (
          <p role="status">Estamos buscando os detalhes do seu convite.</p>
        ) : (
          <>
            <p role="alert">
              {access.status === 'forbidden'
                ? 'Esta sessão não tem acesso ao convite de convidado. Você pode entrar com o código do seu convite.'
                : 'Não foi possível carregar seu convite. Confira sua conexão e tente novamente.'}
            </p>
            <button type="button" onClick={refreshInvitation}>Tentar novamente</button>
            {access.status === 'forbidden' && (
              <button type="button" onClick={() => setAccess({ status: 'anonymous' })}>Entrar com meu convite</button>
            )}
          </>
        )}
      </div>
    </main>
  );
}
