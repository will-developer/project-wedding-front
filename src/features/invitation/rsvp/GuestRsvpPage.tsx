import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { navigateGuestLink } from '../../../app/guestNavigation';
import monogram from '../../../assets/guest-landing/monogram.svg';
import type { GuestInvitationResponse, GuestResponse } from '../invitation.types';
import { GuestRsvpForm } from './GuestRsvpForm';
import { rsvpDraftKey } from './rsvpDraft';
import { WeddingFooter } from '../../../components/wedding/WeddingFooter';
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

  return <div className={styles.page}>
    <a className={styles.skip} href="#respostas">Ir para as pessoas do convite</a>
    <header className={styles.header}>
      <a className={styles.back} href="/presentes" onClick={navigateGuestLink}><ArrowLeft size={18} aria-hidden="true" /><span>Presentes</span></a>
      <a className={styles.monogram} href="/" onClick={navigateGuestLink} aria-label="Site de Anna e William"><img src={monogram} alt="" width="104" height="104" /></a>
      <a className={styles.home} href="/" onClick={navigateGuestLink}>O casamento</a>
    </header>
    <main className={styles.content} id="inicio" aria-busy={isRestoring}>
      <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
      <section className={styles.introduction} aria-labelledby="rsvp-title">
        <h1 id="rsvp-title" ref={title} tabIndex={-1}>Vamos celebrar juntos?</h1>
        <p>Conte quem vem. Estamos preparando<br className={styles.desktopBreak} /> um dia especial para receber vocês.</p>
      </section>
      {isRestoring && <p className={styles.visuallyHidden} role="status">Restaurando seu convite…</p>}
      {children && <div className={styles.feedback}>{children}</div>}
      {invitation && <GuestRsvpForm key={rsvpDraftKey(invitation)} invitation={invitation} onGuestSaved={onGuestSaved} onSessionExpired={onSessionExpired} />}
    </main>
    <WeddingFooter />
  </div>;
}
