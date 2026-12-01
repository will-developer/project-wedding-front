import { isAxiosError } from 'axios';
import saveTheDate from '../../assets/guest-access/save-the-date.svg';
import weddingCrest from '../../assets/guest-access/wedding-crest.svg';
import styles from './GuestLoginPage.module.css';
import { GuestLoginForm } from './GuestLoginForm';
import { loginGuest } from './session.api';
import { getGuestLoginChallenge, getGuestLoginError, isGuestLoginRateLimited } from './guestLoginError';
import type { GuestLoginChallenge } from './guestLoginError';
import { TurnstileChallenge } from './TurnstileChallenge';
import { GuestAccessBackground } from './GuestAccessBackground';

interface Notification {
  id: number;
  message: string;
}

export function GuestLoginPage({ active = true, onAuthenticated }: { active?: boolean; onAuthenticated: () => Promise<void> }) {
  const [notification, setNotification] = useState<Notification | null>(null);
  const notificationId = useRef(0);
  const [status, setStatus] = useState<'idle' | 'pending' | 'opening' | 'retry'>('idle');
  const submitting = useRef(false);
  const [challenge, setChallenge] = useState<GuestLoginChallenge | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [challengeAttempt, setChallengeAttempt] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (active) titleRef.current?.focus({ preventScroll: true });
  }, [active]);

  const notify = useCallback((message: string) => {
    setNotification({ id: ++notificationId.current, message });
  }, []);

  async function handleLogin(code: string) {
    if (submitting.current) return;
    if (status === 'retry') {
      await handleOpenInvitation();
      return;
    }
    if (challenge && !turnstileToken) {
      notify('Conclua a verificação de segurança para continuar.');
      return;
    }
    submitting.current = true;
    setStatus('pending');

    try {
      await loginGuest(code, turnstileToken ?? undefined);
      setChallenge(null);
      setNotification(null);
      await handleOpenInvitation();
    } catch (error: unknown) {
      setStatus('idle');
      const requestedChallenge = getGuestLoginChallenge(error);
      if (isGuestLoginRateLimited(error)) {
        setChallenge(null);
      } else if (requestedChallenge) {
        setChallenge(requestedChallenge);
      }
      notify(getGuestLoginError(error));
    } finally {
      setTurnstileToken(null);
      setChallengeAttempt((value) => value + 1);
      submitting.current = false;
    }
  }

  async function handleOpenInvitation() {
    submitting.current = true;
    setStatus('opening');
    setNotification(null);
    try {
      await onAuthenticated();
    } catch (error: unknown) {
      const accessDenied = isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403);
      setStatus(accessDenied ? 'idle' : 'retry');
      notify(accessDenied
        ? 'Não foi possível validar sua sessão. Acesse novamente com o código do convite.'
        : 'Não foi possível abrir seu convite. Tente novamente.');
    } finally {
      submitting.current = false;
    }
  }

  return (
    <main className={styles.page} aria-labelledby="guest-access-title">
      <GuestAccessBackground />

      <div className={styles.content}>
        <h1 ref={titleRef} className={styles.title} id="guest-access-title" tabIndex={-1}>
          <img src={saveTheDate} alt="Save the date" width="729" height="446" />
        </h1>

        <GuestLoginForm
          onSubmit={handleLogin}
          pending={status === 'pending' || status === 'opening'}
          pendingLabel={status === 'opening' ? 'Abrindo convite…' : 'Acessando convite…'}
          retryInvitation={status === 'retry'}
          verificationRequired={challenge !== null && turnstileToken === null}
          onValidationError={(message) => {
            if (message) {
              notify(message);
            } else {
              setNotification(null);
            }
          }}
        >
          {challenge && status === 'idle' && (
            <TurnstileChallenge
              key={challengeAttempt}
              siteKey={challenge.siteKey}
              action={challenge.action}
              onToken={setTurnstileToken}
              onError={notify}
            />
          )}
        </GuestLoginForm>

        <img
          className={styles.crest}
          src={weddingCrest}
          alt="Brasão de Anna e William"
          width="1739"
          height="2041"
        />
      </div>
      {notification && (
        <Toast
          key={notification.id}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}
    </main>
  );
}
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toast } from '../../components/ui/Toast';
