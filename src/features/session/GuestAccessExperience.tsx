import { useCallback, useState } from 'react';
import { GuestEnvelopeCover } from './GuestEnvelopeCover';
import { GuestLoginPage } from './GuestLoginPage';
import { GuestOpeningMessages } from './GuestOpeningMessages';
import { getInvitationCodeFromHash } from './invitationCode';
import styles from './GuestAccessExperience.module.css';

type AccessStage = 'cover' | 'messages' | 'handoff' | 'login';

export function GuestAccessExperience({ onAuthenticated }: { onAuthenticated: () => Promise<void> }) {
  const [stage, setStage] = useState<AccessStage>(() =>
    getInvitationCodeFromHash(window.location.hash) ? 'login' : 'cover',
  );
  const showLogin = useCallback(() => setStage('login'), []);
  const showMessages = useCallback(() => {
    setStage(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'login' : 'messages');
  }, []);
  const finishMessages = useCallback(() => setStage('handoff'), []);

  return (
    <div className={styles.experience}>
      {stage === 'cover' && <GuestEnvelopeCover onOpen={showMessages} onSkip={showLogin} />}
      {(stage === 'handoff' || stage === 'login') && (
        <div inert={stage === 'handoff'}>
          <GuestLoginPage active={stage === 'login'} onAuthenticated={onAuthenticated} />
        </div>
      )}
      {(stage === 'messages' || stage === 'handoff') && (
        <GuestOpeningMessages
          leaving={stage === 'handoff'}
          onComplete={stage === 'handoff' ? showLogin : finishMessages}
        />
      )}
    </div>
  );
}
