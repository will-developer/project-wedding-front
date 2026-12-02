import { WeddingPageFrame } from '../../../components/wedding/WeddingPageFrame';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { navigateGuestLink } from '../../../app/guestNavigation';
import type { GuestInvitationResponse, GuestResponse } from '../invitation.types';
import { GuestRsvpForm } from './GuestRsvpForm';
import { rsvpDraftKey } from './rsvpDraft';
import styles from './GuestRsvpPage.module.css';

interface GuestRsvpPageProps {
  invitation: GuestInvitationResponse | null;
  isRestoring?: boolean;
  onGuestSaved: (guest: GuestResponse) => void;
  onSessionExpired: () => void;
  children?: ReactNode;
}

export function GuestRsvpPage({ invitation, isRestoring = false, onGuestSaved, onSessionExpired, children }: GuestRsvpPageProps) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!isRestoring) title.current?.focus({ preventScroll: true });
  }, [isRestoring]);

  return (
    <WeddingPageFrame
      variant="rsvp"
      backHref="/presentes"
      backLabel="Presentes"
      skipHref="#respostas"
      skipLabel="Ir para as pessoas do convite"
      isRestoring={isRestoring}
      onNavigate={navigateGuestLink}
      endLink={<a href="/" onClick={navigateGuestLink}>O casamento</a>}
      feedback={children}
      introduction={
        <section className={styles.introduction} aria-labelledby="rsvp-title">
          <h1 id="rsvp-title" ref={title} tabIndex={-1}>Vamos celebrar juntos?</h1>
          <p>Conte quem vem. Estamos preparando<br className={styles.desktopBreak} /> um dia especial para receber vocês.</p>
        </section>
      }
    >
      {invitation && <GuestRsvpForm key={rsvpDraftKey(invitation)} invitation={invitation} onGuestSaved={onGuestSaved} onSessionExpired={onSessionExpired} />}
    </WeddingPageFrame>
  );
}
