import { Fragment, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { navigateGuestLink } from '../../app/guestNavigation';
import couplePhoto from '../../assets/guest-landing/hero-beach.png';
import coupleNames from '../../assets/guest-landing/couple-names.svg';
import monogram from '../../assets/guest-landing/monogram.svg';
import type { GuestEventResponse } from '../invitation/invitation.types';
import styles from './GuestLandingPage.module.css';
import { WeddingDaySection } from './WeddingDaySection';
import { WeddingCountdown } from './WeddingCountdown';
import { WeddingMenuSection } from './WeddingMenuSection';
import { WeddingFaq } from './WeddingFaq';
import { WeddingFooter } from '../../components/wedding/WeddingFooter';
import { WeddingInvitationEntry } from './WeddingInvitationEntry';

export function GuestLandingPage({ event, hasResponded = false, children }: { event: GuestEventResponse | null; hasResponded?: boolean; children?: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const normalizedTitle = event?.title.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
  const useCoupleArtwork = normalizedTitle === 'anna & william' || normalizedTitle === 'anna e william';

  useEffect(() => {
    if (event) titleRef.current?.focus({ preventScroll: true });
  }, [event]);

  return (
    <main className={styles.page} aria-busy={!event && !children}>
      <section className={styles.hero} id="inicio" aria-labelledby={event ? 'wedding-title' : undefined} aria-label={event ? undefined : 'Seu convite de casamento'}>
        <img className={styles.heroImage} src={couplePhoto} alt="Casal caminhando de mãos dadas à beira-mar" fetchPriority="high" />
        <header className={styles.header}>
          <a className={styles.monogram} href="#inicio" aria-label="Voltar ao início">
            <img src={monogram} alt="" width="90" height="110" />
          </a>
          {event && <nav className={styles.navigation} aria-label="Navegação principal">
            <div className={`${styles.navigationGroup} ${styles.navigationLeft}`}>
              <a href="#programacao">Cronograma</a>
              <a href="#dia">O local</a>
            </div>
            <div className={`${styles.navigationGroup} ${styles.navigationRight}`}>
              <a href="#menu">Menu</a>
              <a className={styles.presenceLink} href={hasResponded ? '/convite' : '#presenca'} onClick={hasResponded ? navigateGuestLink : undefined}>Presença</a>
            </div>
          </nav>}
        </header>
        {event && <div className={styles.heroContent}>
          <h1
            ref={titleRef}
            tabIndex={-1}
            id="wedding-title"
            className={useCoupleArtwork ? styles.artworkTitle : undefined}
          >
            {useCoupleArtwork ? (
              <img className={styles.coupleNames} src={coupleNames} alt={event.title} width="700" height="113" />
            ) : event.title.split('&').map((part, index) => (
              <Fragment key={index}>
                {index > 0 && <span>&</span>}{part}
              </Fragment>
            ))}
          </h1>
          <p>Nosso capítulo favorito começa aqui.</p>
        </div>}
        {!event && !children && <span className={styles.visuallyHidden} role="status">Restaurando seu convite…</span>}
        {children}
      </section>
      {event && <>
        <WeddingDaySection event={event} />
        <WeddingCountdown key={event.eventDate} eventDate={event.eventDate} />
        <WeddingMenuSection />
        <WeddingInvitationEntry hasResponded={hasResponded} />
        <WeddingFaq />
        <WeddingFooter />
      </>}
    </main>
  );
}
